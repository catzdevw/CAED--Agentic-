import React from 'react';
import { HARNESS_ROLES } from '../../data/harnessData';
import { UserCheck, XCircle, CheckCircle, ArrowRight } from 'lucide-react';

export const HarnessRoles: React.FC = () => {
  return (
    <div className="space-y-6 max-w-5xl">
      <div>
        <h2 className="text-base font-semibold text-neutral-100 font-sans">
          Engineering Role Mandates & Separation of Concerns
        </h2>
        <p className="text-xs text-neutral-400 mt-1">
          Strict role boundaries prevent cognitive contamination and enforce independent review across lifecycle stages.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {HARNESS_ROLES.map((role) => (
          <div
            key={role.role}
            className="border border-neutral-800 bg-neutral-950 p-5 space-y-3 flex flex-col justify-between"
          >
            <div className="space-y-3">
              <div className="flex items-center justify-between border-b border-neutral-800 pb-2">
                <div className="flex items-center gap-2">
                  <UserCheck className="w-4 h-4 text-sky-400 shrink-0" />
                  <h3 className="text-sm font-bold text-neutral-100 font-sans">{role.role}</h3>
                </div>
                <span className="text-[10px] font-mono text-neutral-400">
                  Agent: {role.recommendedAgent.split('/')[0].trim()}
                </span>
              </div>

              <p className="text-xs text-neutral-300 font-medium font-sans">
                {role.purpose}
              </p>

              {/* Must Do vs Must Not Do */}
              <div className="space-y-2 pt-1 text-xs font-sans">
                <div className="space-y-1">
                  <span className="text-[10px] font-mono uppercase tracking-wider text-emerald-400 flex items-center gap-1">
                    <CheckCircle className="w-3 h-3" />
                    Must Do
                  </span>
                  <ul className="space-y-0.5 text-neutral-400 text-[11px]">
                    {role.mustDo.map((item, i) => (
                      <li key={i}>· {item}</li>
                    ))}
                  </ul>
                </div>

                <div className="space-y-1 pt-1">
                  <span className="text-[10px] font-mono uppercase tracking-wider text-rose-400 flex items-center gap-1">
                    <XCircle className="w-3 h-3" />
                    Must Not Do (Invariants)
                  </span>
                  <ul className="space-y-0.5 text-neutral-400 text-[11px]">
                    {role.mustNotDo.map((item, i) => (
                      <li key={i}>· {item}</li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>

            {/* Handoff Contract */}
            <div className="pt-3 border-t border-neutral-900 text-[11px] font-mono text-neutral-400">
              <span className="text-[10px] uppercase text-neutral-500 block">Handoff Contract</span>
              <p className="text-neutral-300 font-sans mt-0.5">{role.handoffContract}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
