import { AgentEntity, PromptTemplate, RoleMapping } from '../types';

export const AGENTS_LIBRARY: AgentEntity[] = [
  {
    id: 'agent-claude-code',
    name: 'Claude Code',
    provider: 'Anthropic',
    model: 'Claude 3.7 Sonnet (Hybrid Reasoning)',
    primaryUse: 'Primary bounded coding implementer, terminal execution, AST search, and tool-driven slice development.',
    strengths: [
      'Exceptional adherence to negative constraints and slice boundaries',
      'High tool-use reliability (file editing, test execution, git operations)',
      'Understands architectural intent without unauthorized refactoring',
    ],
    weaknesses: [
      'Can occasionally loop on complex compiler errors if bash output is noisy',
      'Requires strict prompt guardrails against editing out-of-boundary files',
    ],
    contextCapability: '200k tokens with 128k output reasoning',
    toolAccess: 'Native CLI, File System, Bash, Git, Ripgrep, Subprocess',
    harnessCompatibility: 'Optimal (Fully complies with KIKIAM Slice Contract)',
    recommendedRoles: ['Implementer', 'Architect'],
    knownFailurePatterns: [
      'Failure to run mobile viewport checks if not explicitly mandated in prompt',
      'Touching adjacent config files during dependency imports',
    ],
    lastEvaluated: '2026-09-24',
    status: 'ACTIVE',
  },
  {
    id: 'agent-claude-research',
    name: 'Claude 3.7 Sonnet (Thinking)',
    provider: 'Anthropic',
    model: 'claude-3-7-sonnet-20250219',
    primaryUse: 'Deep architectural decomposition, specification drafting, and edge-case investigation.',
    strengths: [
      'Superior reasoning transparency and step-by-step verification',
      'Surfaces hidden edge cases before code is written',
      'Strong adherence to KIKIAM Truth Hierarchy',
    ],
    weaknesses: [
      'Slightly slower time-to-first-token during extended thinking phases',
    ],
    contextCapability: '200k tokens',
    toolAccess: 'Web search, Workspace code inspection',
    harnessCompatibility: 'High',
    recommendedRoles: ['Researcher', 'Architect'],
    knownFailurePatterns: [
      'Tendency to over-engineer phase schemas if simplicity constraint is omitted',
    ],
    lastEvaluated: '2026-09-20',
    status: 'ACTIVE',
  },
  {
    id: 'agent-gemini-pro',
    name: 'Gemini 2.5 Pro',
    provider: 'Google',
    model: 'gemini-2.5-pro',
    primaryUse: 'Independent code review, multi-modal UI inspection, large codebase context digestion.',
    strengths: [
      'Massive 2M token context window allows ingesting entire monorepos',
      'Sharp visual critique when reviewing rendered UI snapshots',
      'Strong at finding subtle race conditions and memory leaks',
    ],
    weaknesses: [
      'Occasionally softer on strict negative constraints during pure code generation',
    ],
    contextCapability: '2,000,000 tokens',
    toolAccess: 'Grounding with Google Search, Code Execution, Function Calling',
    harnessCompatibility: 'High (Ideal for Independent Reviewer)',
    recommendedRoles: ['Reviewer', 'Researcher'],
    knownFailurePatterns: [
      'Can suggest hypothetical libraries that duplicate existing project utilities',
    ],
    lastEvaluated: '2026-09-22',
    status: 'ACTIVE',
  },
  {
    id: 'agent-chatgpt-o3',
    name: 'o3-mini / GPT-4o',
    provider: 'OpenAI',
    model: 'o3-mini (High Reasoning) / gpt-4o',
    primaryUse: 'Algorithmic optimization, complex SQL queries, database indexing, and regression analysis.',
    strengths: [
      'Fast mathematical and algorithmic deduction',
      'Strong SQL window functions and PostgreSQL CTE generation',
    ],
    weaknesses: [
      'Can invent files or directories if not provided an absolute repository tree',
      'Prone to generic AI slop styles (purple pill badges) in UI generation if not strictly governed',
    ],
    contextCapability: '128k tokens',
    toolAccess: 'Advanced Data Analysis, Python Sandbox, Web Search',
    harnessCompatibility: 'Moderate (Requires strict KIKIAM UI Harness prompt injection)',
    recommendedRoles: ['Researcher', 'Tester'],
    knownFailurePatterns: [
      'Defaulting to rounded-full badge pills and gradient text in UI components',
    ],
    lastEvaluated: '2026-09-18',
    status: 'ACTIVE',
  },
  {
    id: 'agent-local-deepseek',
    name: 'DeepSeek-R1 (Local / Ollama)',
    provider: 'Local Home Server',
    model: 'deepseek-r1:32b',
    primaryUse: 'Offline code refactoring, internal private documents, air-gapped sensitive audits.',
    strengths: [
      '100% data privacy with zero external API calls',
      'Zero token cost for long background evaluations',
    ],
    weaknesses: [
      'Hardware inference speed limited by local GPU memory (RTX 4090 / 24GB VRAM)',
      'Higher latency per token compared to hosted frontier APIs',
    ],
    contextCapability: '64k tokens',
    toolAccess: 'Ollama CLI, Local curl endpoint',
    harnessCompatibility: 'Moderate',
    recommendedRoles: ['Tester', 'Security & DevOps'],
    knownFailurePatterns: [
      'Struggles with very large multi-file diff parsing',
    ],
    lastEvaluated: '2026-09-12',
    status: 'EVALUATING',
  },
];

