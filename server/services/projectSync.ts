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

export async function syncProjectsFromGitHub() {
  const projects = store.get<Project[]>('projects', []);
  const next = projects.map((project) => ({ ...project }));
  const results: ProjectSyncResult[] = [];

  for (const project of next) {
    const parsed = parseGitHubRepository(project.repository);
    if (!parsed) {
      results.push({
        projectId: project.id,
        project: project.name,
        repository: project.repository,
        status: 'SKIPPED',
        detail: 'Repository is not a valid GitHub owner/repository coordinate.',
      });
      continue;
    }

    try {
      const snapshot = await getRepositorySnapshot(parsed.fullName, project.branch);
      project.latestCommit = snapshot.commit.sha;
      project.branch = snapshot.resolvedBranch;
      project.lastModified = snapshot.commit.date || snapshot.updatedAt;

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
        detail: snapshot.commit.sha.slice(0, 12) + ' on ' + snapshot.resolvedBranch,
      });
    } catch (error) {
      results.push({
        projectId: project.id,
        project: project.name,
        repository: parsed.fullName,
        status: 'FAILED',
        detail: error instanceof Error ? error.message : String(error),
      });
    }
  }

  store.set('projects', next);
  store.set('last-project-sync', {
    checkedAt: new Date().toISOString(),
    results,
  });

  return { projects: next, results, checkedAt: new Date().toISOString() };
}
