import { useState, useRef, useEffect } from 'react'

export default function BloquePopover({ 
  isOpen, 
  position, 
  onSelectBloques, 
  onClose 
}) {
  const popoverRef = useRef(null)
  const [bloques, setBloques] = useState(1)

  useEffect(() => {
    function handleClickOutside(event) {
      if (popoverRef.current && !popoverRef.current.contains(event.target)) {
        onClose()
      }
    }
    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside)
      return () => document.removeEventListener('mousedown', handleClickOutside)
    }
  }, [isOpen, onClose])

  if (!isOpen) return null

  return (
    <div
      ref={popoverRef}
      className="absolute z-50 bg-surface-container-high border border-outline-variant rounded-xl shadow-lg p-3"
      style={{
        left: position.x,
        top: position.y,
        transform: 'translate(-50%, 0)',
        minWidth: '140px'
      }}
    >
      <p className="text-xs font-medium text-on-surface-variant mb-2 text-center">
        ¿Cuántos bloques?
      </p>
      <p className="text-[10px] text-on-surface-variant mb-3 text-center">
        (45 min cada uno)
      </p>
      <div className="flex gap-1 justify-center">
        {[1, 2, 3, 4].map((n) => (
          <button
            key={n}
            onClick={() => {
              setBloques(n)
              onSelectBloques(n)
              onClose()
            }}
            className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-all ${
              bloques === n
                ? 'bg-primary text-on-primary'
                : 'bg-surface-container-low text-on-surface-variant hover:bg-surface-container-high'
            }`}
          >
            {n}
          </button>
        ))}
      </div>
    </div>
  )
}