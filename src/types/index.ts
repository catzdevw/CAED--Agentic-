export type NavigationSection =
  | 'command-center'
  | 'projects'
  | 'harness'
  | 'agents'
  | 'workflows'
  | 'stack'
  | 'knowledge'
  | 'lab'
  | 'memory'
  | 'settings';

export type HarnessSubSection =
  | 'overview'
  | 'doctrine'
  | 'lifecycle'
  | 'roles'
  | 'verification'
  | 'ui-harness'
  | 'explorer'
  | 'tools'
  | 'health'
  | 'export';

export type AgentSubSection = 'library' | 'models' | 'prompts' | 'role-mapping';
export type KnowledgeSubSection = 'kikademy' | 'notes' | 'resources' | 'research';
export type LabSubSection = 'experiments' | 'evaluations' | 'benchmarks' | 'improvement-pipeline';
export type MemorySubSection = 'decisions' | 'lessons' | 'activity';

// Verification status
export type GateStatus = 'PASS' | 'PENDING' | 'BLOCKED' | 'NOT_EVALUATED' | 'FAILED';
export type ProjectStatus = 'Active' | 'Planning' | 'Paused' | 'Completed' | 'Archived';
export type SliceStatus = 'PLANNING' | 'IMPLEMENTING' | 'VERIFYING' | 'REVIEW' | 'DONE' | 'BLOCKED';

export interface VerificationGate {
  name: string;
  type: 'Build' | 'Tests' | 'Runtime' | 'Review' | 'Security';
  status: GateStatus;
  evidenceRef?: string;
  notes?: string;
}

export interface TaskItem {
  id: string;
  title: string;
  completed: boolean;
  assignedRole: string;
  notes?: string;
}

export interface Slice {
  id: string;
  phaseId: string;
  title: string;
  objective: string;
  status: SliceStatus;
  assignedRole: string;
  assignedAgent: string;
  branch: string;
  latestCommit?: string;
  pullRequest?: string;
  acceptanceCriteria: string[];
  filesChanged: string[];
  tasks: TaskItem[];
  verification: {
    build: GateStatus;
    tests: GateStatus;
    runtime: GateStatus;
    review: GateStatus;
  };
  implementationEvidence?: string;
  runtimeEvidence?: string;
  reviewEvidence?: string;
  lessons?: string[];
  nextAction: string;
}

export interface Phase {
  id: string;
  number: number;
  title: string;
  description: string;
  status: 'COMPLETED' | 'IN_PROGRESS' | 'UPCOMING';
  slices: Slice[];
}

export interface Project {
  id: string;
  name: string;
  slug: string;
  description: string;
  status: ProjectStatus;
  repository: string;
  branch: string;
  latestCommit: string;
  pullRequest?: string;
  harnessVersion: string;
  activePhaseId: string;
  activeSliceId: string;
  stack: string[];
  blockers: string[];
  lastModified: string;
  phases: Phase[];
  architectureSummary: string;
  verificationState?: 'UNKNOWN' | 'PASS' | 'WARN' | 'FAIL';
  externalLinks?: Array<{ label: string; url: string }>;
  archivedAt?: string;
  repositoryStatus?: 'LIVE' | 'STALE' | 'NOT_CONFIGURED' | 'UNAVAILABLE' | 'AUTH_FAILED' | 'RATE_LIMITED' | 'ERROR';
  repositorySnapshot?: {
    defaultBranch: string;
    selectedBranch: string;
    headSha: string;
    commitMessage: string;
    aheadBy: number | null;
    behindBy: number | null;
    openPullRequests: Array<{ number: number; title: string; url: string; draft: boolean }>;
    workflow: null | {
      id: number;
      name: string;
      status: string;
      conclusion: string | null;
      url: string;
      createdAt: string;
    };
    syncedAt: string;
    stale?: boolean;
    error?: string;
  };
}

export interface HarnessFile {
  path: string;
  category: 'Doctrine' | 'Constitution' | 'Lifecycle' | 'Role' | 'UI' | 'Tooling' | 'Template';
  title: string;
  description: string;
  content: string;
}

export interface AgentEntity {
  id: string;
  name: string;
  provider: string;
  model: string;
  primaryUse: string;
  strengths: string[];
  weaknesses: string[];
  contextCapability: string;
  toolAccess: string;
  harnessCompatibility: string;
  recommendedRoles: string[];
  knownFailurePatterns: string[];
  lastEvaluated: string;
  status: 'ACTIVE' | 'EVALUATING' | 'RESERVE' | 'NOT_CONFIGURED';
}

export interface PromptTemplate {
  id: string;
  title: string;
  category: 'System Prompts' | 'Harness Loaders' | 'Architecture' | 'Implementation' | 'Debugging' | 'Review' | 'Testing' | 'UI' | 'Research';
  purpose: string;
  compatibleAgent: string;
  prompt: string;
  variables: string[];
  relatedWorkflow: string;
  relatedProject?: string;
  lastUpdated: string;
  performanceNotes: string;
  tags?: string[];
  version?: string;
  notes?: string;
  source?: 'SEED' | 'USER';
  createdAt?: string;
  updatedAt?: string;
}

