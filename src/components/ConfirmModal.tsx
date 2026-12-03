import React from 'react';

interface ConfirmModalProps {
  isOpen: boolean;
  title: string;
  message: string;
  confirmLabel?: string;
  cancelLabel?: string;
  isDestructive?: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}

export const ConfirmModal: React.FC<ConfirmModalProps> = ({
  isOpen,
  title,
  message,
  confirmLabel = 'Confirm Action',
  cancelLabel = 'Cancel',
  isDestructive = false,
  onConfirm,
  onCancel,
}) => {
  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 animate-in fade-in duration-200"
      onClick={onCancel}
    >
      <div
        className="w-full max-w-md bg-white dark:bg-[#131b2e] rounded-2xl shadow-2xl border border-[#bccac0]/30 overflow-hidden flex flex-col animate-in zoom-in-95 duration-200"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="p-5 flex items-start gap-3.5">
          <div
            className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
              isDestructive
                ? 'bg-rose-100 text-rose-600 dark:bg-rose-950/40 dark:text-rose-400'
                : 'bg-amber-100 text-amber-700 dark:bg-amber-950/40 dark:text-amber-400'
            }`}
          >
            <span className="material-symbols-outlined text-2xl">
              {isDestructive ? 'warning' : 'help_outline'}
            </span>
          </div>

          <div>
            <h3 className="text-base font-bold text-[#131b2e] dark:text-white font-headline">
              {title}
            </h3>
            <p className="text-xs text-[#6d7a72] dark:text-[#94a3b8] mt-1.5 leading-relaxed">
              {message}
            </p>
          </div>
        </div>

        <div className="p-3.5 bg-[#faf8ff] dark:bg-[#0f172a] border-t border-[#bccac0]/20 flex items-center justify-end gap-2 text-xs font-bold">
          <button
            onClick={onCancel}
            className="px-3.5 py-1.5 rounded-lg border border-[#bccac0]/30 text-[#131b2e] dark:text-white hover:bg-black/5 dark:hover:bg-white/5 transition-colors cursor-pointer"
          >
            {cancelLabel}
          </button>
          <button
            onClick={onConfirm}
            className={`px-4 py-1.5 rounded-lg text-white transition-all shadow-sm cursor-pointer ${
              isDestructive
                ? 'bg-rose-600 hover:bg-rose-700'
                : 'bg-[#006948] hover:bg-[#005137]'
            }`}
          >
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
};
