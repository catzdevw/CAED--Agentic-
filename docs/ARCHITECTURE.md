# KIKIAM Agentic Engineering Dashboard — Runtime Architecture

The dashboard is a single deployable full-stack application.

```text
Browser (React 19 / Vite)
        |
        | same-origin /api/*
        v
Node.js / Express platform API
        |
        +-- SQLite persistence
        |     projects, settings, activity, integration probe state
        |
        +-- GitHub service
        |     commits, branches, PRs, workflow status, project synchronization
        |
        +-- KIKIAM Harness service
        |     canonical head, tree inspection, Markdown export, stale-reference audit
        |
        +-- Gemini service
        |     server-side model execution
        |
        +-- Integration probes
        |     GitHub, Harness, Gemini, Notion, Vercel, n8n
        |
        +-- Verification
              runtime health and allow-listed HTTP verification
```

## Trust model

Secrets stay on the server. The browser never receives GitHub, Gemini, Notion, Vercel, or n8n credentials.

Mutation and execution routes can be protected with `DASHBOARD_AUTH_TOKEN`. The browser stores an operator token only in `sessionStorage`, never in persisted dashboard data.

## Persistence

SQLite is stored at `DATABASE_PATH` and uses WAL mode. The default development location is `.data/dashboard.db`. Production containers should mount `/app/data`.

The initial TypeScript datasets are used only as first-run seeds. Once seeded, the database becomes the runtime source for projects, settings, activity, and integration-probe results.

## Project synchronization

When `GITHUB_TOKEN` is configured, the server can synchronize project commit/branch/PR metadata through `POST /api/github/sync-projects`. Automatic synchronization is enabled by default and is controlled by:

- `AUTO_SYNC_GITHUB`
- `SYNC_INTERVAL_MS`

A project repository field must resolve to a GitHub `owner/repository` coordinate.

## Canonical Harness

The live Harness service is configured with:

- `HARNESS_REPOSITORY`
- `HARNESS_BRANCH`
- `HARNESS_STALE_REFERENCES`

The Health view reads the canonical repository instead of presenting manually checked invariant claims.

## Verification

CI performs type checking, unit tests, production compilation, starts the production server, hits `/api/health`, and verifies the SPA shell.

The HTTP verification endpoint is SSRF-restricted. Only hosts explicitly listed in `ALLOWED_VERIFICATION_HOSTS` (plus the configured APP_URL host, and localhost in development) can be probed.
