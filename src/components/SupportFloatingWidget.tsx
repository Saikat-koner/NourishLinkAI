import React, { useState, useRef, useEffect } from 'react';
import { requestAssistantChat } from '../utils/geminiClient.ts';
import { useLanguage } from '../context/LanguageContext.tsx';
import { ActivePortal, AdminSubTab, DonorReceiverSubTab } from '../types.ts';

interface SupportFloatingWidgetProps {
  onOpenQuickRescue: () => void;
  onTriggerToast: (msg: string, type?: 'success' | 'error' | 'info', onUndo?: () => void, undoLabel?: string) => void;
  isRemoved?: boolean;
  onRestore?: () => void;
  onRemove?: () => void;
  activePortal?: ActivePortal;
  onNavigate?: (portal: ActivePortal, subTab?: AdminSubTab | DonorReceiverSubTab) => void;
}

interface ChatBubble {
  sender: 'bot' | 'user';
  text: string;
  time: string;
  isError?: boolean;
  suggestedAction?: 'quick-rescue' | 'arrhenius' | 'donate' | 'census';
}

export const SupportFloatingWidget: React.FC<SupportFloatingWidgetProps> = ({
  onOpenQuickRescue,
  onTriggerToast,
  isRemoved = false,
  onRestore,
  onRemove,
  activePortal = 'home',
  onNavigate,
}) => {
  const { currentLanguageInfo } = useLanguage();
  const [isOpen, setIsOpen] = useState(false);
  const [localRemoved, setLocalRemoved] = useState(false);
  const [messages, setMessages] = useState<ChatBubble[]>([
    {
      sender: 'bot',
      text: 'Welcome to NourishLink AI Global Operations (Gemini Coordinator). Ask about HACCP food safety, FSSAI Sec. 31-C immunity, urgent rescue dispatch, or Arrhenius shelf life in any of our 40 languages.',
      time: 'Just now',
    },
  ]);
  const [inputValue, setInputValue] = useState('');
  const [isSending, setIsSending] = useState(false);

  // Moveable / Draggable state
  const [position, setPosition] = useState<{ x: number; y: number } | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const dragStartRef = useRef<{ startX: number; startY: number; posX: number; posY: number }>({
    startX: 0,
    startY: 0,
    posX: 24,
    posY: 24,
  });
  const widgetRef = useRef<HTMLDivElement>(null);

  // Initialize position to bottom-left on mount
  useEffect(() => {
    const defaultX = 24;
    const defaultY = window.innerHeight - 80;
    setPosition({ x: defaultX, y: Math.max(100, defaultY) });
  }, []);

  // Update bounds on window resize
  useEffect(() => {
    const handleResize = () => {
      setPosition((prev) => {
        if (!prev) return null;
        const maxX = window.innerWidth - 300;
        const maxY = window.innerHeight - 80;
        return {
          x: Math.max(10, Math.min(maxX, prev.x)),
          y: Math.max(60, Math.min(maxY, prev.y)),
        };
      });
    };
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  const handlePointerDown = (e: React.PointerEvent) => {
    // Only drag from handle or header, or when clicking drag grip
    const target = e.target as HTMLElement;
    if (target.closest('button:not([data-drag-handle="true"])') || target.closest('input')) {
      return;
    }

    e.preventDefault();
    setIsDragging(true);
    const rect = widgetRef.current?.getBoundingClientRect();
    const currentX = rect ? rect.left : (position?.x || 24);
    const currentY = rect ? rect.top : (position?.y || window.innerHeight - 80);

    dragStartRef.current = {
      startX: e.clientX,
      startY: e.clientY,
      posX: currentX,
      posY: currentY,
    };

    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
  };

  const handlePointerMove = (e: React.PointerEvent) => {
    if (!isDragging) return;
    const dx = e.clientX - dragStartRef.current.startX;
    const dy = e.clientY - dragStartRef.current.startY;

    const widgetWidth = widgetRef.current?.offsetWidth || 220;
    const widgetHeight = widgetRef.current?.offsetHeight || 60;

    const maxX = window.innerWidth - widgetWidth - 10;
    const maxY = window.innerHeight - widgetHeight - 10;

    const newX = Math.max(10, Math.min(maxX, dragStartRef.current.posX + dx));
    const newY = Math.max(60, Math.min(maxY, dragStartRef.current.posY + dy));

    setPosition({ x: newX, y: newY });
  };

  const handlePointerUp = (e: React.PointerEvent) => {
    if (isDragging) {
      setIsDragging(false);
      try {
        (e.currentTarget as HTMLElement).releasePointerCapture(e.pointerId);
      } catch {
        // ignore pointer capture release if not active
      }
    }
  };

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputValue.trim() || isSending) return;

    const userText = inputValue.trim();
    const nowLabel = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    const nextHistory: ChatBubble[] = [
      ...messages,
      { sender: 'user', text: userText, time: nowLabel },
    ];
    setMessages(nextHistory);
    setInputValue('');
    setIsSending(true);

    try {
      const apiMessages = nextHistory
        .filter((m) => !m.isError)
        .map((m) => ({
          role: m.sender === 'user' ? ('user' as const) : ('assistant' as const),
          text: m.text,
        }));

      const res = await requestAssistantChat({
        messages: apiMessages,
        languageName: `${currentLanguageInfo.name} (${currentLanguageInfo.nativeName})`,
        activePortal,
      });

      setMessages((prev) => [
        ...prev,
        {
          sender: 'bot',
          text: res.reply,
          time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          suggestedAction: res.suggestedAction,
        },
      ]);
    } catch (err) {
      const errMsg = err instanceof Error ? err.message : 'Unable to reach Gemini dispatch assistant.';
      setMessages((prev) => [
        ...prev,
        {
          sender: 'bot',
          text: errMsg,
          time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          isError: true,
        },
      ]);
    } finally {
      setIsSending(false);
    }
  };

  const handleSuggestedAction = (action: 'quick-rescue' | 'arrhenius' | 'donate' | 'census') => {
    setIsOpen(false);
    if (action === 'quick-rescue') {
      onOpenQuickRescue();
    } else if (action === 'arrhenius' && onNavigate) {
      onNavigate('admin', 'arrhenius');
    } else if (action === 'donate' && onNavigate) {
      onNavigate('donor-receiver', 'donate');
    } else if (action === 'census' && onNavigate) {
      onNavigate('admin', 'census');
    }
  };

  const handleRemoveWidget = () => {
    setLocalRemoved(true);
    if (onRemove) onRemove();

    onTriggerToast(
      '24/7 Rescue Desk removed from screen.',
      'info',
      () => {
        setLocalRemoved(false);
        if (onRestore) onRestore();
      },
      'Undo'
    );
  };

  if (isRemoved || localRemoved) return null;

  const stylePosition: React.CSSProperties = position
    ? {
        position: 'fixed',
        left: `${position.x}px`,
        top: `${position.y}px`,
        touchAction: 'none',
      }
    : {
        position: 'fixed',
        left: '24px',
        bottom: '24px',
        touchAction: 'none',
      };

  return (
    <div
      ref={widgetRef}
      style={stylePosition}
      className={`z-50 select-none transition-shadow ${
        isDragging ? 'opacity-90 shadow-2xl scale-102 cursor-grabbing' : ''
      }`}
    >
      {/* 1. Closed State: Moveable & Removable Floating Pill */}
      {!isOpen ? (
        <div
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          className="flex items-center gap-1 p-0.5 bg-[#006948] text-white rounded-full shadow-lg border border-white/30 backdrop-blur-md cursor-grab active:cursor-grabbing hover:scale-102 transition-all group scale-90 sm:scale-100"
          title="Drag to move • Click to open 24/7 Rescue Desk"
        >
          {/* Main Action Button - Small 24/7 Desk */}
          <button
            onClick={() => setIsOpen(true)}
            type="button"
            aria-label="Open 24/7 Rescue Support Desk"
            className="flex items-center gap-1.5 pl-2 pr-1 py-0.5 text-[11px] font-bold cursor-pointer"
          >
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#85f8c4] opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-[#85f8c4]"></span>
            </span>
            <span className="material-symbols-outlined text-sm">support_agent</span>
            <span>24/7 Desk</span>
          </button>

          {/* Close Button */}
          <button
            onClick={(e) => {
              e.stopPropagation();
              handleRemoveWidget();
            }}
            type="button"
            title="Dismiss 24/7 desk"
            aria-label="Dismiss 24/7 desk"
            className="w-5 h-5 rounded-full bg-black/20 hover:bg-black/40 text-white/80 hover:text-white flex items-center justify-center transition-colors cursor-pointer mr-0.5"
          >
            <span className="material-symbols-outlined text-xs">close</span>
          </button>
        </div>
      ) : (
        /* 2. Open State: Moveable & Removable Floating Popover Dialog */
        <div
          className="w-[90vw] sm:w-96 bg-white dark:bg-[#131b2e] rounded-2xl shadow-2xl border border-[#bccac0]/30 overflow-hidden flex flex-col max-h-[500px] animate-in zoom-in-95 duration-200"
        >
          {/* Draggable Header */}
          <div
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerUp}
            className="bg-[#006948] p-3 text-white flex items-center justify-between cursor-grab active:cursor-grabbing border-b border-white/10"
            title="Drag to reposition chat popover"
          >
            <div className="flex items-center gap-2">
              <span className="material-symbols-outlined text-white/60 text-base" title="Drag handle">
                drag_indicator
              </span>
              <div className="w-7 h-7 rounded-lg bg-white/10 flex items-center justify-center">
                <span className="material-symbols-outlined text-base">support_agent</span>
              </div>
              <div>
                <h4 className="text-xs font-bold font-headline leading-tight">Corridor Dispatch Desk</h4>
                <div className="flex items-center gap-1.5 text-[10px] text-[#85f8c4]">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#85f8c4] animate-pulse"></span>
                  <span>Active • 1800-NOURISH</span>
                </div>
              </div>
            </div>

            <div className="flex items-center gap-1">
              {/* Reset to Bottom-Left */}
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  setPosition({ x: 24, y: window.innerHeight - 80 });
                }}
                title="Reset position to bottom-left"
                className="w-7 h-7 rounded-lg bg-white/10 hover:bg-white/20 text-white flex items-center justify-center transition-colors cursor-pointer"
              >
                <span className="material-symbols-outlined text-sm">restart_alt</span>
              </button>

              {/* Minimize */}
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  setIsOpen(false);
                }}
                title="Minimize chat"
                className="w-7 h-7 rounded-lg bg-white/10 hover:bg-white/20 text-white flex items-center justify-center transition-colors cursor-pointer"
              >
                <span className="material-symbols-outlined text-sm">remove</span>
              </button>

              {/* Removable: Close / Remove completely */}
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  handleRemoveWidget();
                }}
                title="Remove widget completely"
                className="w-7 h-7 rounded-lg bg-rose-600/80 hover:bg-rose-600 text-white flex items-center justify-center transition-colors cursor-pointer"
              >
                <span className="material-symbols-outlined text-sm">close</span>
              </button>
            </div>
          </div>

          {/* Hotline Quick Actions */}
          <div className="bg-[#f5fff7] dark:bg-emerald-950/30 p-2.5 border-b border-[#bccac0]/20 flex items-center justify-between text-xs">
            <div className="flex items-center gap-2">
              <span className="material-symbols-outlined text-emerald-700 dark:text-emerald-300 text-base">call</span>
              <span className="font-bold text-emerald-900 dark:text-emerald-200 text-[11px]">1800-668-7474</span>
            </div>
            <div className="flex items-center gap-1.5">
              <button
                onClick={() => {
                  navigator.clipboard.writeText('1800-668-7474');
                  onTriggerToast('Hotline copied to clipboard: 1800-668-7474 ✓');
                }}
                className="px-2 py-0.5 bg-white dark:bg-black/30 border border-[#bccac0]/30 text-[10px] font-bold rounded text-[#006948] dark:text-[#85f8c4] hover:bg-emerald-50 cursor-pointer"
              >
                Copy
              </button>
              <button
                onClick={() => {
                  setIsOpen(false);
                  onOpenQuickRescue();
                }}
                className="px-2 py-0.5 bg-[#904d00] hover:bg-[#6e3900] text-white text-[10px] font-bold rounded shadow-2xs cursor-pointer"
              >
                SOS Dispatch
              </button>
            </div>
          </div>

          {/* Chat Messages */}
          <div className="flex-1 overflow-y-auto p-3 space-y-2.5 text-xs max-h-60">
            {messages.map((m, idx) => (
              <div
                key={idx}
                className={`flex flex-col ${
                  m.sender === 'user' ? 'items-end' : 'items-start'
                }`}
              >
                <div
                  className={`max-w-[88%] p-2.5 rounded-xl space-y-2 ${
                    m.sender === 'user'
                      ? 'bg-[#006948] text-white rounded-br-xs'
                      : m.isError
                      ? 'bg-rose-50 dark:bg-rose-950/40 text-rose-700 dark:text-rose-300 border border-rose-200 dark:border-rose-900 rounded-bl-xs'
                      : 'bg-[#faf8ff] dark:bg-[#0f172a] text-[#131b2e] dark:text-white border border-[#bccac0]/25 rounded-bl-xs'
                  }`}
                >
                  <p className="leading-relaxed">{m.text}</p>
                  {m.suggestedAction && (
                    <button
                      type="button"
                      onClick={() => handleSuggestedAction(m.suggestedAction!)}
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#006948] text-white text-[10px] font-bold hover:bg-[#00855d] transition-colors cursor-pointer"
                    >
                      <span className="material-symbols-outlined text-xs">arrow_forward</span>
                      <span>
                        {m.suggestedAction === 'quick-rescue'
                          ? 'Open Quick Rescue'
                          : m.suggestedAction === 'arrhenius'
                          ? 'Open Arrhenius Predictor'
                          : m.suggestedAction === 'donate'
                          ? 'Open Donor Intake'
                          : 'Open Need Census'}
                      </span>
                    </button>
                  )}
                </div>
                <span className="text-[9px] text-[#6d7a72] mt-0.5 px-1">{m.time}</span>
              </div>
            ))}
            {isSending && (
              <div className="flex items-start">
                <div className="px-3 py-2 rounded-xl bg-[#faf8ff] dark:bg-[#0f172a] text-[#006948] dark:text-[#85f8c4] border border-[#bccac0]/25 text-[11px] font-medium flex items-center gap-1.5">
                  <span className="material-symbols-outlined text-sm animate-spin">progress_activity</span>
                  <span>Gemini Coordinator thinking...</span>
                </div>
              </div>
            )}
          </div>

          {/* Quick Prompt Chips */}
          <div className="p-2 border-t border-[#bccac0]/15 flex items-center gap-1.5 overflow-x-auto text-[10px]">
            <button
              type="button"
              onClick={() => setInputValue('Is cooked paneer gravy safe after 3 hours at 32°C?')}
              className="px-2 py-1 bg-[#eaedff] dark:bg-[#1e293b] rounded-md whitespace-nowrap text-[#131b2e] dark:text-white hover:bg-[#d2d9f4] cursor-pointer"
            >
              🌡 Safe temp check?
            </button>
            <button
              type="button"
              onClick={() => setInputValue('Explain FSSAI Sec 31-C legal immunity for donors')}
              className="px-2 py-1 bg-[#eaedff] dark:bg-[#1e293b] rounded-md whitespace-nowrap text-[#131b2e] dark:text-white hover:bg-[#d2d9f4] cursor-pointer"
            >
              🛡 Legal Immunity?
            </button>
            <button
              type="button"
              onClick={() => setInputValue('How do I claim 80G tax receipt for banquet surplus?')}
              className="px-2 py-1 bg-[#eaedff] dark:bg-[#1e293b] rounded-md whitespace-nowrap text-[#131b2e] dark:text-white hover:bg-[#d2d9f4] cursor-pointer"
            >
              🧾 Tax Benefits?
            </button>
          </div>

          {/* Input Form */}
          <form onSubmit={handleSendMessage} className="p-2.5 border-t border-[#bccac0]/20 flex items-center gap-2 bg-[#faf8ff] dark:bg-[#0f172a]">
            <input
              type="text"
              value={inputValue}
              disabled={isSending}
              onChange={(e) => setInputValue(e.target.value)}
              placeholder={`Ask Gemini Coordinator (${currentLanguageInfo.nativeName})...`}
              className="flex-1 bg-white dark:bg-[#131b2e] border border-[#bccac0]/30 rounded-lg px-2.5 py-1.5 text-xs text-[#131b2e] dark:text-white focus:outline-none focus:ring-1 focus:ring-[#006948]"
            />
            <button
              type="submit"
              disabled={!inputValue.trim() || isSending}
              className="p-1.5 bg-[#006948] disabled:opacity-40 text-white rounded-lg hover:bg-[#005137] transition-all cursor-pointer"
            >
              <span className="material-symbols-outlined text-base">send</span>
            </button>
          </form>
        </div>
      )}
    </div>
  );
};
