const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:4000'

function buildHeaders(adminKey) {
  if (!adminKey) {
    throw new Error('Debes ingresar la ADMIN_API_KEY para usar configuracion.')
  }

  return {
    'Content-Type': 'application/json',
    'x-admin-key': adminKey,
  }
}

export async function getConfig(adminKey) {
  const response = await fetch(`${API_BASE_URL}/api/admin/config`, {
    headers: buildHeaders(adminKey),
  })
  const data = await response.json().catch(() => ({}))
  if (!response.ok) {
    throw new Error(data.message || 'No se pudo cargar la configuracion.')
  }
  return data.data || []
}

export async function getTimezones(adminKey) {
  const response = await fetch(`${API_BASE_URL}/api/admin/timezones`, {
    headers: buildHeaders(adminKey),
  })
  const data = await response.json().catch(() => ({}))
  if (!response.ok) {
    throw new Error(data.message || 'No se pudieron cargar las zonas horarias.')
  }
  return data.data || []
}

export async function updateConfig({ key, value, description, adminKey }) {
  const response = await fetch(`${API_BASE_URL}/api/admin/config/${encodeURIComponent(key)}`, {
    method: 'PUT',
    headers: buildHeaders(adminKey),
    body: JSON.stringify({ valor: value, descripcion: description || null }),
  })
  const data = await response.json().catch(() => ({}))
  if (!response.ok) {
    throw new Error(data.message || 'No se pudo guardar la configuracion.')
  }
  return data
}
