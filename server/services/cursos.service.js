import { query } from '../db.js'

const NIVELES_PERMITIDOS = [
  'Pre-Kinder',
  'Kinder',
  '1 Basico',
  '2 Basico',
  '3 Basico',
  '4 Basico',
  '5 Basico',
  '6 Basico',
  '7 Basico',
  '8 Basico',
  '1 Medio',
  '2 Medio',
  '3 Medio',
  '4 Medio',
]

const DIAS_SEMANA = ['LUNES', 'MARTES', 'MIERCOLES', 'JUEVES', 'VIERNES']

function makeHttpError(status, message) {
  const error = new Error(message)
  error.status = status
  return error
}

function normalizeNullable(value) {
  if (typeof value !== 'string') return null
  const trimmed = value.trim()
  return trimmed.length > 0 ? trimmed : null
}

function normalizeRequired(value, fieldName) {
  const normalized = normalizeNullable(value)
  if (!normalized) throw makeHttpError(400, `${fieldName} es obligatorio.`)
  return normalized
}

export function getNivelesPermitidos() {
  return [...NIVELES_PERMITIDOS]
}

export function getDiasSemana() {
  return [...DIAS_SEMANA]
}

export async function listCursos({ page = 1, limit = 10 }) {
  const sanitizedLimit = Number.isFinite(limit) ? Math.max(1, Math.min(100, Number(limit))) : 10
  const sanitizedPage = Number.isFinite(page) ? Math.max(1, Number(page)) : 1
  const offset = (sanitizedPage - 1) * sanitizedLimit

  const countResult = await query('SELECT COUNT(*)::int AS total FROM cursos')
  const total = countResult.rows[0]?.total || 0

  const result = await query(
    `
      SELECT 
        c.id, 
        c.anio_academico, 
        c.nivel, 
        c.paralelo, 
        c.nombre, 
        c.activo, 
        c.created_at,
        COUNT(ca.id)::int AS asignaturas_configuradas
      FROM cursos c
      LEFT JOIN curso_asignaturas ca
        ON ca.id_curso = c.id
       AND ca.dia_semana IS NOT NULL
       AND ca.hora_inicio IS NOT NULL
      GROUP BY c.id, c.anio_academico, c.nivel, c.paralelo, c.nombre, c.activo, c.created_at
      ORDER BY c.created_at DESC
      LIMIT $1 OFFSET $2
    `,
    [sanitizedLimit, offset],
  )

  return {
    data: result.rows.map((row) => ({
      id: row.id,
      anio_academico: row.anio_academico,
      nivel: row.nivel,
      paralelo: row.paralelo,
      nombre: row.nombre,
      activo: row.activo,
      created_at: row.created_at,
      asignaturas_configuradas: row.asignaturas_configuradas || 0,
    })),
    pagination: {
      page: sanitizedPage,
      limit: sanitizedLimit,
      total,
      totalPages: Math.max(1, Math.ceil(total / sanitizedLimit)),
    },
  }
}

export async function createCurso({ anioAcademico, nivel, paralelo, nombre, activo = true }) {
  const requiredAnioAcademico = normalizeRequired(anioAcademico, 'anioAcademico')
  const requiredNivel = normalizeRequired(nivel, 'nivel')
  const requiredParalelo = normalizeRequired(paralelo, 'paralelo')
  const requiredNombre = normalizeRequired(nombre, 'nombre')

  if (!NIVELES_PERMITIDOS.includes(requiredNivel)) {
    throw makeHttpError(400, 'nivel invalido. Debe seleccionarse desde el catalogo permitido.')
  }

  try {
    const result = await query(
      `
        INSERT INTO cursos (anio_academico, nivel, paralelo, nombre, activo)
        VALUES ($1, $2, $3, $4, $5)
        RETURNING id, anio_academico, nivel, paralelo, nombre, activo
      `,
      [requiredAnioAcademico, requiredNivel, requiredParalelo, requiredNombre, Boolean(activo)],
    )
    return result.rows[0]
  } catch (error) {
    if (error?.code === '23505') {
      throw makeHttpError(409, 'Ya existe un curso con ese anio academico, nivel y paralelo.')
    }
    throw makeHttpError(error.status || 500, error.message || 'No se pudo crear el curso.')
  }
}

