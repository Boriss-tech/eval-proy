import bcrypt from 'bcryptjs'
import { query } from '../db.js'
import { sendMfaCodeEmail } from '../mailer.js'
import { saveAudit } from './audit.service.js'
import { getRuntimeConfig } from './config.service.js'

const ENABLE_PIN_PREVIEW = process.env.ENABLE_PIN_PREVIEW === 'true'

function makeHttpError(status, message) {
  const error = new Error(message)
  error.status = status
  return error
}

async function verifyPassword(password, storedHash) {
  if (storedHash.startsWith('$2a$') || storedHash.startsWith('$2b$') || storedHash.startsWith('$2y$')) {
    return bcrypt.compare(password, storedHash)
  }
  return password === storedHash
}

export async function loginWithPassword({ email, password, ipAddress, userAgent }) {
  const runtimeConfig = await getRuntimeConfig()
  const mfaConfig = runtimeConfig.mfa || {}
  const mfaEnabled = mfaConfig.enabled !== false
  const mfaPinLength = Number(mfaConfig.pinLength || 6)
  const mfaExpiresMinutes = Number(mfaConfig.expiresMinutes || process.env.MFA_EXPIRES_MINUTES || 10)
  const mfaMaxAttempts = Number(mfaConfig.maxAttempts || 5)

  const userResult = await query(
    `
      SELECT u.id, u.correo, u.password_hash, u.activo, p.nombres,
             r.codigo AS role
      FROM usuarios u
      LEFT JOIN personas p ON p.id = u.id_persona
      LEFT JOIN usuario_roles ur ON ur.id_usuario = u.id
      LEFT JOIN roles r ON r.id = ur.id_rol
      WHERE u.correo = $1
      LIMIT 1
    `,
    [email],
  )

  const user = userResult.rows[0]

  if (!user || !user.activo) {
    await saveAudit({
      eventType: 'LOGIN_FAILED',
      result: 'FAILED',
      description: 'Credenciales invalidas',
      ipAddress,
      userAgent,
      metadata: { email_intentado: email, reason: 'INVALID_CREDENTIALS' },
    })
    throw makeHttpError(401, 'Credenciales invalidas.')
  }

  const isValidPassword = await verifyPassword(password, user.password_hash)

  if (!isValidPassword) {
    await saveAudit({
      userId: user.id,
      eventType: 'LOGIN_FAILED',
      result: 'FAILED',
      entityType: 'usuarios',
      entityId: user.id,
      description: 'Credenciales invalidas',
      ipAddress,
      userAgent,
      metadata: { email_intentado: email, reason: 'INVALID_PASSWORD' },
    })
    throw makeHttpError(401, 'Credenciales invalidas.')
  }

  if (!mfaEnabled) {
    await query('UPDATE usuarios SET ultimo_login_at = NOW() WHERE id = $1', [user.id])
    await saveAudit({
      userId: user.id,
      eventType: 'LOGIN_SUCCESS',
      result: 'SUCCESS',
      entityType: 'usuarios',
      entityId: user.id,
      description: 'Login completado sin MFA (configuracion global)',
      ipAddress,
      userAgent,
      metadata: { channel: 'password_only' },
    })

    return {
      authenticated: true,
      mfa_required: false,
      user: {
        id: user.id,
        email: user.correo,
        nombre: user.nombres,
        role: user.role || null,
      },
    }
  }

  const min = 10 ** (mfaPinLength - 1)
  const max = (10 ** mfaPinLength) - 1
  const pin = `${Math.floor(min + Math.random() * (max - min + 1))}`
  const pinHash = await bcrypt.hash(pin, 10)

  const mfaResult = await query(
    `
      INSERT INTO codigos_mfa (
        id_usuario,
        proposito,
        canal,
        codigo_hash,
        expira_at,
        intentos_realizados,
        maximo_intentos,
        ip_solicitud,
        user_agent_solicitud
      ) VALUES ($1, 'login', 'email', $2, NOW() + ($5 || ' minutes')::interval, 0, $6, $3, $4)
      RETURNING id
    `,
    [user.id, pinHash, ipAddress, userAgent, String(mfaExpiresMinutes), mfaMaxAttempts],
  )

  const challengeId = mfaResult.rows[0].id

  try {
    await sendMfaCodeEmail({
      toEmail: user.correo,
      recipientName: user.nombres,
      pin,
    })
  } catch (mailError) {
    await query('DELETE FROM codigos_mfa WHERE id = $1', [challengeId])
    await saveAudit({
      userId: user.id,
      eventType: 'MFA_CODE_SEND_FAILED',
      result: 'FAILED',
      entityType: 'codigos_mfa',
      entityId: challengeId,
      description: 'No se pudo enviar el correo MFA',
      ipAddress,
      userAgent,
      metadata: { reason: 'EMAIL_SEND_ERROR', message: mailError.message },
    })
    throw makeHttpError(500, 'No se pudo enviar el correo de verificacion.')
  }

  await saveAudit({
    userId: user.id,
    eventType: 'MFA_CODE_SENT',
    result: 'SUCCESS',
    entityType: 'codigos_mfa',
    entityId: challengeId,
    description: 'PIN MFA generado para login',
    ipAddress,
    userAgent,
    metadata: { channel: 'email' },
  })

  return {
    mfa_required: true,
    challenge_id: challengeId,
    email: user.correo,
    nombre: user.nombres,
    ...(ENABLE_PIN_PREVIEW ? { pin_preview: pin } : {}),
  }
}

