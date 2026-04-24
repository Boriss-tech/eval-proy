import { Outlet, useNavigate } from 'react-router-dom'
import { useAuth } from '../../features/auth/auth-context'
import SidebarMenu from '../navigation/SidebarMenu'

export default function PrivateLayout() {
  const navigate = useNavigate()
  const { logout } = useAuth()

  const handleLogout = () => {
    logout()
    navigate('/login')
  }

  return (
    <div className="min-h-screen bg-surface flex">
      <SidebarMenu onLogout={handleLogout} />
      <div className="flex-1 min-h-screen overflow-hidden">
        <Outlet />
      </div>
    </div>
  )
}
