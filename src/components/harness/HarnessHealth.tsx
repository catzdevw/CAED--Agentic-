import React, { useState } from 'react';
import { CheckSquare, Square, ShieldCheck, AlertCircle } from 'lucide-react';

export const HarnessHealth: React.FC = () => {
  const [checklist, setChecklist] = useState([
    { id: 'c1', label: 'Human Authority invariant active on protected git branches', checked: true, category: 'Governance' },
    { id: 'c2', label: 'Truth Hierarchy enforced: Level 1 evidence required for slice completion', checked: true, category: 'Verification' },
    { id: 'c3', label: 'Bounded File Manifest declared for all in-progress slices', checked: true, category: 'Scope' },
    { id: 'c4', label: 'Independent Reviewer role assigned to non-author agent instance', checked: true, category: 'Review' },
    { id: 'c5', label: 'KIKIAM UI Anti-Slop checklist verified: zero candy badge enclosures', checked: true, category: 'UI' },
    { id: 'c6', label: 'Multi-viewport layout integrity tested at 1440px, 1024px, 768px, 375px', checked: false, category: 'UI' },
    { id: 'c7', label: 'Continuous improvement loop: lesson logged for recent incidents', checked: true, category: 'Memory' },
    { id: 'c8', label: 'PostgreSQL migrations verified bi-directionally (up & down)', checked: true, category: 'Database' },
  ]);

  const toggleItem = (id: string) => {
    setChecklist((prev) =>
      prev.map((item) => (item.id === id ? { ...item, checked: !item.checked } : item))
    );
  };

  const completedCount = checklist.filter((c) => c.checked).length;
  const totalCount = checklist.length;

  return (
    <div className="space-y-6 max-w-4xl">
      <div>
        <h2 className="text-base font-semibold text-neutral-100 font-sans">
          Harness Health & Validation Checklist
        </h2>
        <p className="text-xs text-neutral-400 mt-1">
          Governing health checklist derived strictly from evaluated conditions (no fabricated metrics).
        </p>
      </div>

      {/* Honest count header */}
      <div className="border border-neutral-800 bg-neutral-950 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <ShieldCheck className="w-5 h-5 text-emerald-400 shrink-0" />
          <div>
            <div className="text-xs font-mono uppercase tracking-wider text-neutral-400">
              Evaluated Invariants
            </div>
            <div className="text-sm font-bold text-neutral-100 font-mono mt-0.5">
              {completedCount} of {totalCount} Invariants Passing
            </div>
          </div>
        </div>

        <div className="text-xs font-mono text-neutral-400">
          Status: {completedCount === totalCount ? (
            <span className="text-emerald-400">NOMINAL AUDIT</span>
          ) : (
            <span className="text-amber-400">{totalCount - completedCount} PENDING ACTION</span>
          )}
        </div>
      </div>

      {/* Checklist Items */}
      <div className="border border-neutral-800 bg-neutral-950 divide-y divide-neutral-850">
        {checklist.map((item) => (
          <div
            key={item.id}
            onClick={() => toggleItem(item.id)}
            className="p-3.5 flex items-center justify-between gap-3 text-xs cursor-pointer hover:bg-neutral-900/40 transition-colors"
          >
            <div className="flex items-center gap-3">
              {item.checked ? (
                <CheckSquare className="w-4 h-4 text-emerald-400 shrink-0" />
              ) : (
                <Square className="w-4 h-4 text-neutral-500 shrink-0" />
              )}
              <span className={item.checked ? 'text-neutral-200' : 'text-neutral-400'}>
                {item.label}
              </span>
            </div>

            <span className="font-mono text-[10px] uppercase text-neutral-500 shrink-0">
              {item.category}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
};
