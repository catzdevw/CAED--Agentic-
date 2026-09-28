import React, { useEffect, useRef, useState } from 'react';
import {
  NavigationSection,
  HarnessSubSection,
  AgentSubSection,
  KnowledgeSubSection,
  LabSubSection,
  MemorySubSection,
} from '../../types';
import {
  Home,
  FolderGit2,
  Cpu,
  Bot,
  Workflow,
  Layers,
  BookOpen,
  FlaskConical,
  History,
  Settings,
  ChevronDown,
  ChevronRight,
  ShieldCheck,
  X,
} from 'lucide-react';

interface SidebarProps {
  activeSection: NavigationSection;
  onSelectSection: (section: NavigationSection) => void;
  activeHarnessSub: HarnessSubSection;
  onSelectHarnessSub: (sub: HarnessSubSection) => void;
  activeAgentSub: AgentSubSection;
  onSelectAgentSub: (sub: AgentSubSection) => void;
  activeKnowledgeSub: KnowledgeSubSection;
  onSelectKnowledgeSub: (sub: KnowledgeSubSection) => void;
  activeLabSub: LabSubSection;
  onSelectLabSub: (sub: LabSubSection) => void;
  activeMemorySub: MemorySubSection;
  onSelectMemorySub: (sub: MemorySubSection) => void;
  isMobileOpen: boolean;
  projectCount: number;
  onCloseMobile: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({
  activeSection,
  onSelectSection,
  activeHarnessSub,
  onSelectHarnessSub,
  activeAgentSub,
  onSelectAgentSub,
  activeKnowledgeSub,
  onSelectKnowledgeSub,
  activeLabSub,
  onSelectLabSub,
  activeMemorySub,
  onSelectMemorySub,
  isMobileOpen,
  projectCount,
  onCloseMobile,
}) => {
  // Collapsible accordion state for hierarchical items
  const [harnessOpen, setHarnessOpen] = useState(true);
  const [agentsOpen, setAgentsOpen] = useState(false);
  const [knowledgeOpen, setKnowledgeOpen] = useState(false);
  const [labOpen, setLabOpen] = useState(false);
  const [memoryOpen, setMemoryOpen] = useState(false);
  const [isDesktop, setIsDesktop] = useState(true);
  const sidebarRef = useRef<HTMLElement>(null);
  const previousFocusRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    const media = window.matchMedia('(min-width: 1024px)');
    const update = () => setIsDesktop(media.matches);
    update();
    media.addEventListener('change', update);
    return () => media.removeEventListener('change', update);
  }, []);

  useEffect(() => {
    if (isDesktop || !isMobileOpen) return;

    previousFocusRef.current =
      document.activeElement instanceof HTMLElement ? document.activeElement : null;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const sidebar = sidebarRef.current;
    const focusable = () =>
      sidebar
        ? Array.from(
            sidebar.querySelectorAll<HTMLElement>(
              'button:not([disabled]), a[href], input:not([disabled]), select:not([disabled]), [tabindex]:not([tabindex="-1"])'
            )
          )
        : [];

    window.setTimeout(() => focusable()[0]?.focus(), 0);

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        onCloseMobile();
        return;
      }

      if (event.key !== 'Tab') return;
      const items = focusable();
      if (items.length === 0) return;

      const first = items[0];
      const last = items[items.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = previousOverflow;
      previousFocusRef.current?.focus();
    };
  }, [isDesktop, isMobileOpen, onCloseMobile]);

  const handleNavClick = (section: NavigationSection) => {
    onSelectSection(section);
    if (section === 'harness') setHarnessOpen(true);
    if (section === 'agents') setAgentsOpen(true);
    if (section === 'knowledge') setKnowledgeOpen(true);
    if (section === 'lab') setLabOpen(true);
    if (section === 'memory') setMemoryOpen(true);
    onCloseMobile();
  };

  return (
    <>
      {/* Mobile Backdrop */}
      {isMobileOpen && (
        <div
          onClick={onCloseMobile}
          className="fixed inset-0 bg-black/70 backdrop-blur-sm z-40 lg:hidden"
          aria-hidden="true"
        />
      )}

      {/* Sidebar Container */}
      <aside
        ref={sidebarRef}
        aria-label="Primary navigation"
        aria-hidden={!isDesktop && !isMobileOpen}
        aria-modal={!isDesktop && isMobileOpen ? true : undefined}
        role={!isDesktop && isMobileOpen ? 'dialog' : undefined}
        inert={!isDesktop && !isMobileOpen}
        className={`fixed top-0 bottom-0 left-0 z-50 w-64 bg-neutral-950 border-r border-neutral-800 flex flex-col transition-transform duration-200 lg:translate-x-0 ${
          isMobileOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        {/* Brand Header */}
        <div className="h-14 px-4 flex items-center justify-between border-b border-neutral-800 shrink-0">
          <div className="flex flex-col">
            <span className="text-sm font-semibold tracking-tight text-neutral-100 font-mono">
              JHAYR
            </span>
            <span className="text-[10px] text-neutral-400 tracking-wide uppercase">
              Agentic Command Center
            </span>
          </div>
          <button
            type="button"
            onClick={onCloseMobile}
            className="lg:hidden text-neutral-400 hover:text-neutral-100 p-1"
            aria-label="Close menu"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Navigation Items */}
        <nav className="flex-1 overflow-y-auto px-2 py-3 space-y-0.5 text-xs">
          {/* Command Center */}
          <button
            type="button"
            onClick={() => handleNavClick('command-center')}
            className={`w-full flex items-center gap-2.5 px-2.5 py-1.5 rounded transition-colors text-left ${
              activeSection === 'command-center'
                ? 'bg-neutral-800/80 text-white font-medium'
                : 'text-neutral-300 hover:bg-neutral-900 hover:text-white'
            }`}
          >
            <Home className="w-4 h-4 text-neutral-400 shrink-0" />
            <span className="truncate">Command Center</span>
          </button>

          {/* Projects */}
          <button
            type="button"
            onClick={() => handleNavClick('projects')}
            className={`w-full flex items-center justify-between px-2.5 py-1.5 rounded transition-colors text-left ${
              activeSection === 'projects'
                ? 'bg-neutral-800/80 text-white font-medium'
                : 'text-neutral-300 hover:bg-neutral-900 hover:text-white'
            }`}
          >
            <div className="flex items-center gap-2.5 truncate">
              <FolderGit2 className="w-4 h-4 text-neutral-400 shrink-0" />
              <span className="truncate">Projects</span>
            </div>
            <span className="font-mono text-[10px] text-neutral-400">{projectCount}</span>
          </button>

          {/* Harness Section (Hierarchical Group) */}
          <div className="pt-2">
            <div className="flex items-center justify-between px-2.5 py-1 text-neutral-400 hover:text-neutral-200">
              <button
                type="button"
                onClick={() => {
                  handleNavClick('harness');
                }}
                className={`flex items-center gap-2 text-left truncate font-medium ${
                  activeSection === 'harness' ? 'text-white' : 'text-neutral-300'
                }`}
              >
                <Cpu className="w-4 h-4 text-neutral-400 shrink-0" />
                <span className="truncate">Harness</span>
              </button>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setHarnessOpen(!harnessOpen);
                }}
                className="p-1 hover:text-white"
                aria-label="Toggle Harness menu"
                aria-expanded={harnessOpen}
              >
                {harnessOpen ? (
                  <ChevronDown className="w-3.5 h-3.5 text-neutral-400" />
                ) : (
                  <ChevronRight className="w-3.5 h-3.5 text-neutral-400" />
                )}
              </button>
            </div>

            {harnessOpen && (
              <div className="pl-6 pr-1 py-1 space-y-0.5 border-l border-neutral-800 ml-4 my-0.5">
                {[
                  { id: 'overview', label: 'Overview' },
                  { id: 'doctrine', label: 'Doctrine' },
                  { id: 'lifecycle', label: 'Lifecycle' },
                  { id: 'roles', label: 'Roles' },
                  { id: 'verification', label: 'Verification' },
                  { id: 'ui-harness', label: 'UI Harness' },
                  { id: 'explorer', label: 'Explorer' },
                  { id: 'tools', label: 'Tools' },
                  { id: 'health', label: 'Health' },
                  { id: 'export', label: 'Export' },
                ].map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      onSelectSection('harness');
                      onSelectHarnessSub(item.id as HarnessSubSection);
                      onCloseMobile();
                    }}
                    className={`w-full flex items-center justify-between px-2 py-1 rounded text-left text-[11px] transition-colors ${
                      activeSection === 'harness' && activeHarnessSub === item.id
                        ? 'text-white font-medium bg-neutral-900'
                        : 'text-neutral-400 hover:text-neutral-200'
                    }`}
                  >
                    <span>{item.label}</span>
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Agents (Hierarchical Group) */}
          <div className="pt-1">
            <div className="flex items-center justify-between px-2.5 py-1 text-neutral-400 hover:text-neutral-200">
              <button
                type="button"
                onClick={() => handleNavClick('agents')}
                className={`flex items-center gap-2 text-left truncate font-medium ${
                  activeSection === 'agents' ? 'text-white' : 'text-neutral-300'
                }`}
              >
                <Bot className="w-4 h-4 text-neutral-400 shrink-0" />
                <span className="truncate">Agents</span>
              </button>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setAgentsOpen(!agentsOpen);
                }}
                className="p-1 hover:text-white"
                aria-label="Toggle Agents menu"
                aria-expanded={agentsOpen}
              >
                {agentsOpen ? (
                  <ChevronDown className="w-3.5 h-3.5 text-neutral-400" />
                ) : (
                  <ChevronRight className="w-3.5 h-3.5 text-neutral-400" />
                )}
              </button>
            </div>

            {agentsOpen && (
              <div className="pl-6 pr-1 py-1 space-y-0.5 border-l border-neutral-800 ml-4 my-0.5">
                {[
                  { id: 'library', label: 'Agent Library' },
                  { id: 'prompts', label: 'Prompt Library' },
                  { id: 'role-mapping', label: 'Role Mapping' },
                ].map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      onSelectSection('agents');
                      onSelectAgentSub(item.id as AgentSubSection);
                      onCloseMobile();
                    }}
                    className={`w-full flex items-center px-2 py-1 rounded text-left text-[11px] transition-colors ${
                      activeSection === 'agents' && activeAgentSub === item.id
                        ? 'text-white font-medium bg-neutral-900'
                        : 'text-neutral-400 hover:text-neutral-200'
                    }`}
                  >
                    <span>{item.label}</span>
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Workflows */}
          <button
            type="button"
            onClick={() => handleNavClick('workflows')}
            className={`w-full flex items-center gap-2.5 px-2.5 py-1.5 rounded transition-colors text-left ${
              activeSection === 'workflows'
                ? 'bg-neutral-800/80 text-white font-medium'
                : 'text-neutral-300 hover:bg-neutral-900 hover:text-white'
            }`}
          >
            <Workflow className="w-4 h-4 text-neutral-400 shrink-0" />
            <span className="truncate">Workflows</span>
          </button>

          {/* Engineering Stack */}
          <button
            type="button"
            onClick={() => handleNavClick('stack')}
            className={`w-full flex items-center gap-2.5 px-2.5 py-1.5 rounded transition-colors text-left ${
              activeSection === 'stack'
                ? 'bg-neutral-800/80 text-white font-medium'
                : 'text-neutral-300 hover:bg-neutral-900 hover:text-white'
            }`}
          >
            <Layers className="w-4 h-4 text-neutral-400 shrink-0" />
            <span className="truncate">Engineering Stack</span>
          </button>

          {/* Knowledge (Hierarchical Group) */}
          <div className="pt-1">
            <div className="flex items-center justify-between px-2.5 py-1 text-neutral-400 hover:text-neutral-200">
              <button
                type="button"
                onClick={() => handleNavClick('knowledge')}
                className={`flex items-center gap-2 text-left truncate font-medium ${
                  activeSection === 'knowledge' ? 'text-white' : 'text-neutral-300'
                }`}
              >
                <BookOpen className="w-4 h-4 text-neutral-400 shrink-0" />
                <span className="truncate">Knowledge</span>
              </button>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setKnowledgeOpen(!knowledgeOpen);
                }}
                className="p-1 hover:text-white"
                aria-label="Toggle Knowledge menu"
                aria-expanded={knowledgeOpen}
              >
                {knowledgeOpen ? (
                  <ChevronDown className="w-3.5 h-3.5 text-neutral-400" />
                ) : (
                  <ChevronRight className="w-3.5 h-3.5 text-neutral-400" />
                )}
              </button>
            </div>

            {knowledgeOpen && (
              <div className="pl-6 pr-1 py-1 space-y-0.5 border-l border-neutral-800 ml-4 my-0.5">
                {[
                  { id: 'kikademy', label: 'Kikademy' },
                  { id: 'notes', label: 'Notes' },
                  { id: 'resources', label: 'Resources' },
                  { id: 'research', label: 'Research' },
                ].map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      onSelectSection('knowledge');
                      onSelectKnowledgeSub(item.id as KnowledgeSubSection);
                      onCloseMobile();
                    }}
                    className={`w-full flex items-center px-2 py-1 rounded text-left text-[11px] transition-colors ${
                      activeSection === 'knowledge' && activeKnowledgeSub === item.id
                        ? 'text-white font-medium bg-neutral-900'
                        : 'text-neutral-400 hover:text-neutral-200'
                    }`}
                  >
                    <span>{item.label}</span>
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Lab (Hierarchical Group) */}
          <div className="pt-1">
            <div className="flex items-center justify-between px-2.5 py-1 text-neutral-400 hover:text-neutral-200">
              <button
                type="button"
                onClick={() => handleNavClick('lab')}
                className={`flex items-center gap-2 text-left truncate font-medium ${
                  activeSection === 'lab' ? 'text-white' : 'text-neutral-300'
                }`}
              >
                <FlaskConical className="w-4 h-4 text-neutral-400 shrink-0" />
                <span className="truncate">Lab</span>
              </button>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setLabOpen(!labOpen);
                }}
                className="p-1 hover:text-white"
                aria-label="Toggle Lab menu"
                aria-expanded={labOpen}
              >
                {labOpen ? (
                  <ChevronDown className="w-3.5 h-3.5 text-neutral-400" />
                ) : (
                  <ChevronRight className="w-3.5 h-3.5 text-neutral-400" />
                )}
              </button>
            </div>

            {labOpen && (
              <div className="pl-6 pr-1 py-1 space-y-0.5 border-l border-neutral-800 ml-4 my-0.5">
                {[
                  { id: 'experiments', label: 'Experiments' },
                  { id: 'evaluations', label: 'Evaluations' },
                  { id: 'benchmarks', label: 'Benchmarks' },
                  { id: 'improvement-pipeline', label: 'Improvement Pipeline' },
                ].map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      onSelectSection('lab');
                      onSelectLabSub(item.id as LabSubSection);
                      onCloseMobile();
                    }}
                    className={`w-full flex items-center px-2 py-1 rounded text-left text-[11px] transition-colors ${
                      activeSection === 'lab' && activeLabSub === item.id
                        ? 'text-white font-medium bg-neutral-900'
                        : 'text-neutral-400 hover:text-neutral-200'
                    }`}
                  >
                    <span>{item.label}</span>
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Memory (Hierarchical Group) */}
          <div className="pt-1">
            <div className="flex items-center justify-between px-2.5 py-1 text-neutral-400 hover:text-neutral-200">
              <button
                type="button"
                onClick={() => handleNavClick('memory')}
                className={`flex items-center gap-2 text-left truncate font-medium ${
                  activeSection === 'memory' ? 'text-white' : 'text-neutral-300'
                }`}
              >
                <History className="w-4 h-4 text-neutral-400 shrink-0" />
                <span className="truncate">Memory</span>
              </button>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setMemoryOpen(!memoryOpen);
                }}
                className="p-1 hover:text-white"
                aria-label="Toggle Memory menu"
                aria-expanded={memoryOpen}
              >
                {memoryOpen ? (
                  <ChevronDown className="w-3.5 h-3.5 text-neutral-400" />
                ) : (
                  <ChevronRight className="w-3.5 h-3.5 text-neutral-400" />
                )}
              </button>
            </div>

            {memoryOpen && (
              <div className="pl-6 pr-1 py-1 space-y-0.5 border-l border-neutral-800 ml-4 my-0.5">
                {[
                  { id: 'decisions', label: 'Decisions (ADRs)' },
                  { id: 'lessons', label: 'Lessons' },
                  { id: 'activity', label: 'Activity' },
                ].map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      onSelectSection('memory');
                      onSelectMemorySub(item.id as MemorySubSection);
                      onCloseMobile();
                    }}
                    className={`w-full flex items-center px-2 py-1 rounded text-left text-[11px] transition-colors ${
                      activeSection === 'memory' && activeMemorySub === item.id
                        ? 'text-white font-medium bg-neutral-900'
                        : 'text-neutral-400 hover:text-neutral-200'
                    }`}
                  >
                    <span>{item.label}</span>
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Settings */}
          <div className="pt-2">
            <button
              type="button"
              onClick={() => handleNavClick('settings')}
              className={`w-full flex items-center gap-2.5 px-2.5 py-1.5 rounded transition-colors text-left ${
                activeSection === 'settings'
                  ? 'bg-neutral-800/80 text-white font-medium'
                  : 'text-neutral-300 hover:bg-neutral-900 hover:text-white'
              }`}
            >
              <Settings className="w-4 h-4 text-neutral-400 shrink-0" />
              <span className="truncate">Settings & Integrations</span>
            </button>
          </div>
        </nav>

        {/* User / Doctrine Footer */}
        <div className="p-3 border-t border-neutral-800 shrink-0 bg-neutral-950/60">
          <div className="flex items-center gap-2.5">
            <div className="w-7 h-7 rounded bg-neutral-800 flex items-center justify-center text-xs font-mono font-medium text-neutral-200">
              JR
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-xs font-medium text-neutral-200 truncate">Jhayr</p>
              <p className="text-[10px] text-neutral-400 truncate">Agentic Engineering</p>
            </div>
            <span title="KIKIAM Doctrine Active" className="inline-flex">
              <ShieldCheck className="w-4 h-4 text-emerald-500 shrink-0" />
            </span>
          </div>
        </div>
      </aside>
    </>
  );
};
