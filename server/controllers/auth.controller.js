import { loginWithPassword, verifyMfa } from '../services/auth.service.js'
import { getClientIp } from '../utils/request.js'

export async function loginController(req, res) {
  const { email, password } = req.body || {}

  if (!email || !password) {
    return res.status(400).json({ message: 'Email y contrasena son obligatorios.' })
  }

  try {
    const data = await loginWithPassword({
      email,
      password,
      ipAddress: getClientIp(req),
      userAgent: req.headers['user-agent'] || null,
    })
    return res.json(data)
  } catch (error) {
    return res.status(error.status || 500).json({ message: error.message || 'Error interno de autenticacion.' })
  }
}

export async function verifyMfaController(req, res) {
  const { challengeId, pin } = req.body || {}

  if (!challengeId || !pin) {
    return res.status(400).json({ message: 'challengeId y PIN son obligatorios.' })
  }

  try {
    const data = await verifyMfa({
      challengeId,
      pin,
      ipAddress: getClientIp(req),
      userAgent: req.headers['user-agent'] || null,
    })
    return res.json(data)
  } catch (error) {
    return res.status(error.status || 500).json({ message: error.message || 'Error interno al verificar MFA.' })
  }
}
