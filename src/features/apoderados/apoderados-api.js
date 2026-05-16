const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:4000'

export async function getApoderados({ page = 1, limit = 10 } = {}) {
  const response = await fetch(
    `${API_BASE_URL}/api/apoderados?page=${encodeURIComponent(page)}&limit=${encodeURIComponent(limit)}`,
  )

  const data = await response.json().catch(() => ({}))
  if (!response.ok) {
    throw new Error(data.message || 'No se pudo obtener el listado de apoderados.')
  }

  return {
    data: data.data || [],
    pagination: data.pagination || { page, limit, total: 0, totalPages: 1 },
  }
}

export async function createApoderado(payload) {
  const response = await fetch(`${API_BASE_URL}/api/apoderados`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(payload),
  })

  const data = await response.json().catch(() => ({}))
  if (!response.ok) {
    throw new Error(data.message || 'No se pudo registrar el apoderado.')
  }

  return data
}

export async function getAlumnoOptions() {
  const response = await fetch(`${API_BASE_URL}/api/alumnos/options`)
  const data = await response.json().catch(() => ({}))

  if (response.ok) {
    return data.data || []
  }

  const fallbackResponse = await fetch(`${API_BASE_URL}/api/alumnos?page=1&limit=200`)
  const fallbackData = await fallbackResponse.json().catch(() => ({}))
  if (!fallbackResponse.ok) {
    throw new Error(data.message || fallbackData.message || 'No se pudo obtener opciones de alumnos.')
  }

  return (fallbackData.data || []).map((row) => ({
    id: row.id,
    label: `${row.nombre_completo || 'Alumno'} - ${row.rut || 'sin-rut'}`,
  }))
}

export async function linkApoderadoToAlumno(apoderadoId, payload) {
  const response = await fetch(`${API_BASE_URL}/api/apoderados/${encodeURIComponent(apoderadoId)}/vincular-alumno`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(payload),
  })

  const data = await response.json().catch(() => ({}))
  if (!response.ok) {
    throw new Error(data.message || 'No se pudo vincular el apoderado con el alumno.')
  }

  return data
}

export async function getApoderadoAlumnoLinks(apoderadoId) {
  const response = await fetch(`${API_BASE_URL}/api/apoderados/${encodeURIComponent(apoderadoId)}/alumnos`)
  const data = await response.json().catch(() => ({}))
  if (!response.ok) {
    throw new Error(data.message || 'No se pudieron obtener los alumnos vinculados.')
  }
  return data.data || []
}
