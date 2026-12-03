import React, { useState, useEffect } from 'react';

interface OfflineBannerProps {
  isSimulatedOffline?: boolean;
  onClearSimulatedOffline?: () => void;
}

export const OfflineBanner: React.FC<OfflineBannerProps> = ({
  isSimulatedOffline = false,
  onClearSimulatedOffline,
}) => {
  const [isOnline, setIsOnline] = useState(navigator.onLine);

  useEffect(() => {
    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  const showBanner = !isOnline || isSimulatedOffline;

  if (!showBanner) return null;

  return (
    <aside
      aria-label="Network status banner"
      className="fixed top-0 left-0 w-full z-60 bg-amber-600 text-white px-4 py-1.5 text-xs font-semibold flex items-center justify-between shadow-md animate-in slide-in-from-top duration-200"
    >
      <div className="flex items-center gap-2 max-w-7xl mx-auto">
        <span className="material-symbols-outlined text-base animate-pulse">
          wifi_off
        </span>
        <span>
          <strong>Field Offline Mode:</strong> {isSimulatedOffline ? 'Simulated Field Outage' : 'Internet connection lost'}. Operating on local encrypted cache. Food rescue logs will sync once connected.
        </span>
      </div>

      {isSimulatedOffline && onClearSimulatedOffline && (
        <button
          onClick={onClearSimulatedOffline}
          className="text-[11px] px-2 py-0.5 bg-white/20 hover:bg-white/30 rounded font-bold transition-colors cursor-pointer"
        >
          Restore Online
        </button>
      )}
    </aside>
  );
};
