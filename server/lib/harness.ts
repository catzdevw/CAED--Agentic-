import { config } from '../config';
import { githubJson, parseGitHubRepository } from './github';

interface HarnessCommitResponse {
  sha: string;
  commit?: {
    message?: string;
    tree?: { sha?: string };
  };
}

interface HarnessTreeItem {
  path: string;
  type: string;
  sha: string;
}

interface HarnessTreeResponse {
  tree?: HarnessTreeItem[];
}

interface HarnessBlobResponse {
  content?: string;
}

export interface HarnessHealthResult {
  repository: string;
  branch: string;
  headSha: string;
  headMessage: string;
  artifactCount: number;
  markdownCount: number;
  staleReferences: Array<{ path: string; reference: string; count: number }>;
  status: 'PASS' | 'WARN';
  checkedAt: string;
}

let cache:
  | {
      expiresAt: number;
      health: HarnessHealthResult;
      documents: Array<{ path: string; content: string }>;
    }
  | undefined;

async function loadHarness() {
  if (cache && Date.now() < cache.expiresAt) return cache;

  const parsed = parseGitHubRepository(config.harnessRepository);
  if (!parsed) throw new Error('HARNESS_REPOSITORY is invalid.');

  const base = '/repos/' + parsed.owner + '/' + parsed.repo;
  const commit = await githubJson<HarnessCommitResponse>(
    base + '/commits/' + encodeURIComponent(config.harnessBranch)
  );
  const treeSha = commit.commit?.tree?.sha;
  if (!treeSha) throw new Error('Unable to resolve canonical Harness tree.');

  const tree = await githubJson<HarnessTreeResponse>(base + '/git/trees/' + treeSha + '?recursive=1');
  const blobs = (tree.tree || []).filter((item) => item.type === 'blob');
  const markdown = blobs.filter((item) => /\.md$/i.test(item.path));

  const documents: Array<{ path: string; content: string }> = [];
  const chunkSize = 8;

  for (let index = 0; index < markdown.length; index += chunkSize) {
    const chunk = markdown.slice(index, index + chunkSize);
    const loaded = await Promise.all(
      chunk.map(async (item) => {
        const blob = await githubJson<HarnessBlobResponse>(base + '/git/blobs/' + item.sha);
        const content = Buffer.from(
          String(blob.content || '').replace(/\n/g, ''),
          'base64'
        ).toString('utf8');
        return { path: item.path, content };
      })
    );
    documents.push(...loaded);
  }

  const staleReferences: Array<{ path: string; reference: string; count: number }> = [];
  for (const doc of documents) {
    for (const reference of config.harnessStaleReferences) {
      const count = doc.content.split(reference).length - 1;
      if (count > 0) staleReferences.push({ path: doc.path, reference, count });
    }
  }

  const health: HarnessHealthResult = {
    repository: parsed.fullName,
    branch: config.harnessBranch,
    headSha: commit.sha,
    headMessage: commit.commit?.message || '',
    artifactCount: blobs.length,
    markdownCount: markdown.length,
    staleReferences,
    status: staleReferences.length === 0 ? 'PASS' : 'WARN',
    checkedAt: new Date().toISOString(),
  };

  cache = {
    expiresAt: Date.now() + 60_000,
    health,
    documents,
  };
  return cache;
}

export async function getHarnessHealth() {
  return (await loadHarness()).health;
}

export async function exportHarnessMarkdown() {
  const value = await loadHarness();
  const header = [
    '# KIKIAM FULL HARNESS EXPORT',
    '',
    'Repository: ' + value.health.repository,
    'Branch: ' + value.health.branch,
    'Head: ' + value.health.headSha,
    'Generated: ' + new Date().toISOString(),
    '',
  ].join('\n');

  const body = value.documents
    .sort((a, b) => a.path.localeCompare(b.path))
    .map(
      (doc) =>
        '\n\n---\n\n## FILE: ' +
        doc.path +
        '\n\n' +
        doc.content.trim() +
        '\n'
    )
    .join('');

  return header + body;
}

export function clearHarnessCache() {
  cache = undefined;
}
