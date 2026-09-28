import { config } from '../config';
import { store } from '../db';
import { generateGemini } from './gemini';
import { getRepositorySnapshot } from './github';
import { getHarnessHealth } from './harness';

export type IntegrationProbe = {
  id: string;
  name: string;
  category: string;
  status: 'CONNECTED' | 'NOT_CONNECTED' | 'CONFIGURATION_REQUIRED' | 'UNAVAILABLE';
  description: string;
  details: string;
  targetEndpoint?: string;
  lastChecked?: string;
};

type ProbeMap = Record<string, IntegrationProbe>;

const now = () => new Date().toISOString();

async function responseProbe(url: string, init?: RequestInit) {
  const response = await fetch(url, {
    ...init,
    signal: AbortSignal.timeout(10000),
  });
  if (!response.ok) throw new Error('HTTP ' + response.status);
  return response;
}

export function getIntegrationRegistry(): IntegrationProbe[] {
  const previous = store.get<ProbeMap>('integration-probes', {});
  const databaseOk = store.ping();

  const base: IntegrationProbe[] = [
    {
      id: 'int-runtime',
      name: 'Dashboard Runtime',
      category: 'Platform',
      status: 'CONNECTED',
      description: 'The Node/Express platform API serving this dashboard.',
      details: 'Process is running and responding through the same-origin API.',
      targetEndpoint: config.appUrl,
      lastChecked: now(),
    },
    {
      id: 'int-database',
      name: 'SQLite Persistence',
      category: 'Database',
      status: databaseOk ? 'CONNECTED' : 'NOT_CONNECTED',
      description: 'Persistent project, settings, activity, and integration-state storage.',
      details: databaseOk
        ? 'Database query succeeded.'
        : 'Database health query failed.',
      targetEndpoint: config.databasePath,
      lastChecked: now(),
    },
    {
      id: 'int-github',
      name: 'GitHub API',
      category: 'Version Control',
      status: config.githubToken ? 'CONFIGURATION_REQUIRED' : 'CONFIGURATION_REQUIRED',
      description: 'Repository metadata, commits, pull requests, workflow status, and project synchronization.',
      details: config.githubToken
        ? 'Token is configured; run Probe to verify access.'
        : 'GITHUB_TOKEN is not configured.',
      targetEndpoint: 'https://api.github.com',
    },
    {
      id: 'int-harness',
      name: 'Canonical KIKIAM Harness',
      category: 'Governance',
      status: config.githubToken ? 'CONFIGURATION_REQUIRED' : 'CONFIGURATION_REQUIRED',
      description: 'Live canonical Harness tree, head fingerprint, export, and stale-reference audit.',
      details: config.githubToken
        ? 'GitHub credentials are available; run Probe to verify canonical access.'
        : 'A GitHub token with access to the Harness repository is required.',
      targetEndpoint: config.harnessRepository + '@' + config.harnessBranch,
    },
    {
      id: 'int-gemini',
      name: 'Google Gemini API',
      category: 'Model Provider',
      status: config.geminiApiKey ? 'CONFIGURATION_REQUIRED' : 'CONFIGURATION_REQUIRED',
      description: 'Server-side model execution for the Agentic Lab.',
      details: config.geminiApiKey
        ? 'API key is configured; run Probe to execute a minimal live request.'
        : 'GEMINI_API_KEY is not configured.',
      targetEndpoint: config.geminiModel,
    },
    {
      id: 'int-notion',
      name: 'Notion API',
      category: 'Knowledge',
      status: config.notionToken ? 'CONFIGURATION_REQUIRED' : 'CONFIGURATION_REQUIRED',
      description: 'Optional knowledge and engineering-memory connectivity.',
      details: config.notionToken
        ? 'Token is configured; run Probe to verify workspace access.'
        : 'NOTION_TOKEN is not configured.',
      targetEndpoint: 'https://api.notion.com/v1',
    },
    {
      id: 'int-vercel',
      name: 'Vercel API',
      category: 'Deployment',
      status:
        config.vercelToken && config.vercelProjectId
          ? 'CONFIGURATION_REQUIRED'
          : 'CONFIGURATION_REQUIRED',
      description: 'Optional deployment-project connectivity for preview and production metadata.',
      details:
        config.vercelToken && config.vercelProjectId
          ? 'Credentials are configured; run Probe to verify project access.'
          : 'VERCEL_TOKEN and VERCEL_PROJECT_ID are required.',
      targetEndpoint: config.vercelProjectId || 'https://api.vercel.com',
    },
    {
      id: 'int-n8n',
      name: 'n8n Automation',
      category: 'Automation',
      status: config.n8nBaseUrl ? 'CONFIGURATION_REQUIRED' : 'CONFIGURATION_REQUIRED',
      description: 'Optional automation-node health connectivity.',
      details: config.n8nBaseUrl
        ? 'Base URL is configured; run Probe to verify /healthz.'
        : 'N8N_BASE_URL is not configured.',
      targetEndpoint: config.n8nBaseUrl || undefined,
    },
  ];

  return base.map((item) => previous[item.id] || item);
}

function saveProbe(probe: IntegrationProbe) {
  const previous = store.get<ProbeMap>('integration-probes', {});
  previous[probe.id] = probe;
  store.set('integration-probes', previous);
  return probe;
}

