# Data Authority Map

This document defines what each bundled dataset is allowed to represent. Static TypeScript data must never masquerade as live platform state.

## Authority classes

- **LIVE** — fetched from a runtime system or external provider at request time.
- **PERSISTED** — user/application state stored in SQLite and exposed through the platform API.
- **CURATED_REFERENCE** — intentionally maintained reference knowledge. It is read-only unless a persistence path is explicitly implemented.
- **SEED_ONLY** — bootstrap data used only when a persistent document does not yet exist.
- **OBSOLETE** — retained only until removal/migration; must not be used for runtime truth.

## `src/data/` classification

| File | Classification | Runtime rule |
| --- | --- | --- |
| `agentsData.ts` | **MIXED: CURATED_REFERENCE + SEED_ONLY** | `AGENTS_LIBRARY` and `ROLE_MAPPINGS` are curated model/role references. `PROMPT_LIBRARY` is seed-only; runtime Prompt Library authority is `GET /api/prompts` backed by SQLite. |
| `harnessData.ts` | **CURATED_REFERENCE** | Bundled doctrine/explorer content is a reference snapshot only. Canonical Harness identity, HEAD, artifact inventory, stale-reference audit, and export come from the live server-side Harness integration. `HARNESS_METADATA` must not be treated as current runtime truth. |
| `knowledgeData.ts` | **CURATED_REFERENCE** | Kikademy paths and engineering resources are intentionally maintained reference knowledge. They do not claim automatic live updates. |
| `labData.ts` | **CURATED_REFERENCE** | Historical experiments and benchmark records are curated evidence records. Live AI experiment runs are persisted separately through `/api/lab/runs`. |
| `memoryData.ts` | **SEED_ONLY** | Seeds initial Engineering Memory and Activity documents. Runtime authority is SQLite through `/api/memory` and `/api/activity`. |
| `projectsData.ts` | **SEED_ONLY** | Seeds the project registry. Runtime authority is SQLite through `/api/projects`; live GitHub metadata is synchronized server-side. |
| `settingsData.ts` | **MIXED: SEED_ONLY + FALLBACK_REFERENCE** | Engineering defaults seed SQLite. Integration entries are non-secret fallback descriptions only; runtime status comes from `/api/status` and integration probes. |
| `stackData.ts` | **CURATED_REFERENCE** | Maintained engineering environment inventory. The UI explicitly classifies entries as Current, Learning, Experimental, or Retired. |
| `workflowsData.ts` | **CURATED_REFERENCE** | Structured operating procedures. They are not execution progress and do not imply that a workflow is currently running. |

No `src/data/` file is currently classified as a legitimate **LIVE** source.

## Current runtime authorities

| Domain | Authority |
| --- | --- |
| Project registry | SQLite → `/api/projects` |
| Project GitHub state | GitHub API → server sync → explicit LIVE/STALE/error snapshot on persisted project |
| Engineering Memory | SQLite → `/api/memory` |
| Activity / audit trail | SQLite → `/api/activity` |
| Prompt Library user content | SQLite → `/api/prompts` |
| AI experiment history | SQLite → `/api/lab/runs` |
| Application settings | SQLite → `/api/settings` |
| Integration status | Server runtime/integration probes → `/api/status` and `/api/integrations/test` |
| Canonical Harness identity/health | GitHub API via server Harness integration → `/api/harness/health` |
| Canonical Harness export | GitHub API via server Harness integration → `/api/harness/export` |
| Live AI execution | Server-side Gemini integration → `/api/ai/generate` |

## Invariants

1. A failed live fetch must not be replaced with sample values that appear current.
2. Last-known-good external data may be retained only when explicitly marked **STALE**.
3. Curated reference content must be visibly labeled when a user could confuse it with runtime state.
4. Seed data becomes non-authoritative immediately after it is copied into persistent storage.
5. Browser code must not receive privileged integration credentials.
6. New static datasets require an authority classification in this document before they are treated as product state.
