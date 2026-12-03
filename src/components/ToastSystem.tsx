import React, { useEffect, useState } from 'react';

export interface ToastItem {
  id: string;
  message: string;
  type?: 'success' | 'error' | 'info';
  onUndo?: () => void;
  undoLabel?: string;
  durationMs?: number;
}

interface ToastSystemProps {
  toasts: ToastItem[];
  onDismiss: (id: string) => void;
}

export const ToastSystem: React.FC<ToastSystemProps> = ({ toasts, onDismiss }) => {
  return (
    <div
      aria-live="polite"
      className="fixed bottom-6 right-4 sm:right-6 z-50 flex flex-col gap-2.5 max-w-sm sm:max-w-md w-full pointer-events-none"
    >
      {toasts.map((toast) => (
        <ToastCard key={toast.id} toast={toast} onDismiss={() => onDismiss(toast.id)} />
      ))}
    </div>
  );
};

const ToastCard: React.FC<{ toast: ToastItem; onDismiss: () => void }> = ({
  toast,
  onDismiss,
}) => {
  const duration = toast.durationMs || 5000;
  const [progress, setProgress] = useState(100);

  useEffect(() => {
    const startTime = Date.now();
    const interval = setInterval(() => {
      const elapsed = Date.now() - startTime;
      const remaining = Math.max(0, 100 - (elapsed / duration) * 100);
      setProgress(remaining);
      if (remaining <= 0) {
        clearInterval(interval);
        onDismiss();
      }
    }, 50);

    return () => clearInterval(interval);
  }, [duration, onDismiss]);

  const iconMap = {
    success: 'check_circle',
    error: 'error',
    info: 'info',
  };

  const colorMap = {
    success: 'text-[#85f8c4]',
    error: 'text-rose-400',
    info: 'text-cyan-300',
  };

  return (
    <div className="pointer-events-auto bg-[#131b2e] dark:bg-[#0b111e] text-white rounded-xl shadow-2xl border border-white/10 p-3.5 flex flex-col gap-2 overflow-hidden animate-in slide-in-from-bottom duration-300 backdrop-blur-md">
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-2.5 min-w-0">
          <span className={`material-symbols-outlined text-xl shrink-0 ${colorMap[toast.type || 'success']}`}>
            {iconMap[toast.type || 'success']}
          </span>
          <span className="text-xs sm:text-sm font-medium leading-snug line-clamp-2">
            {toast.message}
          </span>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          {toast.onUndo && (
            <button
              onClick={() => {
                toast.onUndo?.();
                onDismiss();
              }}
              className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-bold text-[#85f8c4] bg-[#85f8c4]/15 hover:bg-[#85f8c4]/25 rounded-lg border border-[#85f8c4]/30 transition-all cursor-pointer focus-visible:ring-2 focus-visible:ring-[#85f8c4]"
            >
              <span className="material-symbols-outlined text-sm">undo</span>
              <span>{toast.undoLabel || 'Undo'}</span>
            </button>
          )}

          <button
            onClick={onDismiss}
            aria-label="Dismiss notification"
            className="p-1 text-white/60 hover:text-white rounded hover:bg-white/10 transition-colors"
          >
            <span className="material-symbols-outlined text-base">close</span>
          </button>
        </div>
      </div>

      {/* Progress countdown bar */}
      <div className="w-full bg-white/10 h-1 rounded-full overflow-hidden">
        <div
          className="h-full bg-gradient-to-r from-[#00855d] to-[#85f8c4] transition-all ease-linear"
          style={{ width: `${progress}%` }}
        />
      </div>
    </div>
  );
};
