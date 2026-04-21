import { query } from '../db.js'

export async function saveAudit({
  userId = null,
  eventType,
  result,
  entityType = null,
  entityId = null,
  description = null,
  ipAddress = null,
  userAgent = null,
  metadata = null,
}) {
  await query(
    `
      INSERT INTO auditoria (
        id_usuario,
        tipo_evento,
        resultado_evento,
        entidad_tipo,
        entidad_id,
        descripcion,
        ip_address,
        user_agent,
        metadata
      ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9::jsonb)
    `,
    [
      userId,
      eventType,
      result,
      entityType,
      entityId,
      description,
      ipAddress,
      userAgent,
      metadata ? JSON.stringify(metadata) : null,
    ],
  )
}
