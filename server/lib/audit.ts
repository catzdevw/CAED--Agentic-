export interface HarnessAuditResult {
  status: 'PASS' | 'VIOLATION';
  violations: string[];
  auditedFiles: string[];
  allowedCount: number;
}

export function extractDiffFiles(diff: string) {
  const files: string[] = [];
  const expression = /^diff --git a\/(.+?) b\/(.+?)$/gm;
  let match: RegExpExecArray | null;

  while ((match = expression.exec(diff)) !== null) {
    if (match[1] && !files.includes(match[1])) files.push(match[1]);
  }

  return files;
}

export function auditDiff(manifest: string[], diff: string): HarnessAuditResult {
  const normalizedManifest = manifest.map((item) => item.trim()).filter(Boolean);
  const auditedFiles = extractDiffFiles(diff);
  const violations: string[] = [];

  for (const file of auditedFiles) {
    if (!normalizedManifest.includes(file)) {
      violations.push(
        'Scope violation: "' + file + '" is modified but is not declared in the authorized manifest.'
      );
    }
  }

  const uiAntiPatterns = [
    { token: 'rounded-full bg-', message: 'UI Harness warning: candidate candy-badge styling detected.' },
    { token: 'badge-pill', message: 'UI Harness warning: badge-pill anti-pattern detected.' },
  ];

  for (const rule of uiAntiPatterns) {
    if (diff.includes(rule.token)) violations.push(rule.message);
  }

  return {
    status: violations.length === 0 ? 'PASS' : 'VIOLATION',
    violations,
    auditedFiles,
    allowedCount: auditedFiles.length,
  };
}
