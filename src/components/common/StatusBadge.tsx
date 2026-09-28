import React from 'react';
import { GateStatus, ProjectStatus, SliceStatus } from '../../types';

interface StatusBadgeProps {
  status: GateStatus | ProjectStatus | SliceStatus | string;
  size?: 'sm' | 'md';
}

export const StatusBadge: React.FC<StatusBadgeProps> = ({ status, size = 'md' }) => {
  let dotColor = 'bg-neutral-500';
  let textColor = 'text-neutral-400';
  const label = status;

  switch (status) {
    case 'PASS':
    case 'Active':
    case 'COMPLETED':
    case 'DONE':
    case 'CONNECTED':
    case 'Standard':
    case 'In Active Use':
    case 'APPROVED':
      dotColor = 'bg-emerald-500';
      textColor = 'text-emerald-400';
      break;

    case 'IMPLEMENTING':
    case 'VERIFYING':
    case 'IN_PROGRESS':
    case 'Proficient':
      dotColor = 'bg-sky-500';
      textColor = 'text-sky-400';
      break;

    case 'PENDING':
    case 'PLANNING':
    case 'Planning':
    case 'CONFIGURATION_REQUIRED':
    case 'Active Study':
    case 'PENDING_HUMAN_REVIEW':
      dotColor = 'bg-amber-500';
      textColor = 'text-amber-400';
      break;

    case 'FAILED':
    case 'BLOCKED':
    case 'Paused':
    case 'REJECTED':
      dotColor = 'bg-rose-500';
      textColor = 'text-rose-400';
      break;

    case 'NOT_EVALUATED':
    case 'NOT_CONNECTED':
    case 'UNAVAILABLE':
    case 'Archived':
    case 'Experimental':
    case 'Evaluating':
      dotColor = 'bg-neutral-500';
      textColor = 'text-neutral-400';
      break;

    default:
      dotColor = 'bg-neutral-500';
      textColor = 'text-neutral-300';
  }

  const dotSize = size === 'sm' ? 'w-1.5 h-1.5' : 'w-2 h-2';
  const textSize = size === 'sm' ? 'text-xs' : 'text-xs';

  return (
    <span className={`inline-flex items-center gap-1.5 font-mono ${textSize} ${textColor}`}>
      <span className={`inline-block rounded-full ${dotSize} ${dotColor}`} aria-hidden="true" />
      <span>{label}</span>
    </span>
  );
};
