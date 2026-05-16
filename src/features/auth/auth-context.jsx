/* eslint-disable react-refresh/only-export-components */
import { createContext, useContext, useState } from 'react'
import { loginWithPassword, verifyMfaCode } from './auth-api'

const AUTH_STORAGE_KEY = 'eval-proy.session.user'

const AuthContext = createContext(null)

function loadUserFromStorage() {
  const raw = localStorage.getItem(AUTH_STORAGE_KEY)
  if (!raw) return null

  try {
    return JSON.parse(raw)
  } catch {
    localStorage.removeItem(AUTH_STORAGE_KEY)
    return null
  }
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => loadUserFromStorage())
  const [challenge, setChallenge] = useState(null)

  const login = async ({ email, password }) => {
    const response = await loginWithPassword({ email, password })

    if (response.authenticated && response.user) {
      setUser(response.user)
      localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(response.user))
      setChallenge(null)
      return response
    }

    setChallenge({
      challengeId: response.challenge_id,
      email: response.email,
      pinPreview: response.pin_preview,
    })
    return response
  }

  const verifyMfa = async ({ pin }) => {
    if (!challenge?.challengeId) {
      throw new Error('No existe un desafio MFA activo.')
    }

    const response = await verifyMfaCode({
      challengeId: challenge.challengeId,
      pin,
    })

    if (response.authenticated) {
      setUser(response.user)
      localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(response.user))
      setChallenge(null)
    }

    return response
  }

  const logout = () => {
    setUser(null)
    setChallenge(null)
    localStorage.removeItem(AUTH_STORAGE_KEY)
  }

  const clearChallenge = () => {
    setChallenge(null)
  }

  const role = user?.role || null
  const isAdmin = role === 'ADMIN'

  const value = {
    user,
    challenge,
    role,
    isAdmin,
    isAuthenticated: Boolean(user),
    hasMfaChallenge: Boolean(challenge),
    login,
    verifyMfa,
    logout,
    clearChallenge,
  }

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (!context) {
    throw new Error('useAuth debe usarse dentro de AuthProvider')
  }
  return context
}
