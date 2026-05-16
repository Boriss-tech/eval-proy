const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:4000'

async function parseResponse(response, defaultMessage) {
  const data = await response.json().catch(() => ({}))
  if (!response.ok) {
    throw new Error(data.message || defaultMessage)
  }
  return data
}

export async function getCursosCalificaciones({ idUsuario, esAdmin }) {
  const query = new URLSearchParams()
  if (idUsuario) query.append('idUsuario', idUsuario)
  if (esAdmin) query.append('esAdmin', 'true')
  
  const res = await fetch(`${API_BASE_URL}/api/calificaciones/cursos?${query.toString()}`)
  return parseResponse(res, 'Error al obtener cursos')
}

export async function getAsignaturasCalificacionesCurso({ cursoId, idUsuario, esAdmin }) {
  const query = new URLSearchParams()
  if (idUsuario) query.append('idUsuario', idUsuario)
  if (esAdmin) query.append('esAdmin', 'true')
  
  const res = await fetch(`${API_BASE_URL}/api/calificaciones/cursos/${cursoId}/asignaturas?${query.toString()}`)
  return parseResponse(res, 'Error al obtener asignaturas')
}

export async function getAlumnosCalificaciones({ cursoId, asignaturaId }) {
  const query = new URLSearchParams({ cursoId, asignaturaId })
  const res = await fetch(`${API_BASE_URL}/api/calificaciones/alumnos?${query.toString()}`)
  return parseResponse(res, 'Error al obtener alumnos')
}

export async function saveCalificacionesLote(payload) {
  const res = await fetch(`${API_BASE_URL}/api/calificaciones/lote`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  })
  return parseResponse(res, 'Error al guardar calificaciones')
}
