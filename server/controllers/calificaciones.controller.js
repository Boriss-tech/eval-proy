import * as calificacionesService from '../services/calificaciones.service.js'

export async function getCursos(req, res) {
  try {
    const { idUsuario, esAdmin } = req.query
    const isAdmin = esAdmin === 'true'
    const result = await calificacionesService.listCursosCalificaciones({ idUsuario, esAdmin: isAdmin })
    res.json(result)
  } catch (error) {
    res.status(error.status || 500).json({ message: error.message || 'Error al listar cursos' })
  }
}

export async function getAsignaturas(req, res) {
  try {
    const { cursoId } = req.params
    const { idUsuario, esAdmin } = req.query
    const isAdmin = esAdmin === 'true'
    const result = await calificacionesService.listAsignaturasCalificaciones({ cursoId, idUsuario, esAdmin: isAdmin })
    res.json(result)
  } catch (error) {
    res.status(error.status || 500).json({ message: error.message || 'Error al listar asignaturas' })
  }
}

export async function getAlumnos(req, res) {
  try {
    const { cursoId, asignaturaId } = req.query
    const result = await calificacionesService.listAlumnosCalificaciones({ cursoId, asignaturaId })
    res.json(result)
  } catch (error) {
    res.status(error.status || 500).json({ message: error.message || 'Error al listar alumnos para calificaciones' })
  }
}

export async function saveCalificaciones(req, res) {
  try {
    const { asignaturaId, registros } = req.body
    const result = await calificacionesService.saveCalificacionesLote({ asignaturaId, registros })
    res.json({ message: 'Calificaciones guardadas correctamente', total: result.total })
  } catch (error) {
    res.status(error.status || 500).json({ message: error.message || 'Error al guardar calificaciones' })
  }
}
