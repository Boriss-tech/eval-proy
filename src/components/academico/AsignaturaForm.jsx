import { useState } from 'react'
import { createAsignatura, updateAsignatura } from '../../features/asignaturas/asignaturas-api'

export default function AsignaturaForm({ asignatura, embedded = false, onSuccess, onCancel }) {
  const [codigo, setCodigo] = useState(asignatura?.codigo || '')
  const [nombre, setNombre] = useState(asignatura?.nombre || '')
  const [descripcion, setDescripcion] = useState(asignatura?.descripcion || '')
  const [activo, setActivo] = useState(asignatura?.activo ?? true)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  async function handleSubmit(event) {
    event.preventDefault()
    setLoading(true)
    setError('')
    try {
      const payload = { codigo, nombre, descripcion, activo }
      if (asignatura?.id) {
        await updateAsignatura(asignatura.id, payload)
      } else {
        await createAsignatura(payload)
      }
      if (onSuccess) onSuccess()
    } catch (submitError) {
      setError(submitError.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="grid md:grid-cols-2 gap-4">
        <input className="rounded-xl border px-3 py-2" placeholder="Codigo" value={codigo} onChange={(e) => setCodigo(e.target.value)} required />
        <input className="rounded-xl border px-3 py-2" placeholder="Nombre" value={nombre} onChange={(e) => setNombre(e.target.value)} required />
      </div>
      <textarea className="rounded-xl border px-3 py-2 w-full" placeholder="Descripcion" value={descripcion} onChange={(e) => setDescripcion(e.target.value)} rows={3} />
      <label className="inline-flex items-center gap-2 text-sm">
        <input type="checkbox" checked={activo} onChange={(e) => setActivo(e.target.checked)} /> Activa
      </label>
      {error && <p className="text-error font-semibold">{error}</p>}
      <div className="flex justify-end gap-2">
        {embedded && onCancel && <button type="button" onClick={onCancel} className="px-4 py-2 rounded-xl border">Cancelar</button>}
        <button type="submit" disabled={loading} className="px-4 py-2 rounded-xl bg-primary text-on-primary">
          {loading ? 'Guardando...' : asignatura?.id ? 'Actualizar asignatura' : 'Crear asignatura'}
        </button>
      </div>
    </form>
  )
}
