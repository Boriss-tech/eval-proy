import { useEffect } from 'react'

export default function Modal({ isOpen, title, onClose, children }) {
  useEffect(() => {
    if (!isOpen) return undefined

    const onKeyDown = (event) => {
      if (event.key === 'Escape') {
        onClose()
      }
    }

    const prevOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    window.addEventListener('keydown', onKeyDown)

    return () => {
      document.body.style.overflow = prevOverflow
      window.removeEventListener('keydown', onKeyDown)
    }
  }, [isOpen, onClose])

  if (!isOpen) return null

  return (
    <div className="fixed inset-0 z-[100]">
      <button
        type="button"
        onClick={onClose}
        className="absolute inset-0 bg-black/45"
        aria-label="Cerrar modal"
      />

      <div className="absolute inset-0 p-4 md:p-8 flex items-center justify-center">
        <section className="relative w-full max-w-6xl max-h-[92vh] bg-surface rounded-2xl border border-outline-variant/25 shadow-2xl overflow-hidden">
          <header className="px-5 md:px-6 py-4 border-b border-outline-variant/20 flex items-center justify-between gap-4">
            <h2 className="text-xl font-bold text-on-background">{title}</h2>
            <button
              type="button"
              onClick={onClose}
              className="inline-flex items-center justify-center w-9 h-9 rounded-lg border border-outline-variant/40 hover:bg-surface-container-low"
              aria-label="Cerrar"
            >
              <span className="material-symbols-outlined text-lg">close</span>
            </button>
          </header>

          <div className="overflow-y-auto max-h-[calc(92vh-74px)]">{children}</div>
        </section>
      </div>
    </div>
  )
}
