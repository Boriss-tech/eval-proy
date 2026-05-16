import * as docentesService from '../services/docentes.service.js'

export async function getAllDocentes(req, res) {
  try {
    const docentes = await docentesService.getAllDocentes()
    res.json(docentes)
  } catch (error) {
    res.status(500).json({ message: 'Error al obtener docentes', error: error.message })
  }
}

export async function getAsignaciones(req, res) {
  try {
    const asignaciones = await docentesService.getAsignacionesByDocente(req.params.id)
    res.json(asignaciones)
  } catch (error) {
    res.status(500).json({ message: 'Error al obtener asignaciones', error: error.message })
  }
}

export async function getOpciones(req, res) {
  try {
    const opciones = await docentesService.getOpcionesCursoAsignatura()
    res.json(opciones)
  } catch (error) {
    res.status(500).json({ message: 'Error al obtener opciones', error: error.message })
  }
}

export async function asignar(req, res) {
  try {
    const { id_curso_asignatura } = req.body
    if (!id_curso_asignatura) {
      return res.status(400).json({ message: 'Falta id_curso_asignatura' })
    }
    const result = await docentesService.asignarCursoAsignatura(req.params.id, id_curso_asignatura)
    if (!result) {
      return res.status(400).json({ message: 'La asignación ya existe o no se pudo crear' })
    }
    res.json({ message: 'Asignado correctamente', id: result.id })
  } catch (error) {
    res.status(500).json({ message: 'Error al asignar', error: error.message })
  }
}

export async function desasignar(req, res) {
  try {
    await docentesService.desasignarCursoAsignatura(req.params.id_asignacion)
    res.json({ message: 'Desasignado correctamente' })
  } catch (error) {
    res.status(500).json({ message: 'Error al desasignar', error: error.message })
  }
}

export async function getMisCursos(req, res) {
  try {
    const asignaciones = await docentesService.getMisCursos(req.params.id_usuario)
    res.json(asignaciones)
  } catch (error) {
    res.status(500).json({ message: 'Error al obtener mis cursos', error: error.message })
  }
}
