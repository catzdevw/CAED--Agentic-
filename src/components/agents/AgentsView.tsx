import React, { useEffect, useMemo, useState } from 'react';
import { AgentEntity, AgentSubSection, PromptTemplate } from '../../types';
import { AGENTS_LIBRARY, ROLE_MAPPINGS } from '../../data/agentsData';
import { createPrompt, deletePrompt, loadPrompts, updatePrompt } from '../../lib/api';
import { ModalDialog } from '../common/ModalDialog';
import { ConfirmDialog } from '../common/ConfirmDialog';
import {
  Bot,
  Check,
  Copy,
  Loader2,
  Pencil,
  Plus,
  RefreshCw,
  Search,
  Trash2,
  X,
} from 'lucide-react';

interface AgentsViewProps {
  activeSubSection: AgentSubSection;
  onSelectSubSection: (sub: AgentSubSection) => void;
  onShowToast: (msg: string) => void;
}

type PromptDraft = {
  title: string;
  category: PromptTemplate['category'];
  purpose: string;
  compatibleAgent: string;
  prompt: string;
  tags: string;
  version: string;
  relatedWorkflow: string;
  relatedProject: string;
  performanceNotes: string;
  notes: string;
};

const PROMPT_CATEGORIES: PromptTemplate['category'][] = [
  'System Prompts',
  'Harness Loaders',
  'Architecture',
  'Implementation',
  'Debugging',
  'Review',
  'Testing',
  'UI',
  'Research',
];

const emptyPromptDraft = (): PromptDraft => ({
  title: '',
  category: 'Implementation',
  purpose: '',
  compatibleAgent: '',
  prompt: '',
  tags: '',
  version: '1.0.0',
  relatedWorkflow: '',
  relatedProject: '',
  performanceNotes: '',
  notes: '',
});

