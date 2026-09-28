import React from 'react';

interface EmptyStateProps {
  title: string;
  description: string;
  actionLabel?: string;
  onAction?: () => void;
}

export const EmptyState: React.FC<EmptyStateProps> = ({
  title,
  description,
  actionLabel,
  onAction,
}) => {
  return (
    <div className="border border-neutral-800 bg-neutral-900/40 p-8 text-center my-4">
      <h3 className="text-sm font-semibold text-neutral-200">{title}</h3>
      <p className="mt-1 text-xs text-neutral-400 max-w-md mx-auto leading-relaxed">{description}</p>
      {actionLabel && onAction && (
        <div className="mt-4">
          <button
            type="button"
            onClick={onAction}
            className="px-3 py-1.5 text-xs font-medium text-neutral-900 bg-neutral-100 hover:bg-white rounded transition-colors"
          >
            {actionLabel}
          </button>
        </div>
      )}
    </div>
  );
};
