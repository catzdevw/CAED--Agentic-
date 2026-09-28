import React from 'react';
import { HARNESS_DOCTRINE_PILLARS } from '../../data/harnessData';
import { ShieldCheck, Layers, AlertTriangle } from 'lucide-react';

export const HarnessDoctrine: React.FC = () => {
  return (
    <div className="space-y-6 max-w-4xl">
      <div>
        <h2 className="text-base font-semibold text-neutral-100 font-sans">
          KIKIAM Governing Doctrine & Constitutions
        </h2>
        <p className="text-xs text-neutral-400 mt-1">
          Constitutional invariants that govern every automated agent, code review, slice boundary, and human handoff.
        </p>
      </div>

      {/* Truth Hierarchy Deep Dive (Critical Section) */}
      <section className="border border-neutral-800 bg-neutral-950 p-5 space-y-4">
        <div className="flex items-center gap-2">
          <Layers className="w-4 h-4 text-sky-400" />
          <h3 className="text-sm font-semibold text-neutral-100 uppercase tracking-wider font-mono">
            The KIKIAM Truth Hierarchy
          </h3>
        </div>
        <p className="text-xs text-neutral-300 leading-relaxed font-sans">
          When conflicting information or claims arise, veracity is strictly determined by evidence priority. Lower tiers never override higher tiers.
        </p>

        <div className="space-y-2 font-mono text-xs">
          <div className="p-3 border border-emerald-800/80 bg-emerald-950/20 text-neutral-200 flex items-start gap-3">
            <span className="text-emerald-400 font-bold shrink-0">LEVEL 1</span>
            <div>
              <span className="font-semibold text-emerald-300">Runtime & Execution Evidence</span>
              <p className="text-[11px] text-neutral-400 font-sans mt-0.5">
                Observed process behavior: terminal execution output, HTTP 200 response logs, browser DOM inspection, unit test assertions. This is supreme truth.
              </p>
            </div>
          </div>

          <div className="p-3 border border-neutral-700 bg-neutral-900/60 text-neutral-200 flex items-start gap-3">
            <span className="text-neutral-400 font-bold shrink-0">LEVEL 2</span>
            <div>
              <span className="font-semibold text-neutral-200">Executable Repository</span>
              <p className="text-[11px] text-neutral-400 font-sans mt-0.5">
                The actual code on disk: committed files, package.json dependencies, migrations, and build configurations.
              </p>
            </div>
          </div>

          <div className="p-3 border border-neutral-800 bg-neutral-900/40 text-neutral-300 flex items-start gap-3">
            <span className="text-neutral-500 font-bold shrink-0">LEVEL 3</span>
            <div>
              <span className="font-semibold text-neutral-300">Approved Specification & Slice Contract</span>
              <p className="text-[11px] text-neutral-400 font-sans mt-0.5">
                Formal frozen slice contract (P#-S#), bounded file manifests, and acceptance criteria signed by Human Authority.
              </p>
            </div>
          </div>

          <div className="p-3 border border-neutral-800/80 bg-neutral-950 text-neutral-400 flex items-start gap-3">
            <span className="text-neutral-600 font-bold shrink-0">LEVEL 4</span>
            <div>
              <span className="font-semibold text-neutral-400">Planning Notes & Sketches</span>
              <p className="text-[11px] text-neutral-500 font-sans mt-0.5">
                Design memos, scratchpad comments, Slack messages, and informal brainstorm discussions.
              </p>
            </div>
          </div>

          <div className="p-3 border border-rose-950 bg-rose-950/20 text-rose-300 flex items-start gap-3">
            <span className="text-rose-400 font-bold shrink-0">LEVEL 5</span>
            <div>
              <span className="font-semibold text-rose-300">Model Assumption & Unverified Claims</span>
              <p className="text-[11px] text-rose-400/80 font-sans mt-0.5">
                Lowest priority. Model statements like "Everything has been implemented and tested" possess ZERO evidentiary standing without Level 1 proof.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Doctrine Pillars Details */}
      <div className="space-y-4">
        {HARNESS_DOCTRINE_PILLARS.map((pillar) => (
          <div key={pillar.id} className="border border-neutral-800 bg-neutral-950 p-5 space-y-3">
            <div className="flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0" />
              <h3 className="text-sm font-semibold text-neutral-100 font-sans">
                {pillar.title}
              </h3>
            </div>
            <p className="text-xs text-neutral-200 font-medium">
              Principle: {pillar.principle}
            </p>
            <p className="text-xs text-neutral-400 font-sans leading-relaxed">
              {pillar.doctrine}
            </p>
            <div className="pt-2 border-t border-neutral-900 space-y-1">
              <span className="text-[10px] font-mono uppercase tracking-wider text-neutral-500">
                Invariants Enforced by Review Gates
              </span>
              <ul className="space-y-1 text-xs font-mono text-neutral-300">
                {pillar.invariants.map((inv, idx) => (
                  <li key={idx} className="flex items-start gap-1.5">
                    <span className="text-neutral-500">·</span>
                    <span>{inv}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
