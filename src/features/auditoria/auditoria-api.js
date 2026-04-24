const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:4000'

export async function getAuditoria({ page = 1, limit = 20 } = {}) {
  const response = await fetch(
    `${API_BASE_URL}/api/auditoria?page=${encodeURIComponent(page)}&limit=${encodeURIComponent(limit)}`,
  )
  const data = await response.json().catch(() => ({}))

  if (!response.ok) {
    throw new Error(data.message || 'No se pudo obtener la auditoria.')
  }

  return {
    data: data.data || [],
    pagination: data.pagination || { page, limit, total: 0, totalPages: 1 },
  }
}
