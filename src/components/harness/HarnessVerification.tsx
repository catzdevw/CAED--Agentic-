import React from 'react';
import { ShieldCheck, CheckCircle2, Lock, Terminal, Eye } from 'lucide-react';

export const HarnessVerification: React.FC = () => {
  const gates = [
    {
      id: 'gate-contract',
      name: 'Contract & Scope Gate',
      enforcement: 'Pre-Execution & Pre-Review',
      rule: 'Diff must be restricted strictly to declared slice manifest.',
      criteria: [
        'All modified files match paths in SLICE_CONTRACT.md',
        'Zero modifications to adjacent global configs or package manifests without exception record',
        'Branch naming follows standard convention ([phase]-[slice])',
      ],
      icon: <Lock className="w-4 h-4 text-amber-400" />,
    },
    {
      id: 'gate-build',
      name: 'Build & Compilation Gate',
      enforcement: 'Automated CI / Local',
      rule: 'Codebase must compile with zero errors and strict type safety.',
      criteria: [
        'TypeScript compiler exits with code 0 (no warnings, zero implicit any)',
        'Framework bundler produces clean production bundle',
        'No dead or missing module imports',
      ],
      icon: <Terminal className="w-4 h-4 text-emerald-400" />,
    },
    {
      id: 'gate-test',
      name: 'Automated Test & Regression Gate',
      enforcement: 'Automated Runner',
      rule: 'All automated unit and feature tests must pass green.',
      criteria: [
        'Unit tests executed against changed business logic',
        'Negative test cases verifying error boundaries and invalid inputs',
        'Zero regressions in existing test suite',
      ],
      icon: <CheckCircle2 className="w-4 h-4 text-emerald-400" />,
    },
    {
      id: 'gate-runtime',
      name: 'Runtime & Multi-Viewport Gate',
      enforcement: 'Manual / Inspector',
      rule: 'Observed runtime execution in real browser or container environment.',
      criteria: [
        'Zero unhandled console errors or unhandled promise rejections',
        'Layout integrity verified at 1440px desktop, 1024px laptop, 768px tablet, and 375px mobile',
        'Interactive settling latency under <=200ms',
      ],
      icon: <Eye className="w-4 h-4 text-sky-400" />,
    },
    {
      id: 'gate-security',
      name: 'Security & Impartial Review Gate',
      enforcement: 'Independent Reviewer & Human Sign-off',
      rule: 'Review conducted by an independent agent and verified by Human Authority.',
      criteria: [
        'Independent model audit (reviewer != author model)',
        'Zero exposed secrets, API keys, or raw tokens',
        'Human sign-off from Jhayr required for final merge into protected branches',
      ],
      icon: <ShieldCheck className="w-4 h-4 text-purple-400" />,
    },
  ];

  return (
    <div className="space-y-6 max-w-4xl">
      <div>
        <h2 className="text-base font-semibold text-neutral-100 font-sans">
          Verification Gates & Evidence Protocol
        </h2>
        <p className="text-xs text-neutral-400 mt-1">
          Passing a gate requires Level 1 Truth evidence. Claims without reproducible execution artifacts are marked as PENDING or NOT_EVALUATED.
        </p>
      </div>

      <div className="space-y-4">
        {gates.map((g) => (
          <div key={g.id} className="border border-neutral-800 bg-neutral-950 p-5 space-y-3">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between border-b border-neutral-800 pb-2.5 gap-2">
              <div className="flex items-center gap-2">
                {g.icon}
                <h3 className="text-sm font-semibold text-neutral-100 font-sans">{g.name}</h3>
              </div>
              <span className="font-mono text-[11px] text-neutral-400">
                Enforcement: {g.enforcement}
              </span>
            </div>

            <p className="text-xs text-neutral-300 font-medium">
              Governing Rule: {g.rule}
            </p>

            <div className="pt-1">
              <span className="text-[10px] font-mono uppercase tracking-wider text-neutral-500 block mb-1.5">
                Mandatory Pass Criteria
              </span>
              <ul className="space-y-1 text-xs text-neutral-400 font-sans">
                {g.criteria.map((c, i) => (
                  <li key={i} className="flex items-start gap-2">
                    <span className="text-neutral-600 font-mono">[{i + 1}]</span>
                    <span>{c}</span>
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
