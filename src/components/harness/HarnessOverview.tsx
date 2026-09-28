import React, { useEffect, useState } from 'react';
import { HARNESS_DOCTRINE_PILLARS } from '../../data/harnessData';
import { AlertTriangle, ArrowRight, GitBranch, GitCommit, RefreshCw, ShieldCheck } from 'lucide-react';
import { HarnessSubSection } from '../../types';
import { HarnessHealthResponse, loadHarnessHealth } from '../../lib/api';

interface HarnessOverviewProps {
  onNavigateSub: (sub: HarnessSubSection) => void;
}

export const HarnessOverview: React.FC<HarnessOverviewProps> = ({ onNavigateSub }) => {
  const [health, setHealth] = useState<HarnessHealthResponse | null>(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  const refresh = async () => {
    setLoading(true);
    setError('');
    try {
      setHealth(await loadHarnessHealth());
    } catch (value) {
      setHealth(null);
      setError(value instanceof Error ? value.message : String(value));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void refresh();
  }, []);

  return (
    <div className="space-y-6">
      <div className="border border-neutral-800 bg-neutral-950 p-5 space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-4">
          <div>
            <div className="text-[10px] font-mono uppercase tracking-wider text-neutral-500">
              LIVE CANONICAL IDENTITY
            </div>
            <div className="flex flex-wrap items-center gap-2 mt-1">
              <h2 className="text-xl font-bold text-neutral-100 tracking-tight">
                KIKIAM Harness Engine
              </h2>
              {health && (
                <span
                  className={
                    'font-mono text-[10px] ' +
                    (health.status === 'PASS' ? 'text-emerald-400' : 'text-amber-400')
                  }
                >
                  {health.status}
                </span>
              )}
            </div>
            <p className="text-xs text-neutral-400 mt-1 max-w-2xl">
              Canonical repository identity and HEAD are resolved live. Doctrine panels below are curated
              dashboard reference views; use Health and Export for canonical repository evidence.
            </p>
          </div>

          <button
            type="button"
            onClick={() => void refresh()}
            disabled={loading}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 border border-neutral-800 text-xs font-mono text-neutral-300 hover:text-white disabled:opacity-40"
          >
            <RefreshCw className={'w-3.5 h-3.5 ' + (loading ? 'animate-spin' : '')} />
            Refresh
          </button>
        </div>

        {error && (
          <div className="border border-amber-900/60 bg-amber-950/20 p-3 text-xs text-amber-300 flex items-start gap-2">
            <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
            <span>Live canonical identity unavailable: {error}</span>
          </div>
        )}

        {health ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 border border-neutral-800 divide-y sm:divide-y-0 sm:divide-x divide-neutral-800 text-xs">
            <div className="p-3">
              <span className="text-[10px] font-mono uppercase text-neutral-500 block">
                Repository
              </span>
              <span className="text-neutral-200 font-mono break-all">{health.repository}</span>
            </div>
            <div className="p-3">
              <span className="text-[10px] font-mono uppercase text-neutral-500 block">
                Branch
              </span>
              <span className="text-neutral-200 font-mono flex items-center gap-1 mt-0.5">
                <GitBranch className="w-3.5 h-3.5 text-neutral-500" />
                {health.branch}
              </span>
            </div>
            <div className="p-3">
              <span className="text-[10px] font-mono uppercase text-neutral-500 block">
                HEAD
              </span>
              <span className="text-neutral-200 font-mono flex items-center gap-1 mt-0.5">
                <GitCommit className="w-3.5 h-3.5 text-neutral-500" />
                {health.headSha.slice(0, 12)}
              </span>
            </div>
            <div className="p-3">
              <span className="text-[10px] font-mono uppercase text-neutral-500 block">
                Markdown / Artifacts
              </span>
              <span className="text-neutral-200 font-mono">
                {health.markdownCount} / {health.artifactCount}
              </span>
            </div>
          </div>
        ) : !loading ? (
          <div className="text-xs text-neutral-500">
            No live Harness metadata is available. Static metadata is intentionally not substituted.
          </div>
        ) : null}

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-2 border-t border-neutral-800 text-xs font-mono">
          {[
            { id: 'doctrine', label: 'Doctrine', detail: 'Curated reference' },
            { id: 'ui-harness', label: 'UI Harness', detail: 'Curated reference' },
            { id: 'health', label: 'Health', detail: 'Live repository audit' },
            { id: 'export', label: 'Export', detail: 'Live canonical Markdown' },
          ].map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => onNavigateSub(item.id as HarnessSubSection)}
              className="p-2.5 text-left border border-neutral-800 bg-neutral-900/40 hover:bg-neutral-900 hover:border-neutral-700 transition-colors"
            >
              <span className="text-neutral-200 font-semibold block">{item.label}</span>
              <span className="text-[10px] text-neutral-500 mt-0.5 block">{item.detail}</span>
            </button>
          ))}
        </div>
      </div>

      <div className="space-y-3">
        <div className="flex items-center justify-between gap-3">
          <div>
            <div className="text-[10px] font-mono uppercase tracking-wider text-amber-400">
              CURATED_REFERENCE
            </div>
            <h3 className="text-xs font-mono uppercase tracking-wider text-neutral-400 mt-1">
              Governing Doctrine Pillars
            </h3>
          </div>
          <button
            type="button"
            onClick={() => onNavigateSub('doctrine')}
            className="text-xs text-neutral-400 hover:text-white font-mono flex items-center gap-1"
          >
            Full reference
            <ArrowRight className="w-3 h-3" />
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {HARNESS_DOCTRINE_PILLARS.map((pillar) => (
            <article key={pillar.id} className="border border-neutral-800 bg-neutral-950 p-4 space-y-2">
              <div className="flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0" />
                <h4 className="text-sm font-semibold text-neutral-100">{pillar.title}</h4>
              </div>
              <p className="text-xs text-neutral-300 font-medium leading-relaxed">
                {pillar.principle}
              </p>
              <p className="text-[11px] text-neutral-400 leading-relaxed">{pillar.doctrine}</p>
              <div className="pt-2 border-t border-neutral-900">
                <span className="text-[10px] font-mono uppercase text-neutral-500 block mb-1">
                  Reference invariants
                </span>
                <ul className="space-y-0.5 text-[11px] font-mono text-neutral-400">
                  {pillar.invariants.slice(0, 2).map((invariant) => (
                    <li key={invariant}>· {invariant}</li>
                  ))}
                </ul>
              </div>
            </article>
          ))}
        </div>
      </div>
    </div>
  );
};
