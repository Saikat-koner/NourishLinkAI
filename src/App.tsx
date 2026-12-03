import React, { useState, useEffect, useCallback } from 'react';
import { ActivePortal, AdminSubTab, DonorReceiverSubTab, CommunityCensusReport, CensusNode } from './types.ts';
import { Header } from './components/Header.tsx';
import { Footer } from './components/Footer.tsx';
import { HomePage } from './components/HomePage.tsx';
import { DonorReceiverPortal } from './components/DonorReceiverPortal.tsx';
import { LiveOperationsHub } from './components/LiveOperationsHub.tsx';
import { CommunityNeedCensus } from './components/CommunityNeedCensus.tsx';
import { CvrptwFleetDispatch } from './components/CvrptwFleetDispatch.tsx';
import { ImpactAndSdgs } from './components/ImpactAndSdgs.tsx';
import { QuickRescueModal } from './components/QuickRescueModal.tsx';
import { NotificationDrawer } from './components/NotificationDrawer.tsx';
import { InterceptModal } from './components/InterceptModal.tsx';
import { DonorProfileModal } from './components/DonorProfileModal.tsx';
import { ArrheniusDecayDashboard } from './components/ArrheniusDecayDashboard.tsx';

// Production Systems
import { CommandPalette } from './components/CommandPalette.tsx';
import { ToastSystem, ToastItem } from './components/ToastSystem.tsx';
import { SupportFloatingWidget } from './components/SupportFloatingWidget.tsx';
import { BackToTopButton } from './components/BackToTopButton.tsx';
import { OfflineBanner } from './components/OfflineBanner.tsx';
import { TopProgressBar } from './components/TopProgressBar.tsx';
import { CookieConsentBanner } from './components/CookieConsentBanner.tsx';
import { FaqModal } from './components/FaqModal.tsx';
import { LegalModals } from './components/LegalModals.tsx';
import { ConfirmModal } from './components/ConfirmModal.tsx';
import { NotFoundView } from './components/NotFoundView.tsx';
import { LanguageProvider } from './context/LanguageContext.tsx';
import { LanguageSelectorModal } from './components/LanguageSelectorModal.tsx';

