import { useState } from 'react'

export default function MfaScreen({ challenge, onBack, onVerify }) {
  const [pin, setPin] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const handleSubmit = async (event) => {
    event.preventDefault()
    setError('')

    if (!/^\d{6}$/.test(pin)) {
      setError('Ingresa un PIN de 6 digitos.')
      return
    }

    try {
      setLoading(true)
      await onVerify({ pin })
    } catch (verifyError) {
      setError(verifyError.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="bg-background text-on-background font-body min-h-screen flex items-center justify-center p-6">
      <div className="w-full max-w-md bg-surface rounded-3xl shadow-xl border border-outline-variant/20 p-8 space-y-6">
        <div className="text-center">
          <h2 className="text-3xl font-bold tracking-tight">Verificacion MFA</h2>
          <p className="text-on-surface-variant mt-2">
            Ingresa el PIN de 6 digitos enviado al correo <span className="font-bold">{challenge?.email}</span>
          </p>
          {challenge?.pinPreview && (
            <p className="mt-3 text-xs text-primary font-semibold">
              PIN de prueba (dev): {challenge.pinPreview}
            </p>
          )}
        </div>

        <form className="space-y-4" onSubmit={handleSubmit}>
          <input
            className="w-full bg-surface-container-lowest border border-outline-variant/40 rounded-xl py-4 px-4 text-on-background text-center text-2xl tracking-[0.35em] focus:ring-2 focus:ring-primary focus:border-primary transition-all"
            inputMode="numeric"
            maxLength={6}
            onChange={(event) => setPin(event.target.value.replace(/\D/g, ''))}
            placeholder="000000"
            value={pin}
          />

          {error && (
            <p className="text-sm text-error font-semibold text-center">{error}</p>
          )}

          <button
            className="w-full bg-primary hover:bg-primary-dim text-on-primary py-4 rounded-xl font-bold shadow-lg shadow-primary/20 transition-all active:scale-95"
            disabled={loading}
            type="submit"
          >
            {loading ? 'Verificando...' : 'Validar PIN'}
          </button>
        </form>

        <button
          className="w-full bg-transparent border border-outline-variant/40 hover:bg-surface-container-low text-on-background py-3 rounded-xl font-semibold transition-colors"
          onClick={onBack}
          type="button"
        >
          Volver al login
        </button>
      </div>
    </div>
  )
}
