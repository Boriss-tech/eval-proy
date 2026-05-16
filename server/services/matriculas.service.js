import { query } from '../db.js'

const ESTADOS_CIERRE_VALIDOS = new Set(['RETIRADO', 'TRASLADADO', 'FINALIZADA'])

function makeHttpError(status, message) {
  const error = new Error(message)
  error.status = status
  return error
}

function toPositiveInt(value, fieldName) {
  const parsed = Number(value)
  if (!Number.isInteger(parsed) || parsed <= 0) {
    throw makeHttpError(400, `${fieldName} invalido.`)
  }
  return parsed
}

function toDateOrThrow(value, fieldName) {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    throw makeHttpError(400, `${fieldName} invalida. Use formato YYYY-MM-DD.`)
  }
  return value
}

export async function listMatriculas({ page = 1, limit = 10 }) {
  const sanitizedLimit = Number.isFinite(limit) ? Math.max(1, Math.min(100, Number(limit))) : 10
  const sanitizedPage = Number.isFinite(page) ? Math.max(1, Number(page)) : 1
  const offset = (sanitizedPage - 1) * sanitizedLimit

  const countResult = await query('SELECT COUNT(*)::int AS total FROM matriculas_alumno')
  const total = countResult.rows[0]?.total || 0

  const result = await query(
    `
      SELECT
        m.id,
        m.id_alumno,
        m.id_curso,
        m.fecha_matricula,
        m.estado,
        p.rut,
        trim(concat_ws(' ', p.nombres, p.apellido_paterno, p.apellido_materno)) AS alumno_nombre,
        c.nombre AS curso_nombre,
        c.nivel,
        c.paralelo,
        c.anio_academico
      FROM matriculas_alumno m
      JOIN alumnos a ON a.id = m.id_alumno
      JOIN personas p ON p.id = a.id_persona
      JOIN cursos c ON c.id = m.id_curso
      ORDER BY m.created_at DESC, m.id DESC
      LIMIT $1 OFFSET $2
    `,
    [sanitizedLimit, offset],
  )

  return {
    data: result.rows,
    pagination: {
      page: sanitizedPage,
      limit: sanitizedLimit,
      total,
      totalPages: Math.max(1, Math.ceil(total / sanitizedLimit)),
    },
  }
}

export async function createMatricula({ idAlumno, idCurso, fechaMatricula, estado = 'ACTIVA' }) {
  const alumnoId = toPositiveInt(idAlumno, 'idAlumno')
  const cursoId = toPositiveInt(idCurso, 'idCurso')
  const fecha = toDateOrThrow(fechaMatricula, 'fechaMatricula')
  const normalizedEstado = String(estado || 'ACTIVA').toUpperCase()

  if (normalizedEstado !== 'ACTIVA') {
    throw makeHttpError(400, 'La matricula inicial debe crearse en estado ACTIVA.')
  }

  const alumnoResult = await query('SELECT id FROM alumnos WHERE id = $1 AND activo = TRUE', [alumnoId])
  if (!alumnoResult.rows[0]) throw makeHttpError(404, 'Alumno no encontrado o inactivo.')

  const cursoResult = await query('SELECT id FROM cursos WHERE id = $1 AND activo = TRUE', [cursoId])
  if (!cursoResult.rows[0]) throw makeHttpError(404, 'Curso no encontrado o inactivo.')

  const activaResult = await query(
    `
      SELECT id, id_curso
      FROM matriculas_alumno
      WHERE id_alumno = $1
        AND estado = 'ACTIVA'
      LIMIT 1
    `,
    [alumnoId],
  )

  if (activaResult.rows[0]) {
    throw makeHttpError(409, 'El alumno ya tiene una matricula activa. Debe cerrarla antes de registrar una nueva.')
  }

  const insertResult = await query(
    `
      INSERT INTO matriculas_alumno (id_alumno, id_curso, fecha_matricula, estado)
      VALUES ($1, $2, $3, 'ACTIVA')
      RETURNING id, id_alumno, id_curso, fecha_matricula, estado
    `,
    [alumnoId, cursoId, fecha],
  )

  return insertResult.rows[0]
}

export async function closeMatricula({ matriculaId, estado }) {
  const id = toPositiveInt(matriculaId, 'matriculaId')
  const normalizedEstado = String(estado || '').toUpperCase()
  if (!ESTADOS_CIERRE_VALIDOS.has(normalizedEstado)) {
    throw makeHttpError(400, 'estado invalido para cierre. Use RETIRADO, TRASLADADO o FINALIZADA.')
  }

  const currentResult = await query('SELECT id, estado FROM matriculas_alumno WHERE id = $1', [id])
  const current = currentResult.rows[0]
  if (!current) throw makeHttpError(404, 'Matricula no encontrada.')
  if (current.estado !== 'ACTIVA') {
    throw makeHttpError(409, 'Solo se pueden cerrar matriculas en estado ACTIVA.')
  }

  const updateResult = await query(
    `
      UPDATE matriculas_alumno
      SET estado = $1
      WHERE id = $2
      RETURNING id, id_alumno, id_curso, fecha_matricula, estado
    `,
    [normalizedEstado, id],
  )

  return updateResult.rows[0]
}

export async function listMatriculasByAlumno(alumnoId) {
  const id = toPositiveInt(alumnoId, 'alumnoId')
  const result = await query(
    `
      SELECT
        m.id,
        m.id_alumno,
        m.id_curso,
        m.fecha_matricula,
        m.estado,
        c.nombre AS curso_nombre,
        c.nivel,
        c.paralelo,
        c.anio_academico
      FROM matriculas_alumno m
      JOIN cursos c ON c.id = m.id_curso
      WHERE m.id_alumno = $1
      ORDER BY m.created_at DESC, m.id DESC
    `,
    [id],
  )
  return result.rows
}

export async function getMatriculaOptions() {
  const alumnosResult = await query(
    `
      SELECT
        a.id,
        p.rut,
        trim(concat_ws(' ', p.nombres, p.apellido_paterno, p.apellido_materno)) AS alumno_nombre
      FROM alumnos a
      JOIN personas p ON p.id = a.id_persona
      WHERE a.activo = TRUE
      ORDER BY p.apellido_paterno, p.apellido_materno, p.nombres
    `,
  )

  const cursosResult = await query(
    `
      SELECT id, nombre, nivel, paralelo, anio_academico
      FROM cursos
      WHERE activo = TRUE
      ORDER BY anio_academico, nivel, paralelo
    `,
  )

  return {
    alumnos: alumnosResult.rows.map((row) => ({
      id: row.id,
      label: `${row.alumno_nombre} - ${row.rut}`,
    })),
    cursos: cursosResult.rows.map((row) => ({
      id: row.id,
      label: `${row.nombre} (${row.nivel} ${row.paralelo})`,
    })),
  }
}
