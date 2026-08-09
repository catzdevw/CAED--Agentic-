# Kikiam — Agentic Engineering Dashboard — Project Structure

This document maps the key files and directories in `Kikiam--Agentic-Engineering-Dashboard` and explains the responsibility of each entry.

## Directory & File Inventory

### `src/App.tsx`

- **Path:** `src/App.tsx`
- **Responsibility:** Top-level application coordinator managing active navigation section, selected project, command palette modal, toast notifications, and section routing.

### `src/types/index.ts`

- **Path:** `src/types/index.ts`
- **Responsibility:** Central TypeScript domain schema covering all 10 workspaces, sub-sections, statuses, verification gates, agents, workflows, lab, and memory records.

### `src/components/shell/Sidebar.tsx`

- **Path:** `src/components/shell/Sidebar.tsx`
- **Responsibility:** Primary left navigation rail switching across all 10 `NavigationSection` workspaces with active-state indicators.

### `src/components/shell/Header.tsx`

- **Path:** `src/components/shell/Header.tsx`
- **Responsibility:** Top bar displaying current workspace context, quick actions, and Command Palette trigger.

### `src/components/shell/CommandPalette.tsx`

- **Path:** `src/components/shell/CommandPalette.tsx`
- **Responsibility:** Keyboard-accessible global search and quick-jump palette across views, projects, and tools.

### `src/components/commandCenter/CommandCenterView.tsx`

- **Path:** `src/components/commandCenter/CommandCenterView.tsx`
- **Responsibility:** Real-time operational summary of active projects, agent status, verification gates, and recent activity.

### `src/components/projects/ProjectsListView.tsx`

- **Path:** `src/components/projects/ProjectsListView.tsx`
- **Responsibility:** Portfolio view listing managed projects from `INITIAL_PROJECTS` with status filtering and selection.

### `src/components/projects/ProjectDetailView.tsx`

- **Path:** `src/components/projects/ProjectDetailView.tsx`
- **Responsibility:** Deep-dive project workspace showing phases, slices, task checklists, and `VerificationGate` states.

### `src/components/harness/HarnessView.tsx`

- **Path:** `src/components/harness/HarnessView.tsx`
- **Responsibility:** Container routing across the 10 `HarnessSubSection` modules.

### `src/components/harness/HarnessOverview.tsx`

- **Path:** `src/components/harness/HarnessOverview.tsx`
- **Responsibility:** High-level summary of `HARNESS_METADATA`, maturity, and core contract.

### `src/components/harness/HarnessDoctrine.tsx`

- **Path:** `src/components/harness/HarnessDoctrine.tsx`
- **Responsibility:** Interactive viewer for `HARNESS_DOCTRINE_PILLARS` and non-negotiable engineering principles.

### `src/components/harness/HarnessLifecycle.tsx`

- **Path:** `src/components/harness/HarnessLifecycle.tsx`
- **Responsibility:** Stage-by-stage visualization of `HARNESS_LIFECYCLE_STAGES` from phase planning to gate promotion.

### `src/components/harness/HarnessRoles.tsx`

- **Path:** `src/components/harness/HarnessRoles.tsx`
- **Responsibility:** Definitions and boundaries of `HARNESS_ROLES` across planner, implementer, verifier, and reviewer roles.

### `src/components/harness/HarnessVerification.tsx`

- **Path:** `src/components/harness/HarnessVerification.tsx`
- **Responsibility:** Gate criteria and evidence inspection across Build, Tests, Runtime, Review, and Security gates.

### `src/components/harness/HarnessUIHarness.tsx`

- **Path:** `src/components/harness/HarnessUIHarness.tsx`
- **Responsibility:** UI governance specifications sourced from `HARNESS_UI_DOCTRINE`.

### `src/components/harness/HarnessExplorer.tsx`

- **Path:** `src/components/harness/HarnessExplorer.tsx`
- **Responsibility:** Interactive file browser over `HARNESS_FILES_EXPLORER` canonical documents.

### `src/components/harness/HarnessTools.tsx`

- **Path:** `src/components/harness/HarnessTools.tsx`
- **Responsibility:** Engineering tools and automation helpers integrated with the HARNESS.

### `src/components/harness/HarnessHealth.tsx`

- **Path:** `src/components/harness/HarnessHealth.tsx`
- **Responsibility:** Health indicators and compliance checks across projects and slices.

### `src/components/harness/HarnessExport.tsx`

- **Path:** `src/components/harness/HarnessExport.tsx`
- **Responsibility:** Exporting portable HARNESS bundles, checklists, and prompt context packs.

### `src/components/agents/AgentsView.tsx`

- **Path:** `src/components/agents/AgentsView.tsx`
- **Responsibility:** Four-tab workspace (`library`, `models`, `prompts`, `role-mapping`) backed by `AGENTS_LIBRARY`, `PROMPT_LIBRARY`, and `ROLE_MAPPINGS`.

### `src/components/workflows/WorkflowsView.tsx`

- **Path:** `src/components/workflows/WorkflowsView.tsx`
- **Responsibility:** Multi-agent workflow orchestrator visualizing `WORKFLOWS_LIBRARY` step chains and handoffs.

### `src/components/stack/EngineeringStackView.tsx`

- **Path:** `src/components/stack/EngineeringStackView.tsx`
- **Responsibility:** Technology radar and approved stack catalog powered by `STACK_CATEGORIES` and `ENGINEERING_STACK`.

### `src/components/knowledge/KnowledgeView.tsx`

- **Path:** `src/components/knowledge/KnowledgeView.tsx`
- **Responsibility:** Four-tab knowledge hub (`kikademy`, `notes`, `resources`, `research`) backed by `KIKADEMY_LEARNING_PATHS` and `ENGINEERING_RESOURCES`.

### `src/components/lab/LabView.tsx`

- **Path:** `src/components/lab/LabView.tsx`
- **Responsibility:** Four-tab experimentation lab (`experiments`, `evaluations`, `benchmarks`, `improvement-pipeline`) backed by `LAB_EXPERIMENTS` and `BENCHMARK_RUNS`.

### `src/components/memory/MemoryView.tsx`

- **Path:** `src/components/memory/MemoryView.tsx`
- **Responsibility:** Three-tab institutional memory viewer (`decisions`, `lessons`, `activity`) backed by `ENGINEERING_MEMORY` and `ACTIVITY_TIMELINE`.

### `src/components/settings/SettingsView.tsx`

- **Path:** `src/components/settings/SettingsView.tsx`
- **Responsibility:** Platform configuration and integration status view powered by `INTEGRATIONS_LIST` and `USER_ENGINEERING_DEFAULTS`.

### `src/components/common/`

- **Path:** `src/components/common/`
- **Responsibility:** Shared UI primitives: `EmptyState.tsx`, `StatusBadge.tsx`, and `Toast.tsx`.

### `src/data/`

- **Path:** `src/data/`
- **Responsibility:** Nine strongly typed data modules powering each dashboard workspace.
