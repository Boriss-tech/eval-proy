import { query } from '../db.js'

function makeHttpError(status, message) {
  const error = new Error(message)
  error.status = status
  return error
}

export async function listCursosCalificaciones({ idUsuario, esAdmin = false }) {
  const userId = Number(idUsuario)

  if (!esAdmin && (!Number.isInteger(userId) || userId <= 0)) {
    throw makeHttpError(400, 'idUsuario es obligatorio para docentes.')
  }

  if (esAdmin) {
    const result = await query(`
      SELECT c.id, c.nombre, c.nivel, c.paralelo, c.anio_academico,
             COUNT(ma.id)::int AS total_alumnos
      FROM cursos c
      LEFT JOIN matriculas_alumno ma ON ma.id_curso = c.id AND ma.estado = 'ACTIVA'
      WHERE c.activo = TRUE
      GROUP BY c.id
      ORDER BY c.anio_academico, c.nivel, c.paralelo
    `)
    return result.rows
  }

  const result = await query(`
    SELECT DISTINCT c.id, c.nombre, c.nivel, c.paralelo, c.anio_academico,
           COUNT(ma.id)::int AS total_alumnos
    FROM usuarios u
    JOIN docentes d ON d.id_persona = u.id_persona
    JOIN docente_curso_asignaturas dca ON dca.id_docente = d.id
    JOIN curso_asignaturas ca ON ca.id = dca.id_curso_asignatura
    JOIN cursos c ON c.id = ca.id_curso
    LEFT JOIN matriculas_alumno ma ON ma.id_curso = c.id AND ma.estado = 'ACTIVA'
    WHERE u.id = $1 AND c.activo = TRUE
    GROUP BY c.id
    ORDER BY c.anio_academico, c.nivel, c.paralelo
  `, [userId])

  return result.rows
}

export async function listAsignaturasCalificaciones({ cursoId, idUsuario, esAdmin = false }) {
  const parsedCursoId = Number(cursoId)
  if (!Number.isInteger(parsedCursoId) || parsedCursoId <= 0) {
    throw makeHttpError(400, 'cursoId invalido.')
  }

  const userId = Number(idUsuario)
  const params = [parsedCursoId]
  let sql = `
    SELECT DISTINCT
      ca.id_curso,
      ca.id_asignatura,
      a.nombre AS asignatura_nombre
    FROM curso_asignaturas ca
    JOIN asignaturas a ON a.id = ca.id_asignatura
    WHERE ca.id_curso = $1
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
        WHERE u.id = $2
          AND dca.id_curso_asignatura = ca.id
      )
    `
    params.push(userId)
  }

  sql += ' ORDER BY a.nombre'
  const result = await query(sql, params)
  return result.rows
}

export async function listAlumnosCalificaciones({ cursoId, asignaturaId }) {
  const parsedCursoId = Number(cursoId)
  const parsedAsignaturaId = Number(asignaturaId)

  if (!Number.isInteger(parsedCursoId) || parsedCursoId <= 0) {
    throw makeHttpError(400, 'cursoId invalido.')
  }
  if (!Number.isInteger(parsedAsignaturaId) || parsedAsignaturaId <= 0) {
    throw makeHttpError(400, 'asignaturaId invalido.')
  }

  try {
    const result = await query(
      `
        SELECT
          ma.id AS id_matricula_alumno,
          al.id AS id_alumno,
          trim(concat_ws(' ', p.apellido_paterno, p.apellido_materno, p.nombres)) AS alumno_nombre,
          COALESCE(c.notas, '["", "", "", "", ""]'::jsonb) AS notas
        FROM matriculas_alumno ma
        JOIN alumnos al ON al.id = ma.id_alumno
        JOIN personas p ON p.id = al.id_persona
        LEFT JOIN calificaciones c
          ON c.id_matricula_alumno = ma.id
         AND c.id_asignatura = $2
        WHERE ma.id_curso = $1
          AND ma.estado = 'ACTIVA'
        ORDER BY p.apellido_paterno, p.apellido_materno, p.nombres
      `,
      [parsedCursoId, parsedAsignaturaId],
    )

    return result.rows
  } catch (error) {
    if (error?.code === '42P01') {
      const fallback = await query(
        `
          SELECT
            ma.id AS id_matricula_alumno,
            al.id AS id_alumno,
            trim(concat_ws(' ', p.apellido_paterno, p.apellido_materno, p.nombres)) AS alumno_nombre,
            '["", "", "", "", ""]'::jsonb AS notas
          FROM matriculas_alumno ma
          JOIN alumnos al ON al.id = ma.id_alumno
          JOIN personas p ON p.id = al.id_persona
          WHERE ma.id_curso = $1
            AND ma.estado = 'ACTIVA'
          ORDER BY p.apellido_paterno, p.apellido_materno, p.nombres
        `,
        [parsedCursoId],
      )
      return fallback.rows
    }
    throw error
  }
}

export async function saveCalificacionesLote({ asignaturaId, registros }) {
  const parsedAsignaturaId = Number(asignaturaId)
  if (!Number.isInteger(parsedAsignaturaId) || parsedAsignaturaId <= 0) {
    throw makeHttpError(400, 'asignaturaId invalido.')
  }

  if (!Array.isArray(registros) || registros.length === 0) {
    throw makeHttpError(400, 'Debe enviar al menos un registro de calificacion.')
  }

  const values = []
  const placeholders = []

  registros.forEach((item, index) => {
    const idMatriculaAlumno = Number(item?.id_matricula_alumno)
    if (!Number.isInteger(idMatriculaAlumno) || idMatriculaAlumno <= 0) {
      throw makeHttpError(400, 'id_matricula_alumno invalido en uno de los registros.')
    }
    
    // Ensure notas is exactly 5 elements array of strings
    const notas = Array.isArray(item?.notas) ? item.notas.map(n => String(n || '')).slice(0, 5) : ['', '', '', '', '']
    while (notas.length < 5) notas.push('')

    const base = index * 3
    placeholders.push(`($${base + 1}, $${base + 2}, $${base + 3}::jsonb)`)
    values.push(idMatriculaAlumno, parsedAsignaturaId, JSON.stringify(notas))
  })

  try {
    const result = await query(
      `
        INSERT INTO calificaciones (
          id_matricula_alumno,
          id_asignatura,
          notas
        )
        VALUES ${placeholders.join(', ')}
        ON CONFLICT (id_matricula_alumno, id_asignatura)
        DO UPDATE SET
          notas = EXCLUDED.notas,
          updated_at = now()
        RETURNING id
      `,
      values,
    )

    return { total: result.rows.length }
  } catch (error) {
    if (error?.code === '42P01') {
      throw makeHttpError(
        500,
        'La tabla calificaciones no existe. Ejecuta la migracion 007_calificaciones.sql en la base de datos.',
      )
    }
    throw error
  }
}
