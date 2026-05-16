import { useEffect, useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import AsignaturaDraggable from '../../components/academico/AsignaturaDraggable'
import BloquePopover from '../../components/academico/BloquePopover'
import { deleteCursoAsignatura, getCursoAsignaturas, getCursos, addCursoAsignatura } from '../../features/cursos/cursos-api'
import { getAsignaturaOptions } from '../../features/asignaturas/asignaturas-api'

const HORAS = ['08:00', '08:45', '09:30', '10:15', '11:00', '11:45', '12:30', '13:15', '14:00', '14:45', '15:30']
const DIAS = ['LUNES', 'MARTES', 'MIERCOLES', 'JUEVES', 'VIERNES']
const BLOCK_COLORS = [
  { bg: 'bg-sky-100', border: 'border-sky-300', text: 'text-sky-700' },
  { bg: 'bg-emerald-100', border: 'border-emerald-300', text: 'text-emerald-700' },
  { bg: 'bg-amber-100', border: 'border-amber-300', text: 'text-amber-700' },
  { bg: 'bg-rose-100', border: 'border-rose-300', text: 'text-rose-700' },
  { bg: 'bg-violet-100', border: 'border-violet-300', text: 'text-violet-700' },
  { bg: 'bg-cyan-100', border: 'border-cyan-300', text: 'text-cyan-700' },
]

function normalizeHora(hora) {
  if (!hora) return null
  return String(hora).slice(0, 5)
}

function getColorForAsignatura(asignaturaId) {
  const index = Number(asignaturaId || 0) % BLOCK_COLORS.length
  return BLOCK_COLORS[index]
}

function horaToIndex(hora) {
  const normalized = normalizeHora(hora)
  if (!normalized) return -1
  return HORAS.indexOf(normalized)
}

function calcularBloques(horaInicio, bloques) {
  if (!horaInicio || !bloques) return { inicio: -1, fin: -1 }
  const idx = horaToIndex(horaInicio)
  return { inicio: idx, fin: idx + bloques }
}

function BadgeEstado({ count }) {
  if (count === 0) {
    return (
      <span className="inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-red-100 text-red-700 text-xs font-medium">
        <span className="w-2 h-2 rounded-full bg-red-500"></span>
        Sin configurar
      </span>
    )
  }
  return (
    <span className="inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-green-100 text-green-700 text-xs font-medium">
      <span className="w-2 h-2 rounded-full bg-green-500"></span>
      {count} horario{count !== 1 ? 's' : ''}
    </span>
  )
}

function Calendario({ horarios, onEliminar, onDrop, dragOverCell, onDropWrapper }) {
  // Filtrar solo horarios completos (con hora_inicio)
  const horariosCompletos = horarios.filter(h => h.hora_inicio)
  
  // Crear mapa de celdas ocupadas
  const celdasOcupadas = {}
  const celdasInicio = {} // Para mostrar el nombre solo en la primera celda
  const celdasPosicion = {}
  
  horariosCompletos.forEach((h) => {
    const { inicio, fin } = calcularBloques(h.hora_inicio, h.bloques)
    if (inicio >= 0 && fin > inicio) {
      for (let i = inicio; i < fin; i++) {
        const key = `${h.dia_semana}-${i}`
        celdasOcupadas[key] = h
        celdasPosicion[key] = { index: i - inicio, total: h.bloques }
      }
      celdasInicio[`${h.dia_semana}-${inicio}`] = h
    }
  })

  const handleDragOver = (e, dia, horaIndex) => {
    e.preventDefault()
    const key = `${dia}-${horaIndex}`
    if (!celdasOcupadas[key]) {
      e.dataTransfer.dropEffect = 'copy'
      onDrop(dia, HORAS[horaIndex])
    } else {
      e.dataTransfer.dropEffect = 'none'
    }
  }

  const handleDropEvent = (e, dia, horaIndex) => {
    e.preventDefault()
    const key = `${dia}-${horaIndex}`
    if (celdasOcupadas[key]) return
    
    if (onDropWrapper) {
      onDropWrapper(dia, HORAS[horaIndex])(e)
    }
  }

  return (
    <div className="overflow-x-auto">
      <table className="w-full text-xs border-collapse">
        <thead>
          <tr>
            <th className="p-2 text-left font-semibold bg-surface-container-low sticky left-0 z-20 min-w-[60px]">Hora</th>
            {DIAS.map((dia) => (
              <th key={dia} className="p-2 text-center font-semibold bg-surface-container-low min-w-[90px]">
                {dia.charAt(0) + dia.slice(1).toLowerCase()}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {HORAS.map((hora, rowIdx) => (
            <tr key={hora} className="border-t border-outline-variant/20">
              <td className="p-2 font-medium bg-surface-container-low sticky left-0 z-10 text-on-surface-variant text-center">
                {hora}
              </td>
              {DIAS.map((dia) => {
                const key = `${dia}-${rowIdx}`
                const horario = celdasOcupadas[key]
                const esInicio = celdasInicio[key] === horario
                const isDragOver = dragOverCell === `${dia}-${hora}`
                const isOcupada = !!horario
                const posicion = celdasPosicion[key]
                const esFin = posicion ? posicion.index === posicion.total - 1 : false
                const esContinuacion = posicion ? posicion.index > 0 : false
                
                return (
                  <td
                    key={key}
                    onDragOver={(e) => handleDragOver(e, dia, rowIdx)}
                    onDrop={(e) => handleDropEvent(e, dia, rowIdx)}
                    className={`p-0.5 border border-outline-variant/10 text-center relative transition-colors ${
                      isDragOver && !isOcupada ? 'bg-primary/20 border-primary' : ''
                    } ${isOcupada ? 'cursor-not-allowed' : 'cursor-copy'}`}
                  >
                    {esInicio && horario ? (
                      <div className="relative group flex items-center justify-center h-full min-h-[48px] px-1">
                        {(() => {
                          const color = getColorForAsignatura(horario.id_asignatura)
                          const docenteLabel = horario.docentes_asignados || 'Sin asignar'
                          return (
                            <div
                              className={`w-full ${color.bg} ${color.text} px-2 py-1 text-xs border ${color.border} ${
                                esFin ? 'rounded-md' : 'rounded-t-md'
                              }`}
                            >
                              <p className="font-semibold truncate">{horario.asignatura_codigo}{horario.bloques > 1 ? ` x${horario.bloques}` : ''}</p>
                              <p className="text-[10px] opacity-80 truncate">{docenteLabel}</p>
                            </div>
                          )
                        })()}
                        <button
                          onClick={(e) => {
                            e.stopPropagation()
                            onEliminar(horario.id)
                          }}
                          className="absolute -top-2 -right-2 w-6 h-6 bg-red-500 text-white rounded-full text-[10px] flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity hover:bg-red-600 z-10 shadow"
                          title="Eliminar"
                        >
                          <span className="material-symbols-outlined text-[14px] leading-none">delete</span>
                        </button>
                        <div className="hidden group-hover:block absolute z-30 bg-surface-container-high border rounded px-2 py-1 text-xs whitespace-nowrap left-1/2 -translate-x-1/2 mt-14 shadow-lg">
                          {horario.asignatura_nombre} ({horario.bloques} bloque{horario.bloques > 1 ? 's' : ''}) - {horario.docentes_asignados || 'Sin asignar'}
                        </div>
                      </div>
                    ) : horario ? (
                      <div className="h-full min-h-[48px] px-1 flex items-center">
                        {(() => {
                          const color = getColorForAsignatura(horario.id_asignatura)
                          return (
                            <div
                              className={`w-full h-[32px] ${color.bg} border-x ${color.border} ${
                                esContinuacion && esFin ? `border-b ${color.border} rounded-b-md` : ''
                              }`}
                              title={`${horario.asignatura_codigo} (continuacion)`}
                            >
                              <span className="sr-only">Continuacion de bloque</span>
                            </div>
                          )
                        })()}
                      </div>
                    ) : null}
                  </td>
                )
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

export default function MallaCursoPage() {
  const { cursoId } = useParams()
  const navigate = useNavigate()
  const [cursos, setCursos] = useState([])
  const [horarios, setHorarios] = useState([])
  const [asignaturasDisponibles, setAsignaturasDisponibles] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [dragOverCell, setDragOverCell] = useState(null)
  const [bloquePopover, setBloquePopover] = useState({ isOpen: false, position: { x: 0, y: 0 }, dia: '', hora: '' })

  // Cargar cursos
  useEffect(() => {
    getCursos({ page: 1, limit: 100 })
      .then((res) => setCursos(res.data))
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false))
  }, [])

  // Cargar asignaturas disponibles
  useEffect(() => {
    getAsignaturaOptions().then(setAsignaturasDisponibles).catch(() => {})
  }, [])

  // Cargar horarios del curso seleccionado
  useEffect(() => {
    let mounted = true

    async function loadHorarios() {
      if (!cursoId) {
        if (mounted) setHorarios([])
        return
      }
      try {
        const data = await getCursoAsignaturas(cursoId)
        if (mounted) setHorarios(data)
      } catch (e) {
        if (mounted) setError(e.message)
      }
    }

    loadHorarios()

    return () => {
      mounted = false
    }
  }, [cursoId])

  const cursoSeleccionado = cursos.find((c) => String(c.id) === String(cursoId))

  async function handleEliminar(horarioId) {
    if (!cursoId) return
    try {
      await deleteCursoAsignatura(cursoId, horarioId)
      const updated = await getCursoAsignaturas(cursoId)
      setHorarios(updated)
    } catch (e) {
      setError(e.message)
    }
  }

  function handleDragOver(dia, hora) {
    setDragOverCell(`${dia}-${hora}`)
  }

  function handleDrop(dia, hora, event) {
    setDragOverCell(null)
    
    // Obtener datos del drag
    const asignaturaId = event.dataTransfer.getData('asignaturaId')
    const asignaturaCodigo = event.dataTransfer.getData('asignaturaCodigo')
    
    if (!asignaturaId) return

    // Calcular posición del popover
    const rect = event.target.getBoundingClientRect()
    
    setBloquePopover({
      isOpen: true,
      position: {
        x: rect.left + rect.width / 2,
        y: rect.bottom + 8
      },
      dia,
      hora,
      asignaturaId: parseInt(asignaturaId),
      asignaturaCodigo
    })
  }

  async function handleSelectBloques(bloques) {
    const { dia, hora, asignaturaId } = bloquePopover
    
    try {
      await addCursoAsignatura(cursoId, {
        asignaturaId,
        diaSemana: dia,
        horaInicio: hora,
        bloques
      })
      
      // Recargar horarios
      const updated = await getCursoAsignaturas(cursoId)
      setHorarios(updated)
      setError('')
    } catch (e) {
      setError(e.message)
    }
  }

  // Wrapper para el drop que recibe el evento
  function handleDropWrapper(dia, hora) {
    return (event) => handleDrop(dia, hora, event)
  }

  // Vista 1: Lista de cursos
  if (!cursoId) {
    return (
      <main className="h-screen overflow-y-auto p-6 md:p-12 lg:p-16 bg-surface">
        <header className="mb-8">
          <h1 className="text-4xl font-extrabold">Gestion Academica - Malla del Curso</h1>
          <p className="text-on-surface-variant mt-2">Selecciona un curso para configurar su malla de horarios.</p>
        </header>

        {error && <p className="text-error font-semibold mb-4">{error}</p>}

        {loading ? (
          <p>Cargando cursos...</p>
        ) : (
          <section className="bg-surface-container-lowest border rounded-2xl overflow-hidden">
            <table className="min-w-full text-sm">
              <thead className="bg-surface-container-low">
                <tr>
                  <th className="px-4 py-3 text-left font-semibold">Curso</th>
                  <th className="px-4 py-3 text-left font-semibold">Nivel</th>
                  <th className="px-4 py-3 text-left font-semibold">Paralelo</th>
                  <th className="px-4 py-3 text-left font-semibold">Estado</th>
                  <th className="px-4 py-3 text-left font-semibold">Accion</th>
                </tr>
              </thead>
              <tbody>
                {cursos.map((curso) => (
                  <tr key={curso.id} className="border-t border-outline-variant/20">
                    <td className="px-4 py-3 font-medium">{curso.nombre}</td>
                    <td className="px-4 py-3">{curso.nivel}</td>
                    <td className="px-4 py-3">{curso.paralelo}</td>
                    <td className="px-4 py-3">
                      <BadgeEstado count={curso.asignaturas_configuradas} />
                    </td>
                    <td className="px-4 py-3">
                      <button
                        onClick={() => navigate(`/academico/malla/${curso.id}`)}
                        className="px-3 py-1.5 rounded-lg border border-outline-variant/40 text-sm hover:bg-surface-container-low transition-colors"
                      >
                        {curso.asignaturas_configuradas > 0 ? 'Ver/Editar' : 'Configurar'}
                      </button>
                    </td>
                  </tr>
                ))}
                {cursos.length === 0 && (
                  <tr>
                    <td colSpan={5} className="px-4 py-8 text-center text-on-surface-variant">
                      No hay cursos registrados.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </section>
        )}
      </main>
    )
  }

  // Vista 2: Detalle del curso con calendario drag & drop
  return (
    <main className="h-screen overflow-y-auto p-6 md:p-12 lg:p-16 bg-surface">
      <header className="mb-6 flex items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <button
            onClick={() => navigate('/academico/malla')}
            className="p-2 rounded-lg hover:bg-surface-container-low transition-colors"
          >
            <span className="material-symbols-outlined">arrow_back</span>
          </button>
          <div>
            <h1 className="text-2xl font-extrabold">{cursoSeleccionado?.nombre || 'Curso'}</h1>
            <p className="text-on-surface-variant text-sm">
              {cursoSeleccionado?.nivel} {cursoSeleccionado?.paralelo} · {horarios.filter(h => h.hora_inicio).length} horarios configurados
            </p>
          </div>
        </div>
      </header>

      {error && <p className="text-error font-semibold mb-4">{error}</p>}

      <section className="bg-surface-container-lowest border rounded-2xl overflow-hidden mb-6">
        <Calendario 
          horarios={horarios} 
          onEliminar={handleEliminar}
          onDrop={handleDragOver}
          dragOverCell={dragOverCell}
          onDropWrapper={handleDropWrapper}
        />
      </section>

      <div className="bg-surface-container-low rounded-xl p-4">
        <p className="text-sm font-medium text-on-surface-variant mb-3">
          Arrastra una asignatura al calendario para crear un horario:
        </p>
        <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-2">
          {asignaturasDisponibles.map((asignatura) => (
            <AsignaturaDraggable
              key={asignatura.id}
              asignatura={{
                id: asignatura.id,
                codigo: asignatura.label.split(' - ')[0] || '',
                nombre: asignatura.label.split(' - ')[1] || asignatura.label
              }}
            />
          ))}
        </div>
      </div>

      <BloquePopover
        isOpen={bloquePopover.isOpen}
        position={bloquePopover.position}
        onSelectBloques={handleSelectBloques}
        onClose={() => setBloquePopover({ ...bloquePopover, isOpen: false })}
      />
    </main>
  )
}
