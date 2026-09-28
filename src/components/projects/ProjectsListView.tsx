import React, { useMemo, useState } from 'react';
import { Project, ProjectStatus } from '../../types';
import { archiveProject, createProject, updateProject } from '../../lib/api';
import { StatusBadge } from '../common/StatusBadge';
import { ModalDialog } from '../common/ModalDialog';
import { ConfirmDialog } from '../common/ConfirmDialog';
import {
  Archive,
  ArrowRight,
  GitBranch,
  Loader2,
  Pencil,
  Plus,
  Search,
  X,
} from 'lucide-react';

interface ProjectsListViewProps {
  projects: Project[];
  onSelectProject: (project: Project) => void;
  onProjectCreated: (project: Project) => void;
  onProjectUpdated: (project: Project) => void;
  onProjectArchived: (project: Project) => void;
  onShowToast: (message: string) => void;
}

type ProjectDraft = {
  name: string;
  description: string;
  status: ProjectStatus;
  repository: string;
  branch: string;
  stack: string;
  architectureSummary: string;
  blockers: string;
};

const emptyDraft = (): ProjectDraft => ({
  name: '',
  description: '',
  status: 'Planning',
  repository: '',
  branch: 'main',
  stack: '',
  architectureSummary: '',
  blockers: '',
});

