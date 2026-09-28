import crypto from 'node:crypto';
import express, { type NextFunction, type Request, type Response } from 'express';
import { z } from 'zod';
import { config, isProduction } from './config';
import { store } from './db';
import { auditDiff } from './lib/audit';
import { generateGemini } from './lib/gemini';
import { getRepositorySnapshot } from './lib/github';
import { exportHarnessMarkdown, getHarnessHealth } from './lib/harness';
import { getIntegrationRegistry, testIntegration } from './lib/integrations';
import { verifyHttpTarget } from './lib/security';
import { syncProjectsFromGitHub } from './services/projectSync';
import type { ActivityEvent, AiExperimentRun, MemoryRecord, Project, PromptTemplate } from '../src/types';

const asyncRoute =
  (
    handler: (request: Request, response: Response, next: NextFunction) => Promise<void>
  ) =>
  (request: Request, response: Response, next: NextFunction) => {
    handler(request, response, next).catch(next);
  };

function requireOperator(request: Request, response: Response, next: NextFunction) {
  if (!config.authToken) return next();

  const authorization = request.header('authorization') || '';
  const bearer = authorization.startsWith('Bearer ') ? authorization.slice(7) : '';
  const supplied = bearer || request.header('x-dashboard-token') || '';

  const expectedBuffer = Buffer.from(config.authToken);
  const suppliedBuffer = Buffer.from(supplied);
  const matches =
    expectedBuffer.length === suppliedBuffer.length &&
    crypto.timingSafeEqual(expectedBuffer, suppliedBuffer);

  if (!matches) {
    response.status(401).json({
      error: 'Operator authentication required.',
      requestId: response.locals.requestId,
    });
    return;
  }
  next();
}

function securityHeaders(_request: Request, response: Response, next: NextFunction) {
  response.setHeader('X-Content-Type-Options', 'nosniff');
  response.setHeader('X-Frame-Options', 'DENY');
  response.setHeader('Referrer-Policy', 'no-referrer');
  response.setHeader('Permissions-Policy', 'camera=(), microphone=(), geolocation=()');
  if (isProduction) {
    response.setHeader(
      'Content-Security-Policy',
      "default-src 'self'; img-src 'self' data: https:; style-src 'self' 'unsafe-inline'; " +
        "script-src 'self'; connect-src 'self'; font-src 'self' data:; frame-ancestors 'none'"
    );
  }
  next();
}

const aiLimiter = new Map<string, { count: number; resetAt: number }>();
function limitAi(request: Request, response: Response, next: NextFunction) {
  const key = request.ip || 'unknown';
  const current = aiLimiter.get(key);
  const time = Date.now();

  if (!current || current.resetAt <= time) {
    aiLimiter.set(key, { count: 1, resetAt: time + 60_000 });
    return next();
  }

  if (current.count >= 20) {
    response.status(429).json({
      error: 'AI request limit exceeded. Retry after the current one-minute window.',
      requestId: response.locals.requestId,
    });
    return;
  }

  current.count += 1;
  next();
}

const settingsSchema = z.record(z.string(), z.unknown());
const activitySchema = z.object({
  id: z.string().min(1),
  timestamp: z.string().min(1),
  type: z.string().min(1),
  project: z.string(),
  description: z.string().min(1),
  evidence: z.string(),
  actor: z.string().min(1),
  isSampleData: z.boolean(),
});
const auditSchema = z.object({
  manifest: z.array(z.string()).max(500),
  diff: z.string().max(2_000_000),
});
const aiSchema = z.object({
  prompt: z.string().min(1).max(100_000),
  systemInstruction: z.string().max(30_000).optional(),
});
const integrationSchema = z.object({ id: z.string().min(1) });
const verifySchema = z.object({ url: z.string().url() });

