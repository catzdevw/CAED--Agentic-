# Kikiam — Agentic Engineering Dashboard — Troubleshooting

Common setup, toolchain, and workflow issues encountered when working with `Kikiam--Agentic-Engineering-Dashboard`.

## Toolchain & Dependency Issues

- **Version mismatch:** Verify your local runtime matches the stack requirements (React 19, TypeScript 5.8, Vite 8, Tailwind CSS v4, Lucide React, Motion (Framer Motion), `@google/genai` SDK, Express 4).
- **Stale install state:** Reinstall dependencies cleanly if lockfile or workspace resolution fails.

## Branch & Repository Sync

- Always run `git status` and check active branch tracking before pushing changes.
- Inspect `git diff` prior to committing to ensure only intended files are modified.
