# KIKIAM Agentic Engineering Dashboard — Runtime Architecture

The dashboard is a single deployable full-stack personal engineering platform.

```text
Browser (React 19 / TypeScript / Vite)
        |
        | same-origin /api/*
        v
Node.js 22 / Express platform API
        |
        +-- SQLite persistence
        |     projects
        |     engineering memory
        |     prompt library user content
        |     activity / audit trail
        |     AI experiment history
        |     settings
        |     integration probe state
        |     synchronization metadata
        |
        +-- GitHub service
        |     repository metadata
        |     selected branch HEAD
        |     ahead / behind state
        |     open pull requests
        |     workflow status
        |     project synchronization
        |
        +-- KIKIAM Harness service
        |     canonical HEAD
        |     repository tree / artifact inventory
        |     Markdown export
        |     stale-reference audit
        |
        +-- Gemini service
        |     server-side model execution
        |
        +-- Integration probes
        |     GitHub, Harness, Gemini, Notion, Vercel, n8n
        |
        +-- Verification
              runtime health
              allow-listed HTTP verification
```

## Trust boundaries

The browser is an unprivileged client. GitHub, Gemini, Notion, Vercel, and n8n credentials remain environment-controlled on the server and are never returned by settings or status APIs.

Mutation and execution routes can be protected with `DASHBOARD_AUTH_TOKEN`. The browser stores an operator token only in `sessionStorage`; it is not written to SQLite.

Input-bearing mutation routes use Zod validation. Operator token comparison is timing-safe. HTTP verification is restricted against SSRF. Security headers and request IDs are applied centrally.

## Data authority

The platform distinguishes four practical sources of truth:

1. **LIVE** — external/runtime information obtained through the Express platform layer.
2. **PERSISTED** — SQLite-backed application state.
3. **CURATED_REFERENCE** — intentionally maintained knowledge surfaces.
4. **SEED_ONLY** — bootstrap values copied into persistence on first initialization.

A failed external refresh must not silently fall back to sample values. GitHub project synchronization retains last-known-good data only when it is explicitly marked `STALE`.

The authoritative per-file map is documented in [DATA_AUTHORITY.md](./DATA_AUTHORITY.md).

## Persistence

SQLite is stored at `DATABASE_PATH` and uses WAL mode. The default development location is `.data/dashboard.db`. Production containers should mount the configured database directory as persistent storage.

The current store uses a document-oriented table because the dashboard is a single-user personal platform and its domains are small. This remains intentional while writes/searches are modest. Normalized tables should be introduced only when query patterns justify the migration.

Persisted domains currently include:

- Project Registry
- Engineering Memory
- Prompt Library user content
- Activity / audit trail
- AI experiment history
- Application settings
- Integration probe information
- GitHub synchronization metadata

Seed writes are idempotent: an existing persisted document is not overwritten by later startup seed changes.

## Project Registry

`/api/projects` is the runtime authority for dashboard project metadata.

Supported lifecycle operations:

- create
- read
- update
- safe archive
- repository assignment
- branch assignment
- stack and architecture metadata
- blockers

A newly created project may legitimately contain no Phase/Slice metadata. The application must handle that state without manufacturing execution records.

## GitHub synchronization

When `GITHUB_TOKEN` is configured, the server can synchronize each project through `POST /api/github/sync-projects`. Automatic synchronization is controlled by:

- `AUTO_SYNC_GITHUB`
- `SYNC_INTERVAL_MS`

A project repository must resolve to a GitHub `owner/repository` coordinate.

On successful synchronization, the stored snapshot contains:

- repository default branch
- selected/resolved branch
- HEAD SHA
- commit message
- ahead/behind counts when available
- open pull requests
- latest workflow result
- synchronization timestamp

Repository state is classified as one of:

```text
LIVE
STALE
NOT_CONFIGURED
UNAVAILABLE
AUTH_FAILED
RATE_LIMITED
ERROR
```

