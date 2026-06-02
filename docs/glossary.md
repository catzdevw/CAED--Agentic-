# Kikiam — Agentic Engineering Dashboard — Glossary

Key domain and architecture terms referenced across `Kikiam--Agentic-Engineering-Dashboard`.

## Application Shell (`Sidebar`, `Header`, `CommandPalette`)

How `src/App.tsx` composes the persistent sidebar rail, contextual header, global keyboard command palette, and toast feedback layer.

## Command Center (`CommandCenterView.tsx`)

Executive operational view aggregating active projects, current slice progress, gate health, agent activity, and rapid navigation shortcuts.

## Projects Workspace (`ProjectsListView` & `ProjectDetailView`)

Tracking project status (`Active`, `Planning`, `Paused`, `Completed`, `Archived`), hierarchical `Phase` -> `Slice` -> `TaskItem` breakdown, and gate sign-offs.

## Harness Overview & Doctrine (`HarnessOverview`, `HarnessDoctrine`)

Presenting `HARNESS_METADATA` and `HARNESS_DOCTRINE_PILLARS` so every engineer and agent operates from the same architectural contract.

## Harness Lifecycle & Roles (`HarnessLifecycle`, `HarnessRoles`)

Visualizing `HARNESS_LIFECYCLE_STAGES` and explicit `HARNESS_ROLES` accountability boundaries.

## Harness Verification & Health (`HarnessVerification`, `HarnessHealth`)

Tracking `VerificationGate` types (`Build`, `Tests`, `Runtime`, `Review`, `Security`) and diagnosing compliance across active projects.
