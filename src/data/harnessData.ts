import { HarnessFile } from '../types';

export const HARNESS_METADATA = {
  name: 'KIKIAM Harness Engine',
  version: 'v2.4.0-governing',
  repository: 'https://github.com/kyumw3b/Kikiam-Harness-Engine.git',
  branch: 'main',
  fingerprint: 'kh-7f41d9a-2026-gov',
  validationStatus: 'VALIDATED_CANONICAL',
  lastUpdated: '2026-09-24',
  artifactCount: 18,
};

export const HARNESS_DOCTRINE_PILLARS = [
  {
    id: 'human-authority',
    title: 'Human Authority',
    principle: 'All non-trivial engineering changes require explicit human authorization.',
    doctrine:
      'Agents advise, investigate, write, and verify, but human authority governs scope, architectural changes, production deployments, and promotions into doctrine. Agents never operate with unverified autonomy.',
    invariants: [
      'No autonomous commits to protected branches without human slice sign-off',
      'No deletion of historical records or migrations without confirmation',
      'Architectural deviations must be surfaced as explicit decision requests',
      'Human can interrupt, rollback, or invalidate agent runs at any stage',
    ],
  },
  {
    id: 'scope-control',
    title: 'Scope Control',
    principle: 'Changes must be bounded strictly to the assigned slice contract.',
    doctrine:
      'Uncontrolled file modifications ("scope creep") are the primary failure mode of agentic coding. An agent assigned to slice P3-S2 must only touch files specified in the slice boundary. Cross-component refactorings are prohibited unless an explicit exception record is signed.',
    invariants: [
      'Only modified files listed in the slice manifest are acceptable in PR diff',
      'No unsolicited dependency installations or configuration alterations',
      'No renaming or moving unrelated directories',
      'Strict rollback if diff touches out-of-boundary code',
    ],
  },
  {
    id: 'truth-hierarchy',
    title: 'Truth Hierarchy',
    principle: 'When conflicting claims exist, concrete runtime evidence overrides assumptions.',
    doctrine:
      'Agent self-assessments ("Everything is working!") are lowest priority. The governing order of truth is strictly enforced in all decisions.',
    invariants: [
      'Level 1: Runtime & Execution Evidence (terminal logs, HTTP status, DOM inspect)',
      'Level 2: Executable Repository (actual code, build scripts, tests)',
      'Level 3: Approved Specification & Slice Contract',
      'Level 4: Planning Notes & Architecture Sketches',
      'Level 5: Model Assumption / Unverified LLM Claims',
    ],
  },
  {
    id: 'evidence-based',
    title: 'Evidence-Based Engineering',
    principle: 'A feature is not done because code was written; it is done when evidence proves it works.',
    doctrine:
      'Every slice must deliver four verifiable gates of evidence before acceptance: Compilation/Build proof, Automated Test execution, Runtime/Browser verification, and Independent Review.',
    invariants: [
      'Every verification gate must have a tangible artifact (terminal output, snapshot, test run)',
      'Self-attestation by the implementing agent is inadmissible as review evidence',
      'Negative tests (error boundary, bad input) are mandatory proof',
    ],
  },
  {
    id: 'bounded-slices',
    title: 'Phased & Slice-Based Execution',
    principle: 'Engineering problems must be decomposed into inspectable slices.',
    doctrine:
      'Large ambiguous tasks trigger catastrophic agent hallucinations. Break phases into atomic slices (P#-S#). Each slice contains distinct inputs, acceptance criteria, bounded file list, and verification gates.',
    invariants: [
      'Slice execution time target: 15 to 45 minutes of bounded work',
      'Maximum changed files per slice: typically 3 to 7 files',
      'Each slice leaves the repository in a green, buildable, deployable state',
    ],
  },
  {
    id: 'continuous-improvement',
    title: 'Continuous Improvement',
    principle: 'Failures are recorded to strengthen harness rules and prompt contracts.',
    doctrine:
      'When an agent violates scope or produces an incident, record the root cause in Engineering Memory and submit a formal Harness Proposal. Only humans approve promotions into governing doctrine.',
    invariants: [
      'Incident -> Root Cause -> Lesson -> Harness Rule Proposal -> Human Signoff -> Upgraded Doctrine',
      'Doctrine is living, but modifications are audit-trailed and deliberate',
    ],
  },
];

