import { useEffect, useState } from 'react'
import CursoForm from '../../components/academico/CursoForm'
import Modal from '../../components/ui/Modal'
import { getCursos } from '../../features/cursos/cursos-api'

export default function CursosPage() {
  const [rows, setRows] = useState([])
  const [pagination, setPagination] = useState({ page: 1, limit: 10, total: 0, totalPages: 1 })
  const [page, setPage] = useState(1)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [isModalOpen, setIsModalOpen] = useState(false)

  async function load() {
    const result = await getCursos({ page, limit: 10 })
    setRows(result.data)
    setPagination(result.pagination)
  }

  useEffect(() => {
    let mounted = true

    async function loadCursos() {
      try {
        const result = await getCursos({ page, limit: 10 })
        if (mounted) {
          setRows(result.data)
          setPagination(result.pagination)
          setError('')
        }
      } catch (e) {
        if (mounted) setError(e.message)
      } finally {
        if (mounted) setLoading(false)
      }
    }

    loadCursos()

    return () => {
      mounted = false
    }
  }, [page])

  return (
    <main className="h-screen overflow-y-auto p-6 md:p-12 lg:p-16 bg-surface">
      <header className="mb-8 flex items-center justify-between">
        <h1 className="text-4xl font-extrabold">Gestion Academica - Cursos</h1>
        <button type="button" onClick={() => setIsModalOpen(true)} className="px-5 py-3 rounded-xl bg-primary text-on-primary">Nuevo curso</button>
      </header>
      {error && <p className="text-error font-semibold mb-4">{error}</p>}
      <section className="bg-surface-container-lowest border rounded-2xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="min-w-full text-sm">
            <thead className="bg-surface-container-low">
              <tr>
                <th className="px-4 py-3 text-left">Nombre</th>
                <th className="px-4 py-3 text-left">Anio</th>
                <th className="px-4 py-3 text-left">Nivel</th>
                <th className="px-4 py-3 text-left">Paralelo</th>
                <th className="px-4 py-3 text-left">Activo</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((row) => (
                <tr key={row.id} className="border-t">
                  <td className="px-4 py-3">{row.nombre}</td>
                  <td className="px-4 py-3">{row.anio_academico}</td>
                  <td className="px-4 py-3">{row.nivel}</td>
                  <td className="px-4 py-3">{row.paralelo}</td>
                  <td className="px-4 py-3">{row.activo ? 'Si' : 'No'}</td>
                </tr>
              ))}
              {!loading && rows.length === 0 && (
                <tr><td colSpan={5} className="px-4 py-8 text-center">No hay cursos registrados.</td></tr>
              )}
            </tbody>
          </table>
        </div>
        <div className="border-t px-4 py-3 flex justify-between">
          <p className="text-sm">Pagina {pagination.page} de {pagination.totalPages}</p>
          <div className="flex gap-2">
            <button type="button" disabled={pagination.page <= 1} onClick={() => setPage((p) => p - 1)} className="px-3 py-2 border rounded-lg">Anterior</button>
            <button type="button" disabled={pagination.page >= pagination.totalPages} onClick={() => setPage((p) => p + 1)} className="px-3 py-2 border rounded-lg">Siguiente</button>
          </div>
        </div>
      </section>
      <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} title="Nuevo curso">
        <CursoForm embedded onCancel={() => setIsModalOpen(false)} onSuccess={async () => { setIsModalOpen(false); await load() }} />
      </Modal>
    </main>
  )
}