A previous snapshot may remain visible after a failed refresh only under `STALE`, with the failure attached to the snapshot.

## Engineering Memory

Engineering Memory is persisted through:

```text
GET    /api/memory
POST   /api/memory
PUT    /api/memory/:id
DELETE /api/memory/:id
```

Records can capture decisions, lessons, incidents, context/problem, root cause, resolution, preventative invariants, project/evidence links, Harness promotion state, related entities, and timestamps.

Every mutation also emits a durable activity event.

## Prompt Library

Prompt Library runtime authority is `/api/prompts`.

Bundled prompts are inserted as `SEED` and are deliberately read-only. Personal prompts are stored as `USER` and support create/edit/delete, category, search, tags, intended agent/model, purpose, version, notes, and timestamps.

This prevents a curated default from being silently modified and makes user-authored resources durable.

## Activity / audit trail

Important platform mutations emit persisted events. Current event producers include:

- project create/update/archive
- GitHub synchronization
- memory create/update/delete
- prompt create/update/delete
- AI experiment execution

Events may contain subject, evidence, actor/source, and non-secret metadata. Credentials must never be copied into activity metadata.

## Canonical Harness

The canonical Harness service is configured with:

- `HARNESS_REPOSITORY`
- `HARNESS_BRANCH`
- `HARNESS_STALE_REFERENCES`

`/api/harness/health` resolves repository/branch/HEAD and audits Markdown artifacts for configured stale references.

`/api/harness/export` loads the live canonical repository Markdown and emits a full export.

Bundled `harnessData.ts` doctrine/explorer material is a curated dashboard reference snapshot only. It must not be used as the canonical HEAD or health authority.

## Agent and model authority

The bundled Agent Library and Role Mapping are **CURATED_REFERENCE** knowledge. They are not runtime provider capability discovery.

The platform distinguishes that curated knowledge from real server integration availability. A provider should be described as runtime-available only after the relevant integration/runtime operation succeeds.

No provider credentials are stored in agent records or returned to the browser.

## Agentic Lab

`POST /api/ai/generate` executes Gemini server-side and persists the resulting experiment evidence.

`GET /api/lab/runs` returns recent persisted AI experiment runs.

Each stored run includes:

- model
- system instruction
- user prompt
- output or error
- PASS/ERROR state
- duration
- timestamp

Historical `labData.ts` experiments and benchmarks remain curated references. They are not automatically re-verified by rendering the Lab view.

## Settings and integrations

Application/engineering preferences are stored in SQLite. Secrets remain environment-only.

Integration status is runtime-derived. Browser-visible probe records may expose:

- configured/reachable/authenticated state represented by status/detail
- target endpoint where non-secret
- last checked timestamp
- safe error state

They must not expose tokens or raw credentials.

## Verification

CI performs:

1. dependency installation
2. TypeScript validation
3. API/security tests
4. production build
5. Chromium installation
6. browser product/accessibility tests at desktop and mobile viewports
7. production server startup
8. `GET /api/health`
9. SPA root delivery
10. Docker build
11. Docker runtime health
12. persistent Docker volume verification

Browser tests run the production build against an isolated SQLite database. They cover horizontal overflow, keyboard Command Palette behavior, mobile navigation focus trapping, project create/archive dialogs, failed-save input retention, and automated WCAG A/AA checks through axe.

API tests also use isolated temporary SQLite databases and do not require real production credentials.

The HTTP verification endpoint is SSRF-restricted. Only hosts explicitly listed in `ALLOWED_VERIFICATION_HOSTS` plus the configured application host and allowed local development hosts may be probed.

## Deployment

Production uses the compiled Vite frontend plus an esbuild-bundled Express server.

Native production:

```bash
npm install
npm run build
NODE_ENV=production npm start
```

Docker must mount persistent storage for the SQLite database. Runtime environment validation and startup failures should remain explicit rather than being replaced with development defaults that hide missing production configuration.
