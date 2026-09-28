import path from 'node:path';
import 'dotenv/config';

const csv = (value: string | undefined) =>
  (value ?? '')
    .split(',')
    .map((item) => item.trim())
    .filter(Boolean);

const appUrl = process.env.APP_URL || 'http://localhost:3000';

export const config = {
  port: Number(process.env.PORT || 3000),
  nodeEnv: process.env.NODE_ENV || 'development',
  appUrl,
  databasePath: process.env.DATABASE_PATH || path.resolve('.data/dashboard.db'),
  authToken: process.env.DASHBOARD_AUTH_TOKEN || '',
  githubToken: process.env.GITHUB_TOKEN || '',
  githubApiBase: process.env.GITHUB_API_BASE || 'https://api.github.com',
  dashboardRepository:
    process.env.DASHBOARD_REPOSITORY || 'kyumw3b/Kikiam--Agentic-Engineering-Dashboard',
  harnessRepository: process.env.HARNESS_REPOSITORY || 'kyumw3b/Kikiam-Harness-Engine',
  harnessBranch: process.env.HARNESS_BRANCH || 'main',
  harnessStaleReferences: csv(
    process.env.HARNESS_STALE_REFERENCES || 'Kirch-Nairu/kikiam-harness'
  ),
  geminiApiKey: process.env.GEMINI_API_KEY || '',
  geminiModel: process.env.GEMINI_MODEL || 'gemini-3.8-flash',
  notionToken: process.env.NOTION_TOKEN || '',
  vercelToken: process.env.VERCEL_TOKEN || '',
  vercelProjectId: process.env.VERCEL_PROJECT_ID || '',
  n8nBaseUrl: process.env.N8N_BASE_URL || '',
  autoSyncGithub: (process.env.AUTO_SYNC_GITHUB || 'true').toLowerCase() === 'true',
  syncIntervalMs: Math.max(Number(process.env.SYNC_INTERVAL_MS || 300000), 60000),
  allowedVerificationHosts: csv(process.env.ALLOWED_VERIFICATION_HOSTS),
};

export const isProduction = config.nodeEnv === 'production';
