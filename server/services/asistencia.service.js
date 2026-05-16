import { query } from '../db.js'

function makeHttpError(status, message) {
  const error = new Error(message)
  error.status = status
  return error
}

function toIsoDateOrThrow(fecha) {
  if (typeof fecha !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(fecha)) {
    throw makeHttpError(400, 'fecha invalida. Debe usar formato YYYY-MM-DD.')
  }
  return fecha
}

function getDiaSemana(fechaIso) {
  const [year, month, dayOfMonth] = fechaIso.split('-').map((value) => Number(value))
  const date = new Date(Date.UTC(year, month - 1, dayOfMonth))
  const day = date.getUTCDay()
  const map = {
    1: 'LUNES',
    2: 'MARTES',
    3: 'MIERCOLES',
    4: 'JUEVES',
    5: 'VIERNES',
  }
  return map[day] || null
}

function mapEstadoDbToUi(estadoDb) {
  const normalized = String(estadoDb || '').toUpperCase()
  if (normalized === 'PRESENTE' || normalized === 'ATRASO' || normalized === 'JUSTIFICADO') return 'presente'
  if (normalized === 'AUSENTE') return 'ausente'
  return 'pendiente'
}

function mapEstadoUiToDb(estadoUi) {
  const normalized = String(estadoUi || '').toLowerCase()
  if (normalized === 'presente') return 'PRESENTE'
  if (normalized === 'ausente') return 'AUSENTE'
  throw makeHttpError(400, 'estado invalido. Use presente o ausente.')
}

export async function listCursosAsistencia({ idUsuario, esAdmin = false }) {
  const userId = Number(idUsuario)

  if (!esAdmin && (!Number.isInteger(userId) || userId <= 0)) {
    throw makeHttpError(400, 'idUsuario es obligatorio para docentes.')
  }

  if (esAdmin) {
    const result = await query(
      `
        SELECT c.id, c.nombre, c.nivel, c.paralelo, c.anio_academico,
               COUNT(ma.id)::int AS total_alumnos
        FROM cursos c
        LEFT JOIN matriculas_alumno ma
          ON ma.id_curso = c.id
         AND ma.estado = 'ACTIVA'
        WHERE c.activo = TRUE
        GROUP BY c.id
        ORDER BY c.anio_academico, c.nivel, c.paralelo
      `,
    )
    return result.rows
  }

  const result = await query(
    `
      SELECT DISTINCT c.id, c.nombre, c.nivel, c.paralelo, c.anio_academico,
             COUNT(ma.id)::int AS total_alumnos
      FROM usuarios u
      JOIN docentes d ON d.id_persona = u.id_persona
      JOIN docente_curso_asignaturas dca ON dca.id_docente = d.id
      JOIN curso_asignaturas ca ON ca.id = dca.id_curso_asignatura
      JOIN cursos c ON c.id = ca.id_curso
      LEFT JOIN matriculas_alumno ma
        ON ma.id_curso = c.id
       AND ma.estado = 'ACTIVA'
      WHERE u.id = $1
        AND c.activo = TRUE
      GROUP BY c.id
      ORDER BY c.anio_academico, c.nivel, c.paralelo
    `,
    [userId],
  )

  return result.rows
}

export async function listAsignaturasCursoAsistencia({ cursoId, fecha, idUsuario, esAdmin = false }) {
  const parsedCursoId = Number(cursoId)
  if (!Number.isInteger(parsedCursoId) || parsedCursoId <= 0) {
    throw makeHttpError(400, 'cursoId invalido.')
  }

  const fechaIso = toIsoDateOrThrow(fecha)
  const diaSemana = getDiaSemana(fechaIso)
  if (!diaSemana) return []

  const userId = Number(idUsuario)
  const params = [parsedCursoId, diaSemana]
  let sql = `
    SELECT DISTINCT
      ca.id AS id_curso_asignatura,
      ca.id_curso,
      ca.id_asignatura,
      ca.dia_semana,
      ca.hora_inicio,
      ca.bloques,
      a.nombre AS asignatura_nombre,
      COALESCE(docentes_por_asignatura.docentes_asignados, 'Sin asignar') AS docentes_asignados
    FROM curso_asignaturas ca
    JOIN asignaturas a ON a.id = ca.id_asignatura
    LEFT JOIN (
      SELECT
        ca2.id_curso,
        ca2.id_asignatura,
        string_agg(
          DISTINCT trim(concat_ws(' ', p.nombres, p.apellido_paterno, p.apellido_materno)),
          ', '
        ) AS docentes_asignados
      FROM curso_asignaturas ca2
      JOIN docente_curso_asignaturas dca2 ON dca2.id_curso_asignatura = ca2.id
      JOIN docentes d2 ON d2.id = dca2.id_docente
      JOIN personas p ON p.id = d2.id_persona
      GROUP BY ca2.id_curso, ca2.id_asignatura
    ) AS docentes_por_asignatura
      ON docentes_por_asignatura.id_curso = ca.id_curso
     AND docentes_por_asignatura.id_asignatura = ca.id_asignatura
    WHERE ca.id_curso = $1
      AND ca.dia_semana = $2
  `

  if (!esAdmin) {
    if (!Number.isInteger(userId) || userId <= 0) {
      throw makeHttpError(400, 'idUsuario es obligatorio para docentes.')
    }
    sql += `
      AND EXISTS (
        SELECT 1
        FROM usuarios u
        JOIN docentes d ON d.id_persona = u.id_persona
        JOIN docente_curso_asignaturas dca ON dca.id_docente = d.id
        WHERE u.id = $3
          AND dca.id_curso_asignatura = ca.id
      )
    `
    params.push(userId)
  }

  sql += ' ORDER BY ca.hora_inicio, a.nombre'

  const result = await query(sql, params)
  return result.rows
}

