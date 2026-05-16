import { getClientIp } from '../utils/request.js'
import {
  createApoderado,
  linkApoderadoToAlumno,
  listApoderadoAlumnoLinks,
  listApoderados,
} from '../services/apoderados.service.js'

export async function listApoderadosController(req, res) {
  const page = Number(req.query.page || 1)
  const limit = Number(req.query.limit || 10)

  try {
    const result = await listApoderados({ page, limit })
    return res.json(result)
  } catch {
    return res.status(500).json({ message: 'No se pudo obtener el listado de apoderados.' })
  }
}

export async function createApoderadoController(req, res) {
  try {
    const data = await createApoderado({
      ...req.body,
      ipAddress: getClientIp(req),
      userAgent: req.headers['user-agent'] || null,
    })

    return res.status(201).json({
      message: 'Apoderado registrado correctamente.',
      data,
    })
  } catch (error) {
    return res.status(error.status || 500).json({ message: error.message || 'No se pudo registrar el apoderado.' })
  }
}

export async function linkApoderadoToAlumnoController(req, res) {
  const apoderadoId = Number(req.params.id)

  try {
    const data = await linkApoderadoToAlumno({
      apoderadoId,
      ...req.body,
      ipAddress: getClientIp(req),
      userAgent: req.headers['user-agent'] || null,
    })

    return res.status(201).json({
      message: 'Apoderado vinculado al alumno correctamente.',
      data,
    })
  } catch (error) {
    return res.status(error.status || 500).json({ message: error.message || 'No se pudo vincular el apoderado.' })
  }
}

export async function listApoderadoAlumnoLinksController(req, res) {
  const apoderadoId = Number(req.params.id)

  try {
    const data = await listApoderadoAlumnoLinks({ apoderadoId })
    return res.json({ data })
  } catch (error) {
    return res.status(error.status || 500).json({ message: error.message || 'No se pudo obtener vinculos del apoderado.' })
  }
}
