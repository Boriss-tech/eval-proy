import { useEffect, useState } from 'react'
import { getAlumnoOptions, linkApoderadoToAlumno } from '../../features/apoderados/apoderados-api'

export default function ApoderadoAlumnoLinkForm({ apoderado, onSuccess, onCancel }) {
  const [alumnoOptions, setAlumnoOptions] = useState([])
  const [loadingOptions, setLoadingOptions] = useState(true)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [error, setError] = useState('')
  const [search, setSearch] = useState('')
  const [isListOpen, setIsListOpen] = useState(false)

  const [formData, setFormData] = useState({
    alumnoId: '',
    parentesco: '',
    esApoderado: true,
    esApoderadoPrincipal: false,
    esContactoEmergencia: false,
    prioridadEmergencia: '',
    viveConAlumno: false,
    oficio: apoderado?.oficio || '',
    nivelEstudios: apoderado?.nivel_estudios || '',
    observaciones: apoderado?.observaciones || '',
  })

  const selectedAlumno = alumnoOptions.find((option) => String(option.id) === String(formData.alumnoId)) || null

  const filteredOptions = alumnoOptions.filter((option) => {
    const term = search.trim().toLowerCase()
    if (!term) return true
    return option.label.toLowerCase().includes(term)
  })

  useEffect(() => {
    let mounted = true
    getAlumnoOptions()
      .then((rows) => {
        if (mounted) setAlumnoOptions(rows)
      })
      .catch((loadError) => {
        if (mounted) setError(loadError.message)
      })
      .finally(() => {
        if (mounted) setLoadingOptions(false)
      })

    return () => {
      mounted = false
    }
  }, [])

  const handleChange = (event) => {
    const { name, value, type, checked } = event.target
    setFormData((prev) => ({ ...prev, [name]: type === 'checkbox' ? checked : value }))
  }

  const handleSelectAlumno = (option) => {
    setFormData((prev) => ({ ...prev, alumnoId: String(option.id) }))
    setSearch(option.label)
    setIsListOpen(false)
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    setError('')
    setIsSubmitting(true)

    try {
      await linkApoderadoToAlumno(apoderado.id, {
        ...formData,
        alumnoId: Number(formData.alumnoId),
        prioridadEmergencia: formData.esContactoEmergencia ? Number(formData.prioridadEmergencia || 0) : null,
      })

      if (onSuccess) onSuccess()
    } catch (submitError) {
      setError(submitError.message)
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="p-5 md:p-6 space-y-6">
      <div className="space-y-2">
        <label className="text-sm font-semibold text-on-surface-variant">Alumno</label>
        <div className="space-y-2">
          <input
            value={search}
            onChange={(event) => {
              setSearch(event.target.value)
              setIsListOpen(true)
            }}
            onFocus={() => setIsListOpen(true)}
            placeholder="Buscar alumno por nombre o RUT"
            className="w-full bg-surface-container-lowest border-outline-variant/40 rounded-xl px-4 py-3"
            type="text"
            disabled={loadingOptions}
          />

          {selectedAlumno && (
            <p className="text-xs text-on-surface-variant">
              Seleccionado: <span className="font-semibold text-on-background">{selectedAlumno.label}</span>
            </p>
          )}

          {isListOpen && (
            <div className="max-h-52 overflow-y-auto rounded-xl border border-outline-variant/30 bg-surface-container-lowest">
              {filteredOptions.length > 0 ? (
                filteredOptions.map((option) => (
                  <button
                    key={option.id}
                    type="button"
                    onClick={() => handleSelectAlumno(option)}
                    className="w-full text-left px-4 py-2.5 hover:bg-surface-container-low transition-colors"
                  >
                    {option.label}
                  </button>
                ))
              ) : (
                <p className="px-4 py-3 text-sm text-on-surface-variant">Sin resultados.</p>
              )}
            </div>
          )}

          <input name="alumnoId" value={formData.alumnoId} onChange={handleChange} type="hidden" required />
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="space-y-2">
          <label className="text-sm font-semibold text-on-surface-variant">Parentesco</label>
          <input
            name="parentesco"
            value={formData.parentesco}
            onChange={handleChange}
            maxLength={50}
            className="w-full bg-surface-container-lowest border-outline-variant/40 rounded-xl px-4 py-3"
            required
          />
        </div>

        <div className="space-y-2">
          <label className="text-sm font-semibold text-on-surface-variant">Prioridad emergencia</label>
          <input
            name="prioridadEmergencia"
            value={formData.prioridadEmergencia}
            onChange={handleChange}
            type="number"
            min="1"
            className="w-full bg-surface-container-lowest border-outline-variant/40 rounded-xl px-4 py-3"
            disabled={!formData.esContactoEmergencia}
            required={formData.esContactoEmergencia}
          />
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3">
        <label className="flex items-center gap-2 text-sm font-medium">
          <input type="checkbox" name="esApoderado" checked={formData.esApoderado} onChange={handleChange} />
          Es apoderado
        </label>
        <label className="flex items-center gap-2 text-sm font-medium">
          <input type="checkbox" name="esApoderadoPrincipal" checked={formData.esApoderadoPrincipal} onChange={handleChange} />
          Principal
        </label>
        <label className="flex items-center gap-2 text-sm font-medium">
          <input type="checkbox" name="esContactoEmergencia" checked={formData.esContactoEmergencia} onChange={handleChange} />
          Emergencia
        </label>
        <label className="flex items-center gap-2 text-sm font-medium">
          <input type="checkbox" name="viveConAlumno" checked={formData.viveConAlumno} onChange={handleChange} />
          Vive con alumno
        </label>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="space-y-2">
          <label className="text-sm font-semibold text-on-surface-variant">Oficio</label>
          <input
            name="oficio"
            value={formData.oficio}
            onChange={handleChange}
            maxLength={120}
            className="w-full bg-surface-container-lowest border-outline-variant/40 rounded-xl px-4 py-3"
          />
        </div>
        <div className="space-y-2">
          <label className="text-sm font-semibold text-on-surface-variant">Nivel estudios</label>
          <input
            name="nivelEstudios"
            value={formData.nivelEstudios}
            onChange={handleChange}
            maxLength={120}
            className="w-full bg-surface-container-lowest border-outline-variant/40 rounded-xl px-4 py-3"
          />
        </div>
      </div>

      <div className="space-y-2">
        <label className="text-sm font-semibold text-on-surface-variant">Observaciones</label>
        <textarea
          name="observaciones"
          value={formData.observaciones}
          onChange={handleChange}
          maxLength={255}
          rows="3"
          className="w-full bg-surface-container-lowest border-outline-variant/40 rounded-xl px-4 py-3"
        />
      </div>

      {error && <p className="text-error font-semibold">{error}</p>}

      <div className="flex flex-wrap items-center gap-3 pt-2">
        <button
          type="submit"
          disabled={isSubmitting || loadingOptions}
          className="bg-primary text-on-primary px-5 py-2.5 rounded-xl font-semibold disabled:opacity-60"
        >
          {isSubmitting ? 'Vinculando...' : 'Vincular alumno'}
        </button>
        <button
          type="button"
          onClick={onCancel}
          className="px-5 py-2.5 rounded-xl border border-outline-variant/40 text-on-background hover:bg-surface-container-low"
        >
          Cancelar
        </button>
      </div>
    </form>
  )
}
