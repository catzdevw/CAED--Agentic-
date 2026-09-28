import test from 'node:test';
import assert from 'node:assert/strict';
import { auditDiff, extractDiffFiles } from './lib/audit';
import { parseGitHubRepository } from './lib/github';
import { assertSafeVerificationUrl } from './lib/security';

test('extractDiffFiles returns unique modified paths', () => {
  const diff =
    'diff --git a/src/a.ts b/src/a.ts\n--- a/src/a.ts\n+++ b/src/a.ts\n' +
    'diff --git a/src/b.ts b/src/b.ts\n--- a/src/b.ts\n+++ b/src/b.ts\n';
  assert.deepEqual(extractDiffFiles(diff), ['src/a.ts', 'src/b.ts']);
});

test('auditDiff blocks files outside the authorized manifest', () => {
  const diff = 'diff --git a/src/outside.ts b/src/outside.ts\n';
  const result = auditDiff(['src/inside.ts'], diff);
  assert.equal(result.status, 'VIOLATION');
  assert.equal(result.violations.length, 1);
});

test('auditDiff passes an in-boundary diff', () => {
  const diff = 'diff --git a/src/inside.ts b/src/inside.ts\n';
  const result = auditDiff(['src/inside.ts'], diff);
  assert.equal(result.status, 'PASS');
  assert.deepEqual(result.violations, []);
});

test('parseGitHubRepository accepts common repository coordinates', () => {
  assert.equal(
    parseGitHubRepository('https://github.com/kyumw3b/example.git')?.fullName,
    'kyumw3b/example'
  );
  assert.equal(
    parseGitHubRepository('github.com/kyumw3b/example')?.fullName,
    'kyumw3b/example'
  );
  assert.equal(parseGitHubRepository('invalid'), null);
});


test('SSRF verification rejects non-allow-listed metadata hosts', () => {
  assert.throws(
    () => assertSafeVerificationUrl('http://169.254.169.254/latest/meta-data/'),
    /not allow-listed/i
  );
});

test('SSRF verification rejects embedded credentials and non-http protocols', () => {
  assert.throws(
    () => assertSafeVerificationUrl('http://user:pass@localhost:3000/'),
    /embedded credentials/i
  );
  assert.throws(
    () => assertSafeVerificationUrl('file:///etc/passwd'),
    /Only HTTP and HTTPS/i
  );
});

test('SSRF verification permits an explicitly safe local development host', () => {
  const url = assertSafeVerificationUrl('http://127.0.0.1:3000/api/health');
  assert.equal(url.hostname, '127.0.0.1');
});
