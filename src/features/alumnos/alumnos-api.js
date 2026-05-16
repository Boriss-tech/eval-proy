const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:4000'

export async function getAlumnos({ page = 1, limit = 10 } = {}) {
  const response = await fetch(
    `${API_BASE_URL}/api/alumnos?page=${encodeURIComponent(page)}&limit=${encodeURIComponent(limit)}`,
  )

  const data = await response.json().catch(() => ({}))
  if (!response.ok) {
    throw new Error(data.message || 'No se pudo obtener el listado de alumnos.')
  }

  return {
    data: data.data || [],
    pagination: data.pagination || { page, limit, total: 0, totalPages: 1 },
  }
}

export async function createAlumno(payload) {
  const response = await fetch(`${API_BASE_URL}/api/alumnos`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(payload),
  })

  const data = await response.json().catch(() => ({}))
  if (!response.ok) {
    throw new Error(data.message || 'No se pudo registrar el alumno.')
  }

  return data
}
