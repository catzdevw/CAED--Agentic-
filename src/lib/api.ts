import type {
  ActivityEvent,
  AiExperimentRun,
  EngineeringSettings,
  IntegrationStatus,
  MemoryRecord,
  Project,
  ProjectSyncResult,
  PromptTemplate,
} from '../types';

export interface PlatformStatus {
  runtime: {
    environment: string;
    authEnabled: boolean;
    databaseUpdatedAt: string | null;
    lastProjectSync: unknown;
  };
  integrations: IntegrationStatus[];
}

export interface HarnessHealthResponse {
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

export interface HarnessAuditResponse {
  status: 'PASS' | 'VIOLATION';
  violations: string[];
  auditedFiles: string[];
  allowedCount: number;
}

export class ApiError extends Error {
  status: number;
  constructor(status: number, message: string) {
    super(message);
    this.status = status;
  }
}

const SESSION_TOKEN_KEY = 'kikiam.dashboard.operatorToken';

export function getSessionToken() {
  if (typeof window === 'undefined') return '';
  return window.sessionStorage.getItem(SESSION_TOKEN_KEY) || '';
}

export function setSessionToken(token: string) {
  if (typeof window === 'undefined') return;
  if (token.trim()) window.sessionStorage.setItem(SESSION_TOKEN_KEY, token.trim());
  else window.sessionStorage.removeItem(SESSION_TOKEN_KEY);
}

export async function apiFetch<T>(path: string, init: RequestInit = {}): Promise<T> {
  const headers = new Headers(init.headers || {});
  if (init.body && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json');
  }

  const token = getSessionToken();
  if (token) headers.set('Authorization', 'Bearer ' + token);

  const response = await fetch(path, { ...init, headers });
  if (!response.ok) {
    let message = 'Request failed with HTTP ' + response.status + '.';
    try {
      const body = await response.json();
      if (body?.error) message = body.error;
    } catch {
      // Keep the HTTP fallback message.
    }
    throw new ApiError(response.status, message);
  }

  const contentType = response.headers.get('content-type') || '';
  if (contentType.includes('application/json')) return (await response.json()) as T;
  return (await response.text()) as T;
}

export const loadProjects = () => apiFetch<Project[]>('/api/projects');
export const createProject = (project: Partial<Project> & Pick<Project, 'name'>) =>
  apiFetch<Project>('/api/projects', {
    method: 'POST',
    body: JSON.stringify(project),
  });
export const updateProject = (project: Project) =>
  apiFetch<Project>('/api/projects/' + encodeURIComponent(project.id), {
    method: 'PUT',
    body: JSON.stringify(project),
  });
export const archiveProject = (id: string) =>
  apiFetch<Project>('/api/projects/' + encodeURIComponent(id), {
    method: 'DELETE',
  });

export const loadMemory = () => apiFetch<MemoryRecord[]>('/api/memory');
export const createMemory = (
  record: Omit<MemoryRecord, 'id' | 'createdAt' | 'updatedAt'>
) =>
  apiFetch<MemoryRecord>('/api/memory', {
    method: 'POST',
    body: JSON.stringify(record),
  });
export const updateMemory = (record: MemoryRecord) =>
  apiFetch<MemoryRecord>('/api/memory/' + encodeURIComponent(record.id), {
    method: 'PUT',
    body: JSON.stringify(record),
  });
export const deleteMemory = (id: string) =>
  apiFetch<void>('/api/memory/' + encodeURIComponent(id), { method: 'DELETE' });

export const loadPrompts = () => apiFetch<PromptTemplate[]>('/api/prompts');
export const createPrompt = (
  prompt: Omit<PromptTemplate, 'id' | 'lastUpdated' | 'source' | 'createdAt' | 'updatedAt'>
) =>
  apiFetch<PromptTemplate>('/api/prompts', {
    method: 'POST',
    body: JSON.stringify(prompt),
  });
export const updatePrompt = (prompt: PromptTemplate) =>
  apiFetch<PromptTemplate>('/api/prompts/' + encodeURIComponent(prompt.id), {
    method: 'PUT',
    body: JSON.stringify(prompt),
  });
export const deletePrompt = (id: string) =>
  apiFetch<void>('/api/prompts/' + encodeURIComponent(id), { method: 'DELETE' });

export const loadActivity = () => apiFetch<ActivityEvent[]>('/api/activity');
export const loadSettings = () => apiFetch<EngineeringSettings>('/api/settings');
export const loadPlatformStatus = () => apiFetch<PlatformStatus>('/api/status');
export const loadHarnessHealth = () =>
  apiFetch<HarnessHealthResponse>('/api/harness/health');

export const saveSettings = (settings: EngineeringSettings) =>
  apiFetch<EngineeringSettings>('/api/settings', {
    method: 'PUT',
    body: JSON.stringify(settings),
  });

export const testIntegration = (id: string) =>
  apiFetch<IntegrationStatus>('/api/integrations/test', {
    method: 'POST',
    body: JSON.stringify({ id }),
  });

export const syncProjects = () =>
  apiFetch<{ projects: Project[]; results: ProjectSyncResult[]; checkedAt: string }>(
    '/api/github/sync-projects',
    { method: 'POST', body: '{}' }
  );

export const verifyRuntime = () =>
  apiFetch<{
    status: 'PASS' | 'FAILED';
    checks: Array<{ name: string; status: string; evidence: string }>;
    checkedAt: string;
  }>('/api/verification/self', { method: 'POST', body: '{}' });

export const runHarnessAudit = (manifest: string[], diff: string) =>
  apiFetch<HarnessAuditResponse>('/api/harness/audit', {
    method: 'POST',
    body: JSON.stringify({ manifest, diff }),
  });

export const loadAiExperimentRuns = () =>
  apiFetch<AiExperimentRun[]>('/api/lab/runs');

export const generateAi = (prompt: string, systemInstruction?: string) =>
  apiFetch<AiExperimentRun>('/api/ai/generate', {
    method: 'POST',
    body: JSON.stringify({ prompt, systemInstruction }),
  });

export async function downloadHarnessExport() {
  const headers = new Headers();
  const token = getSessionToken();
  if (token) headers.set('Authorization', 'Bearer ' + token);

  const response = await fetch('/api/harness/export', { headers });
  if (!response.ok) throw new ApiError(response.status, 'Harness export failed.');

  const blob = await response.blob();
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = 'KIKIAM_FULL_HARNESS.md';
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
  URL.revokeObjectURL(url);
}
