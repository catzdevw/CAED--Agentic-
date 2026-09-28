import React from 'react';
import { AlertTriangle } from 'lucide-react';
import { ModalDialog } from './ModalDialog';

interface ConfirmDialogProps {
  open: boolean;
  title: string;
  description: string;
  confirmLabel: string;
  cancelLabel?: string;
  destructive?: boolean;
  busy?: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}

export const ConfirmDialog: React.FC<ConfirmDialogProps> = ({
  open,
  title,
  description,
  confirmLabel,
  cancelLabel = 'Cancel',
  destructive = false,
  busy = false,
  onConfirm,
  onCancel,
}) => {
  const titleId = 'confirm-dialog-title';
  const descriptionId = 'confirm-dialog-description';

  return (
    <ModalDialog
      open={open}
      onClose={() => {
        if (!busy) onCancel();
      }}
      labelledBy={titleId}
      describedBy={descriptionId}
      className="max-w-md"
    >
      <div className="p-5">
        <div className="flex items-start gap-3">
          <AlertTriangle
            className={`w-4 h-4 mt-0.5 shrink-0 ${
              destructive ? 'text-rose-400' : 'text-amber-400'
            }`}
            aria-hidden="true"
          />
          <div>
            <h2 id={titleId} className="text-sm font-semibold text-neutral-100">
              {title}
            </h2>
            <p id={descriptionId} className="mt-1 text-xs leading-relaxed text-neutral-400">
              {description}
            </p>
          </div>
        </div>

        <div className="mt-5 pt-4 border-t border-neutral-800 flex justify-end gap-2">
          <button
            type="button"
            onClick={onCancel}
            disabled={busy}
            className="px-3 py-1.5 text-xs font-mono text-neutral-300 hover:text-white disabled:opacity-50"
          >
            {cancelLabel}
          </button>
          <button
            type="button"
            onClick={onConfirm}
            disabled={busy}
            className={`px-3 py-1.5 text-xs font-mono font-medium disabled:opacity-50 ${
              destructive
                ? 'bg-rose-200 text-rose-950 hover:bg-rose-100'
                : 'bg-neutral-100 text-neutral-950 hover:bg-white'
            }`}
          >
            {busy ? 'Working…' : confirmLabel}
          </button>
        </div>
      </div>
    </ModalDialog>
  );
};