function AppContent() {
  const [activePortal, setActivePortal] = useState<ActivePortal>('home');
  const [adminSubTab, setAdminSubTab] = useState<AdminSubTab>('live-hub');
  const [donorReceiverSubTab, setDonorReceiverSubTab] = useState<DonorReceiverSubTab>('donate');
  const [isNotFound, setIsNotFound] = useState(false);

  // Modals and Drawers
  const [quickRescueOpen, setQuickRescueOpen] = useState(false);
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [interceptModalOpen, setInterceptModalOpen] = useState(false);
  const [profileModalOpen, setProfileModalOpen] = useState(false);
  const [commandPaletteOpen, setCommandPaletteOpen] = useState(false);
  const [faqModalOpen, setFaqModalOpen] = useState(false);
  const [legalModal, setLegalModal] = useState<'privacy' | 'terms' | null>(null);
  const [confirmDialog, setConfirmDialog] = useState<{
    isOpen: boolean;
    title: string;
    message: string;
    confirmLabel?: string;
    onConfirm: () => void;
    isDestructive?: boolean;
  }>({
    isOpen: false,
    title: '',
    message: '',
    confirmLabel: 'Confirm',
    onConfirm: () => {},
  });

  // Offline Simulation (#7 Offline Banner)
  const [isSimulatedOffline, setIsSimulatedOffline] = useState(false);

  // Night & Light Theme State (defaults to light cream, supports full dark mode)
  const [isDarkMode, setIsDarkMode] = useState<boolean>(() => {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem('nourishlink_theme');
      return saved === 'dark';
    }
    return false;
  });

  useEffect(() => {
    if (isDarkMode) {
      document.documentElement.classList.add('dark');
      localStorage.setItem('nourishlink_theme', 'dark');
    } else {
      document.documentElement.classList.remove('dark');
      localStorage.setItem('nourishlink_theme', 'light');
    }
  }, [isDarkMode]);

  const toggleDarkMode = () => {
    setIsDarkMode((prev) => {
      const next = !prev;
      return next;
    });
  };

  // Toast Queue
  const [toasts, setToasts] = useState<ToastItem[]>([]);

  const addToast = useCallback(
    (
      message: string,
      type: 'success' | 'error' | 'info' = 'success',
      onUndo?: () => void,
      undoLabel?: string
    ) => {
      const id = 'toast-' + Date.now() + '-' + Math.random().toString(36).substr(2, 4);
      const newToast: ToastItem = {
        id,
        message,
        type,
        onUndo,
        undoLabel,
        durationMs: 5000,
      };
      setToasts((prev) => [...prev, newToast]);
    },
    []
  );

  const dismissToast = (id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  };

  // Community Census Reports (submitted by grassroots people with GPS / Map pointing, reviewed & entered by admin)
  const [communityReports, setCommunityReports] = useState<CommunityCensusReport[]>([
    {
      id: 'rep-phagwara-1',
      facilityName: 'Phagwara Sugar Mill Basti',
      category: 'Slum Cluster',
      headcount: 75,
      children: 24,
      elderly: 14,
      urgency: 'Critical Need (< 1 hr)',
      foodPreference: 'Hot Cooked Dinner (Khichdi or Dal-Roti)',
      reporterName: 'Harpreet Kaur',
      reporterPhone: '+91 98721-44512',
      locationAddress: 'Sugar Mill Labour Basti, GT Road, Phagwara, Punjab',
      lat: 31.2215,
      lng: 75.7650,
      locationMethod: 'gps',
      notes: 'Behind Mill Gate 4, near municipal tube-well. Water supply limited.',
      submittedAt: '12m ago',
      status: 'pending',
    },
    {
      id: 'rep-goraya-2',
      facilityName: 'Goraya Railway Platform 2 Camp',
      category: 'Railway Camp',
      headcount: 45,
      children: 12,
      elderly: 8,
      urgency: 'High Priority (< 2 hrs)',
      foodPreference: 'Fresh Chapati & Mixed Sabzi',
      reporterName: 'Sandeep Sharma',
      reporterPhone: '+91 98155-90812',
      locationAddress: 'Goraya Junction Platform 2 Sheds, Punjab',
      lat: 31.1275,
      lng: 75.7720,
      locationMethod: 'map',
      notes: 'Daily migrant workers waiting for overnight transit train.',
      submittedAt: '25m ago',
      status: 'pending',
    },
    {
      id: 'rep-jalandhar-3',
      facilityName: 'Jalandhar Leather Complex Basti',
      category: 'Slum Cluster',
      headcount: 90,
      children: 30,
      elderly: 18,
      urgency: 'Evening Dinner (7-9 PM)',
      foodPreference: 'Lentil Curry & Steamed Rice',
      reporterName: 'Devinderpal Singh',
      reporterPhone: '+91 94170-33219',
      locationAddress: 'Leather Complex Workers Enclave, Jalandhar, Punjab',
      lat: 31.3450,
      lng: 75.5410,
      locationMethod: 'gps',
      notes: 'Shift ended at 19:30. Community kitchen facilities not functional.',
      submittedAt: '48m ago',
      status: 'verified_entered',
    },
  ]);

  const handleAddCommunityReport = useCallback(
    (newReport: CommunityCensusReport) => {
      setCommunityReports((prev) => [newReport, ...prev]);
      addToast(
        `Community census report for "${newReport.facilityName}" (${newReport.headcount} souls) sent to Admin Desk!`,
        'success',
        () => {
          setCommunityReports((prev) => prev.filter((r) => r.id !== newReport.id));
          addToast(`Census report for "${newReport.facilityName}" retracted.`, 'info');
        },
        'Undo Submission'
      );
    },
    [addToast]
  );

  const handleApproveCommunityReport = useCallback(
    (reportId: string, node: CensusNode) => {
      setCommunityReports((prev) =>
        prev.map((r) => (r.id === reportId ? { ...r, status: 'verified_entered' } : r))
      );
      addToast(
        `Report for "${node.name}" verified & entered into corridor grid (+${node.headcount} souls)!`,
        'success'
      );
    },
    [addToast]
  );

  const handleDeclineCommunityReport = useCallback(
    (reportId: string) => {
      setCommunityReports((prev) =>
        prev.map((r) => (r.id === reportId ? { ...r, status: 'declined' } : r))
      );
      addToast('Community report marked as declined / duplicate.', 'info');
    },
    [addToast]
  );

  // Keyboard shortcut listener for ⌘K / Ctrl+K
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setCommandPaletteOpen((prev) => !prev);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  // Synchronize document title and meta description per portal/subtab (SEO skill + Item 3/4)
  useEffect(() => {
    let title = 'NourishLink AI | Hyperlocal Food Rescue & Dignity Logistics';
    let desc = 'Autonomous food surplus interception, cold-chain routing, and dignified meal distribution under FSSAI Sec. 31-C.';

    if (activePortal === 'home') {
      title = 'NourishLink AI | Zero-Hunger Autonomous Food Rescue Command';
      desc = 'Autonomous CVRPTW food dispatch, real-time microbial decay telemetry, and donor legal immunity.';
    } else if (activePortal === 'donor-receiver') {
      if (donorReceiverSubTab === 'donate') {
        title = 'Donate Food Surplus | NourishLink AI Commercial Donor Portal';
        desc = 'Log banquet, catering, and commercial food surplus. Instant HACCP thermal check & FSSAI Sec. 31-C legal indemnity.';
      } else if (donorReceiverSubTab === 'receive') {
        title = 'Receiver Hub & Inbound Cold-Chain | NourishLink AI';
        desc = 'Real-time vehicle GPS tracking, temperature telemetry, and digital meal handoff confirmation.';
      } else if (donorReceiverSubTab === 'request-aid') {
        title = 'Request Food Aid | Dignified Community Food Dispatch';
        desc = 'Emergency food aid requests for shelters, night dormitories, and labor clusters.';
      } else if (donorReceiverSubTab === 'rewards') {
        title = 'Gamified Impact & Rewards | Sovereign Annadata Tier';
        desc = 'Track food rescue streak, impact points, 80G tax deductions, and municipal green credits.';
      } else if (donorReceiverSubTab === 'leaderboard') {
        title = 'Community Leaderboard | Top Annadata Food Donors';
        desc = 'Live rankings of commercial donors based on impact points and kilograms of food saved across community networks.';
      }
    } else if (activePortal === 'admin') {
      if (adminSubTab === 'live-hub') {
        title = 'Live Operations Hub | Corridor Telemetry & Intercepts';
        desc = 'Real-time fleet sensor feed, microbial Arrhenius decay countdowns, and active GT Road intercepts.';
      } else if (adminSubTab === 'cvrptw') {
        title = 'CVRPTW Fleet Dispatch Engine | NourishLink AI';
        desc = 'Autonomous vehicle routing problem with time windows and microbial temperature constraints.';
      } else if (adminSubTab === 'census') {
        title = 'Community Need Census | Shelter GPS Nodes & Headcounts';
        desc = 'Live headcount census and meal capacity allocation across 32 registered shelter nodes.';
      } else if (adminSubTab === 'impact') {
        title = 'Impact & UN SDGs | NourishLink AI Metrics';
        desc = 'Transparent carbon diversion, landfill mitigation, and UN SDG 2 & 12 impact indicators.';
      }
    }

    document.title = title;
    const metaDesc = document.querySelector('meta[name="description"]');
    if (metaDesc) metaDesc.setAttribute('content', desc);
  }, [activePortal, adminSubTab, donorReceiverSubTab]);

  // Deep linking hash synchronization
  useEffect(() => {
    const handleHashChange = () => {
      const hash = window.location.hash.replace('#', '');
      setIsNotFound(false);

      if (!hash || hash === 'home') {
        setActivePortal('home');
      } else if (hash === 'donor' || hash === 'donate') {
        setActivePortal('donor-receiver');
        setDonorReceiverSubTab('donate');
      } else if (hash === 'receive' || hash === 'receiver') {
        setActivePortal('donor-receiver');
        setDonorReceiverSubTab('receive');
      } else if (hash === 'aid' || hash === 'request-aid') {
        setActivePortal('donor-receiver');
        setDonorReceiverSubTab('request-aid');
      } else if (hash === 'rewards' || hash === 'impact-rewards') {
        setActivePortal('donor-receiver');
        setDonorReceiverSubTab('rewards');
      } else if (hash === 'leaderboard' || hash === 'ranks') {
        setActivePortal('donor-receiver');
        setDonorReceiverSubTab('leaderboard');
      } else if (hash === 'profile') {
        setProfileModalOpen(true);
      } else if (hash === 'faq') {
        setFaqModalOpen(true);
      } else if (hash === 'privacy') {
        setLegalModal('privacy');
      } else if (hash === 'terms') {
        setLegalModal('terms');
      } else if (hash === 'admin' || hash === 'live-hub') {
        setActivePortal('admin');
        setAdminSubTab('live-hub');
      } else if (hash === 'cvrptw') {
        setActivePortal('admin');
        setAdminSubTab('cvrptw');
      } else if (hash === 'census') {
        setActivePortal('admin');
        setAdminSubTab('census');
      } else if (hash === 'impact') {
        setActivePortal('admin');
        setAdminSubTab('impact');
      } else if (hash.startsWith('404') || hash === 'not-found') {
        setIsNotFound(true);
      }
    };

    handleHashChange();
    window.addEventListener('hashchange', handleHashChange);
    return () => window.removeEventListener('hashchange', handleHashChange);
  }, []);

  const handlePortalChange = (portal: ActivePortal) => {
    setIsNotFound(false);
    setActivePortal(portal);
    window.location.hash = portal;
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleNavigateFromHome = (
    portal: ActivePortal,
    subTab?: AdminSubTab | DonorReceiverSubTab
  ) => {
    setIsNotFound(false);
    setActivePortal(portal);
    if (portal === 'donor-receiver' && subTab) {
      setDonorReceiverSubTab(subTab as DonorReceiverSubTab);
      window.location.hash = subTab;
    } else if (portal === 'admin' && subTab) {
      setAdminSubTab(subTab as AdminSubTab);
      window.location.hash = subTab;
    } else {
      window.location.hash = portal;
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleQuickRescueSubmit = (data: any) => {
    addToast(
      `Autonomous unit dispatched to ${data.kitchenName} for ${data.portions} portions (${data.foodType}).`,
      'success',
      () => {
        addToast(`Dispatch to ${data.kitchenName} cancelled. Order returned to pool.`, 'info');
      },
      'Undo Dispatch'
    );
  };

  const handleConfirmIntercept = () => {
    addToast(
      'Interception active: EV Van #PB-08-EV-4102 locked on priority corridor to Phagwara Palace Resort!',
      'success',
      () => {
        addToast('Interception cancelled. Unit reverted to standard route.', 'info');
      },
      'Undo Intercept'
    );
  };

  const triggerSampleUndoToast = () => {
    addToast(
      'Surplus donation logged: 180 portions Paneer Butter Gravy (+350 Impact Pts)',
      'success',
      () => {
        addToast('Donation draft reverted. Points subtracted.', 'info');
      },
      'Undo'
    );
  };

  const triggerSampleConfirmModal = () => {
    setConfirmDialog({
      isOpen: true,
      title: 'Reset Local Dispatch Cache?',
      message:
        'This will clear local drafts and offline queue. Verified cloud records under FSSAI Sec. 31-C remain permanently stored.',
      confirmLabel: 'Clear Cache',
      isDestructive: true,
      onConfirm: () => {
        setConfirmDialog((prev) => ({ ...prev, isOpen: false }));
        addToast('Local emergency cache cleared successfully.', 'info');
      },
    });
  };

  return (
    <div className={`min-h-screen flex flex-col ${isDarkMode ? 'dark bg-[#0b111e] text-[#f1f5f9]' : 'bg-[#FAF6EE] text-[#18221c]'} antialiased selection:bg-[#85f8c4] selection:text-[#002114] transition-colors`}>
      {/* ⚡ Offline Banner (#7) */}
      <OfflineBanner
        isSimulatedOffline={isSimulatedOffline}
        onClearSimulatedOffline={() => {
          setIsSimulatedOffline(false);
          addToast('Network connection restored to online mode ✓', 'success');
        }}
      />

      {/* ━ Reading & Scroll Progress Bar (#15) */}
      <TopProgressBar />

      {/* Universal Fixed Header */}
      <Header
        activePortal={activePortal}
        setActivePortal={handlePortalChange}
        adminSubTab={adminSubTab}
        setAdminSubTab={(tab) => {
          setIsNotFound(false);
          setAdminSubTab(tab);
          window.location.hash = tab;
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
        donorReceiverSubTab={donorReceiverSubTab}
        setDonorReceiverSubTab={(tab) => {
          setIsNotFound(false);
          setDonorReceiverSubTab(tab);
          window.location.hash = tab;
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
        onOpenQuickRescue={() => setQuickRescueOpen(true)}
        onToggleNotifications={() => setNotificationsOpen(!notificationsOpen)}
        onOpenProfile={() => setProfileModalOpen(true)}
        onOpenCommandPalette={() => setCommandPaletteOpen(true)}
        onOpenFaq={() => setFaqModalOpen(true)}
        isDarkMode={isDarkMode}
        onToggleDarkMode={toggleDarkMode}
      />

      {/* Main Content Area */}
      <main className="w-full pt-[124px] flex-1">
        {/* Custom 404 Route Handler */}
        {isNotFound ? (
          <NotFoundView
            onGoHome={() => handlePortalChange('home')}
            onGoLiveHub={() => {
              setActivePortal('admin');
              setAdminSubTab('live-hub');
              window.location.hash = 'live-hub';
            }}
          />
        ) : (
          <>
            {/* 1. Home Page Overview */}
            {activePortal === 'home' && (
              <HomePage
                onSelectPortal={handleNavigateFromHome}
                onOpenQuickRescue={() => setQuickRescueOpen(true)}
              />
            )}

            {/* 2. Donor & Receiver Community Portal */}
            {activePortal === 'donor-receiver' && (
              <DonorReceiverPortal
                initialSubTab={donorReceiverSubTab}
                communityReports={communityReports}
                onSendCommunityReport={handleAddCommunityReport}
                onDispatchToFleet={(data) => {
                  addToast(
                    `Fleet dispatch initiated for ${data.foodName} (${data.portions} portions) via ${data.vehicle}.`,
                    'success',
                    () => {
                      addToast(`Cancelled dispatch for ${data.foodName}.`, 'info');
                    },
                    'Undo Dispatch'
                  );
                }}
              />
            )}

            {/* 3. Admin Command Operations Hub */}
            {activePortal === 'admin' && (
              <>
                {adminSubTab === 'live-hub' && (
                  <LiveOperationsHub
                    onTriggerIntercept={() => setInterceptModalOpen(true)}
                    onNavigateToTab={(tabId) => {
                      if (tabId === 'arrhenius' || tabId === 'arrhenius-decay') setAdminSubTab('arrhenius');
                      else if (tabId === 'community-need-census' || tabId === 'census') setAdminSubTab('census');
                      else if (tabId === 'cvrptw-fleet-dispatch' || tabId === 'cvrptw') setAdminSubTab('cvrptw');
                      else if (tabId === 'impact-sdgs' || tabId === 'impact') setAdminSubTab('impact');
                      else if (tabId === 'donor-surplus-portal') {
                        setActivePortal('donor-receiver');
                        setDonorReceiverSubTab('donate');
                      }
                    }}
                  />
                )}

                {adminSubTab === 'cvrptw' && <CvrptwFleetDispatch />}

                {adminSubTab === 'arrhenius' && (
                  <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6">
                    <ArrheniusDecayDashboard
                      onDispatchToFleet={(d) => {
                        addToast(`Emergency dispatch triggered for ${d.foodName} (${d.portions} portions).`, 'success');
                        setActivePortal('admin');
                        setAdminSubTab('cvrptw');
                      }}
                      onOpenQuickRescue={() => setQuickRescueOpen(true)}
                    />
                  </div>
                )}

                {adminSubTab === 'census' && (
                  <CommunityNeedCensus
                    communityReports={communityReports}
                    onApproveCommunityReport={handleApproveCommunityReport}
                    onDeclineCommunityReport={handleDeclineCommunityReport}
                  />
                )}

                {adminSubTab === 'impact' && <ImpactAndSdgs />}
              </>
            )}
          </>
        )}
      </main>

      {/* Universal Sticky Mobile CTA Bar */}
      <aside
        aria-label="Mobile quick rescue actions"
        className="md:hidden fixed bottom-0 left-0 w-full z-40 bg-white/95 dark:bg-[#131b2e]/95 backdrop-blur-md border-t border-[#bccac0]/30 px-3 py-2 flex items-center justify-between gap-2 shadow-lg"
      >
        <button
          onClick={() => setQuickRescueOpen(true)}
          className="flex-1 py-2 px-3 bg-[#fe932c] text-[#4a2600] font-bold text-xs rounded-xl flex items-center justify-center gap-1.5 shadow-sm active:scale-98"
        >
          <span className="material-symbols-outlined text-base">bolt</span>
          <span>Emergency Rescue</span>
        </button>

        <button
          onClick={() => {
            setActivePortal('donor-receiver');
            setDonorReceiverSubTab('donate');
            window.location.hash = 'donate';
          }}
          className="flex-1 py-2 px-3 bg-[#006948] text-white font-bold text-xs rounded-xl flex items-center justify-center gap-1.5 shadow-sm active:scale-98"
        >
          <span className="material-symbols-outlined text-base">volunteer_activism</span>
          <span>Donate Surplus</span>
        </button>
      </aside>

      {/* Universal Footer */}
      <Footer
        onOpenPrivacy={() => setLegalModal('privacy')}
        onOpenTerms={() => setLegalModal('terms')}
        onOpenFaq={() => setFaqModalOpen(true)}
        onOpenSupport={() => setFaqModalOpen(true)}
      />

      {/* ⌘K Command Palette Modal */}
      <CommandPalette
        isOpen={commandPaletteOpen}
        onClose={() => setCommandPaletteOpen(false)}
        onNavigate={handleNavigateFromHome}
        onOpenQuickRescue={() => setQuickRescueOpen(true)}
        onOpenProfile={() => setProfileModalOpen(true)}
        onOpenFaq={() => setFaqModalOpen(true)}
        onTriggerToast={(msg) => {
          addToast(msg, 'success');
        }}
        isDarkMode={isDarkMode}
        onToggleDarkMode={toggleDarkMode}
      />

      {/* FAQs Modal */}
      <FaqModal
        isOpen={faqModalOpen}
        onClose={() => setFaqModalOpen(false)}
        onOpenQuickRescue={() => setQuickRescueOpen(true)}
      />

      {/* Legal Privacy & Terms Modals (Image 5 Items 15 & 16) */}
      <LegalModals
        isOpen={legalModal !== null}
        onClose={() => setLegalModal(null)}
        type={legalModal || 'privacy'}
      />

      {/* ⚠ Confirmation Dialog Modal (#16 confirm modals) */}
      <ConfirmModal
        isOpen={confirmDialog.isOpen}
        title={confirmDialog.title}
        message={confirmDialog.message}
        confirmLabel={confirmDialog.confirmLabel}
        isDestructive={confirmDialog.isDestructive}
        onConfirm={confirmDialog.onConfirm}
        onCancel={() => setConfirmDialog((prev) => ({ ...prev, isOpen: false }))}
      />

      {/* 💬 Support Float & 24/7 Hotline Widget (#18 support float - Moveable & Removable) */}
      <SupportFloatingWidget
        activePortal={activePortal}
        onNavigate={handleNavigateFromHome}
        onOpenQuickRescue={() => setQuickRescueOpen(true)}
        onTriggerToast={(msg, type, onUndo, undoLabel) => addToast(msg, type || 'info', onUndo, undoLabel)}
      />

      {/* ↑ Back to Top Floating Button (#12 back to top) */}
      <BackToTopButton />

      {/* Cookie Consent Banner (Image 5 Item 17) */}
      <CookieConsentBanner />

      {/* Modals & Drawers */}
      <QuickRescueModal
        isOpen={quickRescueOpen}
        onClose={() => setQuickRescueOpen(false)}
        onSubmitRescue={handleQuickRescueSubmit}
      />

      <NotificationDrawer
        isOpen={notificationsOpen}
        onClose={() => setNotificationsOpen(false)}
      />

      <InterceptModal
        isOpen={interceptModalOpen}
        onClose={() => setInterceptModalOpen(false)}
        onConfirmIntercept={handleConfirmIntercept}
      />

      {/* Donor Profile & Gamified Impact Modal (with Tier Criteria Breakdown) */}
      <DonorProfileModal
        isOpen={profileModalOpen}
        onClose={() => setProfileModalOpen(false)}
        onOpenLeaderboard={() => {
          setProfileModalOpen(false);
          setActivePortal('donor-receiver');
          setDonorReceiverSubTab('leaderboard');
          window.location.hash = 'leaderboard';
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
      />

      {/* ↩ Interactive Undo Toast Notification System (#2 undo toasts) */}
      <ToastSystem toasts={toasts} onDismiss={dismissToast} />

      {/* 🌐 40 Languages Modal (20 Indian + 20 Global) */}
      <LanguageSelectorModal />
    </div>
  );
}

export default function App() {
  return (
    <LanguageProvider>
      <AppContent />
    </LanguageProvider>
  );
}
