import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import assert from 'node:assert/strict';
import { after, before, test } from 'node:test';
import type { AddressInfo } from 'node:net';
import type { Server } from 'node:http';

const databasePath = path.join(
  os.tmpdir(),
  'kikiam-dashboard-api-test-' + process.pid + '-' + Date.now() + '.db'
);
process.env.DATABASE_PATH = databasePath;
process.env.DASHBOARD_AUTH_TOKEN = 'test-operator-token';
process.env.AUTO_SYNC_GITHUB = 'false';
process.env.NODE_ENV = 'test';

const { createApp } = await import('./app');
const { store } = await import('./db');

let server: Server;
let baseUrl = '';

before(async () => {
  await new Promise<void>((resolve) => {
    server = createApp().listen(0, '127.0.0.1', () => {
      const address = server.address() as AddressInfo;
      baseUrl = 'http://127.0.0.1:' + address.port;
      resolve();
    });
  });
});

after(async () => {
  await new Promise<void>((resolve, reject) => {
    server.close((error) => (error ? reject(error) : resolve()));
  });
  store.close();
  for (const suffix of ['', '-shm', '-wal']) {
    fs.rmSync(databasePath + suffix, { force: true });
  }
});

async function request(
  route: string,
  init: RequestInit = {},
  authenticated = false
) {
  const headers = new Headers(init.headers || {});
  if (authenticated) headers.set('Authorization', 'Bearer test-operator-token');
  if (init.body && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json');
  }
  return fetch(baseUrl + route, { ...init, headers });
}

test('health exposes a live SQLite-backed API runtime', async () => {
  const response = await request('/api/health');
  assert.equal(response.status, 200);
  const body = await response.json();
  assert.equal(body.status, 'ok');
});

test('protected mutations reject requests without the operator token', async () => {
  const response = await request('/api/memory', {
    method: 'POST',
    body: JSON.stringify({}),
  });
  assert.equal(response.status, 401);
});

test('protected mutations reject an incorrect operator token', async () => {
  const response = await request('/api/memory', {
    method: 'POST',
    headers: { Authorization: 'Bearer definitely-wrong' },
    body: JSON.stringify({}),
  });
  assert.equal(response.status, 401);
});

test('AI experiment history is persisted behind a readable API surface', async () => {
  const response = await request('/api/lab/runs');
  assert.equal(response.status, 200);
  const runs = await response.json();
  assert.ok(Array.isArray(runs));
});

test('memory writes persist and generate audit activity', async () => {
  const payload = {
    type: 'LESSON',
    title: 'Persistence test lesson',
    problem: 'Local-only state disappears on refresh.',
    resolution: 'Persist records through the API.',
    preventativeInvariant: 'The API is authoritative for user-created memory.',
    affectedProject: 'Dashboard API Test',
    evidence: 'Automated API test',
    promotedToHarness: false,
    date: '2026-09-28',
    relatedEntities: ['test-suite'],
  };

  const createdResponse = await request(
    '/api/memory',
    { method: 'POST', body: JSON.stringify(payload) },
    true
  );
  assert.equal(createdResponse.status, 201);
  const created = await createdResponse.json();
  assert.ok(created.id);
  assert.ok(created.createdAt);

  const readResponse = await request('/api/memory');
  const memory = await readResponse.json();
  assert.ok(memory.some((record: any) => record.id === created.id));

  const activityResponse = await request('/api/activity');
  const activity = await activityResponse.json();
  assert.ok(
    activity.some(
      (event: any) =>
        event.subject === created.id &&
        (event.type === 'MEMORY_CREATED' || event.type === 'LESSON_RECORDED')
    )
  );
});

test('prompt library distinguishes seed prompts from persisted user prompts', async () => {
  const initial = await (await request('/api/prompts')).json();
  assert.ok(initial.length > 0);
  assert.ok(initial.every((prompt: any) => prompt.source === 'SEED' || prompt.source === 'USER'));

  const createdResponse = await request(
    '/api/prompts',
    {
      method: 'POST',
      body: JSON.stringify({
        title: 'API test prompt',
        category: 'Testing',
        purpose: 'Verify persisted prompt CRUD.',
        compatibleAgent: 'Test Agent',
        prompt: 'Run the API test.',
        variables: [],
        relatedWorkflow: 'CI',
        performanceNotes: '',
        tags: ['test'],
        version: '1.0.0',
      }),
    },
    true
  );
  assert.equal(createdResponse.status, 201);
  const created = await createdResponse.json();
  assert.equal(created.source, 'USER');

  const updatedResponse = await request(
    '/api/prompts/' + encodeURIComponent(created.id),
    {
      method: 'PUT',
      body: JSON.stringify({
        title: 'API test prompt updated',
        category: 'Testing',
        purpose: 'Verify persisted prompt CRUD.',
        compatibleAgent: 'Test Agent',
        prompt: 'Run the API test twice.',
        variables: [],
        relatedWorkflow: 'CI',
        performanceNotes: '',
        tags: ['test', 'updated'],
        version: '1.1.0',
      }),
    },
    true
  );
  assert.equal(updatedResponse.status, 200);

  const deletedResponse = await request(
    '/api/prompts/' + encodeURIComponent(created.id),
    { method: 'DELETE' },
    true
  );
  assert.equal(deletedResponse.status, 204);
});

test('project registry supports create and safe archive', async () => {
  const createdResponse = await request(
    '/api/projects',
    {
      method: 'POST',
      body: JSON.stringify({
        name: 'API Test Project',
        description: 'Created by automated verification.',
        repository: 'github.com/example/api-test-project',
        branch: 'main',
        stack: ['TypeScript'],
      }),
    },
    true
  );
  assert.equal(createdResponse.status, 201);
  const created = await createdResponse.json();
  assert.equal(created.status, 'Planning');

  const archivedResponse = await request(
    '/api/projects/' + encodeURIComponent(created.id),
    { method: 'DELETE' },
    true
  );
  assert.equal(archivedResponse.status, 200);
  const archived = await archivedResponse.json();
  assert.equal(archived.status, 'Archived');
  assert.ok(archived.archivedAt);
});

test('malformed authenticated payloads fail with a safe 400 response', async () => {
  const response = await request(
    '/api/prompts',
    {
      method: 'POST',
      body: JSON.stringify({ title: '' }),
    },
    true
  );
  assert.equal(response.status, 400);
  const body = await response.json();
  assert.equal(body.error, 'Invalid request payload.');
  assert.ok(body.requestId);
});
