import { useState, useEffect } from 'react'

const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:4000'

export default function GestionDocentesPage() {
  const [docentes, setDocentes] = useState([])
  const [opciones, setOpciones] = useState([])
  const [selectedDocente, setSelectedDocente] = useState(null)
  const [asignaciones, setAsignaciones] = useState([])
  const [loading, setLoading] = useState(true)
  const [selectedOpcion, setSelectedOpcion] = useState('')

  useEffect(() => {
    let mounted = true

    async function loadInitialData() {
      try {
        const [resDocentes, resOpciones] = await Promise.all([
          fetch(`${API_BASE}/api/docentes`),
          fetch(`${API_BASE}/api/docentes/opciones`),
        ])

        const resDocentesRaw = await resDocentes.json().catch(() => ({}))
        const resOpcionesRaw = await resOpciones.json().catch(() => ({}))

        const docentesData = Array.isArray(resDocentesRaw)
          ? resDocentesRaw
          : (resDocentesRaw.data || [])

        const opcionesData = Array.isArray(resOpcionesRaw)
          ? resOpcionesRaw
          : (resOpcionesRaw.data || [])

        if (mounted) {
          setDocentes(docentesData)
          setOpciones(opcionesData)
          setLoading(false)
        }
      } catch (error) {
        console.error('Error fetching data:', error)
        if (mounted) setLoading(false)
      }
    }

    loadInitialData()

    return () => {
      mounted = false
    }
  }, [])

  const loadAsignaciones = async (docenteId) => {
    try {
      const res = await fetch(`${API_BASE}/api/docentes/${docenteId}/asignaciones`)
      const data = await res.json().catch(() => ({}))

      if (!res.ok) {
        console.error('Error fetching asignaciones:', data.message || 'Respuesta no OK')
        setAsignaciones([])
        return
      }

      setAsignaciones(Array.isArray(data) ? data : (data.data || []))
    } catch (error) {
      console.error('Error fetching asignaciones:', error)
      setAsignaciones([])
    }
  }

  const handleSelectDocente = (docente) => {
    setSelectedDocente(docente)
    loadAsignaciones(docente.id)
  }

  const handleAsignar = async () => {
    if (!selectedOpcion || !selectedDocente) return
    
    try {
      const [id_curso, id_asignatura] = String(selectedOpcion)
        .split(':')
        .map((value) => Number(value))

      if (!Number.isInteger(id_curso) || !Number.isInteger(id_asignatura)) {
        alert('Opción de curso/asignatura inválida.')
        return
      }

      const res = await fetch(`${API_BASE}/api/docentes/${selectedDocente.id}/asignaciones`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id_curso, id_asignatura })
      })
      
      if (res.ok) {
        loadAsignaciones(selectedDocente.id)
        setSelectedOpcion('')
      } else {
        const errorData = await res.json()
        alert(errorData.message || 'Error al asignar')
      }
    } catch (error) {
      console.error('Error al asignar:', error)
    }
  }

  const handleDesasignar = async (id_asignacion) => {
    if (!confirm('¿Seguro que desea eliminar esta asignación?')) return

    try {
      const res = await fetch(`${API_BASE}/api/docentes/asignaciones/${id_asignacion}`, {
        method: 'DELETE'
      })
      if (res.ok) {
        loadAsignaciones(selectedDocente.id)
      }
    } catch (error) {
      console.error('Error al desasignar:', error)
    }
  }

  return (
    <div className="flex-1 h-full overflow-y-auto bg-surface p-6 md:p-12 lg:p-16">
      <header className="mb-12">
        <h2 className="text-3xl md:text-4xl font-extrabold text-on-background tracking-tight mb-3">
          Gestión de Docentes y Cursos
        </h2>
        <p className="text-on-surface-variant text-lg">
          Asigna o remueve cursos y asignaturas para cada docente.
        </p>
      </header>

      {loading ? (
        <div className="flex justify-center py-20">
          <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary"></div>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Lista de Docentes */}
          <div className="bg-surface-container-lowest rounded-2xl shadow-sm border border-outline-variant/40 overflow-hidden">
            <div className="p-6 border-b border-outline-variant/40 bg-[#f8f9ff] dark:bg-slate-800/50">
              <h3 className="text-xl font-bold text-on-background flex items-center gap-2">
                <span className="material-symbols-outlined text-primary">groups</span>
                Plantilla Docente
              </h3>
            </div>
            <div className="p-4 space-y-2">
              {docentes.map(docente => (
                <button
                  key={docente.id}
                  onClick={() => handleSelectDocente(docente)}
                  className={`w-full text-left px-5 py-4 rounded-xl transition-all duration-200 flex items-center justify-between ${
                    selectedDocente?.id === docente.id
                      ? 'bg-primary/10 border border-primary/20 ring-1 ring-primary/50'
                      : 'hover:bg-surface-container border border-transparent'
                  }`}
                >
                  <div>
                    <p className={`font-semibold ${selectedDocente?.id === docente.id ? 'text-primary' : 'text-on-surface'}`}>
                      {docente.nombres} {docente.apellido_paterno} {docente.apellido_materno}
                    </p>
                    <p className="text-sm text-on-surface-variant mt-0.5">RUT: {docente.rut || 'No registrado'}</p>
                  </div>
                  <span className="material-symbols-outlined text-outline-variant">
                    chevron_right
                  </span>
                </button>
              ))}
              {docentes.length === 0 && (
                <p className="text-center py-8 text-on-surface-variant">No hay docentes registrados.</p>
              )}
            </div>
          </div>

          {/* Panel de Asignaciones */}
          <div className="bg-surface-container-lowest rounded-2xl shadow-sm border border-outline-variant/40 overflow-hidden flex flex-col min-h-[500px]">
            {selectedDocente ? (
              <>
                <div className="p-6 border-b border-outline-variant/40 bg-primary/5">
                  <h3 className="text-xl font-bold text-on-background">
                    Cursos asignados a
                  </h3>
                  <p className="text-primary font-semibold text-lg mt-1">
                    {selectedDocente.nombres} {selectedDocente.apellido_paterno}
                  </p>
                </div>

                <div className="p-6 flex-1 flex flex-col">
                  {/* Formulario para asignar */}
                  <div className="flex gap-3 mb-8 bg-surface-container rounded-xl p-4">
                    <select
                      value={selectedOpcion}
                      onChange={(e) => setSelectedOpcion(e.target.value)}
                      className="flex-1 bg-surface-container-lowest border-outline-variant/40 rounded-lg px-4 py-3 text-on-surface focus:ring-2 focus:ring-primary focus:border-primary text-sm"
                    >
                      <option value="">Selecciona Curso y Asignatura...</option>
                      {opciones.map(opt => (
                        <option key={opt.id} value={opt.id}>
                          {opt.curso_nombre} - {opt.asignatura_nombre}
                        </option>
                      ))}
                    </select>
                    <button
                      onClick={handleAsignar}
                      disabled={!selectedOpcion}
                      className="bg-primary text-on-primary px-6 py-2 rounded-lg font-bold disabled:opacity-50 hover:opacity-90 transition-all flex items-center gap-2"
                    >
                      <span className="material-symbols-outlined text-sm">add</span>
                      Asignar
                    </button>
                  </div>

                  {/* Lista de asignaciones actuales */}
                  <h4 className="font-bold text-on-surface-variant mb-4 text-sm uppercase tracking-wider">Asignaciones Actuales</h4>
                  <div className="space-y-3 flex-1">
                    {asignaciones.map(asig => (
                      <div key={asig.id_asignacion} className="flex items-center justify-between bg-surface px-5 py-4 rounded-xl border border-outline-variant/20 shadow-sm animate-in fade-in slide-in-from-bottom-2">
                        <div>
                          <p className="font-bold text-on-surface">{asig.curso_nombre}</p>
                          <p className="text-sm text-primary font-medium">{asig.asignatura_nombre}</p>
                        </div>
                        <button
                          onClick={() => handleDesasignar(asig.id_asignacion)}
                          className="text-error hover:bg-error-container hover:text-on-error-container p-2 rounded-lg transition-colors flex items-center justify-center group"
                          title="Remover asignación"
                        >
                          <span className="material-symbols-outlined text-lg group-hover:scale-110 transition-transform">
                            delete
                          </span>
                        </button>
                      </div>
                    ))}

                    {asignaciones.length === 0 && (
                      <div className="text-center py-12 px-4 border-2 border-dashed border-outline-variant/30 rounded-xl">
                        <span className="material-symbols-outlined text-4xl text-outline-variant/50 mb-2">menu_book</span>
                        <p className="text-on-surface-variant font-medium">Este docente aún no tiene cursos asignados.</p>
                      </div>
                    )}
                  </div>
                </div>
              </>
            ) : (
              <div className="flex-1 flex flex-col items-center justify-center p-12 text-center text-outline-variant">
                <span className="material-symbols-outlined text-6xl mb-4 opacity-50">person_search</span>
                <p className="text-lg font-medium text-on-surface-variant">
                  Selecciona un docente de la lista para gestionar sus cursos y asignaturas.
                </p>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  )
}
