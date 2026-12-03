import React, { useState, useEffect } from 'react';

export const CookieConsentBanner: React.FC = () => {
  const [show, setShow] = useState(false);
  const [preferencesOpen, setPreferencesOpen] = useState(false);
  const [analyticsEnabled, setAnalyticsEnabled] = useState(true);

  useEffect(() => {
    const consent = localStorage.getItem('nourishlink_cookie_consent');
    if (!consent) {
      const timer = setTimeout(() => setShow(true), 1200);
      return () => clearTimeout(timer);
    }
  }, []);

  const handleAcceptAll = () => {
    localStorage.setItem('nourishlink_cookie_consent', 'all');
    setShow(false);
  };

  const handleEssentialOnly = () => {
    localStorage.setItem('nourishlink_cookie_consent', 'essential');
    setShow(false);
  };

  if (!show) return null;

  return (
    <div
      aria-label="Cookie and data preferences"
      className="fixed bottom-0 left-0 w-full z-50 p-4 sm:p-5 bg-white/95 dark:bg-[#131b2e]/95 backdrop-blur-md border-t border-[#bccac0]/30 shadow-2xl animate-in slide-in-from-bottom duration-300"
    >
      <div className="max-w-6xl mx-auto flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div className="flex items-start gap-3">
          <div className="w-9 h-9 rounded-xl bg-[#006948]/10 text-[#006948] dark:bg-white/10 dark:text-[#85f8c4] flex items-center justify-center shrink-0 mt-0.5">
            <span className="material-symbols-outlined text-xl">cookie</span>
          </div>
          <div>
            <h4 className="text-xs sm:text-sm font-bold text-[#131b2e] dark:text-white">
              Data Privacy & Logistics Cookie Notice (DPDP Act 2023 / GDPR)
            </h4>
            <p className="text-xs text-[#6d7a72] dark:text-[#94a3b8] mt-0.5 leading-relaxed">
              We use essential cookies to maintain emergency dispatch session state and anonymous telemetry to optimize CVRPTW cold-chain food delivery routes. No personal profiling or third-party ad tracking is conducted.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0 self-end md:self-center">
          <button
            onClick={() => setPreferencesOpen(!preferencesOpen)}
            className="px-3 py-1.5 text-xs font-bold text-[#6d7a72] dark:text-[#94a3b8] hover:text-[#131b2e] dark:hover:text-white transition-colors cursor-pointer"
          >
            Preferences
          </button>
          <button
            onClick={handleEssentialOnly}
            className="px-3.5 py-1.5 text-xs font-bold bg-[#eaedff] dark:bg-[#1e293b] text-[#131b2e] dark:text-white rounded-lg hover:bg-[#d2d9f4] transition-colors cursor-pointer"
          >
            Essential Only
          </button>
          <button
            onClick={handleAcceptAll}
            className="px-4 py-1.5 text-xs font-bold bg-[#006948] hover:bg-[#005137] text-white rounded-lg shadow-sm transition-all cursor-pointer"
          >
            Accept All
          </button>
        </div>
      </div>

      {preferencesOpen && (
        <div className="max-w-6xl mx-auto mt-3 pt-3 border-t border-[#bccac0]/20 grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
          <div className="flex items-center justify-between p-2 rounded-lg bg-[#faf8ff] dark:bg-[#0f172a]">
            <div>
              <span className="font-bold text-[#131b2e] dark:text-white">Essential Dispatch State</span>
              <p className="text-[11px] text-[#6d7a72]">Required for GPS food routing, auth, and offline resilience.</p>
            </div>
            <span className="text-[10px] font-bold text-[#006948] dark:text-[#85f8c4] bg-[#85f8c4]/20 px-2 py-0.5 rounded">Always Active</span>
          </div>

          <div className="flex items-center justify-between p-2 rounded-lg bg-[#faf8ff] dark:bg-[#0f172a]">
            <div>
              <span className="font-bold text-[#131b2e] dark:text-white">Corridor Route Telemetry</span>
              <p className="text-[11px] text-[#6d7a72]">Anonymous vehicle heatmaps and micro-thermal decay metrics.</p>
            </div>
            <input
              type="checkbox"
              checked={analyticsEnabled}
              onChange={(e) => setAnalyticsEnabled(e.target.checked)}
              className="accent-[#006948] w-4 h-4 rounded cursor-pointer"
            />
          </div>
        </div>
      )}
    </div>
  );
};
