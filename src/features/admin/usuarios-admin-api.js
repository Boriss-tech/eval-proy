const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:4000'

function buildHeaders(adminKey) {
  if (!adminKey) {
    throw new Error('Debes ingresar la ADMIN_API_KEY para administrar usuarios.')
  }
  return {
    'Content-Type': 'application/json',
    'x-admin-key': adminKey,
  }
}

async function parseResponse(response, defaultMessage) {
  const data = await response.json().catch(() => ({}))
  if (!response.ok) throw new Error(data.message || defaultMessage)
  return data
}

export async function getAdminUsers({ adminKey, page = 1, limit = 10 }) {
  const response = await fetch(
    `${API_BASE_URL}/api/admin/usuarios?page=${encodeURIComponent(page)}&limit=${encodeURIComponent(limit)}`,
    { headers: buildHeaders(adminKey) },
  )
  const data = await parseResponse(response, 'No se pudo obtener usuarios.')
  return {
    data: data.data || [],
    pagination: data.pagination || { page, limit, total: 0, totalPages: 1 },
  }
}

export async function getAdminRoles(adminKey) {
  const response = await fetch(`${API_BASE_URL}/api/admin/roles`, {
    headers: buildHeaders(adminKey),
  })
  const data = await parseResponse(response, 'No se pudo obtener roles.')
  return data.data || []
}

export async function updateAdminUserRole({ adminKey, userId, roleCode }) {
  const response = await fetch(`${API_BASE_URL}/api/admin/usuarios/${encodeURIComponent(userId)}/rol`, {
    method: 'PUT',
    headers: buildHeaders(adminKey),
    body: JSON.stringify({ roleCode }),
  })
  return parseResponse(response, 'No se pudo actualizar rol.')
}

export async function updateAdminUserPassword({ adminKey, userId, newPassword }) {
  const response = await fetch(`${API_BASE_URL}/api/admin/usuarios/${encodeURIComponent(userId)}/password`, {
    method: 'PUT',
    headers: buildHeaders(adminKey),
    body: JSON.stringify({ newPassword }),
  })
  return parseResponse(response, 'No se pudo actualizar contrasena.')
}

export async function updateAdminUserStatus({ adminKey, userId, activo, actorUserId }) {
  const response = await fetch(`${API_BASE_URL}/api/admin/usuarios/${encodeURIComponent(userId)}/estado`, {
    method: 'PUT',
    headers: buildHeaders(adminKey),
    body: JSON.stringify({ activo, actorUserId }),
  })
  return parseResponse(response, 'No se pudo actualizar estado del usuario.')
}

export async function syncDocentesAsUsers(adminKey) {
  const response = await fetch(`${API_BASE_URL}/api/admin/usuarios/sync-docentes`, {
    method: 'POST',
    headers: buildHeaders(adminKey),
  })
  return parseResponse(response, 'No se pudo sincronizar docentes como usuarios.')
}
