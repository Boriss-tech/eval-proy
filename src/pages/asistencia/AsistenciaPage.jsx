import { useEffect, useMemo, useState } from 'react'
import { useAuth } from '../../features/auth/auth-context'
import {
  getAlumnosAsistencia,
  getAsignaturasAsistenciaCurso,
  getCursosAsistencia,
  saveAsistenciaLote,
} from '../../features/asistencia/asistencia-api'

const ESTADOS = ['pendiente', 'presente', 'ausente']

const DIAS_LABEL = {
  0: 'Domingo',
  1: 'Lunes',
  2: 'Martes',
  3: 'Miercoles',
  4: 'Jueves',
  5: 'Viernes',
  6: 'Sabado',
}

function estadoSiguiente(estado) {
  const idx = ESTADOS.indexOf(estado)
  return ESTADOS[(idx + 1) % ESTADOS.length]
}

function EstadoBadge({ estado, onClick }) {
  const estilos = {
    pendiente: 'bg-surface-container border border-outline-variant/40 text-on-surface-variant hover:bg-surface-container-high',
    presente: 'bg-[#dcfce7] border border-[#86efac] text-[#166534] hover:bg-[#bbf7d0]',
    ausente: 'bg-[#fee2e2] border border-[#fca5a5] text-[#991b1b] hover:bg-[#fecaca]',
  }
  const iconos = { pendiente: '—', presente: '✓', ausente: '✕' }

  return (
    <button
      onClick={onClick}
      title={estado.charAt(0).toUpperCase() + estado.slice(1)}
      className={`w-10 h-10 rounded-xl font-bold text-sm transition-all duration-200 active:scale-95 ${estilos[estado]}`}
    >
      {iconos[estado]}
    </button>
  )
}

function getDiaSeleccionadoLabel(fechaIso) {
  if (!fechaIso) return ''
  const [year, month, day] = fechaIso.split('-').map((value) => Number(value))
  if (!year || !month || !day) return ''
  const weekday = new Date(Date.UTC(year, month - 1, day)).getUTCDay()
  return DIAS_LABEL[weekday] || ''
}

