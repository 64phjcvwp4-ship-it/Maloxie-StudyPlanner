import { createRoot } from 'react-dom/client';
import { registerSW } from 'virtual:pwa-register';
import App from './App.tsx';
import { ErrorBoundary } from './components/ErrorBoundary.tsx';
import { FirebaseProvider } from './contexts/AuthContext.tsx';
import { LanguageProvider } from './contexts/LanguageContext.tsx';
import { LicenseProvider } from './contexts/LicenseContext.tsx';
import { LicenseGate } from './components/LicenseGate.tsx';
import './index.css';

declare global {
  interface Window {
    __maloxieOfflineReady?: boolean;
  }
}

if (typeof window !== 'undefined' && 'serviceWorker' in navigator) {
  registerSW({
    immediate: true,
    onOfflineReady() {
      window.__maloxieOfflineReady = true;
      window.dispatchEvent(new CustomEvent('maloxie:offline-ready'));
    },
    onRegisterError(err) {
      console.warn('Service worker registration skipped:', err);
    },
  });
}

createRoot(document.getElementById('root')!).render(
  <ErrorBoundary>
    <LanguageProvider>
      <LicenseProvider>
        <LicenseGate>
          <FirebaseProvider>
            <App />
          </FirebaseProvider>
        </LicenseGate>
      </LicenseProvider>
    </LanguageProvider>
  </ErrorBoundary>
);
