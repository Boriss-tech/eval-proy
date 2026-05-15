import { useState } from 'react'
import { formatRut, validateRut } from '../../utils/rutValidator'

export default function DocenteForm() {
  const [rutError, setRutError] = useState(false)
  const [formData, setFormData] = useState({
    nombre: '',
    apellidoPaterno: '',
    apellidoMaterno: '',
    rut: '',
    genero: '',
    fechaNacimiento: '',
    nacionalidad: '',
    telefono: '',
    correo: '',
  })
  
  const [cursos, setCursos] = useState([''])

  const handleChange = (event) => {
    const { name, value } = event.target
    if (name === 'rut') {
      const formatted = formatRut(value)
      setFormData((prev) => ({ ...prev, rut: formatted }))
      setRutError(false)
    } else {
      setFormData((prev) => ({ ...prev, [name]: value }))
    }
  }

  const handleBlurRut = (event) => {
    const { value } = event.target
    if (value && !validateRut(value)) {
      setRutError(true)
    }
  }
  
  const handleCursoChange = (index, value) => {
    const newCursos = [...cursos]
    newCursos[index] = value
    
    // Si es el ultimo select y se eligio un valor, agregamos uno nuevo vacio
    if (index === newCursos.length - 1 && value !== '') {
      newCursos.push('')
    }
    
    setCursos(newCursos)
  }

  const handleSubmit = (event) => {
    event.preventDefault()
    if (formData.rut && !validateRut(formData.rut)) {
      setRutError(true)
      return
    }
    // Filtramos los cursos vacios antes de enviar
    const cursosSeleccionados = cursos.filter(c => c !== '')
    console.log('Formulario Docente enviado:', { ...formData, cursos: cursosSeleccionados })
  }

  return (
    <section className="flex-1 h-full overflow-y-auto bg-surface p-6 md:p-12 lg:p-16 hide-scrollbar">
      <header className="mb-12">
        <h2 className="text-3xl md:text-4xl font-extrabold text-on-background tracking-tight mb-3">Registro Docente</h2>
        <p className="text-on-surface-variant text-lg">Por favor, completa la informacion requerida para el ingreso del docente.</p>
      </header>

      <form onSubmit={handleSubmit} className="space-y-12">
        <div className="space-y-6">
          <div className="flex items-center gap-3 pb-2">
            <span className="w-8 h-8 rounded-lg bg-primary-container flex items-center justify-center text-primary">
              <span className="material-symbols-outlined text-sm">badge</span>
            </span>
            <h3 className="text-xl font-bold text-on-background">Datos del Docente</h3>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-2">
              <label className="text-sm font-semibold text-on-surface-variant px-1">Nombre</label>
              <input name="nombre" value={formData.nombre} onChange={handleChange} className="w-full bg-surface-container-lowest border-outline-variant/40 rounded-xl px-4 py-3 text-on-surface focus:ring-2 focus:ring-primary focus:border-primary transition-all placeholder:text-outline-variant" placeholder="Nombre" type="text" />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-semibold text-on-surface-variant px-1">Apellido Paterno</label>
              <input name="apellidoPaterno" value={formData.apellidoPaterno} onChange={handleChange} className="w-full bg-surface-container-lowest border-outline-variant/40 rounded-xl px-4 py-3 text-on-surface focus:ring-2 focus:ring-primary focus:border-primary transition-all placeholder:text-outline-variant" placeholder="Apellido Paterno" type="text" />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-semibold text-on-surface-variant px-1">Apellido Materno</label>
              <input name="apellidoMaterno" value={formData.apellidoMaterno} onChange={handleChange} className="w-full bg-surface-container-lowest border-outline-variant/40 rounded-xl px-4 py-3 text-on-surface focus:ring-2 focus:ring-primary focus:border-primary transition-all placeholder:text-outline-variant" placeholder="Apellido Materno" type="text" />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-semibold text-on-surface-variant px-1">Rut</label>
              <input name="rut" value={formData.rut} onChange={handleChange} onBlur={handleBlurRut} className={`w-full bg-surface-container-lowest border-outline-variant/40 rounded-xl px-4 py-3 text-on-surface focus:ring-2 focus:border-primary transition-all placeholder:text-outline-variant ${rutError ? 'ring-2 ring-red-500 border-red-500 focus:ring-red-500 focus:border-red-500' : 'focus:ring-primary'}`} placeholder="Ej: 12.345.678-9" type="text" maxLength={12} />
              {rutError && <p className="text-red-500 text-xs font-medium px-1">RUT invalido. Por favor, verifique.</p>}
            </div>
            <div className="space-y-2">
              <label className="text-sm font-semibold text-on-surface-variant px-1">Genero</label>
              <select name="genero" value={formData.genero} onChange={handleChange} className="w-full bg-surface-container-lowest border-outline-variant/40 rounded-xl px-4 py-3 text-on-surface focus:ring-2 focus:ring-primary focus:border-primary transition-all">
                <option disabled value="">Seleccione Genero</option>
                <option value="Masculino">Masculino</option>
                <option value="Femenino">Femenino</option>
                <option value="Otro">Otro</option>
              </select>
            </div>
            <div className="space-y-2">
              <label className="text-sm font-semibold text-on-surface-variant px-1">Fecha de Nacimiento</label>
              <input name="fechaNacimiento" value={formData.fechaNacimiento} onChange={handleChange} className="w-full bg-surface-container-lowest border-outline-variant/40 rounded-xl px-4 py-3 text-on-surface focus:ring-2 focus:ring-primary focus:border-primary transition-all" type="date" />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-semibold text-on-surface-variant px-1">Nacionalidad</label>
              <select name="nacionalidad" value={formData.nacionalidad} onChange={handleChange} className="w-full bg-surface-container-lowest border-outline-variant/40 rounded-xl px-4 py-3 text-on-surface focus:ring-2 focus:ring-primary focus:border-primary transition-all">
                <option disabled value="">Seleccione nacionalidad</option>
                <option value="Chilena">Chilena</option>
                <option value="Venezolana">Venezolana</option>
                <option value="Colombiana">Colombiana</option>
                <option value="Peruana">Peruana</option>
                <option value="Haitiana">Haitiana</option>
                <option value="Argentina">Argentina</option>
                <option value="Ecuatoriana">Ecuatoriana</option>
                <option value="Otra">Otra</option>
              </select>
            </div>
            <div className="space-y-2">
              <label className="text-sm font-semibold text-on-surface-variant px-1">Telefono</label>
              <input name="telefono" value={formData.telefono} onChange={handleChange} className="w-full bg-surface-container-lowest border-outline-variant/40 rounded-xl px-4 py-3 text-on-surface focus:ring-2 focus:ring-primary focus:border-primary transition-all placeholder:text-outline-variant" placeholder="Telefono" type="text" />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-semibold text-on-surface-variant px-1">Correo Electronico</label>
              <input name="correo" value={formData.correo} onChange={handleChange} className="w-full bg-surface-container-lowest border-outline-variant/40 rounded-xl px-4 py-3 text-on-surface focus:ring-2 focus:ring-primary focus:border-primary transition-all placeholder:text-outline-variant" placeholder="Correo" type="email" />
            </div>
          </div>
        </div>

        <div className="space-y-6 pt-6">
          <div className="flex items-center gap-3 pb-2">
            <span className="w-8 h-8 rounded-lg bg-secondary-container flex items-center justify-center text-secondary">
              <span className="material-symbols-outlined text-sm">school</span>
            </span>
            <h3 className="text-xl font-bold text-on-background">Datos Academicos</h3>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {cursos.map((curso, index) => (
              <div key={index} className="space-y-2 animate-in fade-in slide-in-from-top-2">
                <label className="text-sm font-semibold text-on-surface-variant px-1">
                  Curso Asociado {index > 0 ? `(Opcional)` : ''}
                </label>
                <select 
                  value={curso} 
                  onChange={(e) => handleCursoChange(index, e.target.value)} 
                  className="w-full bg-surface-container-lowest border-outline-variant/40 rounded-xl px-4 py-3 text-on-surface focus:ring-2 focus:ring-primary focus:border-primary transition-all"
                >
                  <option disabled value="">Seleccione un curso</option>
                  <option value="Primero Básico">Primero Básico</option>
                  <option value="Segundo Básico">Segundo Básico</option>
                  <option value="Tercero Básico">Tercero Básico</option>
                </select>
              </div>
            ))}
          </div>
        </div>

        <div className="flex flex-col items-center pt-10 pb-20">
          <button className="group relative inline-flex items-center justify-center px-12 py-4 font-bold text-white transition-all duration-200 bg-primary font-headline rounded-xl hover:opacity-90 active:scale-95 shadow-xl shadow-primary/30" type="submit">
            <span className="flex items-center gap-2">
              Ingresar Docente
              <span className="material-symbols-outlined text-xl transition-transform group-hover:translate-x-1">arrow_forward</span>
            </span>
          </button>
          <p className="mt-4 text-sm text-on-surface-variant font-medium">Verifique que todos los datos sean correctos antes de proceder.</p>
        </div>
      </form>
    </section>
  )
}
