import React, { useState, useEffect, useRef } from 'react';
import { Project, NavigationSection } from '../../types';
import { Search, FolderGit2, Cpu, Bot, Workflow, Layers, BookOpen, FlaskConical, History, Settings, X } from 'lucide-react';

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
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (isOpen) {
      setTimeout(() => inputRef.current?.focus(), 50);
      setQuery('');
      setSelectedIndex(0);
    }
  }, [isOpen]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault();
        if (isOpen) onClose();
      }
      if (e.key === 'Escape' && isOpen) {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  // Aggregate command items
  const allCommands: CommandItem[] = [
    {
      id: 'cmd-home',
      title: 'Go to Command Center',
      category: 'Navigation',
      icon: <Cpu className="w-4 h-4 text-sky-400" />,
      action: () => onNavigate('command-center'),
    },
    {
      id: 'cmd-projects',
      title: 'View All Projects',
      category: 'Navigation',
      icon: <FolderGit2 className="w-4 h-4 text-emerald-400" />,
      action: () => onNavigate('projects'),
    },
    ...projects.map((p) => ({
      id: `cmd-proj-${p.id}`,
      title: `Open Project: ${p.name}`,
      category: 'Projects',
      icon: <FolderGit2 className="w-4 h-4 text-emerald-400" />,
      action: () => {
        onSelectProject(p);
        onNavigate('projects');
      },
    })),
    {
      id: 'cmd-harness-overview',
      title: 'Harness Overview & Fingerprint',
      category: 'Harness',
      icon: <Cpu className="w-4 h-4 text-sky-400" />,
      action: () => onNavigate('harness', 'overview'),
    },
    {
      id: 'cmd-harness-doctrine',
      title: 'Harness Doctrine & Truth Hierarchy',
      category: 'Harness',
      icon: <Cpu className="w-4 h-4 text-sky-400" />,
      action: () => onNavigate('harness', 'doctrine'),
    },
    {
      id: 'cmd-harness-lifecycle',
      title: 'Harness 9-Stage Lifecycle',
      category: 'Harness',
      icon: <Cpu className="w-4 h-4 text-sky-400" />,
      action: () => onNavigate('harness', 'lifecycle'),
    },
    {
      id: 'cmd-harness-ui',
      title: 'UI Harness & Anti-Slop Rules',
      category: 'Harness',
      icon: <Cpu className="w-4 h-4 text-sky-400" />,
      action: () => onNavigate('harness', 'ui-harness'),
    },
    {
      id: 'cmd-harness-explorer',
      title: 'Harness Repository Explorer',
      category: 'Harness',
      icon: <Cpu className="w-4 h-4 text-sky-400" />,
      action: () => onNavigate('harness', 'explorer'),
    },
    {
      id: 'cmd-harness-tools',
      title: 'Harness Tools: Lifecycle Runner & Constitution Auditor',
      category: 'Harness',
      icon: <Cpu className="w-4 h-4 text-sky-400" />,
      action: () => onNavigate('harness', 'tools'),
    },
    {
      id: 'cmd-agents-library',
      title: 'Agents Library & Frontier Models',
      category: 'Agents',
      icon: <Bot className="w-4 h-4 text-purple-400" />,
      action: () => onNavigate('agents', 'library'),
    },
    {
      id: 'cmd-agents-prompts',
      title: 'Prompt Library (Copyable System Prompts)',
      category: 'Agents',
      icon: <Bot className="w-4 h-4 text-purple-400" />,
      action: () => onNavigate('agents', 'prompts'),
    },
    {
      id: 'cmd-agents-roles',
      title: 'Role-to-Agent Mapping',
      category: 'Agents',
      icon: <Bot className="w-4 h-4 text-purple-400" />,
      action: () => onNavigate('agents', 'role-mapping'),
    },
    {
      id: 'cmd-workflows',
      title: 'Engineering Workflows Library',
      category: 'Workflows',
      icon: <Workflow className="w-4 h-4 text-amber-400" />,
      action: () => onNavigate('workflows'),
    },
    {
      id: 'cmd-stack',
      title: 'Engineering Stack (16 Categories)',
      category: 'Stack',
      icon: <Layers className="w-4 h-4 text-blue-400" />,
      action: () => onNavigate('stack'),
    },
    {
      id: 'cmd-kikademy',
      title: 'Kikademy Learning Paths & Mastery',
      category: 'Knowledge',
      icon: <BookOpen className="w-4 h-4 text-indigo-400" />,
      action: () => onNavigate('knowledge', 'kikademy'),
    },
    {
      id: 'cmd-resources',
      title: 'Engineering Resources & Repositories',
      category: 'Knowledge',
      icon: <BookOpen className="w-4 h-4 text-indigo-400" />,
      action: () => onNavigate('knowledge', 'resources'),
    },
    {
      id: 'cmd-lab-exp',
      title: 'Agentic Lab: Experiments',
      category: 'Lab',
      icon: <FlaskConical className="w-4 h-4 text-rose-400" />,
      action: () => onNavigate('lab', 'experiments'),
    },
    {
      id: 'cmd-lab-eval',
      title: 'Agentic Lab: Benchmark Runs & Evaluations',
      category: 'Lab',
      icon: <FlaskConical className="w-4 h-4 text-rose-400" />,
      action: () => onNavigate('lab', 'evaluations'),
    },
    {
      id: 'cmd-memory-decisions',
      title: 'Engineering Memory: Architecture Decisions (ADRs)',
      category: 'Memory',
      icon: <History className="w-4 h-4 text-teal-400" />,
      action: () => onNavigate('memory', 'decisions'),
    },
    {
      id: 'cmd-memory-lessons',
      title: 'Engineering Memory: Lessons Learned',
      category: 'Memory',
      icon: <History className="w-4 h-4 text-teal-400" />,
      action: () => onNavigate('memory', 'lessons'),
    },
    {
      id: 'cmd-settings',
      title: 'Settings & Integrations',
      category: 'Settings',
      icon: <Settings className="w-4 h-4 text-neutral-400" />,
      action: () => onNavigate('settings'),
    },
  ];

  const filtered = query.trim()
    ? allCommands.filter(
        (c) =>
          c.title.toLowerCase().includes(query.toLowerCase()) ||
          c.category.toLowerCase().includes(query.toLowerCase())
      )
    : allCommands;

  const handleSelect = (item: CommandItem) => {
    item.action();
    onClose();
  };

  const handleKeyDownList = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setSelectedIndex((prev) => (prev < filtered.length - 1 ? prev + 1 : prev));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setSelectedIndex((prev) => (prev > 0 ? prev - 1 : 0));
    } else if (e.key === 'Enter') {
      e.preventDefault();
      if (filtered[selectedIndex]) {
        handleSelect(filtered[selectedIndex]);
      }
    }
  };

  if (!isOpen) return null;

  return (
    <div
      onClick={onClose}
      className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-start justify-center pt-20 px-4"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-xl bg-neutral-900 border border-neutral-700 shadow-2xl rounded-none overflow-hidden"
      >
        {/* Search Input Bar */}
        <div className="flex items-center gap-3 px-4 py-3 border-b border-neutral-800 bg-neutral-950">
          <Search className="w-4 h-4 text-neutral-400 shrink-0" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setSelectedIndex(0);
            }}
            onKeyDown={handleKeyDownList}
            placeholder="Type a command, project, workflow, or doctrine section..."
            className="w-full bg-transparent text-sm text-neutral-100 placeholder:text-neutral-500 focus:outline-none font-sans"
          />
          <button
            type="button"
            onClick={onClose}
            className="text-neutral-500 hover:text-neutral-300 p-1"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Results List */}
        <div className="max-h-80 overflow-y-auto p-2 divide-y divide-neutral-800/40">
          {filtered.length === 0 ? (
            <div className="py-6 text-center text-xs text-neutral-500 font-mono">
              No matching commands or resources found.
            </div>
          ) : (
            filtered.map((item, index) => (
              <button
                key={item.id}
                type="button"
                onClick={() => handleSelect(item)}
                onMouseEnter={() => setSelectedIndex(index)}
                className={`w-full flex items-center justify-between px-3 py-2 text-left text-xs transition-colors ${
                  selectedIndex === index
                    ? 'bg-neutral-800 text-white'
                    : 'text-neutral-300 hover:bg-neutral-850'
                }`}
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  {item.icon}
                  <span className="truncate">{item.title}</span>
                </div>
                <span className="font-mono text-[10px] text-neutral-500 uppercase tracking-wider ml-2 shrink-0">
                  {item.category}
                </span>
              </button>
            ))
          )}
        </div>

        {/* Keyboard hints footer */}
        <div className="px-4 py-2 bg-neutral-950/80 border-t border-neutral-800 flex items-center justify-between text-[10px] text-neutral-500 font-mono">
          <span>Navigate: ↑ / ↓</span>
          <span>Select: Enter</span>
          <span>Close: Esc</span>
        </div>
      </div>
    </div>
  );
};
