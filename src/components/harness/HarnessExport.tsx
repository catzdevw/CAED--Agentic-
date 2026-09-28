import React, { useState } from 'react';
import { Copy, Check, Download, Terminal } from 'lucide-react';

interface HarnessExportProps {
  onShowToast: (msg: string) => void;
}

export const HarnessExport: React.FC<HarnessExportProps> = ({ onShowToast }) => {
  const [copied, setCopied] = useState<string | null>(null);

  const bootstrapScript = `#!/usr/bin/env bash
# KIKIAM Harness Bootstrap Script
# Installs .kikiam governance scaffold into target repository

set -euo pipefail

echo "==> Bootstrapping KIKIAM Harness v2.4.0..."

mkdir -p .kikiam/doctrine .kikiam/contracts .kikiam/verification .kikiam/memory

cat << 'EOF' > .kikiam/doctrine/CONSTITUTION.md
# KIKIAM GOVERNING CONSTITUTION
1. Human Authority: Jhayr has sole merge authority on protected branches.
2. Truth Hierarchy: Level 1 Runtime Evidence overrides all assumptions.
3. Scope Control: Strict Bounded File Manifests required on every slice.
EOF

cat << 'EOF' > .kikiam/contracts/SLICE_CONTRACT.md
# ACTIVE SLICE CONTRACT
Slice ID: P1-S1
Assigned Role: Implementer
Bounded Files:
- [ ] src/
Acceptance Criteria:
- [ ] TypeScript build passes
EOF

echo "==> KIKIAM Harness scaffold initialized successfully."
`;

  const handleCopy = (text: string, label: string) => {
    navigator.clipboard.writeText(text);
    setCopied(label);
    onShowToast(`Copied ${label} to clipboard`);
    setTimeout(() => setCopied(null), 2000);
  };

  return (
    <div className="space-y-6 max-w-4xl">
      <div>
        <h2 className="text-base font-semibold text-neutral-100 font-sans">
          Harness Bootstrap & Export Tooling
        </h2>
        <p className="text-xs text-neutral-400 mt-1">
          Export KIKIAM doctrine scaffolding, bootstrap shell scripts, and CI verification hooks for any software project.
        </p>
      </div>

      <div className="border border-neutral-800 bg-neutral-950 p-5 space-y-4">
        <div className="flex items-center justify-between border-b border-neutral-800 pb-3">
          <div className="flex items-center gap-2">
            <Terminal className="w-4 h-4 text-sky-400" />
            <h3 className="text-xs font-mono uppercase tracking-wider text-neutral-200 font-semibold">
              Repository Bootstrap Script (bootstrap-kikiam.sh)
            </h3>
          </div>

          <button
            type="button"
            onClick={() => handleCopy(bootstrapScript, 'Bootstrap Script')}
            className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-mono text-neutral-300 hover:text-white bg-neutral-900 hover:bg-neutral-800 border border-neutral-800 transition-colors"
          >
            {copied === 'Bootstrap Script' ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
            <span>{copied === 'Bootstrap Script' ? 'Copied' : 'Copy Script'}</span>
          </button>
        </div>

        <pre className="p-4 bg-neutral-900/60 border border-neutral-800 font-mono text-xs text-neutral-300 overflow-x-auto whitespace-pre leading-relaxed">
          {bootstrapScript}
        </pre>
      </div>
    </div>
  );
};
