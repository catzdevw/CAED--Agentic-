# Kikiam — Agentic Engineering Dashboard — Testing & Verification

This guide summarizes how to validate changes in `Kikiam--Agentic-Engineering-Dashboard` before committing or opening a pull request.

## Pre-Commit Verification Checklist

- Confirm all modified files belong to the intended scope.
- Verify no local secrets (`.env`, keystores, private credentials) are staged.
- Run the repository's baseline check/build commands documented in `setup-and-development.md`.

## Documentation Accuracy Audit

Whenever files, scripts, or module boundaries change in `Kikiam--Agentic-Engineering-Dashboard`, update the corresponding files under `docs/` so onboarding engineers and AI assistants always read current repository truth.
