import { useState } from 'react';
import LoginScreen from './LoginScreen';
import SignUpScreen from './SignUpScreen';
import WelcomeScreen from './WelcomeScreen';

function App() {
  const [currentMode, setCurrentMode] = useState('login'); // 'login', 'signup' or 'welcome'

  const toggleMode = (mode) => {
    if (typeof mode === 'string') {
      setCurrentMode(mode);
    } else {
      setCurrentMode(prevMode => prevMode === 'login' ? 'signup' : 'login');
    }
  };

  return (
    <div className="w-screen h-screen overflow-hidden relative bg-surface">
      <div 
        className={`absolute inset-0 w-screen h-screen transition-transform duration-700 ease-in-out overflow-y-auto overflow-x-hidden ${
          currentMode === 'login' ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <LoginScreen onToggleMode={toggleMode} />
      </div>
      
      <div 
        className={`absolute inset-0 w-screen h-screen transition-transform duration-700 ease-in-out overflow-y-auto overflow-x-hidden ${
          currentMode === 'signup' ? 'translate-x-0' : 'translate-x-full'
        }`}
      >
        <SignUpScreen onToggleMode={toggleMode} />
      </div>

      <div 
        className={`absolute inset-0 w-screen h-screen transition-transform duration-700 ease-in-out overflow-y-auto overflow-x-hidden ${
          currentMode === 'welcome' ? 'translate-x-0' : 'translate-x-full'
        }`}
      >
        <WelcomeScreen onToggleMode={toggleMode} />
      </div>
    </div>
  );
}

export default App;