const memorySchema = z.object({
  type: z.enum(['DECISION', 'LESSON', 'DISCOVERY', 'FAILURE', 'INCIDENT']),
  title: z.string().min(1).max(240),
  problem: z.string().min(1).max(10_000),
  rootCause: z.string().max(10_000).optional(),
  resolution: z.string().min(1).max(10_000),
  preventativeInvariant: z.string().max(10_000).optional(),
  affectedProject: z.string().min(1).max(240),
  evidence: z.string().max(10_000).default(''),
  promotedToHarness: z.boolean().default(false),
  harnessVersion: z.string().max(120).optional(),
  date: z.string().min(1).max(40),
  relatedEntities: z.array(z.string().max(240)).max(100).default([]),
});

const promptSchema = z.object({
  title: z.string().min(1).max(240),
  category: z.enum([
    'System Prompts',
    'Harness Loaders',
    'Architecture',
    'Implementation',
    'Debugging',
    'Review',
    'Testing',
    'UI',
    'Research',
  ]),
  purpose: z.string().min(1).max(2_000),
  compatibleAgent: z.string().min(1).max(240),
  prompt: z.string().min(1).max(100_000),
  variables: z.array(z.string().max(240)).max(100).default([]),
  relatedWorkflow: z.string().max(500).default(''),
  relatedProject: z.string().max(240).optional(),
  performanceNotes: z.string().max(5_000).default(''),
  tags: z.array(z.string().max(80)).max(50).default([]),
  version: z.string().min(1).max(80).default('1.0.0'),
  notes: z.string().max(5_000).optional(),
});

const projectCreateSchema = z.object({
  id: z.string().min(1).max(160).optional(),
  name: z.string().min(1).max(240),
  slug: z.string().min(1).max(160).optional(),
  description: z.string().max(10_000).default(''),
  status: z.enum(['Active', 'Planning', 'Paused', 'Completed', 'Archived']).default('Planning'),
  repository: z.string().max(500).default(''),
  branch: z.string().max(240).default('main'),
  latestCommit: z.string().max(120).default('UNAVAILABLE'),
  pullRequest: z.string().max(240).optional(),
  harnessVersion: z.string().max(120).default('unassigned'),
  activePhaseId: z.string().max(160).default(''),
  activeSliceId: z.string().max(160).default(''),
  stack: z.array(z.string().max(120)).max(50).default([]),
  blockers: z.array(z.string().max(1_000)).max(100).default([]),
  architectureSummary: z.string().max(20_000).default(''),
  verificationState: z.enum(['UNKNOWN', 'PASS', 'WARN', 'FAIL']).optional(),
  externalLinks: z
    .array(z.object({ label: z.string().min(1).max(120), url: z.string().url() }))
    .max(50)
    .optional(),
});

function recordActivity(event: Omit<ActivityEvent, 'id' | 'timestamp' | 'isSampleData'>) {
  const activity = store.get<ActivityEvent[]>('activity', []);
  const created: ActivityEvent = {
    id: 'act-' + crypto.randomUUID(),
    timestamp: new Date().toISOString(),
    isSampleData: false,
    ...event,
  };
  activity.unshift(created);
  store.set('activity', activity.slice(0, 1000));
  return created;
}

function slugify(value: string) {
  return value
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 120);
}

