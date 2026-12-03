import React, { useState, useEffect, useRef } from 'react';
import { ActivePortal, AdminSubTab, DonorReceiverSubTab } from '../types.ts';

interface CommandPaletteProps {
  isOpen: boolean;
  onClose: () => void;
  onNavigate: (portal: ActivePortal, subTab?: AdminSubTab | DonorReceiverSubTab) => void;
  onOpenQuickRescue: () => void;
  onOpenProfile: () => void;
  onOpenFaq: () => void;
  onTriggerToast: (msg: string, withUndo?: boolean) => void;
  isDarkMode?: boolean;
  onToggleDarkMode?: () => void;
}

interface CommandItem {
  id: string;
  title: string;
  subtitle: string;
  category: 'Navigation' | 'Actions' | 'Tools & Architecture';
  icon: string;
  shortcut?: string;
  badge?: string;
  action: () => void;
}

export const CommandPalette: React.FC<CommandPaletteProps> = ({
  isOpen,
  onClose,
  onNavigate,
  onOpenQuickRescue,
  onOpenProfile,
  onOpenFaq,
  onTriggerToast,
  isDarkMode = false,
  onToggleDarkMode,
}) => {
  const [query, setQuery] = useState('');
  const [selectedIndex, setSelectedIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (isOpen) {
      setTimeout(() => inputRef.current?.focus(), 50);
      setQuery('');
      setSelectedIndex(0);
    }
  }, [isOpen]);

  const commands: CommandItem[] = [
    // Navigation
    {
      id: 'nav-live',
      title: 'Live Operations Hub',
      subtitle: 'Real-time thermal handoff telemetry, corridor map, active intercepts',
      category: 'Navigation',
      icon: 'monitoring',
      shortcut: 'G L',
      action: () => {
        onNavigate('admin', 'live-hub');
        onClose();
      },
    },
    {
      id: 'nav-leaderboard',
      title: 'Community Leaderboard',
      subtitle: 'Rankings, Sovereign Annadata tiers, impact points & kg saved',
      category: 'Navigation',
      icon: 'leaderboard',
      shortcut: 'G B',
      action: () => {
        onNavigate('donor-receiver', 'leaderboard');
        onClose();
      },
    },
    {
      id: 'nav-donate',
      title: 'Donate Food Surplus',
      subtitle: 'Log commercial banquet or restaurant surplus with HACCP check',
      category: 'Navigation',
      icon: 'volunteer_activism',
      shortcut: 'G D',
      action: () => {
        onNavigate('donor-receiver', 'donate');
        onClose();
      },
    },
    {
      id: 'nav-cvrptw',
      title: 'CVRPTW Fleet Dispatch',
      subtitle: 'Multi-stop vehicle routing with thermal decay constraints',
      category: 'Navigation',
      icon: 'local_shipping',
      shortcut: 'G F',
      action: () => {
        onNavigate('admin', 'cvrptw');
        onClose();
      },
    },
    {
      id: 'nav-arrhenius',
      title: 'Arrhenius Decay Predictor',
      subtitle: 'Dynamic microbial shelf-life model & real-time IoT temperature sensor tracking',
      category: 'Navigation',
      icon: 'thermostat',
      shortcut: 'G A',
      action: () => {
        onNavigate('admin', 'arrhenius');
        onClose();
      },
    },
    {
      id: 'nav-census',
      title: 'Community Need Census',
      subtitle: 'Shelter headcounts, vulnerable cluster GPS nodes and community reports',
      category: 'Navigation',
      icon: 'groups_3',
      shortcut: 'G C',
      action: () => {
        onNavigate('admin', 'census');
        onClose();
      },
    },
    {
      id: 'nav-profile',
      title: 'Donor Profile & Badges',
      subtitle: 'Haveli Banquets metrics, tier criteria breakdown & tax credits',
      category: 'Navigation',
      icon: 'badge',
      shortcut: 'G P',
      action: () => {
        onOpenProfile();
        onClose();
      },
    },

    // Actions
    {
      id: 'action-theme',
      title: isDarkMode ? 'Switch to Light Cream Mode' : 'Switch to Night Mode',
      subtitle: isDarkMode ? 'Restore warm cream #FAF6EE aesthetic' : 'Enable high-contrast night #0b111e mode with glowing accents',
      category: 'Actions',
      icon: isDarkMode ? 'light_mode' : 'dark_mode',
      shortcut: '⌘ D',
      action: () => {
        if (onToggleDarkMode) onToggleDarkMode();
        onClose();
      },
    },
    {
      id: 'action-rescue',
      title: 'Emergency Quick Rescue Dispatch',
      subtitle: 'Instant autonomous EV deployment for urgent perishables (<14m SLA)',
      category: 'Actions',
      icon: 'bolt',
      shortcut: '⌥ R',
      badge: 'URGENT',
      action: () => {
        onOpenQuickRescue();
        onClose();
      },
    },
    {
      id: 'action-copy-hotline',
      title: 'Copy 24/7 Rescue Hotline',
      subtitle: '1800-NOURISH (1800-668-7474) toll-free dispatch line',
      category: 'Actions',
      icon: 'content_copy',
      action: () => {
        navigator.clipboard.writeText('1800-668-7474');
        onTriggerToast('Toll-Free Hotline copied to clipboard: 1800-668-7474 ✓');
        onClose();
      },
    },
    {
      id: 'action-faq',
      title: 'Food Safety & FSSAI FAQs',
      subtitle: 'Sec 31-C Good Samaritan shield, 80G tax rules, and cold-chain FAQs',
      category: 'Actions',
      icon: 'help_outline',
      shortcut: '?',
      action: () => {
        onOpenFaq();
        onClose();
      },
    },

    // Platform Tools & Census
    {
      id: 'tool-census',
      title: 'Community Hunger Census Registry',
      subtitle: 'Review crowdsourced hunger census reports and field GPS coordinates',
      category: 'Tools & Architecture',
      icon: 'groups_3',
      badge: 'CENSUS',
      shortcut: '⌘ C',
      action: () => {
        onNavigate('admin', 'census');
        onClose();
      },
    },
  ];

  const filteredCommands = commands.filter((cmd) => {
    const q = query.toLowerCase().trim();
    if (!q) return true;
    return (
      cmd.title.toLowerCase().includes(q) ||
      cmd.subtitle.toLowerCase().includes(q) ||
      cmd.category.toLowerCase().includes(q)
    );
  });

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setSelectedIndex((prev) => (prev + 1) % Math.max(1, filteredCommands.length));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setSelectedIndex((prev) => (prev - 1 + filteredCommands.length) % Math.max(1, filteredCommands.length));
    } else if (e.key === 'Enter') {
      e.preventDefault();
      if (filteredCommands[selectedIndex]) {
        filteredCommands[selectedIndex].action();
      }
    } else if (e.key === 'Escape') {
      onClose();
    }
  };

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-start justify-center pt-16 md:pt-24 p-4 animate-in fade-in duration-200"
      onClick={onClose}
    >
      <div
        className="w-full max-w-2xl bg-white dark:bg-[#131b2e] rounded-2xl shadow-2xl border border-[#bccac0]/30 overflow-hidden flex flex-col max-h-[80vh]"
        onClick={(e) => e.stopPropagation()}
        onKeyDown={handleKeyDown}
      >
        {/* Search Input Bar */}
        <div className="flex items-center gap-3 px-4 py-3.5 border-b border-[#bccac0]/20 bg-[#faf8ff] dark:bg-[#0f172a]">
          <span className="material-symbols-outlined text-[#006948] dark:text-[#85f8c4] text-2xl">
            search
          </span>
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setSelectedIndex(0);
            }}
            placeholder="Type a command, search portal, or jump to route (e.g. 'leaderboard', 'rescue', 'dark')..."
            className="w-full bg-transparent text-sm md:text-base font-medium text-[#131b2e] dark:text-white placeholder-[#6d7a72] focus:outline-none"
          />
          <kbd className="hidden sm:inline-flex items-center gap-1 px-2 py-1 text-[11px] font-mono font-bold text-[#6d7a72] bg-[#eaedff] dark:bg-[#1e293b] rounded border border-[#bccac0]/30 shadow-2xs">
            ESC
          </kbd>
        </div>

        {/* Command List */}
        <div className="overflow-y-auto p-2 divide-y divide-[#bccac0]/10 flex-1">
          {filteredCommands.length === 0 ? (
            <div className="p-8 text-center">
              <span className="material-symbols-outlined text-4xl text-[#6d7a72] mb-2 block">
                search_off
              </span>
              <p className="text-sm font-bold text-[#131b2e] dark:text-white">No matching commands</p>
              <p className="text-xs text-[#6d7a72] mt-1">
                Try searching for 'rescue', 'leaderboard', 'dark mode', or 'cvrptw'
              </p>
            </div>
          ) : (
            filteredCommands.map((cmd, idx) => {
              const isSelected = idx === selectedIndex;
              return (
                <div
                  key={cmd.id}
                  onClick={() => cmd.action()}
                  onMouseEnter={() => setSelectedIndex(idx)}
                  className={`flex items-center justify-between p-3 rounded-xl cursor-pointer transition-all ${
                    isSelected
                      ? 'bg-[#006948] text-white shadow-sm'
                      : 'hover:bg-[#eaedff] dark:hover:bg-[#1e293b] text-[#131b2e] dark:text-[#e2e8f0]'
                  }`}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div
                      className={`w-9 h-9 rounded-lg flex items-center justify-center shrink-0 ${
                        isSelected
                          ? 'bg-white/20 text-white'
                          : 'bg-[#85f8c4]/30 text-[#006948] dark:bg-white/10 dark:text-[#85f8c4]'
                      }`}
                    >
                      <span className="material-symbols-outlined text-xl">{cmd.icon}</span>
                    </div>
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-bold truncate">{cmd.title}</span>
                        {cmd.badge && (
                          <span
                            className={`text-[10px] font-mono px-1.5 py-0.5 rounded uppercase font-bold tracking-wider ${
                              isSelected
                                ? 'bg-white text-[#006948]'
                                : 'bg-amber-100 text-amber-900 dark:bg-amber-900/40 dark:text-amber-200'
                            }`}
                          >
                            {cmd.badge}
                          </span>
                        )}
                      </div>
                      <p
                        className={`text-xs truncate ${
                          isSelected ? 'text-white/80' : 'text-[#6d7a72] dark:text-[#94a3b8]'
                        }`}
                      >
                        {cmd.subtitle}
                      </p>
                    </div>
                  </div>

                  {cmd.shortcut && (
                    <kbd
                      className={`hidden sm:inline-flex items-center px-2 py-1 text-[11px] font-mono rounded border text-xs font-semibold shrink-0 ml-3 ${
                        isSelected
                          ? 'bg-white/20 border-white/30 text-white'
                          : 'bg-[#faf8ff] dark:bg-[#0f172a] border-[#bccac0]/30 text-[#6d7a72] dark:text-[#94a3b8]'
                      }`}
                    >
                      {cmd.shortcut}
                    </kbd>
                  )}
                </div>
              );
            })
          )}
        </div>

        {/* Footer info bar */}
        <div className="px-4 py-2.5 bg-[#faf8ff] dark:bg-[#0f172a] border-t border-[#bccac0]/20 flex items-center justify-between text-[11px] text-[#6d7a72] dark:text-[#94a3b8]">
          <div className="flex items-center gap-3">
            <span>
              <kbd className="px-1.5 py-0.5 rounded bg-white dark:bg-black/30 border border-current text-[10px] font-mono">
                ↑
              </kbd>{' '}
              <kbd className="px-1.5 py-0.5 rounded bg-white dark:bg-black/30 border border-current text-[10px] font-mono">
                ↓
              </kbd>{' '}
              to navigate
            </span>
            <span>
              <kbd className="px-1.5 py-0.5 rounded bg-white dark:bg-black/30 border border-current text-[10px] font-mono">
                ↵
              </kbd>{' '}
              to select
            </span>
          </div>
          <span className="font-semibold text-[#006948] dark:text-[#85f8c4]">
            ⌘K Universal Command Palette
          </span>
        </div>
      </div>
    </div>
  );
};
