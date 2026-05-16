import {
  addCursoAsignatura,
  createCurso,
  getDiasSemana,
  getNivelesPermitidos,
  listCursoAsignaturas,
  listCursos,
  removeCursoAsignatura,
  updateCurso,
} from '../services/cursos.service.js'

export async function listNivelesPermitidosController(_req, res) {
  return res.json({ data: getNivelesPermitidos() })
}

export async function listDiasSemanaController(_req, res) {
  return res.json({ data: getDiasSemana() })
}

export async function listCursosController(req, res) {
  const page = Number(req.query.page || 1)
  const limit = Number(req.query.limit || 10)

  try {
    const result = await listCursos({ page, limit })
    return res.json(result)
  } catch {
    return res.status(500).json({ message: 'No se pudo obtener el listado de cursos.' })
  }
}

export async function createCursoController(req, res) {
  try {
    const data = await createCurso(req.body || {})
    return res.status(201).json({ message: 'Curso creado correctamente.', data })
  } catch (error) {
    return res.status(error.status || 500).json({ message: error.message || 'No se pudo crear el curso.' })
  }
}

export async function updateCursoController(req, res) {
  try {
    const data = await updateCurso({ cursoId: req.params.id, ...(req.body || {}) })
    return res.json({ message: 'Curso actualizado correctamente.', data })
  } catch (error) {
    return res
      .status(error.status || 500)
      .json({ message: error.message || 'No se pudo actualizar el curso.' })
  }
}

export async function listCursoAsignaturasController(req, res) {
  try {
    const { dia } = req.query
    const data = await listCourseAsignaturas(req.params.id, dia || null)
    return res.json({ data })
  } catch (error) {
    return res
      .status(error.status || 500)
      .json({ message: error.message || 'No se pudo obtener la malla del curso.' })
  }
}

async function listCourseAsignaturas(cursoId, diaSemana) {
  return listCursoAsignaturas(cursoId, diaSemana)
}

export async function addCursoAsignaturaController(req, res) {
  try {
    const data = await addCursoAsignatura({
      cursoId: req.params.id,
      asignaturaId: req.body?.asignaturaId,
      diaSemana: req.body?.diaSemana,
      horaInicio: req.body?.horaInicio,
      bloques: req.body?.bloques,
    })
    return res.status(201).json({ message: 'Asignatura vinculada correctamente.', data })
  } catch (error) {
    return res
      .status(error.status || 500)
      .json({ message: error.message || 'No se pudo vincular la asignatura al curso.' })
  }
}

export async function removeCursoAsignaturaController(req, res) {
  try {
    await removeCursoAsignatura({ cursoId: req.params.id, cursoAsignaturaId: req.params.cursoAsignaturaId })
    return res.json({ message: 'Relacion curso-asignatura eliminada correctamente.' })
  } catch (error) {
    return res
      .status(error.status || 500)
      .json({ message: error.message || 'No se pudo eliminar la relacion curso-asignatura.' })
  }
}