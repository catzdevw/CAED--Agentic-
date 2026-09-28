import { config } from '../config';

interface GitHubRepositoryResponse {
  private?: boolean;
  default_branch: string;
  updated_at: string;
}

interface GitHubCommitResponse {
  sha: string;
  commit?: {
    message?: string;
    committer?: { date?: string };
    author?: { date?: string };
    tree?: { sha?: string };
  };
}

interface GitHubPullRequestResponse {
  number: number;
  title: string;
  html_url: string;
  head?: { ref?: string };
  base?: { ref?: string };
  draft?: boolean;
}

interface GitHubWorkflowRunResponse {
  id: number;
  name?: string;
  display_title?: string;
  status: string;
  conclusion?: string | null;
  html_url: string;
  created_at: string;
}

interface GitHubWorkflowRunsResponse {
  workflow_runs?: GitHubWorkflowRunResponse[];
}

interface GitHubCompareResponse {
  ahead_by: number | null;
  behind_by: number | null;
}

export interface RepositorySnapshot {
  repository: string;
  private: boolean;
  defaultBranch: string;
  resolvedBranch: string;
  commit: {
    sha: string;
    message: string;
    date: string | null;
  };
  openPullRequests: Array<{
    number: number;
    title: string;
    url: string;
    head: string;
    base: string;
    draft: boolean;
  }>;
  aheadBy: number | null;
  behindBy: number | null;
  latestWorkflow: null | {
    id: number;
    name: string;
    status: string;
    conclusion: string | null;
    url: string;
    createdAt: string;
  };
  updatedAt: string;
}

export function parseGitHubRepository(value: string) {
  const cleaned = value
    .trim()
    .replace(/^https?:\/\/github\.com\//i, '')
    .replace(/^github\.com\//i, '')
    .replace(/\.git$/i, '')
    .replace(/^\/+|\/+$/g, '');

  const parts = cleaned.split('/');
  if (parts.length !== 2 || !parts[0] || !parts[1]) return null;
  return { owner: parts[0], repo: parts[1], fullName: parts[0] + '/' + parts[1] };
}

function headers() {
  const value: Record<string, string> = {
    Accept: 'application/vnd.github+json',
    'X-GitHub-Api-Version': '2022-11-28',
    'User-Agent': 'kikiam-agentic-dashboard',
  };
  if (config.githubToken) value.Authorization = 'Bearer ' + config.githubToken;
  return value;
}

export async function githubJson<T>(path: string): Promise<T> {
  const url = config.githubApiBase.replace(/\/$/, '') + path;
  const response = await fetch(url, {
    headers: headers(),
    signal: AbortSignal.timeout(15000),
  });

  if (!response.ok) {
    const body = await response.text();
    throw new Error(
      'GitHub API ' + response.status + ' for ' + path + ': ' + body.slice(0, 300)
    );
  }

  return (await response.json()) as T;
}

export async function getRepositorySnapshot(repository: string, requestedBranch?: string) {
  const parsed = parseGitHubRepository(repository);
  if (!parsed) throw new Error('Invalid GitHub repository: ' + repository);

  const repo = await githubJson<GitHubRepositoryResponse>('/repos/' + parsed.owner + '/' + parsed.repo);
  let branch = requestedBranch || repo.default_branch;

  let commit: GitHubCommitResponse;
  try {
    commit = await githubJson<GitHubCommitResponse>(
      '/repos/' + parsed.owner + '/' + parsed.repo + '/commits/' + encodeURIComponent(branch)
    );
  } catch (error) {
    if (branch === repo.default_branch) throw error;
    branch = repo.default_branch;
    commit = await githubJson<GitHubCommitResponse>(
      '/repos/' + parsed.owner + '/' + parsed.repo + '/commits/' + encodeURIComponent(branch)
    );
  }

  const [pulls, workflows, compare] = await Promise.all([
    githubJson<GitHubPullRequestResponse[]>(
      '/repos/' + parsed.owner + '/' + parsed.repo + '/pulls?state=open&per_page=30'
    ),
    githubJson<GitHubWorkflowRunsResponse>(
      '/repos/' + parsed.owner + '/' + parsed.repo + '/actions/runs?branch=' +
        encodeURIComponent(branch) +
        '&per_page=5'
    ).catch(() => ({ workflow_runs: [] })),
    branch === repo.default_branch
      ? Promise.resolve({ ahead_by: 0, behind_by: 0 })
      : githubJson<GitHubCompareResponse>(
          '/repos/' +
            parsed.owner +
            '/' +
            parsed.repo +
            '/compare/' +
            encodeURIComponent(repo.default_branch) +
            '...' +
            encodeURIComponent(branch)
        ).catch(() => ({ ahead_by: null, behind_by: null })),
  ]);

  const latestWorkflow = workflows.workflow_runs?.[0];

  const snapshot: RepositorySnapshot = {
    repository: parsed.fullName,
    private: Boolean(repo.private),
    defaultBranch: repo.default_branch,
    resolvedBranch: branch,
    commit: {
      sha: commit.sha,
      message: commit.commit?.message || '',
      date: commit.commit?.committer?.date || commit.commit?.author?.date || null,
    },
    aheadBy: typeof compare.ahead_by === 'number' ? compare.ahead_by : null,
    behindBy: typeof compare.behind_by === 'number' ? compare.behind_by : null,
    openPullRequests: pulls.map((pull) => ({
      number: pull.number,
      title: pull.title,
      url: pull.html_url,
      head: pull.head?.ref || '',
      base: pull.base?.ref || '',
      draft: Boolean(pull.draft),
    })),
    latestWorkflow: latestWorkflow
      ? {
          id: latestWorkflow.id,
          name: latestWorkflow.name || latestWorkflow.display_title || 'Workflow',
          status: latestWorkflow.status,
          conclusion: latestWorkflow.conclusion ?? null,
          url: latestWorkflow.html_url,
          createdAt: latestWorkflow.created_at,
        }
      : null,
    updatedAt: repo.updated_at,
  };

  return snapshot;
}