export function createApp() {
  const app = express();

  app.disable('x-powered-by');
  app.use(express.json({ limit: '2mb' }));
  app.use((request, response, next) => {
    response.locals.requestId = request.header('x-request-id') || crypto.randomUUID();
    response.setHeader('X-Request-Id', response.locals.requestId);
    next();
  });
  app.use(securityHeaders);

  app.get('/api/health', (_request, response) => {
    response.json({
      status: store.ping() ? 'ok' : 'degraded',
      uptimeSeconds: Math.round(process.uptime()),
      timestamp: new Date().toISOString(),
    });
  });

  app.get('/api/status', (_request, response) => {
    response.json({
      runtime: {
        environment: config.nodeEnv,
        authEnabled: Boolean(config.authToken),
        databaseUpdatedAt: store.getUpdatedAt('projects'),
        lastProjectSync: store.get('last-project-sync', null),
      },
      integrations: getIntegrationRegistry(),
    });
  });

  app.get('/api/projects', (_request, response) => {
    response.json(store.get<Project[]>('projects', []));
  });

  app.post('/api/projects', requireOperator, (request, response) => {
    const body = projectCreateSchema.parse(request.body);
    const projects = store.get<Project[]>('projects', []);
    const slug = body.slug || slugify(body.name) || crypto.randomUUID().slice(0, 8);
    const id = body.id || 'proj-' + slug;

    if (projects.some((project) => project.id === id || project.slug === slug)) {
      response.status(409).json({ error: 'A project with that id or slug already exists.' });
      return;
    }

    const project: Project = {
      ...body,
      id,
      slug,
      phases: [],
      lastModified: new Date().toISOString(),
    } as Project;

    projects.unshift(project);
    store.set('projects', projects);
    recordActivity({
      type: 'PROJECT_CREATED',
      project: project.name,
      subject: project.id,
      description: 'Project added to the dashboard registry.',
      evidence: project.repository || 'Dashboard project registry',
      actor: 'Dashboard Operator',
      metadata: { projectId: project.id, repository: project.repository, branch: project.branch },
    });
    response.status(201).json(project);
  });

  app.put('/api/projects/:id', requireOperator, (request, response) => {
    const projects = store.get<Project[]>('projects', []);
    const index = projects.findIndex((project) => project.id === request.params.id);
    if (index < 0) {
      response.status(404).json({ error: 'Project not found.' });
      return;
    }

    const candidate = request.body as Project;
    if (!candidate || candidate.id !== request.params.id) {
      response.status(400).json({ error: 'Project id does not match route id.' });
      return;
    }

    const updated = {
      ...candidate,
      lastModified: new Date().toISOString(),
    };
    projects[index] = updated;
    store.set('projects', projects);
    recordActivity({
      type: 'PROJECT_UPDATED',
      project: updated.name,
      subject: updated.id,
      description: 'Project registry entry updated.',
      evidence: updated.repository || 'Dashboard project registry',
      actor: 'Dashboard Operator',
      metadata: { projectId: updated.id, repository: updated.repository, branch: updated.branch },
    });
    response.json(updated);
  });

  app.delete('/api/projects/:id', requireOperator, (request, response) => {
    const projects = store.get<Project[]>('projects', []);
    const index = projects.findIndex((project) => project.id === request.params.id);
    if (index < 0) {
      response.status(404).json({ error: 'Project not found.' });
      return;
    }

    const archived = {
      ...projects[index],
      status: 'Archived' as const,
      archivedAt: new Date().toISOString(),
      lastModified: new Date().toISOString(),
    };
    projects[index] = archived;
    store.set('projects', projects);
    recordActivity({
      type: 'PROJECT_ARCHIVED',
      project: archived.name,
      subject: archived.id,
      description: 'Project archived from the active registry.',
      evidence: archived.repository || 'Dashboard project registry',
      actor: 'Dashboard Operator',
      metadata: { projectId: archived.id },
    });
    response.json(archived);
  });

  app.post(
    '/api/github/sync-projects',
    requireOperator,
    asyncRoute(async (_request, response) => {
      const result = await syncProjectsFromGitHub();
      const failed = result.results.filter((item) => item.status === 'FAILED').length;
      recordActivity({
        type: 'GITHUB_SYNC',
        project: 'Project Registry',
        subject: 'github-project-sync',
        description:
          'GitHub synchronization completed for ' +
          result.results.length +
          ' project(s); ' +
          failed +
          ' failed.',
        evidence: result.checkedAt,
        actor: 'Dashboard Operator',
        metadata: {
          synchronized: result.results.filter((item) => item.status === 'SYNCED').length,
          skipped: result.results.filter((item) => item.status === 'SKIPPED').length,
          failed,
        },
      });
      response.json(result);
    })
  );

  app.get(
    '/api/github/repository',
    requireOperator,
    asyncRoute(async (request, response) => {
      const repository = String(request.query.repo || '');
      const branch = request.query.branch ? String(request.query.branch) : undefined;
      if (!repository) {
        response.status(400).json({ error: 'repo query parameter is required.' });
        return;
      }
      response.json(await getRepositorySnapshot(repository, branch));
    })
  );

  app.get('/api/memory', (_request, response) => {
    response.json(store.get<MemoryRecord[]>('memory', []));
  });

  app.post('/api/memory', requireOperator, (request, response) => {
    const body = memorySchema.parse(request.body);
    const now = new Date().toISOString();
    const record: MemoryRecord = {
      ...body,
      id: body.type + '-' + Date.now(),
      createdAt: now,
      updatedAt: now,
    };
    const records = store.get<MemoryRecord[]>('memory', []);
    records.unshift(record);
    store.set('memory', records);
    recordActivity({
      type: body.type === 'DECISION' ? 'DECISION_LOGGED' : 'MEMORY_CREATED',
      project: body.affectedProject,
      subject: record.id,
      description: body.type + ': ' + body.title,
      evidence: body.evidence || 'Engineering Memory',
      actor: 'Dashboard Operator',
      metadata: { memoryId: record.id, memoryType: record.type },
    });
    response.status(201).json(record);
  });

  app.put('/api/memory/:id', requireOperator, (request, response) => {
    const body = memorySchema.parse(request.body);
    const records = store.get<MemoryRecord[]>('memory', []);
    const index = records.findIndex((record) => record.id === request.params.id);
    if (index < 0) {
      response.status(404).json({ error: 'Memory record not found.' });
      return;
    }
    const updated: MemoryRecord = {
      ...records[index],
      ...body,
      id: records[index].id,
      createdAt: records[index].createdAt,
      updatedAt: new Date().toISOString(),
    };
    records[index] = updated;
    store.set('memory', records);
    recordActivity({
      type: 'MEMORY_UPDATED',
      project: updated.affectedProject,
      subject: updated.id,
      description: 'Engineering memory updated: ' + updated.title,
      evidence: updated.evidence || 'Engineering Memory',
      actor: 'Dashboard Operator',
      metadata: { memoryId: updated.id, memoryType: updated.type },
    });
    response.json(updated);
  });

  app.delete('/api/memory/:id', requireOperator, (request, response) => {
    const records = store.get<MemoryRecord[]>('memory', []);
    const index = records.findIndex((record) => record.id === request.params.id);
    if (index < 0) {
      response.status(404).json({ error: 'Memory record not found.' });
      return;
    }
    const [removed] = records.splice(index, 1);
    store.set('memory', records);
    recordActivity({
      type: 'MEMORY_DELETED',
      project: removed.affectedProject,
      subject: removed.id,
      description: 'Engineering memory removed: ' + removed.title,
      evidence: 'Engineering Memory deletion',
      actor: 'Dashboard Operator',
      metadata: { memoryId: removed.id, memoryType: removed.type },
    });
    response.status(204).send();
  });

  app.get('/api/prompts', (_request, response) => {
    response.json(store.get<PromptTemplate[]>('prompts', []));
  });

  app.post('/api/prompts', requireOperator, (request, response) => {
    const body = promptSchema.parse(request.body);
    const now = new Date().toISOString();
    const prompt: PromptTemplate = {
      ...body,
      id: 'prompt-' + crypto.randomUUID(),
      source: 'USER',
      lastUpdated: now,
      createdAt: now,
      updatedAt: now,
    };
    const prompts = store.get<PromptTemplate[]>('prompts', []);
    prompts.unshift(prompt);
    store.set('prompts', prompts);
    recordActivity({
      type: 'PROMPT_CREATED',
      project: prompt.relatedProject || 'Prompt Library',
      subject: prompt.id,
      description: 'Prompt created: ' + prompt.title,
      evidence: 'Persistent Prompt Library',
      actor: 'Dashboard Operator',
      metadata: { promptId: prompt.id, category: prompt.category, version: prompt.version },
    });
    response.status(201).json(prompt);
  });

  app.put('/api/prompts/:id', requireOperator, (request, response) => {
    const body = promptSchema.parse(request.body);
    const prompts = store.get<PromptTemplate[]>('prompts', []);
    const index = prompts.findIndex((prompt) => prompt.id === request.params.id);
    if (index < 0) {
      response.status(404).json({ error: 'Prompt not found.' });
      return;
    }
    if (prompts[index].source === 'SEED') {
      response.status(409).json({ error: 'Curated seed prompts are read-only. Create a user prompt to customize it.' });
      return;
    }
    const updated: PromptTemplate = {
      ...prompts[index],
      ...body,
      id: prompts[index].id,
      source: 'USER',
      lastUpdated: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    prompts[index] = updated;
    store.set('prompts', prompts);
    recordActivity({
      type: 'PROMPT_UPDATED',
      project: updated.relatedProject || 'Prompt Library',
      subject: updated.id,
      description: 'Prompt updated: ' + updated.title,
      evidence: 'Persistent Prompt Library',
      actor: 'Dashboard Operator',
      metadata: { promptId: updated.id, category: updated.category, version: updated.version },
    });
    response.json(updated);
  });

  app.delete('/api/prompts/:id', requireOperator, (request, response) => {
    const prompts = store.get<PromptTemplate[]>('prompts', []);
    const index = prompts.findIndex((prompt) => prompt.id === request.params.id);
    if (index < 0) {
      response.status(404).json({ error: 'Prompt not found.' });
      return;
    }
    if (prompts[index].source === 'SEED') {
      response.status(409).json({ error: 'Curated seed prompts cannot be deleted.' });
      return;
    }
    const [removed] = prompts.splice(index, 1);
    store.set('prompts', prompts);
    recordActivity({
      type: 'PROMPT_DELETED',
      project: removed.relatedProject || 'Prompt Library',
      subject: removed.id,
      description: 'Prompt deleted: ' + removed.title,
      evidence: 'Persistent Prompt Library',
      actor: 'Dashboard Operator',
      metadata: { promptId: removed.id },
    });
    response.status(204).send();
  });

  app.get('/api/activity', (_request, response) => {
    response.json(store.get<ActivityEvent[]>('activity', []));
  });

  app.post('/api/activity', requireOperator, (request, response) => {
    const event = activitySchema.parse(request.body) as ActivityEvent;
    const activity = store.get<ActivityEvent[]>('activity', []);
    activity.unshift(event);
    store.set('activity', activity.slice(0, 1000));
    response.status(201).json(event);
  });

  app.get('/api/settings', (_request, response) => {
    response.json(store.get<Record<string, unknown>>('settings', {}));
  });

  app.put('/api/settings', requireOperator, (request, response) => {
    const settings = settingsSchema.parse(request.body);
    store.set('settings', settings);
    response.json(settings);
  });

  app.get(
    '/api/harness/health',
    asyncRoute(async (_request, response) => {
      response.json(await getHarnessHealth());
    })
  );

  app.get(
    '/api/harness/export',
    asyncRoute(async (_request, response) => {
      const markdown = await exportHarnessMarkdown();
      response.setHeader('Content-Type', 'text/markdown; charset=utf-8');
      response.setHeader(
        'Content-Disposition',
        'attachment; filename="KIKIAM_FULL_HARNESS.md"'
      );
      response.send(markdown);
    })
  );

  app.post('/api/harness/audit', requireOperator, (request, response) => {
    const body = auditSchema.parse(request.body);
    response.json(auditDiff(body.manifest, body.diff));
  });

  app.get('/api/lab/runs', (_request, response) => {
    response.json(store.get<AiExperimentRun[]>('ai-experiment-runs', []));
  });

  app.post(
    '/api/ai/generate',
    requireOperator,
    limitAi,
    asyncRoute(async (request, response) => {
      const body = aiSchema.parse(request.body);
      const startedAt = Date.now();
      const createdAt = new Date().toISOString();

      try {
        const result = await generateGemini(body.prompt, body.systemInstruction);
        const run: AiExperimentRun = {
          id: 'ai-run-' + crypto.randomUUID(),
          model: result.model,
          systemInstruction: body.systemInstruction || '',
          prompt: body.prompt,
          output: result.text,
          status: 'PASS',
          durationMs: Date.now() - startedAt,
          createdAt,
        };
        const history = store.get<AiExperimentRun[]>('ai-experiment-runs', []);
        history.unshift(run);
        store.set('ai-experiment-runs', history.slice(0, 200));

        recordActivity({
          type: 'AI_EXPERIMENT_EXECUTED',
          project: 'Agentic Lab',
          subject: run.id,
          description: 'Live AI experiment completed using ' + run.model + '.',
          evidence: run.durationMs + 'ms execution duration',
          actor: 'Dashboard Operator',
          metadata: { runId: run.id, model: run.model, status: run.status, durationMs: run.durationMs },
        });

        response.json(run);
      } catch (error) {
        const message = error instanceof Error ? error.message : String(error);
        const run: AiExperimentRun = {
          id: 'ai-run-' + crypto.randomUUID(),
          model: config.geminiModel,
          systemInstruction: body.systemInstruction || '',
          prompt: body.prompt,
          output: '',
          status: 'ERROR',
          durationMs: Date.now() - startedAt,
          createdAt,
          error: message,
        };
        const history = store.get<AiExperimentRun[]>('ai-experiment-runs', []);
        history.unshift(run);
        store.set('ai-experiment-runs', history.slice(0, 200));

        recordActivity({
          type: 'AI_EXPERIMENT_EXECUTED',
          project: 'Agentic Lab',
          subject: run.id,
          description: 'Live AI experiment failed using ' + run.model + '.',
          evidence: message.slice(0, 500),
          actor: 'Dashboard Operator',
          metadata: { runId: run.id, model: run.model, status: run.status, durationMs: run.durationMs },
        });

        throw error;
      }
    })
  );

  app.post('/api/verification/self', requireOperator, (_request, response) => {
    const checks = [
      {
        name: 'API runtime',
        status: 'PASS',
        evidence: 'Express request completed in live process.',
      },
      {
        name: 'Persistence',
        status: store.ping() ? 'PASS' : 'FAILED',
        evidence: 'SQLite SELECT 1 health query.',
      },
      {
        name: 'Operator auth',
        status: config.authToken ? 'PASS' : 'PENDING',
        evidence: config.authToken
          ? 'DASHBOARD_AUTH_TOKEN is enabled.'
          : 'Local open mode: DASHBOARD_AUTH_TOKEN is not configured.',
      },
    ];

    response.json({
      status: checks.some((check) => check.status === 'FAILED') ? 'FAILED' : 'PASS',
      checks,
      checkedAt: new Date().toISOString(),
    });
  });

  app.post(
    '/api/verification/http',
    requireOperator,
    asyncRoute(async (request, response) => {
      const body = verifySchema.parse(request.body);
      response.json(await verifyHttpTarget(body.url));
    })
  );

  app.post(
    '/api/integrations/test',
    requireOperator,
    asyncRoute(async (request, response) => {
      const body = integrationSchema.parse(request.body);
      response.json(await testIntegration(body.id));
    })
  );

  app.use((error: unknown, _request: Request, response: Response, _next: NextFunction) => {
    if (error instanceof z.ZodError) {
      response.status(400).json({
        error: 'Invalid request payload.',
        issues: error.issues,
        requestId: response.locals.requestId,
      });
      return;
    }

    const message = error instanceof Error ? error.message : 'Unknown server error.';
    console.error('[' + response.locals.requestId + '] ' + message);
    response.status(500).json({
      error: message,
      requestId: response.locals.requestId,
    });
  });

  return app;
}
