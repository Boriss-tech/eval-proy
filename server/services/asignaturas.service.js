import { query } from '../db.js'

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

export async function listAsignaturas({ page = 1, limit = 10 }) {
  const sanitizedLimit = Number.isFinite(limit) ? Math.max(1, Math.min(100, Number(limit))) : 10
  const sanitizedPage = Number.isFinite(page) ? Math.max(1, Number(page)) : 1
  const offset = (sanitizedPage - 1) * sanitizedLimit

  const countResult = await query('SELECT COUNT(*)::int AS total FROM asignaturas')
  const total = countResult.rows[0]?.total || 0

  const result = await query(
    `
      SELECT id, codigo, nombre, descripcion, activo
      FROM asignaturas
      ORDER BY nombre ASC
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

export async function listAsignaturaOptions() {
  const result = await query(
    `
      SELECT id, codigo, nombre
      FROM asignaturas
      WHERE activo = TRUE
      ORDER BY nombre ASC
    `,
  )

  return result.rows.map((row) => ({
    id: row.id,
    label: `${row.codigo} - ${row.nombre}`,
  }))
}

export async function createAsignatura({ codigo, nombre, descripcion, activo = true }) {
  const requiredCodigo = normalizeRequired(codigo, 'codigo')
  const requiredNombre = normalizeRequired(nombre, 'nombre')
  const normalizedDescripcion = normalizeNullable(descripcion)

  try {
    const result = await query(
      `
        INSERT INTO asignaturas (codigo, nombre, descripcion, activo)
        VALUES ($1, $2, $3, $4)
        RETURNING id, codigo, nombre, descripcion, activo
      `,
      [requiredCodigo, requiredNombre, normalizedDescripcion, Boolean(activo)],
    )
    return result.rows[0]
  } catch (error) {
    if (error?.code === '23505') {
      throw makeHttpError(409, 'El codigo o nombre de asignatura ya existe.')
    }
    throw makeHttpError(error.status || 500, error.message || 'No se pudo crear la asignatura.')
  }
}

export async function updateAsignatura({ asignaturaId, codigo, nombre, descripcion, activo }) {
  const id = Number(asignaturaId)
  if (!Number.isInteger(id) || id <= 0) {
    throw makeHttpError(400, 'asignaturaId invalido.')
  }

  const requiredCodigo = normalizeRequired(codigo, 'codigo')
  const requiredNombre = normalizeRequired(nombre, 'nombre')
  const normalizedDescripcion = normalizeNullable(descripcion)

  try {
    const result = await query(
      `
        UPDATE asignaturas
        SET codigo = $1,
            nombre = $2,
            descripcion = $3,
            activo = $4
        WHERE id = $5
        RETURNING id, codigo, nombre, descripcion, activo
      `,
      [requiredCodigo, requiredNombre, normalizedDescripcion, Boolean(activo), id],
    )

    if (!result.rows[0]) {
      throw makeHttpError(404, 'Asignatura no encontrada.')
    }

    return result.rows[0]
  } catch (error) {
    if (error?.code === '23505') {
      throw makeHttpError(409, 'El codigo o nombre de asignatura ya existe.')
    }
    throw makeHttpError(error.status || 500, error.message || 'No se pudo actualizar la asignatura.')
  }
}