export const HARNESS_LIFECYCLE_STAGES = [
  {
    stage: '01. Understand',
    purpose: 'Digest user brief, system constraints, existing architecture, and human goals.',
    role: 'Researcher / Architect',
    input: 'User prompt, repository context, open issues',
    output: 'Problem brief, boundaries, ambiguity list',
    requiredEvidence: 'Clarification notes, constraint checklist',
    gate: 'Scope Acceptance Gate',
  },
  {
    stage: '02. Specify',
    purpose: 'Draft explicit requirements, acceptance criteria, and non-goals.',
    role: 'Architect',
    input: 'Problem brief, existing schemas, UI harness',
    output: 'Phase & Slice Contract (P#-S#), Acceptance criteria list',
    requiredEvidence: 'Written slice contract with bounded file targets',
    gate: 'Specification Gate',
  },
  {
    stage: '03. Investigate',
    purpose: 'Inspect real repository files, verify assumptions, audit dependencies.',
    role: 'Researcher / Implementer',
    input: 'Target codebase, AST/files, database schemas',
    output: 'File inventory, existing patterns, risk register',
    requiredEvidence: 'Verified file paths, API contracts check',
    gate: 'Truth Verification Gate',
  },
  {
    stage: '04. Plan',
    purpose: 'Break slice into atomic tasks and define verification checklist.',
    role: 'Architect',
    input: 'Slice contract, file inventory',
    output: 'Ordered task sequence, test plan, rollback strategy',
    requiredEvidence: 'Task sequence document, test stubs',
    gate: 'Plan Review Gate',
  },
  {
    stage: '05. Execute',
    purpose: 'Implement code strictly within the defined slice boundary.',
    role: 'Implementer',
    input: 'Slice plan, bounded files, prompt template',
    output: 'Committed code edits, unit test implementations',
    requiredEvidence: 'Git diff confined strictly to slice manifest',
    gate: 'Scope Compliance Gate',
  },
  {
    stage: '06. Verify',
    purpose: 'Execute real compilation, test suites, and interactive runtime checks.',
    role: 'Tester / Implementer',
    input: 'Changed codebase, test runners, local server',
    output: 'Build log, test results, runtime console/network log',
    requiredEvidence: 'Green build log, passing test report, terminal proof',
    gate: 'Verification Gate (Build + Test + Run)',
  },
  {
    stage: '07. Review',
    purpose: 'Independent code review for anti-patterns, security, and harness compliance.',
    role: 'Independent Reviewer',
    input: 'Git diff, test output, slice acceptance criteria',
    output: 'Review comments, security audit check, acceptance verdict',
    requiredEvidence: 'Review checklist signed by independent agent or human',
    gate: 'Reviewer Sign-off Gate',
  },
  {
    stage: '08. Deliver',
    purpose: 'Stage pull request, merge into branch, and document changes.',
    role: 'DevOps / Architect',
    input: 'Approved PR, passing CI',
    output: 'Merged commit, changelog entry',
    requiredEvidence: 'PR link, green CI run, clean git tree',
    gate: 'Delivery Gate',
  },
  {
    stage: '09. Learn',
    purpose: 'Capture lessons, failures, and propose harness refinements.',
    role: 'Architect / Human Engineer',
    input: 'Slice execution logs, review feedback, runtime friction points',
    output: 'Memory record, harness improvement proposal',
    requiredEvidence: 'Lesson entry in Engineering Memory',
    gate: 'Continuous Improvement Gate',
  },
];

