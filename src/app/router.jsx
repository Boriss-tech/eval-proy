import { Navigate, Route, Routes } from 'react-router-dom'
import LoginPage from '../pages/auth/LoginPage'
import MfaPage from '../pages/auth/MfaPage'
import SignUpPage from '../pages/auth/SignUpPage'
import DashboardPage from '../pages/dashboard/DashboardPage'
import { GuestRoute, MfaRoute, ProtectedRoute } from '../features/auth/guards'
import { useAuth } from '../features/auth/auth-context'

export default function AppRouter() {
  const { isAuthenticated } = useAuth()

  return (
    <Routes>
      <Route element={<GuestRoute />}>
        <Route path="/login" element={<LoginPage />} />
        <Route path="/registro" element={<SignUpPage />} />
      </Route>

      <Route element={<MfaRoute />}>
        <Route path="/mfa" element={<MfaPage />} />
      </Route>

      <Route element={<ProtectedRoute />}>
        <Route path="/dashboard" element={<DashboardPage />} />
      </Route>

      <Route
        path="*"
        element={<Navigate replace to={isAuthenticated ? '/dashboard' : '/login'} />}
      />
    </Routes>
  )
}
