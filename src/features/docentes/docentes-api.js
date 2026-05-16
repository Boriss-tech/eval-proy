const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:4000'

async function parseResponse(response, defaultMessage) {
  const data = await response.json().catch(() => ({}))
  if (!response.ok) {
    throw new Error(data.message || defaultMessage)
  }
  return data
}

export async function getDocentes({ page = 1, limit = 10 } = {}) {
  const response = await fetch(
    `${API_BASE_URL}/api/docentes?page=${encodeURIComponent(page)}&limit=${encodeURIComponent(limit)}`,
  )
  const data = await parseResponse(response, 'No se pudo obtener el listado de docentes.')

  if (Array.isArray(data)) {
    return {
      data,
      pagination: { page: 1, limit: data.length || limit, total: data.length || 0, totalPages: 1 },
    }
  }

  return {
    data: data.data || [],
    pagination: data.pagination || { page, limit, total: 0, totalPages: 1 },
  }
}

export async function createDocente(payload) {
  const response = await fetch(`${API_BASE_URL}/api/docentes`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  })

  if (response.status === 404) {
    throw new Error('El endpoint de docentes no esta disponible. Reinicia la API backend para cargar las nuevas rutas.')
  }

  return parseResponse(response, 'No se pudo registrar el docente.')
}
