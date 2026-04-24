import { useNavigate } from 'react-router-dom'
import SignUpUpdatedScreen from '../../SignUpUpdatedScreen'
import { useAuth } from '../../features/auth/auth-context'

export default function SignUpPage() {
  const navigate = useNavigate()
  const { isAuthenticated } = useAuth()

  const handleToggleMode = (mode) => {
    if (mode === 'registroAlumno') {
      navigate(isAuthenticated ? '/registro/alumno' : '/login')
      return
    }

    navigate('/login')
  }

  return <SignUpUpdatedScreen onToggleMode={handleToggleMode} />
}
