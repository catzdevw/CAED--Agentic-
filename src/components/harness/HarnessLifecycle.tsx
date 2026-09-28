import React from 'react';
import { HARNESS_LIFECYCLE_STAGES } from '../../data/harnessData';
import { ArrowDown, CheckCircle2 } from 'lucide-react';

export const HarnessLifecycle: React.FC = () => {
  return (
    <div className="space-y-6 max-w-4xl">
      <div>
        <h2 className="text-base font-semibold text-neutral-100 font-sans">
          The Canonical 9-Stage KIKIAM Lifecycle
        </h2>
        <p className="text-xs text-neutral-400 mt-1">
          Every engineering feature flows through bounded, observable phases to guarantee scope control and deterministic delivery.
        </p>
      </div>

      <div className="space-y-3 font-mono text-xs">
        {HARNESS_LIFECYCLE_STAGES.map((stage, idx) => (
          <React.Fragment key={stage.stage}>
            <div className="border border-neutral-800 bg-neutral-950 p-4 space-y-2.5">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between border-b border-neutral-800/80 pb-2 gap-2">
                <div className="flex items-center gap-2">
                  <span className="font-bold text-neutral-100 text-sm">{stage.stage}</span>
                  <span className="text-neutral-700">·</span>
                  <span className="text-sky-400 text-xs">Role: {stage.role}</span>
                </div>
                <div className="flex items-center gap-1.5 text-[11px] text-emerald-400 font-mono">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  <span>Gate: {stage.gate}</span>
                </div>
              </div>

              <p className="text-neutral-300 font-sans text-xs leading-relaxed">
                {stage.purpose}
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 pt-1 text-[11px] text-neutral-400">
                <div className="p-2 border border-neutral-900 bg-neutral-900/40">
                  <span className="text-[10px] text-neutral-500 uppercase block">Input</span>
                  <span className="text-neutral-300">{stage.input}</span>
                </div>
                <div className="p-2 border border-neutral-900 bg-neutral-900/40">
                  <span className="text-[10px] text-neutral-500 uppercase block">Output</span>
                  <span className="text-neutral-300">{stage.output}</span>
                </div>
                <div className="p-2 border border-neutral-900 bg-neutral-900/40">
                  <span className="text-[10px] text-neutral-500 uppercase block">Evidence Artifact</span>
                  <span className="text-neutral-300">{stage.requiredEvidence}</span>
                </div>
              </div>
            </div>

            {idx < HARNESS_LIFECYCLE_STAGES.length - 1 && (
              <div className="flex justify-center py-0.5">
                <ArrowDown className="w-4 h-4 text-neutral-600" />
              </div>
            )}
          </React.Fragment>
        ))}
      </div>
    </div>
  );
};
