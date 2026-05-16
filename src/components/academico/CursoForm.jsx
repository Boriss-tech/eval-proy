import { useEffect, useState } from 'react'
import { createCurso, getNivelesCursos, updateCurso } from '../../features/cursos/cursos-api'

export default function CursoForm({ curso, embedded = false, onSuccess, onCancel }) {
  const [anioAcademico, setAnioAcademico] = useState(curso?.anio_academico || '')
  const [nivel, setNivel] = useState(curso?.nivel || '')
  const [paralelo, setParalelo] = useState(curso?.paralelo || '')
  const [nombre, setNombre] = useState(curso?.nombre || '')
  const [activo, setActivo] = useState(curso?.activo ?? true)
  const [niveles, setNiveles] = useState([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    getNivelesCursos().then(setNiveles).catch((e) => setError(e.message))
  }, [])

  async function handleSubmit(event) {
    event.preventDefault()
    setLoading(true)
    setError('')

    try {
      const payload = { anioAcademico, nivel, paralelo, nombre, activo }
      if (curso?.id) {
        await updateCurso(curso.id, payload)
      } else {
        await createCurso(payload)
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
        <input className="rounded-xl border px-3 py-2" placeholder="Anio academico" value={anioAcademico} onChange={(e) => setAnioAcademico(e.target.value)} required />
        <input className="rounded-xl border px-3 py-2" placeholder="Paralelo" value={paralelo} onChange={(e) => setParalelo(e.target.value)} required />
      </div>
      <select className="rounded-xl border px-3 py-2 w-full" value={nivel} onChange={(e) => setNivel(e.target.value)} required>
        <option value="">Selecciona nivel</option>
        {niveles.map((item) => (
          <option key={item} value={item}>{item}</option>
        ))}
      </select>
      <input className="rounded-xl border px-3 py-2 w-full" placeholder="Nombre del curso" value={nombre} onChange={(e) => setNombre(e.target.value)} required />
      <label className="inline-flex items-center gap-2 text-sm">
        <input type="checkbox" checked={activo} onChange={(e) => setActivo(e.target.checked)} /> Activo
      </label>
      {error && <p className="text-error font-semibold">{error}</p>}
      <div className="flex justify-end gap-2">
        {embedded && onCancel && <button type="button" onClick={onCancel} className="px-4 py-2 rounded-xl border">Cancelar</button>}
        <button type="submit" disabled={loading} className="px-4 py-2 rounded-xl bg-primary text-on-primary">
          {loading ? 'Guardando...' : curso?.id ? 'Actualizar curso' : 'Crear curso'}
        </button>
      </div>
    </form>
  )
}
