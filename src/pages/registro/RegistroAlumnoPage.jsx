import { useEffect, useState } from 'react'
import AlumnoForm from '../../components/registro/AlumnoForm'
import Modal from '../../components/ui/Modal'
import { getAlumnos } from '../../features/alumnos/alumnos-api'

export default function RegistroAlumnoPage() {
  const [rows, setRows] = useState([])
  const [pagination, setPagination] = useState({ page: 1, limit: 10, total: 0, totalPages: 1 })
  const [page, setPage] = useState(1)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [successMessage, setSuccessMessage] = useState('')

  useEffect(() => {
    let mounted = true

    async function loadAlumnos() {
      try {
        const result = await getAlumnos({ page, limit: 10 })
        if (mounted) {
          setRows(result.data)
          setPagination(result.pagination)
          setError('')
        }
      } catch (loadError) {
        if (mounted) setError(loadError.message)
      } finally {
        if (mounted) setLoading(false)
      }
    }

    loadAlumnos()

    return () => {
      mounted = false
    }
  }, [page])

  const onAlumnoCreated = async () => {
    setSuccessMessage('Estudiante registrado correctamente.')
    setIsModalOpen(false)

    try {
      const result = await getAlumnos({ page, limit: 10 })
      setRows(result.data)
      setPagination(result.pagination)
      setError('')
    } catch (loadError) {
      setError(loadError.message)
    }

    setTimeout(() => setSuccessMessage(''), 3000)
  }

  const canGoPrev = pagination.page > 1
  const canGoNext = pagination.page < pagination.totalPages

  return (
    <main className="h-screen overflow-y-auto p-6 md:p-12 lg:p-16 bg-surface">
      <header className="mb-8 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-4xl font-extrabold text-on-background tracking-tight">Registro de Estudiantes</h1>
          <p className="text-on-surface-variant text-lg mt-2">Listado general de estudiantes ingresados.</p>
        </div>

        <button
          type="button"
          onClick={() => setIsModalOpen(true)}
          className="inline-flex items-center gap-2 bg-primary text-on-primary px-5 py-3 rounded-xl font-semibold hover:opacity-90"
        >
          <span className="material-symbols-outlined text-lg">person_add</span>
          Agregar nuevo estudiante
        </button>
      </header>

      {successMessage && (
        <div className="mb-4 bg-green-50 border border-green-200 text-green-700 font-semibold px-4 py-3 rounded-xl">
          {successMessage}
        </div>
      )}

      {loading && (
        <div className="bg-surface-container-lowest border border-outline-variant/25 rounded-2xl p-6 text-on-surface-variant">
          Cargando estudiantes...
        </div>
      )}

      {error && (
        <div className="bg-surface-container-lowest border border-error/30 rounded-2xl p-6 text-error font-semibold">
          {error}
        </div>
      )}

      {!loading && !error && (
        <section className="bg-surface-container-lowest border border-outline-variant/25 rounded-2xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="min-w-full text-sm">
              <thead className="bg-surface-container-low text-on-surface">
                <tr>
                  <th className="text-left px-4 py-3 font-semibold">Estudiante</th>
                  <th className="text-left px-4 py-3 font-semibold">RUT</th>
                  <th className="text-left px-4 py-3 font-semibold">Correo</th>
                  <th className="text-left px-4 py-3 font-semibold">Telefono</th>
                  <th className="text-left px-4 py-3 font-semibold">Comuna</th>
                  <th className="text-left px-4 py-3 font-semibold">Region</th>
                  <th className="text-left px-4 py-3 font-semibold">Fecha ingreso</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((row) => (
                  <tr key={row.id} className="border-t border-outline-variant/20 text-on-surface-variant">
                    <td className="px-4 py-3 whitespace-nowrap">{row.nombre_completo || '-'}</td>
                    <td className="px-4 py-3 whitespace-nowrap">{row.rut || '-'}</td>
                    <td className="px-4 py-3 whitespace-nowrap">{row.correo || '-'}</td>
                    <td className="px-4 py-3 whitespace-nowrap">{row.telefono || '-'}</td>
                    <td className="px-4 py-3 whitespace-nowrap">{row.comuna || '-'}</td>
                    <td className="px-4 py-3 whitespace-nowrap">{row.region || '-'}</td>
                    <td className="px-4 py-3 whitespace-nowrap">
                      {row.fecha_ingreso ? new Date(row.fecha_ingreso).toLocaleDateString('es-CL') : '-'}
                    </td>
                  </tr>
                ))}

                {rows.length === 0 && (
                  <tr>
                    <td className="px-4 py-8 text-center text-on-surface-variant" colSpan={7}>
                      No hay estudiantes registrados para mostrar.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          <div className="border-t border-outline-variant/20 px-4 py-3 flex items-center justify-between gap-3 flex-wrap">
            <p className="text-sm text-on-surface-variant">
              Mostrando pagina {pagination.page} de {pagination.totalPages} ({pagination.total} registros)
            </p>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => canGoPrev && setPage((prev) => prev - 1)}
                disabled={!canGoPrev || loading}
                className="px-3 py-2 rounded-lg border border-outline-variant/40 text-on-background disabled:opacity-50 disabled:cursor-not-allowed hover:bg-surface-container-low transition-colors"
              >
                Anterior
              </button>
              <button
                type="button"
                onClick={() => canGoNext && setPage((prev) => prev + 1)}
                disabled={!canGoNext || loading}
                className="px-3 py-2 rounded-lg border border-outline-variant/40 text-on-background disabled:opacity-50 disabled:cursor-not-allowed hover:bg-surface-container-low transition-colors"
              >
                Siguiente
              </button>
            </div>
          </div>
        </section>
      )}

      <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} title="Agregar nuevo estudiante">
        <AlumnoForm embedded onSuccess={onAlumnoCreated} onCancel={() => setIsModalOpen(false)} />
      </Modal>
    </main>
  )
}