export const HARNESS_ROLES = [
  {
    role: 'Researcher',
    purpose: 'Investigates existing code, libraries, constraints, and external APIs.',
    responsibilities: [
      'Read files, inspect configs, analyze schemas before code is touched',
      'Surface hidden dependencies and breaking risks',
      'Audit external documentation without making code changes',
    ],
    mustDo: ['Reference real file paths', 'Document existing conventions', 'Flag uncertainty explicitly'],
    mustNotDo: ['Do not edit files', 'Do not make architectural commitments', 'Do not assume API behavior without proof'],
    inputs: ['Repository context', 'User request', 'System constraints'],
    outputs: ['Investigation notes', 'File inventory', 'Dependency tree'],
    handoffContract: 'Delivers factual discovery notes to Architect.',
    recommendedAgent: 'Claude 3.7 Sonnet / ChatGPT Research',
  },
  {
    role: 'Architect',
    purpose: 'Defines phase/slice boundaries, contracts, data schemas, and design constraints.',
    responsibilities: [
      'Decompose complex requirements into atomic slices (P#-S#)',
      'Set explicit acceptance criteria and file boundaries for each slice',
      'Ensure alignment with Truth Hierarchy and KIKIAM UI Harness',
    ],
    mustDo: ['Enforce single-responsibility slices', 'Set clear rollback checkpoints', 'Review cross-boundary proposals'],
    mustNotDo: ['Do not write implementation details inside specification', 'Do not combine backend and UI redesign in one slice'],
    inputs: ['Investigation notes', 'System objectives'],
    outputs: ['Phase roadmap', 'Slice contracts', 'Acceptance checklists'],
    handoffContract: 'Delivers frozen Slice Contract to Implementer.',
    recommendedAgent: 'Claude 3.7 Sonnet (Thinking) / o3-mini',
  },
  {
    role: 'Implementer',
    purpose: 'Writes code strictly bounded by the assigned slice specification.',
    responsibilities: [
      'Write clean, typed, modular code adhering to the slice file manifest',
      'Implement unit and integration tests alongside business logic',
      'Never touch files outside the assigned scope',
    ],
    mustDo: ['Adhere strictly to project styling and TypeScript standards', 'Run compiler locally during edits', 'Keep diff minimal'],
    mustNotDo: ['Do not refactor unassigned files', 'Do not introduce unvetted libraries', 'Do not alter global configs'],
    inputs: ['Slice Contract', 'Design Intent', 'Target files'],
    outputs: ['Git diff', 'Passing local build', 'Execution notes'],
    handoffContract: 'Delivers Git diff and local build evidence to Tester and Reviewer.',
    recommendedAgent: 'Claude Code / Codex / Cursor Agent',
  },
  {
    role: 'Tester',
    purpose: 'Validates code execution, edge cases, negative flows, and runtime integrity.',
    responsibilities: [
      'Execute automated test suites and verify exit codes',
      'Simulate edge cases, invalid payloads, and boundary conditions',
      'Capture terminal logs and runtime network/console evidence',
    ],
    mustDo: ['Run real commands', 'Check error boundaries', 'Verify mobile/responsive states when testing UI'],
    mustNotDo: ['Do not mark tests PASS without running them', 'Do not mute failing tests'],
    inputs: ['Implemented code', 'Slice acceptance criteria'],
    outputs: ['Test run logs', 'Runtime verification reports', 'Bug defects'],
    handoffContract: 'Delivers test execution evidence to Reviewer.',
    recommendedAgent: 'Tool-enabled Executor / Pytest / Playwright runner',
  },
  {
    role: 'Reviewer',
    purpose: 'Independent gatekeeper auditing code quality, security, and harness compliance.',
    responsibilities: [
      'Verify diff against slice file manifest (Scope Audit)',
      'Check for anti-patterns, hardcoded secrets, and UI Harness violations',
      'Ensure that truth claims are backed by actual logs',
    ],
    mustDo: ['Reject PRs with out-of-boundary diffs', 'Audit accessibility and contrast', 'Enforce human sign-off'],
    mustNotDo: ['Must not be the same agent persona as the Implementer', 'Must not rubber-stamp without diff inspection'],
    inputs: ['Git diff', 'Test evidence', 'Slice contract'],
    outputs: ['Review verdict (PASS / REVISE)', 'Compliance audit sheet'],
    handoffContract: 'Delivers signed review to Human Authority.',
    recommendedAgent: 'Independent Reviewer Agent / Gemini 2.5 Pro',
  },
  {
    role: 'Security & DevOps',
    purpose: 'Guards deployment integrity, environment secrets, and OWASP invariants.',
    responsibilities: [
      'Audit environment variables and credential leakage',
      'Verify RBAC permissions and input sanitization',
      'Manage CI/CD builds and rollback mechanisms',
    ],
    mustDo: ['Never expose API keys in client-side code', 'Validate token expiry and CORS rules'],
    mustNotDo: ['Do not bypass security checks for speed', 'Do not grant wildcard Firestore/SQL rules'],
    inputs: ['Infrastructure config', 'Dependency graph', 'API proxies'],
    outputs: ['Security scan log', 'Deployment manifest'],
    handoffContract: 'Delivers deployment readiness report to Human Authority.',
    recommendedAgent: 'Security Auditor / GitHub Actions Bot',
  },
];