export const ROLE_MAPPINGS: RoleMapping[] = [
  {
    role: 'Researcher',
    purpose: 'Examine repository files, verify assumptions, audit dependencies without modifying code.',
    selectedAgent: 'Claude 3.7 Sonnet (Thinking)',
    evaluationBasis: 'EXP-019 proved Claude 3.7 surfaces 40% more architectural boundary hazards than alternatives.',
    confidence: 'High',
    fallbackAgent: 'Gemini 2.5 Pro',
    mandateNotes: 'Must output structured file inventory before any slice planning.',
  },
  {
    role: 'Architect',
    purpose: 'Decomposes phases into atomic slices (P#-S#), defines slice contracts and criteria.',
    selectedAgent: 'Claude 3.7 Sonnet (Thinking)',
    evaluationBasis: 'Highest fidelity in drafting bounded Slice Manifests without scope leakage.',
    confidence: 'High',
    fallbackAgent: 'o3-mini',
    mandateNotes: 'Explicitly enforce single-responsibility slices and rollback checkpoints.',
  },
  {
    role: 'Implementer',
    purpose: 'Executes code changes strictly inside the declared Slice File Manifest.',
    selectedAgent: 'Claude Code',
    evaluationBasis: 'Demonstrated 94% compliance with negative constraints and zero unsolicited file creations.',
    confidence: 'High',
    fallbackAgent: 'Claude 3.7 Sonnet',
    mandateNotes: 'Must reject edits outside declared manifest. Local build run required prior to handoff.',
  },
  {
    role: 'Tester',
    purpose: 'Executes test runners, boundary assertions, and terminal log verification.',
    selectedAgent: 'Tool-enabled Executor (Claude Code / Script)',
    evaluationBasis: 'Automated runner with direct exit code verification eliminates human confirmation bias.',
    confidence: 'High',
    fallbackAgent: 'o3-mini',
    mandateNotes: 'Must capture terminal output as Level 1 Truth evidence.',
  },
  {
    role: 'Independent Reviewer',
    purpose: 'Audits diff against slice manifest, verifies anti-slop rules, checks security invariants.',
    selectedAgent: 'Gemini 2.5 Pro',
    evaluationBasis: 'Different provider from Implementer guarantees impartial review and cross-model checks.',
    confidence: 'High',
    fallbackAgent: 'Claude 3.7 Sonnet',
    mandateNotes: 'Cannot be the same model instance that authored the code.',
  },
  {
    role: 'Security & DevOps',
    purpose: 'Verifies environment variables, RBAC guards, and deployment manifest integrity.',
    selectedAgent: 'Claude Code + Local Scanners',
    evaluationBasis: 'Strict regex scanning combined with LLM semantic secret leakage inspection.',
    confidence: 'Moderate',
    fallbackAgent: 'DeepSeek-R1 (Local)',
    mandateNotes: 'Mandatory human approval gate before any deployment push.',
  },
];

