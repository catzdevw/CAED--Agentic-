import React, { useState } from 'react';
import { Project, Slice, GateStatus } from '../../types';
import { StatusBadge } from '../common/StatusBadge';
import {
  ArrowLeft,
  GitBranch,
  GitCommit,
  GitPullRequest,
  CheckCircle2,
  Clock,
  FileCode,
  CheckSquare,
  ShieldCheck,
  Terminal,
  Activity,
  Layers,
  FileText,
  ExternalLink,
} from 'lucide-react';

interface ProjectDetailViewProps {
  project: Project;
  onBack: () => void;
  onShowToast: (msg: string) => void;
  initialSliceId?: string;
}

export const ProjectDetailView: React.FC<ProjectDetailViewProps> = ({
  project,
  onBack,
  onShowToast,
  initialSliceId,
}) => {
  const [activeTab, setActiveTab] = useState<'phases' | 'architecture' | 'evidence' | 'tasks'>('phases');

  // Selected slice for inspection
  const defaultSlice =
    project.phases
      .flatMap((p) => p.slices)
      .find((s) => s.id === (initialSliceId || project.activeSliceId)) ||
    project.phases[0]?.slices[0];

  const [selectedSlice, setSelectedSlice] = useState<Slice | null>(defaultSlice || null);

  const handleSimulateVerification = (gateType: 'build' | 'tests' | 'runtime' | 'review') => {
    if (!selectedSlice) return;
    onShowToast(`Simulating ${gateType.toUpperCase()} verification for ${selectedSlice.id.toUpperCase()}...`);
  };

  return (
    <div className="space-y-6 max-w-6xl mx-auto pb-12">
      {/* Back button & Breadcrumb */}
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={onBack}
          className="flex items-center gap-1.5 text-xs font-mono text-neutral-400 hover:text-white bg-neutral-900 hover:bg-neutral-800 border border-neutral-800 px-2.5 py-1.5 transition-colors"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>All Projects</span>
        </button>
        <span className="text-neutral-700">/</span>
        <span className="text-xs font-mono text-neutral-300 font-semibold">{project.name}</span>
      </div>

      {/* Project Header */}
      <div className="border border-neutral-800 bg-neutral-950 p-5 space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2.5">
              <h1 className="text-xl font-bold text-neutral-100 tracking-tight font-sans">
                {project.name}
              </h1>
              <StatusBadge status={project.status} />
            </div>
            <p className="text-xs text-neutral-400 mt-1 max-w-2xl leading-relaxed">
              {project.description}
            </p>
          </div>

          {/* Coordinates */}
          <div className="flex flex-wrap items-center gap-3 text-xs font-mono text-neutral-400 bg-neutral-900/60 p-2.5 border border-neutral-800 shrink-0">
            <span className="flex items-center gap-1 text-neutral-300">
              <GitBranch className="w-3.5 h-3.5 text-neutral-400" />
              {project.branch}
            </span>
            <span className="text-neutral-700">·</span>
            <span className="flex items-center gap-1">
              <GitCommit className="w-3.5 h-3.5 text-neutral-400" />
              {project.latestCommit}
            </span>
            <span className="text-neutral-700">·</span>
            <span>{project.harnessVersion}</span>
          </div>
        </div>

        {/* Tech Stack Metadata */}
        <div className="pt-3 border-t border-neutral-800/80 flex flex-wrap items-center gap-2 text-xs">
          <span className="text-[11px] font-mono uppercase text-neutral-500">Tech Stack:</span>
          <div className="flex flex-wrap items-center gap-1 font-mono text-neutral-300">
            {project.stack.map((item, idx) => (
              <span key={item}>
                {item}
                {idx < project.stack.length - 1 && <span className="text-neutral-600 ml-1">·</span>}
              </span>
            ))}
          </div>
        </div>
      </div>

      {/* Workspace Tabs (Functional buttons, clean unboxed tabs) */}
      <div className="flex items-center border-b border-neutral-800 text-xs font-mono">
        {[
          { id: 'phases', label: 'Phases & Slices' },
          { id: 'architecture', label: 'Architecture Summary' },
          { id: 'evidence', label: 'Evidence & Verification' },
          { id: 'tasks', label: 'Project Tasks' },
        ].map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setActiveTab(tab.id as any)}
            className={`py-2 px-4 transition-colors border-b-2 -mb-px ${
              activeTab === tab.id
                ? 'border-neutral-100 text-white font-medium bg-neutral-900/30'
                : 'border-transparent text-neutral-400 hover:text-neutral-200'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* TAB 1: PHASES & SLICES */}
      {activeTab === 'phases' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Left Column (5 cols): Phases & Slices Tree */}
          <div className="lg:col-span-5 space-y-4">
            <h2 className="text-xs font-mono uppercase tracking-wider text-neutral-400">
              Project Phases & Slices
            </h2>

            <div className="space-y-4">
              {project.phases.map((phase) => (
                <div key={phase.id} className="border border-neutral-800 bg-neutral-950 p-3 space-y-2">
                  <div className="flex items-center justify-between border-b border-neutral-800 pb-2">
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-xs font-bold text-neutral-200">
                        Phase {phase.number}
                      </span>
                      <span className="text-neutral-700">·</span>
                      <span className="text-xs text-neutral-300 font-medium truncate">
                        {phase.title}
                      </span>
                    </div>
                    <StatusBadge status={phase.status} size="sm" />
                  </div>

                  <p className="text-[11px] text-neutral-400 leading-relaxed">
                    {phase.description}
                  </p>

                  {/* Slices List */}
                  <div className="pt-2 space-y-1.5">
                    {phase.slices.map((slice) => {
                      const isSelected = selectedSlice?.id === slice.id;
                      return (
                        <div
                          key={slice.id}
                          onClick={() => setSelectedSlice(slice)}
                          className={`p-2.5 text-xs border cursor-pointer transition-colors ${
                            isSelected
                              ? 'border-neutral-600 bg-neutral-900 text-white'
                              : 'border-neutral-800/80 bg-neutral-950 text-neutral-300 hover:bg-neutral-900/50'
                          }`}
                        >
                          <div className="flex items-center justify-between">
                            <span className="font-mono font-semibold text-neutral-200">
                              {slice.id.toUpperCase()}
                            </span>
                            <StatusBadge status={slice.status} size="sm" />
                          </div>
                          <p className="text-[11px] text-neutral-400 mt-1 line-clamp-1">
                            {slice.title}
                          </p>
                          <div className="flex items-center gap-2 text-[10px] font-mono text-neutral-500 mt-1">
                            <span>Role: {slice.assignedRole}</span>
                            <span>·</span>
                            <span>{slice.filesChanged.length} files</span>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Right Column (7 cols): Slice Inspector / Contract Details */}
          <div className="lg:col-span-7">
            {selectedSlice ? (
              <div className="border border-neutral-800 bg-neutral-950 p-5 space-y-5 sticky top-20">
                {/* Header */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-3 border-b border-neutral-800 gap-2">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-sm font-bold text-neutral-100">
                        SLICE {selectedSlice.id.toUpperCase()}
                      </span>
                      <span className="text-neutral-700">·</span>
                      <StatusBadge status={selectedSlice.status} />
                    </div>
                    <h3 className="text-sm font-semibold text-neutral-200 mt-1">
                      {selectedSlice.title}
                    </h3>
                  </div>

                  <div className="flex items-center gap-2 font-mono text-[11px] text-neutral-400">
                    <span>Role: {selectedSlice.assignedRole}</span>
                    <span>·</span>
                    <span>Agent: {selectedSlice.assignedAgent}</span>
                  </div>
                </div>

                {/* Objective */}
                <div className="space-y-1">
                  <span className="text-[11px] font-mono uppercase tracking-wider text-neutral-400">
                    Objective
                  </span>
                  <p className="text-xs text-neutral-200 bg-neutral-900/50 p-2.5 border border-neutral-800 leading-relaxed font-sans">
                    {selectedSlice.objective}
                  </p>
                </div>

                {/* Bounded File Manifest (Scope Control) */}
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-mono uppercase tracking-wider text-neutral-400">
                      Bounded File Manifest (Scope Boundary)
                    </span>
                    <span className="text-[10px] font-mono text-neutral-400">
                      Rule 3.1: Changes restricted strictly to manifest
                    </span>
                  </div>
                  <div className="bg-neutral-900/80 p-2.5 border border-neutral-800 space-y-1">
                    {selectedSlice.filesChanged.map((file) => (
                      <div key={file} className="flex items-center gap-2 text-xs font-mono text-neutral-300">
                        <FileCode className="w-3.5 h-3.5 text-neutral-400 shrink-0" />
                        <span className="truncate">{file}</span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Acceptance Criteria */}
                <div className="space-y-1.5">
                  <span className="text-[11px] font-mono uppercase tracking-wider text-neutral-400">
                    Acceptance Criteria Checklist
                  </span>
                  <div className="space-y-1.5">
                    {selectedSlice.acceptanceCriteria.map((crit, idx) => (
                      <div
                        key={idx}
                        className="flex items-start gap-2 text-xs text-neutral-300 bg-neutral-900/40 p-2 border border-neutral-800/80"
                      >
                        <CheckSquare className="w-3.5 h-3.5 text-emerald-400 shrink-0 mt-0.5" />
                        <span>{crit}</span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Verification Gates */}
                <div className="space-y-2">
                  <span className="text-[11px] font-mono uppercase tracking-wider text-neutral-400">
                    4-Gate Verification Evidence
                  </span>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs font-mono">
                    {(
                      [
                        { type: 'build', label: 'BUILD', status: selectedSlice.verification.build },
                        { type: 'tests', label: 'TESTS', status: selectedSlice.verification.tests },
                        { type: 'runtime', label: 'RUNTIME', status: selectedSlice.verification.runtime },
                        { type: 'review', label: 'REVIEW', status: selectedSlice.verification.review },
                      ] as const
                    ).map((g) => (
                      <div
                        key={g.type}
                        className="p-2 border border-neutral-800 bg-neutral-900/60 flex flex-col justify-between"
                      >
                        <div className="flex items-center justify-between">
                          <span className="text-[10px] text-neutral-400">{g.label}</span>
                          <button
                            type="button"
                            onClick={() => handleSimulateVerification(g.type)}
                            className="text-[9px] text-neutral-400 hover:text-white underline"
                          >
                            Verify
                          </button>
                        </div>
                        <div className="mt-2 flex items-center gap-1">
                          <StatusBadge status={g.status} size="sm" />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Immediate Next Action */}
                <div className="pt-2 border-t border-neutral-800 flex items-center justify-between gap-3">
                  <div className="text-xs">
                    <span className="text-[10px] font-mono text-neutral-400 uppercase tracking-wider block">
                      Immediate Next Action
                    </span>
                    <span className="font-medium text-neutral-200">{selectedSlice.nextAction}</span>
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      onShowToast(`Next action executed for ${selectedSlice.id.toUpperCase()}`);
                    }}
                    className="px-3 py-1.5 text-xs font-mono text-neutral-900 bg-neutral-100 hover:bg-white font-medium transition-colors shrink-0"
                  >
                    Execute Step
                  </button>
                </div>
              </div>
            ) : (
              <div className="p-8 text-center text-xs text-neutral-500 font-mono border border-neutral-800">
                Select a slice from the left to inspect its contract and verification gates.
              </div>
            )}
          </div>
        </div>
      )}

      {/* TAB 2: ARCHITECTURE SUMMARY */}
      {activeTab === 'architecture' && (
        <div className="border border-neutral-800 bg-neutral-950 p-6 space-y-4">
          <h2 className="text-xs font-mono uppercase tracking-wider text-neutral-400">
            Architecture Blueprint & Invariants
          </h2>
          <div className="prose prose-invert text-xs text-neutral-300 max-w-none space-y-4 font-sans leading-relaxed">
            <p className="bg-neutral-900/60 p-4 border border-neutral-800 text-neutral-200">
              {project.architectureSummary}
            </p>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
              <div className="p-4 border border-neutral-800 bg-neutral-900/30 space-y-2">
                <span className="text-[11px] font-mono uppercase tracking-wider text-neutral-400">
                  Data Governance & Schemas
                </span>
                <p className="text-neutral-400 text-xs leading-relaxed">
                  PostgreSQL relations use explicit foreign key constraints, UUID primary keys, and index-backed status fields. Schemas are strictly forward-migrated through versioned migration files.
                </p>
              </div>

              <div className="p-4 border border-neutral-800 bg-neutral-900/30 space-y-2">
                <span className="text-[11px] font-mono uppercase tracking-wider text-neutral-400">
                  Authentication & RBAC
                </span>
                <p className="text-neutral-400 text-xs leading-relaxed">
                  Role-based permissions guard every API controller and client route. Session tokens operate with HttpOnly, SameSite cookies. Cross-department clearance actions require verifiable sign-off signatures.
                </p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 3: EVIDENCE & RUNS */}
      {activeTab === 'evidence' && (
        <div className="border border-neutral-800 bg-neutral-950 p-6 space-y-4">
          <h2 className="text-xs font-mono uppercase tracking-wider text-neutral-400">
            Recorded Execution Evidence (Level 1 Truth)
          </h2>
          <div className="space-y-3 font-mono text-xs">
            {project.phases
              .flatMap((p) => p.slices)
              .filter((s) => s.verification.build === 'PASS')
              .map((s) => (
                <div key={s.id} className="p-3 border border-neutral-800 bg-neutral-900/40 space-y-1.5">
                  <div className="flex items-center justify-between">
                    <span className="font-semibold text-neutral-200">
                      {s.id.toUpperCase()}: {s.title}
                    </span>
                    <span className="text-emerald-400 text-[11px]">BUILD & TESTS PASS</span>
                  </div>
                  <p className="text-neutral-400 text-[11px]">
                    Commit: {s.latestCommit || 'N/A'} · Branch: {s.branch} · PR: {s.pullRequest || 'N/A'}
                  </p>
                  {s.implementationEvidence && (
                    <p className="text-neutral-300 text-[11px] font-sans">
                      Evidence: {s.implementationEvidence}
                    </p>
                  )}
                </div>
              ))}
          </div>
        </div>
      )}

      {/* TAB 4: TASKS */}
      {activeTab === 'tasks' && (
        <div className="border border-neutral-800 bg-neutral-950 p-6 space-y-4">
          <h2 className="text-xs font-mono uppercase tracking-wider text-neutral-400">
            Task Registry across Slices
          </h2>
          <div className="divide-y divide-neutral-800/80">
            {project.phases.flatMap((p) =>
              p.slices.flatMap((s) =>
                s.tasks.map((task) => (
                  <div key={task.id} className="py-2.5 flex items-center justify-between text-xs">
                    <div className="flex items-center gap-2.5">
                      <input
                        type="checkbox"
                        checked={task.completed}
                        readOnly
                        className="rounded-none border-neutral-700 bg-neutral-900 text-neutral-100"
                      />
                      <span className={task.completed ? 'line-through text-neutral-500' : 'text-neutral-200'}>
                        {task.title}
                      </span>
                    </div>
                    <div className="flex items-center gap-2 font-mono text-[10px] text-neutral-400">
                      <span>{s.id.toUpperCase()}</span>
                      <span>·</span>
                      <span>{task.assignedRole}</span>
                    </div>
                  </div>
                ))
              )
            )}
          </div>
        </div>
      )}
    </div>
  );
};
