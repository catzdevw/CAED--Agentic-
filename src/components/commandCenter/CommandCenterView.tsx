import React, { useEffect, useMemo, useState } from 'react';
import { ActivityEvent, Project } from '../../types';
import {
  HarnessHealthResponse,
  PlatformStatus,
  loadHarnessHealth,
  loadPlatformStatus,
  syncProjects,
  verifyRuntime,
} from '../../lib/api';
import {
  Activity,
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  GitBranch,
  GitCommit,
  GitPullRequest,
  Loader2,
  RefreshCw,
  ShieldCheck,
  Terminal,
} from 'lucide-react';

interface CommandCenterViewProps {
  activeProject: Project;
  allProjects: Project[];
  activityTimeline: ActivityEvent[];
  onSelectProject: (project: Project) => void;
  onNavigateToSlice: (project: Project, sliceId: string) => void;
  onNavigateToHarness: (sub?: string) => void;
  onNavigateToProjects: () => void;
  onNavigateToLab: (sub?: string) => void;
  onProjectsSynchronized: (projects: Project[]) => void;
  onShowToast: (msg: string) => void;
}

export const CommandCenterView: React.FC<CommandCenterViewProps> = ({
  activeProject,
  allProjects,
  activityTimeline,
  onSelectProject,
  onNavigateToSlice,
  onNavigateToHarness,
  onNavigateToProjects,
  onProjectsSynchronized,
  onShowToast,
}) => {
  const [platformStatus, setPlatformStatus] = useState<PlatformStatus | null>(null);
  const [harnessHealth, setHarnessHealth] = useState<HarnessHealthResponse | null>(null);
  const [statusError, setStatusError] = useState('');
  const [operationError, setOperationError] = useState('');
  const [verificationSummary, setVerificationSummary] = useState('');
  const [refreshing, setRefreshing] = useState(false);
  const [syncing, setSyncing] = useState(false);
  const [verifying, setVerifying] = useState(false);

  const activePhase =
    activeProject.phases.find((phase) => phase.id === activeProject.activePhaseId) ||
    activeProject.phases[0];
  const activeSlice =
    activePhase?.slices.find((slice) => slice.id === activeProject.activeSliceId) ||
    activePhase?.slices[0];

  const connectedIntegrations = useMemo(
    () =>
      platformStatus?.integrations.filter((integration) => integration.status === 'CONNECTED')
        .length || 0,
    [platformStatus]
  );

  const attentionProjects = useMemo(
    () =>
      allProjects.filter(
        (project) =>
          project.blockers.length > 0 ||
          project.status === 'Paused' ||
          ['STALE', 'AUTH_FAILED', 'RATE_LIMITED', 'UNAVAILABLE', 'ERROR'].includes(
            project.repositoryStatus || ''
          )
      ),
    [allProjects]
  );

  const refreshLiveStatus = async () => {
    setRefreshing(true);
    setStatusError('');
    const [platform, harness] = await Promise.allSettled([
      loadPlatformStatus(),
      loadHarnessHealth(),
    ]);

    if (platform.status === 'fulfilled') setPlatformStatus(platform.value);
    else setStatusError(platform.reason instanceof Error ? platform.reason.message : String(platform.reason));

    if (harness.status === 'fulfilled') setHarnessHealth(harness.value);
    else
      setStatusError((current) =>
        [current, harness.reason instanceof Error ? harness.reason.message : String(harness.reason)]
          .filter(Boolean)
          .join(' · ')
      );

    setRefreshing(false);
  };

  useEffect(() => {
    void refreshLiveStatus();
  }, []);

  const runSync = async () => {
    setSyncing(true);
    setOperationError('');
    try {
      const result = await syncProjects();
      onProjectsSynchronized(result.projects);
      const failed = result.results.filter((item) => item.status === 'FAILED').length;
      if (failed > 0) {
        setOperationError(
          'GitHub sync completed with ' +
            failed +
            ' failure(s). Existing snapshots remain available but affected projects may be STALE.'
        );
      } else {
        onShowToast('GitHub sync completed for ' + result.results.length + ' project(s).');
      }
    } catch (error) {
      setOperationError(
        'GitHub sync failed. Existing project data remains available. ' +
          (error instanceof Error ? error.message : String(error))
      );
    } finally {
      setSyncing(false);
      void refreshLiveStatus();
    }
  };

  const verifyPlatformRuntime = async () => {
    setVerifying(true);
    setOperationError('');
    setVerificationSummary('');
    try {
      const result = await verifyRuntime();
      setVerificationSummary(
        result.status +
          ' · ' +
          result.checks.map((check) => check.name + ': ' + check.status).join(' · ')
      );
    } catch (error) {
      setOperationError(
        'Runtime verification failed. ' +
          (error instanceof Error ? error.message : String(error))
      );
    } finally {
      setVerifying(false);
    }
  };

  const snapshot = activeProject.repositorySnapshot;
  const repositoryState = activeProject.repositoryStatus || 'NOT_CONFIGURED';

  return (
    <div className="space-y-6 max-w-[1600px] mx-auto w-full pb-12">
      <header className="flex flex-col lg:flex-row lg:items-center justify-between pb-3 border-b border-neutral-800 gap-3">
        <div>
          <h1 className="text-lg font-semibold tracking-tight text-neutral-100">
            Command Center
          </h1>
          <p className="text-xs text-neutral-400 mt-0.5">
            Live and persisted operating state for projects, Harness health, integrations, and engineering activity.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => void refreshLiveStatus()}
            disabled={refreshing}
            className="flex items-center gap-1.5 px-3 py-1.5 border border-neutral-800 text-xs font-mono text-neutral-300 hover:text-white disabled:opacity-50"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${refreshing ? 'animate-spin' : ''}`} />
            Refresh status
          </button>
          <button
            type="button"
            onClick={() => void runSync()}
            disabled={syncing}
            className="flex items-center gap-1.5 px-3 py-1.5 bg-neutral-100 text-neutral-900 text-xs font-mono font-medium hover:bg-white disabled:opacity-50"
          >
            {syncing ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <GitBranch className="w-3.5 h-3.5" />}
            Sync GitHub
          </button>
        </div>
      </header>

      {statusError && (
        <div role="alert" className="border border-amber-900/60 bg-amber-950/20 p-3 text-xs text-amber-200">
          Some live platform state is unavailable. Persisted project data remains available. {statusError}
        </div>
      )}

      {operationError && (
        <div role="alert" className="border border-rose-900/60 bg-rose-950/20 p-3 text-xs text-rose-200">
          {operationError}
        </div>
      )}

      <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 border border-neutral-800 bg-neutral-950 divide-y sm:divide-y-0 sm:divide-x divide-neutral-800">
        <div className="p-4">
          <div className="text-[10px] font-mono uppercase text-neutral-500">API Runtime</div>
          <div className="mt-1 text-sm font-semibold text-neutral-100">
            {platformStatus ? 'Reachable' : refreshing ? 'Checking…' : 'Unavailable'}
          </div>
          <div className="text-[10px] font-mono text-neutral-500 mt-1">
            {platformStatus
              ? platformStatus.runtime.environment + ' · auth ' + (platformStatus.runtime.authEnabled ? 'enabled' : 'open local mode')
              : 'No live status response'}
          </div>
        </div>

        <div className="p-4">
          <div className="text-[10px] font-mono uppercase text-neutral-500">Canonical Harness</div>
          <div className="mt-1 text-sm font-semibold text-neutral-100">
            {harnessHealth ? harnessHealth.status : refreshing ? 'Checking…' : 'Unavailable'}
          </div>
          <div className="text-[10px] font-mono text-neutral-500 mt-1">
            {harnessHealth
              ? harnessHealth.repository + '@' + harnessHealth.headSha.slice(0, 8)
              : 'Canonical HEAD not resolved'}
          </div>
        </div>

        <div className="p-4">
          <div className="text-[10px] font-mono uppercase text-neutral-500">Integrations</div>
          <div className="mt-1 text-sm font-semibold text-neutral-100">
            {platformStatus ? connectedIntegrations + ' connected' : 'Unavailable'}
          </div>
          <div className="text-[10px] font-mono text-neutral-500 mt-1">
            {platformStatus ? platformStatus.integrations.length + ' registered integration(s)' : 'No registry response'}
          </div>
        </div>

        <div className="p-4">
          <div className="text-[10px] font-mono uppercase text-neutral-500">Project Registry</div>
          <div className="mt-1 text-sm font-semibold text-neutral-100">
            {allProjects.length} project{allProjects.length === 1 ? '' : 's'}
          </div>
          <div className="text-[10px] font-mono text-neutral-500 mt-1">
            {allProjects.filter((project) => project.status === 'Active').length} active ·{' '}
            {allProjects.filter((project) => project.status === 'Archived').length} archived
          </div>
        </div>
      </section>

      <section className="border border-neutral-800 bg-neutral-950">
        <div className="p-5 border-b border-neutral-800 flex flex-col lg:flex-row lg:items-start justify-between gap-4">
          <div>
            <div className="text-[10px] font-mono uppercase tracking-wider text-neutral-500">
              ACTIVE PROJECT CONTEXT
            </div>
            <div className="flex flex-wrap items-center gap-2 mt-1">
              <h2 className="text-xl font-bold text-neutral-100">{activeProject.name}</h2>
              <span className="font-mono text-[10px] text-neutral-500">{activeProject.status}</span>
            </div>
            <p className="text-xs text-neutral-400 mt-1 max-w-3xl">{activeProject.description}</p>
          </div>
          <button
            type="button"
            onClick={onNavigateToProjects}
            className="text-xs font-mono text-neutral-400 hover:text-white flex items-center gap-1 whitespace-nowrap"
          >
            Project registry <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="p-5 grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-mono uppercase tracking-wider text-neutral-400">
                Repository Authority
              </h3>
              <span
                className={`text-[10px] font-mono ${
                  repositoryState === 'LIVE'
                    ? 'text-emerald-400'
                    : repositoryState === 'STALE'
                      ? 'text-amber-400'
                      : 'text-neutral-500'
                }`}
              >
                {repositoryState}
              </span>
            </div>

            {snapshot ? (
              <div className="space-y-3 text-xs">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <div className="text-[10px] font-mono uppercase text-neutral-500">Repository</div>
                    <div className="text-neutral-200 mt-1 font-mono break-all">
                      {activeProject.repository.replace('github.com/', '')}
                    </div>
                  </div>
                  <div>
                    <div className="text-[10px] font-mono uppercase text-neutral-500">Branch</div>
                    <div className="text-neutral-200 mt-1 font-mono flex items-center gap-1.5">
                      <GitBranch className="w-3.5 h-3.5 text-neutral-500" />
                      {snapshot.selectedBranch}
                    </div>
                  </div>
                </div>

                <div>
                  <div className="text-[10px] font-mono uppercase text-neutral-500">HEAD</div>
                  <div className="text-neutral-200 mt-1 font-mono flex items-start gap-1.5">
                    <GitCommit className="w-3.5 h-3.5 mt-0.5 text-neutral-500 shrink-0" />
                    <span>
                      {snapshot.headSha.slice(0, 12)} · {snapshot.commitMessage.split('\n')[0]}
                    </span>
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-3 border-t border-neutral-800 pt-3 font-mono">
                  <div>
                    <div className="text-[10px] uppercase text-neutral-500">Ahead</div>
                    <div className="text-neutral-200 mt-1 tabular-nums">{snapshot.aheadBy ?? '—'}</div>
                  </div>
                  <div>
                    <div className="text-[10px] uppercase text-neutral-500">Behind</div>
                    <div className="text-neutral-200 mt-1 tabular-nums">{snapshot.behindBy ?? '—'}</div>
                  </div>
                  <div>
                    <div className="text-[10px] uppercase text-neutral-500">Open PRs</div>
                    <div className="text-neutral-200 mt-1 tabular-nums">{snapshot.openPullRequests.length}</div>
                  </div>
                </div>

                <div className="border-t border-neutral-800 pt-3">
                  <div className="text-[10px] font-mono uppercase text-neutral-500">Latest Workflow</div>
                  {snapshot.workflow ? (
                    <div className="mt-1 text-neutral-300">
                      {snapshot.workflow.name} · {snapshot.workflow.status}
                      {snapshot.workflow.conclusion ? ' · ' + snapshot.workflow.conclusion : ''}
                    </div>
                  ) : (
                    <div className="mt-1 text-neutral-500">No workflow result returned for this branch.</div>
                  )}
                </div>

                <div className="text-[10px] font-mono text-neutral-500">
                  Synced {snapshot.syncedAt}
                  {snapshot.stale && snapshot.error ? ' · stale because ' + snapshot.error : ''}
                </div>
              </div>
            ) : (
              <div className="border border-neutral-800 p-4 text-xs text-neutral-500">
                No live repository snapshot is stored for this project. Assign a valid GitHub repository and run synchronization.
              </div>
            )}
          </div>

          <div className="space-y-4">
            <h3 className="text-xs font-mono uppercase tracking-wider text-neutral-400">
              Recorded Execution Metadata
            </h3>

            {activePhase && activeSlice ? (
              <div className="space-y-3">
                <div className="text-xs">
                  <div className="text-[10px] font-mono uppercase text-neutral-500">Current Record</div>
                  <div className="text-neutral-200 mt-1">
                    Phase {activePhase.number} · {activeSlice.id.toUpperCase()} · {activeSlice.status}
                  </div>
                  <p className="text-neutral-400 mt-1">{activeSlice.objective}</p>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 border-t border-neutral-800 pt-3">
                  {[
                    ['Build', activeSlice.verification.build],
                    ['Tests', activeSlice.verification.tests],
                    ['Runtime', activeSlice.verification.runtime],
                    ['Review', activeSlice.verification.review],
                  ].map(([label, value]) => (
                    <div key={label}>
                      <div className="text-[10px] font-mono uppercase text-neutral-500">{label}</div>
                      <div className="text-xs font-mono text-neutral-300 mt-1">{value}</div>
                    </div>
                  ))}
                </div>

                <button
                  type="button"
                  onClick={() => onNavigateToSlice(activeProject, activeSlice.id)}
                  className="text-xs font-mono text-neutral-300 hover:text-white flex items-center gap-1"
                >
                  Inspect recorded execution metadata <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            ) : (
              <div className="border border-neutral-800 p-4 text-xs text-neutral-500">
                This project has no phase/slice metadata. That is valid for fast-development or general registry projects.
              </div>
            )}

            <div className="border-t border-neutral-800 pt-4">
              <div className="text-[10px] font-mono uppercase text-neutral-500">Active Blockers</div>
              {activeProject.blockers.length === 0 ? (
                <div className="text-xs text-neutral-400 mt-2 flex items-center gap-2">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                  No blockers recorded.
                </div>
              ) : (
                <div className="mt-2 space-y-1">
                  {activeProject.blockers.map((blocker) => (
                    <div key={blocker} className="text-xs text-amber-300 flex items-start gap-2">
                      <AlertTriangle className="w-3.5 h-3.5 mt-0.5 shrink-0" />
                      {blocker}
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>

        <div className="p-4 border-t border-neutral-800 flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => void verifyPlatformRuntime()}
            disabled={verifying}
            className="px-3 py-1.5 text-xs font-mono bg-neutral-100 text-neutral-900 hover:bg-white disabled:opacity-50 flex items-center gap-1.5"
          >
            {verifying ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Terminal className="w-3.5 h-3.5" />}
            {verifying ? 'Verifying…' : 'Verify Runtime'}
          </button>
          <button
            type="button"
            onClick={() => onNavigateToHarness('health')}
            className="px-3 py-1.5 text-xs font-mono border border-neutral-800 text-neutral-300 hover:text-white flex items-center gap-1.5"
          >
            <ShieldCheck className="w-3.5 h-3.5" />
            Harness Health
          </button>
        </div>
        {verificationSummary && (
          <div role="status" className="px-4 pb-4 text-[11px] font-mono text-neutral-400">
            Runtime verification: {verificationSummary}
          </div>
        )}
      </section>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <section className="lg:col-span-2 border border-neutral-800 bg-neutral-950">
          <div className="p-4 border-b border-neutral-800 flex items-center justify-between">
            <div>
              <h3 className="text-xs font-mono uppercase tracking-wider text-neutral-300">
                Projects Requiring Attention
              </h3>
              <p className="text-[11px] text-neutral-500 mt-1">
                Blockers, paused work, and stale or failed repository state.
              </p>
            </div>
            <button
              type="button"
              onClick={onNavigateToProjects}
              className="text-[11px] font-mono text-neutral-500 hover:text-white"
            >
              View registry
            </button>
          </div>
          <div className="divide-y divide-neutral-800">
            {attentionProjects.length === 0 ? (
              <div className="p-4 text-xs text-neutral-500">
                No projects currently require attention.
              </div>
            ) : (
              attentionProjects.slice(0, 6).map((project) => (
                <button
                  type="button"
                  key={project.id}
                  onClick={() => onSelectProject(project)}
                  className="w-full p-3 text-left hover:bg-neutral-900/50 transition-colors"
                >
                  <div className="flex items-center justify-between gap-3">
                    <div className="min-w-0">
                      <div className="text-xs font-semibold text-neutral-100 truncate">{project.name}</div>
                      <div className="text-[10px] font-mono text-neutral-500 mt-1 truncate">
                        {project.blockers.length > 0
                          ? project.blockers[0]
                          : project.repository || 'No repository assigned'}
                      </div>
                    </div>
                    <div className="text-[10px] font-mono text-neutral-500 shrink-0">
                      {project.repositoryStatus || project.status.toUpperCase()}
                    </div>
                  </div>
                </button>
              ))
            )}
          </div>
        </section>

        <section className="border border-neutral-800 bg-neutral-950">
          <div className="p-4 border-b border-neutral-800 flex items-center gap-2">
            <Activity className="w-4 h-4 text-neutral-500" />
            <h3 className="text-xs font-mono uppercase tracking-wider text-neutral-400">
              Recent Activity
            </h3>
          </div>
          <div className="divide-y divide-neutral-800">
            {activityTimeline.slice(0, 6).map((event) => (
              <div key={event.id} className="p-3">
                <div className="flex items-center justify-between gap-2 text-[10px] font-mono text-neutral-500">
                  <span className="truncate">{event.project}</span>
                  <span className="tabular-nums shrink-0">{event.timestamp.split('T')[0].split(' ')[0]}</span>
                </div>
                <p className="text-xs text-neutral-300 mt-1 leading-relaxed">{event.description}</p>
                <div className="text-[10px] font-mono text-neutral-600 mt-1">{event.type}</div>
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
};
