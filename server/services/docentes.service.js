import { getClient, query } from '../db.js'
import bcrypt from 'bcryptjs'

const DEFAULT_DOCENTE_PASSWORD = 'Docente1234'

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

export async function listDocentes({ page = 1, limit = 10 }) {
  const sanitizedLimit = Number.isFinite(limit) ? Math.max(1, Math.min(100, Number(limit))) : 10
  const sanitizedPage = Number.isFinite(page) ? Math.max(1, Number(page)) : 1
  const offset = (sanitizedPage - 1) * sanitizedLimit

  const countResult = await query('SELECT COUNT(*)::int AS total FROM docentes')
  const total = countResult.rows[0]?.total || 0

  const result = await query(`
    SELECT d.id, p.nombres, p.apellido_paterno, p.apellido_materno, p.rut, p.correo, p.telefono, d.activo
    FROM docentes d
    JOIN personas p ON p.id = d.id_persona
    ORDER BY p.apellido_paterno, p.nombres
    LIMIT $1 OFFSET $2
  `, [sanitizedLimit, offset])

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

export async function createDocente({
  nombre,
  apellidoPaterno,
  apellidoMaterno,
  rut,
  genero,
  fechaNacimiento,
  nacionalidad,
  telefono,
  correo,
}) {
  const requiredNombre = normalizeRequired(nombre, 'nombre')
  const requiredApellidoPaterno = normalizeRequired(apellidoPaterno, 'apellidoPaterno')
  const requiredRut = normalizeRequired(rut, 'rut')

  const normalized = {
    apellidoMaterno: normalizeNullable(apellidoMaterno),
    genero: normalizeNullable(genero),
    fechaNacimiento: normalizeNullable(fechaNacimiento),
    nacionalidad: normalizeNullable(nacionalidad),
    telefono: normalizeNullable(telefono),
    correo: normalizeNullable(correo),
  }

  const client = await getClient()
  try {
    await client.query('BEGIN')

    const personaResult = await client.query(
      `
        INSERT INTO personas (
          rut,
          nombres,
          apellido_paterno,
          apellido_materno,
          fecha_nacimiento,
          genero,
          nacionalidad,
          correo,
          telefono
        ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9)
        RETURNING id
      `,
      [
        requiredRut,
        requiredNombre,
        requiredApellidoPaterno,
        normalized.apellidoMaterno,
        normalized.fechaNacimiento,
        normalized.genero,
        normalized.nacionalidad,
        normalized.correo,
        normalized.telefono,
      ],
    )

    const personaId = personaResult.rows[0].id

    const docenteResult = await client.query(
      `
        INSERT INTO docentes (id_persona, fecha_contratacion, activo)
        VALUES ($1, CURRENT_DATE, TRUE)
        RETURNING id
      `,
      [personaId],
    )

    let usuarioId = null
    let cuentaCreada = false
    let cuentaMensaje = 'No se creo cuenta de acceso porque el docente no tiene correo.'

    if (normalized.correo) {
      const passwordHash = await bcrypt.hash(DEFAULT_DOCENTE_PASSWORD, 10)

      const usuarioResult = await client.query(
        `
          INSERT INTO usuarios (id_persona, correo, password_hash, activo)
          VALUES ($1, $2, $3, TRUE)
          RETURNING id
        `,
        [personaId, normalized.correo, passwordHash],
      )

      const roleResult = await client.query("SELECT id FROM roles WHERE codigo = 'DOCENTE' LIMIT 1")
      if (!roleResult.rows[0]) {
        throw makeHttpError(500, 'No existe el rol DOCENTE en el sistema.')
      }

      usuarioId = usuarioResult.rows[0].id
      await client.query('DELETE FROM usuario_roles WHERE id_usuario = $1', [usuarioId])
      await client.query('INSERT INTO usuario_roles (id_usuario, id_rol) VALUES ($1, $2)', [
        usuarioId,
        roleResult.rows[0].id,
      ])

      cuentaCreada = true
      cuentaMensaje = `Cuenta de acceso creada para ${normalized.correo} con contrasena temporal ${DEFAULT_DOCENTE_PASSWORD}.`
    }

    await client.query('COMMIT')
    return {
      personaId,
      docenteId: docenteResult.rows[0].id,
      usuarioId,
      cuentaCreada,
      cuentaMensaje,
    }
  } catch (error) {
    await client.query('ROLLBACK')
    if (error?.code === '23505') {
      if (String(error?.constraint || '').includes('usuarios_correo')) {
        throw makeHttpError(409, 'El correo ya existe en usuarios. Use otro correo para crear cuenta de acceso.')
      }
      throw makeHttpError(409, 'El RUT ya existe en el sistema.')
    }
    throw makeHttpError(error.status || 500, error.message || 'No se pudo crear el docente.')
  } finally {
    client.release()
  }
}

export async function getAsignacionesByDocente(id_docente) {
  const result = await query(`
    SELECT DISTINCT
      $1::bigint AS id_docente,
      ca.id_curso,
      ca.id_asignatura,
      c.nombre AS curso_nombre,
      a.nombre AS asignatura_nombre,
      c.anio_academico,
      c.nivel,
      c.paralelo
    FROM docente_curso_asignaturas dca
    JOIN curso_asignaturas ca ON ca.id = dca.id_curso_asignatura
    JOIN cursos c ON c.id = ca.id_curso
    JOIN asignaturas a ON a.id = ca.id_asignatura
    WHERE dca.id_docente = $1
    ORDER BY c.anio_academico, c.nivel, c.paralelo, a.nombre
  `, [id_docente])
  return result.rows.map((row) => ({
    ...row,
    id_asignacion: `${row.id_docente}:${row.id_curso}:${row.id_asignatura}`,
  }))
}

export async function getOpcionesCursoAsignatura() {
  const result = await query(`
    SELECT DISTINCT
      ca.id_curso,
      ca.id_asignatura,
      c.nombre AS curso_nombre,
      a.nombre AS asignatura_nombre,
      c.anio_academico,
      c.nivel,
      c.paralelo
    FROM curso_asignaturas ca
    JOIN cursos c ON c.id = ca.id_curso
    JOIN asignaturas a ON a.id = ca.id_asignatura
    WHERE c.activo = true
      AND a.activo = true
    ORDER BY c.anio_academico, c.nivel, c.paralelo, a.nombre
  `)
  return result.rows.map((row) => ({
    ...row,
    id: `${row.id_curso}:${row.id_asignatura}`,
  }))
}

export async function asignarCursoAsignatura(id_docente, id_curso, id_asignatura) {
  const bloquesResult = await query(
    `
      SELECT id
      FROM curso_asignaturas
      WHERE id_curso = $1
        AND id_asignatura = $2
    `,
    [id_curso, id_asignatura],
  )

  if (bloquesResult.rows.length === 0) return null

  const insertResult = await query(
    `
      INSERT INTO docente_curso_asignaturas (id_docente, id_curso_asignatura)
      SELECT $1, x.id
      FROM unnest($2::bigint[]) AS x(id)
      ON CONFLICT ON CONSTRAINT uq_docente_curso_asignaturas_par DO NOTHING
      RETURNING id
    `,
    [
      id_docente,
      bloquesResult.rows.map((row) => row.id),
    ],
  )

  return {
    inserted: insertResult.rows.length,
    totalBloques: bloquesResult.rows.length,
  }
}

export async function asignarCursoAsignaturaLegacy(id_docente, id_curso_asignatura) {
  const result = await query(`
    INSERT INTO docente_curso_asignaturas (id_docente, id_curso_asignatura)
    VALUES ($1, $2)
    ON CONFLICT ON CONSTRAINT uq_docente_curso_asignaturas_par DO NOTHING
    RETURNING id
  `, [id_docente, id_curso_asignatura])
  return result.rows[0]
}

export async function desasignarCursoAsignatura(id_docente, id_curso, id_asignatura) {
  await query(`
    DELETE FROM docente_curso_asignaturas dca
    USING curso_asignaturas ca
    WHERE dca.id_curso_asignatura = ca.id
      AND dca.id_docente = $1
      AND ca.id_curso = $2
      AND ca.id_asignatura = $3
  `, [id_docente, id_curso, id_asignatura])
  return { success: true }
}

export async function desasignarCursoAsignaturaLegacy(id_asignacion) {
  await query(
    `
      DELETE FROM docente_curso_asignaturas
      WHERE id = $1
    `,
    [id_asignacion],
  )
  return { success: true }
}

export async function getMisCursos(id_usuario) {
  const result = await query(`
    SELECT c.nombre AS curso_nombre, a.nombre AS asignatura_nombre
    FROM usuarios u
    JOIN docentes d ON d.id_persona = u.id_persona
    JOIN docente_curso_asignaturas dca ON dca.id_docente = d.id
    JOIN curso_asignaturas ca ON ca.id = dca.id_curso_asignatura
    JOIN cursos c ON c.id = ca.id_curso
    JOIN asignaturas a ON a.id = ca.id_asignatura
    WHERE u.id = $1
  `, [id_usuario])
  return result.rows
}
