import { query } from '../db.js'
import { isSmtpConfigured, verifyMailerConnection } from '../mailer.js'

export async function healthController(_req, res) {
  try {
    await query('SELECT 1')
    return res.json({ ok: true, smtpConfigured: isSmtpConfigured() })
  } catch {
    return res.status(500).json({ ok: false })
  }
}

export async function healthMailController(_req, res) {
  try {
    await verifyMailerConnection()
    return res.json({ ok: true })
  } catch (error) {
    return res.status(500).json({ ok: false, message: error.message })
  }
}