export async function updateCurso({ cursoId, anioAcademico, nivel, paralelo, nombre, activo }) {
  const id = Number(cursoId)
  if (!Number.isInteger(id) || id <= 0) {
    throw makeHttpError(400, 'cursoId invalido.')
  }

  const requiredAnioAcademico = normalizeRequired(anioAcademico, 'anioAcademico')
  const requiredNivel = normalizeRequired(nivel, 'nivel')
  const requiredParalelo = normalizeRequired(paralelo, 'paralelo')
  const requiredNombre = normalizeRequired(nombre, 'nombre')

  if (!NIVELES_PERMITIDOS.includes(requiredNivel)) {
    throw makeHttpError(400, 'nivel invalido. Debe seleccionarse desde el catalogo permitido.')
  }

  try {
    const result = await query(
      `
        UPDATE cursos
        SET anio_academico = $1,
            nivel = $2,
            paralelo = $3,
            nombre = $4,
            activo = $5,
            updated_at = NOW()
        WHERE id = $6
        RETURNING id, anio_academico, nivel, paralelo, nombre, activo
      `,
      [requiredAnioAcademico, requiredNivel, requiredParalelo, requiredNombre, Boolean(activo), id],
    )

    if (!result.rows[0]) {
      throw makeHttpError(404, 'Curso no encontrado.')
    }

    return result.rows[0]
  } catch (error) {
    if (error?.code === '23505') {
      throw makeHttpError(409, 'Ya existe un curso con ese anio academico, nivel y paralelo.')
    }
    throw makeHttpError(error.status || 500, error.message || 'No se pudo actualizar el curso.')
  }
}

export async function listCursoAsignaturas(cursoId, diaSemana = null) {
  const id = Number(cursoId)
  if (!Number.isInteger(id) || id <= 0) {
    throw makeHttpError(400, 'cursoId invalido.')
  }

  let sql = `
    SELECT
      ca.id,
      ca.id_curso,
      ca.id_asignatura,
      ca.dia_semana,
      ca.hora_inicio,
      ca.bloques,
      a.codigo AS asignatura_codigo,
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
      JOIN docente_curso_asignaturas dca ON dca.id_curso_asignatura = ca2.id
      JOIN docentes d ON d.id = dca.id_docente
      JOIN personas p ON p.id = d.id_persona
      GROUP BY ca2.id_curso, ca2.id_asignatura
    ) AS docentes_por_asignatura
      ON docentes_por_asignatura.id_curso = ca.id_curso
     AND docentes_por_asignatura.id_asignatura = ca.id_asignatura
    WHERE ca.id_curso = $1
  `
  const params = [id]

  if (diaSemana && DIAS_SEMANA.includes(diaSemana.toUpperCase())) {
    sql += ' AND ca.dia_semana = $2'
    params.push(diaSemana.toUpperCase())
  }

  sql += ' ORDER BY ca.dia_semana, ca.hora_inicio'

  const result = await query(sql, params)
  return result.rows
}