export async function verifyMfa({ challengeId, pin, ipAddress, userAgent }) {
  const mfaResult = await query(
    `
      SELECT m.id, m.id_usuario, m.codigo_hash, m.expira_at, m.consumido_at,
             m.intentos_realizados, m.maximo_intentos,
             u.correo, p.nombres,
             r.codigo AS role
      FROM codigos_mfa m
      JOIN usuarios u ON u.id = m.id_usuario
      LEFT JOIN personas p ON p.id = u.id_persona
      LEFT JOIN usuario_roles ur ON ur.id_usuario = u.id
      LEFT JOIN roles r ON r.id = ur.id_rol
      WHERE m.id = $1
    `,
    [challengeId],
  )

  const challenge = mfaResult.rows[0]

  if (!challenge) {
    throw makeHttpError(404, 'Desafio MFA no encontrado.')
  }

  if (challenge.consumido_at) {
    throw makeHttpError(400, 'Este codigo ya fue utilizado.')
  }

  if (new Date(challenge.expira_at) < new Date()) {
    await saveAudit({
      userId: challenge.id_usuario,
      eventType: 'MFA_FAILED',
      result: 'FAILED',
      entityType: 'codigos_mfa',
      entityId: challenge.id,
      description: 'PIN expirado',
      ipAddress,
      userAgent,
      metadata: { reason: 'EXPIRED_CODE' },
    })
    throw makeHttpError(400, 'El codigo MFA expiro.')
  }

  if (challenge.intentos_realizados >= challenge.maximo_intentos) {
    await saveAudit({
      userId: challenge.id_usuario,
      eventType: 'MFA_FAILED',
      result: 'FAILED',
      entityType: 'codigos_mfa',
      entityId: challenge.id,
      description: 'Maximo de intentos MFA alcanzado',
      ipAddress,
      userAgent,
      metadata: { reason: 'MAX_ATTEMPTS' },
    })
    throw makeHttpError(429, 'Maximo de intentos alcanzado.')
  }

  const okPin = await bcrypt.compare(pin, challenge.codigo_hash)

  if (!okPin) {
    await query('UPDATE codigos_mfa SET intentos_realizados = intentos_realizados + 1 WHERE id = $1', [challenge.id])
    await saveAudit({
      userId: challenge.id_usuario,
      eventType: 'MFA_FAILED',
      result: 'FAILED',
      entityType: 'codigos_mfa',
      entityId: challenge.id,
      description: 'PIN MFA incorrecto',
      ipAddress,
      userAgent,
      metadata: { reason: 'INVALID_CODE' },
    })
    throw makeHttpError(401, 'PIN incorrecto.')
  }

  await query('UPDATE codigos_mfa SET consumido_at = NOW() WHERE id = $1', [challenge.id])
  await query('UPDATE usuarios SET ultimo_login_at = NOW() WHERE id = $1', [challenge.id_usuario])

  await saveAudit({
    userId: challenge.id_usuario,
    eventType: 'LOGIN_SUCCESS',
    result: 'SUCCESS',
    entityType: 'usuarios',
    entityId: challenge.id_usuario,
    description: 'Login completado con MFA',
    ipAddress,
    userAgent,
    metadata: { channel: 'email' },
  })

  return {
    authenticated: true,
    user: {
      id: challenge.id_usuario,
      email: challenge.correo,
      nombre: challenge.nombres,
      role: challenge.role || null,
    },
  }
}
