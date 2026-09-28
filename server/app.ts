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
import type { ActivityEvent, Project } from '../src/types';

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

    projects[index] = candidate;
    store.set('projects', projects);
    response.json(candidate);
  });

  app.post(
    '/api/github/sync-projects',
    requireOperator,
    asyncRoute(async (_request, response) => {
      response.json(await syncProjectsFromGitHub());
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

  app.post(
    '/api/ai/generate',
    requireOperator,
    limitAi,
    asyncRoute(async (request, response) => {
      const body = aiSchema.parse(request.body);
      const result = await generateGemini(body.prompt, body.systemInstruction);
      response.json({ ...result, generatedAt: new Date().toISOString() });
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