export default function AsistenciaPage() {
  const { user, isAdmin } = useAuth()

  const [selectedDate, setSelectedDate] = useState('')
  const [cursos, setCursos] = useState([])
  const [loadingCursos, setLoadingCursos] = useState(false)

  const [cursoAbierto, setCursoAbierto] = useState(null)
  const [asignaturasByCurso, setAsignaturasByCurso] = useState({})
  const [asignaturaAbiertaByCurso, setAsignaturaAbiertaByCurso] = useState({})
  const [alumnosByAsignatura, setAlumnosByAsignatura] = useState({})
  const [loadingAsignaturasByCurso, setLoadingAsignaturasByCurso] = useState({})
  const [loadingAlumnosByAsignatura, setLoadingAlumnosByAsignatura] = useState({})

  const [asistencia, setAsistencia] = useState({})
  const [asignaturaActiva, setAsignaturaActiva] = useState(null)
  const [dirtyAsignaturas, setDirtyAsignaturas] = useState({})
  const [guardando, setGuardando] = useState(false)
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')
  const diaSeleccionadoLabel = getDiaSeleccionadoLabel(selectedDate)

  useEffect(() => {
    if (!selectedDate) {
      setCursos([])
      return
    }

    let ignore = false
    setLoadingCursos(true)
    setError('')

    getCursosAsistencia({ idUsuario: user?.id, esAdmin: isAdmin })
      .then((data) => {
        if (ignore) return
        setCursos(data)
      })
      .catch((e) => {
        if (ignore) return
        setError(e.message || 'No se pudo cargar cursos.')
      })
      .finally(() => {
        if (!ignore) setLoadingCursos(false)
      })

    return () => {
      ignore = true
    }
  }, [selectedDate, user?.id, isAdmin])

  function resetDetalle() {
    setCursoAbierto(null)
    setAsignaturasByCurso({})
    setAsignaturaAbiertaByCurso({})
    setAlumnosByAsignatura({})
    setAsistencia({})
    setDirtyAsignaturas({})
    setAsignaturaActiva(null)
    setMessage('')
    setError('')
  }

  async function toggleCurso(cursoId) {
    const isOpen = cursoAbierto === cursoId
    setCursoAbierto(isOpen ? null : cursoId)
    if (isOpen || !selectedDate || asignaturasByCurso[cursoId]) return

    setLoadingAsignaturasByCurso((prev) => ({ ...prev, [cursoId]: true }))
    setError('')
    try {
      const data = await getAsignaturasAsistenciaCurso({
        cursoId,
        fecha: selectedDate,
        idUsuario: user?.id,
        esAdmin: isAdmin,
      })
      setAsignaturasByCurso((prev) => ({ ...prev, [cursoId]: data }))
    } catch (e) {
      setError(e.message || 'No se pudieron cargar asignaturas del curso.')
    } finally {
      setLoadingAsignaturasByCurso((prev) => ({ ...prev, [cursoId]: false }))
    }
  }

  async function toggleAsignatura(cursoId, asignatura) {
    const currentId = asignaturaAbiertaByCurso[cursoId]
    const isOpen = currentId === asignatura.id_curso_asignatura

    setAsignaturaAbiertaByCurso((prev) => ({
      ...prev,
      [cursoId]: isOpen ? null : asignatura.id_curso_asignatura,
    }))

    if (isOpen) return

    setAsignaturaActiva({
      cursoId,
      cursoAsignaturaId: asignatura.id_curso_asignatura,
      asignaturaNombre: asignatura.asignatura_nombre,
    })

    if (alumnosByAsignatura[asignatura.id_curso_asignatura]) return

    setLoadingAlumnosByAsignatura((prev) => ({ ...prev, [asignatura.id_curso_asignatura]: true }))
    setError('')
    try {
      const alumnos = await getAlumnosAsistencia({
        cursoId,
        cursoAsignaturaId: asignatura.id_curso_asignatura,
        fecha: selectedDate,
      })

      setAlumnosByAsignatura((prev) => ({ ...prev, [asignatura.id_curso_asignatura]: alumnos }))

      setAsistencia((prev) => {
        const next = { ...prev }
        alumnos.forEach((alumno) => {
          const key = `${asignatura.id_curso_asignatura}-${alumno.id_matricula_alumno}-${selectedDate}`
          if (!next[key]) next[key] = alumno.estado
        })
        return next
      })
    } catch (e) {
      setError(e.message || 'No se pudieron cargar alumnos.')
    } finally {
      setLoadingAlumnosByAsignatura((prev) => ({ ...prev, [asignatura.id_curso_asignatura]: false }))
    }
  }

  function toggleEstado(cursoAsignaturaId, idMatriculaAlumno) {
    const key = `${cursoAsignaturaId}-${idMatriculaAlumno}-${selectedDate}`
    setAsistencia((prev) => ({ ...prev, [key]: estadoSiguiente(prev[key] || 'pendiente') }))
    setDirtyAsignaturas((prev) => ({ ...prev, [cursoAsignaturaId]: true }))
    setMessage('')
  }

  async function handleGuardar() {
    if (!selectedDate || !asignaturaActiva) {
      setError('Abra una asignatura para guardar asistencia.')
      return
    }

    const cursoAsignaturaId = asignaturaActiva.cursoAsignaturaId
    const alumnos = alumnosByAsignatura[cursoAsignaturaId] || []

    const registros = alumnos
      .map((alumno) => {
        const key = `${cursoAsignaturaId}-${alumno.id_matricula_alumno}-${selectedDate}`
        return {
          id_matricula_alumno: alumno.id_matricula_alumno,
          estado: asistencia[key] || 'pendiente',
        }
      })
      .filter((registro) => registro.estado === 'presente' || registro.estado === 'ausente')

    if (registros.length === 0) {
      setError('No hay cambios para guardar en la asignatura abierta.')
      return
    }

    setGuardando(true)
    setError('')
    setMessage('')

    try {
      await saveAsistenciaLote({
        cursoAsignaturaId,
        fecha: selectedDate,
        idUsuarioRegistro: user?.id,
        registros,
      })

      setDirtyAsignaturas((prev) => ({ ...prev, [cursoAsignaturaId]: false }))
      setMessage(`Asistencia guardada para ${asignaturaActiva.asignaturaNombre}.`)
    } catch (e) {
      setError(e.message || 'No se pudo guardar asistencia.')
    } finally {
      setGuardando(false)
    }
  }

  const resumen = useMemo(() => {
    let presentes = 0
    let ausentes = 0
    let pendientes = 0

    Object.entries(alumnosByAsignatura).forEach(([cursoAsignaturaId, alumnos]) => {
      alumnos.forEach((alumno) => {
        const key = `${cursoAsignaturaId}-${alumno.id_matricula_alumno}-${selectedDate}`
        const estado = asistencia[key] || alumno.estado || 'pendiente'
        if (estado === 'presente') presentes += 1
        else if (estado === 'ausente') ausentes += 1
        else pendientes += 1
      })
    })

    return { presentes, ausentes, pendientes, total: presentes + ausentes + pendientes }
  }, [alumnosByAsignatura, asistencia, selectedDate])

  return (
    <main className="h-screen overflow-y-auto bg-surface">
      <header className="sticky top-0 z-10 bg-surface/90 backdrop-blur-sm border-b border-outline-variant/20 px-6 md:px-10 py-5 flex items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-on-background tracking-tight">Toma de Asistencia</h1>
          <p className="text-sm text-on-surface-variant mt-0.5">Persistencia real por curso, asignatura y fecha</p>
        </div>
        <button
          onClick={handleGuardar}
          disabled={!selectedDate || guardando}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl font-semibold text-sm transition-all duration-300 active:scale-95 shadow-sm disabled:opacity-50 disabled:cursor-not-allowed bg-primary text-on-primary hover:opacity-90 shadow-primary/20"
        >
          <span className="material-symbols-outlined text-base">{guardando ? 'hourglass_top' : 'save'}</span>
          {guardando ? 'Guardando...' : 'Guardar asignatura abierta'}
        </button>
      </header>

      <div className="p-6 md:p-10 flex flex-col lg:flex-row gap-6">
        <div className="flex-1 flex flex-col gap-6">
          <div className="bg-surface-container-lowest p-6 rounded-2xl shadow-sm border border-outline-variant/25 flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <label className="text-lg font-bold text-on-background flex items-center gap-2 mb-1">
                <span className="material-symbols-outlined text-primary text-sm">calendar_month</span>
                Seleccione el Dia
              </label>
              <p className="text-xs text-on-surface-variant">La malla se filtra automaticamente por el dia de la semana.</p>
              {diaSeleccionadoLabel ? (
                <p className="text-xs text-on-surface-variant mt-1">Fecha seleccionada: {diaSeleccionadoLabel}</p>
              ) : null}
            </div>
            <input
              type="date"
              className="px-4 py-2 bg-surface border-2 border-surface-variant rounded-xl focus:border-primary focus:ring-0 outline-none font-bold text-on-background transition-colors cursor-pointer"
              value={selectedDate}
              onChange={(e) => {
                setSelectedDate(e.target.value)
                resetDetalle()
              }}
            />
          </div>

          {error ? <div className="text-sm text-[#991b1b] bg-[#fef2f2] border border-[#fecaca] rounded-xl px-4 py-3">{error}</div> : null}
          {message ? <div className="text-sm text-[#166534] bg-[#f0fdf4] border border-[#bbf7d0] rounded-xl px-4 py-3">{message}</div> : null}

          {!selectedDate ? (
            <div className="flex flex-col items-center justify-center p-16 text-center bg-surface-container-low rounded-2xl border-2 border-dashed border-outline-variant/30">
              <span className="material-symbols-outlined text-6xl text-outline-variant/50 mb-4">event_note</span>
              <h3 className="text-xl font-bold text-on-background mb-2">Seleccione una fecha</h3>
            </div>
          ) : loadingCursos ? (
            <div className="flex justify-center py-20">
              <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary"></div>
            </div>
          ) : cursos.length === 0 ? (
            <div className="flex flex-col items-center justify-center p-16 text-center bg-surface-container-low rounded-2xl border-2 border-dashed border-outline-variant/30">
              <span className="material-symbols-outlined text-6xl text-outline-variant/50 mb-4">lock</span>
              <h3 className="text-xl font-bold text-on-background mb-2">Sin cursos disponibles</h3>
            </div>
          ) : (
            <div className="flex flex-col gap-4">
              {cursos.map((curso) => {
                const estaAbierto = cursoAbierto === curso.id
                const asignaturas = asignaturasByCurso[curso.id] || []

                return (
                  <div key={curso.id} className="bg-surface-container-lowest border border-outline-variant/25 rounded-2xl shadow-sm overflow-hidden">
                    <button onClick={() => toggleCurso(curso.id)} className="w-full flex items-center justify-between px-6 py-4 hover:bg-surface-container-low transition-colors">
                      <div className="flex items-center gap-4">
                        <div className="w-10 h-10 bg-primary/10 rounded-xl flex items-center justify-center">
                          <span className="material-symbols-outlined text-primary text-xl">school</span>
                        </div>
                        <div className="text-left">
                          <p className="font-bold text-on-background">{curso.nombre}</p>
                          <p className="text-xs text-on-surface-variant">{curso.nivel} {curso.paralelo} · {curso.total_alumnos || 0} alumnos</p>
                        </div>
                      </div>
                      <span className={`material-symbols-outlined text-on-surface-variant transition-transform duration-300 ${estaAbierto ? 'rotate-180' : ''}`}>expand_more</span>
                    </button>

                    <div className={`grid transition-all duration-300 ease-in-out ${estaAbierto ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0'}`}>
                      <div className="overflow-hidden border-t border-outline-variant/20 bg-surface/50">
                        {loadingAsignaturasByCurso[curso.id] ? (
                          <div className="px-6 py-6 text-sm text-on-surface-variant">Cargando asignaturas...</div>
                        ) : asignaturas.length === 0 ? (
                          <div className="px-6 py-6 text-sm text-on-surface-variant">
                            No hay asignaturas para {diaSeleccionadoLabel || 'este dia'}.
                          </div>
                        ) : (
                          asignaturas.map((asignatura) => {
                            const isOpen = asignaturaAbiertaByCurso[curso.id] === asignatura.id_curso_asignatura
                            const alumnos = alumnosByAsignatura[asignatura.id_curso_asignatura] || []

                            return (
                              <div key={asignatura.id_curso_asignatura} className="border-b border-outline-variant/10 last:border-b-0">
                                <button onClick={() => toggleAsignatura(curso.id, asignatura)} className="w-full flex items-center justify-between px-10 py-3 hover:bg-surface-container-low transition-colors">
                                  <div className="flex flex-col text-left">
                                    <div className="flex items-center gap-3 text-on-background">
                                      <span className="material-symbols-outlined text-sm text-primary">book</span>
                                      <span className="font-semibold text-sm">{asignatura.asignatura_nombre}</span>
                                      {dirtyAsignaturas[asignatura.id_curso_asignatura] ? <span className="text-[10px] px-2 py-0.5 rounded-full bg-[#fef9c3] text-[#854d0e]">Cambios sin guardar</span> : null}
                                    </div>
                                    <span className="text-xs text-on-surface-variant pl-6">{asignatura.hora_inicio?.slice(0, 5)} · {asignatura.docentes_asignados}</span>
                                  </div>
                                  <span className={`material-symbols-outlined text-on-surface-variant text-sm transition-transform duration-300 ${isOpen ? 'rotate-180' : ''}`}>expand_more</span>
                                </button>

                                <div className={`grid transition-all duration-300 ease-in-out ${isOpen ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0'}`}>
                                  <div className="overflow-hidden">
                                    {loadingAlumnosByAsignatura[asignatura.id_curso_asignatura] ? (
                                      <div className="px-10 py-6 text-sm text-on-surface-variant">Cargando alumnos...</div>
                                    ) : (
                                      <div className="overflow-x-auto bg-surface-container-lowest border-t border-outline-variant/10">
                                        <table className="w-full text-sm">
                                          <thead>
                                            <tr className="bg-surface-container-low/50">
                                              <th className="text-left px-10 py-3 font-semibold text-on-surface-variant uppercase tracking-wider text-xs">Alumno</th>
                                              <th className="px-10 py-3 font-semibold text-on-surface-variant uppercase tracking-wider text-xs text-center w-32">Asistencia</th>
                                            </tr>
                                          </thead>
                                          <tbody className="divide-y divide-outline-variant/10">
                                            {alumnos.map((alumno, idx) => {
                                              const key = `${asignatura.id_curso_asignatura}-${alumno.id_matricula_alumno}-${selectedDate}`
                                              const estadoActual = asistencia[key] || alumno.estado || 'pendiente'

                                              return (
                                                <tr key={alumno.id_matricula_alumno} className={idx % 2 === 0 ? 'bg-surface' : 'bg-surface-container-lowest'}>
                                                  <td className="px-10 py-3 font-medium text-on-background whitespace-nowrap">{alumno.alumno_nombre}</td>
                                                  <td className="px-10 py-3 text-center flex justify-center">
                                                    <EstadoBadge estado={estadoActual} onClick={() => toggleEstado(asignatura.id_curso_asignatura, alumno.id_matricula_alumno)} />
                                                  </td>
                                                </tr>
                                              )
                                            })}
                                          </tbody>
                                        </table>
                                      </div>
                                    )}
                                  </div>
                                </div>
                              </div>
                            )
                          })
                        )}
                      </div>
                    </div>
                  </div>
                )
              })}
            </div>
          )}
        </div>

        <aside className="lg:w-72 shrink-0 flex flex-col gap-4">
          <div className="bg-surface-container-lowest border border-outline-variant/25 rounded-2xl p-6 shadow-sm flex flex-col gap-3">
            <p className="font-bold text-on-background text-sm">Balance del Dia</p>
            <p className="text-xs text-on-surface-variant">{resumen.total} registros cargados</p>
            <div className="pt-2 border-t border-outline-variant/20 grid grid-cols-3 gap-2 text-center">
              <div className="bg-[#f0fdf4] rounded-xl py-2">
                <p className="text-xl font-extrabold text-[#166534]">{resumen.presentes}</p>
                <p className="text-[10px] text-[#166534]/70 font-medium uppercase tracking-wider">Presentes</p>
              </div>
              <div className="bg-[#fef2f2] rounded-xl py-2">
                <p className="text-xl font-extrabold text-[#991b1b]">{resumen.ausentes}</p>
                <p className="text-[10px] text-[#991b1b]/70 font-medium uppercase tracking-wider">Ausentes</p>
              </div>
              <div className="bg-surface-container rounded-xl py-2">
                <p className="text-xl font-extrabold text-on-surface-variant">{resumen.pendientes}</p>
                <p className="text-[10px] text-on-surface-variant/70 font-medium uppercase tracking-wider">Pendientes</p>
              </div>
            </div>
          </div>
        </aside>
      </div>
    </main>
  )
}
