const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:4000'

async function parseResponse(response, defaultMessage) {
  const data = await response.json().catch(() => ({}))
  if (!response.ok) throw new Error(data.message || defaultMessage)
  return data
}

export async function getCursosAsistencia({ idUsuario, esAdmin }) {
  const params = new URLSearchParams()
  if (idUsuario) params.set('idUsuario', String(idUsuario))
  if (esAdmin) params.set('esAdmin', 'true')

  const response = await fetch(`${API_BASE_URL}/api/asistencia/cursos?${params.toString()}`)
  const data = await parseResponse(response, 'No se pudieron obtener cursos para asistencia.')
  return data.data || []
}

export async function getAsignaturasAsistenciaCurso({ cursoId, fecha, idUsuario, esAdmin }) {
  const params = new URLSearchParams({ fecha })
  if (idUsuario) params.set('idUsuario', String(idUsuario))
  if (esAdmin) params.set('esAdmin', 'true')

  const response = await fetch(
    `${API_BASE_URL}/api/asistencia/cursos/${encodeURIComponent(cursoId)}/asignaturas?${params.toString()}`,
  )
  const data = await parseResponse(response, 'No se pudieron obtener asignaturas para asistencia.')
  return data.data || []
}

export async function getAlumnosAsistencia({ cursoId, cursoAsignaturaId, fecha }) {
  const params = new URLSearchParams({ fecha })
  const response = await fetch(
    `${API_BASE_URL}/api/asistencia/cursos/${encodeURIComponent(cursoId)}/asignaturas/${encodeURIComponent(cursoAsignaturaId)}/alumnos?${params.toString()}`,
  )
  const data = await parseResponse(response, 'No se pudieron obtener alumnos para asistencia.')
  return data.data || []
}

export async function saveAsistenciaLote(payload) {
  const response = await fetch(`${API_BASE_URL}/api/asistencia/lote`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  })
  return parseResponse(response, 'No se pudo guardar la asistencia.')
}
