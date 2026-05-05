import { getRuntimeConfig } from '../services/config.service.js'

export async function getSystemTimeInfo() {
  const runtime = await getRuntimeConfig()
  const timezone = runtime.localization?.timezone || 'UTC'
  const locale = runtime.localization?.locale || 'es-CL'
  const now = new Date()

  const formatted = new Intl.DateTimeFormat(locale, {
    timeZone: timezone,
    dateStyle: 'full',
    timeStyle: 'long',
  }).format(now)

  return {
    nowUtcIso: now.toISOString(),
    timezone,
    locale,
    formatted,
  }
}
