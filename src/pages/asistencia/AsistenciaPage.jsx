import { useState } from 'react'

// --- Datos de ejemplo ---
const cursosData = [
  {
    id: 1,
    nombre: 'Primero Básico A',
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
    nombre: 'Segundo Básico B',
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
    nombre: 'Tercero Básico A',
    nivel: '3° Básico',
    docente: 'Prof. López',
    alumnos: [
      { id: 10, nombre: 'Morales, Benjamín' },
      { id: 11, nombre: 'Navarro, Antonia' },
      { id: 12, nombre: 'Ortiz, Emilio' },
    ],
  },
]

const DIAS = ['LUN', 'MAR', 'MIÉ', 'JUE', 'VIE']
const ESTADOS = ['pendiente', 'presente', 'ausente']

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

function ResumenDia({ asistencia }) {
  // Extrae todos los estados de todos los alumnos en todos los días
  const todos = Object.values(asistencia).flatMap(dias => Object.values(dias))
  const totalCasillas = todos.length
  const totalAlumnos = Object.keys(asistencia).length
  if (totalCasillas === 0) return null

  const presentes = todos.filter(v => v === 'presente').length
  const ausentes = todos.filter(v => v === 'ausente').length
  const pendientes = todos.filter(v => v === 'pendiente').length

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
          <p className="font-bold text-on-background text-sm">Balance Mensual</p>
          <p className="text-xs text-on-surface-variant">{totalAlumnos} alumnos en total</p>
        </div>
      </div>

      <div className="flex flex-col gap-3">
        {barras.map(({ label, valor, pctVal, color }) => (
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

function inicializarAsistencia(cursos) {
  const state = {}
  cursos.forEach(curso => {
    curso.alumnos.forEach(alumno => {
      state[`${curso.id}-${alumno.id}`] = DIAS.reduce((acc, dia) => {
        acc[dia] = 'pendiente'
        return acc
      }, {})
    })
  })
  return state
}

export default function AsistenciaPage() {
  const [asistencia, setAsistencia] = useState(() => inicializarAsistencia(cursosData))
  const [cursoAbierto, setCursoAbierto] = useState(cursosData[0].id)
  const [guardado, setGuardado] = useState(false)

  const hoy = new Date().toLocaleDateString('es-CL', {
    weekday: 'long', year: 'numeric', month: 'long', day: 'numeric',
  })

  const toggleEstado = (cursoId, alumnoId, dia) => {
    const key = `${cursoId}-${alumnoId}`
    setAsistencia(prev => ({
      ...prev,
      [key]: {
        ...prev[key],
        [dia]: estadoSiguiente(prev[key][dia]),
      },
    }))
    setGuardado(false)
  }

  const handleGuardar = () => {
    // Aquí iría la llamada a la API para persistir
    setGuardado(true)
    setTimeout(() => setGuardado(false), 3000)
  }

  return (
    <main className="h-screen overflow-y-auto bg-surface">
      {/* Header */}
      <header className="sticky top-0 z-10 bg-surface/90 backdrop-blur-sm border-b border-outline-variant/20 px-6 md:px-10 py-5 flex items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-on-background tracking-tight">Toma de Asistencia</h1>
          <p className="text-sm text-on-surface-variant mt-0.5 capitalize">{hoy}</p>
        </div>
        <button
          onClick={handleGuardar}
          className={`inline-flex items-center gap-2 px-5 py-2.5 rounded-xl font-semibold text-sm transition-all duration-300 active:scale-95 shadow-sm ${guardado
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
        {/* Lista de cursos + tabla */}
        <div className="flex-1 flex flex-col gap-4">
          {cursosData.map(curso => {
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

                {/* Tabla de asistencia */}
                {estaAbierto && (
                  <div className="border-t border-outline-variant/20 overflow-x-auto">
                    <table className="w-full text-sm">
                      <thead>
                        <tr className="bg-surface-container-low">
                          <th className="text-left px-6 py-3 font-semibold text-on-surface-variant uppercase tracking-wider text-xs">
                            Alumno
                          </th>
                          {DIAS.map(dia => (
                            <th key={dia} className="px-3 py-3 font-semibold text-on-surface-variant uppercase tracking-wider text-xs text-center">
                              {dia}
                            </th>
                          ))}
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-outline-variant/10">
                        {curso.alumnos.map((alumno, idx) => {
                          const key = `${curso.id}-${alumno.id}`
                          return (
                            <tr
                              key={alumno.id}
                              className={idx % 2 === 0 ? 'bg-surface-container-lowest' : 'bg-surface'}
                            >
                              <td className="px-6 py-3 font-medium text-on-background whitespace-nowrap">
                                {alumno.nombre}
                              </td>
                              {DIAS.map(dia => (
                                <td key={dia} className="px-3 py-3 text-center">
                                  <EstadoBadge
                                    estado={asistencia[key]?.[dia] ?? 'pendiente'}
                                    onClick={() => toggleEstado(curso.id, alumno.id, dia)}
                                  />
                                </td>
                              ))}
                            </tr>
                          )
                        })}
                      </tbody>
                    </table>

                    {/* Leyenda */}
                    <div className="px-6 py-3 bg-surface-container-low flex items-center gap-5 text-xs text-on-surface-variant border-t border-outline-variant/10">
                      <span className="font-semibold uppercase tracking-wider">Leyenda:</span>
                      <span className="flex items-center gap-1.5"><span className="w-4 h-4 rounded bg-[#dcfce7] border border-[#86efac] inline-block" />Presente</span>
                      <span className="flex items-center gap-1.5"><span className="w-4 h-4 rounded bg-[#fee2e2] border border-[#fca5a5] inline-block" />Ausente</span>
                      <span className="flex items-center gap-1.5"><span className="w-4 h-4 rounded bg-surface-container border border-outline-variant/40 inline-block" />Pendiente</span>

                    </div>
                  </div>
                )}
              </div>
            )
          })}
        </div>

        {/* Panel lateral - Resumen */}
        <aside className="lg:w-72 shrink-0 flex flex-col gap-4">
          <ResumenDia asistencia={asistencia} />
        </aside>
      </div>
    </main>
  )
}
