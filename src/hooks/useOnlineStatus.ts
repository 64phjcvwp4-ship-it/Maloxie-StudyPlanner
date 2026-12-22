import { useEffect, useState } from 'react';

export function useOnlineStatus() {
  const [isOnline, setIsOnline] = useState(
    typeof navigator !== 'undefined' ? navigator.onLine : true
  );
  const [offlineReady, setOfflineReady] = useState(
    typeof window !== 'undefined' ? Boolean(window.__maloxieOfflineReady) : false
  );

  useEffect(() => {
    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);
    const handleOfflineReady = () => setOfflineReady(true);

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);
    window.addEventListener('maloxie:offline-ready', handleOfflineReady);

    if ('serviceWorker' in navigator) {
      void navigator.serviceWorker
        .getRegistration()
        .then((reg) => {
          if (reg?.active) {
            setOfflineReady(true);
          }
        })
        .catch(() => {
          // Ignore SW access errors in restricted sandboxes
        });
    }

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
      window.removeEventListener('maloxie:offline-ready', handleOfflineReady);
    };
  }, []);

  return { isOnline, offlineReady };
}
