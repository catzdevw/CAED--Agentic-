import React from 'react';
import { HARNESS_METADATA, HARNESS_DOCTRINE_PILLARS } from '../../data/harnessData';
import { ShieldCheck, GitBranch, GitCommit, FileText, ArrowRight } from 'lucide-react';
import { HarnessSubSection } from '../../types';

interface HarnessOverviewProps {
  onNavigateSub: (sub: HarnessSubSection) => void;
}

export const HarnessOverview: React.FC<HarnessOverviewProps> = ({ onNavigateSub }) => {
  return (
    <div className="space-y-6">
      {/* Harness Status Hero Bar */}
      <div className="border border-neutral-800 bg-neutral-950 p-5 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-xl font-bold text-neutral-100 font-sans tracking-tight">
                {HARNESS_METADATA.name}
              </h2>
              <span className="font-mono text-xs text-emerald-400 bg-emerald-950/40 border border-emerald-800/60 px-2 py-0.5">
                {HARNESS_METADATA.validationStatus}
              </span>
            </div>
            <p className="text-xs text-neutral-400 mt-1 max-w-xl">
              The governing engineering doctrine, lifecycle gates, and verification framework for agentic software engineering.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 text-xs font-mono text-neutral-400 bg-neutral-900/80 p-2.5 border border-neutral-800 shrink-0">
            <span className="text-neutral-200 font-semibold">{HARNESS_METADATA.version}</span>
            <span className="text-neutral-700">·</span>
            <span className="flex items-center gap-1">
              <GitBranch className="w-3.5 h-3.5 text-neutral-400" />
              {HARNESS_METADATA.branch}
            </span>
            <span className="text-neutral-700">·</span>
            <span className="flex items-center gap-1">
              <GitCommit className="w-3.5 h-3.5 text-neutral-400" />
              {HARNESS_METADATA.fingerprint}
            </span>
          </div>
        </div>

        {/* Subsystem Quick Links Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-2 border-t border-neutral-800 text-xs font-mono">
          <button
            type="button"
            onClick={() => onNavigateSub('doctrine')}
            className="p-2.5 text-left border border-neutral-800 bg-neutral-900/40 hover:bg-neutral-900 hover:border-neutral-700 transition-colors"
          >
            <span className="text-neutral-400 block text-[10px] uppercase">Doctrine</span>
            <span className="text-neutral-200 font-semibold mt-0.5 block">Constitutions & Truth</span>
          </button>

          <button
            type="button"
            onClick={() => onNavigateSub('lifecycle')}
            className="p-2.5 text-left border border-neutral-800 bg-neutral-900/40 hover:bg-neutral-900 hover:border-neutral-700 transition-colors"
          >
            <span className="text-neutral-400 block text-[10px] uppercase">Lifecycle</span>
            <span className="text-neutral-200 font-semibold mt-0.5 block">9-Stage Process</span>
          </button>

          <button
            type="button"
            onClick={() => onNavigateSub('ui-harness')}
            className="p-2.5 text-left border border-neutral-800 bg-neutral-900/40 hover:bg-neutral-900 hover:border-neutral-700 transition-colors"
          >
            <span className="text-neutral-400 block text-[10px] uppercase">UI Harness</span>
            <span className="text-neutral-200 font-semibold mt-0.5 block">Anti-Slop Discipline</span>
          </button>

          <button
            type="button"
            onClick={() => onNavigateSub('tools')}
            className="p-2.5 text-left border border-neutral-800 bg-neutral-900/40 hover:bg-neutral-900 hover:border-neutral-700 transition-colors"
          >
            <span className="text-neutral-400 block text-[10px] uppercase">Operational Tools</span>
            <span className="text-neutral-200 font-semibold mt-0.5 block">Runner & Auditor</span>
          </button>
        </div>
      </div>

      {/* Governing Principles Matrix */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="text-xs font-mono uppercase tracking-wider text-neutral-400">
            Governing Doctrine Pillars
          </h3>
          <button
            type="button"
            onClick={() => onNavigateSub('doctrine')}
            className="text-xs text-neutral-400 hover:text-white font-mono flex items-center gap-1"
          >
            <span>Full Doctrine</span>
            <ArrowRight className="w-3 h-3" />
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {HARNESS_DOCTRINE_PILLARS.map((pillar) => (
            <div
              key={pillar.id}
              className="border border-neutral-800 bg-neutral-950 p-4 space-y-2 hover:border-neutral-700 transition-colors"
            >
              <div className="flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0" />
                <h4 className="text-sm font-semibold text-neutral-100 font-sans">
                  {pillar.title}
                </h4>
              </div>
              <p className="text-xs text-neutral-300 font-medium leading-relaxed">
                {pillar.principle}
              </p>
              <p className="text-[11px] text-neutral-400 leading-relaxed font-sans">
                {pillar.doctrine}
              </p>
              <div className="pt-2 border-t border-neutral-900">
                <span className="text-[10px] font-mono uppercase text-neutral-500 block mb-1">
                  Enforced Invariants
                </span>
                <ul className="space-y-0.5 text-[11px] font-mono text-neutral-400">
                  {pillar.invariants.slice(0, 2).map((inv, idx) => (
                    <li key={idx} className="truncate">
                      · {inv}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