export const PROMPT_LIBRARY: PromptTemplate[] = [
  {
    id: 'prompt-harness-loader',
    title: 'KIKIAM Slice Implementer Loader',
    category: 'Harness Loaders',
    purpose: 'Initializes an agent as an Implementer governed strictly by KIKIAM Harness constraints.',
    compatibleAgent: 'Claude Code / Claude 3.7 Sonnet',
    prompt: `You are the IMPLEMENTER for Slice [SLICE_ID] of project [PROJECT_NAME].

GOVERNING DOCTRINE: KIKIAM HARNESS v2.4.0
- Human Authority: All architectural decisions and deletions require human confirmation.
- Scope Control: You may ONLY modify the following bounded files:
[BOUNDED_FILE_LIST]
Do NOT create, edit, rename, or touch ANY other file in the repository.

ACCEPTANCE CRITERIA:
[ACCEPTANCE_CRITERIA]

VERIFICATION REQUIREMENTS:
1. Ensure TypeScript compiles without errors (\`npm run build\` or \`npm run lint\`).
2. Implement unit tests for all new functions.
3. Adhere to the KIKIAM UI Harness: zero pill badges, tabular numerals, unboxed metadata.
4. Output your verification evidence before declaring completion.`,
    variables: ['[SLICE_ID]', '[PROJECT_NAME]', '[BOUNDED_FILE_LIST]', '[ACCEPTANCE_CRITERIA]'],
    relatedWorkflow: 'Frontend Development / Slice Execution',
    relatedProject: 'Talibon Intra-Office Portal',
    lastUpdated: '2026-09-24',
    performanceNotes: 'Zero reported scope violations across 14 consecutive runs when bounded file list is provided.',
  },
  {
    id: 'prompt-independent-reviewer',
    title: 'KIKIAM Independent Code & Scope Reviewer',
    category: 'Review',
    purpose: 'Directs an independent agent to audit a git diff against slice boundaries and UI doctrine.',
    compatibleAgent: 'Gemini 2.5 Pro / Claude 3.7',
    prompt: `You are the INDEPENDENT REVIEWER for Slice [SLICE_ID].
You did NOT author this code. Your duty is strict impartial verification.

INSPECT THE FOLLOWING ARTIFACTS:
- Declared Slice Manifest:
[DECLARED_MANIFEST]
- Actual Git Diff:
[GIT_DIFF]

AUDIT CHECKLIST:
1. SCOPE AUDIT: Did any modified file exist outside the declared manifest? (If yes -> REJECT)
2. UI HARNESS AUDIT: Are there any candy pill badges, // comment headers, or fake scorecards? (If yes -> REJECT)
3. TRUTH AUDIT: Are pass claims substantiated by actual terminal output?
4. SECURITY AUDIT: Are any hardcoded credentials or unvalidated inputs present?

Provide your verdict: ACCEPT or REVISE, accompanied by line-by-line evidence.`,
    variables: ['[SLICE_ID]', '[DECLARED_MANIFEST]', '[GIT_DIFF]'],
    relatedWorkflow: 'Code Review / Slice Verification',
    lastUpdated: '2026-09-22',
    performanceNotes: 'Consistently catches unannounced package.json modifications.',
  },
  {
    id: 'prompt-ui-harness-enforcer',
    title: 'KIKIAM UI Anti-Slop Component Prompt',
    category: 'UI',
    purpose: 'Enforces professional engineering console aesthetics and bans generic AI design tropes.',
    compatibleAgent: 'Claude Code / Claude 3.7 Sonnet',
    prompt: `Design and implement the UI component: [COMPONENT_NAME].

GOVERNING UI DOCTRINE (KIKIAM UI HARNESS):
1. ZERO PILLS: Do not use rounded-full badges or colored pill enclosures for metadata. Render metadata as unboxed text with typographic separators (e.g. "Phase 3 · P3-S2 · Implementing").
2. TYPOGRAPHY: All numbers, timestamps, and codes must use \`font-mono tabular-nums\`.
3. COLOR DISCIPLINE: 60% neutral canvas (#0a0a0a), 30% structural surfaces (#141414, border-neutral-800), 10% high-intent accent for active controls only. No neon cyan/magenta gradients.
4. SINGLE-LINE CONTROLS: All button text and tabs must be single line with \`whitespace-nowrap\` and \`truncate\`.
5. VIEWPORT RESPONSIVENESS: Clean scaling across 1440px desktop down to 375px mobile without breaking tables or hiding primary actions.
6. NO CODE COMMENT HEADERS: Do not use "// 01 HEADER" or ">_ TERMINAL". Use clean title-case headings.`,
    variables: ['[COMPONENT_NAME]'],
    relatedWorkflow: 'UI Development',
    relatedProject: 'Talibon Intra-Office Portal',
    lastUpdated: '2026-09-25',
    performanceNotes: 'Eliminates 100% of generic pill badge clutter.',
  },
  {
    id: 'prompt-bug-investigation',
    title: 'Root Cause & Failure Boundary Investigator',
    category: 'Debugging',
    purpose: 'Structured root cause analysis avoiding shotgun code editing.',
    compatibleAgent: 'Claude 3.7 Sonnet (Thinking)',
    prompt: `Investigate the reported bug: [BUG_DESCRIPTION] in repository [REPO_NAME].

RULES OF ENGAGEMENT:
1. DO NOT WRITE CODE YET.
2. Read relevant files, check error traces, reproduce the state mentally or via test.
3. Identify the EXACT line of failure and root mechanism.
4. Formulate the minimal bounded change required.
5. Provide a test case that fails now and will pass once fixed.`,
    variables: ['[BUG_DESCRIPTION]', '[REPO_NAME]'],
    relatedWorkflow: 'Bug Investigation',
    lastUpdated: '2026-09-19',
    performanceNotes: 'Prevents unnecessary wide refactorings during emergency bug fixes.',
  },
];