export async function addCursoAsignatura({ cursoId, asignaturaId, diaSemana, horaInicio, bloques = 1 }) {
  const parsedCursoId = Number(cursoId)
  const parsedAsignaturaId = Number(asignaturaId)
  const normalizedDia = normalizeRequired(diaSemana, 'diaSemana').toUpperCase()
  const normalizedHora = normalizeNullable(horaInicio)
  const parsedBloques = Number(bloques)

  if (!Number.isInteger(parsedCursoId) || parsedCursoId <= 0) {
    throw makeHttpError(400, 'cursoId invalido.')
  }
  if (!Number.isInteger(parsedAsignaturaId) || parsedAsignaturaId <= 0) {
    throw makeHttpError(400, 'asignaturaId invalido.')
  }
  if (!DIAS_SEMANA.includes(normalizedDia)) {
    throw makeHttpError(400, 'diaSemana invalido. Debe ser LUNES, MARTES, MIERCOLES, JUEVES o VIERNES.')
  }
  if (!normalizedHora) {
    throw makeHttpError(400, 'horaInicio es obligatoria.')
  }
  if (!Number.isInteger(parsedBloques) || parsedBloques < 1 || parsedBloques > 4) {
    throw makeHttpError(400, 'bloques debe ser un entero entre 1 y 4.')
  }

  // Validar que la hora esté dentro del rango escolar
  const horaParts = normalizedHora.split(':')
  const horaNum = parseInt(horaParts[0]) * 60 + parseInt(horaParts[1])
  const minutosFin = horaNum + parsedBloques * 45

  if (horaNum < 8 * 60 || minutosFin > 16 * 60 + 30) {
    throw makeHttpError(400, 'El horario debe estar dentro del rango escolar (08:00 - 16:30).')
  }

  // Validar conflictos de horario
  const horaFinCalculada = `${Math.floor((horaNum + parsedBloques * 45) / 60).toString().padStart(2, '0')}:${((horaNum + parsedBloques * 45) % 60).toString().padStart(2, '0')}`

  const conflictosResult = await query(
    `
      SELECT ca.id, ca.dia_semana, ca.hora_inicio, ca.bloques, a.nombre AS asignatura_nombre
      FROM curso_asignaturas ca
      JOIN asignaturas a ON a.id = ca.id_asignatura
      WHERE ca.id_curso = $1
        AND ca.dia_semana = $2
        AND (
          (ca.hora_inicio < $4::time AND (ca.hora_inicio + (ca.bloques * INTERVAL '45 minutes')) > $3::time)
          OR
          (ca.hora_inicio >= $3::time AND ca.hora_inicio < $4::time)
        )
    `,
    [parsedCursoId, normalizedDia, normalizedHora, horaFinCalculada],
  )

  if (conflictosResult.rows.length > 0) {
    const conflicto = conflictosResult.rows[0]
    throw makeHttpError(409, `Conflicto de horario con "${conflicto.asignatura_nombre}" (${conflicto.hora_inicio}).`)
  }

  try {
    const result = await query(
      `
        INSERT INTO curso_asignaturas (id_curso, id_asignatura, dia_semana, hora_inicio, bloques)
        VALUES ($1, $2, $3, $4, $5)
        RETURNING id
      `,
      [parsedCursoId, parsedAsignaturaId, normalizedDia, normalizedHora, parsedBloques],
    )
    return result.rows[0]
  } catch (error) {
    if (error?.code === '23505') {
      throw makeHttpError(409, 'Ya existe un horario para esta asignatura en este día y hora.')
    }
    if (error?.code === '23503') {
      throw makeHttpError(404, 'Curso o asignatura no encontrado.')
    }
    throw makeHttpError(error.status || 500, error.message || 'No se pudo vincular la asignatura al curso.')
  }
}

export async function removeCursoAsignatura({ cursoId, cursoAsignaturaId }) {
  const parsedCursoId = Number(cursoId)
  const parsedCursoAsignaturaId = Number(cursoAsignaturaId)

  if (!Number.isInteger(parsedCursoId) || parsedCursoId <= 0) {
    throw makeHttpError(400, 'cursoId invalido.')
  }
  if (!Number.isInteger(parsedCursoAsignaturaId) || parsedCursoAsignaturaId <= 0) {
    throw makeHttpError(400, 'cursoAsignaturaId invalido.')
  }

  const result = await query('DELETE FROM curso_asignaturas WHERE id = $1 AND id_curso = $2 RETURNING id', [
    parsedCursoAsignaturaId,
    parsedCursoId,
  ])

  if (!result.rows[0]) {
    throw makeHttpError(404, 'Relacion curso-asignatura no encontrada.')
  }
}
