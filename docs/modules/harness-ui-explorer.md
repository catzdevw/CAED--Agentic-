# UI Harness & File Explorer (`HarnessUIHarness`, `HarnessExplorer`)

**Repository:** `Kikiam--Agentic-Engineering-Dashboard`

## Overview

Inspecting `HARNESS_UI_DOCTRINE` rules and browsing canonical HARNESS files via `HARNESS_FILES_EXPLORER`.

## Responsibilities & Boundaries

- **Primary Ownership:** Owns the behaviors and conventions described under *UI Harness & File Explorer (`HarnessUIHarness`, `HarnessExplorer`)* within `Kikiam--Agentic-Engineering-Dashboard`.
- **Separation of Concerns:** Keeps its internal details decoupled from unrelated modules so changes remain traceable and safe to review.
- **Alignment:** Follows the repository's documented architecture (Interactive React 19 + TypeScript control plane for autonomous AI agents, KIKIAM HARNESS governance, workflows, knowledge, lab benchmarks, and engineering memory).

## Operational Flow

1. **Entry Context:** Triggered when a user, script, or upstream component invokes the `harness-ui-explorer` responsibility.
2. **Core Behavior:** Inspecting `HARNESS_UI_DOCTRINE` rules and browsing canonical HARNESS files via `HARNESS_FILES_EXPLORER`.
3. **Observable Outcome:** Produces predictable state, output, or artifacts aligned with `Kikiam--Agentic-Engineering-Dashboard` conventions.

## Verification Checklist

- [ ] Changes within `harness-ui-explorer` preserve existing interfaces and repository boundaries.
- [ ] Documentation in `docs/` matches the actual files and behavior in `Kikiam--Agentic-Engineering-Dashboard`.
- [ ] Relevant local verification commands succeed before merging or promoting changes.

## Data Contracts & State Shape

- Inputs and outputs for **UI Harness & File Explorer (`HarnessUIHarness`, `HarnessExplorer`)** follow the typed conventions of `Kikiam--Agentic-Engineering-Dashboard`.
- State transitions stay explicit and predictable to prevent hidden side effects across sibling modules.

## Edge Cases & Failure Handling

- Validate missing, empty, or malformed inputs before executing core `harness-ui-explorer` logic.
- Surface actionable, human-readable feedback when preconditions are not met.

## Integration Points & Dependencies

- Connects cleanly with adjacent modules in `Kikiam--Agentic-Engineering-Dashboard` without leaking internal implementation details.
- Any external service or library dependency should remain isolated behind a thin boundary.

## Extension & Evolution Notes

When extending **UI Harness & File Explorer (`HarnessUIHarness`, `HarnessExplorer`)**, preserve backward compatibility with existing `Kikiam--Agentic-Engineering-Dashboard` conventions and update this document alongside any structural or behavioral change.

## Design Rationale & Trade-Offs

- Favors clarity, traceability, and incremental evolution over premature abstraction.
- Keeps `harness-ui-explorer` aligned with the overall architecture of `Kikiam--Agentic-Engineering-Dashboard`.

## Debugging & Inspection Tips

- Trace inputs and rendered outputs step by step when diagnosing `harness-ui-explorer` behavior.
- Cross-check against the file map in `project-structure.md` and workflows in `how-it-works.md`.

## Security & Hygiene Notes

- Never embed credentials, tokens, or sensitive user records directly inside `harness-ui-explorer` source files.
- Enforce validation at module boundaries before persisting or transmitting data.

## Contributor Onboarding Notes

New contributors touching **UI Harness & File Explorer (`HarnessUIHarness`, `HarnessExplorer`)** should read `overview.md`, inspect the related paths in `project-structure.md`, and run the verification commands in `setup-and-development.md` first.
