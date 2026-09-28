import React from 'react';
import { Project, ActivityEvent } from '../../types';
import { StatusBadge } from '../common/StatusBadge';\nimport { verifyRuntime } from '../../lib/api';
import {
  ArrowRight,
  GitBranch,
  GitCommit,
  GitPullRequest,
  CheckCircle2,
  Clock,
  ExternalLink,
  ShieldAlert,
  Terminal,
  Activity,
  FolderGit2,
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
  onShowToast,
}) => {
  // Find current phase and slice
  const activePhase =
    activeProject.phases.find((p) => p.id === activeProject.activePhaseId) ||
    activeProject.phases[activeProject.phases.length - 1];

  const activeSlice =
    activePhase?.slices.find((s) => s.id === activeProject.activeSliceId) ||
    activePhase?.slices[0];

  return (
    <div className="space-y-6 max-w-6xl mx-auto pb-12">
      {/* Top Banner Notice: Personal Engineering Command Center */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-3 border-b border-neutral-800 gap-2">
        <div>
          <h1 className="text-lg font-semibold tracking-tight text-neutral-100 font-sans">
            Command Center
          </h1>
          <p className="text-xs text-neutral-400 mt-0.5">
            Real-time operating environment for active software projects and KIKIAM Harness governance.
          </p>
        </div>
        <div className="flex items-center gap-3 text-xs font-mono text-neutral-400">
          <span className="flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
            OPERATIONAL
          </span>
          <span className="text-neutral-700">·</span>
          <span>{activeProject.harnessVersion}</span>
        </div>
      </div>

      {/* 1. PRIMARY SECTION: CURRENT WORK */}
      <section aria-labelledby="current-work-heading" className="border border-neutral-800 bg-neutral-900/50 p-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 border-b border-neutral-800 gap-2">
          <div className="flex items-center gap-2.5">
            <span className="text-[11px] font-mono uppercase tracking-wider text-neutral-400">
              CURRENT WORK
            </span>
            <span className="text-neutral-700">·</span>
            <span className="text-xs text-neutral-300 font-medium">Primary Focus</span>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => onNavigateToSlice(activeProject, activeSlice.id)}
              className="flex items-center gap-1.5 text-xs text-neutral-200 hover:text-white bg-neutral-800 hover:bg-neutral-700 px-3 py-1.5 transition-colors font-mono"
            >
              <span>Inspect Slice {activeSlice.id.toUpperCase()}</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* Project Name & Hierarchy */}
        <div className="py-4 border-b border-neutral-800">
          <div className="flex flex-wrap items-baseline justify-between gap-3">
            <div>
              <div className="flex items-center gap-2">
                <h2 id="current-work-heading" className="text-xl font-bold text-neutral-100 tracking-tight">
                  {activeProject.name}
                </h2>
                <StatusBadge status={activeProject.status} />
              </div>
              <p className="text-xs text-neutral-400 mt-1 max-w-2xl leading-relaxed">
                {activeProject.description}
              </p>
            </div>

            {/* Git coordinates */}
            <div className="flex flex-wrap items-center gap-3 text-xs font-mono text-neutral-400 bg-neutral-950 px-3 py-1.5 border border-neutral-800">
              <span className="flex items-center gap-1 text-neutral-300">
                <GitBranch className="w-3.5 h-3.5 text-neutral-400" />
                {activeProject.branch}
              </span>
              <span className="text-neutral-700">·</span>
              <span className="flex items-center gap-1">
                <GitCommit className="w-3.5 h-3.5 text-neutral-400" />
                {activeProject.latestCommit}
              </span>
              {activeProject.pullRequest && (
                <>
                  <span className="text-neutral-700">·</span>
                  <span className="flex items-center gap-1 text-neutral-300">
                    <GitPullRequest className="w-3.5 h-3.5 text-neutral-400" />
                    {activeProject.pullRequest.split('—')[0].trim()}
                  </span>
                </>
              )}
            </div>
          </div>
        </div>

        {/* Slice Matrix Grid */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 py-4 border-b border-neutral-800 text-xs">
          {/* Phase & Slice */}
          <div className="space-y-1">
            <span className="text-[11px] font-mono text-neutral-400 uppercase tracking-wider">
              Phase & Slice
            </span>
            <p className="font-semibold text-neutral-200">
              Phase {activePhase.number} · {activeSlice.id.toUpperCase()}
            </p>
            <p className="text-neutral-400 text-[11px]">{activePhase.title}</p>
          </div>

          {/* Current Objective */}
          <div className="md:col-span-2 space-y-1">
            <span className="text-[11px] font-mono text-neutral-400 uppercase tracking-wider">
              Current Objective
            </span>
            <p className="font-medium text-neutral-200 leading-snug">
              {activeSlice.objective}
            </p>
          </div>

          {/* Execution State & Role */}
          <div className="space-y-1">
            <span className="text-[11px] font-mono text-neutral-400 uppercase tracking-wider">
              Execution State
            </span>
            <div className="flex items-center gap-2">
              <StatusBadge status={activeSlice.status} />
              <span className="text-neutral-400">·</span>
              <span className="font-mono text-neutral-300 text-[11px]">{activeSlice.assignedRole}</span>
            </div>
            <p className="text-[11px] text-neutral-400 font-mono">
              Agent: {activeSlice.assignedAgent}
            </p>
          </div>
        </div>

        {/* Verification State Panel */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 py-4 border-b border-neutral-800">
          <div>
            <span className="text-[11px] font-mono text-neutral-400 uppercase tracking-wider block mb-2">
              Verification Gates (Evidence)
            </span>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs font-mono">
              <div className="p-2 border border-neutral-800 bg-neutral-950 flex flex-col justify-between">
                <span className="text-neutral-400 text-[10px]">BUILD</span>
                <div className="mt-1 flex items-center gap-1 text-emerald-400">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  <span className="font-medium">{activeSlice.verification.build}</span>
                </div>
              </div>

              <div className="p-2 border border-neutral-800 bg-neutral-950 flex flex-col justify-between">
                <span className="text-neutral-400 text-[10px]">TESTS</span>
                <div className="mt-1 flex items-center gap-1 text-emerald-400">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  <span className="font-medium">{activeSlice.verification.tests}</span>
                </div>
              </div>

              <div className="p-2 border border-neutral-800 bg-neutral-950 flex flex-col justify-between">
                <span className="text-neutral-400 text-[10px]">RUNTIME</span>
                <div className="mt-1 flex items-center gap-1 text-amber-400">
                  <Clock className="w-3.5 h-3.5" />
                  <span className="font-medium">{activeSlice.verification.runtime}</span>
                </div>
              </div>

              <div className="p-2 border border-neutral-800 bg-neutral-950 flex flex-col justify-between">
                <span className="text-neutral-400 text-[10px]">REVIEW</span>
                <div className="mt-1 flex items-center gap-1 text-amber-400">
                  <Clock className="w-3.5 h-3.5" />
                  <span className="font-medium">{activeSlice.verification.review}</span>
                </div>
              </div>
            </div>
          </div>

          {/* Blockers */}
          <div>
            <span className="text-[11px] font-mono text-neutral-400 uppercase tracking-wider block mb-2">
              Active Blockers
            </span>
            {activeProject.blockers.length === 0 ? (
              <div className="p-2.5 border border-neutral-800 bg-neutral-950 text-xs text-neutral-400 flex items-center gap-2">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
                <span>Zero active blockers reported. Path is clear for verification.</span>
              </div>
            ) : (
              <div className="p-2.5 border border-rose-900/50 bg-rose-950/20 text-xs text-rose-300 flex items-start gap-2">
                <ShieldAlert className="w-3.5 h-3.5 text-rose-400 shrink-0 mt-0.5" />
                <div>
                  {activeProject.blockers.map((b, i) => (
                    <p key={i}>{b}</p>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Immediate Next Action (Prominently Highlighted) */}
        <div className="pt-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-neutral-950/60 p-3.5 mt-2 border border-neutral-800/80">
          <div className="space-y-0.5">
            <span className="text-[10px] font-mono uppercase tracking-wider text-sky-400">
              IMMEDIATE NEXT ACTION
            </span>
            <p className="text-sm font-semibold text-neutral-100">
              {activeSlice.nextAction}
            </p>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={async () => {
                onShowToast('Running live platform verification...');
                try {
                  const result = await verifyRuntime();
                  const evidence = result.checks
                    .map((check) => check.name + ': ' + check.status)
                    .join(', ');
                  onShowToast('Runtime verification ' + result.status + ' — ' + evidence);
                } catch (error) {
                  onShowToast(
                    'Runtime verification failed: ' +
                      (error instanceof Error ? error.message : String(error))
                  );
                }
              }}
              className="px-3 py-1.5 text-xs font-mono text-neutral-900 bg-neutral-100 hover:bg-white font-medium transition-colors"
            >
              Verify Runtime
            </button>
            <button
              type="button"
              onClick={() => onNavigateToHarness('tools')}
              className="px-3 py-1.5 text-xs font-mono text-neutral-300 hover:text-white bg-neutral-800 hover:bg-neutral-700 transition-colors"
            >
              Run Auditor
            </button>
          </div>
        </div>
      </section>

      {/* 2. SECONDARY SECTION: RECENT PROJECTS & RECENT ACTIVITY */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left 2 Cols: Projects Snapshot Table */}
        <div className="lg:col-span-2 border border-neutral-800 bg-neutral-900/30 p-4">
          <div className="flex items-center justify-between pb-3 mb-3 border-b border-neutral-800">
            <div className="flex items-center gap-2">
              <FolderGit2 className="w-4 h-4 text-neutral-400" />
              <h3 className="text-xs font-semibold uppercase tracking-wider font-mono text-neutral-200">
                Recent Projects
              </h3>
            </div>
            <button
              type="button"
              onClick={onNavigateToProjects}
              className="text-xs text-neutral-400 hover:text-white font-mono flex items-center gap-1"
            >
              <span>View all ({allProjects.length})</span>
              <ArrowRight className="w-3 h-3" />
            </button>
          </div>

          {/* Compact Table */}
          <div className="divide-y divide-neutral-800/60">
            {allProjects.map((project) => {
              const currentPhase =
                project.phases.find((p) => p.id === project.activePhaseId) ||
                project.phases[0];
              const currentSlice =
                currentPhase?.slices.find((s) => s.id === project.activeSliceId) ||
                currentPhase?.slices[0];

              const isCurrent = project.id === activeProject.id;

              return (
                <div
                  key={project.id}
                  onClick={() => onSelectProject(project)}
                  className={`py-2.5 px-2 flex items-center justify-between gap-3 text-xs cursor-pointer hover:bg-neutral-800/40 transition-colors ${
                    isCurrent ? 'bg-neutral-800/20' : ''
                  }`}
                >
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                      <span className="font-medium text-neutral-200 truncate">
                        {project.name}
                      </span>
                      {isCurrent && (
                        <span className="font-mono text-[9px] text-sky-400 uppercase tracking-wider">
                          ACTIVE CONTEXT
                        </span>
                      )}
                    </div>
                    <div className="flex items-center gap-2 text-[11px] text-neutral-400 mt-0.5 font-mono">
                      <span>Phase {currentPhase?.number || 1}</span>
                      <span>·</span>
                      <span>{currentSlice?.id.toUpperCase() || 'P1-S1'}</span>
                      <span>·</span>
                      <span className="truncate">{project.stack.slice(0, 3).join(', ')}</span>
                    </div>
                  </div>

                  <div className="flex items-center gap-3 shrink-0">
                    <StatusBadge status={project.status} size="sm" />
                    <span className="font-mono text-[11px] text-neutral-400 hidden sm:inline">
                      {project.lastModified.split(' ')[0]}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Right 1 Col: Recent Activity */}
        <div className="border border-neutral-800 bg-neutral-900/30 p-4">
          <div className="flex items-center justify-between pb-3 mb-3 border-b border-neutral-800">
            <div className="flex items-center gap-2">
              <Activity className="w-4 h-4 text-neutral-400" />
              <h3 className="text-xs font-semibold uppercase tracking-wider font-mono text-neutral-200">
                Recent Activity
              </h3>
            </div>
            <span className="font-mono text-[10px] text-neutral-400">AUDIT TRAIL</span>
          </div>

          <div className="space-y-3.5">
            {activityTimeline.slice(0, 4).map((event) => (
              <div key={event.id} className="text-xs space-y-1">
                <div className="flex items-center justify-between text-[10px] font-mono text-neutral-400">
                  <span className="text-neutral-300 font-semibold">{event.project}</span>
                  <span>{event.timestamp.split(' ')[0]}</span>
                </div>
                <p className="text-neutral-200 text-xs leading-relaxed">
                  {event.description}
                </p>
                <div className="flex items-center gap-2 text-[10px] font-mono text-neutral-400">
                  <span>Actor: {event.actor}</span>
                  <span>·</span>
                  <span className="truncate">{event.type}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* 3. GOVERNING PRINCIPLE FOOTER BAR */}
      <section className="border border-neutral-800 bg-neutral-950 p-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <Terminal className="w-4 h-4 text-neutral-400" />
              <span className="text-xs font-mono uppercase tracking-wider text-neutral-300 font-semibold">
                Governing Doctrine Invariants
              </span>
            </div>
            <p className="text-xs text-neutral-400">
              The dashboard is NOT the KIKIAM Harness. The dashboard is the command center for the entire Agentic Engineering ecosystem.
            </p>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => onNavigateToHarness('doctrine')}
              className="px-3 py-1.5 text-xs font-mono text-neutral-300 hover:text-white bg-neutral-900 hover:bg-neutral-800 border border-neutral-800 transition-colors flex items-center gap-1.5"
            >
              <span>Truth Hierarchy</span>
              <ExternalLink className="w-3 h-3" />
            </button>
            <button
              type="button"
              onClick={() => onNavigateToHarness('ui-harness')}
              className="px-3 py-1.5 text-xs font-mono text-neutral-300 hover:text-white bg-neutral-900 hover:bg-neutral-800 border border-neutral-800 transition-colors flex items-center gap-1.5"
            >
              <span>UI Harness</span>
              <ExternalLink className="w-3 h-3" />
            </button>
          </div>
        </div>
      </section>
    </div>
  );
};
