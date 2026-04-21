import { useNavigate } from 'react-router-dom'
import MfaScreen from '../../MfaScreen'
import { useAuth } from '../../features/auth/auth-context'

export default function MfaPage() {
  const navigate = useNavigate()
  const { challenge, verifyMfa, clearChallenge } = useAuth()

  const handleVerify = async ({ pin }) => {
    await verifyMfa({ pin })
    navigate('/dashboard')
  }

  const handleBack = () => {
    clearChallenge()
    navigate('/login')
  }

  return (
    <MfaScreen
      challenge={challenge}
      onBack={handleBack}
      onVerify={handleVerify}
    />
  )
}
