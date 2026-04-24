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

export async function listAuditLogs({ page = 1, limit = 20 }) {
  const sanitizedLimit = Number.isFinite(limit) ? Math.max(1, Math.min(200, Number(limit))) : 20
  const sanitizedPage = Number.isFinite(page) ? Math.max(1, Number(page)) : 1
  const offset = (sanitizedPage - 1) * sanitizedLimit

  const countResult = await query('SELECT COUNT(*)::int AS total FROM auditoria')
  const total = countResult.rows[0]?.total || 0

  const result = await query(
    `
      SELECT
        a.id,
        a.id_usuario,
        a.tipo_evento,
        a.resultado_evento,
        a.entidad_tipo,
        a.entidad_id,
        a.descripcion,
        a.ip_address,
        a.user_agent,
        a.metadata,
        a.created_at,
        u.correo AS usuario_correo,
        p.nombres AS usuario_nombre
      FROM auditoria a
      LEFT JOIN usuarios u ON u.id = a.id_usuario
      LEFT JOIN personas p ON p.id = u.id_persona
      ORDER BY a.created_at DESC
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