export const HARNESS_UI_DOCTRINE = {
  title: 'KIKIAM UI Harness Doctrine',
  version: 'v1.4.2',
  coreTenet: 'Interfaces are precision engineering tools. Clarity, hierarchy, and density trump decoration.',
  antiSlopRules: [
    {
      rule: 'No Candy Badges or Static Pill Enclosures',
      description: 'Never wrap static metadata (status, tags, dates) in rounded pill capsules. Use unboxed text with subtle typographic separators (· or /).',
    },
    {
      rule: 'No Fake Scoreboards or Innovation Cockpits',
      description: 'Prohibit arbitrary single-number scores (e.g. "94/100 INNOVATION SCORE") unless grounded in real computed formula with inspectable inputs.',
    },
    {
      rule: 'No Code-Comment Headers or Mechanical Prefixes',
      description: 'Never prefix section titles with // 01_SECTION or >_ TERMINAL_HEADER. Use natural, human editorial typography.',
    },
    {
      rule: 'No Bottom Telemetry Footers',
      description: 'No pinned status tickers boasting fake background worker threads or fake ping times. Keep footers purposeful.',
    },
    {
      rule: 'No Neon Cyan/Purple Gradients or Glassmorphism',
      description: 'Use calibrated 60-30-10 neutrals: neutral slate canvas, hairline structural borders, high-intent accent for active controls only.',
    },
    {
      rule: 'Tabular Figures for All Numerals',
      description: 'Numbers in tables, metrics, IDs, and financial counts must use font-mono tabular-nums to prevent visual jitter.',
    },
  ],
  sliceContractRequirements: [
    'Viewport verification across 1440px desktop, 1024px laptop, 768px tablet, 375px mobile',
    'State completeness: Populated state, Empty state, Loading state, Error/Retry state',
    'Design Intent Contract: explicitly defines typography scale, spacing rhythm, and interaction latency budget (<=200ms)',
    'UI Exception Record: required whenever modifying shared component library or layout geometry outside the slice',
  ],
};