export async function testIntegration(id: string): Promise<IntegrationProbe> {
  try {
    if (id === 'int-runtime') {
      return saveProbe({
        id,
        name: 'Dashboard Runtime',
        category: 'Platform',
        status: 'CONNECTED',
        description: 'The Node/Express platform API serving this dashboard.',
        details: 'Runtime probe succeeded. Uptime: ' + Math.round(process.uptime()) + ' seconds.',
        targetEndpoint: config.appUrl,
        lastChecked: now(),
      });
    }

    if (id === 'int-database') {
      const ok = store.ping();
      return saveProbe({
        id,
        name: 'SQLite Persistence',
        category: 'Database',
        status: ok ? 'CONNECTED' : 'NOT_CONNECTED',
        description: 'Persistent dashboard state storage.',
        details: ok ? 'Database query succeeded.' : 'Database query failed.',
        targetEndpoint: config.databasePath,
        lastChecked: now(),
      });
    }

    if (id === 'int-github') {
      if (!config.githubToken) throw new Error('GITHUB_TOKEN is not configured.');
      const snapshot = await getRepositorySnapshot(config.dashboardRepository);
      return saveProbe({
        id,
        name: 'GitHub API',
        category: 'Version Control',
        status: 'CONNECTED',
        description: 'Repository metadata, commits, pull requests, workflow status, and project synchronization.',
        details:
          'Verified ' +
          snapshot.repository +
          ' at ' +
          snapshot.commit.sha.slice(0, 12) +
          '.',
        targetEndpoint: 'https://api.github.com',
        lastChecked: now(),
      });
    }

    if (id === 'int-harness') {
      if (!config.githubToken) throw new Error('GITHUB_TOKEN is not configured.');
      const health = await getHarnessHealth();
      return saveProbe({
        id,
        name: 'Canonical KIKIAM Harness',
        category: 'Governance',
        status: 'CONNECTED',
        description: 'Live canonical Harness tree, head fingerprint, export, and stale-reference audit.',
        details:
          'Verified ' +
          health.headSha.slice(0, 12) +
          '; ' +
          health.markdownCount +
          ' Markdown artifacts; ' +
          health.staleReferences.length +
          ' stale-reference findings.',
        targetEndpoint: health.repository + '@' + health.branch,
        lastChecked: now(),
      });
    }

    if (id === 'int-gemini') {
      if (!config.geminiApiKey) throw new Error('GEMINI_API_KEY is not configured.');
      const result = await generateGemini('Reply with exactly the word OK.');
      return saveProbe({
        id,
        name: 'Google Gemini API',
        category: 'Model Provider',
        status: 'CONNECTED',
        description: 'Server-side model execution for the Agentic Lab.',
        details: 'Live model request succeeded using ' + result.model + '.',
        targetEndpoint: result.model,
        lastChecked: now(),
      });
    }

    if (id === 'int-notion') {
      if (!config.notionToken) throw new Error('NOTION_TOKEN is not configured.');
      await responseProbe('https://api.notion.com/v1/users/me', {
        headers: {
          Authorization: 'Bearer ' + config.notionToken,
          'Notion-Version': '2022-06-28',
        },
      });
      return saveProbe({
        id,
        name: 'Notion API',
        category: 'Knowledge',
        status: 'CONNECTED',
        description: 'Optional knowledge and engineering-memory connectivity.',
        details: 'Authenticated Notion API probe succeeded.',
        targetEndpoint: 'https://api.notion.com/v1',
        lastChecked: now(),
      });
    }

    if (id === 'int-vercel') {
      if (!config.vercelToken || !config.vercelProjectId) {
        throw new Error('VERCEL_TOKEN and VERCEL_PROJECT_ID are required.');
      }
      await responseProbe(
        'https://api.vercel.com/v9/projects/' + encodeURIComponent(config.vercelProjectId),
        { headers: { Authorization: 'Bearer ' + config.vercelToken } }
      );
      return saveProbe({
        id,
        name: 'Vercel API',
        category: 'Deployment',
        status: 'CONNECTED',
        description: 'Optional deployment-project connectivity for preview and production metadata.',
        details: 'Authenticated Vercel project probe succeeded.',
        targetEndpoint: config.vercelProjectId,
        lastChecked: now(),
      });
    }

    if (id === 'int-n8n') {
      if (!config.n8nBaseUrl) throw new Error('N8N_BASE_URL is not configured.');
      const base = config.n8nBaseUrl.replace(/\/$/, '');
      await responseProbe(base + '/healthz');
      return saveProbe({
        id,
        name: 'n8n Automation',
        category: 'Automation',
        status: 'CONNECTED',
        description: 'Optional automation-node health connectivity.',
        details: 'n8n /healthz probe succeeded.',
        targetEndpoint: base,
        lastChecked: now(),
      });
    }

    throw new Error('Unknown integration id: ' + id);
  } catch (error) {
    const registry = getIntegrationRegistry();
    const base = registry.find((item) => item.id === id);
    return saveProbe({
      id,
      name: base?.name || id,
      category: base?.category || 'Integration',
      status: 'NOT_CONNECTED',
      description: base?.description || 'Integration probe failed.',
      details: error instanceof Error ? error.message : String(error),
      targetEndpoint: base?.targetEndpoint,
      lastChecked: now(),
    });
  }
}
