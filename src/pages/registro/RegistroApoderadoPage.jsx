import { Fragment, useEffect, useState } from 'react'
import ApoderadoForm from '../../components/registro/ApoderadoForm'
import ApoderadoAlumnoLinkForm from '../../components/registro/ApoderadoAlumnoLinkForm'
import Modal from '../../components/ui/Modal'
import { getApoderadoAlumnoLinks, getApoderados } from '../../features/apoderados/apoderados-api'

export default function RegistroApoderadoPage() {
  const [rows, setRows] = useState([])
  const [pagination, setPagination] = useState({ page: 1, limit: 10, total: 0, totalPages: 1 })
  const [page, setPage] = useState(1)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [isLinkModalOpen, setIsLinkModalOpen] = useState(false)
  const [selectedApoderado, setSelectedApoderado] = useState(null)
  const [expandedApoderadoId, setExpandedApoderadoId] = useState(null)
  const [linksByApoderado, setLinksByApoderado] = useState({})
  const [linksLoadingByApoderado, setLinksLoadingByApoderado] = useState({})
  const [linksErrorByApoderado, setLinksErrorByApoderado] = useState({})
  const [successMessage, setSuccessMessage] = useState('')

  useEffect(() => {
    let mounted = true

    async function loadApoderados() {
      try {
        const result = await getApoderados({ page, limit: 10 })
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

    loadApoderados()

    return () => {
      mounted = false
    }
  }, [page])

  const onApoderadoCreated = async () => {
    setSuccessMessage('Apoderado registrado correctamente.')
    setIsModalOpen(false)

    try {
      const result = await getApoderados({ page, limit: 10 })
      setRows(result.data)
      setPagination(result.pagination)
      setError('')
    } catch (loadError) {
      setError(loadError.message)
    }

    setTimeout(() => setSuccessMessage(''), 3000)
  }

  const refreshApoderados = async () => {
    const result = await getApoderados({ page, limit: 10 })
    setRows(result.data)
    setPagination(result.pagination)
    setError('')
  }

  const onLinkCreated = async () => {
    setSuccessMessage('Vinculo con alumno creado correctamente.')
    setIsLinkModalOpen(false)
    setSelectedApoderado(null)
    try {
      await refreshApoderados()
      if (selectedApoderado?.id) {
        const links = await getApoderadoAlumnoLinks(selectedApoderado.id)
        setLinksByApoderado((prev) => ({ ...prev, [selectedApoderado.id]: links }))
      }
    } catch (loadError) {
      setError(loadError.message)
    }
    setTimeout(() => setSuccessMessage(''), 3000)
  }

  const canGoPrev = pagination.page > 1
  const canGoNext = pagination.page < pagination.totalPages

  const toggleExpanded = async (apoderadoId) => {
    if (expandedApoderadoId === apoderadoId) {
      setExpandedApoderadoId(null)
      return
    }

    setExpandedApoderadoId(apoderadoId)
    if (linksByApoderado[apoderadoId]) {
      return
    }

    setLinksLoadingByApoderado((prev) => ({ ...prev, [apoderadoId]: true }))
    setLinksErrorByApoderado((prev) => ({ ...prev, [apoderadoId]: '' }))
    try {
      const links = await getApoderadoAlumnoLinks(apoderadoId)
      setLinksByApoderado((prev) => ({ ...prev, [apoderadoId]: links }))
    } catch (loadError) {
      setLinksErrorByApoderado((prev) => ({ ...prev, [apoderadoId]: loadError.message }))
    } finally {
      setLinksLoadingByApoderado((prev) => ({ ...prev, [apoderadoId]: false }))
    }
  }

  return (
    <main className="h-screen overflow-y-auto p-6 md:p-12 lg:p-16 bg-surface">
      <header className="mb-8 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-4xl font-extrabold text-on-background tracking-tight">Registro de Apoderados</h1>
          <p className="text-on-surface-variant text-lg mt-2">Listado general de apoderados registrados.</p>
        </div>

        <button
          type="button"
          onClick={() => setIsModalOpen(true)}
          className="inline-flex items-center gap-2 bg-primary text-on-primary px-5 py-3 rounded-xl font-semibold hover:opacity-90"
        >
          <span className="material-symbols-outlined text-lg">person_add</span>
          Agregar nuevo apoderado
        </button>
      </header>

      {successMessage && (
        <div className="mb-4 bg-green-50 border border-green-200 text-green-700 font-semibold px-4 py-3 rounded-xl">
          {successMessage}
        </div>
      )}

      {loading && (
        <div className="bg-surface-container-lowest border border-outline-variant/25 rounded-2xl p-6 text-on-surface-variant">
          Cargando apoderados...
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
                  <th className="text-left px-4 py-3 font-semibold">Apoderado</th>
                  <th className="text-left px-4 py-3 font-semibold">RUT</th>
                  <th className="text-left px-4 py-3 font-semibold">Correo</th>
                  <th className="text-left px-4 py-3 font-semibold">Telefono</th>
                  <th className="text-left px-4 py-3 font-semibold">Principal</th>
                  <th className="text-left px-4 py-3 font-semibold">Emergencia</th>
                  <th className="text-left px-4 py-3 font-semibold">Oficio</th>
                  <th className="text-left px-4 py-3 font-semibold">Alumnos vinculados</th>
                  <th className="text-left px-4 py-3 font-semibold">Accion</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((row) => (
                  <Fragment key={row.id}>
                    <tr className="border-t border-outline-variant/20 text-on-surface-variant">
                      <td className="px-4 py-3 whitespace-nowrap">{row.nombre_completo || '-'}</td>
                      <td className="px-4 py-3 whitespace-nowrap">{row.rut || '-'}</td>
                      <td className="px-4 py-3 whitespace-nowrap">{row.correo || '-'}</td>
                      <td className="px-4 py-3 whitespace-nowrap">{row.telefono || '-'}</td>
                      <td className="px-4 py-3 whitespace-nowrap">{row.es_apoderado_principal ? 'Si' : 'No'}</td>
                      <td className="px-4 py-3 whitespace-nowrap">
                        {row.es_contacto_emergencia
                          ? `Si${row.prioridad_emergencia ? ` (P${row.prioridad_emergencia})` : ''}`
                          : 'No'}
                      </td>
                      <td className="px-4 py-3 whitespace-nowrap">{row.oficio || '-'}</td>
                      <td className="px-4 py-3 whitespace-nowrap">{row.alumnos_vinculados_count ?? 0}</td>
                      <td className="px-4 py-3 whitespace-nowrap">
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => toggleExpanded(row.id)}
                            className="px-3 py-1.5 rounded-lg border border-outline-variant/40 text-on-background hover:bg-surface-container-low"
                          >
                            {expandedApoderadoId === row.id ? 'Ocultar vinculados' : 'Ver vinculados'}
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              setSelectedApoderado(row)
                              setIsLinkModalOpen(true)
                            }}
                            className="px-3 py-1.5 rounded-lg border border-outline-variant/40 text-on-background hover:bg-surface-container-low"
                          >
                            Vincular alumno
                          </button>
                        </div>
                      </td>
                    </tr>
                    {expandedApoderadoId === row.id && (
                      <tr className="border-t border-outline-variant/10 bg-surface-container-low/40 text-on-surface-variant">
                        <td className="px-4 py-4" colSpan={9}>
                          {linksLoadingByApoderado[row.id] && <p>Cargando alumnos vinculados...</p>}
                          {linksErrorByApoderado[row.id] && (
                            <p className="text-error font-semibold">{linksErrorByApoderado[row.id]}</p>
                          )}
                          {!linksLoadingByApoderado[row.id] && !linksErrorByApoderado[row.id] && (
                            <div className="overflow-x-auto">
                              <table className="min-w-full text-xs">
                                <thead>
                                  <tr>
                                    <th className="text-left px-3 py-2 font-semibold">Alumno</th>
                                    <th className="text-left px-3 py-2 font-semibold">RUT</th>
                                    <th className="text-left px-3 py-2 font-semibold">Parentesco</th>
                                    <th className="text-left px-3 py-2 font-semibold">Principal</th>
                                    <th className="text-left px-3 py-2 font-semibold">Emergencia</th>
                                  </tr>
                                </thead>
                                <tbody>
                                  {(linksByApoderado[row.id] || []).map((link) => (
                                    <tr key={link.id} className="border-t border-outline-variant/10">
                                      <td className="px-3 py-2 whitespace-nowrap">{link.alumno_nombre}</td>
                                      <td className="px-3 py-2 whitespace-nowrap">{link.alumno_rut}</td>
                                      <td className="px-3 py-2 whitespace-nowrap">{link.parentesco || '-'}</td>
                                      <td className="px-3 py-2 whitespace-nowrap">{link.es_apoderado_principal ? 'Si' : 'No'}</td>
                                      <td className="px-3 py-2 whitespace-nowrap">
                                        {link.es_contacto_emergencia
                                          ? `Si${link.prioridad_emergencia ? ` (P${link.prioridad_emergencia})` : ''}`
                                          : 'No'}
                                      </td>
                                    </tr>
                                  ))}
                                  {(linksByApoderado[row.id] || []).length === 0 && (
                                    <tr>
                                      <td className="px-3 py-3 text-on-surface-variant" colSpan={5}>
                                        Este apoderado no tiene alumnos vinculados.
                                      </td>
                                    </tr>
                                  )}
                                </tbody>
                              </table>
                            </div>
                          )}
                        </td>
                      </tr>
                    )}
                  </Fragment>
                ))}

                {rows.length === 0 && (
                  <tr>
                    <td className="px-4 py-8 text-center text-on-surface-variant" colSpan={9}>
                      No hay apoderados registrados para mostrar.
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

      <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} title="Agregar nuevo apoderado">
        <ApoderadoForm embedded onSuccess={onApoderadoCreated} onCancel={() => setIsModalOpen(false)} />
      </Modal>

      <Modal
        isOpen={isLinkModalOpen}
        onClose={() => {
          setIsLinkModalOpen(false)
          setSelectedApoderado(null)
        }}
        title={`Vincular alumno${selectedApoderado ? ` - ${selectedApoderado.nombre_completo}` : ''}`}
      >
        {selectedApoderado && (
          <ApoderadoAlumnoLinkForm
            apoderado={selectedApoderado}
            onSuccess={onLinkCreated}
            onCancel={() => {
              setIsLinkModalOpen(false)
              setSelectedApoderado(null)
            }}
          />
        )}
      </Modal>
    </main>
  )
}
