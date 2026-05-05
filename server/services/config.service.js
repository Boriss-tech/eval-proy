import { query } from '../db.js'

const ALLOWED_KEYS = new Set(['security.password_policy', 'security.mfa', 'localization'])
const CACHE_TTL_MS = 15000

let runtimeCache = null
let runtimeCacheAt = 0

function isObject(value) {
  return Boolean(value) && typeof value === 'object' && !Array.isArray(value)
}

function assertBoolean(value, fieldName) {
  if (typeof value !== 'boolean') {
    throw new Error(`${fieldName} debe ser boolean.`)
  }
}

function assertInteger(value, fieldName, min = Number.MIN_SAFE_INTEGER) {
  if (!Number.isInteger(value) || value < min) {
    throw new Error(`${fieldName} debe ser numero entero >= ${min}.`)
  }
}

export function assertAllowedKey(key) {
  if (!ALLOWED_KEYS.has(key)) {
    throw new Error(`Clave no permitida. Usa: ${Array.from(ALLOWED_KEYS).join(', ')}`)
  }
}

async function timezoneExists(timezone) {
  const result = await query('SELECT 1 FROM pg_timezone_names WHERE name = $1 LIMIT 1', [timezone])
  return result.rowCount > 0
}

export async function validateConfigValue(key, value) {
  if (!isObject(value)) {
    throw new Error('valor debe ser un objeto JSON.')
  }

  if (key === 'security.password_policy') {
    assertInteger(value.minLength, 'minLength', 6)
    assertBoolean(value.requireUppercase, 'requireUppercase')
    assertBoolean(value.requireLowercase, 'requireLowercase')
    assertBoolean(value.requireNumber, 'requireNumber')
    assertBoolean(value.requireSpecial, 'requireSpecial')

    if (value.requireSpecial) {
      if (typeof value.specialChars !== 'string' || value.specialChars.length === 0) {
        throw new Error('specialChars debe ser string no vacio cuando requireSpecial=true.')
      }
    }
  }

  if (key === 'security.mfa') {
    assertBoolean(value.enabled, 'enabled')
    if (value.channel !== 'email') {
      throw new Error('channel debe ser "email".')
    }
    assertInteger(value.pinLength, 'pinLength', 4)
    assertInteger(value.expiresMinutes, 'expiresMinutes', 1)
    assertInteger(value.maxAttempts, 'maxAttempts', 1)
  }

  if (key === 'localization') {
    if (typeof value.timezone !== 'string' || value.timezone.length === 0) {
      throw new Error('timezone debe ser un string no vacio.')
    }
    if (!(await timezoneExists(value.timezone))) {
      throw new Error(`timezone invalida: ${value.timezone}`)
    }
    if (typeof value.locale !== 'string' || value.locale.length === 0) {
      throw new Error('locale debe ser un string no vacio.')
    }
  }
}

export async function listConfig() {
  const result = await query(
    'SELECT clave, valor, descripcion, updated_at FROM configuracion ORDER BY clave ASC',
  )
  return result.rows
}

export async function getConfigByKey(key) {
  const result = await query(
    'SELECT clave, valor, descripcion, updated_at FROM configuracion WHERE clave = $1',
    [key],
  )
  return result.rows[0] || null
}

export async function upsertConfig({ key, value, description = null }) {
  const result = await query(
    `
      INSERT INTO configuracion (clave, valor, descripcion, updated_at)
      VALUES ($1, $2::jsonb, $3, NOW())
      ON CONFLICT (clave)
      DO UPDATE SET valor = EXCLUDED.valor, descripcion = EXCLUDED.descripcion, updated_at = NOW()
      RETURNING clave, valor, descripcion, updated_at
    `,
    [key, JSON.stringify(value), description],
  )

  invalidateRuntimeConfigCache()
  return result.rows[0]
}

export function invalidateRuntimeConfigCache() {
  runtimeCache = null
  runtimeCacheAt = 0
}

export async function getRuntimeConfig() {
  const now = Date.now()
  if (runtimeCache && now - runtimeCacheAt < CACHE_TTL_MS) {
    return runtimeCache
  }

  const rows = await listConfig()
  const map = Object.fromEntries(rows.map((row) => [row.clave, row.valor]))

  runtimeCache = {
    passwordPolicy: map['security.password_policy'] || null,
    mfa: map['security.mfa'] || null,
    localization: map.localization || null,
  }
  runtimeCacheAt = now
  return runtimeCache
}

export async function listTimezones() {
  const result = await query('SELECT name FROM pg_timezone_names ORDER BY name ASC')
  return result.rows.map((row) => row.name)
}
