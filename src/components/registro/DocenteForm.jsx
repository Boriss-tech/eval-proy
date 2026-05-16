import { useState } from 'react'
import { createDocente } from '../../features/docentes/docentes-api'
import { formatRut, validateRut } from '../../utils/rutValidator'

export default function DocenteForm({ onSuccess, onCancel, embedded = false }) {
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
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  const handleChange = (event) => {
    const { name, value } = event.target
    if (name === 'rut') {
      setFormData((prev) => ({ ...prev, rut: formatRut(value) }))
      setRutError(false)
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
      const response = await createDocente(formData)
      setSuccess('Docente registrado correctamente.')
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
          <h2 className="text-3xl md:text-4xl font-extrabold text-on-background tracking-tight mb-3">Registro Docente</h2>
          <p className="text-on-surface-variant text-lg">Por favor, completa la informacion requerida para el ingreso del docente.</p>
        </header>
      )}

      <form onSubmit={handleSubmit} className="space-y-8">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="space-y-2">
            <label className="text-sm font-semibold text-on-surface-variant px-1">Nombre</label>
            <input name="nombre" value={formData.nombre} onChange={handleChange} className="w-full bg-surface-container-lowest border-outline-variant/40 rounded-xl px-4 py-3" placeholder="Nombre" type="text" required />
          </div>
          <div className="space-y-2">
            <label className="text-sm font-semibold text-on-surface-variant px-1">Apellido Paterno</label>
            <input name="apellidoPaterno" value={formData.apellidoPaterno} onChange={handleChange} className="w-full bg-surface-container-lowest border-outline-variant/40 rounded-xl px-4 py-3" placeholder="Apellido Paterno" type="text" required />
          </div>
          <div className="space-y-2">
            <label className="text-sm font-semibold text-on-surface-variant px-1">Apellido Materno</label>
            <input name="apellidoMaterno" value={formData.apellidoMaterno} onChange={handleChange} className="w-full bg-surface-container-lowest border-outline-variant/40 rounded-xl px-4 py-3" placeholder="Apellido Materno" type="text" />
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
          <div className="space-y-2 md:col-span-2">
            <label className="text-sm font-semibold text-on-surface-variant px-1">Correo Electronico</label>
            <input name="correo" value={formData.correo} onChange={handleChange} maxLength={150} className="w-full bg-surface-container-lowest border-outline-variant/40 rounded-xl px-4 py-3" placeholder="Correo" type="email" />
          </div>
        </div>

        {error && <p className="text-error font-semibold text-center">{error}</p>}
        {success && <p className="text-green-700 font-semibold text-center">{success}</p>}

        <div className="flex flex-col items-center pt-4">
          <button disabled={isSubmitting} className="group inline-flex items-center justify-center px-12 py-4 font-bold text-white bg-primary rounded-xl disabled:opacity-60 disabled:cursor-not-allowed" type="submit">
            {isSubmitting ? 'Guardando...' : 'Ingresar Docente'}
          </button>
          {embedded && onCancel && (
            <button type="button" onClick={onCancel} className="mt-4 px-5 py-2.5 rounded-xl border border-outline-variant/40">
              Cancelar
            </button>
          )}
        </div>
      </form>
    </section>
  )
}
