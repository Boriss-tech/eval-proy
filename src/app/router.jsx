import { Navigate, Route, Routes } from 'react-router-dom'
import LoginPage from '../pages/auth/LoginPage'
import MfaPage from '../pages/auth/MfaPage'
import SignUpPage from '../pages/auth/SignUpPage'
import DashboardPage from '../pages/dashboard/DashboardPage'
import RegistroAlumnoPage from '../pages/registro/RegistroAlumnoPage'
import RegistroApoderadoPage from '../pages/registro/RegistroApoderadoPage'
import AuditoriaPage from '../pages/auditoria/AuditoriaPage'
import PrivateLayout from '../components/layout/PrivateLayout'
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
        <Route element={<PrivateLayout />}>
          <Route path="/dashboard" element={<DashboardPage />} />
          <Route path="/registro/alumno" element={<RegistroAlumnoPage />} />
          <Route path="/registro/apoderado" element={<RegistroApoderadoPage />} />
          <Route path="/auditoria" element={<AuditoriaPage />} />
        </Route>
      </Route>

      <Route
        path="*"
        element={<Navigate replace to={isAuthenticated ? '/dashboard' : '/login'} />}
      />
    </Routes>
  )
}
