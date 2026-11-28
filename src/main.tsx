import {createRoot} from 'react-dom/client';
import {registerSW} from 'virtual:pwa-register';
import App from './App.tsx';
import './index.css';

try {
  registerSW({
    immediate: true,
    onRegisterError() {
      // Gracefully ignore SW registration errors in sandboxed/iframe preview environments
    },
  });
} catch {
  // Gracefully ignore SW errors
}

createRoot(document.getElementById('root')!).render(<App />);
