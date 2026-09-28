import React, { useEffect, useMemo, useState } from 'react';
import {
  Bot,
  BookOpen,
  Cpu,
  FlaskConical,
  FolderGit2,
  History,
  Layers,
  Search,
  Settings,
  Workflow,
  X,
} from 'lucide-react';
import { Project, NavigationSection } from '../../types';
import { ModalDialog } from '../common/ModalDialog';

interface CommandPaletteProps {
  isOpen: boolean;
  onClose: () => void;
  projects: Project[];
  onNavigate: (section: NavigationSection, sub?: string) => void;
  onSelectProject: (project: Project) => void;
}

interface CommandItem {
  id: string;
  title: string;
  category: string;
  action: () => void;
  icon: React.ReactNode;
}

export const CommandPalette: React.FC<CommandPaletteProps> = ({
  isOpen,
  onClose,
  projects,
  onNavigate,
  onSelectProject,
}) => {
  const [query, setQuery] = useState('');
  const [selectedIndex, setSelectedIndex] = useState(0);

  useEffect(() => {
    if (!isOpen) return;
    setQuery('');
    setSelectedIndex(0);
  }, [isOpen]);

  const commands = useMemo<CommandItem[]>(
    () => [
      {
        id: 'cmd-home',
        title: 'Go to Command Center',
        category: 'Navigation',
        icon: <Cpu className="w-4 h-4" />,
        action: () => onNavigate('command-center'),
      },
      {
        id: 'cmd-projects',
        title: 'View Project Registry',
        category: 'Navigation',
        icon: <FolderGit2 className="w-4 h-4" />,
        action: () => onNavigate('projects'),
      },
      ...projects.map((project) => ({
        id: 'cmd-project-' + project.id,
        title: 'Open Project: ' + project.name,
        category: 'Projects',
        icon: <FolderGit2 className="w-4 h-4" />,
        action: () => {
          onSelectProject(project);
          onNavigate('projects');
        },
      })),
      {
        id: 'cmd-harness-overview',
        title: 'Harness Overview',
        category: 'Harness',
        icon: <Cpu className="w-4 h-4" />,
        action: () => onNavigate('harness', 'overview'),
      },
      {
        id: 'cmd-harness-health',
        title: 'Harness Health',
        category: 'Harness',
        icon: <Cpu className="w-4 h-4" />,
        action: () => onNavigate('harness', 'health'),
      },
      {
        id: 'cmd-harness-export',
        title: 'Harness Export',
        category: 'Harness',
        icon: <Cpu className="w-4 h-4" />,
        action: () => onNavigate('harness', 'export'),
      },
      {
        id: 'cmd-agents-library',
        title: 'Agent Reference Library',
        category: 'Agents',
        icon: <Bot className="w-4 h-4" />,
        action: () => onNavigate('agents', 'library'),
      },
      {
        id: 'cmd-agents-prompts',
        title: 'Prompt Library',
        category: 'Agents',
        icon: <Bot className="w-4 h-4" />,
        action: () => onNavigate('agents', 'prompts'),
      },
      {
        id: 'cmd-workflows',
        title: 'Engineering Workflows',
        category: 'Reference',
        icon: <Workflow className="w-4 h-4" />,
        action: () => onNavigate('workflows'),
      },
      {
        id: 'cmd-stack',
        title: 'Engineering Stack',
        category: 'Reference',
        icon: <Layers className="w-4 h-4" />,
        action: () => onNavigate('stack'),
      },
      {
        id: 'cmd-kikademy',
        title: 'Kikademy',
        category: 'Knowledge',
        icon: <BookOpen className="w-4 h-4" />,
        action: () => onNavigate('knowledge', 'kikademy'),
      },
      {
        id: 'cmd-resources',
        title: 'Engineering Resources',
        category: 'Knowledge',
        icon: <BookOpen className="w-4 h-4" />,
        action: () => onNavigate('knowledge', 'resources'),
      },
      {
        id: 'cmd-lab',
        title: 'Open Agentic Lab',
        category: 'Lab',
        icon: <FlaskConical className="w-4 h-4" />,
        action: () => onNavigate('lab', 'experiments'),
      },
      {
        id: 'cmd-memory-decisions',
        title: 'Engineering Memory: Decisions',
        category: 'Memory',
        icon: <History className="w-4 h-4" />,
        action: () => onNavigate('memory', 'decisions'),
      },
      {
        id: 'cmd-memory-lessons',
        title: 'Engineering Memory: Lessons & Incidents',
        category: 'Memory',
        icon: <History className="w-4 h-4" />,
        action: () => onNavigate('memory', 'lessons'),
      },
      {
        id: 'cmd-settings',
        title: 'Settings & Integrations',
        category: 'Settings',
        icon: <Settings className="w-4 h-4" />,
        action: () => onNavigate('settings'),
      },
    ],
    [onNavigate, onSelectProject, projects]
  );

  const filtered = useMemo(() => {
    const normalized = query.trim().toLowerCase();
    if (!normalized) return commands;
    return commands.filter(
      (command) =>
        command.title.toLowerCase().includes(normalized) ||
        command.category.toLowerCase().includes(normalized)
    );
  }, [commands, query]);

  useEffect(() => {
    if (selectedIndex < filtered.length) return;
    setSelectedIndex(Math.max(filtered.length - 1, 0));
  }, [filtered.length, selectedIndex]);

  const selectCommand = (command: CommandItem) => {
    command.action();
    onClose();
  };

  const handleKeyDown = (event: React.KeyboardEvent<HTMLInputElement>) => {
    if (event.key === 'ArrowDown') {
      event.preventDefault();
      setSelectedIndex((current) =>
        filtered.length === 0 ? 0 : Math.min(current + 1, filtered.length - 1)
      );
    } else if (event.key === 'ArrowUp') {
      event.preventDefault();
      setSelectedIndex((current) => Math.max(current - 1, 0));
    } else if (event.key === 'Enter' && filtered[selectedIndex]) {
      event.preventDefault();
      selectCommand(filtered[selectedIndex]);
    }
  };

  return (
    <ModalDialog
      open={isOpen}
      onClose={onClose}
      labelledBy="command-palette-title"
      className="max-w-xl"
    >
      <h2 id="command-palette-title" className="sr-only">
        Command palette
      </h2>

      <div className="flex items-center gap-3 px-4 py-3 border-b border-neutral-800 bg-neutral-950">
        <Search className="w-4 h-4 text-neutral-500 shrink-0" aria-hidden="true" />
        <input
          type="search"
          value={query}
          onChange={(event) => {
            setQuery(event.target.value);
            setSelectedIndex(0);
          }}
          onKeyDown={handleKeyDown}
          placeholder="Search commands, projects, or sections…"
          aria-label="Search command palette"
          aria-controls="command-palette-results"
          className="w-full bg-transparent text-sm text-neutral-100 placeholder:text-neutral-500"
        />
        <button
          type="button"
          onClick={onClose}
          className="text-neutral-500 hover:text-neutral-200 p-1"
          aria-label="Close command palette"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      <div
        id="command-palette-results"
        className="max-h-[min(24rem,60vh)] overflow-y-auto p-2 divide-y divide-neutral-800/40"
        role="listbox"
        aria-label="Command results"
      >
        {filtered.length === 0 ? (
          <div className="py-8 text-center">
            <p className="text-xs text-neutral-300">No matching commands.</p>
            <p className="text-[11px] text-neutral-500 mt-1">Try a project or section name.</p>
          </div>
        ) : (
          filtered.map((command, index) => (
            <button
              key={command.id}
              type="button"
              role="option"
              aria-selected={selectedIndex === index}
              onClick={() => selectCommand(command)}
              onMouseEnter={() => setSelectedIndex(index)}
              className={`w-full flex items-center justify-between px-3 py-2.5 text-left text-xs transition-colors ${
                selectedIndex === index
                  ? 'bg-neutral-800 text-white'
                  : 'text-neutral-300 hover:bg-neutral-900'
              }`}
            >
              <span className="flex items-center gap-2.5 min-w-0">
                <span className="text-neutral-500" aria-hidden="true">
                  {command.icon}
                </span>
                <span className="truncate">{command.title}</span>
              </span>
              <span className="font-mono text-[10px] text-neutral-500 uppercase tracking-wider ml-3 shrink-0">
                {command.category}
              </span>
            </button>
          ))
        )}
      </div>

      <div className="px-4 py-2 bg-neutral-950 border-t border-neutral-800 flex flex-wrap items-center gap-x-4 gap-y-1 text-[10px] text-neutral-500 font-mono">
        <span>↑/↓ Navigate</span>
        <span>Enter Select</span>
        <span>Esc Close</span>
        <span>Ctrl/⌘ K Toggle</span>
      </div>
    </ModalDialog>
  );
};
