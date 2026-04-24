import { useState } from 'react';
import LoginMFAScreen from './LoginMFAScreen';
import SignUpUpdatedScreen from './SignUpUpdatedScreen';
import RegistroAlumnoScreen from './RegistroAlumnoScreen';
import RegistroApoderadoScreen from './RegistroApoderadoScreen';

export default function App() {
  const [currentMode, setCurrentMode] = useState('loginmfa');

  return (
    <div className="relative w-full min-h-screen overflow-hidden bg-surface">
      {/* Login / MFA Screen */}
      <div 
        className={`absolute inset-0 w-full h-full transition-transform duration-700 ease-in-out ${
          currentMode === 'loginmfa' ? 'translate-x-0' : (
            currentMode === 'signupupdated' ? '-translate-x-full' : '-translate-x-full'
          )
        }`}
      >
        <LoginMFAScreen onToggleMode={setCurrentMode} />
      </div>

      {/* SignUp Updated Screen */}
      <div 
        className={`absolute inset-0 w-full h-full transition-transform duration-700 ease-in-out ${
          currentMode === 'signupupdated' ? 'translate-x-0' : (
            currentMode === 'loginmfa' ? 'translate-x-full' : 'translate-x-full'
          )
        }`}
      >
        <SignUpUpdatedScreen onToggleMode={setCurrentMode} />
      </div>

      {/* Registro Alumno Screen */}
      <div 
        className={`absolute inset-0 w-full h-full transition-transform duration-700 ease-in-out ${
          currentMode === 'registroAlumno' ? 'translate-x-0' : (
            currentMode === 'loginmfa' || currentMode === 'signupupdated' ? 'translate-x-full' : '-translate-x-full'
          )
        }`}
      >
        {['registroAlumno', 'registroApoderado'].includes(currentMode) && <RegistroAlumnoScreen onToggleMode={setCurrentMode} />}
      </div>

      {/* Registro Apoderado Screen */}
      <div 
        className={`absolute inset-0 w-full h-full transition-transform duration-700 ease-in-out ${
          currentMode === 'registroApoderado' ? 'translate-x-0' : 'translate-x-full'
        }`}
      >
        {['registroAlumno', 'registroApoderado'].includes(currentMode) && <RegistroApoderadoScreen onToggleMode={setCurrentMode} />}
      </div>
    </div>
  );
}
