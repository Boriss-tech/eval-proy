const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:4000'

export async function getCursosCalificaciones({ idUsuario, esAdmin }) {
  const query = new URLSearchParams()
  if (idUsuario) query.append('idUsuario', idUsuario)
  if (esAdmin) query.append('esAdmin', 'true')
  
  const res = await fetch(`${API_BASE_URL}/api/calificaciones/cursos?${query.toString()}`)
  if (!res.ok) throw new Error('Error al obtener cursos')
  return res.json()
}

export async function getAsignaturasCalificacionesCurso({ cursoId, idUsuario, esAdmin }) {
  const query = new URLSearchParams()
  if (idUsuario) query.append('idUsuario', idUsuario)
  if (esAdmin) query.append('esAdmin', 'true')
  
  const res = await fetch(`${API_BASE_URL}/api/calificaciones/cursos/${cursoId}/asignaturas?${query.toString()}`)
  if (!res.ok) throw new Error('Error al obtener asignaturas')
  return res.json()
}

export async function getAlumnosCalificaciones({ cursoId, asignaturaId }) {
  const query = new URLSearchParams({ cursoId, asignaturaId })
  const res = await fetch(`${API_BASE_URL}/api/calificaciones/alumnos?${query.toString()}`)
  if (!res.ok) throw new Error('Error al obtener alumnos')
  return res.json()
}

export async function saveCalificacionesLote(payload) {
  const res = await fetch(`${API_BASE_URL}/api/calificaciones/lote`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  })
  if (!res.ok) throw new Error('Error al guardar calificaciones')
  return res.json()
}
