import { useRef, useState } from 'react'

export default function LoginMFAScreen({
  mode = 'login',
  challenge = null,
  onLogin,
  onVerify,
  onBackToLogin,
  onGoToSignup,
}) {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [mfaCode, setMfaCode] = useState(['', '', '', '', '', ''])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const inputRef0 = useRef(null)
  const inputRef1 = useRef(null)
  const inputRef2 = useRef(null)
  const inputRef3 = useRef(null)
  const inputRef4 = useRef(null)
  const inputRef5 = useRef(null)
  const inputRefs = [inputRef0, inputRef1, inputRef2, inputRef3, inputRef4, inputRef5]

  const showMFA = mode === 'mfa'

  const handleMfaInput = (index, value) => {
    if (!/^\d*$/.test(value)) return

    const newCode = [...mfaCode]
    newCode[index] = value
    setMfaCode(newCode)

    if (value && index < 5) {
      inputRefs[index + 1].current?.focus()
    }
  }

  const handleMfaKeyDown = (index, e) => {
    if (e.key === 'Backspace' && !mfaCode[index] && index > 0) {
      inputRefs[index - 1].current?.focus()
    }
  }

  const handleLoginSubmit = async (event) => {
    event.preventDefault()
    if (!onLogin) return

    try {
      setLoading(true)
      setError('')
      await onLogin({ email, password })
    } catch (loginError) {
      setError(loginError.message)
    } finally {
      setLoading(false)
    }
  }

  const handleVerify = async () => {
    const code = mfaCode.join('')
    if (code.length === 6) {
      try {
        setLoading(true)
        setError('')
        await onVerify?.({ pin: code })
      } catch (verifyError) {
        setError(verifyError.message)
      } finally {
        setLoading(false)
      }
    } else {
      setError('Por favor complete el codigo de 6 digitos.')
    }
  }

  return (
    <>
      <main className="min-h-[1024px] flex flex-col md:flex-row">
        {/* Brand Side (Left) */}
        <section className="hidden md:flex md:w-1/2 lg:w-[55%] relative bg-on-background overflow-hidden items-center justify-center">
          <div className="absolute inset-0 z-0 opacity-60">
            <img alt="abstract deep blue waves" className="w-full h-full object-cover" src="https://lh3.googleusercontent.com/aida-public/AB6AXuCocVwgs6zodm0NW1qWrJqPG5h-hE66xfgkQ6RzO23JhBY4lSh6wHIYR0H1Bc46iiJlDnm6nRGhMRB-GnoLmkVUzDqSVnyUwVgO_uxhs2c2vKU1DUQfq_vKGeLy7JIig7AGSZU6P_jyj92T4rdKgJ8Kdyct-f3KdYHImJQZo52xBa3-ocrhxmaakeqaTZz0tp7W0tnohJFv1UWEprY_o9nQS6oHZPgC3VOrwtY7nJS9cKJ8nDuvZuL9opB4Pne11dP3z21z1PZd3Gs" />
          </div>
          <div className="relative z-10 p-12 lg:p-24 flex flex-col items-start gap-8">
            {/* Branding Container */}
            <div className="flex items-center gap-4 group">
              <div className="w-16 h-16 bg-primary flex items-center justify-center rounded-2xl shadow-xl transition-transform duration-500 group-hover:scale-110">
                <span className="material-symbols-outlined text-on-primary text-4xl" data-icon="auto_awesome">auto_awesome</span>
              </div>
              <div className="flex flex-col">
                <span className="text-4xl font-extrabold tracking-tighter text-surface-container-lowest font-headline">EVAL PROY</span>
                <span className="text-primary-fixed font-medium tracking-widest text-xs uppercase">Gestor de Proyectos</span>
              </div>
            </div>
            <div className="max-w-md">
              <h1 className="text-5xl lg:text-6xl font-bold text-surface-container-lowest leading-tight mb-6">
                Entra a una nueva&nbsp;<span className="text-primary-fixed">experiencia.</span>
              </h1>
              <p className="text-lg text-outline-variant leading-relaxed opacity-90"><br /></p>
            </div>
          </div>
        </section>
        {/* Login Side (Right) */}
        <section className="w-full md:w-1/2 lg:w-[45%] flex items-center justify-center p-6 md:p-12 lg:p-24 bg-surface">
          <div className="w-full max-w-md flex flex-col gap-10">
            {/* Mobile Logo (Visible only on mobile) */}
            <div className="md:hidden flex flex-col items-center gap-2 mb-4">
              <div className="w-12 h-12 bg-primary flex items-center justify-center rounded-xl shadow-lg">
                <span className="material-symbols-outlined text-on-primary text-2xl" data-icon="auto_awesome">auto_awesome</span>
              </div>
              <span className="text-2xl font-extrabold tracking-tighter text-on-background font-headline">EVAL PROY</span>
            </div>
            {/* Header Content */}
            <div className="flex flex-col gap-2" id="header-content">
              <h2 className="text-3xl font-bold text-on-background tracking-tight">Bienvenido a EVAL PROY</h2>
              <p className="text-on-surface-variant">Accede a tu Dashboard para comenzar tu viaje</p>
            </div>
            {/* Container for Swapping Views */}
            <div className="relative overflow-hidden" id="auth-view-container">
              {/* Login Form View */}
              {!showMFA && (
                <div id="login-form-container" className="animate-in fade-in slide-in-from-top-2">
                  <form className="flex flex-col gap-6" id="login-form" onSubmit={handleLoginSubmit}>
                    <div className="flex flex-col gap-2">
                      <label className="text-xs font-bold text-outline uppercase tracking-widest" htmlFor="email">Email</label>
                      <div className="relative group">
                        <span className="absolute left-4 top-1/2 -translate-y-1/2 material-symbols-outlined text-on-surface-variant group-focus-within:text-primary transition-colors" data-icon="mail">mail</span>
                        <input className="w-full bg-surface-container-lowest border border-outline-variant/40 rounded-xl py-4 pl-12 pr-4 text-on-background focus:ring-2 focus:ring-primary focus:border-primary transition-all placeholder:text-outline-variant/60" id="email" placeholder="name@company.com" type="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
                      </div>
                    </div>
                    <div className="flex flex-col gap-2">
                      <label className="text-xs font-bold text-outline uppercase tracking-widest" htmlFor="password">contraseña</label>
                      <div className="relative group">
                        <span className="absolute left-4 top-1/2 -translate-y-1/2 material-symbols-outlined text-on-surface-variant group-focus-within:text-primary transition-colors" data-icon="lock">lock</span>
                        <input className="w-full bg-surface-container-lowest border border-outline-variant/40 rounded-xl py-4 pl-12 pr-12 text-on-background focus:ring-2 focus:ring-primary focus:border-primary transition-all placeholder:text-outline-variant/60" id="password" placeholder="••••••••" type={showPassword ? 'text' : 'password'} value={password} onChange={(e) => setPassword(e.target.value)} required />
                        <button className="absolute right-4 top-1/2 -translate-y-1/2 text-on-surface-variant hover:text-primary" type="button" onClick={() => setShowPassword((prev) => !prev)} aria-label={showPassword ? 'Ocultar contraseña' : 'Mostrar contraseña'}>
                          <span className="material-symbols-outlined">{showPassword ? 'visibility_off' : 'visibility'}</span>
                        </button>
                      </div>
                      <div className="flex justify-end">
                        <a className="text-xs font-semibold text-primary hover:underline" href="#">Olvidaste tu contraseña?</a>
                      </div>
                    </div>
                    {/* Primary Action */}
                    {error && (
                      <p className="text-sm text-error font-semibold">{error}</p>
                    )}
                    <button className="w-full bg-primary hover:bg-primary-dim text-on-primary py-4 rounded-xl font-bold shadow-lg shadow-primary/20 transition-all active:scale-95 flex items-center justify-center gap-2" id="login-btn" type="submit" disabled={loading}>
                      {loading ? 'Validando...' : 'Login'}
                      <span className="material-symbols-outlined text-xl" data-icon="arrow_forward">arrow_forward</span>
                    </button>
                  </form>
                </div>
              )}

              {/* MFA View */}
              {showMFA && (
                <div id="mfa-section" className="animate-in fade-in slide-in-from-bottom-2">
                  <div className="flex flex-col gap-8">
                    <div className="flex flex-col gap-3 text-center">
                      <div className="mx-auto w-16 h-16 bg-surface-container-high rounded-full flex items-center justify-center mb-2">
                        <span className="material-symbols-outlined text-primary text-3xl" data-icon="shield_person">shield_person</span>
                      </div>
                      <h3 className="text-2xl font-bold text-on-background">Verifica tu identidad</h3>
                      <p className="text-sm text-on-surface-variant leading-relaxed px-2">
                        Hemos enviado un codigo de seguridad de 6 digitos a su correo electronico <strong>{challenge?.email}</strong>. Ingreselo a continuacion.
                      </p>
                      {challenge?.pinPreview && (
                        <p className="text-xs font-semibold text-primary">PIN de prueba (dev): {challenge.pinPreview}</p>
                      )}
                    </div>
                    <div className="flex justify-between gap-2 sm:gap-3" id="mfa-inputs-group">
                      {mfaCode.map((digit, idx) => (
                        <input
                          key={idx}
                          ref={inputRefs[idx]}
                          value={digit}
                          onChange={(e) => handleMfaInput(idx, e.target.value)}
                          onKeyDown={(e) => handleMfaKeyDown(idx, e)}
                          className="mfa-input w-12 h-14 sm:w-14 sm:h-16 text-center text-2xl font-bold bg-surface-container-lowest border border-outline-variant/40 rounded-xl focus:ring-2 focus:ring-primary focus:border-primary transition-all"
                          inputMode="numeric"
                          maxLength="1"
                          pattern="[0-9]*"
                          type="text"
                        />
                      ))}
                    </div>
                    <div className="flex flex-col gap-4 items-center">
                      {error && (
                        <p className="text-sm text-error font-semibold text-center">{error}</p>
                      )}
                      <button onClick={handleVerify} className="w-full bg-primary hover:bg-primary-dim text-on-primary py-4 rounded-xl font-bold shadow-lg shadow-primary/20 transition-all active:scale-95 flex items-center justify-center gap-2" id="verify-btn" type="button" disabled={loading}>
                        {loading ? 'Verificando...' : 'Verificar Codigo'}
                      </button>
                      <button className="text-sm font-semibold text-primary hover:underline" type="button">No recibiste el código? Reenviar</button>
                      <button onClick={onBackToLogin} className="text-xs text-on-surface-variant hover:text-on-background transition-colors flex items-center gap-1" id="back-to-login" type="button">
                        <span className="material-symbols-outlined text-sm" data-icon="arrow_back">arrow_back</span>
                        Volver al inicio de sesión
                      </button>
                    </div>
                  </div>
                </div>
              )}
            </div>
            {/* Alternative Methods */}
            {!showMFA && (
              <div className="flex flex-col gap-4 mt-10" id="social-login-container">
                <div className="flex items-center gap-4">
                  <div className="h-[1px] flex-1 bg-outline-variant/20"></div>
                  <span className="text-xs font-bold text-outline uppercase tracking-widest">o continua con</span>
                  <div className="h-[1px] flex-1 bg-outline-variant/20"></div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <button className="flex items-center justify-center gap-2 p-3 bg-surface-container-lowest border border-outline-variant/20 rounded-xl hover:bg-surface-container-low transition-colors">
                    <img alt="Google" className="w-5 h-5" src="https://lh3.googleusercontent.com/aida-public/AB6AXuDnkXgQ8VJPkC_2OvFcHE-16icG0BjZTR9eirA81VgrekO1vSIXxM8fNPVkvmvW-GfA0v00rfPMS3gkcFFh420IwQKf5nbndx2FOsUmcgWV558yWUV12S8jRLKnAZjSfEiqxCzuYhXBigVFKyBN9UAuNn7FP4FNMaqtN4-EBIkv-XZjMcOAfgzznuskagr68mBvQwVOycZ0FjNqVjDzuKp-t6jUL1VTEm7RCzhiED9JzbcG3RMQIxmmzgPNSAMmmansr-rMQc9f6eM" />
                    <span className="text-sm font-bold text-on-background">Google</span>
                  </button>
                  <button className="flex items-center justify-center gap-2 p-3 bg-surface-container-lowest border border-outline-variant/20 rounded-xl hover:bg-surface-container-low transition-colors">
                    <img alt="Github" className="w-5 h-5" src="https://lh3.googleusercontent.com/aida-public/AB6AXuAFDKzFyZnsbrxAXSxKqESTs0ftS1DRXk_3DNvjpppTiXljt9Zff6iWqX99CQlEjzmVeN9icx3iPVjV3z0zKKWs9dm63bU4LPVPOFSfP1dFL2A-i5mbn4ysvi0idf5v9iS1T7NI7r7nTfl5jWvz79YWcJCuNKYmBqG1IiVEyXyOevkGgYZrwgQnyuZXJHJFr6zF-2DUa_JwH3X8h9Mm9kXlzFa554XrutFfNkunwHIYuYLhJj55xYD4tUx3PZ0iXAbs7kzO1JfnKN0" />
                    <span className="text-sm font-bold text-on-background">GitHub</span>
                  </button>
                </div>
              </div>
            )}
            {/* Footer */}
            {!showMFA && (
              <div id="footer-signup">
                <p className="text-center text-on-surface-variant text-sm mt-8">Recien comienzas?
                  <a onClick={(e) => { e.preventDefault(); onGoToSignup?.(); }} className="text-primary font-bold hover:underline cursor-pointer group inline-flex items-center gap-1">
                    Registrate
                    <span className="material-symbols-outlined text-base group-hover:translate-x-1 transition-transform" data-icon="trending_flat">trending_flat</span>
                  </a>
                </p>
              </div>
            )}
          </div>
        </section>
      </main>
    </>
  )
}
