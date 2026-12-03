import React, { useState } from 'react';
import { ActivePortal, AdminSubTab, DonorReceiverSubTab } from '../types.ts';
import { useLanguage } from '../context/LanguageContext.tsx';

interface HeaderProps {
  activePortal: ActivePortal;
  setActivePortal: (portal: ActivePortal) => void;
  adminSubTab: AdminSubTab;
  setAdminSubTab: (tab: AdminSubTab) => void;
  donorReceiverSubTab: DonorReceiverSubTab;
  setDonorReceiverSubTab: (tab: DonorReceiverSubTab) => void;
  onOpenQuickRescue: () => void;
  onToggleNotifications: () => void;
  onOpenProfile?: () => void;
  unreadCount?: number;
  onOpenCommandPalette?: () => void;
  onOpenFaq?: () => void;
  isDarkMode?: boolean;
  onToggleDarkMode?: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  activePortal,
  setActivePortal,
  adminSubTab,
  setAdminSubTab,
  donorReceiverSubTab,
  setDonorReceiverSubTab,
  onOpenQuickRescue,
  onToggleNotifications,
  onOpenProfile,
  unreadCount = 3,
  onOpenCommandPalette,
  onOpenFaq,
  isDarkMode = false,
  onToggleDarkMode,
}) => {
  const { currentLanguageInfo, openLanguageModal, t } = useLanguage();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const adminNavItems: { id: AdminSubTab; label: string; icon: string }[] = [
    { id: 'live-hub', label: 'Live Operations Hub', icon: 'monitoring' },
    { id: 'arrhenius', label: 'Arrhenius Decay Predictor', icon: 'thermostat' },
    { id: 'cvrptw', label: 'CVRPTW Fleet Dispatch', icon: 'local_shipping' },
    { id: 'census', label: 'Community Need Census', icon: 'groups_3' },
    { id: 'impact', label: 'Impact & SDGs', icon: 'eco' },
  ];

  const communityNavItems: { id: DonorReceiverSubTab; label: string; icon: string }[] = [
    { id: 'donate', label: 'Donate Food Surplus', icon: 'volunteer_activism' },
    { id: 'receive', label: 'Receiver Hub & Inbound', icon: 'inventory_2' },
    { id: 'request-aid', label: 'Community Census & Aid', icon: 'person_pin_circle' },
    { id: 'rewards', label: 'Gamified Impact & Rewards', icon: 'military_tech' },
    { id: 'leaderboard', label: 'Community Leaderboard', icon: 'leaderboard' },
  ];

  return (
    <>
      <header className="fixed top-0 left-0 w-full z-50 bg-[#FAF6EE]/95 dark:bg-[#0e1626]/95 text-[#18221c] dark:text-[#f1f5f9] backdrop-blur-xl shadow-[0_1px_8px_rgba(0,0,0,0.05)] border-b border-[#bccac0]/30 dark:border-slate-800 transition-colors">
        {/* Top Emergency Ribbon: Amber ticker in light cream, dark amber in night mode */}
        <aside
          aria-label="Emergency hotline and statutory protection ticker"
          className="relative bg-[#FFFBEB] dark:bg-[#16130b] text-[#78350F] dark:text-[#fde68a] py-1 overflow-hidden whitespace-nowrap border-b border-[#FDE68A] dark:border-[#78350f]/30 select-none transition-colors"
        >
          <div className="animate-marquee flex items-center gap-8 font-semibold text-[10px] sm:text-[11px] tracking-wide">
            {Array.from({ length: 6 }).map((_, idx) => (
              <div key={idx} className="flex items-center gap-8 shrink-0">
                <span className="inline-flex items-center gap-1.5 text-[#78350F] dark:text-[#fde68a]">
                  <span className="material-symbols-outlined text-sm text-[#B45309] dark:text-amber-400 animate-pulse">call</span>
                  <span>{t('tollFreeHeadline')} (1800-668-7474)</span>
                </span>

                <span className="text-[#D97706]/40 dark:text-amber-500/40">•</span>

                <span className="inline-flex items-center gap-1.5 text-[#006948] dark:text-emerald-400 font-bold">
                  <span className="material-symbols-outlined text-sm text-[#006948] dark:text-emerald-400">verified_user</span>
                  <span>{t('goodSamaritanShield')}</span>
                </span>

                <span className="text-[#D97706]/40 dark:text-amber-500/40">•</span>
              </div>
            ))}
          </div>
        </aside>

        {/* Main Nav Bar */}
        <div className="h-14 sm:h-16 max-w-7xl mx-auto px-2 sm:px-4 md:px-6 flex items-center justify-between gap-2 sm:gap-4">
          {/* Brand */}
          <div
            className="flex items-center gap-2 sm:gap-2.5 min-w-fit cursor-pointer shrink-0"
            onClick={() => setActivePortal('home')}
            role="button"
            tabIndex={0}
            aria-label="Go to Home"
          >
            <div className="w-8 h-8 sm:w-9 sm:h-9 rounded-xl bg-gradient-to-br from-[#00855d] to-[#006948] p-1.5 flex items-center justify-center shadow-xs text-white shrink-0">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" className="w-full h-full">
                <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
                <path d="M12 8v8" />
                <path d="M8 12h8" />
              </svg>
            </div>
            <div className="flex flex-col">
              <div className="flex items-center gap-1">
                <span className="font-headline font-black text-base sm:text-lg tracking-tight text-[#006948] dark:text-[#85f8c4]">
                  NourishLink AI
                </span>
                <span className="px-1 py-0.2 rounded-full bg-[#85f8c4] dark:bg-emerald-900/80 text-[#002114] dark:text-emerald-200 text-[9px] font-bold uppercase">
                  v2.4
                </span>
              </div>
              <span className="text-[9px] text-[#3d4a42] dark:text-slate-400 font-medium hidden xl:inline leading-none">
                Autonomous Dignity Logistics
              </span>
            </div>
          </div>

          {/* Primary Portal Switcher Tabs - Clean & Balanced */}
          <div className="hidden sm:flex items-center bg-[#EBE4D5] dark:bg-slate-800/90 p-0.5 sm:p-1 rounded-xl border border-[#bccac0]/40 dark:border-slate-700 shadow-2xs">
            <button
              onClick={() => setActivePortal('home')}
              className={`px-2 sm:px-3 py-1 rounded-lg text-xs font-bold transition-all flex items-center gap-1 cursor-pointer ${
                activePortal === 'home'
                  ? 'bg-white dark:bg-slate-900 text-[#006948] dark:text-emerald-400 shadow-xs'
                  : 'text-[#3d4a42] dark:text-slate-300 hover:text-[#18221c] dark:hover:text-white'
              }`}
            >
              <span className="material-symbols-outlined text-sm">home</span>
              <span className="hidden md:inline">Home Overview</span>
              <span className="md:hidden">Home</span>
            </button>

            <button
              onClick={() => setActivePortal('donor-receiver')}
              className={`px-2 sm:px-3 py-1 rounded-lg text-xs font-bold transition-all flex items-center gap-1 cursor-pointer ${
                activePortal === 'donor-receiver'
                  ? 'bg-[#006948] text-white shadow-xs'
                  : 'text-[#3d4a42] dark:text-slate-300 hover:text-[#18221c] dark:hover:text-white'
              }`}
            >
              <span className="material-symbols-outlined text-sm">volunteer_activism</span>
              <span className="hidden md:inline">Donor &amp; Receiver</span>
              <span className="md:hidden">Community</span>
            </button>

            <button
              onClick={() => setActivePortal('admin')}
              className={`px-2 sm:px-3 py-1 rounded-lg text-xs font-bold transition-all flex items-center gap-1 cursor-pointer ${
                activePortal === 'admin'
                  ? 'bg-[#18221c] dark:bg-slate-700 text-white shadow-xs'
                  : 'text-[#3d4a42] dark:text-slate-300 hover:text-[#18221c] dark:hover:text-white'
              }`}
            >
              <span className="material-symbols-outlined text-sm">admin_panel_settings</span>
              <span className="hidden md:inline">Admin Hub</span>
              <span className="md:hidden">Admin</span>
            </button>
          </div>

          {/* Right Actions Cluster */}
          <div className="flex items-center gap-1 sm:gap-1.5 shrink-0">
            {/* ⌘K Search Palette Trigger */}
            <button
              onClick={onOpenCommandPalette}
              type="button"
              aria-label="Open Command Search (⌘K)"
              className="inline-flex items-center gap-1 px-2 py-1 bg-[#EBE4D5] dark:bg-slate-800 hover:bg-[#E4DCCB] dark:hover:bg-slate-700 text-[#3d4a42] dark:text-slate-200 rounded-lg border border-[#bccac0]/30 dark:border-slate-700 transition-all text-xs font-semibold cursor-pointer"
            >
              <span className="material-symbols-outlined text-sm text-[#006948] dark:text-emerald-400">search</span>
              <span className="hidden lg:inline text-[11px]">Search</span>
              <kbd className="hidden sm:inline-block px-1 py-0.2 rounded bg-white dark:bg-slate-900 text-[9px] font-mono font-bold border border-[#bccac0]/40 dark:border-slate-700">
                ⌘K
              </kbd>
            </button>

            {/* Night & Light Mode Toggle Button */}
            <button
              onClick={onToggleDarkMode}
              type="button"
              title={isDarkMode ? 'Switch to Light Mode' : 'Switch to Night Mode'}
              aria-label={isDarkMode ? 'Switch to Light Mode' : 'Switch to Night Mode'}
              className="inline-flex items-center justify-center p-1.5 sm:px-2 sm:py-1 rounded-lg bg-[#EBE4D5] dark:bg-slate-800 hover:bg-[#E4DCCB] dark:hover:bg-slate-700 text-[#18221c] dark:text-slate-200 border border-[#bccac0]/30 dark:border-slate-700 text-xs font-bold transition-all cursor-pointer shadow-2xs"
            >
              <span className="material-symbols-outlined text-sm text-amber-500 dark:text-amber-400">
                {isDarkMode ? 'light_mode' : 'dark_mode'}
              </span>
              <span className="hidden xl:inline text-[11px] font-medium ml-1">
                {isDarkMode ? 'Light' : 'Night'}
              </span>
            </button>

            {/* 40 Languages Selector */}
            <button
              onClick={openLanguageModal}
              type="button"
              title="Choose Language (40 Languages)"
              aria-label="Language Selector"
              className="inline-flex items-center gap-1 px-1.5 sm:px-2 py-1 rounded-lg bg-[#EBE4D5] dark:bg-slate-800 hover:bg-[#E4DCCB] dark:hover:bg-slate-700 text-[#18221c] dark:text-slate-200 text-xs font-bold transition-all border border-[#bccac0]/30 dark:border-slate-700 shadow-2xs cursor-pointer"
            >
              <span className="material-symbols-outlined text-sm text-[#006948] dark:text-emerald-400">language</span>
              <span className="hidden sm:inline font-semibold">{currentLanguageInfo.nativeName}</span>
              <span className="text-[9px] bg-black/10 dark:bg-white/10 px-1 py-0.2 rounded font-mono">40</span>
            </button>

            {/* Quick Food Rescue CTA */}
            <button
              onClick={onOpenQuickRescue}
              className="inline-flex items-center gap-1 px-2 sm:px-2.5 py-1 bg-[#fe932c] hover:bg-[#ffdcc3] dark:bg-amber-500 dark:hover:bg-amber-400 text-[#4a2600] dark:text-slate-950 text-xs font-bold rounded-lg shadow-2xs transition-all active:scale-[0.98] cursor-pointer"
              type="button"
              aria-label="Quick Food Rescue"
            >
              <span className="material-symbols-outlined text-sm font-bold">add</span>
              <span className="hidden sm:inline">Rescue</span>
            </button>

            {/* Notifications Button */}
            <button
              onClick={onToggleNotifications}
              aria-label="Notifications"
              className="relative p-1.5 rounded-full text-[#3d4a42] dark:text-slate-300 hover:bg-[#EBE4D5] dark:hover:bg-slate-800 transition-colors cursor-pointer"
              type="button"
            >
              <span className="material-symbols-outlined text-lg">notifications</span>
              {unreadCount > 0 && (
                <span className="absolute top-0.5 right-0.5 w-2 h-2 bg-[#fe932c] rounded-full ring-1 ring-[#FAF6EE] dark:ring-slate-900 animate-pulse"></span>
              )}
            </button>

            {/* 24/7 Desk profile button */}
            <button
              type="button"
              onClick={onOpenProfile}
              title="24/7 Rescue Desk & Operations Profile"
              className="hidden md:flex items-center gap-1 pl-1 border-l border-[#bccac0]/40 dark:border-slate-700 hover:opacity-90 transition-all cursor-pointer group rounded-lg p-0.5 hover:bg-[#EBE4D5] dark:hover:bg-slate-800"
              aria-label="Open 24/7 Rescue Desk"
            >
              <div className="relative">
                <img
                  alt="Rescue Desk"
                  className="w-7 h-7 rounded-full object-cover ring-2 ring-[#006948]/40 dark:ring-emerald-400/40 group-hover:ring-[#006948] transition-all shadow-xs"
                  src="https://lh3.googleusercontent.com/aida-public/AB6AXuC7O5uriTeAMK72VpNrVzvANsADTDf0lUkOJV9k45f4m6cxe5rLyIkUNxKPQRqtV5vp8glW97G8CazLMm0LA8fgogAGiZNexlKy4hF17H3fj99fJHmX7BoqWkj6H4yPr7Y9JlroMGvSIR7gP2f_UyBuZ5YJ7ClzkppkHcPeI5BIJN-N8RZV4IacXCpj5r2Ovjx4slx0L-KZ_Lk7UbzAtV9jbfMwVU61fyblF2_u5aBWFbe0Dd3uZ7jVtg"
                />
                <span className="absolute -bottom-0.5 -right-0.5 w-2 h-2 bg-emerald-500 rounded-full ring-1 ring-white dark:ring-slate-900"></span>
              </div>
              <div className="hidden lg:flex flex-col text-left pr-1">
                <span className="text-[10px] font-bold text-[#18221c] dark:text-slate-100 leading-tight">
                  24/7 Desk
                </span>
                <span className="text-[8px] text-[#006948] dark:text-emerald-400 font-bold leading-tight">4.8k Pts</span>
              </div>
            </button>

            {/* Mobile Drawer Menu Toggle */}
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="sm:hidden p-1.5 rounded-lg text-[#3d4a42] dark:text-slate-300 hover:bg-[#EBE4D5] dark:hover:bg-slate-800 transition-colors"
              aria-label="Toggle Navigation Menu"
              type="button"
            >
              <span className="material-symbols-outlined text-xl">
                {mobileMenuOpen ? 'close' : 'menu'}
              </span>
            </button>
          </div>
        </div>

        {/* Secondary Sub-Navigation Bar - Mobile/Tablet Touch Scrollable */}
        <div className="bg-[#F5EFE4] dark:bg-[#131b2e] border-t border-[#bccac0]/25 dark:border-slate-800/80 px-3 sm:px-6 py-1.5 transition-colors">
          <div className="max-w-7xl mx-auto flex items-center justify-between text-xs overflow-x-auto whitespace-nowrap scrollbar-none gap-2">
            {activePortal === 'home' && (
              <div className="flex items-center gap-3 text-[#3d4a42] dark:text-slate-300">
                <span className="font-semibold text-[#131b2e] dark:text-slate-100 flex items-center gap-1 shrink-0">
                  <span className="material-symbols-outlined text-sm text-[#006948] dark:text-emerald-400">explore</span>
                  Quick Navigation:
                </span>
                <button
                  onClick={() => {
                    setActivePortal('donor-receiver');
                    setDonorReceiverSubTab('donate');
                  }}
                  className="hover:text-[#006948] dark:hover:text-emerald-400 font-medium transition-colors cursor-pointer shrink-0"
                >
                  1. Donor Intake (Dual GPS/Map) &rarr;
                </button>
                <button
                  onClick={() => {
                    setActivePortal('donor-receiver');
                    setDonorReceiverSubTab('receive');
                  }}
                  className="hover:text-[#006948] dark:hover:text-emerald-400 font-medium transition-colors cursor-pointer shrink-0"
                >
                  2. Receiver Live Tracking &rarr;
                </button>
                <button
                  onClick={() => {
                    setActivePortal('admin');
                    setAdminSubTab('arrhenius');
                  }}
                  className="hover:text-[#006948] dark:hover:text-emerald-400 font-medium transition-colors cursor-pointer shrink-0 text-[#006948] dark:text-emerald-400 font-bold"
                >
                  3. Arrhenius Decay Predictor &rarr;
                </button>
                <button
                  onClick={() => {
                    setActivePortal('admin');
                    setAdminSubTab('census');
                  }}
                  className="hover:text-[#006948] dark:hover:text-emerald-400 font-medium transition-colors cursor-pointer shrink-0"
                >
                  4. Community Need Census &rarr;
                </button>
              </div>
            )}

            {activePortal === 'donor-receiver' && (
              <div className="flex items-center gap-1.5 sm:gap-2">
                <span className="text-[11px] font-bold text-[#3d4a42] dark:text-slate-400 uppercase tracking-wider mr-1 shrink-0 hidden sm:inline">
                  Community:
                </span>
                {communityNavItems.map((item) => {
                  const isActive = donorReceiverSubTab === item.id;
                  return (
                    <button
                      key={item.id}
                      onClick={() => setDonorReceiverSubTab(item.id)}
                      className={`inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-1 rounded-lg font-bold text-xs transition-all cursor-pointer shrink-0 ${
                        isActive
                          ? 'bg-[#006948] text-white shadow-xs'
                          : 'text-[#3d4a42] dark:text-slate-300 hover:bg-white dark:hover:bg-slate-800 hover:text-[#131b2e] dark:hover:text-white'
                      }`}
                    >
                      <span className="material-symbols-outlined text-sm">{item.icon}</span>
                      <span>{item.label}</span>
                    </button>
                  );
                })}
              </div>
            )}

            {activePortal === 'admin' && (
              <div className="flex items-center gap-1.5 sm:gap-2">
                <span className="text-[11px] font-bold text-[#3d4a42] dark:text-slate-400 uppercase tracking-wider mr-1 shrink-0 hidden sm:inline">
                  Admin Ops:
                </span>
                {adminNavItems.map((item) => {
                  const isActive = adminSubTab === item.id;
                  return (
                    <button
                      key={item.id}
                      onClick={() => setAdminSubTab(item.id)}
                      className={`inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-1 rounded-lg font-bold text-xs transition-all cursor-pointer shrink-0 ${
                        isActive
                          ? 'bg-[#131b2e] dark:bg-emerald-700 text-white shadow-xs'
                          : 'text-[#3d4a42] dark:text-slate-300 hover:bg-white dark:hover:bg-slate-800 hover:text-[#131b2e] dark:hover:text-white'
                      }`}
                    >
                      <span className="material-symbols-outlined text-sm">{item.icon}</span>
                      <span>{item.label}</span>
                    </button>
                  );
                })}
              </div>
            )}

            <div className="hidden lg:flex items-center gap-2 text-[11px] text-[#3d4a42] dark:text-slate-400 flex-shrink-0">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
              <span>Mesh Telemetry: 14 Active Nodes</span>
            </div>
          </div>
        </div>

        {/* Mobile Navigation Dropdown Drawer */}
        {mobileMenuOpen && (
          <div className="sm:hidden bg-[#FAF6EE] dark:bg-[#0e1626] border-t border-[#bccac0]/30 dark:border-slate-800 px-4 py-3 space-y-3 shadow-lg animate-in slide-in-from-top duration-200">
            <div className="space-y-1">
              <div className="text-[10px] font-bold text-[#3d4a42] dark:text-slate-400 uppercase tracking-wider">
                Select Portal
              </div>
              <button
                onClick={() => {
                  setActivePortal('home');
                  setMobileMenuOpen(false);
                }}
                className={`w-full text-left px-3 py-2 text-xs font-bold rounded-lg transition-all flex items-center gap-2 ${
                  activePortal === 'home'
                    ? 'bg-[#006948] text-white'
                    : 'text-[#3d4a42] dark:text-slate-200 hover:bg-[#EBE4D5] dark:hover:bg-slate-800'
                }`}
              >
                <span className="material-symbols-outlined text-sm">home</span>
                Home Overview
              </button>
              <button
                onClick={() => {
                  setActivePortal('donor-receiver');
                  setMobileMenuOpen(false);
                }}
                className={`w-full text-left px-3 py-2 text-xs font-bold rounded-lg transition-all flex items-center gap-2 ${
                  activePortal === 'donor-receiver'
                    ? 'bg-[#006948] text-white'
                    : 'text-[#3d4a42] dark:text-slate-200 hover:bg-[#EBE4D5] dark:hover:bg-slate-800'
                }`}
              >
                <span className="material-symbols-outlined text-sm">volunteer_activism</span>
                Donor &amp; Receiver Portal
              </button>
              <button
                onClick={() => {
                  setActivePortal('admin');
                  setMobileMenuOpen(false);
                }}
                className={`w-full text-left px-3 py-2 text-xs font-bold rounded-lg transition-all flex items-center gap-2 ${
                  activePortal === 'admin'
                    ? 'bg-[#131b2e] text-white'
                    : 'text-[#3d4a42] dark:text-slate-200 hover:bg-[#EBE4D5] dark:hover:bg-slate-800'
                }`}
              >
                <span className="material-symbols-outlined text-sm">admin_panel_settings</span>
                Admin Command Hub
              </button>
            </div>

            {/* Quick Actions & Night Mode inside mobile drawer */}
            <div className="pt-2 border-t border-[#bccac0]/30 dark:border-slate-800 space-y-2">
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => {
                    if (onToggleDarkMode) onToggleDarkMode();
                  }}
                  className="py-2 px-2.5 rounded-lg bg-[#EBE4D5] dark:bg-slate-800 text-[#131b2e] dark:text-white text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer border border-[#bccac0]/30 dark:border-slate-700"
                >
                  <span className="material-symbols-outlined text-sm text-amber-500">
                    {isDarkMode ? 'light_mode' : 'dark_mode'}
                  </span>
                  <span>{isDarkMode ? 'Light Mode' : 'Night Mode'}</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setMobileMenuOpen(false);
                    if (onOpenCommandPalette) onOpenCommandPalette();
                  }}
                  className="py-2 px-2.5 rounded-lg bg-[#EBE4D5] dark:bg-slate-800 text-[#131b2e] dark:text-white text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer border border-[#bccac0]/30 dark:border-slate-700"
                >
                  <span className="material-symbols-outlined text-sm">search</span>
                  <span>⌘K Search</span>
                </button>
              </div>

              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  openLanguageModal();
                }}
                className="w-full py-2 px-3 rounded-lg bg-[#EBE4D5] dark:bg-slate-800 text-[#131b2e] dark:text-white text-xs font-bold flex items-center justify-between cursor-pointer border border-[#bccac0]/30 dark:border-slate-700"
              >
                <div className="flex items-center gap-2">
                  <span className="material-symbols-outlined text-base text-[#006948] dark:text-emerald-400">language</span>
                  <span>Language: {currentLanguageInfo.nativeName}</span>
                </div>
                <span className="text-[10px] bg-black/10 dark:bg-white/10 px-1.5 py-0.5 rounded font-mono">40 langs</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  if (onOpenProfile) onOpenProfile();
                }}
                className="w-full py-2.5 px-3 rounded-lg bg-[#006948] text-white text-xs font-bold flex items-center justify-center gap-2 cursor-pointer shadow-sm"
              >
                <span className="material-symbols-outlined text-base">military_tech</span>
                <span>Open Profile &amp; Gamified Impact (4.8k Pts)</span>
              </button>
            </div>
          </div>
        )}
      </header>
    </>
  );
};
