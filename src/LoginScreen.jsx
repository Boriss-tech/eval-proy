import { useState } from 'react'

export default function LoginScreen({ onLogin, onToggleMode }) {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')

    try {
      setLoading(true)
      await onLogin({ email, password })
    } catch (loginError) {
      setError(loginError.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="bg-background text-on-background font-body min-h-full flex flex-col selection:bg-primary-container selection:text-on-primary-container">
      <main className="flex-1 flex flex-col md:flex-row">
        {/* Brand Side (Left) */}
        <section className="hidden md:flex md:w-1/2 lg:w-[55%] relative bg-on-background overflow-hidden items-center justify-center">
          <div className="absolute inset-0 z-0 opacity-60">
            <img
              alt="abstract deep blue waves"
              className="w-full h-full object-cover"
              src="https://lh3.googleusercontent.com/aida-public/AB6AXuCocVwgs6zodm0NW1qWrJqPG5h-hE66xfgkQ6RzO23JhBY4lSh6wHIYR0H1Bc46iiJlDnm6nRGhMRB-GnoLmkVUzDqSVnyUwVgO_uxhs2c2vKU1DUQfq_vKGeLy7JIig7AGSZU6P_jyj92T4rdKgJ8Kdyct-f3KdYHImJQZo52xBa3-ocrhxmaakeqaTZz0tp7W0tnohJFv1UWEprY_o9nQS6oHZPgC3VOrwtY7nJS9cKJ8nDuvZuL9opB4Pne11dP3z21z1PZd3Gs"
            />
          </div>
          <div className="relative z-10 p-8 lg:p-16 flex flex-col items-start gap-6">
            <div className="flex items-center gap-4 group">
              <div className="w-16 h-16 bg-primary flex items-center justify-center rounded-2xl shadow-xl transition-transform duration-500 group-hover:scale-110">
                <span className="material-symbols-outlined text-on-primary text-4xl">auto_awesome</span>
              </div>
              <div className="flex flex-col">
                <span className="text-4xl font-extrabold tracking-tighter text-surface-container-lowest font-headline">ELBOR2i</span>
                <span className="text-primary-fixed font-medium tracking-widest text-xs uppercase">gestor digital</span>
              </div>
            </div>
            <div className="max-w-md">
              <h1 className="text-4xl lg:text-5xl 2xl:text-6xl font-bold text-surface-container-lowest leading-tight mb-4 lg:mb-6">
                Entra a una nueva&nbsp;<span className="text-primary-fixed">experiencia.</span>
              </h1>
              <p className="text-lg text-outline-variant leading-relaxed opacity-90">
                Adéntrate en el santuario de la ingeniería, precisión y el diseño editorial. Tu mundo digital, refinado.
              </p>
            </div>
          </div>
          <div className="absolute bottom-12 right-12 bg-glass p-6 rounded-2xl border border-white/10 max-w-xs">
            <div className="flex items-center gap-3 mb-2">
              <span className="material-symbols-outlined text-primary">verified</span>
              <span className="text-on-background font-bold text-sm">Certificación Borincho CRUISE</span>
            </div>
            <p className="text-on-surface-variant text-xs leading-relaxed">
              Diseñado para creadores que exigen una funcionalidad de alta gama sin renunciar a la esencia estética.
            </p>
          </div>
        </section>

        {/* Login Side (Right) */}
        <section className="w-full md:w-1/2 lg:w-[45%] flex items-center justify-center p-6 md:p-8 lg:p-12 bg-surface">
          <div className="w-full max-w-md flex flex-col gap-6 lg:gap-8 my-auto">
            <div className="md:hidden flex flex-col items-center gap-2 mb-2 lg:mb-4">
              <div className="w-12 h-12 bg-primary flex items-center justify-center rounded-xl shadow-lg">
                <span className="material-symbols-outlined text-on-primary text-2xl">auto_awesome</span>
              </div>
              <span className="text-2xl font-extrabold tracking-tighter text-on-background font-headline">ELBOD2i</span>
            </div>

            <div className="flex flex-col gap-2">
              <h2 className="text-3xl font-bold text-on-background tracking-tight">Bienvenido a ELBOR2i</h2>
              <p className="text-on-surface-variant">Accede a tu Dashboard para comenzar tu viaje</p>
            </div>

            <form className="flex flex-col gap-6" onSubmit={handleSubmit}>
              <div className="flex flex-col gap-2">
                <label className="text-xs font-bold text-outline uppercase tracking-widest" htmlFor="email">Email</label>
                <div className="relative group">
                  <span className="absolute left-4 top-1/2 -translate-y-1/2 material-symbols-outlined text-on-surface-variant group-focus-within:text-primary transition-colors">mail</span>
                  <input className="w-full bg-surface-container-lowest border border-outline-variant/40 rounded-xl py-4 pl-12 pr-4 text-on-background focus:ring-2 focus:ring-primary focus:border-primary transition-all placeholder:text-outline-variant/60" id="email" placeholder="name@company.com" type="email" required value={email} onChange={(e) => setEmail(e.target.value)} />
                </div>
              </div>
              <div className="flex flex-col gap-2">
                <label className="text-xs font-bold text-outline uppercase tracking-widest" htmlFor="password">contraseña</label>
                <div className="relative group">
                  <span className="absolute left-4 top-1/2 -translate-y-1/2 material-symbols-outlined text-on-surface-variant group-focus-within:text-primary transition-colors">lock</span>
                  <input className="w-full bg-surface-container-lowest border border-outline-variant/40 rounded-xl py-4 pl-12 pr-12 text-on-background focus:ring-2 focus:ring-primary focus:border-primary transition-all placeholder:text-outline-variant/60" id="password" placeholder="••••••••" type={showPassword ? "text" : "password"} required value={password} onChange={(e) => setPassword(e.target.value)} />
                  <button className="absolute right-4 top-1/2 -translate-y-1/2 text-on-surface-variant hover:text-primary" type="button" onClick={() => setShowPassword(!showPassword)}>
                    <span className="material-symbols-outlined">{showPassword ? "visibility_off" : "visibility"}</span>
                  </button>
                </div>
                <div className="flex justify-end">
                  <a className="text-xs font-semibold text-primary hover:underline" href="#">Olvidaste tu contraseña?</a>
                </div>
              </div>
              {error && (
                <p className="text-sm text-error font-semibold">{error}</p>
              )}
              <button className="w-full bg-primary hover:bg-primary-dim text-on-primary py-4 rounded-xl font-bold shadow-lg shadow-primary/20 transition-all active:scale-95 flex items-center justify-center gap-2" disabled={loading}>
                {loading ? 'Validando...' : 'Login'}
                <span className="material-symbols-outlined text-xl">arrow_forward</span>
              </button>
            </form>

            <div className="flex flex-col gap-4">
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

            <p className="text-center text-on-surface-variant text-sm mt-4">Recien comienzas?
              <button onClick={onToggleMode} className="ml-1 text-primary font-bold hover:underline group inline-flex items-center gap-1 bg-transparent border-none cursor-pointer">
                Registrate
                <span className="material-symbols-outlined text-base group-hover:translate-x-1 transition-transform">trending_flat</span>
              </button>
            </p>
          </div>
        </section>
      </main>
    </div>
  )
}