export async function listAlumnosAsistencia({ cursoId, cursoAsignaturaId, fecha }) {
  const parsedCursoId = Number(cursoId)
  const parsedCursoAsignaturaId = Number(cursoAsignaturaId)
  if (!Number.isInteger(parsedCursoId) || parsedCursoId <= 0) {
    throw makeHttpError(400, 'cursoId invalido.')
  }
  if (!Number.isInteger(parsedCursoAsignaturaId) || parsedCursoAsignaturaId <= 0) {
    throw makeHttpError(400, 'cursoAsignaturaId invalido.')
  }
  const fechaIso = toIsoDateOrThrow(fecha)

  const cursoAsignaturaResult = await query(
    'SELECT id FROM curso_asignaturas WHERE id = $1 AND id_curso = $2',
    [parsedCursoAsignaturaId, parsedCursoId],
  )

  if (!cursoAsignaturaResult.rows[0]) {
    throw makeHttpError(404, 'La asignatura seleccionada no pertenece al curso indicado.')
  }

  const result = await query(
    `
      SELECT
        ma.id AS id_matricula_alumno,
        al.id AS id_alumno,
        trim(concat_ws(' ', p.apellido_paterno, p.apellido_materno, p.nombres)) AS alumno_nombre,
        a.estado_asistencia
      FROM matriculas_alumno ma
      JOIN alumnos al ON al.id = ma.id_alumno
      JOIN personas p ON p.id = al.id_persona
      LEFT JOIN asistencias a
        ON a.id_matricula_alumno = ma.id
       AND a.id_curso_asignatura = $2
       AND a.fecha_asistencia = $3
      WHERE ma.id_curso = $1
        AND ma.estado = 'ACTIVA'
      ORDER BY p.apellido_paterno, p.apellido_materno, p.nombres
    `,
    [parsedCursoId, parsedCursoAsignaturaId, fechaIso],
  )

  return result.rows.map((row) => ({
    id_matricula_alumno: row.id_matricula_alumno,
    id_alumno: row.id_alumno,
    alumno_nombre: row.alumno_nombre,
    estado: mapEstadoDbToUi(row.estado_asistencia),
  }))
}

export async function saveAsistenciaLote({ cursoAsignaturaId, fecha, idUsuarioRegistro, registros }) {
  const parsedCursoAsignaturaId = Number(cursoAsignaturaId)
  const parsedUsuarioId = Number(idUsuarioRegistro)
  if (!Number.isInteger(parsedCursoAsignaturaId) || parsedCursoAsignaturaId <= 0) {
    throw makeHttpError(400, 'cursoAsignaturaId invalido.')
  }
  if (!Number.isInteger(parsedUsuarioId) || parsedUsuarioId <= 0) {
    throw makeHttpError(400, 'idUsuarioRegistro invalido.')
  }
  const fechaIso = toIsoDateOrThrow(fecha)

  if (!Array.isArray(registros) || registros.length === 0) {
    throw makeHttpError(400, 'Debe enviar al menos un registro de asistencia.')
  }

  const values = []
  const placeholders = []

  registros.forEach((item, index) => {
    const idMatriculaAlumno = Number(item?.id_matricula_alumno)
    if (!Number.isInteger(idMatriculaAlumno) || idMatriculaAlumno <= 0) {
      throw makeHttpError(400, 'id_matricula_alumno invalido en uno de los registros.')
    }

    const estado = mapEstadoUiToDb(item?.estado)
    const observaciones = typeof item?.observaciones === 'string' && item.observaciones.trim() ? item.observaciones.trim() : null

    const base = index * 6
    placeholders.push(`($${base + 1}, $${base + 2}, $${base + 3}, $${base + 4}, $${base + 5}, $${base + 6})`)
    values.push(idMatriculaAlumno, parsedCursoAsignaturaId, fechaIso, estado, parsedUsuarioId, observaciones)
  })

  const result = await query(
    `
      INSERT INTO asistencias (
        id_matricula_alumno,
        id_curso_asignatura,
        fecha_asistencia,
        estado_asistencia,
        id_usuario_registro,
        observaciones
      )
      VALUES ${placeholders.join(', ')}
      ON CONFLICT (id_matricula_alumno, id_curso_asignatura, fecha_asistencia)
      DO UPDATE SET
        estado_asistencia = EXCLUDED.estado_asistencia,
        id_usuario_registro = EXCLUDED.id_usuario_registro,
        observaciones = EXCLUDED.observaciones
      RETURNING id
    `,
    values,
  )

  return { total: result.rows.length }
}