export interface RoleMapping {
  role: string;
  purpose: string;
  selectedAgent: string;
  evaluationBasis: string;
  confidence: 'High' | 'Moderate' | 'Experimental';
  fallbackAgent: string;
  mandateNotes: string;
}

export interface WorkflowStep {
  id: number;
  name: string;
  role: string;
  purpose: string;
  input: string;
  output: string;
  requiredEvidence: string;
  gateCheck: string;
}

export interface WorkflowItem {
  id: string;
  name: string;
  category: string;
  purpose: string;
  whenToUse: string;
  prerequisites: string[];
  steps: WorkflowStep[];
  responsibleRoles: string[];
  requiredTools: string[];
  verification: string;
  evidence: string;
  failureHandling: string;
  relatedResources: string[];
}

export interface StackTechnology {
  id: string;
  name: string;
  category: string;
  purpose: string;
  currentSkillLevel: 'Proficient' | 'Active Study' | 'Evaluating' | 'Core Standard';
  status: 'In Active Use' | 'Standard' | 'Experimental' | 'Archived';
  usedInProjects: string[];
  associatedTools: string[];
  coreConcepts: string[];
  notes: string;
  experiments?: string;
  lessonsLearned?: string;
  relatedWorkflows: string[];
}

export interface KikademyLesson {
  id: string;
  title: string;
  duration: string;
  completed: boolean;
  summary: string;
  practicalTask?: string;
}

export interface KikademyModule {
  id: string;
  title: string;
  description: string;
  lessons: KikademyLesson[];
}

export interface LearningPath {
  id: string;
  title: string;
  category: string;
  description: string;
  level: 'Foundational' | 'Intermediate' | 'Advanced' | 'Mastery';
  modules: KikademyModule[];
  relatedProjects: string[];
}

export interface ResourceItem {
  id: string;
  title: string;
  url: string;
  category: 'Documentation' | 'Research Papers' | 'GitHub Repositories' | 'Engineering Blogs' | 'Books' | 'Tools' | 'Reference Architectures';
  whyItMatters: string;
  notes: string;
  priority: 'Critical' | 'High' | 'Normal';
  status: 'Studied' | 'To Review' | 'Reference';
  relatedTopics: string[];
  relatedProjects: string[];
  lastReviewed: string;
}

export interface LabExperiment {
  id: string;
  code: string;
  title: string;
  question: string;
  hypothesis: string;
  models: string[];
  tools: string[];
  repository: string;
  method: string;
  inputs: string;
  execution: string;
  results: string;
  failures: string[];
  evidence: string;
  conclusion: string;
  followUp: string;
  harnessProposal?: {
    proposedChange: string;
    targetSection: string;
    approvalStatus: 'PROPOSED' | 'PENDING_HUMAN_REVIEW' | 'APPROVED' | 'REJECTED';
    humanDecisionNotes?: string;
  };
  status: 'CONCLUDED' | 'IN_PROGRESS' | 'PLANNED';
  isSampleData: boolean;
}

export interface AiExperimentRun {
  id: string;
  model: string;
  systemInstruction: string;
  prompt: string;
  output: string;
  status: 'PASS' | 'ERROR';
  durationMs: number;
  createdAt: string;
  error?: string;
}

export interface BenchmarkRun {
  runId: string;
  agent: string;
  model: string;
  task: string;
  repository: string;
  harnessVersion: string;
  started: string;
  completed: string;
  result: 'PASS' | 'PARTIAL' | 'FAIL';
  tests: string;
  runtime: string;
  scopeViolations: number;
  securityFindings: number;
  humanInterventions: number;
  tokenUsage?: string;
  cost?: string;
  evidence: string;
  notes: string;
  isSampleData: boolean;
}

export interface MemoryRecord {
  id: string;
  type: 'DECISION' | 'LESSON' | 'DISCOVERY' | 'FAILURE' | 'INCIDENT';
  title: string;
  problem: string;
  rootCause?: string;
  resolution: string;
  affectedProject: string;
  evidence: string;
  promotedToHarness: boolean;
  harnessVersion?: string;
  date: string;
  relatedEntities: string[];
  preventativeInvariant?: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface ActivityEvent {
  id: string;
  timestamp: string;
  type: string;
  project: string;
  subject?: string;
  description: string;
  evidence: string;
  actor: string;
  metadata?: Record<string, unknown>;
  isSampleData: boolean;
}

export interface EngineeringSettings {
  practitionerName: string;
  role: string;
  governingHarness: string;
  defaultImplementer: string;
  defaultArchitect: string;
  defaultIndependentReviewer: string;
  defaultResearchAgent: string;
  enforceScopeGate: boolean;
  requireEvidenceArtifacts: boolean;
  themeMode: string;
  tabularFiguresOnly: boolean;
  commandPaletteShortcut: string;
}

export interface ProjectSyncResult {
  projectId: string;
  project: string;
  repository: string;
  status: 'SYNCED' | 'SKIPPED' | 'FAILED';
  detail: string;
}

export interface IntegrationStatus {
  id: string;
  name: string;
  category: string;
  status: 'CONNECTED' | 'NOT_CONNECTED' | 'CONFIGURATION_REQUIRED' | 'UNAVAILABLE';
  description: string;
  details: string;
  targetEndpoint?: string;
  lastChecked?: string;
}
