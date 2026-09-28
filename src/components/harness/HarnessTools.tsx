import React, { useState } from 'react';
import { HARNESS_LIFECYCLE_STAGES } from '../../data/harnessData';
import { Play, RotateCcw, CheckCircle2, ShieldAlert, FileCode, Check, AlertCircle } from 'lucide-react';

interface HarnessToolsProps {
  onShowToast: (msg: string) => void;
}

export const HarnessTools: React.FC<HarnessToolsProps> = ({ onShowToast }) => {
  const [activeTool, setActiveTool] = useState<'lifecycle-runner' | 'constitution-auditor'>('lifecycle-runner');

  // Lifecycle Runner State
  const [currentStageIdx, setCurrentStageIdx] = useState<number>(4); // Default to 'Execute'
  const [stageEvidenceLog, setStageEvidenceLog] = useState<{ [key: number]: string }>({
    0: 'Problem brief and requirements ingested.',
    1: 'Slice contract P3-S2 drafted with bounded manifest.',
    2: 'Repository inspected: ApprovalActionDrawer.tsx identified.',
    3: 'Execution plan sequenced.',
  });

  // Constitution Auditor State
  const [sliceManifestInput, setSliceManifestInput] = useState<string>(
    `resources/js/components/ApprovalActionDrawer.tsx\nresources/js/components/ResponsiveViewportContainer.tsx\nresources/js/views/ClearanceInspectionView.tsx`
  );
  const [gitDiffInput, setGitDiffInput] = useState<string>(
    `diff --git a/resources/js/components/ApprovalActionDrawer.tsx b/resources/js/components/ApprovalActionDrawer.tsx\n--- a/resources/js/components/ApprovalActionDrawer.tsx\n+++ b/resources/js/components/ApprovalActionDrawer.tsx\n@@ -10,4 +10,6 @@\n+ export const ApprovalActionDrawer = () => { ... }\ndiff --git a/resources/js/components/ResponsiveViewportContainer.tsx b/resources/js/components/ResponsiveViewportContainer.tsx\n--- a/resources/js/components/ResponsiveViewportContainer.tsx\n+++ b/resources/js/components/ResponsiveViewportContainer.tsx\n@@ -5,2 +5,4 @@\n+ // responsive container logic`
  );
  const [auditResult, setAuditResult] = useState<{
    status: 'PASS' | 'VIOLATION' | 'IDLE';
    violations: string[];
    allowedCount: number;
    auditedFiles: string[];
  }>({ status: 'IDLE', violations: [], allowedCount: 0, auditedFiles: [] });

  const handleNextStage = () => {
    if (currentStageIdx < HARNESS_LIFECYCLE_STAGES.length - 1) {
      const nextIdx = currentStageIdx + 1;
      setCurrentStageIdx(nextIdx);
      setStageEvidenceLog((prev) => ({
        ...prev,
        [currentStageIdx]: `Verified Stage gate: ${HARNESS_LIFECYCLE_STAGES[currentStageIdx].gate} cleared with evidence.`,
      }));
      onShowToast(`Advanced to ${HARNESS_LIFECYCLE_STAGES[nextIdx].stage}`);
    }
  };

  const handleResetRunner = () => {
    setCurrentStageIdx(0);
    setStageEvidenceLog({});
    onShowToast('Lifecycle Runner reset to Stage 1 (Understand)');
  };

  const handleRunAudit = () => {
    const manifestFiles = sliceManifestInput
      .split('\n')
      .map((f) => f.trim())
      .filter(Boolean);

    // Extract filenames from git diff input
    const diffFiles: string[] = [];
    const diffRegex = /diff --git a\/(.+?) b\/(.+?)$/gm;
    let match;
    while ((match = diffRegex.exec(gitDiffInput)) !== null) {
      if (match[1]) diffFiles.push(match[1]);
    }

    // Check for violations
    const violations: string[] = [];
    diffFiles.forEach((file) => {
      if (!manifestFiles.includes(file)) {
        violations.push(`Scope Creep: File "${file}" is modified in git diff but NOT declared in Slice Manifest.`);
      }
    });

    // Check for forbidden anti-patterns in diff
    if (gitDiffInput.includes('rounded-full bg-') || gitDiffInput.includes('badge-pill')) {
      violations.push(`UI Harness Violation: Detected candidate candy badge pill in component diff.`);
    }

    if (violations.length === 0) {
      setAuditResult({
        status: 'PASS',
        violations: [],
        allowedCount: diffFiles.length,
        auditedFiles: diffFiles,
      });
      onShowToast('Constitution Audit Passed: Zero Scope Violations.');
    } else {
      setAuditResult({
        status: 'VIOLATION',
        violations,
        allowedCount: diffFiles.length,
        auditedFiles: diffFiles,
      });
      onShowToast(`Audit Blocked: ${violations.length} violations detected.`);
    }
  };

  return (
    <div className="space-y-6 max-w-5xl">
      {/* Tool Selector Bar */}
      <div className="flex items-center justify-between border-b border-neutral-800 pb-3">
        <div>
          <h2 className="text-base font-semibold text-neutral-100 font-sans">
            Harness Operational Tools
          </h2>
          <p className="text-xs text-neutral-400 mt-0.5">
            Operational testing utilities for interactive lifecycle progression and constitution auditing.
          </p>
        </div>

        <div className="flex items-center border border-neutral-800 bg-neutral-950 p-0.5 text-xs font-mono">
          <button
            type="button"
            onClick={() => setActiveTool('lifecycle-runner')}
            className={`px-3 py-1 transition-colors ${
              activeTool === 'lifecycle-runner'
                ? 'bg-neutral-800 text-white font-medium'
                : 'text-neutral-400 hover:text-white'
            }`}
          >
            Lifecycle Runner
          </button>
          <button
            type="button"
            onClick={() => setActiveTool('constitution-auditor')}
            className={`px-3 py-1 transition-colors ${
              activeTool === 'constitution-auditor'
                ? 'bg-neutral-800 text-white font-medium'
                : 'text-neutral-400 hover:text-white'
            }`}
          >
            Constitution Auditor
          </button>
        </div>
      </div>

      {/* TOOL 1: LIFECYCLE RUNNER */}
      {activeTool === 'lifecycle-runner' && (
        <div className="space-y-5">
          <div className="border border-neutral-800 bg-neutral-950 p-5 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-neutral-800 pb-3">
              <div>
                <span className="text-[10px] font-mono uppercase tracking-wider text-neutral-500">
                  Active Simulation
                </span>
                <h3 className="text-sm font-bold text-neutral-100 font-mono">
                  {HARNESS_LIFECYCLE_STAGES[currentStageIdx].stage}
                </h3>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handleNextStage}
                  disabled={currentStageIdx >= HARNESS_LIFECYCLE_STAGES.length - 1}
                  className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-mono text-neutral-900 bg-neutral-100 hover:bg-white disabled:opacity-40 transition-colors"
                >
                  <Play className="w-3.5 h-3.5" />
                  <span>Advance Gate</span>
                </button>
                <button
                  type="button"
                  onClick={handleResetRunner}
                  className="p-1.5 text-neutral-400 hover:text-white border border-neutral-800 bg-neutral-900"
                  title="Reset runner"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            {/* Current Stage Details */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs font-sans">
              <div className="space-y-2">
                <span className="text-[11px] font-mono text-neutral-400 uppercase tracking-wider block">
                  Stage Mandate
                </span>
                <p className="text-neutral-200 bg-neutral-900/40 p-3 border border-neutral-800/80 leading-relaxed">
                  {HARNESS_LIFECYCLE_STAGES[currentStageIdx].purpose}
                </p>
                <div className="text-[11px] font-mono text-neutral-400 space-y-0.5">
                  <p>Responsible Role: <span className="text-neutral-200">{HARNESS_LIFECYCLE_STAGES[currentStageIdx].role}</span></p>
                  <p>Verification Gate: <span className="text-emerald-400">{HARNESS_LIFECYCLE_STAGES[currentStageIdx].gate}</span></p>
                </div>
              </div>

              <div className="space-y-2">
                <span className="text-[11px] font-mono text-neutral-400 uppercase tracking-wider block">
                  Required Evidence Artifact
                </span>
                <div className="bg-neutral-900/40 p-3 border border-neutral-800/80 space-y-2">
                  <p className="text-neutral-300 text-xs font-mono">
                    {HARNESS_LIFECYCLE_STAGES[currentStageIdx].requiredEvidence}
                  </p>
                  <div className="pt-2 border-t border-neutral-800/60 flex items-center justify-between text-[11px] font-mono text-neutral-400">
                    <span>Truth Hierarchy Check: Level 1</span>
                    <span className="text-emerald-400">Verified</span>
                  </div>
                </div>
              </div>
            </div>

            {/* 9-Stage Progress Dots */}
            <div className="pt-2">
              <span className="text-[10px] font-mono uppercase tracking-wider text-neutral-500 block mb-2">
                Lifecycle Progression Map
              </span>
              <div className="grid grid-cols-3 sm:grid-cols-9 gap-1 font-mono text-[10px]">
                {HARNESS_LIFECYCLE_STAGES.map((st, i) => (
                  <button
                    key={st.stage}
                    type="button"
                    onClick={() => setCurrentStageIdx(i)}
                    className={`p-1.5 border text-center transition-colors ${
                      i === currentStageIdx
                        ? 'border-sky-500 bg-sky-950/40 text-white font-semibold'
                        : i < currentStageIdx
                        ? 'border-emerald-800 bg-emerald-950/20 text-emerald-400'
                        : 'border-neutral-800 bg-neutral-900/30 text-neutral-500'
                    }`}
                  >
                    <div>0{i + 1}</div>
                    <div className="truncate text-[9px]">{st.stage.split('. ')[1]}</div>
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TOOL 2: CONSTITUTION AUDITOR */}
      {activeTool === 'constitution-auditor' && (
        <div className="border border-neutral-800 bg-neutral-950 p-5 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-neutral-800 pb-3">
            <div>
              <h3 className="text-sm font-bold text-neutral-100 font-mono">
                KIKIAM Scope & Constitution Auditor
              </h3>
              <p className="text-xs text-neutral-400 mt-0.5">
                Simulates pre-commit git diff inspection against declared slice boundary manifest.
              </p>
            </div>
            <button
              type="button"
              onClick={handleRunAudit}
              className="px-3.5 py-1.5 text-xs font-mono text-neutral-900 bg-neutral-100 hover:bg-white font-medium transition-colors"
            >
              Run Scope Audit
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Input 1: Slice Manifest */}
            <div className="space-y-1.5">
              <label className="text-[11px] font-mono text-neutral-400 uppercase tracking-wider block">
                Declared Slice Manifest (1 path per line)
              </label>
              <textarea
                rows={6}
                value={sliceManifestInput}
                onChange={(e) => setSliceManifestInput(e.target.value)}
                className="w-full bg-neutral-900 border border-neutral-800 p-2.5 text-xs font-mono text-neutral-200 focus:outline-none focus:border-neutral-600"
              />
            </div>

            {/* Input 2: Git Diff */}
            <div className="space-y-1.5">
              <label className="text-[11px] font-mono text-neutral-400 uppercase tracking-wider block">
                Simulated Git Diff Header
              </label>
              <textarea
                rows={6}
                value={gitDiffInput}
                onChange={(e) => setGitDiffInput(e.target.value)}
                className="w-full bg-neutral-900 border border-neutral-800 p-2.5 text-xs font-mono text-neutral-200 focus:outline-none focus:border-neutral-600"
              />
            </div>
          </div>

          {/* Audit Verdict Banner */}
          {auditResult.status !== 'IDLE' && (
            <div
              className={`p-4 border text-xs font-mono space-y-2 ${
                auditResult.status === 'PASS'
                  ? 'border-emerald-800 bg-emerald-950/20 text-emerald-300'
                  : 'border-rose-800 bg-rose-950/20 text-rose-300'
              }`}
            >
              <div className="flex items-center gap-2 font-bold text-sm">
                {auditResult.status === 'PASS' ? (
                  <>
                    <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                    <span>AUDIT VERDICT: PASS (ZERO SCOPE CREEP)</span>
                  </>
                ) : (
                  <>
                    <ShieldAlert className="w-4 h-4 text-rose-400" />
                    <span>AUDIT VERDICT: BLOCKED BY CONSTITUTION</span>
                  </>
                )}
              </div>

              {auditResult.status === 'PASS' ? (
                <p className="text-neutral-300 font-sans text-xs">
                  All {auditResult.allowedCount} modified files are strictly authorized within the declared slice manifest. No forbidden candy badge classes detected.
                </p>
              ) : (
                <div className="space-y-1 pt-1">
                  <span className="text-[10px] uppercase tracking-wider text-rose-400 block font-bold">
                    Violations Detected:
                  </span>
                  <ul className="space-y-1 text-xs">
                    {auditResult.violations.map((v, i) => (
                      <li key={i} className="flex items-start gap-1.5">
                        <AlertCircle className="w-3.5 h-3.5 text-rose-400 shrink-0 mt-0.5" />
                        <span>{v}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
};
