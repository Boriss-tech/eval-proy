const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:4000'

async function parseResponse(response, defaultMessage) {
  const data = await response.json().catch(() => ({}))
  if (!response.ok) {
    throw new Error(data.message || defaultMessage)
  }
  return data
}

export async function getAsignaturas({ page = 1, limit = 10 } = {}) {
  const response = await fetch(
    `${API_BASE_URL}/api/asignaturas?page=${encodeURIComponent(page)}&limit=${encodeURIComponent(limit)}`,
  )
  const data = await parseResponse(response, 'No se pudo obtener el listado de asignaturas.')
  return {
    data: data.data || [],
    pagination: data.pagination || { page, limit, total: 0, totalPages: 1 },
  }
}

export async function getAsignaturaOptions() {
  const response = await fetch(`${API_BASE_URL}/api/asignaturas/options`)
  const data = await parseResponse(response, 'No se pudo obtener opciones de asignaturas.')
  return data.data || []
}

export async function createAsignatura(payload) {
  const response = await fetch(`${API_BASE_URL}/api/asignaturas`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  })
  return parseResponse(response, 'No se pudo crear la asignatura.')
}

export async function updateAsignatura(asignaturaId, payload) {
  const response = await fetch(`${API_BASE_URL}/api/asignaturas/${encodeURIComponent(asignaturaId)}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  })
  return parseResponse(response, 'No se pudo actualizar la asignatura.')
}
