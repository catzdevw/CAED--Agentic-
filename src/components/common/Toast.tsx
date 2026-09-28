import React, { useEffect } from 'react';
import { AlertCircle, CheckCircle2, Info, X } from 'lucide-react';

interface ToastProps {
  message: string | null;
  onClose: () => void;
}

export const Toast: React.FC<ToastProps> = ({ message, onClose }) => {
  const isError = Boolean(message && /fail|error|unavailable|rejected|denied/i.test(message));
  const isSuccess = Boolean(
    message && /saved|copied|created|updated|deleted|archived|synced|completed|persisted/i.test(message)
  );

  useEffect(() => {
    if (!message) return;
    const timer = window.setTimeout(
      onClose,
      isError ? 6500 : 3200
    );
    return () => window.clearTimeout(timer);
  }, [message, onClose, isError]);

  if (!message) return null;

  const Icon = isError ? AlertCircle : isSuccess ? CheckCircle2 : Info;
  const tone = isError
    ? 'border-rose-800/70 text-rose-100'
    : isSuccess
      ? 'border-emerald-800/60 text-neutral-100'
      : 'border-neutral-700 text-neutral-100';

  return (
    <div
      role={isError ? 'alert' : 'status'}
      aria-live={isError ? 'assertive' : 'polite'}
      className={`fixed bottom-4 left-4 right-4 sm:left-auto sm:right-6 sm:bottom-6 sm:max-w-md z-[70] flex items-start gap-2.5 bg-neutral-900 border px-3.5 py-3 shadow-xl font-mono text-xs ${tone}`}
    >
      <Icon
        className={`w-4 h-4 mt-0.5 shrink-0 ${
          isError ? 'text-rose-400' : isSuccess ? 'text-emerald-400' : 'text-neutral-400'
        }`}
        aria-hidden="true"
      />
      <span className="flex-1 leading-relaxed">{message}</span>
      <button
        type="button"
        onClick={onClose}
        className="p-0.5 text-neutral-500 hover:text-white"
        aria-label="Dismiss notification"
      >
        <X className="w-3.5 h-3.5" />
      </button>
    </div>
  );
};
