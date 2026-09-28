import React, { useState } from 'react';
import { Project, ProjectStatus } from '../../types';
import { StatusBadge } from '../common/StatusBadge';
import { Search, GitBranch, ArrowRight } from 'lucide-react';

interface ProjectsListViewProps {
  projects: Project[];
  onSelectProject: (project: Project) => void;
  onCreateProject?: () => void;
}

export const ProjectsListView: React.FC<ProjectsListViewProps> = ({
  projects,
  onSelectProject,
}) => {
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'All' | ProjectStatus>('All');

  const filtered = projects.filter((p) => {
    const matchesSearch =
      p.name.toLowerCase().includes(search.toLowerCase()) ||
      p.description.toLowerCase().includes(search.toLowerCase()) ||
      p.stack.some((s) => s.toLowerCase().includes(search.toLowerCase()));

    const matchesStatus = statusFilter === 'All' || p.status === statusFilter;

    return matchesSearch && matchesStatus;
  });

  return (
    <div className="space-y-6 max-w-6xl mx-auto pb-12">
      {/* Header & Controls */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-3 border-b border-neutral-800 gap-3">
        <div>
          <h1 className="text-lg font-semibold tracking-tight text-neutral-100 font-sans">
            Projects Workspace
          </h1>
          <p className="text-xs text-neutral-400 mt-0.5">
            Active repositories, phase hierarchies, and slice-level verification registries.
          </p>
        </div>

        {/* Search & Status Filters */}
        <div className="flex flex-wrap items-center gap-2">
          {/* Search */}
          <div className="relative">
            <Search className="w-3.5 h-3.5 text-neutral-500 absolute left-2.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Filter projects or tech..."
              className="bg-neutral-900 border border-neutral-800 text-neutral-200 pl-8 pr-3 py-1.5 text-xs rounded-none focus:outline-none focus:border-neutral-600 font-sans w-48 sm:w-56"
            />
          </div>

          {/* Status Segmented Control (Functional buttons, NOT candy pills) */}
          <div className="flex items-center border border-neutral-800 bg-neutral-950 p-0.5 text-xs font-mono">
            {(['All', 'Active', 'Planning', 'Paused', 'Completed'] as const).map((st) => (
              <button
                key={st}
                type="button"
                onClick={() => setStatusFilter(st)}
                className={`px-2.5 py-1 transition-colors ${
                  statusFilter === st
                    ? 'bg-neutral-800 text-white font-medium'
                    : 'text-neutral-400 hover:text-neutral-200'
                }`}
              >
                {st}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Projects Table View (High-density, unboxed metadata) */}
      <div className="border border-neutral-800 bg-neutral-950 overflow-x-auto">
        <table className="w-full text-left text-xs border-collapse">
          <thead>
            <tr className="border-b border-neutral-800 bg-neutral-900/60 font-mono text-[11px] text-neutral-400 uppercase tracking-wider">
              <th className="py-2.5 px-4 font-medium">Project Name</th>
              <th className="py-2.5 px-4 font-medium">Status</th>
              <th className="py-2.5 px-4 font-medium">Current Phase & Slice</th>
              <th className="py-2.5 px-4 font-medium hidden md:table-cell">Stack</th>
              <th className="py-2.5 px-4 font-medium hidden lg:table-cell">Repository & Branch</th>
              <th className="py-2.5 px-4 font-medium text-right">Modified</th>
              <th className="py-2.5 px-3"></th>
            </tr>
          </thead>
          <tbody className="divide-y divide-neutral-800/60">
            {filtered.length === 0 ? (
              <tr>
                <td colSpan={7} className="py-8 text-center text-neutral-500 font-mono">
                  No projects matching filter criteria.
                </td>
              </tr>
            ) : (
              filtered.map((proj) => {
                const activePhase =
                  proj.phases.find((p) => p.id === proj.activePhaseId) ||
                  proj.phases[0];
                const activeSlice =
                  activePhase?.slices.find((s) => s.id === proj.activeSliceId) ||
                  activePhase?.slices[0];

                return (
                  <tr
                    key={proj.id}
                    onClick={() => onSelectProject(proj)}
                    className="hover:bg-neutral-900/50 cursor-pointer transition-colors group"
                  >
                    {/* Name */}
                    <td className="py-3 px-4">
                      <div className="font-semibold text-neutral-100 group-hover:text-white">
                        {proj.name}
                      </div>
                      <div className="text-[11px] text-neutral-400 line-clamp-1 max-w-sm mt-0.5">
                        {proj.description}
                      </div>
                    </td>

                    {/* Status */}
                    <td className="py-3 px-4 whitespace-nowrap">
                      <StatusBadge status={proj.status} size="sm" />
                    </td>

                    {/* Phase / Slice */}
                    <td className="py-3 px-4 font-mono text-neutral-300 whitespace-nowrap">
                      <div>
                        Phase {activePhase?.number || 1} · {activeSlice?.id.toUpperCase() || 'P1-S1'}
                      </div>
                      <div className="text-[10px] text-neutral-500 truncate max-w-xs">
                        {activeSlice?.title}
                      </div>
                    </td>

                    {/* Stack */}
                    <td className="py-3 px-4 hidden md:table-cell text-neutral-400">
                      <div className="flex flex-wrap gap-1 font-mono text-[11px]">
                        {proj.stack.map((t, idx) => (
                          <span key={t}>
                            {t}
                            {idx < proj.stack.length - 1 && <span className="text-neutral-600 ml-1">·</span>}
                          </span>
                        ))}
                      </div>
                    </td>

                    {/* Repository & Branch */}
                    <td className="py-3 px-4 hidden lg:table-cell font-mono text-[11px] text-neutral-400">
                      <div className="truncate max-w-[200px] text-neutral-300">
                        {proj.repository.replace('github.com/', '')}
                      </div>
                      <div className="flex items-center gap-1 text-[10px] text-neutral-500 mt-0.5">
                        <GitBranch className="w-3 h-3" />
                        <span className="truncate">{proj.branch}</span>
                      </div>
                    </td>

                    {/* Modified */}
                    <td className="py-3 px-4 text-right font-mono text-[11px] text-neutral-400 whitespace-nowrap tabular-nums">
                      {proj.lastModified.split(' ')[0]}
                    </td>

                    {/* Action */}
                    <td className="py-3 px-3 text-right">
                      <ArrowRight className="w-4 h-4 text-neutral-600 group-hover:text-neutral-200 transition-colors inline-block" />
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};
