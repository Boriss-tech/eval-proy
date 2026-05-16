import * as docentesService from '../services/docentes.service.js'

export async function getAllDocentes(req, res) {
  try {
    const page = Number(req.query.page || 1)
    const limit = Number(req.query.limit || 10)
    const docentes = await docentesService.listDocentes({ page, limit })
    res.json(docentes)
  } catch (error) {
    res.status(500).json({ message: 'Error al obtener docentes', error: error.message })
  }
}

export async function createDocente(req, res) {
  try {
    const data = await docentesService.createDocente(req.body || {})
    return res.status(201).json({ message: 'Docente registrado correctamente.', data })
  } catch (error) {
    return res.status(error.status || 500).json({ message: error.message || 'No se pudo crear el docente.' })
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
    const { id_curso_asignatura, id_curso, id_asignatura } = req.body

    if (id_curso && id_asignatura) {
      const result = await docentesService.asignarCursoAsignatura(req.params.id, id_curso, id_asignatura)
      if (!result) {
        return res.status(400).json({ message: 'No existen bloques horarios para esa asignatura en ese curso.' })
      }
      return res.json({ message: 'Asignado correctamente', data: result })
    }

    if (!id_curso_asignatura) {
      return res.status(400).json({ message: 'Falta id_curso_asignatura o par id_curso/id_asignatura' })
    }

    const result = await docentesService.asignarCursoAsignaturaLegacy(req.params.id, id_curso_asignatura)
    if (!result) {
      return res.status(400).json({ message: 'La asignación ya existe o no se pudo crear' })
    }
    return res.json({ message: 'Asignado correctamente', id: result.id })
  } catch (error) {
    res.status(500).json({ message: 'Error al asignar', error: error.message })
  }
}

export async function desasignar(req, res) {
  try {
    const raw = req.params.id_asignacion
    const parts = String(raw).split(':')

    if (parts.length === 3) {
      const [idDocente, idCurso, idAsignatura] = parts.map((value) => Number(value))
      if ([idDocente, idCurso, idAsignatura].every((value) => Number.isInteger(value) && value > 0)) {
        await docentesService.desasignarCursoAsignatura(idDocente, idCurso, idAsignatura)
        return res.json({ message: 'Desasignado correctamente' })
      }
    }

    await docentesService.desasignarCursoAsignaturaLegacy(raw)
    return res.json({ message: 'Desasignado correctamente' })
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
