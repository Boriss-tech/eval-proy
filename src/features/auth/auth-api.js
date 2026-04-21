const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:4000'

async function post(path, body) {
  const response = await fetch(`${API_BASE_URL}${path}`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(body),
  })

  const data = await response.json().catch(() => ({}))

  if (!response.ok) {
    throw new Error(data.message || 'Error en la solicitud.')
  }

  return data
}

export function loginWithPassword(payload) {
  return post('/api/auth/login', payload)
}

export function verifyMfaCode(payload) {
  return post('/api/auth/mfa/verify', payload)
}
