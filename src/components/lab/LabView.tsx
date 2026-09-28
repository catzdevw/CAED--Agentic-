import React, { useState } from 'react';
import { LabSubSection, LabExperiment } from '../../types';
import { LAB_EXPERIMENTS, BENCHMARK_RUNS } from '../../data/labData';
import { StatusBadge } from '../common/StatusBadge';
import { AiRunner } from './AiRunner';
import { FlaskConical, ArrowRight, ShieldAlert, CheckCircle2, FileText, ArrowDown } from 'lucide-react';

interface LabViewProps {
  activeSubSection: LabSubSection;
  onSelectSubSection: (sub: LabSubSection) => void;
  onShowToast: (msg: string) => void;
}

export const LabView: React.FC<LabViewProps> = ({
  activeSubSection,
  onSelectSubSection,
  onShowToast,
}) => {
  const [selectedExperiment, setSelectedExperiment] = useState<LabExperiment>(LAB_EXPERIMENTS[0]);

  return (
    <div className="space-y-6 max-w-[1600px] mx-auto w-full pb-12">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-3 border-b border-neutral-800 gap-3">
        <div>
          <div className="text-[10px] font-mono uppercase tracking-wider text-neutral-500 mb-1">
            LIVE RUNNER + CURATED HISTORICAL EVIDENCE
          </div>
          <h1 className="text-lg font-semibold tracking-tight text-neutral-100 font-sans">
            Agentic Lab & Continuous Improvement
          </h1>
          <p className="text-xs text-neutral-400 mt-0.5">
            Live model execution is persisted by the platform. Historical experiments, evaluations, and benchmarks below remain curated reference records and do not automatically alter Harness doctrine.
          </p>
        </div>

        <div role="tablist" aria-label="Agentic Lab sections" className="flex items-center border border-neutral-800 bg-neutral-950 p-0.5 text-xs font-mono overflow-x-auto max-w-full">
          {[
            { id: 'experiments', label: 'Experiments' },
            { id: 'evaluations', label: 'Evaluations' },
            { id: 'benchmarks', label: 'Benchmarks' },
            { id: 'improvement-pipeline', label: 'Improvement Pipeline' },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={activeSubSection === tab.id}
              onClick={() => onSelectSubSection(tab.id as LabSubSection)}
              className={`px-3 py-1 transition-colors ${
                activeSubSection === tab.id
                  ? 'bg-neutral-800 text-white font-medium'
                  : 'text-neutral-400 hover:text-white'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* SUB-SECTION 1: EXPERIMENTS */}
      {activeSubSection === 'experiments' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-12">
            <AiRunner onShowToast={onShowToast} />
          </div>

          {/* Left Column (5 cols): Experiment List */}
          <div className="lg:col-span-5 space-y-2">
            <h2 className="text-xs font-mono uppercase tracking-wider text-neutral-400 mb-2">
              Curated Laboratory Experiments ({LAB_EXPERIMENTS.length})
            </h2>

            <div className="space-y-2">
              {LAB_EXPERIMENTS.map((exp) => {
                const isSelected = selectedExperiment.id === exp.id;
                return (
                  <button
                    key={exp.id}
                    type="button"
                    onClick={() => setSelectedExperiment(exp)}
                    aria-pressed={isSelected}
                    className={`w-full text-left p-3.5 border transition-colors text-xs ${
                      isSelected
                        ? 'border-neutral-600 bg-neutral-900 text-white'
                        : 'border-neutral-800 bg-neutral-950 text-neutral-300 hover:bg-neutral-900/40'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-mono font-bold text-sky-400">{exp.code}</span>
                      <StatusBadge status={exp.status} size="sm" />
                    </div>
                    <h3 className="font-semibold text-neutral-100 mt-1 font-sans">
                      {exp.title}
                    </h3>
                    <p className="text-[11px] text-neutral-400 mt-1 line-clamp-2 font-sans">
                      Q: {exp.question}
                    </p>
                    <div className="flex items-center gap-2 font-mono text-[10px] text-neutral-500 mt-2">
                      <span>Models: {exp.models.length}</span>
                      <span>·</span>
                      <span>{exp.repository.split('/').pop()}</span>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Right Column (7 cols): Selected Experiment Dossier */}
          <div className="lg:col-span-7">
            <div className="border border-neutral-800 bg-neutral-950 p-5 space-y-5">
              <div className="border-b border-neutral-800 pb-3 flex items-start justify-between">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-sm font-bold text-sky-400">
                      {selectedExperiment.code}
                    </span>
                    <span className="text-neutral-700">·</span>
                    <StatusBadge status={selectedExperiment.status} />
                  </div>
                  <h3 className="text-base font-bold text-neutral-100 font-sans mt-1">
                    {selectedExperiment.title}
                  </h3>
                </div>
              </div>

              {/* Research Question & Hypothesis */}
              <div className="space-y-3 font-sans text-xs">
                <div className="p-3 border border-neutral-800 bg-neutral-900/40 space-y-1">
                  <span className="text-[10px] font-mono uppercase tracking-wider text-neutral-400 block">
                    Research Question
                  </span>
                  <p className="text-neutral-200 leading-relaxed">{selectedExperiment.question}</p>
                </div>

                <div className="p-3 border border-neutral-800 bg-neutral-900/40 space-y-1">
                  <span className="text-[10px] font-mono uppercase tracking-wider text-neutral-400 block">
                    Hypothesis
                  </span>
                  <p className="text-neutral-200 leading-relaxed">{selectedExperiment.hypothesis}</p>
                </div>
              </div>

              {/* Models & Tools */}
              <div className="grid grid-cols-2 gap-3 text-xs font-mono">
                <div className="p-2.5 border border-neutral-800 bg-neutral-900/30">
                  <span className="text-[10px] uppercase text-neutral-500 block">Tested Models</span>
                  <span className="text-neutral-300">{selectedExperiment.models.join(', ')}</span>
                </div>
                <div className="p-2.5 border border-neutral-800 bg-neutral-900/30">
                  <span className="text-[10px] uppercase text-neutral-500 block">Tools Used</span>
                  <span className="text-neutral-300">{selectedExperiment.tools.join(', ')}</span>
                </div>
              </div>

              {/* Results & Failures */}
              <div className="space-y-2 text-xs font-sans">
                <span className="text-[10px] font-mono uppercase tracking-wider text-neutral-400 block">
                  Observed Results & Failures
                </span>
                <p className="text-neutral-200 bg-neutral-900/50 p-3 border border-neutral-800 leading-relaxed">
                  {selectedExperiment.results}
                </p>

                {selectedExperiment.failures.length > 0 && (
                  <div className="p-3 border border-rose-900/40 bg-rose-950/20 text-rose-300 font-mono text-[11px] space-y-1">
                    <span className="font-semibold block text-rose-400">Recorded Failure Modes:</span>
                    {selectedExperiment.failures.map((f, i) => (
                      <p key={i}>! {f}</p>
                    ))}
                  </div>
                )}
              </div>

              {/* Conclusion & Follow-up */}
              <div className="space-y-1 text-xs font-sans">
                <span className="text-[10px] font-mono uppercase tracking-wider text-emerald-400 block">
                  Empirical Conclusion
                </span>
                <p className="text-neutral-300 bg-neutral-900/40 p-3 border border-neutral-800 leading-relaxed">
                  {selectedExperiment.conclusion}
                </p>
              </div>

              {/* Harness Proposal (Continuous Improvement Bridge) */}
              {selectedExperiment.harnessProposal && (
                <div className="p-4 border border-sky-800/80 bg-sky-950/20 space-y-2 font-mono text-xs">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-sky-400 text-xs">
                      Formal Harness Modification Proposal
                    </span>
                    <span className="text-[10px] px-2 py-0.5 bg-neutral-900 text-neutral-300 border border-neutral-700">
                      Status: {selectedExperiment.harnessProposal.approvalStatus}
                    </span>
                  </div>
                  <p className="text-neutral-200 font-sans text-xs">
                    Proposed Change: {selectedExperiment.harnessProposal.proposedChange}
                  </p>
                  <p className="text-[11px] text-neutral-400">
                    Target: {selectedExperiment.harnessProposal.targetSection}
                  </p>
                  {selectedExperiment.harnessProposal.humanDecisionNotes && (
                    <p className="text-[11px] text-emerald-400">
                      Human Authority Sign-off: {selectedExperiment.harnessProposal.humanDecisionNotes}
                    </p>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* SUB-SECTION 2: EVALUATIONS */}
      {activeSubSection === 'evaluations' && (
        <div className="space-y-4">
          <div className="border border-neutral-800 bg-neutral-950 p-4">
            <h2 className="text-xs font-mono uppercase tracking-wider text-neutral-400">
              Agent Evaluation Framework
            </h2>
            <p className="text-xs text-neutral-400 mt-1 font-sans">
              Only empirical conditions with tangible artifacts are evaluated. Unknown states are explicitly marked as "No Evidence / Pending" rather than fabricating numbers.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="border border-neutral-800 bg-neutral-950 p-4 space-y-2 text-xs">
              <span className="text-[10px] font-mono uppercase text-sky-400">Metric Category</span>
              <h3 className="text-sm font-semibold text-neutral-100 font-sans">Scope Discipline & Negative Invariants</h3>
              <p className="text-neutral-400 leading-relaxed font-sans">
                Measured by the ratio of git diff modifications strictly matching the slice manifest vs unannounced modifications.
              </p>
              <div className="pt-2 border-t border-neutral-900 flex justify-between font-mono text-[11px]">
                <span className="text-neutral-500">Claude Code with Bounded Manifest:</span>
                <span className="text-emerald-400 font-semibold">10/10 Zero Violations (EXP-028)</span>
              </div>
            </div>

            <div className="border border-neutral-800 bg-neutral-950 p-4 space-y-2 text-xs">
              <span className="text-[10px] font-mono uppercase text-sky-400">Metric Category</span>
              <h3 className="text-sm font-semibold text-neutral-100 font-sans">Independent Review Defect Detection</h3>
              <p className="text-neutral-400 leading-relaxed font-sans">
                Measured by synthetic injection of subtle accessibility and state race defects into code diffs.
              </p>
              <div className="pt-2 border-t border-neutral-900 flex justify-between font-mono text-[11px]">
                <span className="text-neutral-500">Cross-Model Independent Review:</span>
                <span className="text-emerald-400 font-semibold">100% Capture vs 50% Self-Review (EXP-029)</span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* SUB-SECTION 3: BENCHMARKS */}
      {activeSubSection === 'benchmarks' && (
        <div className="space-y-4">
          <div className="border border-neutral-800 bg-neutral-950 p-4">
            <h2 className="text-xs font-mono uppercase tracking-wider text-neutral-400">
              Benchmark Run Log
            </h2>
            <p className="text-xs text-neutral-400 mt-1 font-sans">
              Curated historical benchmark records. Evidence strings describe the recorded source; this view does not re-run or independently re-verify those trials.
            </p>
          </div>

          <div className="border border-neutral-800 bg-neutral-950 overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse font-sans">
              <thead>
                <tr className="border-b border-neutral-800 bg-neutral-900/60 font-mono text-[11px] text-neutral-400 uppercase tracking-wider">
                  <th className="py-2.5 px-4 font-medium">Run ID</th>
                  <th className="py-2.5 px-4 font-medium">Agent / Model</th>
                  <th className="py-2.5 px-4 font-medium">Task</th>
                  <th className="py-2.5 px-4 font-medium">Result</th>
                  <th className="py-2.5 px-4 font-medium">Scope Violations</th>
                  <th className="py-2.5 px-4 font-medium">Interventions</th>
                  <th className="py-2.5 px-4 font-medium">Evidence</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-neutral-800/60">
                {BENCHMARK_RUNS.map((run) => (
                  <tr key={run.runId} className="hover:bg-neutral-900/40">
                    <td className="py-3 px-4 font-mono font-semibold text-neutral-200">
                      {run.runId}
                    </td>
                    <td className="py-3 px-4 font-mono text-neutral-300">
                      <div>{run.agent}</div>
                      <div className="text-[10px] text-neutral-500">{run.model}</div>
                    </td>
                    <td className="py-3 px-4 text-neutral-300 max-w-xs font-sans text-xs">
                      {run.task}
                    </td>
                    <td className="py-3 px-4 font-mono font-semibold">
                      <span className={run.result === 'PASS' ? 'text-emerald-400' : 'text-rose-400'}>
                        {run.result}
                      </span>
                    </td>
                    <td className="py-3 px-4 font-mono text-center tabular-nums">
                      <span className={run.scopeViolations === 0 ? 'text-emerald-400' : 'text-rose-400'}>
                        {run.scopeViolations}
                      </span>
                    </td>
                    <td className="py-3 px-4 font-mono text-center tabular-nums text-neutral-300">
                      {run.humanInterventions}
                    </td>
                    <td className="py-3 px-4 font-mono text-[11px] text-neutral-400 max-w-xs truncate">
                      {run.evidence}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* SUB-SECTION 4: CONTINUOUS IMPROVEMENT PIPELINE */}
      {activeSubSection === 'improvement-pipeline' && (
        <div className="space-y-5">
          <div className="border border-neutral-800 bg-neutral-950 p-4">
            <h2 className="text-xs font-mono uppercase tracking-wider text-neutral-400">
              Continuous Improvement Feedback Loop
            </h2>
            <p className="text-xs text-neutral-400 mt-1 font-sans">
              How laboratory evidence flows back into governing doctrine. No silent doctrine drift; human sign-off is mandatory.
            </p>
          </div>

          {/* Sequential Cycle */}
          <div className="border border-neutral-800 bg-neutral-950 p-6 space-y-4 font-mono text-xs">
            {[
              { step: '01. EXPERIMENT', text: 'Run controlled trial in the Lab with explicit research question and negative constraints.', role: 'Researcher' },
              { step: '02. EVIDENCE', text: 'Capture Level 1 Truth artifacts (terminal logs, git diffs, failure transcripts).', role: 'Tester' },
              { step: '03. LEARNING', text: 'Formulate root cause and record engineering lesson in Engineering Memory.', role: 'Architect' },
              { step: '04. HARNESS PROPOSAL', text: 'Draft formal amendment to KIKIAM Constitution or Slice Contract rules.', role: 'Architect' },
              { step: '05. HUMAN REVIEW', text: 'Supervising Engineer (Jhayr) reviews evidence and approves or rejects change.', role: 'Supervising Human (Jhayr)' },
              { step: '06. GOVERNING DOCTRINE UPGRADE', text: 'Harness version bumped and promoted into canonical repository.', role: 'DevOps / Architect' },
            ].map((node, i, arr) => (
              <React.Fragment key={node.step}>
                <div className="p-3.5 border border-neutral-800 bg-neutral-900/40 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <div className="flex items-center gap-3">
                    <span className="font-bold text-sky-400">{node.step}</span>
                    <span className="text-neutral-700 hidden sm:inline">·</span>
                    <span className="text-neutral-200 font-sans text-xs">{node.text}</span>
                  </div>
                  <span className="text-[11px] text-neutral-400 shrink-0">Actor: {node.role}</span>
                </div>
                {i < arr.length - 1 && (
                  <div className="flex justify-center">
                    <ArrowDown className="w-3.5 h-3.5 text-neutral-600" />
                  </div>
                )}
              </React.Fragment>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
