# KIKIAM — Agentic Engineering Dashboard

A personal full-stack engineering command center for project execution, KIKIAM Harness governance, agent/model experimentation, engineering memory, live repository state, and continuous improvement.

The original UI prototype is now backed by a Node/Express platform API, SQLite persistence, GitHub/Harness synchronization, server-side Gemini execution, runtime verification, integration probes, CI, and production packaging.

## Current architecture

```text
React 19 + TypeScript + Tailwind
            |
            | same-origin /api/*
            v
Node.js 22 + Express
   |        |        |
 SQLite   GitHub   Gemini
   |        |
 state    projects + canonical Harness
```

See `docs/ARCHITECTURE.md` for the full runtime and trust model.

## Core capabilities

- Command Center driven by persisted projects plus live/stale-aware repository and Harness state
- Project Registry create/update/safe archive without editing TypeScript seed files
- GitHub synchronization for selected branch HEAD, commit message, ahead/behind state, open PRs, workflow result, and explicit failure/stale states
- Canonical KIKIAM Harness HEAD verification, artifact inventory, stale-reference audit, and full Markdown export
- Persistent Engineering Memory CRUD with durable audit events
- Persistent Prompt Library with read-only curated seeds and user-created prompts
- Agentic Lab with real server-side Gemini execution and persisted experiment history
- SQLite-backed projects, memory, prompts, activity, AI runs, settings, integration probe history, and synchronization metadata
- Runtime-derived integration status instead of fabricated CONNECTED labels
- Server-side secret boundary for GitHub, Gemini, Notion, Vercel, and n8n credentials
- Optional operator token protection for mutation and execution routes
- Server-side Harness scope auditor
- SSRF-restricted HTTP verification
- Automated typecheck, API/security tests, production build, and runtime smoke verification in GitHub Actions
- Real Chromium product checks for desktop/mobile overflow, keyboard navigation, dialogs, project lifecycle, failed-save input retention, and WCAG A/AA accessibility
- Docker production image with a persistent database volume

## Requirements

- Node.js 22+
- npm
- Optional credentials depending on integrations you want enabled

## Environment setup

Copy the example configuration:

```bash
cp .env.example .env
```

On Windows PowerShell:

```powershell
Copy-Item .env.example .env
```

### Frontend Setup

The frontend is React 19 + TypeScript + Vite + Tailwind CSS.

```bash
npm install
npm run dev
```

The normal `npm run dev` command starts the full-stack server at:

```text
http://localhost:3000
```

For isolated frontend work only:

```bash
npm run dev:client
```

### Backend Setup

The backend is an Express server running through `tsx` in development and an esbuild bundle in production.

Important variables:

```env
PORT=3000
APP_URL=http://localhost:3000
DASHBOARD_AUTH_TOKEN=
GITHUB_TOKEN=
GEMINI_API_KEY=
GEMINI_MODEL=gemini-3.8-flash
```

If `DASHBOARD_AUTH_TOKEN` is set, enter the same token in **Settings → Session API Token**. It is stored only in the browser session.

For private GitHub repositories, use a fine-grained token with only the repository permissions the dashboard needs.

### Database Setup

No external database server is required for the dashboard itself.

SQLite is created automatically at:

```text
.data/dashboard.db
```

Configure another location with:

```env
DATABASE_PATH=.data/dashboard.db
```

The database uses WAL mode and persists projects, Engineering Memory, Prompt Library user content, activity/audit events, AI experiment runs, engineering defaults, integration probe results, and synchronization metadata.

Static TypeScript datasets are not one authority class. Some are first-run seeds and others are intentionally curated references. See `docs/DATA_AUTHORITY.md` for the required classification of every `src/data/*` module and the runtime source for each domain.

## Canonical Harness configuration

```env
HARNESS_REPOSITORY=kyumw3b/Kikiam-Harness-Engine
HARNESS_BRANCH=main
HARNESS_STALE_REFERENCES=Kirch-Nairu/kikiam-harness
```

The Harness Health page reads the live configured repository. It no longer relies on manually checked UI claims.

## GitHub project synchronization

With `GITHUB_TOKEN` configured, automatic synchronization is enabled by default:

```env
AUTO_SYNC_GITHUB=true
SYNC_INTERVAL_MS=300000
```

You can also trigger synchronization manually from **Settings & Integrations**.

A project repository value must resolve to a GitHub `owner/repository` coordinate. Successful synchronization is marked `LIVE`. Failed refreshes retain last-known-good repository data only when it is explicitly marked `STALE`; authentication, rate limit, unavailable, and other failures are classified separately.

## Server-side Gemini

Gemini credentials never enter browser JavaScript.

```env
GEMINI_API_KEY=...
GEMINI_MODEL=gemini-3.8-flash
```

Use **Lab → Experiments → Live AI Runner** to execute a real model call. Each run records model, duration, timestamp, status, prompt/instruction, and output or error in SQLite.

## Optional integrations

The Settings page can probe these services when their environment variables are configured:

```env
NOTION_TOKEN=
VERCEL_TOKEN=
VERCEL_PROJECT_ID=
N8N_BASE_URL=
```

A service is not shown as CONNECTED until a runtime probe has succeeded.

## Verification

Run the full local verification chain:

```bash
npm run check
```

This performs TypeScript checking, API/security tests, and production compilation.

For the browser product audit, install Chromium once and run:

```bash
npx playwright install chromium
npm run test:e2e
```

GitHub Actions uses Chromium with axe accessibility checks, then starts the built production server, verifies `/api/health` and SPA delivery, and runs Docker build/runtime/persistence smoke tests.

## Production

### Native Node

```bash
npm install
npm run build
```

Then start with `NODE_ENV=production npm start`. On Windows PowerShell:

```powershell
$env:NODE_ENV="production"
npm start
```

### Docker

```bash
docker build -t kikiam-dashboard .
docker run --rm -p 3000:3000 -v kikiam-data:/app/data --env-file .env kikiam-dashboard
```

## API surface

```text
GET  /api/health
GET  /api/status
GET  /api/projects
POST /api/projects
PUT  /api/projects/:id
DELETE /api/projects/:id
GET  /api/memory
POST /api/memory
PUT  /api/memory/:id
DELETE /api/memory/:id
GET  /api/prompts
POST /api/prompts
PUT  /api/prompts/:id
DELETE /api/prompts/:id
GET  /api/lab/runs
POST /api/github/sync-projects
GET  /api/github/repository
GET  /api/harness/health
GET  /api/harness/export
POST /api/harness/audit
POST /api/ai/generate
POST /api/verification/self
POST /api/verification/http
POST /api/integrations/test
GET  /api/settings
PUT  /api/settings
GET  /api/activity
POST /api/activity
```

Mutation/execution endpoints are protected when `DASHBOARD_AUTH_TOKEN` is configured.

## CI

`.github/workflows/ci.yml` verifies type safety, API/security tests, production build output, browser UX/accessibility behavior, server startup, API health, SPA delivery, Docker build/runtime, and persistent database volume mounting.

## License

MIT. See `LICENSE`.
