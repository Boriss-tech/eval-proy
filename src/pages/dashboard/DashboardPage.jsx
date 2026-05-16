import { Link } from 'react-router-dom'
import { useAuth } from '../../features/auth/auth-context'

export default function DashboardPage() {
  const { user, isAdmin } = useAuth()

  return (
    <main className="h-screen overflow-y-auto p-6 md:p-12 lg:p-16 bg-surface">
      <header className="mb-10">
        <h1 className="text-4xl font-extrabold text-on-background tracking-tight">Panel Principal</h1>
        <p className="text-on-surface-variant text-lg mt-2">
          Bienvenido{user?.nombre ? `, ${user.nombre}` : ''}. Selecciona una opcion del menu lateral para comenzar.
        </p>
      </header>

      <section className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {isAdmin && (
          <>
            <article className="bg-surface-container-lowest border border-outline-variant/25 rounded-2xl p-6 shadow-sm">
              <h2 className="text-xl font-bold text-on-background mb-2">Registro de Estudiantes</h2>
              <p className="text-on-surface-variant mb-6">Ingresa y administra los datos de nuevos alumnos.</p>
              <Link to="/registro/alumno" className="inline-flex items-center gap-2 bg-primary text-on-primary px-4 py-2 rounded-xl font-semibold hover:opacity-90 transition-opacity">
                Ir a Registro Alumno
                <span className="material-symbols-outlined text-base">arrow_forward</span>
              </Link>
            </article>

            <article className="bg-surface-container-lowest border border-outline-variant/25 rounded-2xl p-6 shadow-sm">
              <h2 className="text-xl font-bold text-on-background mb-2">Registro de Apoderados</h2>
              <p className="text-on-surface-variant mb-6">Registra apoderados y datos de contacto relevantes.</p>
              <Link to="/registro/apoderado" className="inline-flex items-center gap-2 bg-primary text-on-primary px-4 py-2 rounded-xl font-semibold hover:opacity-90 transition-opacity">
                Ir a Registro Apoderado
                <span className="material-symbols-outlined text-base">arrow_forward</span>
              </Link>
            </article>
          </>
        )}

        <article className="bg-surface-container-lowest border border-outline-variant/25 rounded-2xl p-6 shadow-sm">
          <h2 className="text-xl font-bold text-on-background mb-2">Toma de Asistencia</h2>
          <p className="text-on-surface-variant mb-6">Registra la asistencia diaria de alumnos por curso.</p>
          <Link to="/asistencia" className="inline-flex items-center gap-2 bg-primary text-on-primary px-4 py-2 rounded-xl font-semibold hover:opacity-90 transition-opacity">
            Ir a Asistencia
            <span className="material-symbols-outlined text-base">arrow_forward</span>
          </Link>
        </article>

        <article className="bg-surface-container-lowest border border-outline-variant/25 rounded-2xl p-6 shadow-sm">
          <h2 className="text-xl font-bold text-on-background mb-2">Libro de Calificaciones</h2>
          <p className="text-on-surface-variant mb-6">Administra y exporta las notas de tus estudiantes.</p>
          <Link to="/calificaciones" className="inline-flex items-center gap-2 bg-primary text-on-primary px-4 py-2 rounded-xl font-semibold hover:opacity-90 transition-opacity">
            Ir a Calificaciones
            <span className="material-symbols-outlined text-base">arrow_forward</span>
          </Link>
        </article>
      </section>
    </main>
  )
}