export const AgentsView: React.FC<AgentsViewProps> = ({
  activeSubSection,
  onSelectSubSection,
  onShowToast,
}) => {
  const [selectedAgent, setSelectedAgent] = useState<AgentEntity>(AGENTS_LIBRARY[0]);
  const [prompts, setPrompts] = useState<PromptTemplate[]>([]);
  const [promptSearch, setPromptSearch] = useState('');
  const [promptCategory, setPromptCategory] = useState('All');
  const [promptLoading, setPromptLoading] = useState(false);
  const [promptError, setPromptError] = useState('');
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [editingPrompt, setEditingPrompt] = useState<PromptTemplate | null>(null);
  const [promptModalOpen, setPromptModalOpen] = useState(false);
  const [promptSaving, setPromptSaving] = useState(false);
  const [promptDeleting, setPromptDeleting] = useState(false);
  const [deletePromptTarget, setDeletePromptTarget] = useState<PromptTemplate | null>(null);
  const [promptFormError, setPromptFormError] = useState('');
  const [promptActionError, setPromptActionError] = useState('');
  const [promptDraft, setPromptDraft] = useState<PromptDraft>(emptyPromptDraft());

  const refreshPrompts = async () => {
    setPromptLoading(true);
    setPromptError('');
    try {
      setPrompts(await loadPrompts());
    } catch (error) {
      setPromptError(error instanceof Error ? error.message : String(error));
    } finally {
      setPromptLoading(false);
    }
  };

  useEffect(() => {
    if (activeSubSection === 'prompts') void refreshPrompts();
  }, [activeSubSection]);

  const filteredPrompts = useMemo(() => {
    const query = promptSearch.trim().toLowerCase();
    return prompts.filter((prompt) => {
      const matchesCategory = promptCategory === 'All' || prompt.category === promptCategory;
      const haystack = [
        prompt.title,
        prompt.purpose,
        prompt.prompt,
        prompt.compatibleAgent,
        ...(prompt.tags || []),
      ]
        .join(' ')
        .toLowerCase();
      return matchesCategory && (!query || haystack.includes(query));
    });
  }, [promptCategory, promptSearch, prompts]);

  const copyPrompt = async (prompt: PromptTemplate) => {
    await navigator.clipboard.writeText(prompt.prompt);
    setCopiedId(prompt.id);
    onShowToast('Prompt copied to clipboard.');
    window.setTimeout(() => setCopiedId(null), 1600);
  };

  const openCreatePrompt = () => {
    setPromptFormError('');
    setEditingPrompt(null);
    setPromptDraft(emptyPromptDraft());
    setPromptModalOpen(true);
  };

  const openEditPrompt = (prompt: PromptTemplate) => {
    setPromptFormError('');
    if (prompt.source === 'SEED') {
      onShowToast('Curated seed prompts are read-only. Create a user prompt to customize it.');
      return;
    }
    setEditingPrompt(prompt);
    setPromptDraft({
      title: prompt.title,
      category: prompt.category,
      purpose: prompt.purpose,
      compatibleAgent: prompt.compatibleAgent,
      prompt: prompt.prompt,
      tags: (prompt.tags || []).join(', '),
      version: prompt.version || '1.0.0',
      relatedWorkflow: prompt.relatedWorkflow,
      relatedProject: prompt.relatedProject || '',
      performanceNotes: prompt.performanceNotes,
      notes: prompt.notes || '',
    });
    setPromptModalOpen(true);
  };

  const savePrompt = async (event: React.FormEvent) => {
    event.preventDefault();
    setPromptSaving(true);
    setPromptFormError('');
    try {
      const payload = {
        title: promptDraft.title.trim(),
        category: promptDraft.category,
        purpose: promptDraft.purpose.trim(),
        compatibleAgent: promptDraft.compatibleAgent.trim(),
        prompt: promptDraft.prompt,
        variables: [],
        relatedWorkflow: promptDraft.relatedWorkflow.trim(),
        relatedProject: promptDraft.relatedProject.trim() || undefined,
        performanceNotes: promptDraft.performanceNotes.trim(),
        tags: promptDraft.tags
          .split(',')
          .map((tag) => tag.trim())
          .filter(Boolean),
        version: promptDraft.version.trim() || '1.0.0',
        notes: promptDraft.notes.trim() || undefined,
      };

      if (editingPrompt) {
        const updated = await updatePrompt({ ...editingPrompt, ...payload });
        setPrompts((current) =>
          current.map((prompt) => (prompt.id === updated.id ? updated : prompt))
        );
        onShowToast('Prompt updated.');
      } else {
        const created = await createPrompt(payload);
        setPrompts((current) => [created, ...current]);
        onShowToast('Prompt persisted.');
      }

      setPromptModalOpen(false);
      setEditingPrompt(null);
      setPromptDraft(emptyPromptDraft());
    } catch (error) {
      setPromptFormError(
        'Prompt save failed. ' + (error instanceof Error ? error.message : String(error))
      );
    } finally {
      setPromptSaving(false);
    }
  };

  const removePrompt = async () => {
    if (!deletePromptTarget) return;
    setPromptDeleting(true);
    setPromptActionError('');
    try {
      await deletePrompt(deletePromptTarget.id);
      setPrompts((current) =>
        current.filter((item) => item.id !== deletePromptTarget.id)
      );
      onShowToast('Prompt deleted.');
      setDeletePromptTarget(null);
    } catch (error) {
      setPromptActionError(
        'Prompt delete failed. ' + (error instanceof Error ? error.message : String(error))
      );
    } finally {
      setPromptDeleting(false);
    }
  };

  return (
    <div className="space-y-6 max-w-[1600px] mx-auto w-full pb-12">
      <div className="flex flex-col lg:flex-row lg:items-center justify-between pb-3 border-b border-neutral-800 gap-3">
        <div>
          <h1 className="text-lg font-semibold tracking-tight text-neutral-100">
            Agents & AI Systems
          </h1>
          <p className="text-xs text-neutral-400 mt-0.5">
            Curated model knowledge, persisted personal prompts, and evidence-backed role mappings.
          </p>
        </div>

        <div role="tablist" aria-label="Agent sections" className="flex items-center overflow-x-auto border border-neutral-800 bg-neutral-950 p-0.5 text-xs font-mono">
          {[
            { id: 'library', label: 'Agent Library' },
            { id: 'models', label: 'Model Reference' },
            { id: 'prompts', label: 'Prompt Library' },
            { id: 'role-mapping', label: 'Role Mapping' },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={activeSubSection === tab.id}
              onClick={() => onSelectSubSection(tab.id as AgentSubSection)}
              className={`px-3 py-1 whitespace-nowrap transition-colors ${
                activeSubSection === tab.id
                  ? 'bg-neutral-800 text-white font-medium'
                  : 'text-neutral-400 hover:text-white'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {(activeSubSection === 'library' || activeSubSection === 'models') && (
        <div className="space-y-4">
          <div className="border border-neutral-800 bg-neutral-950 p-4 flex flex-col md:flex-row md:items-center justify-between gap-3">
            <div>
              <div className="text-[10px] font-mono uppercase tracking-wider text-amber-400">
                CURATED_REFERENCE
              </div>
              <h2 className="text-sm font-semibold text-neutral-100 mt-1">
                Model and agent knowledge is curated, not live provider capability state.
              </h2>
              <p className="text-xs text-neutral-400 mt-1 max-w-3xl">
                Provider availability, context limits, and tool access may change. Runtime availability is
                established only when a configured server integration successfully executes.
              </p>
            </div>
            <div className="text-[11px] font-mono text-neutral-500 whitespace-nowrap">
              {AGENTS_LIBRARY.length} curated references
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
            <div className="lg:col-span-4 border border-neutral-800 bg-neutral-950 divide-y divide-neutral-800">
              {AGENTS_LIBRARY.map((agent) => (
                <button
                  key={agent.id}
                  type="button"
                  onClick={() => setSelectedAgent(agent)}
                  className={`w-full text-left p-3 transition-colors ${
                    selectedAgent.id === agent.id ? 'bg-neutral-900' : 'hover:bg-neutral-900/50'
                  }`}
                >
                  <div className="flex items-center justify-between gap-3">
                    <span className="text-xs font-semibold text-neutral-100">{agent.name}</span>
                    <span className="font-mono text-[9px] text-neutral-500">{agent.status}</span>
                  </div>
                  <div className="text-[10px] font-mono text-neutral-500 mt-1">
                    {agent.provider} · evaluated {agent.lastEvaluated}
                  </div>
                </button>
              ))}
            </div>

            <article className="lg:col-span-8 border border-neutral-800 bg-neutral-950 p-5 space-y-5">
              <header className="pb-3 border-b border-neutral-800">
                <div className="flex items-center gap-2">
                  <Bot className="w-4 h-4 text-neutral-400" />
                  <h2 className="text-base font-semibold text-neutral-100">{selectedAgent.name}</h2>
                </div>
                <div className="text-xs font-mono text-neutral-400 mt-1">
                  {selectedAgent.provider} · {selectedAgent.model}
                </div>
              </header>

              <div>
                <div className="text-[10px] font-mono uppercase text-neutral-500">Primary Use</div>
                <p className="text-xs text-neutral-300 mt-1 leading-relaxed">{selectedAgent.primaryUse}</p>
              </div>

              <div className="grid sm:grid-cols-2 gap-5">
                <div>
                  <div className="text-[10px] font-mono uppercase text-emerald-400">Strengths</div>
                  <ul className="mt-2 space-y-1 text-xs text-neutral-300">
                    {selectedAgent.strengths.map((item) => (
                      <li key={item}>— {item}</li>
                    ))}
                  </ul>
                </div>
                <div>
                  <div className="text-[10px] font-mono uppercase text-amber-400">Known Limits</div>
                  <ul className="mt-2 space-y-1 text-xs text-neutral-300">
                    {selectedAgent.weaknesses.map((item) => (
                      <li key={item}>— {item}</li>
                    ))}
                  </ul>
                </div>
              </div>

              <div className="grid sm:grid-cols-2 gap-3 border-t border-neutral-800 pt-4 text-xs">
                <div>
                  <span className="font-mono text-[10px] uppercase text-neutral-500">Context Reference</span>
                  <p className="text-neutral-300 mt-1">{selectedAgent.contextCapability}</p>
                </div>
                <div>
                  <span className="font-mono text-[10px] uppercase text-neutral-500">Tool Access Reference</span>
                  <p className="text-neutral-300 mt-1">{selectedAgent.toolAccess}</p>
                </div>
              </div>
            </article>
          </div>
        </div>
      )}

      {activeSubSection === 'prompts' && (
        <div className="space-y-4">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
            <div>
              <div className="text-[10px] font-mono uppercase tracking-wider text-emerald-400">
                PERSISTED + CURATED
              </div>
              <p className="text-xs text-neutral-400 mt-1">
                Seed prompts are read-only references. User-created prompts persist in SQLite.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <div className="relative">
                <Search className="w-3.5 h-3.5 text-neutral-500 absolute left-2.5 top-1/2 -translate-y-1/2" />
                <input
                  value={promptSearch}
                  onChange={(event) => setPromptSearch(event.target.value)}
                  placeholder="Search prompts, tags, agents…"
                  aria-label="Search Prompt Library"
                  className="w-56 bg-neutral-900 border border-neutral-800 text-neutral-200 pl-8 pr-3 py-1.5 text-xs focus:outline-none focus:border-neutral-600"
                />
              </div>
              <select
                aria-label="Filter prompts by category"
                value={promptCategory}
                onChange={(event) => setPromptCategory(event.target.value)}
                className="bg-neutral-900 border border-neutral-800 text-neutral-300 px-2 py-1.5 text-xs font-mono"
              >
                <option value="All">All categories</option>
                {PROMPT_CATEGORIES.map((category) => (
                  <option key={category} value={category}>
                    {category}
                  </option>
                ))}
              </select>
              <button
                type="button"
                onClick={() => void refreshPrompts()}
                disabled={promptLoading}
                className="p-2 text-neutral-400 hover:text-white disabled:opacity-50"
                aria-label="Refresh prompt library"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${promptLoading ? 'animate-spin' : ''}`} />
              </button>
              <button
                type="button"
                onClick={openCreatePrompt}
                className="flex items-center gap-1.5 px-3 py-1.5 bg-neutral-100 text-neutral-900 text-xs font-mono font-medium hover:bg-white"
              >
                <Plus className="w-3.5 h-3.5" />
                New Prompt
              </button>
            </div>
          </div>

          {promptError && (
            <div role="alert" className="border border-rose-900/60 bg-rose-950/20 p-4 text-xs text-rose-200">
              Prompt Library failed to load. Existing prompts are unavailable until the connection recovers. {promptError}
            </div>
          )}

          {promptActionError && (
            <div role="alert" className="border border-rose-900/60 bg-rose-950/20 p-4 text-xs text-rose-200">
              {promptActionError}
            </div>
          )}

          {promptLoading && prompts.length === 0 ? (
            <div className="border border-neutral-800 bg-neutral-950 p-8 flex items-center gap-2 text-sm text-neutral-400">
              <Loader2 className="w-4 h-4 animate-spin" />
              Loading Prompt Library…
            </div>
          ) : filteredPrompts.length === 0 ? (
            <div className="border border-neutral-800 bg-neutral-950 p-8 text-center text-xs text-neutral-500">
              No prompts match the current search and category filter.
            </div>
          ) : (
            <div className="border border-neutral-800 bg-neutral-950 divide-y divide-neutral-800">
              {filteredPrompts.map((prompt) => (
                <article key={prompt.id} className="p-4 space-y-3">
                  <header className="flex flex-col md:flex-row md:items-start justify-between gap-3">
                    <div>
                      <div className="flex flex-wrap items-center gap-2 font-mono text-[10px]">
                        <span className={prompt.source === 'USER' ? 'text-emerald-400' : 'text-amber-400'}>
                          {prompt.source || 'SEED'}
                        </span>
                        <span className="text-neutral-700">·</span>
                        <span className="text-neutral-500">{prompt.category}</span>
                        <span className="text-neutral-700">·</span>
                        <span className="text-neutral-500">v{prompt.version || '1.0.0'}</span>
                      </div>
                      <h2 className="text-sm font-semibold text-neutral-100 mt-1">{prompt.title}</h2>
                      <p className="text-xs text-neutral-400 mt-1">{prompt.purpose}</p>
                    </div>
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => void copyPrompt(prompt)}
                        className="p-2 text-neutral-400 hover:text-white"
                        aria-label={'Copy ' + prompt.title}
                      >
                        {copiedId === prompt.id ? (
                          <Check className="w-3.5 h-3.5 text-emerald-400" />
                        ) : (
                          <Copy className="w-3.5 h-3.5" />
                        )}
                      </button>
                      {prompt.source === 'USER' && (
                        <>
                          <button
                            type="button"
                            onClick={() => openEditPrompt(prompt)}
                            className="p-2 text-neutral-400 hover:text-white"
                            aria-label={'Edit ' + prompt.title}
                          >
                            <Pencil className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => setDeletePromptTarget(prompt)}
                            className="p-2 text-neutral-500 hover:text-rose-300"
                            aria-label={'Delete ' + prompt.title}
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </>
                      )}
                    </div>
                  </header>

                  <pre className="max-h-52 overflow-auto whitespace-pre-wrap bg-neutral-900/60 border border-neutral-800 p-3 text-[11px] leading-relaxed text-neutral-300 font-mono">
                    {prompt.prompt}
                  </pre>

                  <footer className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[10px] font-mono text-neutral-500">
                    <span>Agent: {prompt.compatibleAgent}</span>
                    {prompt.relatedWorkflow && <span>Workflow: {prompt.relatedWorkflow}</span>}
                    {(prompt.tags || []).length > 0 && <span>Tags: {(prompt.tags || []).join(', ')}</span>}
                    <span>Updated: {prompt.lastUpdated}</span>
                  </footer>
                </article>
              ))}
            </div>
          )}
        </div>
      )}

      {activeSubSection === 'role-mapping' && (
        <div className="space-y-4">
          <div className="border border-neutral-800 bg-neutral-950 p-4">
            <div className="text-[10px] font-mono uppercase tracking-wider text-amber-400">
              CURATED_REFERENCE
            </div>
            <h2 className="text-sm font-semibold text-neutral-100 mt-1">
              Evidence-backed role mapping
            </h2>
            <p className="text-xs text-neutral-400 mt-1">
              These mappings are maintained reference knowledge, not runtime agent assignments.
            </p>
          </div>

          <div className="border border-neutral-800 bg-neutral-950 overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="border-b border-neutral-800 bg-neutral-900/60 font-mono text-[10px] text-neutral-500 uppercase tracking-wider">
                  <th className="py-2.5 px-4 font-medium">Role</th>
                  <th className="py-2.5 px-4 font-medium">Selected Reference</th>
                  <th className="py-2.5 px-4 font-medium hidden md:table-cell">Evaluation Basis</th>
                  <th className="py-2.5 px-4 font-medium">Confidence</th>
                  <th className="py-2.5 px-4 font-medium hidden lg:table-cell">Fallback</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-neutral-800">
                {ROLE_MAPPINGS.map((mapping) => (
                  <tr key={mapping.role}>
                    <td className="py-3 px-4 font-semibold text-neutral-100">{mapping.role}</td>
                    <td className="py-3 px-4 font-mono text-sky-400">{mapping.selectedAgent}</td>
                    <td className="py-3 px-4 hidden md:table-cell text-neutral-300 max-w-lg">
                      {mapping.evaluationBasis}
                    </td>
                    <td className="py-3 px-4 font-mono text-neutral-300">{mapping.confidence}</td>
                    <td className="py-3 px-4 hidden lg:table-cell font-mono text-neutral-400">
                      {mapping.fallbackAgent}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      <ModalDialog
        open={promptModalOpen}
        onClose={() => {
          if (!promptSaving) setPromptModalOpen(false);
        }}
        labelledBy="prompt-form-title"
        describedBy="prompt-form-description"
        className="max-w-3xl"
      >
        <div className="p-5 sm:p-6">
            <div className="flex items-center justify-between pb-3 border-b border-neutral-800">
              <div>
                <h3 id="prompt-form-title" className="text-sm font-semibold text-neutral-100">
                  {editingPrompt ? 'Edit User Prompt' : 'Create Personal Prompt'}
                </h3>
                <p id="prompt-form-description" className="text-[11px] text-neutral-500 mt-1">
                  User prompts persist in SQLite and remain separate from curated seeds.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setPromptModalOpen(false)}
                className="p-1.5 text-neutral-400 hover:text-white"
                aria-label="Close prompt form"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={savePrompt} className="grid grid-cols-1 sm:grid-cols-2 gap-3 mt-4 text-xs">
              {promptFormError && (
                <div role="alert" className="sm:col-span-2 border border-rose-900/60 bg-rose-950/20 p-3 text-rose-200">
                  {promptFormError}
                </div>
              )}
              <label className="space-y-1 sm:col-span-2">
                <span className="font-mono text-[10px] uppercase text-neutral-500">Title</span>
                <input
                  required
                  value={promptDraft.title}
                  onChange={(event) =>
                    setPromptDraft((current) => ({ ...current, title: event.target.value }))
                  }
                  className="w-full bg-neutral-900 border border-neutral-800 p-2 text-neutral-100"
                />
              </label>

              <label className="space-y-1">
                <span className="font-mono text-[10px] uppercase text-neutral-500">Category</span>
                <select
                  value={promptDraft.category}
                  onChange={(event) =>
                    setPromptDraft((current) => ({
                      ...current,
                      category: event.target.value as PromptTemplate['category'],
                    }))
                  }
                  className="w-full bg-neutral-900 border border-neutral-800 p-2 text-neutral-200"
                >
                  {PROMPT_CATEGORIES.map((category) => (
                    <option key={category} value={category}>
                      {category}
                    </option>
                  ))}
                </select>
              </label>

              <label className="space-y-1">
                <span className="font-mono text-[10px] uppercase text-neutral-500">Version</span>
                <input
                  required
                  value={promptDraft.version}
                  onChange={(event) =>
                    setPromptDraft((current) => ({ ...current, version: event.target.value }))
                  }
                  className="w-full bg-neutral-900 border border-neutral-800 p-2 text-neutral-100 font-mono"
                />
              </label>

              <label className="space-y-1 sm:col-span-2">
                <span className="font-mono text-[10px] uppercase text-neutral-500">Purpose</span>
                <textarea
                  required
                  rows={2}
                  value={promptDraft.purpose}
                  onChange={(event) =>
                    setPromptDraft((current) => ({ ...current, purpose: event.target.value }))
                  }
                  className="w-full bg-neutral-900 border border-neutral-800 p-2 text-neutral-100"
                />
              </label>

              <label className="space-y-1">
                <span className="font-mono text-[10px] uppercase text-neutral-500">
                  Intended Agent / Model
                </span>
                <input
                  required
                  value={promptDraft.compatibleAgent}
                  onChange={(event) =>
                    setPromptDraft((current) => ({
                      ...current,
                      compatibleAgent: event.target.value,
                    }))
                  }
                  className="w-full bg-neutral-900 border border-neutral-800 p-2 text-neutral-100"
                />
              </label>

              <label className="space-y-1">
                <span className="font-mono text-[10px] uppercase text-neutral-500">Tags</span>
                <input
                  value={promptDraft.tags}
                  onChange={(event) =>
                    setPromptDraft((current) => ({ ...current, tags: event.target.value }))
                  }
                  placeholder="debugging, ui, review"
                  className="w-full bg-neutral-900 border border-neutral-800 p-2 text-neutral-100"
                />
              </label>

              <label className="space-y-1 sm:col-span-2">
                <span className="font-mono text-[10px] uppercase text-neutral-500">Prompt</span>
                <textarea
                  required
                  rows={12}
                  value={promptDraft.prompt}
                  onChange={(event) =>
                    setPromptDraft((current) => ({ ...current, prompt: event.target.value }))
                  }
                  className="w-full bg-neutral-900 border border-neutral-800 p-3 text-neutral-100 font-mono text-[11px] leading-relaxed"
                />
              </label>

              <label className="space-y-1">
                <span className="font-mono text-[10px] uppercase text-neutral-500">Workflow</span>
                <input
                  value={promptDraft.relatedWorkflow}
                  onChange={(event) =>
                    setPromptDraft((current) => ({
                      ...current,
                      relatedWorkflow: event.target.value,
                    }))
                  }
                  className="w-full bg-neutral-900 border border-neutral-800 p-2 text-neutral-100"
                />
              </label>

              <label className="space-y-1">
                <span className="font-mono text-[10px] uppercase text-neutral-500">Project</span>
                <input
                  value={promptDraft.relatedProject}
                  onChange={(event) =>
                    setPromptDraft((current) => ({
                      ...current,
                      relatedProject: event.target.value,
                    }))
                  }
                  className="w-full bg-neutral-900 border border-neutral-800 p-2 text-neutral-100"
                />
              </label>

              <label className="space-y-1 sm:col-span-2">
                <span className="font-mono text-[10px] uppercase text-neutral-500">Notes</span>
                <textarea
                  rows={2}
                  value={promptDraft.notes}
                  onChange={(event) =>
                    setPromptDraft((current) => ({ ...current, notes: event.target.value }))
                  }
                  className="w-full bg-neutral-900 border border-neutral-800 p-2 text-neutral-100"
                />
              </label>

              <label className="space-y-1 sm:col-span-2">
                <span className="font-mono text-[10px] uppercase text-neutral-500">
                  Performance Notes
                </span>
                <textarea
                  rows={2}
                  value={promptDraft.performanceNotes}
                  onChange={(event) =>
                    setPromptDraft((current) => ({
                      ...current,
                      performanceNotes: event.target.value,
                    }))
                  }
                  className="w-full bg-neutral-900 border border-neutral-800 p-2 text-neutral-100"
                />
              </label>

              <div className="sm:col-span-2 pt-3 border-t border-neutral-800 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setPromptModalOpen(false)}
                  className="px-3 py-1.5 text-neutral-400 hover:text-white font-mono"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={promptSaving}
                  className="px-4 py-1.5 bg-neutral-100 text-neutral-900 hover:bg-white disabled:opacity-50 font-mono font-medium flex items-center gap-2"
                >
                  {promptSaving && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                  {editingPrompt ? 'Save Changes' : 'Persist Prompt'}
                </button>
              </div>
            </form>
          </div>
      </ModalDialog>

      <ConfirmDialog
        open={Boolean(deletePromptTarget)}
        title="Delete prompt"
        description={
          deletePromptTarget
            ? '"' + deletePromptTarget.title + '" will be permanently removed from your personal Prompt Library.'
            : ''
        }
        confirmLabel="Delete Prompt"
        destructive
        busy={promptDeleting}
        onConfirm={() => void removePrompt()}
        onCancel={() => {
          if (!promptDeleting) setDeletePromptTarget(null);
        }}
      />
    </div>
  );
};
