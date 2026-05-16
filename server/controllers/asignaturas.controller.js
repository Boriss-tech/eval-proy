import {
  createAsignatura,
  listAsignaturaOptions,
  listAsignaturas,
  updateAsignatura,
} from '../services/asignaturas.service.js'

export async function listAsignaturasController(req, res) {
  const page = Number(req.query.page || 1)
  const limit = Number(req.query.limit || 10)

  try {
    const result = await listAsignaturas({ page, limit })
    return res.json(result)
  } catch {
    return res.status(500).json({ message: 'No se pudo obtener el listado de asignaturas.' })
  }
}

export async function listAsignaturaOptionsController(_req, res) {
  try {
    const data = await listAsignaturaOptions()
    return res.json({ data })
  } catch {
    return res.status(500).json({ message: 'No se pudo obtener las opciones de asignaturas.' })
  }
}

export async function createAsignaturaController(req, res) {
  try {
    const data = await createAsignatura(req.body || {})
    return res.status(201).json({ message: 'Asignatura creada correctamente.', data })
  } catch (error) {
    return res
      .status(error.status || 500)
      .json({ message: error.message || 'No se pudo crear la asignatura.' })
  }
}

export async function updateAsignaturaController(req, res) {
  try {
    const data = await updateAsignatura({ asignaturaId: req.params.id, ...(req.body || {}) })
    return res.json({ message: 'Asignatura actualizada correctamente.', data })
  } catch (error) {
    return res
      .status(error.status || 500)
      .json({ message: error.message || 'No se pudo actualizar la asignatura.' })
  }
}
