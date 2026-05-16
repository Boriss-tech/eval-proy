import { Navigate, Route, Routes } from 'react-router-dom'
import LoginPage from '../pages/auth/LoginPage'
import MfaPage from '../pages/auth/MfaPage'
import SignUpPage from '../pages/auth/SignUpPage'
import DashboardPage from '../pages/dashboard/DashboardPage'
import RegistroAlumnoPage from '../pages/registro/RegistroAlumnoPage'
import RegistroApoderadoPage from '../pages/registro/RegistroApoderadoPage'
import RegistroDocentePage from '../pages/registro/RegistroDocentePage'
import GestionDocentesPage from '../pages/registro/GestionDocentesPage'
import RegistroMatriculasPage from '../pages/registro/RegistroMatriculasPage'
import AuditoriaPage from '../pages/auditoria/AuditoriaPage'
import AsistenciaPage from '../pages/asistencia/AsistenciaPage'
import CalificacionesPage from '../pages/calificaciones/CalificacionesPage'
import ConfiguracionPage from '../pages/configuracion/ConfiguracionPage'
import UsuariosAdminPage from '../pages/admin/UsuariosAdminPage'
import CursosPage from '../pages/academico/CursosPage'
import AsignaturasPage from '../pages/academico/AsignaturasPage'
import MallaCursoPage from '../pages/academico/MallaCursoPage'
import PrivateLayout from '../components/layout/PrivateLayout'
import { GuestRoute, MfaRoute, ProtectedRoute, AdminRoute } from '../features/auth/guards'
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
          <Route path="/asistencia" element={<AsistenciaPage />} />
          <Route path="/calificaciones" element={<CalificacionesPage />} />
          
          <Route element={<AdminRoute />}>
            <Route path="/registro/alumno" element={<RegistroAlumnoPage />} />
            <Route path="/registro/apoderado" element={<RegistroApoderadoPage />} />
            <Route path="/registro/docente" element={<RegistroDocentePage />} />
            <Route path="/registro/matriculas" element={<RegistroMatriculasPage />} />
            <Route path="/registro/gestion-docentes" element={<GestionDocentesPage />} />
            <Route path="/auditoria" element={<AuditoriaPage />} />
            <Route path="/configuracion" element={<ConfiguracionPage />} />
            <Route path="/admin/usuarios" element={<UsuariosAdminPage />} />
            <Route path="/academico/cursos" element={<CursosPage />} />
            <Route path="/academico/asignaturas" element={<AsignaturasPage />} />
            <Route path="/academico/malla" element={<MallaCursoPage />} />
            <Route path="/academico/malla/:cursoId" element={<MallaCursoPage />} />
          </Route>
        </Route>
      </Route>

      <Route
        path="*"
        element={<Navigate replace to={isAuthenticated ? '/dashboard' : '/login'} />}
      />
    </Routes>
  )
}
