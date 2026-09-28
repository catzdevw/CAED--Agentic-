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

- Command Center with persisted projects, phases, slices, blockers, and verification state
- GitHub synchronization for commit, branch, PR, and workflow metadata
- Canonical KIKIAM Harness HEAD verification, artifact inventory, stale-reference audit, and full Markdown export
- Agentic Lab with real server-side Gemini execution
- SQLite-backed settings, project state, activity, and integration probe history
- Runtime-derived integration status instead of fabricated CONNECTED labels
- Server-side secret boundary for GitHub, Gemini, Notion, Vercel, and n8n credentials
- Optional operator token protection for mutation and execution routes
- Server-side Harness scope auditor
- SSRF-restricted HTTP verification
- Automated typecheck, unit tests, production build, and runtime smoke verification in GitHub Actions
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

The database uses WAL mode and persists projects, activity, engineering defaults, integration probe results, and synchronization metadata.

The TypeScript datasets are first-run seeds only. After initialization, persisted documents become the runtime source.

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

A project repository value must resolve to a GitHub `owner/repository` coordinate.

## Server-side Gemini

Gemini credentials never enter browser JavaScript.

```env
GEMINI_API_KEY=...
GEMINI_MODEL=gemini-3.8-flash
```

Use **Lab → Experiments → Live AI Runner** to execute a real model call.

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

This performs TypeScript checking, unit tests, and production compilation. GitHub Actions additionally starts the built production server and verifies both `/api/health` and the SPA root.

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

`.github/workflows/ci.yml` verifies type safety, tests, build output, server startup, API health, and SPA delivery.

## License

MIT. See `LICENSE`.
