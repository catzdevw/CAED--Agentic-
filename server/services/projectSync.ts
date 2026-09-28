import { store } from '../db';
import { getRepositorySnapshot, parseGitHubRepository } from '../lib/github';
import type { Project } from '../../src/types';

export interface ProjectSyncResult {
  projectId: string;
  project: string;
  repository: string;
  status: 'SYNCED' | 'SKIPPED' | 'FAILED';
  detail: string;
}

function classifyGitHubFailure(error: unknown): NonNullable<Project['repositoryStatus']> {
  const message = error instanceof Error ? error.message : String(error);
  if (/GitHub API 401/i.test(message)) return 'AUTH_FAILED';
  if (/GitHub API 429/i.test(message) || /rate limit/i.test(message)) return 'RATE_LIMITED';
  if (/GitHub API 404/i.test(message)) return 'UNAVAILABLE';
  return 'ERROR';
}

export async function syncProjectsFromGitHub() {
  const projects = store.get<Project[]>('projects', []);
  const next = projects.map((project) => ({ ...project }));
  const results: ProjectSyncResult[] = [];
  const checkedAt = new Date().toISOString();

  for (const project of next) {
    const parsed = parseGitHubRepository(project.repository);
    if (!parsed) {
      project.repositoryStatus = 'NOT_CONFIGURED';
      project.repositorySnapshot = undefined;
      results.push({
        projectId: project.id,
        project: project.name,
        repository: project.repository,
        status: 'SKIPPED',
        detail: project.repository
          ? 'Repository is not a valid GitHub owner/repository coordinate.'
          : 'No GitHub repository is assigned.',
      });
      continue;
    }

    try {
      const snapshot = await getRepositorySnapshot(parsed.fullName, project.branch);
      project.latestCommit = snapshot.commit.sha;
      project.branch = snapshot.resolvedBranch;
      project.lastModified = snapshot.commit.date || snapshot.updatedAt;
      project.repositoryStatus = 'LIVE';
      project.repositorySnapshot = {
        defaultBranch: snapshot.defaultBranch,
        selectedBranch: snapshot.resolvedBranch,
        headSha: snapshot.commit.sha,
        commitMessage: snapshot.commit.message,
        aheadBy: snapshot.aheadBy,
        behindBy: snapshot.behindBy,
        openPullRequests: snapshot.openPullRequests.map((pull) => ({
          number: pull.number,
          title: pull.title,
          url: pull.url,
          draft: pull.draft,
        })),
        workflow: snapshot.latestWorkflow,
        syncedAt: checkedAt,
        stale: false,
      };

      const branchPr = snapshot.openPullRequests.find(
        (pull) => pull.head === snapshot.resolvedBranch
      );
      project.pullRequest = branchPr
        ? 'PR #' + branchPr.number + ' — ' + branchPr.title
        : undefined;

      results.push({
        projectId: project.id,
        project: project.name,
        repository: parsed.fullName,
        status: 'SYNCED',
        detail:
          snapshot.commit.sha.slice(0, 12) +
          ' on ' +
          snapshot.resolvedBranch +
          (snapshot.aheadBy === null
            ? ''
            : ' · ahead ' + snapshot.aheadBy + ' / behind ' + snapshot.behindBy),
      });
    } catch (error) {
      const failure = classifyGitHubFailure(error);
      const detail = error instanceof Error ? error.message : String(error);

      if (project.repositorySnapshot) {
        project.repositoryStatus = 'STALE';
        project.repositorySnapshot = {
          ...project.repositorySnapshot,
          stale: true,
          error: failure + ': ' + detail,
        };
      } else {
        project.repositoryStatus = failure;
      }

      results.push({
        projectId: project.id,
        project: project.name,
        repository: parsed.fullName,
        status: 'FAILED',
        detail: failure + ': ' + detail,
      });
    }
  }

  store.set('projects', next);
  store.set('last-project-sync', {
    checkedAt,
    results,
  });

  return { projects: next, results, checkedAt };
}
