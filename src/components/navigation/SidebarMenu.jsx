import { NavLink, useLocation } from 'react-router-dom'
import { useState } from 'react'
import { useAuth } from '../../features/auth/auth-context'

// roles: si está definido, solo esos roles pueden ver el ítem.
// Si no está definido, es visible para todos los autenticados.
const menuItems = [
  { to: '/dashboard', label: 'General', icon: 'dashboard' },
  {
    label: 'Registro',
    icon: 'app_registration',
    roles: ['ADMIN', 'DIRECTIVO'],
    subItems: [
      { to: '/registro/alumno', label: 'Estudiante', icon: 'school' },
      { to: '/registro/apoderado', label: 'Apoderado', icon: 'family_restroom' },
      { to: '/registro/docente', label: 'Docente', icon: 'badge' }
    ]
  },
  {
    label: 'Gestion Academica',
    icon: 'menu_book',
    subItems: [
      { to: '/academico/cursos', label: 'Cursos', icon: 'groups' },
      { to: '/academico/asignaturas', label: 'Asignaturas', icon: 'book_2' },
      { to: '/academico/malla', label: 'Malla del Curso', icon: 'account_tree' }
    ]
  },
  {
    label: 'Gestion Academica',
    icon: 'menu_book',
    subItems: [
      { to: '/academico/cursos', label: 'Cursos', icon: 'groups' },
      { to: '/academico/asignaturas', label: 'Asignaturas', icon: 'book_2' },
      { to: '/academico/malla', label: 'Malla del Curso', icon: 'account_tree' },
    ]
  },
  { to: '/asistencia', label: 'Toma de Asistencia', icon: 'fact_check' },
  { to: '/calificaciones', label: 'Libro de Calificaciones', icon: 'menu_book' },
  { to: '/registro/gestion-docentes', label: 'Gestión Docentes', icon: 'manage_accounts', roles: ['ADMIN'] },
  { to: '/auditoria', label: 'Auditoria', icon: 'history', roles: ['ADMIN'] },
  { to: '/configuracion', label: 'Configuracion', icon: 'settings', roles: ['ADMIN'] },
]

export default function SidebarMenu({ onLogout }) {
  const [registroOpen, setRegistroOpen] = useState(false)
  const [academicoOpen, setAcademicoOpen] = useState(false)
  const location = useLocation()
  const { role } = useAuth()

  // Filtrar ítems según el rol del usuario
  const visibleItems = menuItems.filter(item =>
    !item.roles || item.roles.includes(role)
  )
  const isRegistroActive = location.pathname.startsWith('/registro')
  const isAcademicoActive = location.pathname.startsWith('/academico')
  const isRegistroOpen = registroOpen || isRegistroActive
  const isAcademicoOpen = academicoOpen || isAcademicoActive

  return (
    <aside className="hidden md:flex h-screen w-72 left-0 sticky bg-[#efefff] dark:bg-slate-900 flex-col py-8 z-50 shrink-0">
      <div className="px-8 mb-12">
        <h1 className="font-bold text-[#232c51] dark:text-white text-xl">CRUISE Pro</h1>
        <p className="text-xs text-on-surface-variant font-medium uppercase tracking-wider">ADMINISTRACION ACADEMICA</p>
      </div>

      <nav className="flex-1 space-y-2">
        {visibleItems.map((item) => {
          if (item.subItems) {
            const isRegistroMenu = item.label === 'Registro'
            const isMenuOpen = isRegistroMenu ? isRegistroOpen : isAcademicoOpen
            const isMenuActive = isRegistroMenu ? isRegistroActive : isAcademicoActive

            return (
              <div key={item.label}>
                <button
                  onClick={() =>
                    isRegistroMenu
                      ? setRegistroOpen((prev) => !prev)
                      : setAcademicoOpen((prev) => !prev)
                  }
                  className={`w-full flex items-center justify-between px-6 py-3 transition-all duration-300 ease-in-out ${
                    isMenuActive && !isMenuOpen
                      ? 'text-[#0058ba] dark:text-blue-400 font-semibold bg-[#ffffff]/60 dark:bg-slate-800/60 rounded-r-full'
                      : 'text-[#505a81] dark:text-slate-400 hover:bg-[#d5dbff]/50 dark:hover:bg-slate-800/50'
                  }`}
                >
                  <div className="flex items-center gap-4">
                    <span className="material-symbols-outlined">{item.icon}</span>
                    <span className="text-sm font-manrope">{item.label}</span>
                  </div>
                  <span 
                    className="material-symbols-outlined text-sm transition-transform duration-300" 
                    style={{ transform: isMenuOpen ? 'rotate(180deg)' : 'rotate(0deg)' }}
                  >
                    expand_more
                  </span>
                </button>
                <div 
                  className={`overflow-hidden transition-all duration-300 ease-in-out ${
                    isMenuOpen ? 'max-h-52 opacity-100 mt-2 mb-2' : 'max-h-0 opacity-0'
                  }`}
                >
                  <div className="flex flex-col space-y-1 pl-12 pr-4">
                    {item.subItems.map(subItem => (
                      <NavLink
                        key={subItem.to}
                        to={subItem.to}
                        className={({ isActive }) =>
                          isActive
                            ? 'flex items-center gap-3 bg-[#ffffff] dark:bg-slate-800 text-[#0058ba] dark:text-blue-400 font-semibold rounded-xl shadow-sm px-4 py-2.5 transition-all duration-300 ease-in-out text-sm'
                            : 'flex items-center gap-3 text-[#505a81] dark:text-slate-400 px-4 py-2.5 hover:bg-[#d5dbff]/50 dark:hover:bg-slate-800/50 rounded-xl transition-all duration-300 ease-in-out text-sm'
                        }
                      >
                        <span className="material-symbols-outlined text-[18px]">{subItem.icon}</span>
                        <span>{subItem.label}</span>
                      </NavLink>
                    ))}
                  </div>
                </div>
              </div>
            )
          }

          return (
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
          )
        })}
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


