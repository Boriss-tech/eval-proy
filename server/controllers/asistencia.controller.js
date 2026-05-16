import {
  listAlumnosAsistencia,
  listAsignaturasCursoAsistencia,
  listCursosAsistencia,
  saveAsistenciaLote,
} from '../services/asistencia.service.js'

export async function listCursosAsistenciaController(req, res) {
  try {
    const idUsuario = req.query.idUsuario || null
    const esAdmin = String(req.query.esAdmin || '').toLowerCase() === 'true'
    const data = await listCursosAsistencia({ idUsuario, esAdmin })
    return res.json({ data })
  } catch (error) {
    return res
      .status(error.status || 500)
      .json({ message: error.message || 'No se pudo obtener los cursos para asistencia.' })
  }
}

export async function listAsignaturasCursoAsistenciaController(req, res) {
  try {
    const fecha = req.query.fecha
    const idUsuario = req.query.idUsuario || null
    const esAdmin = String(req.query.esAdmin || '').toLowerCase() === 'true'

    const data = await listAsignaturasCursoAsistencia({
      cursoId: req.params.cursoId,
      fecha,
      idUsuario,
      esAdmin,
    })

    return res.json({ data })
  } catch (error) {
    return res
      .status(error.status || 500)
      .json({ message: error.message || 'No se pudo obtener asignaturas para asistencia.' })
  }
}

export async function listAlumnosAsistenciaController(req, res) {
  try {
    const fecha = req.query.fecha
    const data = await listAlumnosAsistencia({
      cursoId: req.params.cursoId,
      cursoAsignaturaId: req.params.cursoAsignaturaId,
      fecha,
    })
    return res.json({ data })
  } catch (error) {
    return res
      .status(error.status || 500)
      .json({ message: error.message || 'No se pudo obtener alumnos para asistencia.' })
  }
}

export async function saveAsistenciaLoteController(req, res) {
  try {
    const data = await saveAsistenciaLote(req.body || {})
    return res.json({ message: 'Asistencia guardada correctamente.', data })
  } catch (error) {
    return res.status(error.status || 500).json({ message: error.message || 'No se pudo guardar asistencia.' })
  }
}
