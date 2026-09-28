import React, { useEffect } from 'react';

interface ToastProps {
  message: string | null;
  onClose: () => void;
}

export const Toast: React.FC<ToastProps> = ({ message, onClose }) => {
  useEffect(() => {
    if (!message) return;
    const timer = setTimeout(() => {
      onClose();
    }, 2500);
    return () => clearTimeout(timer);
  }, [message, onClose]);

  if (!message) return null;

  return (
    <div className="fixed bottom-6 right-6 z-50 flex items-center gap-2 bg-neutral-900 border border-neutral-700 text-neutral-100 text-xs px-3.5 py-2.5 shadow-xl transition-all font-mono">
      <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
      <span>{message}</span>
    </div>
  );
};