export const HARNESS_FILES_EXPLORER: HarnessFile[] = [
  {
    path: '.kikiam/doctrine/CONSTITUTION.md',
    category: 'Constitution',
    title: 'KIKIAM Governing Constitution',
    description: 'Supreme engineering invariants governing all automated and human actions.',
    content: `# KIKIAM GOVERNING CONSTITUTION
Version: 2.4.0
Status: ACTIVE_INVARIANT

## 1. PRINCIPLE OF HUMAN AUTHORITY
1.1 No agent possesses unilateral authority to merge code to production or alter doctrine.
1.2 Human approval is required at every Phase Boundary and Slice Delivery.
1.3 In the event of ambiguity, agents must halt and request human clarification.

## 2. TRUTH HIERARCHY
1. Level 1: Runtime execution evidence (HTTP logs, exit codes, DOM inspection).
2. Level 2: Executable repository (working build, passing test suite).
3. Level 3: Approved specification & slice contract.
4. Level 4: Planning notes & discussions.
5. Level 5: Model assumptions & conversational claims.

## 3. SCOPE CONTROL
3.1 Changes must strictly touch only the files listed in the Slice File Manifest.
3.2 Any out-of-boundary file modification triggers an immediate review block.
3.3 No unsolicited package installations or global configuration edits.`,
  },
  {
    path: '.kikiam/contracts/SLICE_CONTRACT_TEMPLATE.md',
    category: 'Template',
    title: 'Slice Contract Template',
    description: 'The standard contract defining scope, criteria, and evidence for slice P#-S#.',
    content: `# SLICE CONTRACT: [PROJECT_CODE]-[PHASE]-[SLICE]
Date: [YYYY-MM-DD]
Assigned Role: Implementer
Assigned Agent: [Agent Name]
Supervising Human: Jhayr

## 1. OBJECTIVE
[Concise 2-3 sentence statement of exact capability to deliver]

## 2. BOUNDED FILE MANIFEST
- [ ] src/components/...
- [ ] src/types/...
- [ ] src/tests/...
(Any file modified outside this list is considered an unauthorized scope violation)

## 3. ACCEPTANCE CRITERIA
1. [Criterion 1]
2. [Criterion 2]
3. [Criterion 3]

## 4. VERIFICATION EVIDENCE GATES
- Build Gate: \`npm run build\` passes with exit code 0
- Test Gate: Unit tests covering happy and edge paths
- Runtime Gate: Interactive browser verification at 1440px and 375px
- Review Gate: Independent review check signed off`,
  },
  {
    path: '.kikiam/doctrine/UI_HARNESS_SPEC.md',
    category: 'UI',
    title: 'UI Harness Specification & Anti-Slop Discipline',
    description: 'Design rules for engineering consoles, dashboards, and developer workspaces.',
    content: `# KIKIAM UI HARNESS SPECIFICATION
Version: 1.4.2

### A. Zero-Pill & Metadata Discipline
- Metadata must never be enclosed in candy-colored pills.
- Render timestamps, tags, and statuses with subtle separators: \`Phase 3 · P3-S2 · Implementing\`
- Interactive segmented controls are functional buttons, not decorative tags.

### B. Typography & Spatial Presence
- Primary UI: High-legibility technical sans-serif.
- Data & Telemetry: Strictly tabular figures (\`font-mono tabular-nums\`).
- Spacing: 4px, 8px, 12px, 16px, 24px, 32px scale.

### C. State Handling
- Every screen must explicitly define:
  1. Populated state
  2. Empty state (with actionable button)
  3. Loading state (geometric skeleton)
  4. Error state (actionable diagnosis)`,
  },
  {
    path: '.kikiam/roles/ROLE_DEFINITIONS.md',
    category: 'Role',
    title: 'Engineering Role Mandates',
    description: 'Role separation, responsibilities, input/output contracts, and anti-patterns.',
    content: `# KIKIAM ENGINEERING ROLES
1. RESEARCHER: Explores repo, reads files, inspects dependencies. Never writes code.
2. ARCHITECT: Decomposes tasks into bounded slices, defines acceptance criteria.
3. IMPLEMENTER: Writes code within the slice file boundary.
4. TESTER: Runs automated test suites and captures terminal evidence.
5. REVIEWER: Independent auditor checking scope compliance, security, and quality.
6. SECURITY / DEVOPS: Audits environment variables, permissions, and deployment readiness.`,
  },
  {
    path: '.kikiam/lifecycle/LIFECYCLE_STAGES.md',
    category: 'Lifecycle',
    title: 'Canonical 9-Stage Lifecycle',
    description: 'Understand -> Specify -> Investigate -> Plan -> Execute -> Verify -> Review -> Deliver -> Learn.',
    content: `# THE KIKIAM 9-STAGE LIFECYCLE
1. UNDERSTAND: Absorb goals, boundary conditions, and constraints.
2. SPECIFY: Draft slice contracts with testable acceptance criteria.
3. INVESTIGATE: Verify repository files, AST, and schemas.
4. PLAN: Break into atomic subtasks.
5. EXECUTE: Implement code changes within slice boundary.
6. VERIFY: Compile, test, and perform runtime inspection.
7. REVIEW: Independent diff audit and security check.
8. DELIVER: Stage PR, merge, and verify integration.
9. LEARN: Record lessons and propose harness improvements.`,
  },
  {
    path: '.kikiam/verification/VERIFICATION_GATES.md',
    category: 'Doctrine',
    title: 'Verification Gates Protocol',
    description: 'Rules for evidence collection, gate checks, and human sign-off.',
    content: `# VERIFICATION GATES PROTOCOL
Every engineering slice must clear four gates:
1. BUILD GATE: Zero compilation errors, clean TypeScript build.
2. TEST GATE: Passing automated tests with real assertions.
3. RUNTIME GATE: Observed behavior in active execution environment.
4. REVIEW GATE: Scope audit confirming no extraneous file diffs.

No gate can be bypassed without an explicit human waiver.`,
  },
];
