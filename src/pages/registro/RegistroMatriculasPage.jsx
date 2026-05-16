import { useEffect, useState } from 'react'
import Modal from '../../components/ui/Modal'
import MatriculaForm from '../../components/registro/MatriculaForm'
import { closeMatricula, getMatriculas } from '../../features/matriculas/matriculas-api'

const ESTADOS_CIERRE = ['RETIRADO', 'TRASLADADO', 'FINALIZADA']

export default function RegistroMatriculasPage() {
  const [rows, setRows] = useState([])
  const [pagination, setPagination] = useState({ page: 1, limit: 10, total: 0, totalPages: 1 })
  const [page, setPage] = useState(1)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [successMessage, setSuccessMessage] = useState('')
  const [isModalOpen, setIsModalOpen] = useState(false)

  async function loadMatriculas(targetPage = page) {
    setLoading(true)
    try {
      const result = await getMatriculas({ page: targetPage, limit: 10 })
      setRows(result.data)
      setPagination(result.pagination)
      setError('')
    } catch (loadError) {
      setError(loadError.message)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadMatriculas(page)
  }, [page])

  async function handleCreated() {
    setIsModalOpen(false)
    setSuccessMessage('Matricula registrada correctamente.')
    await loadMatriculas(page)
    setTimeout(() => setSuccessMessage(''), 3000)
  }

  async function handleCloseMatricula(id) {
    const estado = window.prompt(
      `Ingrese estado de cierre (${ESTADOS_CIERRE.join(', ')}):`,
      'FINALIZADA',
    )
    if (!estado) return

    try {
      await closeMatricula(id, estado)
      setSuccessMessage('Matricula cerrada correctamente.')
      await loadMatriculas(page)
      setTimeout(() => setSuccessMessage(''), 3000)
    } catch (closeError) {
      setError(closeError.message)
    }
  }

  const canGoPrev = pagination.page > 1
  const canGoNext = pagination.page < pagination.totalPages

  return (
    <main className="h-screen overflow-y-auto p-6 md:p-12 lg:p-16 bg-surface">
      <header className="mb-8 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-4xl font-extrabold text-on-background tracking-tight">Gestion de Matriculas</h1>
          <p className="text-on-surface-variant text-lg mt-2">Una sola matricula activa por alumno.</p>
        </div>

        <button
          type="button"
          onClick={() => setIsModalOpen(true)}
          className="inline-flex items-center gap-2 bg-primary text-on-primary px-5 py-3 rounded-xl font-semibold hover:opacity-90"
        >
          <span className="material-symbols-outlined text-lg">playlist_add</span>
          Nueva matricula
        </button>
      </header>

      {successMessage ? (
        <div className="mb-4 bg-green-50 border border-green-200 text-green-700 font-semibold px-4 py-3 rounded-xl">
          {successMessage}
        </div>
      ) : null}

      {error ? (
        <div className="mb-4 bg-surface-container-lowest border border-error/30 rounded-2xl p-6 text-error font-semibold">
          {error}
        </div>
      ) : null}

      {loading ? (
        <div className="bg-surface-container-lowest border border-outline-variant/25 rounded-2xl p-6 text-on-surface-variant">
          Cargando matriculas...
        </div>
      ) : (
        <section className="bg-surface-container-lowest border border-outline-variant/25 rounded-2xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="min-w-full text-sm">
              <thead className="bg-surface-container-low text-on-surface">
                <tr>
                  <th className="text-left px-4 py-3 font-semibold">Alumno</th>
                  <th className="text-left px-4 py-3 font-semibold">RUT</th>
                  <th className="text-left px-4 py-3 font-semibold">Curso</th>
                  <th className="text-left px-4 py-3 font-semibold">Fecha matricula</th>
                  <th className="text-left px-4 py-3 font-semibold">Estado</th>
                  <th className="text-left px-4 py-3 font-semibold">Acciones</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((row) => (
                  <tr key={row.id} className="border-t border-outline-variant/20 text-on-surface-variant">
                    <td className="px-4 py-3 whitespace-nowrap">{row.alumno_nombre}</td>
                    <td className="px-4 py-3 whitespace-nowrap">{row.rut}</td>
                    <td className="px-4 py-3 whitespace-nowrap">{row.curso_nombre}</td>
                    <td className="px-4 py-3 whitespace-nowrap">
                      {row.fecha_matricula ? new Date(row.fecha_matricula).toLocaleDateString('es-CL') : '-'}
                    </td>
                    <td className="px-4 py-3 whitespace-nowrap">
                      <span className={`px-2 py-1 rounded-full text-xs font-semibold ${row.estado === 'ACTIVA' ? 'bg-green-100 text-green-700' : 'bg-slate-100 text-slate-700'}`}>
                        {row.estado}
                      </span>
                    </td>
                    <td className="px-4 py-3 whitespace-nowrap">
                      {row.estado === 'ACTIVA' ? (
                        <button
                          type="button"
                          onClick={() => handleCloseMatricula(row.id)}
                          className="px-3 py-1.5 rounded-lg border border-outline-variant/40 text-on-background hover:bg-surface-container-low"
                        >
                          Cerrar
                        </button>
                      ) : (
                        '-'
                      )}
                    </td>
                  </tr>
                ))}

                {rows.length === 0 ? (
                  <tr>
                    <td className="px-4 py-8 text-center text-on-surface-variant" colSpan={6}>
                      No hay matriculas para mostrar.
                    </td>
                  </tr>
                ) : null}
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

      <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} title="Nueva matricula">
        <MatriculaForm onSuccess={handleCreated} onCancel={() => setIsModalOpen(false)} />
      </Modal>
    </main>
  )
}
