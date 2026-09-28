import React, { useState } from 'react';
import { INTEGRATIONS_LIST, USER_ENGINEERING_DEFAULTS } from '../../data/settingsData';
import { IntegrationStatus } from '../../types';
import { StatusBadge } from '../common/StatusBadge';
import { Settings, ShieldCheck, Check, Server, RefreshCw } from 'lucide-react';

interface SettingsViewProps {
  onShowToast: (msg: string) => void;
}

export const SettingsView: React.FC<SettingsViewProps> = ({ onShowToast }) => {
  const [integrations, setIntegrations] = useState<IntegrationStatus[]>(INTEGRATIONS_LIST);
  const [defaults, setDefaults] = useState(USER_ENGINEERING_DEFAULTS);

  const handleTestConnection = (id: string, name: string) => {
    onShowToast(`Probing connection status for ${name}...`);
  };

  const handleSaveDefaults = (e: React.FormEvent) => {
    e.preventDefault();
    onShowToast('Engineering user defaults updated.');
  };

  return (
    <div className="space-y-6 max-w-5xl mx-auto pb-12">
      {/* Header */}
      <div className="border-b border-neutral-800 pb-3">
        <h1 className="text-lg font-semibold tracking-tight text-neutral-100 font-sans">
          Settings & Integrations
        </h1>
        <p className="text-xs text-neutral-400 mt-0.5">
          Honest connectivity registry for external tools, personal engineering defaults, and security invariants.
        </p>
      </div>

      {/* 1. HONEST INTEGRATIONS REGISTRY */}
      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-xs font-mono uppercase tracking-wider text-neutral-400">
            External Integrations & Services
          </h2>
          <span className="text-[11px] font-mono text-neutral-500">
            Strict Non-Fabrication Policy Enforced
          </span>
        </div>

        <div className="border border-neutral-800 bg-neutral-950 divide-y divide-neutral-850">
          {integrations.map((item) => (
            <div key={item.id} className="p-4 space-y-2">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div className="flex items-center gap-2.5">
                  <Server className="w-4 h-4 text-neutral-400 shrink-0" />
                  <span className="font-semibold text-neutral-100 text-sm font-sans">{item.name}</span>
                  <span className="text-[10px] font-mono uppercase text-neutral-500">
                    ({item.category})
                  </span>
                </div>

                <div className="flex items-center gap-3">
                  <StatusBadge status={item.status} size="sm" />
                  <button
                    type="button"
                    onClick={() => handleTestConnection(item.id, item.name)}
                    className="p-1 text-neutral-400 hover:text-white"
                    title="Probe status"
                  >
                    <RefreshCw className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              <p className="text-xs text-neutral-300 font-sans leading-relaxed">
                {item.description}
              </p>

              <div className="flex flex-wrap items-center justify-between gap-2 pt-1 font-mono text-[11px] text-neutral-400">
                <span className="text-neutral-400">{item.details}</span>
                {item.targetEndpoint && (
                  <span className="text-neutral-500 truncate max-w-xs">{item.targetEndpoint}</span>
                )}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 2. USER ENGINEERING DEFAULTS */}
      <section className="border border-neutral-800 bg-neutral-950 p-5 space-y-4">
        <div className="border-b border-neutral-800 pb-2">
          <h2 className="text-sm font-bold text-neutral-100 font-sans">
            User Engineering Defaults & Practitioner Profile
          </h2>
          <p className="text-xs text-neutral-400 mt-0.5">
            Configures default model personas, slice role delegations, and typography formatting.
          </p>
        </div>

        <form onSubmit={handleSaveDefaults} className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs font-sans">
          <div className="space-y-1">
            <label className="text-[11px] font-mono text-neutral-400 uppercase tracking-wider block">
              Practitioner Name
            </label>
            <input
              type="text"
              value={defaults.practitionerName}
              onChange={(e) => setDefaults({ ...defaults, practitionerName: e.target.value })}
              className="w-full bg-neutral-900 border border-neutral-800 p-2 text-neutral-100 font-mono text-xs"
            />
          </div>

          <div className="space-y-1">
            <label className="text-[11px] font-mono text-neutral-400 uppercase tracking-wider block">
              Governing Harness Version
            </label>
            <input
              type="text"
              value={defaults.governingHarness}
              disabled
              className="w-full bg-neutral-900/50 border border-neutral-800 p-2 text-neutral-400 font-mono text-xs cursor-not-allowed"
            />
          </div>

          <div className="space-y-1">
            <label className="text-[11px] font-mono text-neutral-400 uppercase tracking-wider block">
              Default Implementer Agent
            </label>
            <input
              type="text"
              value={defaults.defaultImplementer}
              onChange={(e) => setDefaults({ ...defaults, defaultImplementer: e.target.value })}
              className="w-full bg-neutral-900 border border-neutral-800 p-2 text-neutral-100 font-mono text-xs"
            />
          </div>

          <div className="space-y-1">
            <label className="text-[11px] font-mono text-neutral-400 uppercase tracking-wider block">
              Default Independent Reviewer
            </label>
            <input
              type="text"
              value={defaults.defaultIndependentReviewer}
              onChange={(e) => setDefaults({ ...defaults, defaultIndependentReviewer: e.target.value })}
              className="w-full bg-neutral-900 border border-neutral-800 p-2 text-neutral-100 font-mono text-xs"
            />
          </div>

          <div className="md:col-span-2 pt-2 border-t border-neutral-900 flex justify-end">
            <button
              type="submit"
              className="px-4 py-1.5 bg-neutral-100 text-neutral-900 hover:bg-white font-mono text-xs font-medium transition-colors"
            >
              Save Configuration
            </button>
          </div>
        </form>
      </section>

      {/* 3. SECURITY & AUTHORITY INVARIANTS */}
      <section className="border border-neutral-800 bg-neutral-950 p-5 space-y-3 font-sans text-xs">
        <div className="flex items-center gap-2">
          <ShieldCheck className="w-4 h-4 text-emerald-400" />
          <h2 className="text-xs font-mono uppercase tracking-wider text-neutral-200 font-bold">
            Human Authority Enforcement
          </h2>
        </div>
        <p className="text-neutral-400 leading-relaxed">
          In accordance with KIKIAM Constitution Rule 1.1, no agent is permitted unilateral push authority to production branches, deletion of database records, or unauthorized promotion of experimental patterns into governing doctrine.
        </p>
      </section>
    </div>
  );
};
