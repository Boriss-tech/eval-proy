import { createAlumno, listAlumnoOptions, listAlumnos } from '../services/alumnos.service.js'
import { getClientIp } from '../utils/request.js'

export async function listAlumnosController(req, res) {
  const page = Number(req.query.page || 1)
  const limit = Number(req.query.limit || 10)

  try {
    const result = await listAlumnos({ page, limit })
    return res.json(result)
  } catch {
    return res.status(500).json({ message: 'No se pudo obtener el listado de alumnos.' })
  }
}

export async function createAlumnoController(req, res) {
  const {
    nombre,
    apellidoPaterno,
    apellidoMaterno,
    rut,
    genero,
    fechaNacimiento,
    nacionalidad,
    telefono,
    correo,
    direccion,
    idiomas,
    grupoSanguineo,
    alergias,
    enfermedadesCronicas,
    medicamentos,
    discapacidad,
    observacionesSalud,
  } = req.body || {}

  try {
    const data = await createAlumno({
      nombre,
      apellidoPaterno,
      apellidoMaterno,
      rut,
      genero,
      fechaNacimiento,
      nacionalidad,
      telefono,
      correo,
      direccion,
      idiomas,
      grupoSanguineo,
      alergias,
      enfermedadesCronicas,
      medicamentos,
      discapacidad,
      observacionesSalud,
      ipAddress: getClientIp(req),
      userAgent: req.headers['user-agent'] || null,
    })

    return res.status(201).json({
      message: 'Alumno registrado correctamente.',
      data,
    })
  } catch (error) {
    return res.status(error.status || 500).json({ message: error.message || 'No se pudo registrar el alumno.' })
  }
}

export async function listAlumnoOptionsController(_req, res) {
  try {
    const data = await listAlumnoOptions()
    return res.json({ data })
  } catch {
    return res.status(500).json({ message: 'No se pudo obtener las opciones de alumnos.' })
  }
}
