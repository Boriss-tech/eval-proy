import { useState } from 'react'
import { createAlumno } from '../../features/alumnos/alumnos-api'
import { formatRut, validateRut } from '../../utils/rutValidator'

const BLOOD_GROUP_OPTIONS = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-']

export default function AlumnoForm({ onSuccess, onCancel, embedded = false }) {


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
    calle: '',
    numero: '',
    blockVivienda: '',
    sector: '',
    comuna: '',
    region: '',
    idiomas: '',
    grupoSanguineo: '',
    alergias: '',
    enfermedadesCronicas: '',
    medicamentos: '',
    discapacidad: '',
    observacionesSalud: '',
  })
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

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

  const handleSubmit = async (event) => {
    event.preventDefault()
    setError('')
    setSuccess('')
    setIsSubmitting(true)

    try {
      const payload = {
        nombre: formData.nombre,
        apellidoPaterno: formData.apellidoPaterno,
        apellidoMaterno: formData.apellidoMaterno,
        rut: formData.rut,
        genero: formData.genero,
        fechaNacimiento: formData.fechaNacimiento,
        nacionalidad: formData.nacionalidad,
        telefono: formData.telefono,
        correo: formData.correo,
        direccion: {
          calle: formData.calle,
          numero: formData.numero,
          blockVivienda: formData.blockVivienda,
          sector: formData.sector,
          comuna: formData.comuna,
          region: formData.region,
        },
        idiomas: formData.idiomas,
        grupoSanguineo: formData.grupoSanguineo,
        alergias: formData.alergias,
        enfermedadesCronicas: formData.enfermedadesCronicas,
        medicamentos: formData.medicamentos,
        discapacidad: formData.discapacidad,
        observacionesSalud: formData.observacionesSalud,
      }

      const response = await createAlumno(payload)
      setSuccess('Alumno registrado correctamente.')
      setFormData({
        nombre: '',
        apellidoPaterno: '',
        apellidoMaterno: '',
        rut: '',
        genero: '',
        fechaNacimiento: '',
        nacionalidad: '',
        telefono: '',
        correo: '',
        calle: '',
        numero: '',
        blockVivienda: '',
        sector: '',
        comuna: '',
        region: '',
        idiomas: '',
        grupoSanguineo: '',
        alergias: '',
        enfermedadesCronicas: '',
        medicamentos: '',
        discapacidad: '',
        observacionesSalud: '',
      })

      if (onSuccess) {
        onSuccess(response)
      }
    } catch (submitError) {
      setError(submitError.message)
    } finally {
      setIsSubmitting(false)
    }
    if (formData.rut && !validateRut(formData.rut)) {
      setRutError(true)
      return
    }
    console.log('Formulario Alumno enviado:', formData)
  }

  return (
    <section className={embedded ? 'p-5 md:p-6' : 'flex-1 h-full overflow-y-auto p-6 md:p-12 lg:p-16'}>
      {!embedded && (
        <header className="mb-12">
          <h2 className="text-3xl md:text-4xl font-extrabold text-on-background tracking-tight mb-3">Registro de Alumnos</h2>
          <p className="text-on-surface-variant text-lg">Por favor, completa la informacion requerida para el ingreso.</p>
        </header>
      )}

      <form onSubmit={handleSubmit} className="space-y-12">
        <div className="space-y-6">
          <div className="flex items-center gap-3 pb-2">
            <span className="w-8 h-8 rounded-lg bg-primary-container flex items-center justify-center text-primary">
              <span className="material-symbols-outlined text-sm">person</span>
            </span>
            <h3 className="text-xl font-bold text-on-background">Datos del Alumno</h3>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-2">
              <label className="text-sm font-semibold text-on-surface-variant px-1">Nombre</label>
              <input name="nombre" value={formData.nombre} onChange={handleChange} maxLength={100} className="w-full bg-surface-container-lowest border-outline-variant/40 rounded-xl px-4 py-3 text-on-surface focus:ring-2 focus:ring-primary focus:border-primary transition-all placeholder:text-outline-variant" placeholder="Nombre" type="text" required />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-semibold text-on-surface-variant px-1">Apellido Paterno</label>
              <input name="apellidoPaterno" value={formData.apellidoPaterno} onChange={handleChange} maxLength={100} className="w-full bg-surface-container-lowest border-outline-variant/40 rounded-xl px-4 py-3 text-on-surface focus:ring-2 focus:ring-primary focus:border-primary transition-all placeholder:text-outline-variant" placeholder="Apellido Paterno" type="text" required />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-semibold text-on-surface-variant px-1">Apellido Materno</label>
              <input name="apellidoMaterno" value={formData.apellidoMaterno} onChange={handleChange} maxLength={100} className="w-full bg-surface-container-lowest border-outline-variant/40 rounded-xl px-4 py-3 text-on-surface focus:ring-2 focus:ring-primary focus:border-primary transition-all placeholder:text-outline-variant" placeholder="Apellido Materno" type="text" />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-semibold text-on-surface-variant px-1">Rut</label>
              <input name="rut" value={formData.rut} onChange={handleChange} maxLength={20} className="w-full bg-surface-container-lowest border-outline-variant/40 rounded-xl px-4 py-3 text-on-surface focus:ring-2 focus:ring-primary focus:border-primary transition-all placeholder:text-outline-variant" placeholder="Rut (ej: 12345678-9)" type="text" required />
              <input name="rut" value={formData.rut} onChange={handleChange} onBlur={handleBlurRut} className={`w-full bg-surface-container-lowest border-outline-variant/40 rounded-xl px-4 py-3 text-on-surface focus:ring-2 focus:border-primary transition-all placeholder:text-outline-variant ${rutError ? 'ring-2 ring-red-500 border-red-500 focus:ring-red-500 focus:border-red-500' : 'focus:ring-primary'}`} placeholder="Ej: 12.345.678-9" type="text" maxLength={12} />
              {rutError && <p className="text-red-500 text-xs font-medium px-1">RUT invalido. Por favor, verifique.</p>}
            </div>
            <div className="space-y-2">
              <label className="text-sm font-semibold text-on-surface-variant px-1">Genero</label>
              <select name="genero" value={formData.genero} onChange={handleChange} className="w-full bg-surface-container-lowest border-outline-variant/40 rounded-xl px-4 py-3 text-on-surface focus:ring-2 focus:ring-primary focus:border-primary transition-all">
                <option disabled value="">Seleccione genero</option>
                <option value="Masculino">Masculino</option>
                <option value="Femenino">Femenino</option>
                <option value="Otro">Otro</option>
              </select>
            </div>
            <div className="space-y-2">
              <label className="text-sm font-semibold text-on-surface-variant px-1">Fecha de Nacimiento</label>
              <input name="fechaNacimiento" value={formData.fechaNacimiento} onChange={handleChange} className="w-full bg-surface-container-lowest border-outline-variant/40 rounded-xl px-4 py-3 text-on-surface focus:ring-2 focus:ring-primary focus:border-primary transition-all placeholder:text-outline-variant" type="date" />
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
              <input name="telefono" value={formData.telefono} onChange={handleChange} maxLength={30} className="w-full bg-surface-container-lowest border-outline-variant/40 rounded-xl px-4 py-3 text-on-surface focus:ring-2 focus:ring-primary focus:border-primary transition-all placeholder:text-outline-variant" placeholder="Telefono" type="text" />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-semibold text-on-surface-variant px-1">Correo Electronico</label>
              <input name="correo" value={formData.correo} onChange={handleChange} maxLength={150} className="w-full bg-surface-container-lowest border-outline-variant/40 rounded-xl px-4 py-3 text-on-surface focus:ring-2 focus:ring-primary focus:border-primary transition-all placeholder:text-outline-variant" placeholder="Correo" type="email" />
            </div>
          </div>
        </div>

        <div className="space-y-6 pt-6">
          <div className="flex items-center gap-3 pb-2">
            <span className="w-8 h-8 rounded-lg bg-secondary-container flex items-center justify-center text-secondary">
              <span className="material-symbols-outlined text-sm">home_pin</span>
            </span>
            <h3 className="text-xl font-bold text-on-background">Direccion del Alumno</h3>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-2">
              <label className="text-sm font-semibold text-on-surface-variant px-1">Calle</label>
              <input name="calle" value={formData.calle} onChange={handleChange} maxLength={255} className="w-full bg-surface-container-lowest border-outline-variant/40 rounded-xl px-4 py-3 text-on-surface focus:ring-2 focus:ring-primary focus:border-primary transition-all placeholder:text-outline-variant" placeholder="Calle" type="text" />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-semibold text-on-surface-variant px-1">Numero</label>
              <input name="numero" value={formData.numero} onChange={handleChange} maxLength={20} className="w-full bg-surface-container-lowest border-outline-variant/40 rounded-xl px-4 py-3 text-on-surface focus:ring-2 focus:ring-primary focus:border-primary transition-all placeholder:text-outline-variant" placeholder="Numero" type="text" />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-semibold text-on-surface-variant px-1">Block/Vivienda</label>
              <input name="blockVivienda" value={formData.blockVivienda} onChange={handleChange} maxLength={50} className="w-full bg-surface-container-lowest border-outline-variant/40 rounded-xl px-4 py-3 text-on-surface focus:ring-2 focus:ring-primary focus:border-primary transition-all placeholder:text-outline-variant" placeholder="Block o vivienda" type="text" />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-semibold text-on-surface-variant px-1">Sector</label>
              <input name="sector" value={formData.sector} onChange={handleChange} maxLength={100} className="w-full bg-surface-container-lowest border-outline-variant/40 rounded-xl px-4 py-3 text-on-surface focus:ring-2 focus:ring-primary focus:border-primary transition-all placeholder:text-outline-variant" placeholder="Sector" type="text" />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-semibold text-on-surface-variant px-1">Comuna</label>
              <input name="comuna" value={formData.comuna} onChange={handleChange} maxLength={100} className="w-full bg-surface-container-lowest border-outline-variant/40 rounded-xl px-4 py-3 text-on-surface focus:ring-2 focus:ring-primary focus:border-primary transition-all placeholder:text-outline-variant" placeholder="Comuna" type="text" />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-semibold text-on-surface-variant px-1">Region</label>
              <input name="region" value={formData.region} onChange={handleChange} maxLength={100} className="w-full bg-surface-container-lowest border-outline-variant/40 rounded-xl px-4 py-3 text-on-surface focus:ring-2 focus:ring-primary focus:border-primary transition-all placeholder:text-outline-variant" placeholder="Region" type="text" />
            </div>
          </div>
        </div>

        <div className="space-y-6 pt-6">
          <div className="flex items-center gap-3 pb-2">
            <span className="w-8 h-8 rounded-lg bg-tertiary-container flex items-center justify-center text-tertiary">
              <span className="material-symbols-outlined text-sm">clinical_notes</span>
            </span>
            <h3 className="text-xl font-bold text-on-background">Antecedentes y Salud</h3>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-2">
              <label className="text-sm font-semibold text-on-surface-variant px-1">Idiomas</label>
              <input name="idiomas" value={formData.idiomas} onChange={handleChange} maxLength={255} className="w-full bg-surface-container-lowest border-outline-variant/40 rounded-xl px-4 py-3 text-on-surface focus:ring-2 focus:ring-primary focus:border-primary transition-all placeholder:text-outline-variant" placeholder="Ej: Espanol, Ingles" type="text" />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-semibold text-on-surface-variant px-1">Grupo sanguineo</label>
              <select
                name="grupoSanguineo"
                value={formData.grupoSanguineo}
                onChange={handleChange}
                className="w-full bg-surface-container-lowest border-outline-variant/40 rounded-xl px-4 py-3 text-on-surface focus:ring-2 focus:ring-primary focus:border-primary transition-all"
              >
                <option value="">Seleccione grupo sanguineo</option>
                {BLOOD_GROUP_OPTIONS.map((group) => (
                  <option key={group} value={group}>{group}</option>
                ))}
              </select>
            </div>
            <div className="space-y-2">
              <label className="text-sm font-semibold text-on-surface-variant px-1">Alergias</label>
              <textarea name="alergias" value={formData.alergias} onChange={handleChange} maxLength={1000} className="w-full bg-surface-container-lowest border-outline-variant/40 rounded-xl px-4 py-3 text-on-surface focus:ring-2 focus:ring-primary focus:border-primary transition-all placeholder:text-outline-variant" placeholder="Detalle de alergias" rows="3" />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-semibold text-on-surface-variant px-1">Enfermedades cronicas</label>
              <textarea name="enfermedadesCronicas" value={formData.enfermedadesCronicas} onChange={handleChange} maxLength={1000} className="w-full bg-surface-container-lowest border-outline-variant/40 rounded-xl px-4 py-3 text-on-surface focus:ring-2 focus:ring-primary focus:border-primary transition-all placeholder:text-outline-variant" placeholder="Detalle de enfermedades cronicas" rows="3" />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-semibold text-on-surface-variant px-1">Medicamentos</label>
              <textarea name="medicamentos" value={formData.medicamentos} onChange={handleChange} maxLength={1000} className="w-full bg-surface-container-lowest border-outline-variant/40 rounded-xl px-4 py-3 text-on-surface focus:ring-2 focus:ring-primary focus:border-primary transition-all placeholder:text-outline-variant" placeholder="Medicamentos de uso regular" rows="3" />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-semibold text-on-surface-variant px-1">Discapacidad</label>
              <input name="discapacidad" value={formData.discapacidad} onChange={handleChange} maxLength={255} className="w-full bg-surface-container-lowest border-outline-variant/40 rounded-xl px-4 py-3 text-on-surface focus:ring-2 focus:ring-primary focus:border-primary transition-all placeholder:text-outline-variant" placeholder="Detalle de discapacidad" type="text" />
            </div>
            <div className="md:col-span-2 space-y-2">
              <label className="text-sm font-semibold text-on-surface-variant px-1">Observaciones de salud</label>
              <textarea name="observacionesSalud" value={formData.observacionesSalud} onChange={handleChange} maxLength={1000} className="w-full bg-surface-container-lowest border-outline-variant/40 rounded-xl px-4 py-3 text-on-surface focus:ring-2 focus:ring-primary focus:border-primary transition-all placeholder:text-outline-variant" placeholder="Observaciones relevantes" rows="3" />
            </div>
          </div>
        </div>

        {error && <p className="text-error font-semibold text-center">{error}</p>}
        {success && <p className="text-green-700 font-semibold text-center">{success}</p>}

        <div className="flex flex-col items-center pt-10 pb-20">
          <button disabled={isSubmitting} className="group relative inline-flex items-center justify-center px-12 py-4 font-bold text-white transition-all duration-200 bg-primary font-headline rounded-xl hover:opacity-90 active:scale-95 shadow-xl shadow-primary/30 disabled:opacity-60 disabled:cursor-not-allowed" type="submit">
            <span className="flex items-center gap-2">
              {isSubmitting ? 'Guardando...' : 'Ingresar Alumno'}
              <span className="material-symbols-outlined text-xl transition-transform group-hover:translate-x-1">arrow_forward</span>
            </span>
          </button>
          <p className="mt-4 text-sm text-on-surface-variant font-medium">Verifique que todos los datos sean correctos antes de proceder.</p>
          {embedded && onCancel && (
            <button
              type="button"
              onClick={onCancel}
              className="mt-4 px-5 py-2.5 rounded-xl border border-outline-variant/40 text-on-background hover:bg-surface-container-low"
            >
              Cancelar
            </button>
          )}
        </div>
      </form>
    </section>
  )
}
