import fs from 'node:fs';
import path from 'node:path';
import Database from 'better-sqlite3';
import { config } from './config';
import { INITIAL_PROJECTS } from '../src/data/projectsData';
import { ACTIVITY_TIMELINE, ENGINEERING_MEMORY } from '../src/data/memoryData';
import { PROMPT_LIBRARY } from '../src/data/agentsData';
import { USER_ENGINEERING_DEFAULTS } from '../src/data/settingsData';

const directory = path.dirname(config.databasePath);
fs.mkdirSync(directory, { recursive: true });

const db = new Database(config.databasePath);
db.pragma('journal_mode = WAL');
db.pragma('foreign_keys = ON');
db.exec(
  'CREATE TABLE IF NOT EXISTS documents (' +
    'key TEXT PRIMARY KEY,' +
    'payload TEXT NOT NULL,' +
    'updated_at TEXT NOT NULL' +
  ');'
);

const readStatement = db.prepare(
  'SELECT payload, updated_at FROM documents WHERE key = ?'
);
const writeStatement = db.prepare(
  'INSERT INTO documents (key, payload, updated_at) VALUES (?, ?, ?) ' +
  'ON CONFLICT(key) DO UPDATE SET payload = excluded.payload, updated_at = excluded.updated_at'
);

export const store = {
  ping() {
    const result = db.prepare('SELECT 1 AS ok').get() as { ok: number };
    return result.ok === 1;
  },

  get<T>(key: string, fallback: T): T {
    const row = readStatement.get(key) as { payload: string } | undefined;
    if (!row) return fallback;
    try {
      return JSON.parse(row.payload) as T;
    } catch {
      return fallback;
    }
  },

  set<T>(key: string, value: T) {
    writeStatement.run(key, JSON.stringify(value), new Date().toISOString());
    return value;
  },

  getUpdatedAt(key: string) {
    const row = readStatement.get(key) as { updated_at: string } | undefined;
    return row?.updated_at ?? null;
  },

  close() {
    db.close();
  },
};

function seed<T>(key: string, value: T) {
  const existing = readStatement.get(key);
  if (!existing) store.set(key, value);
}

seed('projects', INITIAL_PROJECTS);
seed('activity', ACTIVITY_TIMELINE);
seed('memory', ENGINEERING_MEMORY);
seed(
  'prompts',
  PROMPT_LIBRARY.map((prompt) => ({
    ...prompt,
    source: 'SEED' as const,
    version: prompt.version || '1.0.0',
  }))
);
seed('settings', USER_ENGINEERING_DEFAULTS);
seed('integration-probes', {});
seed('ai-experiment-runs', []);
