const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:4000'

async function parseResponse(response, defaultMessage) {
  const data = await response.json().catch(() => ({}))
  if (!response.ok) {
    throw new Error(data.message || defaultMessage)
  }
  return data
}

export async function getCursos({ page = 1, limit = 10 } = {}) {
  const response = await fetch(
    `${API_BASE_URL}/api/cursos?page=${encodeURIComponent(page)}&limit=${encodeURIComponent(limit)}`,
  )
  const data = await parseResponse(response, 'No se pudo obtener el listado de cursos.')
  return {
    data: data.data || [],
    pagination: data.pagination || { page, limit, total: 0, totalPages: 1 },
  }
}

export async function getNivelesCursos() {
  const response = await fetch(`${API_BASE_URL}/api/cursos/niveles`)
  const data = await parseResponse(response, 'No se pudo obtener niveles de curso.')
  return data.data || []
}

export async function createCurso(payload) {
  const response = await fetch(`${API_BASE_URL}/api/cursos`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  })
  return parseResponse(response, 'No se pudo crear el curso.')
}

export async function updateCurso(cursoId, payload) {
  const response = await fetch(`${API_BASE_URL}/api/cursos/${encodeURIComponent(cursoId)}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  })
  return parseResponse(response, 'No se pudo actualizar el curso.')
}

export async function getCursoAsignaturas(cursoId) {
  const response = await fetch(`${API_BASE_URL}/api/cursos/${encodeURIComponent(cursoId)}/asignaturas`)
  const data = await parseResponse(response, 'No se pudo obtener la malla del curso.')
  return data.data || []
}

export async function addCursoAsignatura(cursoId, payload) {
  const response = await fetch(`${API_BASE_URL}/api/cursos/${encodeURIComponent(cursoId)}/asignaturas`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  })
  return parseResponse(response, 'No se pudo vincular la asignatura al curso.')
}

export async function deleteCursoAsignatura(cursoId, cursoAsignaturaId) {
  const response = await fetch(
    `${API_BASE_URL}/api/cursos/${encodeURIComponent(cursoId)}/asignaturas/${encodeURIComponent(cursoAsignaturaId)}`,
    { method: 'DELETE' },
  )
  return parseResponse(response, 'No se pudo eliminar la asignatura de la malla.')
}
