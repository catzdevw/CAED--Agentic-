import React, { useEffect, useState } from 'react';
import { INTEGRATIONS_LIST, USER_ENGINEERING_DEFAULTS } from '../../data/settingsData';
import { IntegrationStatus } from '../../types';
import { StatusBadge } from '../common/StatusBadge';
import { RefreshCw, Server, ShieldCheck, GitBranch, KeyRound } from 'lucide-react';
import {
  getSessionToken,
  loadPlatformStatus,
  loadSettings,
  saveSettings,
  setSessionToken,
  syncProjects,
  testIntegration,
} from '../../lib/api';

interface SettingsViewProps {
  onShowToast: (msg: string) => void;
}

export const SettingsView: React.FC<SettingsViewProps> = ({ onShowToast }) => {
  const [integrations, setIntegrations] = useState<IntegrationStatus[]>(INTEGRATIONS_LIST);
  const [defaults, setDefaults] = useState(USER_ENGINEERING_DEFAULTS);
  const [token, setToken] = useState(() => getSessionToken());
  const [probing, setProbing] = useState<string | null>(null);
  const [syncing, setSyncing] = useState(false);
  const [savingDefaults, setSavingDefaults] = useState(false);
  const [statusError, setStatusError] = useState('');
  const [settingsError, setSettingsError] = useState('');
  const [syncError, setSyncError] = useState('');

  const refreshStatus = async () => {
    setStatusError('');
    try {
      const status = await loadPlatformStatus();
      setIntegrations(status.integrations);
    } catch (error) {
      setStatusError(
        'Live integration status is unavailable. The configuration registry below is a fallback reference only. ' +
          (error instanceof Error ? error.message : String(error))
      );
    }
  };

  useEffect(() => {
    void refreshStatus();
    loadSettings()
      .then((value) => {
        setDefaults({ ...USER_ENGINEERING_DEFAULTS, ...value });
        setSettingsError('');
      })
      .catch((error) =>
        setSettingsError(
          'Engineering preferences could not be loaded. ' +
            (error instanceof Error ? error.message : String(error))
        )
      );
  }, []);

  const handleTestConnection = async (id: string, name: string) => {
    setProbing(id);
    try {
      const result = await testIntegration(id);
      setIntegrations((current) =>
        current.map((item) => (item.id === id ? result : item))
      );
      onShowToast(name + ': ' + result.status + ' — ' + result.details);
    } catch (error) {
      setStatusError(
        name + ' probe failed. ' + (error instanceof Error ? error.message : String(error))
      );
    } finally {
      setProbing(null);
    }
  };

  const handleSaveDefaults = async (event: React.FormEvent) => {
    event.preventDefault();
    setSavingDefaults(true);
    setSettingsError('');
    try {
      await saveSettings(defaults);
      onShowToast('Engineering preferences saved.');
    } catch (error) {
      setSettingsError(
        'Engineering preferences could not be saved. ' +
          (error instanceof Error ? error.message : String(error))
      );
    } finally {
      setSavingDefaults(false);
    }
  };

  const handleSaveToken = () => {
    setSessionToken(token);
    onShowToast(
      token.trim()
        ? 'Operator token stored for this browser session only.'
        : 'Session operator token cleared.'
    );
  };

  const handleSyncProjects = async () => {
    setSyncing(true);
    setSyncError('');
    try {
      const result = await syncProjects();
      const synced = result.results.filter((item) => item.status === 'SYNCED').length;
      const failed = result.results.filter((item) => item.status === 'FAILED').length;
      onShowToast('GitHub sync complete: ' + synced + ' synced, ' + failed + ' failed.');
    } catch (error) {
      setSyncError(
        'GitHub sync failed. Existing project data remains available; repository snapshots may be stale. ' +
          (error instanceof Error ? error.message : String(error))
      );
    } finally {
      setSyncing(false);
    }
  };

  return (
    <div className="space-y-6 max-w-[1400px] mx-auto w-full pb-12">
      <div className="border-b border-neutral-800 pb-3">
        <h1 className="text-lg font-semibold tracking-tight text-neutral-100">
          Settings & Integrations
        </h1>
        <p className="text-xs text-neutral-400 mt-0.5">
          Runtime-derived integration status, persistent defaults, and server-side security controls.
        </p>
      </div>

      {statusError && (
        <div role="alert" className="border border-amber-900/60 bg-amber-950/20 p-3 text-xs text-amber-200">
          {statusError}
        </div>
      )}
      {settingsError && (
        <div role="alert" className="border border-rose-900/60 bg-rose-950/20 p-3 text-xs text-rose-200">
          {settingsError}
        </div>
      )}
      {syncError && (
        <div role="alert" className="border border-rose-900/60 bg-rose-950/20 p-3 text-xs text-rose-200">
          {syncError}
        </div>
      )}

      <section className="border border-neutral-800 bg-neutral-950 p-5 space-y-4">
        <div className="text-[10px] font-mono uppercase tracking-wider text-neutral-500">
          SECURITY
        </div>
        <div className="flex items-center gap-2">
          <KeyRound className="w-4 h-4 text-neutral-400" />
          <div>
            <h2 className="text-sm font-semibold text-neutral-100">Session API Token</h2>
            <p className="text-xs text-neutral-500">
              Used only when DASHBOARD_AUTH_TOKEN protects mutation/execution routes. Stored in sessionStorage, not the database.
            </p>
          </div>
        </div>
        <div className="flex flex-col sm:flex-row gap-2">
          <input
            type="password"
            value={token}
            onChange={(event) => setToken(event.target.value)}
            placeholder="Operator token"
            className="flex-1 bg-neutral-900 border border-neutral-800 p-2 text-xs font-mono text-neutral-100"
          />
          <button
            type="button"
            onClick={handleSaveToken}
            className="px-4 py-2 bg-neutral-800 text-neutral-100 text-xs font-mono hover:bg-neutral-700"
          >
            Save for Session
          </button>
        </div>
      </section>

      <section className="space-y-3">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <div className="text-[10px] font-mono uppercase tracking-wider text-neutral-500">
              RUNTIME / INTEGRATIONS
            </div>
            <h2 className="text-sm font-semibold text-neutral-100 mt-0.5">
              Live Integrations
            </h2>
            <p className="text-[11px] text-neutral-500 mt-1">
              CONNECTED is shown only after a real runtime/database query or successful external probe.
            </p>
          </div>
          <button
            type="button"
            onClick={handleSyncProjects}
            disabled={syncing}
            className="inline-flex items-center gap-2 px-3 py-1.5 border border-neutral-800 bg-neutral-900 text-xs font-mono text-neutral-300 hover:text-white disabled:opacity-40"
          >
            <GitBranch className="w-3.5 h-3.5" />
            {syncing ? 'Syncing…' : 'Sync Projects from GitHub'}
          </button>
        </div>

        <div className="border border-neutral-800 bg-neutral-950 divide-y divide-neutral-800">
          {integrations.map((item) => (
            <div key={item.id} className="p-4 space-y-2">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div className="flex items-center gap-2.5">
                  <Server className="w-4 h-4 text-neutral-400 shrink-0" />
                  <span className="font-semibold text-neutral-100 text-sm">{item.name}</span>
                  <span className="text-[10px] font-mono uppercase text-neutral-500">
                    ({item.category})
                  </span>
                </div>
                <div className="flex items-center gap-3">
                  <StatusBadge status={item.status} size="sm" />
                  <button
                    type="button"
                    onClick={() => handleTestConnection(item.id, item.name)}
                    disabled={probing === item.id}
                    className="inline-flex items-center gap-1 text-[11px] font-mono text-neutral-400 hover:text-white disabled:opacity-40"
                  >
                    <RefreshCw
                      className={'w-3.5 h-3.5 ' + (probing === item.id ? 'animate-spin' : '')}
                    />
                    Probe
                  </button>
                </div>
              </div>

              <p className="text-xs text-neutral-300 leading-relaxed">{item.description}</p>
              <div className="flex flex-wrap items-center justify-between gap-2 pt-1 font-mono text-[11px] text-neutral-500">
                <span>{item.details}</span>
                {item.targetEndpoint && (
                  <span className="truncate max-w-sm">{item.targetEndpoint}</span>
                )}
              </div>
              {item.lastChecked && (
                <p className="text-[10px] font-mono text-neutral-600">
                  Last checked: {item.lastChecked}
                </p>
              )}
            </div>
          ))}
        </div>
      </section>

      <section className="border border-neutral-800 bg-neutral-950 p-5 space-y-4">
        <div className="border-b border-neutral-800 pb-2">
          <div className="text-[10px] font-mono uppercase tracking-wider text-neutral-500">
            ENGINEERING PREFERENCES
          </div>
          <h2 className="text-sm font-bold text-neutral-100 mt-0.5">Engineering Defaults</h2>
          <p className="text-xs text-neutral-400 mt-0.5">
            Persisted in the dashboard database rather than only React state.
          </p>
        </div>

        <form onSubmit={handleSaveDefaults} className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
          <label className="space-y-1">
            <span className="text-[11px] font-mono text-neutral-400 uppercase tracking-wider block">
              Practitioner Name
            </span>
            <input
              type="text"
              value={defaults.practitionerName}
              onChange={(event) =>
                setDefaults({ ...defaults, practitionerName: event.target.value })
              }
              className="w-full bg-neutral-900 border border-neutral-800 p-2 text-neutral-100 font-mono text-xs"
            />
          </label>

          <label className="space-y-1">
            <span className="text-[11px] font-mono text-neutral-400 uppercase tracking-wider block">
              Governing Harness
            </span>
            <input
              type="text"
              value={defaults.governingHarness}
              disabled
              className="w-full bg-neutral-900/50 border border-neutral-800 p-2 text-neutral-400 font-mono text-xs"
            />
          </label>

          <label className="space-y-1">
            <span className="text-[11px] font-mono text-neutral-400 uppercase tracking-wider block">
              Default Implementer
            </span>
            <input
              type="text"
              value={defaults.defaultImplementer}
              onChange={(event) =>
                setDefaults({ ...defaults, defaultImplementer: event.target.value })
              }
              className="w-full bg-neutral-900 border border-neutral-800 p-2 text-neutral-100 font-mono text-xs"
            />
          </label>

          <label className="space-y-1">
            <span className="text-[11px] font-mono text-neutral-400 uppercase tracking-wider block">
              Independent Reviewer
            </span>
            <input
              type="text"
              value={defaults.defaultIndependentReviewer}
              onChange={(event) =>
                setDefaults({
                  ...defaults,
                  defaultIndependentReviewer: event.target.value,
                })
              }
              className="w-full bg-neutral-900 border border-neutral-800 p-2 text-neutral-100 font-mono text-xs"
            />
          </label>

          <div className="md:col-span-2 pt-2 border-t border-neutral-900 flex justify-end">
            <button
              type="submit"
              disabled={savingDefaults}
              className="px-4 py-1.5 bg-neutral-100 text-neutral-900 hover:bg-white disabled:opacity-50 font-mono text-xs font-medium"
            >
              {savingDefaults ? 'Saving…' : 'Save Preferences'}
            </button>
          </div>
        </form>
      </section>

      <section className="border border-neutral-800 bg-neutral-950 p-5 space-y-3 text-xs">
        <div className="flex items-center gap-2">
          <ShieldCheck className="w-4 h-4 text-emerald-400" />
          <h2 className="text-xs font-mono uppercase tracking-wider text-neutral-200 font-bold">
            Secret & Authority Boundary
          </h2>
        </div>
        <p className="text-neutral-400 leading-relaxed">
          GitHub, Gemini, Notion, Vercel, and n8n credentials remain server-side. The browser receives only probe results. Mutation and execution routes can be protected with a constant-time checked operator token.
        </p>
      </section>
    </div>
  );
};
