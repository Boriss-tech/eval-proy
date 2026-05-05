import { NavLink } from 'react-router-dom'

const menuItems = [
  { to: '/dashboard', label: 'General', icon: 'dashboard' },
  { to: '/registro/alumno', label: 'Registro Estudiante', icon: 'school' },
  { to: '/registro/apoderado', label: 'Registro Apoderado', icon: 'family_restroom' },
  { to: '/asistencia', label: 'Toma de Asistencia', icon: 'fact_check' },
  { to: '/calificaciones', label: 'Libro de Calificaciones', icon: 'menu_book' },
  { to: '/auditoria', label: 'Auditoria', icon: 'history' },
  { to: '/configuracion', label: 'Configuracion', icon: 'settings' },
]

export default function SidebarMenu({ onLogout }) {
  return (
    <aside className="hidden md:flex h-screen w-72 left-0 sticky bg-[#efefff] dark:bg-slate-900 flex-col py-8 z-50 shrink-0">
      <div className="px-8 mb-12">
        <h1 className="font-bold text-[#232c51] dark:text-white text-xl">CRUISE Pro</h1>
        <p className="text-xs text-on-surface-variant font-medium uppercase tracking-wider">ADMINISTRACION ACADEMICA</p>
      </div>

      <nav className="flex-1 space-y-2">
        {menuItems.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            className={({ isActive }) =>
              isActive
                ? 'flex items-center gap-4 bg-[#ffffff] dark:bg-slate-800 text-[#0058ba] dark:text-blue-400 font-semibold rounded-r-full shadow-sm px-6 py-3 transition-all duration-300 ease-in-out'
                : 'flex items-center gap-4 text-[#505a81] dark:text-slate-400 px-6 py-3 hover:bg-[#d5dbff]/50 dark:hover:bg-slate-800/50 transition-all duration-300 ease-in-out'
            }
          >
            <span className="material-symbols-outlined">{item.icon}</span>
            <span className="text-sm font-manrope">{item.label}</span>
          </NavLink>
        ))}
      </nav>

      <div className="px-6 mt-auto">
        <button
          onClick={onLogout}
          className="w-full bg-primary text-on-primary py-3 px-4 rounded-xl font-semibold flex items-center justify-center gap-2 transition-all hover:opacity-90 active:scale-95 shadow-lg shadow-primary/20"
          type="button"
        >
          <span className="material-symbols-outlined text-lg">logout</span>
          <span className="text-sm">Cerrar Sesion</span>
        </button>
      </div>
    </aside>
  )
}
