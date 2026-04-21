import { useNavigate } from 'react-router-dom'
import WelcomeScreen from '../../WelcomeScreen'
import { useAuth } from '../../features/auth/auth-context'

export default function DashboardPage() {
  const navigate = useNavigate()
  const { user, logout } = useAuth()

  const handleLogout = () => {
    logout()
    navigate('/login')
  }

  return <WelcomeScreen onToggleMode={handleLogout} user={user} />
}
