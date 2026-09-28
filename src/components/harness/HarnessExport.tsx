import React, { useState } from 'react';
import { Check, Copy, Download, Terminal } from 'lucide-react';
import { downloadHarnessExport } from '../../lib/api';

interface HarnessExportProps {
  onShowToast: (msg: string) => void;
}

export const HarnessExport: React.FC<HarnessExportProps> = ({ onShowToast }) => {
  const [copied, setCopied] = useState(false);
  const [downloading, setDownloading] = useState(false);

  const bootstrapScript = [
    '#!/usr/bin/env bash',
    'set -euo pipefail',
    '',
    'HARNESS_REPOSITORY="https://github.com/kyumw3b/Kikiam-Harness-Engine.git"',
    'TARGET=".kikiam/harness"',
    '',
    'mkdir -p .kikiam',
    'if [ -d "$TARGET/.git" ]; then',
    '  git -C "$TARGET" fetch origin main',
    '  git -C "$TARGET" reset --hard origin/main',
    'else',
    '  git clone --depth=1 "$HARNESS_REPOSITORY" "$TARGET"',
    'fi',
    '',
    'echo "Canonical KIKIAM Harness synchronized into $TARGET"',
  ].join('\n');

  const copyBootstrap = async () => {
    await navigator.clipboard.writeText(bootstrapScript);
    setCopied(true);
    onShowToast('Canonical Harness bootstrap script copied.');
    window.setTimeout(() => setCopied(false), 2000);
  };

  const download = async () => {
    setDownloading(true);
    try {
      await downloadHarnessExport();
      onShowToast('Canonical Harness export generated from the live repository.');
    } catch (error) {
      onShowToast(
        'Harness export failed: ' + (error instanceof Error ? error.message : String(error))
      );
    } finally {
      setDownloading(false);
    }
  };

  return (
    <div className="space-y-6 max-w-4xl">
      <div>
        <h2 className="text-base font-semibold text-neutral-100">
          Canonical Harness Export
        </h2>
        <p className="text-xs text-neutral-400 mt-1">
          Generate KIKIAM_FULL_HARNESS.md directly from the configured live canonical repository or bootstrap a repository-local read-only copy.
        </p>
      </div>

      <section className="border border-neutral-800 bg-neutral-950 p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <p className="text-sm font-semibold text-neutral-100">Full Markdown Export</p>
          <p className="text-xs text-neutral-500 mt-1">
            The server reads canonical Markdown blobs at the current Harness HEAD and assembles one downloadable file.
          </p>
        </div>
        <button
          type="button"
          onClick={download}
          disabled={downloading}
          className="inline-flex items-center gap-2 px-4 py-2 bg-neutral-100 text-neutral-950 text-xs font-mono font-medium disabled:opacity-40"
        >
          <Download className="w-3.5 h-3.5" />
          {downloading ? 'Generating…' : 'Download Live Export'}
        </button>
      </section>

      <section className="border border-neutral-800 bg-neutral-950 p-5 space-y-4">
        <div className="flex items-center justify-between border-b border-neutral-800 pb-3">
          <div className="flex items-center gap-2">
            <Terminal className="w-4 h-4 text-sky-400" />
            <h3 className="text-xs font-mono uppercase tracking-wider text-neutral-200 font-semibold">
              Repository Bootstrap
            </h3>
          </div>
          <button
            type="button"
            onClick={copyBootstrap}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-mono text-neutral-300 bg-neutral-900 border border-neutral-800"
          >
            {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
            {copied ? 'Copied' : 'Copy Script'}
          </button>
        </div>
        <pre className="p-4 bg-neutral-900/60 border border-neutral-800 font-mono text-xs text-neutral-300 overflow-x-auto whitespace-pre leading-relaxed">
          {bootstrapScript}
        </pre>
      </section>
    </div>
  );
};
