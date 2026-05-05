import { useNavigate } from 'react-router-dom'
import LoginMFAScreen from '../../LoginMFAScreen'
import { useAuth } from '../../features/auth/auth-context'

export default function LoginPage() {
  const navigate = useNavigate()
  const { login } = useAuth()

  const handleLogin = async ({ email, password }) => {
    const result = await login({ email, password })
    navigate(result?.mfa_required === false ? '/dashboard' : '/mfa')
  }

  return (
    <LoginMFAScreen
      mode="login"
      onLogin={handleLogin}
      onGoToSignup={() => navigate('/registro')}
    />
  )
}
