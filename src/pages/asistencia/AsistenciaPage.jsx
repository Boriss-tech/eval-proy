import { useState, useEffect } from 'react'
import { useAuth } from '../../features/auth/auth-context'

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:4000'

// --- Datos de ejemplo ---
const cursosData = [
  {
    id: 1,
    nombre: 'Primero Básico',
    nivel: '1° Básico',
    docente: 'Prof. Martínez',
    alumnos: [
      { id: 1, nombre: 'Aguilera, Camila' },
      { id: 2, nombre: 'Bravo, Diego' },
      { id: 3, nombre: 'Castro, Valentina' },
      { id: 4, nombre: 'Díaz, Matías' },
      { id: 5, nombre: 'Espinoza, Sofía' },
    ],
  },
  {
    id: 2,
    nombre: 'Segundo Básico',
    nivel: '2° Básico',
    docente: 'Prof. González',
    alumnos: [
      { id: 6, nombre: 'Fuentes, Sebastián' },
      { id: 7, nombre: 'García, Isabella' },
      { id: 8, nombre: 'Herrera, Tomás' },
      { id: 9, nombre: 'Jiménez, Renata' },
    ],
  },
  {
    id: 3,
    nombre: 'Tercero Básico',
    nivel: '3° Básico',
    docente: 'Prof. López',
    alumnos: [
      { id: 10, nombre: 'Morales, Benjamín' },
      { id: 11, nombre: 'Navarro, Antonia' },
      { id: 12, nombre: 'Ortiz, Emilio' },
    ],
  },
]

const ESTADOS = ['pendiente', 'presente', 'ausente']
const ASIGNATURAS = ['Matemáticas', 'Inglés', 'Historia']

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

function ResumenDia({ asistencia, selectedDate, cursosVisibles, asignaturasPorCurso }) {
  if (!selectedDate) return null;

  const totalAlumnos = cursosVisibles.reduce((acc, c) => acc + c.alumnos.length, 0)
  const totalCasillas = cursosVisibles.reduce((acc, c) => acc + (c.alumnos.length * asignaturasPorCurso(c.nombre).length), 0)

  // Obtener solo los registros del día seleccionado
  const estadosHoy = Object.entries(asistencia)
    .filter(([key]) => key.endsWith(`-${selectedDate}`))
    .map(([, val]) => val)

  const presentes = estadosHoy.filter(v => v === 'presente').length
  const ausentes = estadosHoy.filter(v => v === 'ausente').length
  const pendientes = totalCasillas - presentes - ausentes

  const pct = (n) => totalCasillas > 0 ? Math.round((n / totalCasillas) * 100) : 0

  const barras = [
    { label: 'Presentes', valor: presentes, pctVal: pct(presentes), color: 'bg-[#22c55e]' },
    { label: 'Ausentes', valor: ausentes, pctVal: pct(ausentes), color: 'bg-[#ef4444]' },
    { label: 'Pendientes', valor: pendientes, pctVal: pct(pendientes), color: 'bg-outline-variant' },
  ]

  return (
    <div className="bg-surface-container-lowest border border-outline-variant/25 rounded-2xl p-6 shadow-sm flex flex-col gap-5">
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 bg-primary/10 rounded-xl flex items-center justify-center">
          <span className="material-symbols-outlined text-primary text-xl">bar_chart</span>
        </div>
        <div>
          <p className="font-bold text-on-background text-sm">Balance del Día</p>
          <p className="text-xs text-on-surface-variant">{totalCasillas} registros totales</p>
        </div>
      </div>

      <div className="flex flex-col gap-3">
        {barras.map(({ label, pctVal, color }) => (
          <div key={label}>
            <div className="flex justify-between text-xs mb-1">
              <span className="text-on-surface-variant font-medium">{label}</span>
              <span className="font-bold text-on-background">{pctVal}%</span>
            </div>
            <div className="w-full h-2 bg-surface-container rounded-full overflow-hidden">
              <div
                className={`h-2 rounded-full transition-all duration-500 ${color}`}
                style={{ width: `${pctVal}%` }}
              />
            </div>
          </div>
        ))}
      </div>

      <div className="pt-3 border-t border-outline-variant/20 grid grid-cols-3 gap-2 text-center">
        <div className="bg-[#f0fdf4] rounded-xl py-2">
          <p className="text-xl font-extrabold text-[#166534]">{presentes}</p>
          <p className="text-[10px] text-[#166534]/70 font-medium uppercase tracking-wider">Presentes</p>
        </div>
        <div className="bg-[#fef2f2] rounded-xl py-2">
          <p className="text-xl font-extrabold text-[#991b1b]">{ausentes}</p>
          <p className="text-[10px] text-[#991b1b]/70 font-medium uppercase tracking-wider">Ausentes</p>
        </div>
        <div className="bg-surface-container rounded-xl py-2">
          <p className="text-xl font-extrabold text-on-surface-variant">{pendientes}</p>
          <p className="text-[10px] text-on-surface-variant/70 font-medium uppercase tracking-wider">Pendientes</p>
        </div>
      </div>
    </div>
  )
}

