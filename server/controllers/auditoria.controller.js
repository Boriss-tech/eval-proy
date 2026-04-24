import { listAuditLogs } from '../services/audit.service.js'

export async function listAuditoriaController(req, res) {
  const limit = Number(req.query.limit || 20)
  const page = Number(req.query.page || 1)

  try {
    const result = await listAuditLogs({ page, limit })
    return res.json(result)
  } catch {
    return res.status(500).json({ message: 'No se pudo obtener la auditoria.' })
  }
}
