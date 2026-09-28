import React, { useEffect, useState } from 'react';
import { AlertCircle, RefreshCw, ShieldCheck } from 'lucide-react';
import { HarnessHealthResponse, loadHarnessHealth } from '../../lib/api';

export const HarnessHealth: React.FC = () => {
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
    <div className="space-y-6 max-w-5xl">
      <div className="flex items-start justify-between gap-4">
        <div>
          <h2 className="text-base font-semibold text-neutral-100">
            Canonical Harness Health
          </h2>
          <p className="text-xs text-neutral-400 mt-1">
            Live GitHub inspection of the configured canonical Harness repository. No manually checked health claims.
          </p>
        </div>
        <button
          type="button"
          onClick={refresh}
          disabled={loading}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 border border-neutral-800 bg-neutral-900 text-xs font-mono text-neutral-300 disabled:opacity-40"
        >
          <RefreshCw className={'w-3.5 h-3.5 ' + (loading ? 'animate-spin' : '')} />
          Refresh
        </button>
      </div>

      {error && (
        <div className="border border-amber-900/60 bg-amber-950/20 p-4 text-xs text-amber-300 flex items-start gap-2">
          <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
          <div>
            <p className="font-semibold">Live Harness verification unavailable</p>
            <p className="mt-1 text-amber-200/80">{error}</p>
          </div>
        </div>
      )}

      {health && (
        <>
          <section className="border border-neutral-800 bg-neutral-950 p-5 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <ShieldCheck
                  className={
                    'w-5 h-5 ' +
                    (health.status === 'PASS' ? 'text-emerald-400' : 'text-amber-400')
                  }
                />
                <div>
                  <p className="text-[10px] font-mono uppercase tracking-wider text-neutral-500">
                    Live audit status
                  </p>
                  <p className="text-sm font-bold font-mono text-neutral-100">
                    {health.status}
                  </p>
                </div>
              </div>
              <span className="text-[11px] font-mono text-neutral-500">
                {health.checkedAt}
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs font-mono">
              <div className="border border-neutral-800 bg-neutral-900/30 p-3">
                <span className="text-neutral-500 block text-[10px] uppercase">Repository</span>
                <span className="text-neutral-200">{health.repository}</span>
              </div>
              <div className="border border-neutral-800 bg-neutral-900/30 p-3">
                <span className="text-neutral-500 block text-[10px] uppercase">Branch</span>
                <span className="text-neutral-200">{health.branch}</span>
              </div>
              <div className="border border-neutral-800 bg-neutral-900/30 p-3 sm:col-span-2">
                <span className="text-neutral-500 block text-[10px] uppercase">HEAD fingerprint</span>
                <span className="text-neutral-200 break-all">{health.headSha}</span>
                <span className="text-neutral-500 block mt-1">{health.headMessage}</span>
              </div>
              <div className="border border-neutral-800 bg-neutral-900/30 p-3">
                <span className="text-neutral-500 block text-[10px] uppercase">Repository artifacts</span>
                <span className="text-neutral-200">{health.artifactCount}</span>
              </div>
              <div className="border border-neutral-800 bg-neutral-900/30 p-3">
                <span className="text-neutral-500 block text-[10px] uppercase">Markdown artifacts audited</span>
                <span className="text-neutral-200">{health.markdownCount}</span>
              </div>
            </div>
          </section>

          <section className="border border-neutral-800 bg-neutral-950">
            <div className="p-4 border-b border-neutral-800">
              <h3 className="text-xs font-mono uppercase tracking-wider text-neutral-300">
                Stale Reference Audit
              </h3>
            </div>
            {health.staleReferences.length === 0 ? (
              <div className="p-4 text-xs text-emerald-400">
                No configured stale repository references detected in canonical Markdown artifacts.
              </div>
            ) : (
              <div className="divide-y divide-neutral-800">
                {health.staleReferences.map((finding) => (
                  <div
                    key={finding.path + finding.reference}
                    className="p-4 text-xs font-mono"
                  >
                    <p className="text-amber-300">{finding.path}</p>
                    <p className="text-neutral-500 mt-1">
                      {finding.count} occurrence(s): {finding.reference}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </section>
        </>
      )}
    </div>
  );
};
