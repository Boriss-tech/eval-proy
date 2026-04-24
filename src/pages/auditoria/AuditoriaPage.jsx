import { useEffect, useState } from 'react'
import { getAuditoria } from '../../features/auditoria/auditoria-api'

function formatDate(value) {
  try {
    return new Date(value).toLocaleString('es-CL')
  } catch {
    return value
  }
}

export default function AuditoriaPage() {
  const [rows, setRows] = useState([])
  const [pagination, setPagination] = useState({ page: 1, limit: 20, total: 0, totalPages: 1 })
  const [page, setPage] = useState(1)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    let mounted = true

    async function loadAuditoria() {
      try {
        const result = await getAuditoria({ page, limit: 20 })
        if (mounted) {
          setRows(result.data)
          setPagination(result.pagination)
          setError('')
        }
      } catch (loadError) {
        if (mounted) {
          setError(loadError.message)
        }
      } finally {
        if (mounted) {
          setLoading(false)
        }
      }
    }

    loadAuditoria()

    return () => {
      mounted = false
    }
  }, [page])

  const canGoPrev = pagination.page > 1
  const canGoNext = pagination.page < pagination.totalPages

  const goPrev = () => {
    if (canGoPrev) {
      setPage((prev) => prev - 1)
    }
  }

  const goNext = () => {
    if (canGoNext) {
      setPage((prev) => prev + 1)
    }
  }

  return (
    <main className="h-screen overflow-y-auto p-6 md:p-12 lg:p-16 bg-surface">
      <header className="mb-10">
        <h1 className="text-4xl font-extrabold text-on-background tracking-tight">Auditoria</h1>
        <p className="text-on-surface-variant text-lg mt-2">Registro de eventos de acceso y acciones del sistema.</p>
      </header>

      {loading && (
        <div className="bg-surface-container-lowest border border-outline-variant/25 rounded-2xl p-6 text-on-surface-variant">
          Cargando auditoria...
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
                  <th className="text-left px-4 py-3 font-semibold">Fecha</th>
                  <th className="text-left px-4 py-3 font-semibold">Usuario</th>
                  <th className="text-left px-4 py-3 font-semibold">Evento</th>
                  <th className="text-left px-4 py-3 font-semibold">Resultado</th>
                  <th className="text-left px-4 py-3 font-semibold">Entidad</th>
                  <th className="text-left px-4 py-3 font-semibold">Descripcion</th>
                  <th className="text-left px-4 py-3 font-semibold">IP</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((row) => (
                  <tr key={row.id} className="border-t border-outline-variant/20 text-on-surface-variant">
                    <td className="px-4 py-3 whitespace-nowrap">{formatDate(row.created_at)}</td>
                    <td className="px-4 py-3 whitespace-nowrap">{row.usuario_correo || row.id_usuario || '-'}</td>
                    <td className="px-4 py-3 whitespace-nowrap">{row.tipo_evento}</td>
                    <td className="px-4 py-3 whitespace-nowrap">
                      <span
                        className={`px-2 py-1 rounded-lg text-xs font-bold ${
                          row.resultado_evento === 'SUCCESS'
                            ? 'bg-green-100 text-green-700'
                            : row.resultado_evento === 'FAILED'
                              ? 'bg-red-100 text-red-700'
                              : 'bg-slate-100 text-slate-700'
                        }`}
                      >
                        {row.resultado_evento}
                      </span>
                    </td>
                    <td className="px-4 py-3 whitespace-nowrap">{row.entidad_tipo || '-'}</td>
                    <td className="px-4 py-3">{row.descripcion || '-'}</td>
                    <td className="px-4 py-3 whitespace-nowrap">{row.ip_address || '-'}</td>
                  </tr>
                ))}
                {rows.length === 0 && (
                  <tr>
                    <td className="px-4 py-8 text-center text-on-surface-variant" colSpan={7}>
                      No hay registros de auditoria para mostrar.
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
                onClick={goPrev}
                disabled={!canGoPrev || loading}
                className="px-3 py-2 rounded-lg border border-outline-variant/40 text-on-background disabled:opacity-50 disabled:cursor-not-allowed hover:bg-surface-container-low transition-colors"
              >
                Anterior
              </button>
              <button
                type="button"
                onClick={goNext}
                disabled={!canGoNext || loading}
                className="px-3 py-2 rounded-lg border border-outline-variant/40 text-on-background disabled:opacity-50 disabled:cursor-not-allowed hover:bg-surface-container-low transition-colors"
              >
                Siguiente
              </button>
            </div>
          </div>
        </section>
      )}
    </main>
  )
}
