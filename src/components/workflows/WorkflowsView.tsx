import React, { useState } from 'react';
import { WORKFLOWS_LIBRARY } from '../../data/workflowsData';
import { WorkflowItem } from '../../types';
import { Workflow, ArrowDown, ShieldCheck, CheckCircle2, AlertTriangle, ArrowRight } from 'lucide-react';

export const WorkflowsView: React.FC = () => {
  const [selectedWorkflow, setSelectedWorkflow] = useState<WorkflowItem>(WORKFLOWS_LIBRARY[0]);

  return (
    <div className="space-y-6 max-w-[1600px] mx-auto w-full pb-12">
      {/* Header */}
      <div className="border-b border-neutral-800 pb-3">
        <div className="text-[10px] font-mono uppercase tracking-wider text-amber-400 mb-1">
          CURATED_REFERENCE · READ ONLY
        </div>
        <h1 className="text-lg font-semibold tracking-tight text-neutral-100 font-sans">
          Engineering Workflows Library
        </h1>
        <p className="text-xs text-neutral-400 mt-0.5">
          Structured operating procedures and recovery guidance. These workflows are reference doctrine, not live execution progress.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Column (4 cols): Workflows Catalog */}
        <div className="lg:col-span-4 space-y-2">
          <h2 className="text-xs font-mono uppercase tracking-wider text-neutral-400 mb-2">
            Available Workflows ({WORKFLOWS_LIBRARY.length})
          </h2>

          <div className="space-y-2">
            {WORKFLOWS_LIBRARY.map((wf) => {
              const isSelected = selectedWorkflow.id === wf.id;
              return (
                <button
                  key={wf.id}
                  type="button"
                  onClick={() => setSelectedWorkflow(wf)}
                  aria-pressed={isSelected}
                  className={`w-full text-left p-3.5 border transition-colors ${
                    isSelected
                      ? 'border-neutral-600 bg-neutral-900 text-white'
                      : 'border-neutral-800 bg-neutral-950 text-neutral-300 hover:bg-neutral-900/40'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-[10px] uppercase text-neutral-500">
                      {wf.category}
                    </span>
                    <span className="font-mono text-[10px] text-neutral-400">
                      {wf.steps.length} steps
                    </span>
                  </div>
                  <h3 className="font-semibold text-xs text-neutral-100 mt-1 font-sans">
                    {wf.name}
                  </h3>
                  <p className="text-[11px] text-neutral-400 line-clamp-2 mt-1 leading-relaxed font-sans">
                    {wf.purpose}
                  </p>
                </button>
              );
            })}
          </div>
        </div>

        {/* Right Column (8 cols): Selected Workflow Detail & Step Progression */}
        <div className="lg:col-span-8 space-y-5">
          {/* Header Metadata */}
          <div className="border border-neutral-800 bg-neutral-950 p-5 space-y-4">
            <div>
              <div className="flex items-center gap-2">
                <Workflow className="w-4 h-4 text-sky-400" />
                <span className="text-[10px] font-mono uppercase tracking-wider text-neutral-400">
                  {selectedWorkflow.category}
                </span>
              </div>
              <h2 className="text-lg font-bold text-neutral-100 font-sans mt-1">
                {selectedWorkflow.name}
              </h2>
              <p className="text-xs text-neutral-300 mt-1 font-sans leading-relaxed">
                {selectedWorkflow.purpose}
              </p>
            </div>

            {/* When to use & Prerequisites */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-2 text-xs font-sans">
              <div className="p-3 border border-neutral-800 bg-neutral-900/40 space-y-1">
                <span className="text-[10px] font-mono uppercase text-neutral-500 block">
                  When to Use
                </span>
                <p className="text-neutral-300 text-xs">{selectedWorkflow.whenToUse}</p>
              </div>

              <div className="p-3 border border-neutral-800 bg-neutral-900/40 space-y-1">
                <span className="text-[10px] font-mono uppercase text-neutral-500 block">
                  Prerequisites
                </span>
                <ul className="text-neutral-300 text-xs space-y-0.5">
                  {selectedWorkflow.prerequisites.map((p, i) => (
                    <li key={i}>· {p}</li>
                  ))}
                </ul>
              </div>
            </div>

            {/* Roles & Tools */}
            <div className="flex flex-wrap items-center gap-4 text-xs font-mono text-neutral-400 pt-2 border-t border-neutral-900">
              <div>
                <span className="text-neutral-500">Roles: </span>
                <span className="text-neutral-300">{selectedWorkflow.responsibleRoles.join(', ')}</span>
              </div>
              <div>
                <span className="text-neutral-500">Tools: </span>
                <span className="text-neutral-300">{selectedWorkflow.requiredTools.join(', ')}</span>
              </div>
            </div>
          </div>

          {/* Sequential Process Map */}
          <div className="space-y-3">
            <h3 className="text-xs font-mono uppercase tracking-wider text-neutral-400">
              Execution Sequence ({selectedWorkflow.steps.length} Bounded Steps)
            </h3>

            <div className="space-y-2.5">
              {selectedWorkflow.steps.map((step, idx) => (
                <React.Fragment key={step.id}>
                  <div className="border border-neutral-800 bg-neutral-950 p-4 space-y-2 text-xs">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between border-b border-neutral-850 pb-2 gap-1 font-mono">
                      <div className="flex items-center gap-2">
                        <span className="w-5 h-5 rounded-none bg-neutral-900 border border-neutral-700 flex items-center justify-center text-[10px] text-neutral-200 font-bold">
                          {step.id}
                        </span>
                        <span className="font-semibold text-neutral-100 text-xs">
                          {step.name}
                        </span>
                      </div>
                      <div className="text-[11px] text-neutral-400">
                        <span>Role: {step.role}</span>
                        <span className="mx-1.5 text-neutral-700">·</span>
                        <span className="text-emerald-400 font-medium">{step.gateCheck}</span>
                      </div>
                    </div>

                    <p className="text-neutral-300 font-sans text-xs leading-relaxed">
                      {step.purpose}
                    </p>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 pt-1 font-mono text-[11px] text-neutral-400">
                      <div className="p-1.5 bg-neutral-900/50 border border-neutral-900">
                        <span className="text-[9px] text-neutral-500 uppercase block">Input</span>
                        <span className="text-neutral-300 truncate block">{step.input}</span>
                      </div>
                      <div className="p-1.5 bg-neutral-900/50 border border-neutral-900">
                        <span className="text-[9px] text-neutral-500 uppercase block">Output</span>
                        <span className="text-neutral-300 truncate block">{step.output}</span>
                      </div>
                      <div className="p-1.5 bg-neutral-900/50 border border-neutral-900">
                        <span className="text-[9px] text-neutral-500 uppercase block">Required Evidence</span>
                        <span className="text-neutral-300 truncate block">{step.requiredEvidence}</span>
                      </div>
                    </div>
                  </div>

                  {idx < selectedWorkflow.steps.length - 1 && (
                    <div className="flex justify-center py-0.5">
                      <ArrowDown className="w-3.5 h-3.5 text-neutral-600" />
                    </div>
                  )}
                </React.Fragment>
              ))}
            </div>
          </div>

          {/* Failure Handling Callout */}
          <div className="border border-neutral-800 bg-neutral-950 p-4 space-y-1 text-xs">
            <span className="text-[10px] font-mono uppercase tracking-wider text-rose-400 flex items-center gap-1.5">
              <AlertTriangle className="w-3.5 h-3.5" />
              Failure Handling & Circuit Breaker
            </span>
            <p className="text-neutral-300 font-sans leading-relaxed">
              {selectedWorkflow.failureHandling}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
