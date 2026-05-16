import { useState } from 'react'
import { createApoderado } from '../../features/apoderados/apoderados-api'
import { formatRut, validateRut } from '../../utils/rutValidator'

export default function ApoderadoForm({ onSuccess, onCancel, embedded = false }) {
  const [rutError, setRutError] = useState(false)
  const [formData, setFormData] = useState({
    nombre: '',
    apellidoPaterno: '',
    apellidoMaterno: '',
    parentesco: '',
    rut: '',
    genero: '',
    fechaNacimiento: '',
    nacionalidad: '',
    telefono: '',
    correo: '',
    esApoderado: true,
    esApoderadoPrincipal: false,
    esContactoEmergencia: false,
    prioridadEmergencia: '',
    viveConAlumno: false,
    oficio: '',
    nivelEstudios: '',
    observaciones: '',
  })

  const [isSubmitting, setIsSubmitting] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  const handleChange = (event) => {
    const { name, value, type, checked } = event.target

    if (name === 'rut') {
      setFormData((prev) => ({ ...prev, rut: formatRut(value) }))
      setRutError(false)
      return
    }

    if (type === 'checkbox') {
      setFormData((prev) => ({ ...prev, [name]: checked }))
      return
    }

    setFormData((prev) => ({ ...prev, [name]: value }))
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

    if (!validateRut(formData.rut)) {
      setRutError(true)
      return
    }

    setIsSubmitting(true)
    try {
      const payload = {
        ...formData,
        prioridadEmergencia: formData.esContactoEmergencia
          ? Number(formData.prioridadEmergencia || 1)
          : null,
      }

      const response = await createApoderado(payload)
      setSuccess('Apoderado registrado correctamente.')
      setFormData({
        nombre: '',
        apellidoPaterno: '',
        apellidoMaterno: '',
        parentesco: '',
        rut: '',
        genero: '',
        fechaNacimiento: '',
        nacionalidad: '',
        telefono: '',
        correo: '',
        esApoderado: true,
        esApoderadoPrincipal: false,
        esContactoEmergencia: false,
        prioridadEmergencia: '',
        viveConAlumno: false,
        oficio: '',
        nivelEstudios: '',
        observaciones: '',
      })

      if (onSuccess) onSuccess(response)
    } catch (submitError) {
      setError(submitError.message)
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <section className={embedded ? 'p-5 md:p-6' : 'flex-1 h-full overflow-y-auto bg-surface p-6 md:p-12 lg:p-16'}>
      {!embedded && (
        <header className="mb-12">
          <h2 className="text-3xl md:text-4xl font-extrabold text-on-background tracking-tight mb-3">Registro de Apoderado</h2>
          <p className="text-on-surface-variant text-lg">Por favor, completa la informacion requerida para el ingreso.</p>
        </header>
      )}

      <form onSubmit={handleSubmit} className="space-y-12">
        <div className="space-y-6">
          <div className="flex items-center gap-3 pb-2">
            <span className="w-8 h-8 rounded-lg bg-primary-container flex items-center justify-center text-primary">
              <span className="material-symbols-outlined text-sm">person</span>
            </span>
            <h3 className="text-xl font-bold text-on-background">Datos del Apoderado</h3>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-2">
              <label className="text-sm font-semibold text-on-surface-variant px-1">Nombre</label>
              <input name="nombre" value={formData.nombre} onChange={handleChange} maxLength={100} className="w-full bg-surface-container-lowest border-outline-variant/40 rounded-xl px-4 py-3" placeholder="Nombre" type="text" required />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-semibold text-on-surface-variant px-1">Apellido Paterno</label>
              <input name="apellidoPaterno" value={formData.apellidoPaterno} onChange={handleChange} maxLength={100} className="w-full bg-surface-container-lowest border-outline-variant/40 rounded-xl px-4 py-3" placeholder="Apellido Paterno" type="text" required />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-semibold text-on-surface-variant px-1">Apellido Materno</label>
              <input name="apellidoMaterno" value={formData.apellidoMaterno} onChange={handleChange} maxLength={100} className="w-full bg-surface-container-lowest border-outline-variant/40 rounded-xl px-4 py-3" placeholder="Apellido Materno" type="text" />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-semibold text-on-surface-variant px-1">Parentesco</label>
              <input name="parentesco" value={formData.parentesco} onChange={handleChange} maxLength={50} className="w-full bg-surface-container-lowest border-outline-variant/40 rounded-xl px-4 py-3" placeholder="Parentesco" type="text" required />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-semibold text-on-surface-variant px-1">Rut</label>
              <input name="rut" value={formData.rut} onChange={handleChange} onBlur={handleBlurRut} className={`w-full bg-surface-container-lowest border-outline-variant/40 rounded-xl px-4 py-3 ${rutError ? 'ring-2 ring-red-500 border-red-500' : ''}`} placeholder="Ej: 12.345.678-9" type="text" maxLength={12} required />
              {rutError && <p className="text-red-500 text-xs font-medium px-1">RUT invalido. Por favor, verifique.</p>}
            </div>
            <div className="space-y-2">
              <label className="text-sm font-semibold text-on-surface-variant px-1">Genero</label>
              <select name="genero" value={formData.genero} onChange={handleChange} className="w-full bg-surface-container-lowest border-outline-variant/40 rounded-xl px-4 py-3">
                <option value="">Seleccione genero</option>
                <option value="Masculino">Masculino</option>
                <option value="Femenino">Femenino</option>
                <option value="Otro">Otro</option>
              </select>
            </div>
            <div className="space-y-2">
              <label className="text-sm font-semibold text-on-surface-variant px-1">Fecha de Nacimiento</label>
              <input name="fechaNacimiento" value={formData.fechaNacimiento} onChange={handleChange} className="w-full bg-surface-container-lowest border-outline-variant/40 rounded-xl px-4 py-3" type="date" />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-semibold text-on-surface-variant px-1">Nacionalidad</label>
              <input name="nacionalidad" value={formData.nacionalidad} onChange={handleChange} maxLength={80} className="w-full bg-surface-container-lowest border-outline-variant/40 rounded-xl px-4 py-3" placeholder="Nacionalidad" type="text" />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-semibold text-on-surface-variant px-1">Telefono</label>
              <input name="telefono" value={formData.telefono} onChange={handleChange} maxLength={30} className="w-full bg-surface-container-lowest border-outline-variant/40 rounded-xl px-4 py-3" placeholder="Telefono" type="text" />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-semibold text-on-surface-variant px-1">Correo Electronico</label>
              <input name="correo" value={formData.correo} onChange={handleChange} maxLength={150} className="w-full bg-surface-container-lowest border-outline-variant/40 rounded-xl px-4 py-3" placeholder="Correo" type="email" />
            </div>
          </div>
        </div>

        <div className="space-y-6 pt-6">
          <div className="flex items-center gap-3 pb-2">
            <span className="w-8 h-8 rounded-lg bg-secondary-container flex items-center justify-center text-secondary">
              <span className="material-symbols-outlined text-sm">info</span>
            </span>
            <h3 className="text-xl font-bold text-on-background">Configuracion del Contacto</h3>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            <label className="flex items-center gap-2 text-sm font-medium">
              <input type="checkbox" name="esApoderado" checked={formData.esApoderado} onChange={handleChange} />
              Es apoderado
            </label>
            <label className="flex items-center gap-2 text-sm font-medium">
              <input type="checkbox" name="esApoderadoPrincipal" checked={formData.esApoderadoPrincipal} onChange={handleChange} />
              Es apoderado principal
            </label>
            <label className="flex items-center gap-2 text-sm font-medium">
              <input type="checkbox" name="esContactoEmergencia" checked={formData.esContactoEmergencia} onChange={handleChange} />
              Es contacto de emergencia
            </label>
            <label className="flex items-center gap-2 text-sm font-medium">
              <input type="checkbox" name="viveConAlumno" checked={formData.viveConAlumno} onChange={handleChange} />
              Vive con alumno
            </label>
          </div>

          {formData.esContactoEmergencia && (
            <div className="space-y-2 max-w-xs">
              <label className="text-sm font-semibold text-on-surface-variant px-1">Prioridad de emergencia</label>
              <input name="prioridadEmergencia" value={formData.prioridadEmergencia} onChange={handleChange} min="1" type="number" className="w-full bg-surface-container-lowest border-outline-variant/40 rounded-xl px-4 py-3" required />
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-2">
              <label className="text-sm font-semibold text-on-surface-variant px-1">Oficio</label>
              <input name="oficio" value={formData.oficio} onChange={handleChange} maxLength={120} className="w-full bg-surface-container-lowest border-outline-variant/40 rounded-xl px-4 py-3" placeholder="Oficio" type="text" />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-semibold text-on-surface-variant px-1">Nivel de estudios</label>
              <input name="nivelEstudios" value={formData.nivelEstudios} onChange={handleChange} maxLength={120} className="w-full bg-surface-container-lowest border-outline-variant/40 rounded-xl px-4 py-3" placeholder="Nivel de estudios" type="text" />
            </div>
            <div className="md:col-span-2 space-y-2">
              <label className="text-sm font-semibold text-on-surface-variant px-1">Observaciones</label>
              <textarea name="observaciones" value={formData.observaciones} onChange={handleChange} maxLength={255} className="w-full bg-surface-container-lowest border-outline-variant/40 rounded-xl px-4 py-3" rows="3" placeholder="Observaciones" />
            </div>
          </div>
        </div>

        {error && <p className="text-error font-semibold text-center">{error}</p>}
        {success && <p className="text-green-700 font-semibold text-center">{success}</p>}

        <div className="flex flex-col items-center pt-10 pb-20">
          <button disabled={isSubmitting} className="group relative inline-flex items-center justify-center px-12 py-4 font-bold text-white transition-all duration-200 bg-primary font-headline rounded-xl hover:opacity-90 active:scale-95 shadow-xl shadow-primary/30 disabled:opacity-60 disabled:cursor-not-allowed" type="submit">
            <span className="flex items-center gap-2">{isSubmitting ? 'Guardando...' : 'Ingresar Apoderado'}</span>
          </button>
          {embedded && onCancel && (
            <button type="button" onClick={onCancel} className="mt-4 px-5 py-2.5 rounded-xl border border-outline-variant/40 text-on-background hover:bg-surface-container-low">
              Cancelar
            </button>
          )}
        </div>
      </form>
    </section>
  )
}
