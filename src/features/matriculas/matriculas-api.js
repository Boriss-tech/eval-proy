const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:4000'

async function parseResponse(response, defaultMessage) {
  const data = await response.json().catch(() => ({}))
  if (!response.ok) throw new Error(data.message || defaultMessage)
  return data
}

export async function getMatriculas({ page = 1, limit = 10 } = {}) {
  const response = await fetch(
    `${API_BASE_URL}/api/matriculas?page=${encodeURIComponent(page)}&limit=${encodeURIComponent(limit)}`,
  )
  const data = await parseResponse(response, 'No se pudo obtener listado de matriculas.')
  return {
    data: data.data || [],
    pagination: data.pagination || { page, limit, total: 0, totalPages: 1 },
  }
}

export async function getMatriculaOptions() {
  const response = await fetch(`${API_BASE_URL}/api/matriculas/options`)
  const data = await parseResponse(response, 'No se pudieron obtener opciones para matricula.')
  return data.data || { alumnos: [], cursos: [] }
}

export async function createMatricula(payload) {
  const response = await fetch(`${API_BASE_URL}/api/matriculas`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  })
  return parseResponse(response, 'No se pudo crear la matricula.')
}

export async function closeMatricula(matriculaId, estado) {
  const response = await fetch(`${API_BASE_URL}/api/matriculas/${encodeURIComponent(matriculaId)}/cerrar`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ estado }),
  })
  return parseResponse(response, 'No se pudo cerrar la matricula.')
}
