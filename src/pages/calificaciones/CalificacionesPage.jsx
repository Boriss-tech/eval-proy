import { useState, useEffect } from 'react'
import { PDFDocument } from 'pdf-lib'
import { useAuth } from '../../features/auth/auth-context'
import {
  getCursosCalificaciones,
  getAsignaturasCalificacionesCurso,
  getAlumnosCalificaciones,
  saveCalificacionesLote,
} from '../../features/calificaciones/calificaciones-api'

function normalizeAsignaturaName(value) {
  return String(value || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim()
}

function getPdfPrefixByAsignaturaName(nombre) {
  const normalized = normalizeAsignaturaName(nombre)

  if (['matematica', 'matematicas', 'mat'].includes(normalized)) return 'matematicas'
  if (['ingles', 'ing', 'english', 'len', 'lenguaje'].includes(normalized)) return 'lenguaje'
  if (['historia', 'his'].includes(normalized)) return 'historia'

  return null
}

export default function CalificacionesPage() {
  const { user, isAdmin } = useAuth()
  
  const [cursos, setCursos] = useState([])
  const [loadingCursos, setLoadingCursos] = useState(true)

  const [cursoAbierto, setCursoAbierto] = useState(null)
  const [asignaturasByCurso, setAsignaturasByCurso] = useState({})
  const [asignaturaAbiertaByCurso, setAsignaturaAbiertaByCurso] = useState({})
  
  const [alumnosByAsignatura, setAlumnosByAsignatura] = useState({})
  const [loadingAsignaturasByCurso, setLoadingAsignaturasByCurso] = useState({})
  const [loadingAlumnosByAsignatura, setLoadingAlumnosByAsignatura] = useState({})

  const [calificaciones, setCalificaciones] = useState({}) // key: id_asignatura-id_matricula_alumno
  const [dirtyCalificaciones, setDirtyCalificaciones] = useState({}) // Set of keys modified

  const [guardando, setGuardando] = useState(false)
  const [guardado, setGuardado] = useState(false)
  const [alumnosSeleccionados, setAlumnosSeleccionados] = useState([]) // array of id_matricula_alumno

  useEffect(() => {
    let ignore = false
    setLoadingCursos(true)

    getCursosCalificaciones({ idUsuario: user?.id, esAdmin: isAdmin })
      .then(data => {
        if (!ignore) setCursos(data)
      })
      .catch(e => console.error(e))
      .finally(() => {
        if (!ignore) setLoadingCursos(false)
      })

    return () => { ignore = true }
  }, [user?.id, isAdmin])

  const toggleCurso = async (cursoId) => {
    const isOpen = cursoAbierto === cursoId
    setCursoAbierto(isOpen ? null : cursoId)
    
    if (isOpen || asignaturasByCurso[cursoId]) return

    setLoadingAsignaturasByCurso(prev => ({ ...prev, [cursoId]: true }))
    try {
      const data = await getAsignaturasCalificacionesCurso({ cursoId, idUsuario: user?.id, esAdmin: isAdmin })
      setAsignaturasByCurso(prev => ({ ...prev, [cursoId]: data }))
    } catch (e) {
      console.error(e)
    } finally {
      setLoadingAsignaturasByCurso(prev => ({ ...prev, [cursoId]: false }))
    }
  }

  const toggleAsignatura = async (cursoId, asignaturaId) => {
    const currentId = asignaturaAbiertaByCurso[cursoId]
    const isOpen = currentId === asignaturaId

    setAsignaturaAbiertaByCurso(prev => ({
      ...prev,
      [cursoId]: isOpen ? null : asignaturaId
    }))

    if (isOpen) return

    setLoadingAlumnosByAsignatura(prev => ({ ...prev, [asignaturaId]: true }))
    try {
      const data = await getAlumnosCalificaciones({ cursoId, asignaturaId })
      setAlumnosByAsignatura(prev => ({ ...prev, [asignaturaId]: data }))

      // Initialize calificaciones state for these students if not exists
      setCalificaciones(prev => {
        const next = { ...prev }
        data.forEach(al => {
          const key = `${asignaturaId}-${al.id_matricula_alumno}`
          if (!next[key]) {
            next[key] = al.notas || ['', '', '', '', '']
          }
        })
        return next
      })

    } catch (e) {
      console.error(e)
    } finally {
      setLoadingAlumnosByAsignatura(prev => ({ ...prev, [asignaturaId]: false }))
    }
  }

  const handleGradeChange = (asignaturaId, matriculaId, gradeIndex, value) => {
    const key = `${asignaturaId}-${matriculaId}`
    setCalificaciones(prev => {
      const newGrades = [...(prev[key] || ['', '', '', '', ''])]
      newGrades[gradeIndex] = value
      return { ...prev, [key]: newGrades }
    })
    setDirtyCalificaciones(prev => ({ ...prev, [key]: true }))
    setGuardado(false)
  }

  const handleGuardar = async () => {
    const dirtyKeys = Object.keys(dirtyCalificaciones)
    if (dirtyKeys.length === 0) return

    setGuardando(true)
    
    // Group by asignaturaId
    const changesByAsignatura = {}
    dirtyKeys.forEach(key => {
      const [asignaturaId, matriculaId] = key.split('-')
      if (!changesByAsignatura[asignaturaId]) changesByAsignatura[asignaturaId] = []
      changesByAsignatura[asignaturaId].push({
        id_matricula_alumno: matriculaId,
        notas: calificaciones[key]
      })
    })

    try {
      for (const [asignaturaId, registros] of Object.entries(changesByAsignatura)) {
        await saveCalificacionesLote({ asignaturaId, registros })
      }
      setDirtyCalificaciones({})
      setGuardado(true)
      setTimeout(() => setGuardado(false), 3000)
    } catch (error) {
      console.error('Error saving grades', error)
      alert('Hubo un error al guardar. Revisa la consola.')
    } finally {
      setGuardando(false)
    }
  }

  const toggleAlumnoSelection = (matriculaId) => {
    setAlumnosSeleccionados(prev => 
      prev.includes(matriculaId) 
        ? prev.filter(id => id !== matriculaId)
        : [...prev, matriculaId]
    )
  }

  const handleExportar = async (curso) => {
    try {
      const url = '/templates/notas.pdf'
      const templateBytes = await fetch(url).then(res => res.arrayBuffer())

      const asignaturasDelCurso = asignaturasByCurso[curso.id] || []

      for (const matriculaId of alumnosSeleccionados) {
        // Find alumno name from the currently loaded lists
        let alumnoNombre = 'Alumno'
        for (const asigId in alumnosByAsignatura) {
          const found = alumnosByAsignatura[asigId].find(a => String(a.id_matricula_alumno) === String(matriculaId))
          if (found) {
            alumnoNombre = found.alumno_nombre
            break
          }
        }

        const pdfDoc = await PDFDocument.load(templateBytes)
        const form = pdfDoc.getForm()

        form.getTextField('nombre_alumno').setText(alumnoNombre)
        form.getTextField('nombre_profesor').setText(user?.nombre || 'Profesor')
        form.getTextField('curso').setText(curso.nombre)
        form.getTextField('ano').setText(curso.anio_academico?.toString() || '2026')

        asignaturasDelCurso.forEach(asignatura => {
          const key = `${asignatura.id_asignatura}-${matriculaId}`
          const grades = calificaciones[key] || ['', '', '', '', '']
          const prefix = getPdfPrefixByAsignaturaName(asignatura.asignatura_nombre)

          if (prefix) {
            for (let i = 0; i < 5; i++) {
              if (grades[i]) {
                form.getTextField(`${prefix}_n${i + 1}`).setText(grades[i].toString())
              }
            }
            const nf = calculateFinalGrade(grades)
            if (nf !== '-') {
              form.getTextField(`${prefix}_nf`).setText(nf)
            }
          }
        })

        form.flatten()

        const pdfBytes = await pdfDoc.save()
        const blob = new Blob([pdfBytes], { type: 'application/pdf' })
        const link = document.createElement('a')
        link.href = URL.createObjectURL(blob)
        link.download = `Boletin_${alumnoNombre.replace(/ /g, '_')}.pdf`
        document.body.appendChild(link)
        link.click()
        document.body.removeChild(link)
      }
    } catch (error) {
      console.error('Error exporting PDF:', error)
      alert('Hubo un error al exportar el PDF. Revisa la consola.')
    }
  }

  const calculateFinalGrade = (grades) => {
    const validGrades = grades
      .map(g => parseFloat(g))
      .filter(g => !isNaN(g))

    if (validGrades.length === 0) return '-'
    const sum = validGrades.reduce((a, b) => a + b, 0)
    return (sum / validGrades.length).toFixed(1)
  }

  const activeCourse = cursoAbierto ? cursos.find(c => c.id === cursoAbierto) : null
  const activeAsignaturaId = activeCourse ? asignaturaAbiertaByCurso[activeCourse.id] : null
  
  let promedioGeneral = '-'
  let notaMasAlta = '-'
  let rendimientoBajo = '-'

  if (activeAsignaturaId && alumnosByAsignatura[activeAsignaturaId]) {
    const allValidGrades = []
    let lowCount = 0

    alumnosByAsignatura[activeAsignaturaId].forEach(alumno => {
      const key = `${activeAsignaturaId}-${alumno.id_matricula_alumno}`
      const grades = calificaciones[key] || ['', '', '', '', '']
      const nf = calculateFinalGrade(grades)
      if (nf !== '-') {
        const num = parseFloat(nf)
        allValidGrades.push(num)
        if (num < 4.0) lowCount++
      }
    })

    if (allValidGrades.length > 0) {
      const sum = allValidGrades.reduce((a, b) => a + b, 0)
      promedioGeneral = (sum / allValidGrades.length).toFixed(1)
      notaMasAlta = Math.max(...allValidGrades).toFixed(1)
    }
    rendimientoBajo = lowCount > 0 ? `${lowCount} Est.` : '0 Est.'
  }

  // Calcular porcentaje de progreso del curso (aproximado usando alumnos cargados)
  let progresoPorcentaje = 0
  if (activeCourse && asignaturasByCurso[activeCourse.id]) {
    let totalNotas = 0
    let notasIngresadas = 0
    
    asignaturasByCurso[activeCourse.id].forEach(asig => {
      const alumnos = alumnosByAsignatura[asig.id_asignatura] || []
      alumnos.forEach(alumno => {
        const key = `${asig.id_asignatura}-${alumno.id_matricula_alumno}`
        const grades = calificaciones[key] || ['', '', '', '', '']
        totalNotas += 5
        grades.forEach(g => {
          if (g && g.toString().trim() !== '') notasIngresadas++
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
          disabled={guardando || Object.keys(dirtyCalificaciones).length === 0}
          className={`inline-flex items-center gap-2 px-6 py-2.5 rounded-xl font-bold text-sm transition-all duration-300 active:scale-95 shadow-lg ${guardado
            ? 'bg-[#22c55e] text-white shadow-[#22c55e]/20'
            : Object.keys(dirtyCalificaciones).length === 0 
              ? 'bg-surface-variant text-on-surface-variant cursor-not-allowed'
              : 'bg-primary text-on-primary hover:scale-[1.02] shadow-primary/20'
            }`}
        >
          <span className="material-symbols-outlined text-sm">
            {guardando ? 'hourglass_empty' : guardado ? 'check_circle' : 'save'}
          </span>
          {guardando ? 'Guardando...' : guardado ? 'Guardado' : 'Guardar Cambios'}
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
          ) : cursos.length === 0 ? (
            <div className="flex flex-col items-center justify-center p-16 text-center bg-surface-container-lowest rounded-2xl border-2 border-dashed border-outline-variant/30">
              <span className="material-symbols-outlined text-6xl text-outline-variant/50 mb-4">lock</span>
              <h3 className="text-xl font-bold text-on-background mb-2">Sin cursos asignados</h3>
              <p className="text-sm text-on-surface-variant max-w-md">No tienes ningún curso asignado en este momento. Por favor, contacta al administrador.</p>
            </div>
          ) : cursos.map(curso => {
            const estaAbierto = cursoAbierto === curso.id
            const asignaturas = asignaturasByCurso[curso.id] || []

            return (
              <div
                key={curso.id}
                className="bg-surface-container-lowest border border-outline-variant/25 rounded-2xl shadow-sm overflow-hidden"
              >
                {/* Cabecera del curso */}
                <button
                  onClick={() => toggleCurso(curso.id)}
                  className="w-full flex items-center justify-between px-6 py-4 hover:bg-surface-container-low transition-colors"
                >
                  <div className="flex items-center gap-4">
                    <div className="w-10 h-10 bg-primary/10 rounded-xl flex items-center justify-center">
                      <span className="material-symbols-outlined text-primary text-xl">school</span>
                    </div>
                    <div className="text-left">
                      <p className="font-bold text-on-background">{curso.nombre}</p>
                      <p className="text-xs text-on-surface-variant">{curso.nivel} · {curso.total_alumnos} alumnos matriculados</p>
                    </div>
                  </div>
                  {loadingAsignaturasByCurso[curso.id] ? (
                    <div className="animate-spin h-5 w-5 border-2 border-primary border-t-transparent rounded-full"></div>
                  ) : (
                    <span className={`material-symbols-outlined text-on-surface-variant transition-transform duration-300 ${estaAbierto ? 'rotate-180' : ''}`}>
                      expand_more
                    </span>
                  )}
                </button>

                {/* Asignaturas */}
                <div className={`grid transition-all duration-300 ease-in-out ${estaAbierto ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0'}`}>
                  <div className="overflow-hidden">
                    <div className="border-t border-outline-variant/20 bg-surface/50">
                      {asignaturas.length === 0 && !loadingAsignaturasByCurso[curso.id] && (
                        <div className="px-10 py-6 text-sm text-on-surface-variant">No hay asignaturas vinculadas.</div>
                      )}
                      {asignaturas.map(asignatura => {
                        const isAsignaturaOpen = asignaturaAbiertaByCurso[curso.id] === asignatura.id_asignatura
                        const alumnos = alumnosByAsignatura[asignatura.id_asignatura] || []
                        const isLoadingAlumnos = loadingAlumnosByAsignatura[asignatura.id_asignatura]

                        return (
                          <div key={asignatura.id_asignatura} className="border-b border-outline-variant/10 last:border-b-0">
                            {/* Cabecera de la asignatura */}
                            <button
                              onClick={() => toggleAsignatura(curso.id, asignatura.id_asignatura)}
                              className="w-full flex items-center justify-between px-10 py-3 hover:bg-surface-container-low transition-colors"
                            >
                              <div className="flex items-center gap-3 text-on-background">
                                <span className="material-symbols-outlined text-sm text-primary">book</span>
                                <span className="font-semibold text-sm">{asignatura.asignatura_nombre}</span>
                              </div>
                              {isLoadingAlumnos ? (
                                <div className="animate-spin h-4 w-4 border-2 border-primary border-t-transparent rounded-full"></div>
                              ) : (
                                <span className={`material-symbols-outlined text-on-surface-variant text-sm transition-transform duration-300 ${isAsignaturaOpen ? 'rotate-180' : ''}`}>
                                  expand_more
                                </span>
                              )}
                            </button>

                            {/* Tabla de notas para la asignatura */}
                            <div className={`grid transition-all duration-300 ease-in-out ${isAsignaturaOpen ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0'}`}>
                              <div className="overflow-hidden">
                                <div className="overflow-x-auto bg-surface-container-lowest border-t border-outline-variant/10 p-4 md:p-8">
                                  <div className="flex items-center justify-between mb-6 gap-4">
                                    <div>
                                      <h4 className="text-lg font-bold text-on-background">{curso.nombre}</h4>
                                      <p className="text-sm text-on-surface-variant">Asignatura: {asignatura.asignatura_nombre}</p>
                                    </div>
                                    <div className="flex gap-2">
                                      <button 
                                        disabled={alumnosSeleccionados.length === 0}
                                        onClick={() => handleExportar(curso)}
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
                                      {alumnos.length === 0 && !isLoadingAlumnos && (
                                        <tr>
                                          <td colSpan="7" className="text-center py-8 text-on-surface-variant">No hay alumnos matriculados en este curso.</td>
                                        </tr>
                                      )}
                                      {alumnos.map((alumno) => {
                                        const key = `${asignatura.id_asignatura}-${alumno.id_matricula_alumno}`
                                        const grades = calificaciones[key] || ['', '', '', '', '']
                                        const finalGrade = calculateFinalGrade(grades)

                                        const finalGradeNum = parseFloat(finalGrade)
                                        const isLowGrade = !isNaN(finalGradeNum) && finalGradeNum < 4.0
                                        const finalGradeClasses = isLowGrade
                                          ? "bg-tertiary text-on-tertiary shadow-inner"
                                          : "bg-primary text-on-primary shadow-inner"

                                        return (
                                          <tr key={alumno.id_matricula_alumno} className="group hover:bg-surface-container-low/50 transition-colors rounded-xl">
                                            <td className="px-4 py-3 bg-surface-container-low group-hover:bg-surface-container rounded-l-xl">
                                              <div className="flex items-center gap-3">
                                                <button 
                                                  onClick={() => toggleAlumnoSelection(alumno.id_matricula_alumno)}
                                                  className={`w-10 h-10 shrink-0 rounded-full flex items-center justify-center font-bold border-2 transition-all ${alumnosSeleccionados.includes(alumno.id_matricula_alumno) ? 'bg-[#22c55e]/20 text-[#22c55e] border-[#22c55e]' : 'bg-surface-variant text-on-surface-variant border-surface hover:border-primary/50'}`}
                                                >
                                                  {alumnosSeleccionados.includes(alumno.id_matricula_alumno) ? (
                                                    <span className="material-symbols-outlined">check</span>
                                                  ) : (
                                                    alumno.alumno_nombre.substring(0, 2).toUpperCase()
                                                  )}
                                                </button>
                                                <div>
                                                  <p className="text-sm font-bold text-on-background">{alumno.alumno_nombre}</p>
                                                  <p className="text-[10px] text-on-surface-variant uppercase font-medium">Matrícula: {alumno.id_matricula_alumno}</p>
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
                                                    onChange={(e) => handleGradeChange(asignatura.id_asignatura, alumno.id_matricula_alumno, idx, e.target.value)}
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
                  {promedioGeneral}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-on-surface-variant">Nota más Alta</span>
                <span className="text-sm font-bold text-primary">
                  {notaMasAlta}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-on-surface-variant">Rendimiento &lt; 4.0</span>
                <span className="text-sm font-bold text-tertiary">
                  {rendimientoBajo}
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
