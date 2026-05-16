import { useEffect, useState } from 'react'
import AsignaturaForm from '../../components/academico/AsignaturaForm'
import Modal from '../../components/ui/Modal'
import { getAsignaturas } from '../../features/asignaturas/asignaturas-api'

export default function AsignaturasPage() {
  const [rows, setRows] = useState([])
  const [pagination, setPagination] = useState({ page: 1, limit: 10, total: 0, totalPages: 1 })
  const [page, setPage] = useState(1)
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [error, setError] = useState('')

  async function load() {
    const result = await getAsignaturas({ page, limit: 10 })
    setRows(result.data)
    setPagination(result.pagination)
  }

  useEffect(() => {
    let mounted = true

    async function loadAsignaturas() {
      try {
        const result = await getAsignaturas({ page, limit: 10 })
        if (mounted) {
          setRows(result.data)
          setPagination(result.pagination)
          setError('')
        }
      } catch (e) {
        if (mounted) setError(e.message)
      }
    }

    loadAsignaturas()

    return () => {
      mounted = false
    }
  }, [page])

  return (
    <main className="h-screen overflow-y-auto p-6 md:p-12 lg:p-16 bg-surface">
      <header className="mb-8 flex items-center justify-between">
        <h1 className="text-4xl font-extrabold">Gestion Academica - Asignaturas</h1>
        <button type="button" onClick={() => setIsModalOpen(true)} className="px-5 py-3 rounded-xl bg-primary text-on-primary">Nueva asignatura</button>
      </header>
      {error && <p className="text-error font-semibold mb-4">{error}</p>}
      <section className="bg-surface-container-lowest border rounded-2xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="min-w-full text-sm">
            <thead className="bg-surface-container-low">
              <tr>
                <th className="px-4 py-3 text-left">Codigo</th>
                <th className="px-4 py-3 text-left">Nombre</th>
                <th className="px-4 py-3 text-left">Descripcion</th>
                <th className="px-4 py-3 text-left">Activa</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((row) => (
                <tr key={row.id} className="border-t">
                  <td className="px-4 py-3">{row.codigo}</td>
                  <td className="px-4 py-3">{row.nombre}</td>
                  <td className="px-4 py-3">{row.descripcion || '-'}</td>
                  <td className="px-4 py-3">{row.activo ? 'Si' : 'No'}</td>
                </tr>
              ))}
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
      <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} title="Nueva asignatura">
        <AsignaturaForm embedded onCancel={() => setIsModalOpen(false)} onSuccess={async () => { setIsModalOpen(false); await load() }} />
      </Modal>
    </main>
  )
}
