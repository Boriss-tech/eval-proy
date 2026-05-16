import {
  closeMatricula,
  createMatricula,
  getMatriculaOptions,
  listMatriculas,
  listMatriculasByAlumno,
} from '../services/matriculas.service.js'

export async function listMatriculasController(req, res) {
  const page = Number(req.query.page || 1)
  const limit = Number(req.query.limit || 10)

  try {
    const result = await listMatriculas({ page, limit })
    return res.json(result)
  } catch {
    return res.status(500).json({ message: 'No se pudo obtener el listado de matriculas.' })
  }
}

export async function createMatriculaController(req, res) {
  try {
    const data = await createMatricula(req.body || {})
    return res.status(201).json({ message: 'Matricula creada correctamente.', data })
  } catch (error) {
    return res.status(error.status || 500).json({ message: error.message || 'No se pudo crear la matricula.' })
  }
}

export async function closeMatriculaController(req, res) {
  try {
    const data = await closeMatricula({
      matriculaId: req.params.id,
      estado: req.body?.estado,
    })
    return res.json({ message: 'Matricula cerrada correctamente.', data })
  } catch (error) {
    return res
      .status(error.status || 500)
      .json({ message: error.message || 'No se pudo cerrar la matricula.' })
  }
}

export async function listMatriculasByAlumnoController(req, res) {
  try {
    const data = await listMatriculasByAlumno(req.params.alumnoId)
    return res.json({ data })
  } catch (error) {
    return res
      .status(error.status || 500)
      .json({ message: error.message || 'No se pudo obtener historial de matriculas.' })
  }
}

export async function getMatriculaOptionsController(_req, res) {
  try {
    const data = await getMatriculaOptions()
    return res.json({ data })
  } catch {
    return res.status(500).json({ message: 'No se pudieron obtener opciones de matriculas.' })
  }
}