export const ProjectsListView: React.FC<ProjectsListViewProps> = ({
  projects,
  onSelectProject,
  onProjectCreated,
  onProjectUpdated,
  onProjectArchived,
  onShowToast,
}) => {
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'All' | ProjectStatus>('All');
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Project | null>(null);
  const [saving, setSaving] = useState(false);
  const [archiving, setArchiving] = useState(false);
  const [archiveTarget, setArchiveTarget] = useState<Project | null>(null);
  const [formError, setFormError] = useState('');
  const [closeWarning, setCloseWarning] = useState('');
  const [actionError, setActionError] = useState('');
  const [draft, setDraft] = useState<ProjectDraft>(emptyDraft());
  const [initialDraft, setInitialDraft] = useState<ProjectDraft>(emptyDraft());

  const filtered = useMemo(
    () =>
      projects.filter((project) => {
        const query = search.toLowerCase();
        const matchesSearch =
          project.name.toLowerCase().includes(query) ||
          project.description.toLowerCase().includes(query) ||
          project.repository.toLowerCase().includes(query) ||
          project.stack.some((item) => item.toLowerCase().includes(query));
        const matchesStatus = statusFilter === 'All' || project.status === statusFilter;
        return matchesSearch && matchesStatus;
      }),
    [projects, search, statusFilter]
  );

  const openCreate = () => {
    const next = emptyDraft();
    setFormError('');
    setCloseWarning('');
    setEditing(null);
    setDraft(next);
    setInitialDraft(next);
    setModalOpen(true);
  };

  const openEdit = (project: Project) => {
    const next: ProjectDraft = {
      name: project.name,
      description: project.description,
      status: project.status,
      repository: project.repository,
      branch: project.branch,
      stack: project.stack.join(', '),
      architectureSummary: project.architectureSummary,
      blockers: project.blockers.join('\n'),
    };
    setFormError('');
    setCloseWarning('');
    setEditing(project);
    setDraft(next);
    setInitialDraft(next);
    setModalOpen(true);
  };

  const isFormDirty = JSON.stringify(draft) !== JSON.stringify(initialDraft);

  const requestFormClose = () => {
    if (saving) return;
    if (isFormDirty) {
      setCloseWarning('Unsaved changes remain. Save them or use Discard Changes to close.');
      return;
    }
    setCloseWarning('');
    setModalOpen(false);
  };

  const discardAndClose = () => {
    if (saving) return;
    setCloseWarning('');
    setFormError('');
    setModalOpen(false);
    setEditing(null);
  };

  const save = async (event: React.FormEvent) => {
    event.preventDefault();
    setSaving(true);
    setFormError('');
    try {
      const common = {
        name: draft.name.trim(),
        description: draft.description.trim(),
        status: draft.status,
        repository: draft.repository.trim(),
        branch: draft.branch.trim() || 'main',
        stack: draft.stack
          .split(',')
          .map((item) => item.trim())
          .filter(Boolean),
        architectureSummary: draft.architectureSummary.trim(),
        blockers: draft.blockers
          .split('\n')
          .map((item) => item.trim())
          .filter(Boolean),
      };

      if (editing) {
        const updated = await updateProject({ ...editing, ...common });
        onProjectUpdated(updated);
        onShowToast('Project registry updated.');
      } else {
        const created = await createProject(common);
        onProjectCreated(created);
        onShowToast('Project added to persistent registry.');
      }

      setModalOpen(false);
      setEditing(null);
      setDraft(emptyDraft());
    } catch (error) {
      setFormError(
        'Project save failed. ' + (error instanceof Error ? error.message : String(error))
      );
    } finally {
      setSaving(false);
    }
  };

  const archive = async () => {
    if (!archiveTarget) return;
    setArchiving(true);
    setActionError('');
    try {
      const archived = await archiveProject(archiveTarget.id);
      onProjectArchived(archived);
      onShowToast('Project archived.');
      setArchiveTarget(null);
    } catch (error) {
      setActionError(
        'Project archive failed. ' + (error instanceof Error ? error.message : String(error))
      );
    } finally {
      setArchiving(false);
    }
  };

  return (
    <div className="space-y-6 max-w-[1600px] mx-auto w-full pb-12">
      <div className="flex flex-col lg:flex-row lg:items-center justify-between pb-3 border-b border-neutral-800 gap-3">
        <div>
          <h1 className="text-lg font-semibold tracking-tight text-neutral-100">
            Projects Workspace
          </h1>
          <p className="text-xs text-neutral-400 mt-0.5">
            Persistent project registry with repository coordinates, status, blockers, and stack metadata.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="relative">
            <Search className="w-3.5 h-3.5 text-neutral-500 absolute left-2.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search projects, repos, stack…"
              aria-label="Search projects"
              className="bg-neutral-900 border border-neutral-800 text-neutral-200 pl-8 pr-3 py-1.5 text-xs focus:outline-none focus:border-neutral-600 w-56"
            />
          </div>

          <select
            aria-label="Filter projects by status"
            value={statusFilter}
            onChange={(event) =>
              setStatusFilter(event.target.value as 'All' | ProjectStatus)
            }
            className="bg-neutral-900 border border-neutral-800 text-neutral-300 px-2 py-1.5 text-xs font-mono"
          >
            <option value="All">All statuses</option>
            {(['Active', 'Planning', 'Paused', 'Completed', 'Archived'] as const).map(
              (status) => (
                <option key={status} value={status}>
                  {status}
                </option>
              )
            )}
          </select>

          <button
            type="button"
            onClick={openCreate}
            className="flex items-center gap-1.5 px-3 py-1.5 bg-neutral-100 text-neutral-900 hover:bg-white text-xs font-mono font-medium"
          >
            <Plus className="w-3.5 h-3.5" />
            New Project
          </button>
        </div>
      </div>

      {actionError && (
        <div role="alert" className="border border-rose-900/60 bg-rose-950/20 p-3 text-xs text-rose-200">
          {actionError}
        </div>
      )}

      <div className="border border-neutral-800 bg-neutral-950 overflow-x-auto">
        <table className="w-full text-left text-xs border-collapse">
          <caption className="sr-only">Persistent project registry</caption>
          <thead>
            <tr className="border-b border-neutral-800 bg-neutral-900/60 font-mono text-[10px] text-neutral-500 uppercase tracking-wider">
              <th className="py-2.5 px-4 font-medium">Project</th>
              <th className="py-2.5 px-4 font-medium">Status</th>
              <th className="py-2.5 px-4 font-medium">Execution</th>
              <th className="py-2.5 px-4 font-medium hidden md:table-cell">Stack</th>
              <th className="py-2.5 px-4 font-medium hidden lg:table-cell">Repository</th>
              <th className="py-2.5 px-4 font-medium text-right">Modified</th>
              <th className="py-2.5 px-3 font-medium text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-neutral-800/60">
            {filtered.length === 0 ? (
              <tr>
                <td colSpan={7} className="py-10 text-center">
                  <p className="text-xs text-neutral-300">
                    {projects.length === 0 ? 'No projects yet.' : 'No projects match the current filters.'}
                  </p>
                  <p className="text-[11px] text-neutral-500 mt-1">
                    {projects.length === 0
                      ? 'Create a repository-backed project to begin tracking engineering work.'
                      : 'Adjust the search or status filter.'}
                  </p>
                </td>
              </tr>
            ) : (
              filtered.map((project) => {
                const activePhase =
                  project.phases.find((phase) => phase.id === project.activePhaseId) ||
                  project.phases[0];
                const activeSlice =
                  activePhase?.slices.find((slice) => slice.id === project.activeSliceId) ||
                  activePhase?.slices[0];

                return (
                  <tr
                    key={project.id}
                    className="hover:bg-neutral-900/50 transition-colors group"
                  >
                    <td className="py-3 px-4">
                      <button
                        type="button"
                        onClick={() => onSelectProject(project)}
                        className="font-semibold text-neutral-100 hover:text-white text-left"
                      >
                        {project.name}
                      </button>
                      <div className="text-[11px] text-neutral-500 line-clamp-1 max-w-sm mt-0.5">
                        {project.description || 'No description recorded.'}
                      </div>
                    </td>

                    <td className="py-3 px-4 whitespace-nowrap">
                      <StatusBadge status={project.status} size="sm" />
                    </td>

                    <td className="py-3 px-4 font-mono text-[11px] text-neutral-400 whitespace-nowrap">
                      {activePhase && activeSlice ? (
                        <>
                          <div className="text-neutral-300">
                            Phase {activePhase.number} · {activeSlice.id.toUpperCase()}
                          </div>
                          <div className="text-[10px] text-neutral-500 max-w-48 truncate">
                            {activeSlice.title}
                          </div>
                        </>
                      ) : (
                        <span className="text-neutral-500">No phase/slice metadata</span>
                      )}
                    </td>

                    <td className="py-3 px-4 hidden md:table-cell font-mono text-[11px] text-neutral-400">
                      {project.stack.length > 0 ? project.stack.join(' · ') : 'Not recorded'}
                    </td>

                    <td className="py-3 px-4 hidden lg:table-cell font-mono text-[11px] text-neutral-400">
                      <div className="max-w-[220px] truncate text-neutral-300">
                        {project.repository
                          ? project.repository.replace('github.com/', '')
                          : 'Not assigned'}
                      </div>
                      <div className="flex items-center gap-1 mt-0.5 text-[10px] text-neutral-500">
                        <GitBranch className="w-3 h-3" />
                        {project.branch || 'main'}
                      </div>
                    </td>

                    <td className="py-3 px-4 text-right font-mono text-[11px] text-neutral-500 whitespace-nowrap tabular-nums">
                      {project.lastModified ? project.lastModified.split('T')[0].split(' ')[0] : '—'}
                    </td>

                    <td className="py-3 px-3">
                      <div className="flex items-center justify-end gap-1">
                        <button
                          type="button"
                          onClick={(event) => {
                            event.stopPropagation();
                            openEdit(project);
                          }}
                          className="p-2 text-neutral-500 hover:text-white"
                          aria-label={'Edit ' + project.name}
                        >
                          <Pencil className="w-3.5 h-3.5" />
                        </button>
                        {project.status !== 'Archived' && (
                          <button
                            type="button"
                            onClick={(event) => {
                              event.stopPropagation();
                              setArchiveTarget(project);
                            }}
                            className="p-2 text-neutral-500 hover:text-amber-300"
                            aria-label={'Archive ' + project.name}
                          >
                            <Archive className="w-3.5 h-3.5" />
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={(event) => {
                            event.stopPropagation();
                            onSelectProject(project);
                          }}
                          className="p-2 text-neutral-500 group-hover:text-white"
                          aria-label={'Open ' + project.name}
                        >
                          <ArrowRight className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      <ModalDialog
        open={modalOpen}
        onClose={requestFormClose}
        labelledBy="project-form-title"
        describedBy="project-form-description"
        className="max-w-2xl"
      >
        <div className="p-5 sm:p-6">
            <div className="flex items-center justify-between pb-3 border-b border-neutral-800">
              <div>
                <h2 id="project-form-title" className="text-sm font-semibold text-neutral-100">
                  {editing ? 'Edit Project' : 'Create Project'}
                </h2>
                <p id="project-form-description" className="text-[11px] text-neutral-500 mt-1">
                  Project metadata is persisted by the platform API.
                </p>
              </div>
              <button
                type="button"
                onClick={requestFormClose}
                className="p-1.5 text-neutral-400 hover:text-white"
                aria-label="Close project form"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={save} className="grid grid-cols-1 sm:grid-cols-2 gap-3 mt-4 text-xs">
              {closeWarning && (
                <div role="status" className="sm:col-span-2 border border-amber-900/60 bg-amber-950/20 p-3 text-amber-200">
                  {closeWarning}
                </div>
              )}
              {formError && (
                <div role="alert" className="sm:col-span-2 border border-rose-900/60 bg-rose-950/20 p-3 text-rose-200">
                  {formError}
                </div>
              )}
              <label className="space-y-1 sm:col-span-2">
                <span className="font-mono text-[10px] uppercase text-neutral-500">Name</span>
                <input
                  required
                  value={draft.name}
                  onChange={(event) =>
                    setDraft((current) => ({ ...current, name: event.target.value }))
                  }
                  className="w-full bg-neutral-900 border border-neutral-800 p-2 text-neutral-100"
                />
              </label>

              <label className="space-y-1">
                <span className="font-mono text-[10px] uppercase text-neutral-500">Status</span>
                <select
                  value={draft.status}
                  onChange={(event) =>
                    setDraft((current) => ({
                      ...current,
                      status: event.target.value as ProjectStatus,
                    }))
                  }
                  className="w-full bg-neutral-900 border border-neutral-800 p-2 text-neutral-200"
                >
                  {(['Active', 'Planning', 'Paused', 'Completed', 'Archived'] as const).map(
                    (status) => (
                      <option key={status} value={status}>
                        {status}
                      </option>
                    )
                  )}
                </select>
              </label>

              <label className="space-y-1">
                <span className="font-mono text-[10px] uppercase text-neutral-500">Branch</span>
                <input
                  value={draft.branch}
                  onChange={(event) =>
                    setDraft((current) => ({ ...current, branch: event.target.value }))
                  }
                  className="w-full bg-neutral-900 border border-neutral-800 p-2 text-neutral-100 font-mono"
                />
              </label>

              <label className="space-y-1 sm:col-span-2">
                <span className="font-mono text-[10px] uppercase text-neutral-500">
                  Repository
                </span>
                <input
                  value={draft.repository}
                  onChange={(event) =>
                    setDraft((current) => ({ ...current, repository: event.target.value }))
                  }
                  placeholder="github.com/owner/repository"
                  className="w-full bg-neutral-900 border border-neutral-800 p-2 text-neutral-100 font-mono"
                />
              </label>

              <label className="space-y-1 sm:col-span-2">
                <span className="font-mono text-[10px] uppercase text-neutral-500">
                  Description
                </span>
                <textarea
                  rows={3}
                  value={draft.description}
                  onChange={(event) =>
                    setDraft((current) => ({ ...current, description: event.target.value }))
                  }
                  className="w-full bg-neutral-900 border border-neutral-800 p-2 text-neutral-100"
                />
              </label>

              <label className="space-y-1 sm:col-span-2">
                <span className="font-mono text-[10px] uppercase text-neutral-500">
                  Technology Stack
                </span>
                <input
                  value={draft.stack}
                  onChange={(event) =>
                    setDraft((current) => ({ ...current, stack: event.target.value }))
                  }
                  placeholder="React, TypeScript, SQLite"
                  className="w-full bg-neutral-900 border border-neutral-800 p-2 text-neutral-100"
                />
              </label>

              <label className="space-y-1 sm:col-span-2">
                <span className="font-mono text-[10px] uppercase text-neutral-500">
                  Architecture Summary
                </span>
                <textarea
                  rows={3}
                  value={draft.architectureSummary}
                  onChange={(event) =>
                    setDraft((current) => ({
                      ...current,
                      architectureSummary: event.target.value,
                    }))
                  }
                  className="w-full bg-neutral-900 border border-neutral-800 p-2 text-neutral-100"
                />
              </label>

              <label className="space-y-1 sm:col-span-2">
                <span className="font-mono text-[10px] uppercase text-neutral-500">
                  Blockers — one per line
                </span>
                <textarea
                  rows={3}
                  value={draft.blockers}
                  onChange={(event) =>
                    setDraft((current) => ({ ...current, blockers: event.target.value }))
                  }
                  className="w-full bg-neutral-900 border border-neutral-800 p-2 text-neutral-100"
                />
              </label>

              <div className="sm:col-span-2 pt-3 border-t border-neutral-800 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={discardAndClose}
                  className="px-3 py-1.5 text-neutral-400 hover:text-white font-mono"
                >
                  {isFormDirty ? 'Discard Changes' : 'Cancel'}
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="px-4 py-1.5 bg-neutral-100 text-neutral-900 hover:bg-white disabled:opacity-50 font-mono font-medium flex items-center gap-2"
                >
                  {saving && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                  {editing ? 'Save Changes' : 'Create Project'}
                </button>
              </div>
            </form>
          </div>
      </ModalDialog>

      <ConfirmDialog
        open={Boolean(archiveTarget)}
        title="Archive project"
        description={
          archiveTarget
            ? '"' + archiveTarget.name + '" will remain in the registry with ARCHIVED status. No project data is permanently deleted.'
            : ''
        }
        confirmLabel="Archive Project"
        busy={archiving}
        onConfirm={() => void archive()}
        onCancel={() => {
          if (!archiving) setArchiveTarget(null);
        }}
      />
    </div>
  );
};
