import React from 'react';
import { HARNESS_UI_DOCTRINE } from '../../data/harnessData';
import { Layout, Check, ShieldAlert, Monitor, Smartphone, Tablet } from 'lucide-react';

export const HarnessUIHarness: React.FC = () => {
  return (
    <div className="space-y-6 max-w-4xl">
      <div>
        <h2 className="text-base font-semibold text-neutral-100 font-sans">
          {HARNESS_UI_DOCTRINE.title}
        </h2>
        <p className="text-xs text-neutral-400 mt-1">
          {HARNESS_UI_DOCTRINE.coreTenet}
        </p>
      </div>

      {/* Anti-Slop Rules Grid */}
      <section className="border border-neutral-800 bg-neutral-950 p-5 space-y-4">
        <div className="flex items-center gap-2 border-b border-neutral-800 pb-3">
          <ShieldAlert className="w-4 h-4 text-amber-400" />
          <h3 className="text-sm font-semibold text-neutral-100 uppercase tracking-wider font-mono">
            Mandatory Anti-Slop Bans
          </h3>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {HARNESS_UI_DOCTRINE.antiSlopRules.map((item, idx) => (
            <div key={idx} className="p-3.5 border border-neutral-800 bg-neutral-900/40 space-y-1.5">
              <span className="text-xs font-semibold text-neutral-200 block">
                {idx + 1}. {item.rule}
              </span>
              <p className="text-[11px] text-neutral-400 leading-relaxed font-sans">
                {item.description}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Contract & Multi-Viewport Verification */}
      <section className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="border border-neutral-800 bg-neutral-950 p-5 space-y-3">
          <div className="flex items-center gap-2">
            <Layout className="w-4 h-4 text-sky-400" />
            <h3 className="text-xs font-mono uppercase tracking-wider text-neutral-200 font-semibold">
              UI Slice Contract Invariants
            </h3>
          </div>
          <ul className="space-y-2 text-xs text-neutral-300 font-sans">
            {HARNESS_UI_DOCTRINE.sliceContractRequirements.map((req, idx) => (
              <li key={idx} className="flex items-start gap-2">
                <Check className="w-3.5 h-3.5 text-emerald-400 shrink-0 mt-0.5" />
                <span>{req}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="border border-neutral-800 bg-neutral-950 p-5 space-y-3">
          <div className="flex items-center gap-2">
            <Monitor className="w-4 h-4 text-emerald-400" />
            <h3 className="text-xs font-mono uppercase tracking-wider text-neutral-200 font-semibold">
              Target Viewport Matrix
            </h3>
          </div>
          <div className="space-y-2 text-xs font-mono">
            <div className="p-2 border border-neutral-800 bg-neutral-900/50 flex items-center justify-between">
              <span className="text-neutral-300 flex items-center gap-1.5">
                <Monitor className="w-3.5 h-3.5 text-neutral-400" />
                1440px Desktop
              </span>
              <span className="text-neutral-400 text-[11px]">Primary Workspace & Tables</span>
            </div>
            <div className="p-2 border border-neutral-800 bg-neutral-900/50 flex items-center justify-between">
              <span className="text-neutral-300 flex items-center gap-1.5">
                <Monitor className="w-3.5 h-3.5 text-neutral-400" />
                1024px Laptop
              </span>
              <span className="text-neutral-400 text-[11px]">Sidebar + Fluid Workspace</span>
            </div>
            <div className="p-2 border border-neutral-800 bg-neutral-900/50 flex items-center justify-between">
              <span className="text-neutral-300 flex items-center gap-1.5">
                <Tablet className="w-3.5 h-3.5 text-neutral-400" />
                768px Tablet
              </span>
              <span className="text-neutral-400 text-[11px]">Collapsed Sidebar / Responsive grid</span>
            </div>
            <div className="p-2 border border-neutral-800 bg-neutral-900/50 flex items-center justify-between">
              <span className="text-neutral-300 flex items-center gap-1.5">
                <Smartphone className="w-3.5 h-3.5 text-neutral-400" />
                375px Mobile
              </span>
              <span className="text-neutral-400 text-[11px]">Single-column drawer / Touch target &ge;44px</span>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};
