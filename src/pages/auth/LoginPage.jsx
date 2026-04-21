import { useNavigate } from 'react-router-dom'
import LoginScreen from '../../LoginScreen'
import { useAuth } from '../../features/auth/auth-context'

export default function LoginPage() {
  const navigate = useNavigate()
  const { login } = useAuth()

  const handleLogin = async ({ email, password }) => {
    await login({ email, password })
    navigate('/mfa')
  }

  return (
    <LoginScreen
      onLogin={handleLogin}
      onToggleMode={() => navigate('/registro')}
    />
  )
}