export default function AsistenciaPage() {
  const { user, isAdmin } = useAuth()
  const [misAsignaciones, setMisAsignaciones] = useState([])
  const [loadingCursos, setLoadingCursos] = useState(true)

  const [selectedDate, setSelectedDate] = useState('')
  const [asistencia, setAsistencia] = useState({})
  const [cursoAbierto, setCursoAbierto] = useState(null)
  const [asignaturasAbiertas, setAsignaturasAbiertas] = useState({})
  const [guardado, setGuardado] = useState(false)

  useEffect(() => {
    if (isAdmin) {
      setLoadingCursos(false)
      return
    }
    fetch(`${API_BASE_URL}/api/docentes/mis-cursos/${user.id}`)
      .then(r => r.json())
      .then(data => {
        setMisAsignaciones(data)
        setLoadingCursos(false)
      })
      .catch(e => {
        console.error(e)
        setLoadingCursos(false)
      })
  }, [user.id, isAdmin])

  const normalize = (str) => str.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();

  const cursosFiltrados = isAdmin 
    ? cursosData 
    : cursosData.filter(curso => misAsignaciones.some(asig => normalize(asig.curso_nombre) === normalize(curso.nombre)))

  const getAsignaturasCurso = (cursoNombre) => {
    if (isAdmin) return ASIGNATURAS
    return ASIGNATURAS.filter(asig => 
      misAsignaciones.some(m => normalize(m.curso_nombre) === normalize(cursoNombre) && normalize(m.asignatura_nombre) === normalize(asig))
    )
  }

  const toggleEstado = (cursoId, asignatura, alumnoId) => {
    if (!selectedDate) return
    const key = `${cursoId}-${asignatura}-${alumnoId}-${selectedDate}`

    setAsistencia(prev => {
      const currentState = prev[key] || 'pendiente'
      return {
        ...prev,
        [key]: estadoSiguiente(currentState)
      }
    })
    setGuardado(false)
  }

  const handleGuardar = () => {
    // Aquí iría la llamada a la API para persistir
    setGuardado(true)
    setTimeout(() => setGuardado(false), 3000)
  }

  const toggleAsignatura = (cursoId, asignatura) => {
    setAsignaturasAbiertas(prev => ({
      ...prev,
      [cursoId]: prev[cursoId] === asignatura ? null : asignatura
    }))
  }

  return (
    <main className="h-screen overflow-y-auto bg-surface">
      {/* Header */}
      <header className="sticky top-0 z-10 bg-surface/90 backdrop-blur-sm border-b border-outline-variant/20 px-6 md:px-10 py-5 flex items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-on-background tracking-tight">Toma de Asistencia</h1>
          <p className="text-sm text-on-surface-variant mt-0.5">Gestión diaria de asistencia por asignaturas</p>
        </div>
        <button
          onClick={handleGuardar}
          disabled={!selectedDate}
          className={`inline-flex items-center gap-2 px-5 py-2.5 rounded-xl font-semibold text-sm transition-all duration-300 active:scale-95 shadow-sm disabled:opacity-50 disabled:cursor-not-allowed ${guardado
            ? 'bg-[#22c55e] text-white shadow-[#22c55e]/20'
            : 'bg-primary text-on-primary hover:opacity-90 shadow-primary/20'
            }`}
        >
          <span className="material-symbols-outlined text-base">
            {guardado ? 'check_circle' : 'save'}
          </span>
          {guardado ? 'Guardado' : 'Guardar Cambios'}
        </button>
      </header>

      <div className="p-6 md:p-10 flex flex-col lg:flex-row gap-6">
        <div className="flex-1 flex flex-col gap-6">

          {/*Calendario*/}
          <div className="bg-surface-container-lowest p-6 rounded-2xl shadow-sm border border-outline-variant/25 flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <label className="text-lg font-bold text-on-background flex items-center gap-2 mb-1">
                <span className="material-symbols-outlined text-primary text-sm">calendar_month</span>
                Seleccione el Día
              </label>
              <p className="text-xs text-on-surface-variant">Seleccione una fecha para registrar la asistencia</p>
            </div>
            <input
              type="date"
              className="px-4 py-2 bg-surface border-2 border-surface-variant rounded-xl focus:border-primary focus:ring-0 outline-none font-bold text-on-background transition-colors cursor-pointer"
              value={selectedDate}
              onChange={(e) => {
                setSelectedDate(e.target.value)
              }}
            />
          </div>

          {!selectedDate ? (
            <div className="flex flex-col items-center justify-center p-16 text-center bg-surface-container-low rounded-2xl border-2 border-dashed border-outline-variant/30">
              <span className="material-symbols-outlined text-6xl text-outline-variant/50 mb-4">event_note</span>
              <h3 className="text-xl font-bold text-on-background mb-2">Seleccione una fecha</h3>
              <p className="text-sm text-on-surface-variant max-w-md">Para comenzar a tomar la asistencia, por favor elija un día en el calendario de arriba. La asistencia se guardará automáticamente para la fecha seleccionada.</p>
            </div>
          ) : loadingCursos ? (
            <div className="flex justify-center py-20">
              <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary"></div>
            </div>
          ) : cursosFiltrados.length === 0 ? (
            <div className="flex flex-col items-center justify-center p-16 text-center bg-surface-container-low rounded-2xl border-2 border-dashed border-outline-variant/30">
              <span className="material-symbols-outlined text-6xl text-outline-variant/50 mb-4">lock</span>
              <h3 className="text-xl font-bold text-on-background mb-2">Sin cursos asignados</h3>
              <p className="text-sm text-on-surface-variant max-w-md">No tienes ningún curso o asignatura asignada en este momento. Por favor, contacta al administrador.</p>
            </div>
          ) : (
            <div className="flex flex-col gap-4">
              {cursosFiltrados.map(curso => {
                const estaAbierto = cursoAbierto === curso.id

                return (
                  <div
                    key={curso.id}
                    className="bg-surface-container-lowest border border-outline-variant/25 rounded-2xl shadow-sm overflow-hidden"
                  >
                    {/* Cabecera del curso */}
                    <button
                      onClick={() => setCursoAbierto(estaAbierto ? null : curso.id)}
                      className="w-full flex items-center justify-between px-6 py-4 hover:bg-surface-container-low transition-colors"
                    >
                      <div className="flex items-center gap-4">
                        <div className="w-10 h-10 bg-primary/10 rounded-xl flex items-center justify-center">
                          <span className="material-symbols-outlined text-primary text-xl">school</span>
                        </div>
                        <div className="text-left">
                          <p className="font-bold text-on-background">{curso.nombre}</p>
                          <p className="text-xs text-on-surface-variant">{curso.docente} · {curso.alumnos.length} alumnos</p>
                        </div>
                      </div>
                      <span className={`material-symbols-outlined text-on-surface-variant transition-transform duration-300 ${estaAbierto ? 'rotate-180' : ''}`}>
                        expand_more
                      </span>
                    </button>

                    {/* Asignaturas (comboboxes) */}
                    <div className={`grid transition-all duration-300 ease-in-out ${estaAbierto ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0'}`}>
                      <div className="overflow-hidden">
                        <div className="border-t border-outline-variant/20 bg-surface/50">
                          {getAsignaturasCurso(curso.nombre).map(asignatura => {
                            const isAsignaturaOpen = asignaturasAbiertas[curso.id] === asignatura

                            return (
                              <div key={asignatura} className="border-b border-outline-variant/10 last:border-b-0">
                                {/* Cabecera de la asignatura */}
                                <button
                                  onClick={() => toggleAsignatura(curso.id, asignatura)}
                                  className="w-full flex items-center justify-between px-10 py-3 hover:bg-surface-container-low transition-colors"
                                >
                                  <div className="flex items-center gap-3 text-on-background">
                                    <span className="material-symbols-outlined text-sm text-primary">book</span>
                                    <span className="font-semibold text-sm">{asignatura}</span>
                                  </div>
                                  <span className={`material-symbols-outlined text-on-surface-variant text-sm transition-transform duration-300 ${isAsignaturaOpen ? 'rotate-180' : ''}`}>
                                    expand_more
                                  </span>
                                </button>

                                {/* Tabla de asistencia para la asignatura */}
                                <div className={`grid transition-all duration-300 ease-in-out ${isAsignaturaOpen ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0'}`}>
                                  <div className="overflow-hidden">
                                    <div className="overflow-x-auto bg-surface-container-lowest border-t border-outline-variant/10">
                                      <table className="w-full text-sm">
                                        <thead>
                                          <tr className="bg-surface-container-low/50">
                                            <th className="text-left px-10 py-3 font-semibold text-on-surface-variant uppercase tracking-wider text-xs">
                                              Alumno
                                            </th>
                                            <th className="px-10 py-3 font-semibold text-on-surface-variant uppercase tracking-wider text-xs text-center w-32">
                                              Asistencia
                                            </th>
                                          </tr>
                                        </thead>
                                        <tbody className="divide-y divide-outline-variant/10">
                                          {curso.alumnos.map((alumno, idx) => {
                                            const key = `${curso.id}-${asignatura}-${alumno.id}-${selectedDate}`
                                            const estadoActual = asistencia[key] || 'pendiente'

                                            return (
                                              <tr
                                                key={alumno.id}
                                                className={idx % 2 === 0 ? 'bg-surface' : 'bg-surface-container-lowest'}
                                              >
                                                <td className="px-10 py-3 font-medium text-on-background whitespace-nowrap">
                                                  {alumno.nombre}
                                                </td>
                                                <td className="px-10 py-3 text-center flex justify-center">
                                                  <EstadoBadge
                                                    estado={estadoActual}
                                                    onClick={() => toggleEstado(curso.id, asignatura, alumno.id)}
                                                  />
                                                </td>
                                              </tr>
                                            )
                                          })}
                                        </tbody>
                                      </table>

                                      {/* Leyenda */}
                                      <div className="px-10 py-3 bg-surface-container-low flex items-center gap-5 text-xs text-on-surface-variant border-t border-outline-variant/10">
                                        <span className="font-semibold uppercase tracking-wider">Leyenda:</span>
                                        <span className="flex items-center gap-1.5"><span className="w-4 h-4 rounded bg-[#dcfce7] border border-[#86efac] inline-block" />Presente</span>
                                        <span className="flex items-center gap-1.5"><span className="w-4 h-4 rounded bg-[#fee2e2] border border-[#fca5a5] inline-block" />Ausente</span>
                                        <span className="flex items-center gap-1.5"><span className="w-4 h-4 rounded bg-surface-container border border-outline-variant/40 inline-block" />Pendiente</span>
                                      </div>
                                    </div>
                                  </div>
                                </div>
                              </div>
                            )
                          })}
                        </div>
                      </div>
                    </div>
                  </div>
                )
              })}
            </div>
          )}
        </div>

        {/* Panel lateral - Resumen */}
        <aside className="lg:w-72 shrink-0 flex flex-col gap-4">
          <ResumenDia asistencia={asistencia} selectedDate={selectedDate} cursosVisibles={cursosFiltrados} asignaturasPorCurso={getAsignaturasCurso} />
        </aside>
      </div>
    </main>
  )
}
