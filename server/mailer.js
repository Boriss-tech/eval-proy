import nodemailer from 'nodemailer'

let transporter

export function isSmtpConfigured() {
  return Boolean(
    process.env.SMTP_HOST &&
      process.env.SMTP_PORT &&
      process.env.SMTP_USER &&
      process.env.SMTP_PASS &&
      process.env.MAIL_FROM,
  )
}

function getTransporter() {
  if (!isSmtpConfigured()) {
    throw new Error('SMTP no configurado. Define SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASS y MAIL_FROM.')
  }

  if (!transporter) {
    transporter = nodemailer.createTransport({
      host: process.env.SMTP_HOST,
      port: Number(process.env.SMTP_PORT),
      secure: process.env.SMTP_SECURE === 'true',
      auth: {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASS,
      },
    })
  }

  return transporter
}

export async function sendMfaCodeEmail({ toEmail, recipientName, pin }) {
  const mailer = getTransporter()
  const appName = process.env.APP_NAME || 'Eval Proy'
  const expiresMinutes = Number(process.env.MFA_EXPIRES_MINUTES || 10)
  const displayName = recipientName || 'usuario'

  const subject = `${appName} - Codigo MFA`
  const text = [
    `Hola ${displayName},`,
    '',
    `Tu codigo de verificacion es: ${pin}`,
    `Este codigo expira en ${expiresMinutes} minutos.`,
    '',
    'Si no solicitaste este codigo, ignora este mensaje.',
  ].join('\n')

  const html = `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
      <h2 style="color: #0b3a78;">${appName}</h2>
      <p>Hola <strong>${displayName}</strong>,</p>
      <p>Tu codigo de verificacion es:</p>
      <p style="font-size: 32px; letter-spacing: 8px; font-weight: bold; color: #0b3a78;">${pin}</p>
      <p>Este codigo expira en ${expiresMinutes} minutos.</p>
      <p>Si no solicitaste este codigo, ignora este mensaje.</p>
    </div>
  `

  await mailer.sendMail({
    from: process.env.MAIL_FROM,
    to: toEmail,
    subject,
    text,
    html,
  })
}

export async function verifyMailerConnection() {
  const mailer = getTransporter()
  await mailer.verify()
}
