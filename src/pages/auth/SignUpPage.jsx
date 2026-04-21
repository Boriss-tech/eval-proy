import { useNavigate } from 'react-router-dom'
import SignUpScreen from '../../SignUpScreen'

export default function SignUpPage() {
  const navigate = useNavigate()

  return <SignUpScreen onToggleMode={() => navigate('/login')} />
}
