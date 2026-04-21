export default function WelcomeScreen({ onToggleMode, user }) {
  const handleLogout = () => {
    if (onToggleMode) onToggleMode('login')
  }

  return (
    <div className="bg-background text-on-background font-body min-h-screen flex items-center justify-center selection:bg-primary-container selection:text-on-primary-container">
      <div className="bg-surface p-12 rounded-3xl shadow-xl flex flex-col items-center gap-6 max-w-md w-full text-center border border-outline-variant/20">
        <div className="w-20 h-20 bg-primary flex items-center justify-center rounded-2xl shadow-xl">
          <span className="material-symbols-outlined text-on-primary text-5xl">celebration</span>
        </div>
        <div>
          <h1 className="text-4xl font-extrabold text-on-background tracking-tight mb-2">¡Bienvenido!</h1>
          <p className="text-on-surface-variant text-lg">Has ingresado exitosamente.</p>
          {user?.nombre && (
            <p className="text-sm text-outline mt-2">Sesion iniciada: {user.nombre}</p>
          )}
        </div>
        <button 
          onClick={handleLogout}
          className="w-full bg-primary hover:bg-primary-dim text-on-primary py-4 rounded-xl font-bold shadow-lg shadow-primary/20 transition-all active:scale-95 flex items-center justify-center gap-2 mt-4"
        >
          Cerrar Sesión
          <span className="material-symbols-outlined text-xl">logout</span>
        </button>
      </div>
    </div>
  )
}
