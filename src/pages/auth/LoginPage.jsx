import { useNavigate } from 'react-router-dom'
import LoginMFAScreen from '../../LoginMFAScreen'
import { useAuth } from '../../features/auth/auth-context'

export default function LoginPage() {
  const navigate = useNavigate()
  const { login } = useAuth()

  const handleLogin = async ({ email, password }) => {
    await login({ email, password })
    navigate('/mfa')
  }

  return (
    <LoginMFAScreen
      mode="login"
      onLogin={handleLogin}
      onGoToSignup={() => navigate('/registro')}
    />
  )
}
