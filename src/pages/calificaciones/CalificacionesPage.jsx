import { useState } from 'react'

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

function inicializarCalificaciones(cursos) {
  const state = {}
  cursos.forEach(curso => {
    curso.alumnos.forEach(alumno => {
      // Initialize 5 empty strings for grades
      state[`${curso.id}-${alumno.id}`] = ['', '', '', '', '']
    })
  })
  return state
}

export default function CalificacionesPage() {
  const [calificaciones, setCalificaciones] = useState(() => inicializarCalificaciones(cursosData))
  const [cursoAbierto, setCursoAbierto] = useState(cursosData[0].id)
  const [guardado, setGuardado] = useState(false)

  const handleGuardar = () => {
    setGuardado(true)
    setTimeout(() => setGuardado(false), 3000)
  }

  const handleGradeChange = (cursoId, alumnoId, gradeIndex, value) => {
    const key = `${cursoId}-${alumnoId}`
    setCalificaciones(prev => {
      const newGrades = [...prev[key]]
      newGrades[gradeIndex] = value
      return { ...prev, [key]: newGrades }
    })
    setGuardado(false)
  }

  const calculateFinalGrade = (grades) => {
    const validGrades = grades
      .map(g => parseFloat(g))
      .filter(g => !isNaN(g))
    
    if (validGrades.length === 0) return '-'
    const sum = validGrades.reduce((a, b) => a + b, 0)
    return (sum / validGrades.length).toFixed(1)
  }

  // Find active course details
  const activeCourse = cursosData.find(c => c.id === cursoAbierto) || cursosData[0]

  return (
    <main className="h-screen overflow-y-auto bg-surface flex-1">
      {/* Header */}
      <header className="sticky top-0 z-40 bg-surface/90 backdrop-blur-sm border-b border-outline-variant/20 px-6 md:px-12 py-5 flex items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-on-background tracking-tight">Libro de Clases - Registro de Calificaciones</h1>
          <p className="text-sm text-on-surface-variant font-medium">Ingreso y gestión de notas por periodo académico</p>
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

      <div className="px-6 md:px-12 py-8 space-y-8 max-w-7xl mx-auto">
        {/* Course Selection */}
        <section className="space-y-4">
          <div className="flex items-center justify-between px-2">
            <h3 className="text-lg font-bold text-on-background flex items-center gap-2">
              <span className="material-symbols-outlined text-primary">list_alt</span>
              Selección de Curso
            </h3>
            <span className="text-xs font-bold text-primary bg-primary-container/20 px-3 py-1 rounded-full uppercase tracking-tighter">Periodo 2024</span>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {cursosData.map((curso) => {
              const isActive = curso.id === cursoAbierto;
              return (
                <div 
                  key={curso.id}
                  onClick={() => setCursoAbierto(curso.id)}
                  className={`p-4 rounded-xl flex items-center justify-between cursor-pointer group transition-all hover:shadow-sm ${isActive ? 'bg-surface-container-lowest border-l-4 border-primary shadow-sm' : 'bg-surface-container-low hover:bg-surface-container-lowest'}`}
                >
                  <div className={`flex items-center gap-3 ${!isActive && 'opacity-70'}`}>
                    <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${isActive ? 'bg-primary-container/30 text-primary' : 'bg-surface-variant text-on-surface-variant'}`}>
                      <span className="material-symbols-outlined">school</span>
                    </div>
                    <div>
                      <p className="text-sm font-bold text-on-background">{curso.nombre}</p>
                      <p className="text-[10px] text-on-surface-variant font-medium">{curso.alumnos.length} Estudiantes</p>
                    </div>
                  </div>
                  <span className={`material-symbols-outlined transition-transform ${isActive ? 'text-primary group-hover:translate-x-1' : 'text-outline-variant group-hover:translate-x-1'}`}>
                    chevron_right
                  </span>
                </div>
              );
            })}
          </div>
        </section>

        {/* Grade Entry Grid */}
        <div className="grid grid-cols-12 gap-6">
          {/* Main Table Area */}
          <div className="col-span-12 xl:col-span-9 bg-surface-container-lowest rounded-3xl p-8 shadow-sm overflow-hidden">
            <div className="flex flex-col md:flex-row items-start md:items-center justify-between mb-8 gap-4">
              <div>
                <h4 className="text-xl font-bold text-on-background">Calificaciones: {activeCourse.nombre}</h4>
                <p className="text-sm text-on-surface-variant">Asignatura: Lenguaje y Comunicación</p>
              </div>
              <div className="flex gap-2">
                <button className="flex items-center gap-2 text-xs font-bold text-on-surface-variant bg-surface-container-low px-4 py-2 rounded-lg hover:bg-surface-container transition-colors">
                  <span className="material-symbols-outlined text-sm">filter_list</span>
                  Filtrar
                </button>
                <button className="flex items-center gap-2 text-xs font-bold text-primary bg-primary-container/20 px-4 py-2 rounded-lg hover:bg-primary-container/30 transition-colors">
                  <span className="material-symbols-outlined text-sm">download</span>
                  Exportar
                </button>
              </div>
            </div>

            <div className="overflow-x-auto pb-4">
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
                  {activeCourse.alumnos.map((alumno) => {
                    const key = `${activeCourse.id}-${alumno.id}`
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
                            <div className="w-10 h-10 rounded-full bg-surface-variant flex items-center justify-center text-on-surface-variant font-bold border-2 border-surface">
                              {alumno.nombre.substring(0, 2).toUpperCase()}
                            </div>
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
                                onChange={(e) => handleGradeChange(activeCourse.id, alumno.id, idx, e.target.value)}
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

          {/* Right Sidebar / Contextual Cards */}
          <div className="col-span-12 xl:col-span-3 space-y-6">
            {/* Progress Card */}
            <div className="bg-primary p-6 rounded-3xl text-on-primary relative overflow-hidden shadow-xl shadow-primary/30">
              <div className="relative z-10">
                <h5 className="text-sm font-bold uppercase tracking-widest opacity-80 mb-4">Progreso del Curso</h5>
                <div className="flex items-end gap-2 mb-2">
                  <span className="text-4xl font-black">84%</span>
                  <span className="text-xs font-bold pb-2 opacity-80">Ingresado</span>
                </div>
                <div className="w-full bg-on-primary/20 h-2 rounded-full mb-6">
                  <div className="bg-on-primary w-[84%] h-full rounded-full"></div>
                </div>
                <p className="text-xs font-medium opacity-90 leading-relaxed">Faltan alumnos por completar el registro de notas.</p>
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
                  <span className="text-sm font-bold text-primary">5.9</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-xs font-medium text-on-surface-variant">Nota más Alta</span>
                  <span className="text-sm font-bold text-primary">7.0</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-xs font-medium text-on-surface-variant">Rendimiento &lt; 4.0</span>
                  <span className="text-sm font-bold text-tertiary">1 Est.</span>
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
          </div>
        </div>
      </div>
    </main>
  )
}
