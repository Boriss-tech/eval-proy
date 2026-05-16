import { useEffect, useState } from 'react'
import { getAsignaturaOptions } from '../../features/asignaturas/asignaturas-api'
import { addCursoAsignatura } from '../../features/cursos/cursos-api'

const HORAS_DISPONIBLES = [
  '08:00', '08:45', '09:30', '10:15', '11:00', '11:45', 
  '12:30', '13:15', '14:00', '14:45', '15:30'
]

export default function CursoAsignaturaForm({ cursoId, onSuccess, onCancel }) {
  const [options, setOptions] = useState([])
  const [asignaturaId, setAsignaturaId] = useState('')
  const [diaSemana, setDiaSemana] = useState('')
  const [horaInicio, setHoraInicio] = useState('')
  const [bloques, setBloques] = useState(1)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    getAsignaturaOptions().then(setOptions).catch((e) => setError(e.message))
  }, [])

  async function handleSubmit(event) {
    event.preventDefault()
    setLoading(true)
    setError('')

    try {
      await addCursoAsignatura(cursoId, { asignaturaId, diaSemana, horaInicio, bloques })
      if (onSuccess) onSuccess()
    } catch (submitError) {
      setError(submitError.message)
    } finally {
      setLoading(false)
    }
  }

  // Calcular hora de fin
  function getHoraFin() {
    if (!horaInicio || !bloques) return ''
    const [h, m] = horaInicio.split(':').map(Number)
    const minutosFin = h * 60 + m + bloques * 45
    const hFin = Math.floor(minutosFin / 60)
    const mFin = minutosFin % 60
    return `${hFin.toString().padStart(2, '0')}:${mFin.toString().padStart(2, '0')}`
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <select 
        className="rounded-xl border px-3 py-2 w-full" 
        value={asignaturaId} 
        onChange={(e) => setAsignaturaId(e.target.value)} 
        required
      >
        <option value="">Selecciona asignatura</option>
        {options.map((item) => (
          <option key={item.id} value={item.id}>{item.label}</option>
        ))}
      </select>

      <div className="grid grid-cols-2 gap-4">
        <select 
          className="rounded-xl border px-3 py-2" 
          value={diaSemana} 
          onChange={(e) => setDiaSemana(e.target.value)}
          required
        >
          <option value="">Día</option>
          <option value="LUNES">Lunes</option>
          <option value="MARTES">Martes</option>
          <option value="MIERCOLES">Miércoles</option>
          <option value="JUEVES">Jueves</option>
          <option value="VIERNES">Viernes</option>
        </select>

        <select 
          className="rounded-xl border px-3 py-2" 
          value={horaInicio} 
          onChange={(e) => setHoraInicio(e.target.value)}
          required
        >
          <option value="">Hora inicio</option>
          {HORAS_DISPONIBLES.map((h) => (
            <option key={h} value={h}>{h}</option>
          ))}
        </select>
      </div>

      <div>
        <label className="text-sm text-on-surface-variant block mb-2">Bloques de 45 min:</label>
        <div className="flex gap-2">
          {[1, 2, 3, 4].map((n) => (
            <button
              key={n}
              type="button"
              onClick={() => setBloques(n)}
              className={`px-4 py-2 rounded-xl border transition-all ${
                bloques === n 
                  ? 'bg-primary text-on-primary border-primary' 
                  : 'border-outline-variant hover:bg-surface-container-low'
              }`}
            >
              {n}
            </button>
          ))}
        </div>
      </div>

      {horaInicio && bloques > 0 && (
        <div className="bg-surface-container-low rounded-xl px-4 py-2 text-sm">
          <span className="text-on-surface-variant">Horario: </span>
          <span className="font-semibold">{horaInicio} - {getHoraFin()} ({bloques} bloque{bloques > 1 ? 's' : ''})</span>
        </div>
      )}

      {error && <p className="text-error font-semibold">{error}</p>}
      
      <div className="flex justify-end gap-2">
        {onCancel && <button type="button" onClick={onCancel} className="px-4 py-2 rounded-xl border">Cancelar</button>}
        <button type="submit" disabled={loading} className="px-4 py-2 rounded-xl bg-primary text-on-primary">
          {loading ? 'Guardando...' : 'Agregar horario'}
        </button>
      </div>
    </form>
  )
}