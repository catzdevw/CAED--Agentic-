import React from 'react';
import { GateStatus, ProjectStatus, SliceStatus } from '../../types';

interface StatusBadgeProps {
  status: GateStatus | ProjectStatus | SliceStatus | string;
  size?: 'sm' | 'md';
}

const LABELS: Record<string, string> = {
  Active: 'ACTIVE',
  Planning: 'PLANNING',
  Paused: 'PAUSED',
  Completed: 'COMPLETED',
  Archived: 'ARCHIVED',
  'In Active Use': 'IN_ACTIVE_USE',
  'Active Study': 'LEARNING',
  'Not Connected': 'NOT_CONNECTED',
};

export const StatusBadge: React.FC<StatusBadgeProps> = ({ status, size = 'md' }) => {
  let dotColor = 'bg-neutral-500';
  let textColor = 'text-neutral-400';

  switch (status) {
    case 'PASS':
    case 'LIVE':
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

    case 'WARN':
    case 'STALE':
    case 'PENDING':
    case 'PLANNING':
    case 'Planning':
    case 'CONFIGURATION_REQUIRED':
    case 'Active Study':
    case 'PENDING_HUMAN_REVIEW':
    case 'RATE_LIMITED':
      dotColor = 'bg-amber-500';
      textColor = 'text-amber-400';
      break;

    case 'FAIL':
    case 'FAILED':
    case 'ERROR':
    case 'AUTH_FAILED':
    case 'BLOCKED':
    case 'Paused':
    case 'REJECTED':
      dotColor = 'bg-rose-500';
      textColor = 'text-rose-400';
      break;

    case 'NOT_EVALUATED':
    case 'NOT_CONNECTED':
    case 'NOT_CONFIGURED':
    case 'UNAVAILABLE':
    case 'Archived':
    case 'Experimental':
    case 'Evaluating':
      dotColor = 'bg-neutral-500';
      textColor = 'text-neutral-400';
      break;
  }

  const dotSize = size === 'sm' ? 'w-1.5 h-1.5' : 'w-2 h-2';
  const label = LABELS[String(status)] || String(status).toUpperCase().replace(/\s+/g, '_');

  return (
    <span
      className={`inline-flex items-center gap-1.5 font-mono text-[11px] ${textColor}`}
      aria-label={'Status: ' + label}
    >
      <span className={`inline-block rounded-full ${dotSize} ${dotColor}`} aria-hidden="true" />
      <span>{label}</span>
    </span>
  );
};
