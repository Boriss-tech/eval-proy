import { useState, useEffect } from 'react'
import { PDFDocument } from 'pdf-lib'
import { useAuth } from '../../features/auth/auth-context'

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:4000'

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

const ASIGNATURAS = ['Matemáticas', 'Inglés', 'Historia']

function inicializarCalificaciones(cursos) {
  const state = {}
  cursos.forEach(curso => {
    ASIGNATURAS.forEach(asignatura => {
      curso.alumnos.forEach(alumno => {
        // inicia 5 strings vacios para cursos
        state[`${curso.id}-${asignatura}-${alumno.id}`] = ['', '', '', '', '']
      })
    })
  })
  return state
}

export default function CalificacionesPage() {
  const { user, isAdmin } = useAuth()
  const [misAsignaciones, setMisAsignaciones] = useState([])
  const [loadingCursos, setLoadingCursos] = useState(true)

  const [calificaciones, setCalificaciones] = useState(() => inicializarCalificaciones(cursosData))
  const [cursoAbierto, setCursoAbierto] = useState(null)
  const [asignaturasAbiertas, setAsignaturasAbiertas] = useState({})
  const [guardado, setGuardado] = useState(false)
  const [alumnosSeleccionados, setAlumnosSeleccionados] = useState([])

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

  const toggleAlumnoSelection = (alumnoId) => {
    setAlumnosSeleccionados(prev => 
      prev.includes(alumnoId) 
        ? prev.filter(id => id !== alumnoId)
        : [...prev, alumnoId]
    )
  }

  const handleGuardar = () => {
    setGuardado(true)
    setTimeout(() => setGuardado(false), 3000)
  }

  const handleExportar = async () => {
    try {
      const url = '/templates/notas.pdf'
      const templateBytes = await fetch(url).then(res => res.arrayBuffer())

      for (const alumnoId of alumnosSeleccionados) {
        let alumno = null
        let curso = null
        for (const c of cursosData) {
          const a = c.alumnos.find(x => x.id === alumnoId)
          if (a) {
            alumno = a
            curso = c
            break
          }
        }
        if (!alumno) continue

        const pdfDoc = await PDFDocument.load(templateBytes)
        const form = pdfDoc.getForm()

        form.getTextField('nombre_alumno').setText(alumno.nombre)
        form.getTextField('nombre_profesor').setText(curso.docente)
        form.getTextField('curso').setText(curso.nombre)
        form.getTextField('ano').setText('2026')

        const mapAsignatura = {
          'Matemáticas': 'matematicas',
          'Inglés': 'lenguaje', // The template uses lenguaje for English for some reason, keeping as is
          'Historia': 'historia'
        }

        getAsignaturasCurso(curso.nombre).forEach(asignatura => {
          const key = `${curso.id}-${asignatura}-${alumno.id}`
          const grades = calificaciones[key] || ['', '', '', '', '']
          const prefix = mapAsignatura[asignatura]

          for (let i = 0; i < 5; i++) {
            if (grades[i]) {
              form.getTextField(`${prefix}_n${i + 1}`).setText(grades[i])
            }
          }
          const nf = calculateFinalGrade(grades)
          if (nf !== '-') {
            form.getTextField(`${prefix}_nf`).setText(nf)
          }
        })

        form.flatten() // Hace que el PDF ya no sea editable

        const pdfBytes = await pdfDoc.save()
        const blob = new Blob([pdfBytes], { type: 'application/pdf' })
        const link = document.createElement('a')
        link.href = URL.createObjectURL(blob)
        link.download = `Boletin_${alumno.nombre.replace(/, /g, '_')}.pdf`
        document.body.appendChild(link)
        link.click()
        document.body.removeChild(link)
      }
    } catch (error) {
      console.error('Error exporting PDF:', error)
      alert('Hubo un error al exportar el PDF. Revisa la consola.')
    }
  }

  const handleGradeChange = (cursoId, asignatura, alumnoId, gradeIndex, value) => {
    const key = `${cursoId}-${asignatura}-${alumnoId}`
    setCalificaciones(prev => {
      const newGrades = [...prev[key]]
      newGrades[gradeIndex] = value
      return { ...prev, [key]: newGrades }
    })
    setGuardado(false)
  }

  const toggleAsignatura = (cursoId, asignatura) => {
    setAsignaturasAbiertas(prev => ({
      ...prev,
      [cursoId]: prev[cursoId] === asignatura ? null : asignatura
    }))
  }

  const calculateFinalGrade = (grades) => {
    const validGrades = grades
      .map(g => parseFloat(g))
      .filter(g => !isNaN(g))

    if (validGrades.length === 0) return '-'
    const sum = validGrades.reduce((a, b) => a + b, 0)
    return (sum / validGrades.length).toFixed(1)
  }

  // calcular
  const activeCourse = cursoAbierto ? cursosData.find(c => c.id === cursoAbierto) : null
  const activeAsignatura = activeCourse ? asignaturasAbiertas[activeCourse.id] : null

  // Calcular porcentaje de progreso del curso
  let progresoPorcentaje = 0
  if (activeCourse) {
    let totalNotas = 0
    let notasIngresadas = 0
    getAsignaturasCurso(activeCourse.nombre).forEach(asignatura => {
      activeCourse.alumnos.forEach(alumno => {
        const key = `${activeCourse.id}-${asignatura}-${alumno.id}`
        const grades = calificaciones[key] || ['', '', '', '', '']
        totalNotas += 5
        grades.forEach(g => {
          if (g !== '') notasIngresadas++
        })
      })
    })
    progresoPorcentaje = totalNotas > 0 ? Math.round((notasIngresadas / totalNotas) * 100) : 0
  }

  return (
    <main className="h-screen overflow-y-auto bg-surface flex-1">
      {/* Header */}
      <header className="sticky top-0 z-40 bg-surface/90 backdrop-blur-sm border-b border-outline-variant/20 px-6 md:px-12 py-5 flex items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-on-background tracking-tight">Libro de Calificaciones</h1>
          <p className="text-sm text-on-surface-variant font-medium">Ingreso y gestión de notas por asignatura</p>
        </div>
        <button
          onClick={handleGuardar}
          className={`inline-flex items-center gap-2 px-6 py-2.5 rounded-xl font-bold text-sm transition-all duration-300 active:scale-95 shadow-lg ${guardado
            ? 'bg-[#22c55e] text-white shadow-[#22c55e]/20'
            : 'bg-primary text-on-primary hover:scale-[1.02] shadow-primary/20'
            }`}
        >
          <span className="material-symbols-outlined text-sm">
            {guardado ? 'check_circle' : 'save'}
          </span>
          {guardado ? 'Guardado' : 'Guardar Cambios'}
        </button>
      </header>

      <div className="px-6 md:px-12 py-8 max-w-7xl mx-auto flex flex-col xl:flex-row gap-6">

        {/* curso y materia */}
        <div className="flex-1 flex flex-col gap-4">
          <div className="flex items-center justify-between px-2 mb-2">
            <h3 className="text-lg font-bold text-on-background flex items-center gap-2">
              <span className="material-symbols-outlined text-primary">list_alt</span>
              Cursos y Asignaturas
            </h3>
            <span className="text-xs font-bold text-primary bg-primary-container/20 px-3 py-1 rounded-full uppercase tracking-tighter">Periodo 2026</span>
          </div>

          {loadingCursos ? (
            <div className="flex justify-center py-20 bg-surface-container-lowest rounded-2xl border border-outline-variant/25">
              <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary"></div>
            </div>
          ) : cursosFiltrados.length === 0 ? (
            <div className="flex flex-col items-center justify-center p-16 text-center bg-surface-container-lowest rounded-2xl border-2 border-dashed border-outline-variant/30">
              <span className="material-symbols-outlined text-6xl text-outline-variant/50 mb-4">lock</span>
              <h3 className="text-xl font-bold text-on-background mb-2">Sin cursos asignados</h3>
              <p className="text-sm text-on-surface-variant max-w-md">No tienes ningún curso o asignatura asignada en este momento. Por favor, contacta al administrador.</p>
            </div>
          ) : cursosFiltrados.map(curso => {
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

                            {/* Tabla de notas para la asignatura */}
                            <div className={`grid transition-all duration-300 ease-in-out ${isAsignaturaOpen ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0'}`}>
                              <div className="overflow-hidden">
                                <div className="overflow-x-auto bg-surface-container-lowest border-t border-outline-variant/10 p-4 md:p-8">
                                  <div className="flex items-center justify-between mb-6 gap-4">
                                    <div>
                                      <h4 className="text-lg font-bold text-on-background">{curso.nombre}</h4>
                                      <p className="text-sm text-on-surface-variant">Asignatura: {asignatura}</p>
                                    </div>
                                    <div className="flex gap-2">
                                      <button 
                                        disabled={alumnosSeleccionados.length === 0}
                                        onClick={handleExportar}
                                        className={`flex items-center gap-2 text-xs font-bold px-4 py-2 rounded-lg transition-colors ${alumnosSeleccionados.length === 0 ? 'bg-surface-variant/30 text-on-surface-variant/50 cursor-not-allowed' : 'text-primary bg-primary-container/20 hover:bg-primary-container/30'}`}
                                      >
                                        <span className="material-symbols-outlined text-sm">download</span>
                                        Exportar
                                      </button>
                                    </div>
                                  </div>

                                  <table className="w-full border-separate border-spacing-y-2 min-w-[700px]">
                                    <thead>
                                      <tr className="text-left text-on-surface-variant">
                                        <th className="px-4 py-2 font-bold text-xs uppercase tracking-wider">Alumno</th>
                                        {[1, 2, 3, 4, 5].map(n => (
                                          <th key={n} className="px-2 py-2 font-bold text-xs uppercase tracking-wider text-center">Nota {n}</th>
                                        ))}
                                        <th className="px-4 py-2 font-bold text-xs uppercase tracking-wider text-center">Nota Final</th>
                                      </tr>
                                    </thead>
                                    <tbody>
                                      {curso.alumnos.map((alumno) => {
                                        const key = `${curso.id}-${asignatura}-${alumno.id}`
                                        const grades = calificaciones[key] || ['', '', '', '', '']
                                        const finalGrade = calculateFinalGrade(grades)

                                        const finalGradeNum = parseFloat(finalGrade)
                                        const isLowGrade = !isNaN(finalGradeNum) && finalGradeNum < 4.0
                                        const finalGradeClasses = isLowGrade
                                          ? "bg-tertiary text-on-tertiary shadow-inner"
                                          : "bg-primary text-on-primary shadow-inner"

                                        return (
                                          <tr key={alumno.id} className="group hover:bg-surface-container-low/50 transition-colors rounded-xl">
                                            <td className="px-4 py-3 bg-surface-container-low group-hover:bg-surface-container rounded-l-xl">
                                              <div className="flex items-center gap-3">
                                                <button 
                                                  onClick={() => toggleAlumnoSelection(alumno.id)}
                                                  className={`w-10 h-10 shrink-0 rounded-full flex items-center justify-center font-bold border-2 transition-all ${alumnosSeleccionados.includes(alumno.id) ? 'bg-[#22c55e]/20 text-[#22c55e] border-[#22c55e]' : 'bg-surface-variant text-on-surface-variant border-surface hover:border-primary/50'}`}
                                                >
                                                  {alumnosSeleccionados.includes(alumno.id) ? (
                                                    <span className="material-symbols-outlined">check</span>
                                                  ) : (
                                                    alumno.nombre.substring(0, 2).toUpperCase()
                                                  )}
                                                </button>
                                                <div>
                                                  <p className="text-sm font-bold text-on-background">{alumno.nombre}</p>
                                                  <p className="text-[10px] text-on-surface-variant uppercase font-medium">ID: 100{alumno.id}</p>
                                                </div>
                                              </div>
                                            </td>

                                            {[0, 1, 2, 3, 4].map((idx) => {
                                              const val = grades[idx]
                                              const numVal = parseFloat(val)
                                              const isInputLow = !isNaN(numVal) && numVal < 4.0
                                              const textColor = isInputLow ? 'text-tertiary' : 'text-primary'

                                              return (
                                                <td key={idx} className="px-2 py-3 text-center bg-surface-container-low group-hover:bg-surface-container">
                                                  <input
                                                    className={`w-14 h-10 text-center font-bold ${textColor} bg-surface-container-lowest rounded-lg border-2 border-transparent focus:border-primary focus:ring-0 outline-none transition-all`}
                                                    step="0.1"
                                                    type="number"
                                                    placeholder="-"
                                                    min="1"
                                                    max="7"
                                                    value={val}
                                                    onChange={(e) => handleGradeChange(curso.id, asignatura, alumno.id, idx, e.target.value)}
                                                  />
                                                </td>
                                              )
                                            })}

                                            <td className="px-4 py-3 text-center bg-surface-container-low group-hover:bg-surface-container rounded-r-xl">
                                              <span className={`inline-flex items-center justify-center w-12 h-12 font-black rounded-xl ${finalGrade !== '-' ? finalGradeClasses : 'bg-surface-variant text-on-surface-variant'}`}>
                                                {finalGrade}
                                              </span>
                                            </td>
                                          </tr>
                                        )
                                      })}
                                    </tbody>
                                  </table>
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

        {/* Right Sidebar / Contextual Cards */}
        <aside className="w-full xl:w-80 shrink-0 space-y-6">
          {/* Progress Card */}
          <div className="bg-primary p-6 rounded-3xl text-on-primary relative overflow-hidden shadow-xl shadow-primary/30">
            <div className="relative z-10">
              <h5 className="text-sm font-bold uppercase tracking-widest opacity-80 mb-4">Progreso del Curso</h5>
              <div className="flex items-end gap-2 mb-2">
                <span className="text-4xl font-black">
                  {activeCourse ? `${progresoPorcentaje}%` : '0%'}
                </span>
                <span className="text-xs font-bold pb-2 opacity-80">Ingresado</span>
              </div>
              <div className="w-full bg-on-primary/20 h-2 rounded-full mb-6 overflow-hidden">
                <div 
                  className="bg-on-primary h-full rounded-full transition-all duration-500 ease-out"
                  style={{ width: activeCourse ? `${progresoPorcentaje}%` : '0%' }}
                ></div>
              </div>
              <p className="text-xs font-medium opacity-90 leading-relaxed">Mostrando progreso global para {activeCourse ? activeCourse.nombre : 'el curso seleccionado'}</p>
            </div>
            <span className="material-symbols-outlined absolute -bottom-6 -right-6 text-9xl opacity-10 rotate-12" style={{ fontVariationSettings: "'FILL' 1" }}>analytics</span>
          </div>

          {/* Statistics Bento Card */}
          <div className="bg-surface-container-lowest p-6 rounded-3xl shadow-sm space-y-6">
            <h5 className="text-sm font-bold text-on-background flex items-center gap-2">
              <span className="material-symbols-outlined text-primary">insights</span>
              Estadísticas Rápidas
            </h5>
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-on-surface-variant">Promedio General</span>
                <span className="text-sm font-bold text-primary">
                  {activeAsignatura ? '5.9' : '-'}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-on-surface-variant">Nota más Alta</span>
                <span className="text-sm font-bold text-primary">
                  {activeAsignatura ? '7.0' : '-'}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-on-surface-variant">Rendimiento &lt; 4.0</span>
                <span className="text-sm font-bold text-tertiary">
                  {activeAsignatura ? '1 Est.' : '-'}
                </span>
              </div>
            </div>
          </div>

          {/* Guidelines Card */}
          <div className="bg-surface-container-low p-6 rounded-3xl space-y-4">
            <h5 className="text-sm font-bold text-on-background flex items-center gap-2">
              <span className="material-symbols-outlined text-primary">info</span>
              Recordatorios
            </h5>
            <ul className="space-y-3">
              <li className="flex gap-3">
                <span className="w-1.5 h-1.5 rounded-full bg-primary mt-1.5 shrink-0"></span>
                <p className="text-xs text-on-surface-variant leading-relaxed">El cierre de actas es el próximo <span className="font-bold">viernes 15 de Noviembre</span>.</p>
              </li>
              <li className="flex gap-3">
                <span className="w-1.5 h-1.5 rounded-full bg-primary mt-1.5 shrink-0"></span>
                <p className="text-xs text-on-surface-variant leading-relaxed">Recuerde validar las notas parciales antes de generar la nota final.</p>
              </li>
            </ul>
          </div>
        </aside>

      </div>
    </main>
  )
}
