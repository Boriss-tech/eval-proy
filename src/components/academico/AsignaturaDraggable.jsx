export default function AsignaturaDraggable({ asignatura, onDragStart }) {
  const handleDragStart = (e) => {
    e.dataTransfer.setData('asignaturaId', String(asignatura.id))
    e.dataTransfer.setData('asignaturaCodigo', String(asignatura.codigo))
    e.dataTransfer.setData('asignaturaNombre', String(asignatura.nombre))
    e.dataTransfer.effectAllowed = 'copy'
    
    if (onDragStart) onDragStart(asignatura)
  }

  return (
    <div
      draggable
      onDragStart={handleDragStart}
      className="flex items-center gap-2 px-3 py-2 bg-surface-container-high border border-outline-variant/30 rounded-lg cursor-grab hover:bg-surface-container-low hover:border-primary/50 active:cursor-grabbing transition-all"
    >
      <span className="material-symbols-outlined text-sm text-on-surface-variant">drag_indicator</span>
      <div className="flex-1 min-w-0">
        <p className="text-xs font-medium truncate">{asignatura.codigo}</p>
        <p className="text-[10px] text-on-surface-variant truncate">{asignatura.nombre}</p>
      </div>
    </div>
  )
}