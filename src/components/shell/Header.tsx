import React from 'react';
import { Project, NavigationSection } from '../../types';
import { Menu, Search, Terminal, ChevronRight } from 'lucide-react';

interface HeaderProps {
  activeSection: NavigationSection;
  activeProject: Project | null;
  projects: Project[];
  onSelectProject: (project: Project) => void;
  onOpenCommandPalette: () => void;
  onOpenMobileMenu: () => void;
  subSectionLabel?: string;
}

export const Header: React.FC<HeaderProps> = ({
  activeSection,
  activeProject,
  projects,
  onSelectProject,
  onOpenCommandPalette,
  onOpenMobileMenu,
  subSectionLabel,
}) => {
  const getSectionTitle = () => {
    switch (activeSection) {
      case 'command-center':
        return 'Command Center';
      case 'projects':
        return 'Projects';
      case 'harness':
        return 'Harness';
      case 'agents':
        return 'Agents & AI';
      case 'workflows':
        return 'Engineering Workflows';
      case 'stack':
        return 'Engineering Stack';
      case 'knowledge':
        return 'Knowledge & Kikademy';
      case 'lab':
        return 'Agentic Lab';
      case 'memory':
        return 'Engineering Memory';
      case 'settings':
        return 'Settings & Integrations';
      default:
        return 'Command Center';
    }
  };

  return (
    <header className="sticky top-0 z-30 h-14 bg-neutral-950/90 backdrop-blur-md border-b border-neutral-800 px-4 flex items-center justify-between">
      {/* Left zone: Mobile toggle & Breadcrumb Trail */}
      <div className="flex items-center gap-3 min-w-0">
        <button
          type="button"
          onClick={onOpenMobileMenu}
          className="lg:hidden p-1.5 text-neutral-400 hover:text-white rounded hover:bg-neutral-900"
          aria-label="Open navigation menu"
        >
          <Menu className="w-5 h-5" />
        </button>

        {/* Clean Breadcrumb */}
        <div className="flex items-center gap-1.5 text-xs text-neutral-400 truncate">
          <span className="text-neutral-200 font-medium">{getSectionTitle()}</span>
          {subSectionLabel && (
            <>
              <ChevronRight className="w-3.5 h-3.5 text-neutral-600 shrink-0" />
              <span className="text-neutral-400 truncate">{subSectionLabel}</span>
            </>
          )}
          {activeSection === 'projects' && activeProject && (
            <>
              <ChevronRight className="w-3.5 h-3.5 text-neutral-600 shrink-0" />
              <span className="font-mono text-neutral-300 truncate">{activeProject.name}</span>
            </>
          )}
        </div>
      </div>

      {/* Right zone: Active Project Switcher + Command Palette trigger */}
      <div className="flex items-center gap-2.5 shrink-0">
        {/* Project Context Selector */}
        <div className="hidden sm:flex items-center gap-1.5 text-xs min-w-0">
          <span className="text-neutral-500 font-mono text-[11px]">PROJECT:</span>
          <select
            value={activeProject ? activeProject.id : ''}
            onChange={(e) => {
              const proj = projects.find((p) => p.id === e.target.value);
              if (proj) onSelectProject(proj);
            }}
            className="bg-neutral-900 border border-neutral-800 text-neutral-200 rounded px-2 py-1 text-xs focus:outline-none focus:border-neutral-600 cursor-pointer font-sans"
            aria-label="Select active project context"
          >
            {projects.map((p) => (
              <option key={p.id} value={p.id}>
                {p.name} ({p.status})
              </option>
            ))}
          </select>
        </div>

        {/* Command Palette Button (Cmd+K) */}
        <button
          type="button"
          onClick={onOpenCommandPalette}
          className="flex items-center gap-2 bg-neutral-900 hover:bg-neutral-850 border border-neutral-800 hover:border-neutral-700 text-neutral-400 hover:text-neutral-200 px-2.5 py-1 rounded text-xs transition-colors"
          title="Open Command Palette (Ctrl/Command + K)"
        >
          <Search className="w-3.5 h-3.5" />
          <span className="hidden md:inline text-neutral-400">Search commands...</span>
          <kbd className="hidden sm:inline-flex items-center px-1.5 py-0.5 text-[10px] font-mono text-neutral-400 bg-neutral-800 rounded border border-neutral-700">
            Ctrl/⌘ K
          </kbd>
        </button>

        <div className="hidden xl:flex items-center gap-1 text-[11px] font-mono text-neutral-500 pl-2 border-l border-neutral-800">
          <Terminal className="w-3 h-3 text-neutral-500" />
          <span>Harness status in live Health view</span>
        </div>
      </div>
    </header>
  );
};
