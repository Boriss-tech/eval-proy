import { useEffect, useMemo, useState } from 'react'
import { createMatricula, getMatriculaOptions } from '../../features/matriculas/matriculas-api'

export default function MatriculaForm({ onSuccess, onCancel }) {
  const [options, setOptions] = useState({ alumnos: [], cursos: [] })
  const [loadingOptions, setLoadingOptions] = useState(true)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [error, setError] = useState('')
  const [form, setForm] = useState({ idAlumno: '', idCurso: '', fechaMatricula: '' })

  useEffect(() => {
    let mounted = true
    getMatriculaOptions()
      .then((data) => {
        if (!mounted) return
        setOptions(data)
      })
      .catch((e) => {
        if (!mounted) return
        setError(e.message)
      })
      .finally(() => {
        if (mounted) setLoadingOptions(false)
      })

    return () => {
      mounted = false
    }
  }, [])

  const canSubmit = useMemo(
    () => form.idAlumno && form.idCurso && form.fechaMatricula && !isSubmitting,
    [form, isSubmitting],
  )

  async function handleSubmit(e) {
    e.preventDefault()
    if (!canSubmit) return

    setError('')
    setIsSubmitting(true)

    try {
      await createMatricula({
        idAlumno: Number(form.idAlumno),
        idCurso: Number(form.idCurso),
        fechaMatricula: form.fechaMatricula,
      })

      if (onSuccess) onSuccess()
    } catch (submitError) {
      setError(submitError.message)
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {error ? (
        <div className="rounded-xl border border-error/40 bg-error/10 px-4 py-3 text-sm text-error">{error}</div>
      ) : null}

      {loadingOptions ? (
        <div className="rounded-xl border border-outline-variant/30 bg-surface-container-low px-4 py-3 text-sm text-on-surface-variant">
          Cargando opciones...
        </div>
      ) : (
        <>
          <div>
            <label className="block text-sm font-semibold text-on-background mb-1">Alumno</label>
            <select
              value={form.idAlumno}
              onChange={(e) => setForm((prev) => ({ ...prev, idAlumno: e.target.value }))}
              className="w-full px-3 py-2 rounded-xl border border-outline-variant/40 bg-surface text-on-background"
              required
            >
              <option value="">Seleccione un alumno</option>
              {options.alumnos.map((opt) => (
                <option key={opt.id} value={opt.id}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-semibold text-on-background mb-1">Curso</label>
            <select
              value={form.idCurso}
              onChange={(e) => setForm((prev) => ({ ...prev, idCurso: e.target.value }))}
              className="w-full px-3 py-2 rounded-xl border border-outline-variant/40 bg-surface text-on-background"
              required
            >
              <option value="">Seleccione un curso</option>
              {options.cursos.map((opt) => (
                <option key={opt.id} value={opt.id}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-semibold text-on-background mb-1">Fecha matricula</label>
            <input
              type="date"
              value={form.fechaMatricula}
              onChange={(e) => setForm((prev) => ({ ...prev, fechaMatricula: e.target.value }))}
              className="w-full px-3 py-2 rounded-xl border border-outline-variant/40 bg-surface text-on-background"
              required
            />
          </div>
        </>
      )}

      <div className="pt-2 flex items-center justify-end gap-2">
        {onCancel ? (
          <button
            type="button"
            onClick={onCancel}
            className="px-4 py-2 rounded-xl border border-outline-variant/40 text-on-background"
          >
            Cancelar
          </button>
        ) : null}
        <button
          type="submit"
          disabled={!canSubmit}
          className="px-4 py-2 rounded-xl bg-primary text-on-primary font-semibold disabled:opacity-50"
        >
          {isSubmitting ? 'Guardando...' : 'Guardar matricula'}
        </button>
      </div>
    </form>
  )
}
