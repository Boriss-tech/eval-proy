import { Navigate, Outlet } from 'react-router-dom'
import { useAuth } from './auth-context'

export function ProtectedRoute() {
  const { isAuthenticated } = useAuth()
  return isAuthenticated ? <Outlet /> : <Navigate replace to="/login" />
}

export function GuestRoute() {
  const { isAuthenticated } = useAuth()
  return isAuthenticated ? <Navigate replace to="/dashboard" /> : <Outlet />
}

export function MfaRoute() {
  const { hasMfaChallenge, isAuthenticated } = useAuth()

  if (isAuthenticated) {
    return <Navigate replace to="/dashboard" />
  }

  return hasMfaChallenge ? <Outlet /> : <Navigate replace to="/login" />
}

// Solo permite acceso a usuarios con rol ADMIN
export function AdminRoute() {
  const { isAuthenticated, isAdmin } = useAuth()
  if (!isAuthenticated) return <Navigate replace to="/login" />
  if (!isAdmin) return <Navigate replace to="/dashboard" />
  return <Outlet />
}
