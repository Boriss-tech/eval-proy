import bcrypt from 'bcryptjs'
import { query } from '../db.js'
import { getRuntimeConfig } from './config.service.js'

const DEFAULT_DOCENTE_PASSWORD = 'Docente1234'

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

function assertPasswordPolicy(password, policy) {
  if (typeof password !== 'string' || password.length === 0) {
    throw makeHttpError(400, 'newPassword es obligatoria.')
  }

  const minLength = Number(policy?.minLength || 8)
  const requireUppercase = Boolean(policy?.requireUppercase)
  const requireLowercase = Boolean(policy?.requireLowercase)
  const requireNumber = Boolean(policy?.requireNumber)
  const requireSpecial = Boolean(policy?.requireSpecial)
  const specialChars = String(policy?.specialChars || '!@#$%^&*()_+-=[]{};:\"\'.,<>/?\\|`~')

  if (password.length < minLength) {
    throw makeHttpError(400, `La contrasena debe tener al menos ${minLength} caracteres.`)
  }
  if (requireUppercase && !/[A-Z]/.test(password)) {
    throw makeHttpError(400, 'La contrasena debe incluir al menos una mayuscula.')
  }
  if (requireLowercase && !/[a-z]/.test(password)) {
    throw makeHttpError(400, 'La contrasena debe incluir al menos una minuscula.')
  }
  if (requireNumber && !/[0-9]/.test(password)) {
    throw makeHttpError(400, 'La contrasena debe incluir al menos un numero.')
  }
  if (requireSpecial) {
    const escaped = specialChars.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
    const specialRegex = new RegExp(`[${escaped}]`)
    if (!specialRegex.test(password)) {
      throw makeHttpError(400, 'La contrasena debe incluir al menos un caracter especial permitido.')
    }
  }
}

export async function listAdminUsers({ page = 1, limit = 10 }) {
  const sanitizedLimit = Number.isFinite(limit) ? Math.max(1, Math.min(100, Number(limit))) : 10
  const sanitizedPage = Number.isFinite(page) ? Math.max(1, Number(page)) : 1
  const offset = (sanitizedPage - 1) * sanitizedLimit

  const countResult = await query('SELECT COUNT(*)::int AS total FROM usuarios')
  const total = countResult.rows[0]?.total || 0

  const result = await query(
    `
      SELECT
        u.id,
        u.correo,
        u.activo,
        u.ultimo_login_at,
        u.created_at,
        trim(concat_ws(' ', p.nombres, p.apellido_paterno, p.apellido_materno)) AS nombre_completo,
        r.codigo AS role
      FROM usuarios u
      LEFT JOIN personas p ON p.id = u.id_persona
      LEFT JOIN usuario_roles ur ON ur.id_usuario = u.id
      LEFT JOIN roles r ON r.id = ur.id_rol
      ORDER BY u.created_at DESC, u.id DESC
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

export async function listRoles() {
  const result = await query('SELECT id, codigo, nombre FROM roles ORDER BY codigo ASC')
  return result.rows
}

export async function updateUserRole({ userId, roleCode }) {
  const parsedUserId = toPositiveInt(userId, 'userId')
  const normalizedCode = typeof roleCode === 'string' ? roleCode.trim().toUpperCase() : ''
  if (!normalizedCode) throw makeHttpError(400, 'roleCode es obligatorio.')

  const userResult = await query('SELECT id FROM usuarios WHERE id = $1', [parsedUserId])
  if (!userResult.rows[0]) throw makeHttpError(404, 'Usuario no encontrado.')

  const roleResult = await query('SELECT id, codigo FROM roles WHERE codigo = $1', [normalizedCode])
  if (!roleResult.rows[0]) throw makeHttpError(404, 'Rol no encontrado.')

  await query('DELETE FROM usuario_roles WHERE id_usuario = $1', [parsedUserId])
  await query('INSERT INTO usuario_roles (id_usuario, id_rol) VALUES ($1, $2)', [parsedUserId, roleResult.rows[0].id])

  return { userId: parsedUserId, role: roleResult.rows[0].codigo }
}

export async function updateUserPassword({ userId, newPassword }) {
  const parsedUserId = toPositiveInt(userId, 'userId')
  const userResult = await query('SELECT id FROM usuarios WHERE id = $1', [parsedUserId])
  if (!userResult.rows[0]) throw makeHttpError(404, 'Usuario no encontrado.')

  const runtimeConfig = await getRuntimeConfig()
  assertPasswordPolicy(newPassword, runtimeConfig.passwordPolicy)

  const passwordHash = await bcrypt.hash(newPassword, 10)
  await query('UPDATE usuarios SET password_hash = $1, updated_at = NOW() WHERE id = $2', [passwordHash, parsedUserId])

  return { userId: parsedUserId }
}

export async function updateUserStatus({ userId, activo, actorUserId = null }) {
  const parsedUserId = toPositiveInt(userId, 'userId')
  if (typeof activo !== 'boolean') throw makeHttpError(400, 'activo debe ser boolean.')

  if (Number(actorUserId) === parsedUserId && activo === false) {
    throw makeHttpError(409, 'No puedes desactivar tu propio usuario.')
  }

  const result = await query(
    'UPDATE usuarios SET activo = $1, updated_at = NOW() WHERE id = $2 RETURNING id, activo',
    [activo, parsedUserId],
  )

  if (!result.rows[0]) throw makeHttpError(404, 'Usuario no encontrado.')
  return result.rows[0]
}

export async function backfillDocenteUsers() {
  const docentesSinUsuario = await query(
    `
      SELECT d.id, d.id_persona, p.correo
      FROM docentes d
      JOIN personas p ON p.id = d.id_persona
      LEFT JOIN usuarios u ON u.id_persona = d.id_persona
      WHERE u.id IS NULL
    `,
  )

  const roleResult = await query("SELECT id FROM roles WHERE codigo = 'DOCENTE' LIMIT 1")
  if (!roleResult.rows[0]) {
    throw makeHttpError(500, 'No existe el rol DOCENTE en el sistema.')
  }

  let created = 0
  let skippedNoEmail = 0
  let skippedDuplicateEmail = 0

  for (const row of docentesSinUsuario.rows) {
    const correo = typeof row.correo === 'string' ? row.correo.trim() : ''
    if (!correo) {
      skippedNoEmail += 1
      continue
    }

    const emailExists = await query('SELECT id FROM usuarios WHERE correo = $1 LIMIT 1', [correo])
    if (emailExists.rows[0]) {
      skippedDuplicateEmail += 1
      continue
    }

    const passwordHash = await bcrypt.hash(DEFAULT_DOCENTE_PASSWORD, 10)
    const userResult = await query(
      `
        INSERT INTO usuarios (id_persona, correo, password_hash, activo)
        VALUES ($1, $2, $3, TRUE)
        RETURNING id
      `,
      [row.id_persona, correo, passwordHash],
    )

    await query('DELETE FROM usuario_roles WHERE id_usuario = $1', [userResult.rows[0].id])
    await query('INSERT INTO usuario_roles (id_usuario, id_rol) VALUES ($1, $2)', [
      userResult.rows[0].id,
      roleResult.rows[0].id,
    ])

    created += 1
  }

  return {
    created,
    skippedNoEmail,
    skippedDuplicateEmail,
    defaultPassword: DEFAULT_DOCENTE_PASSWORD,
  }
}
