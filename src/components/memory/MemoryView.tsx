import React, { useEffect, useMemo, useState } from 'react';
import { ActivityEvent, MemoryRecord, MemorySubSection } from '../../types';
import {
  createMemory,
  deleteMemory,
  loadActivity,
  loadMemory,
  updateMemory,
} from '../../lib/api';
import { ModalDialog } from '../common/ModalDialog';
import { ConfirmDialog } from '../common/ConfirmDialog';
import {
  CheckCircle2,
  Loader2,
  Pencil,
  Plus,
  RefreshCw,
  Trash2,
  X,
} from 'lucide-react';

interface MemoryViewProps {
  activeSubSection: MemorySubSection;
  onSelectSubSection: (sub: MemorySubSection) => void;
  onShowToast: (msg: string) => void;
}

type MemoryDraft = {
  type: 'LESSON' | 'DECISION' | 'INCIDENT';
  title: string;
  problem: string;
  rootCause: string;
  resolution: string;
  preventativeInvariant: string;
  affectedProject: string;
  evidence: string;
  promotedToHarness: boolean;
  harnessVersion: string;
  date: string;
  relatedEntities: string;
};

const emptyDraft = (): MemoryDraft => ({
  type: 'LESSON',
  title: '',
  problem: '',
  rootCause: '',
  resolution: '',
  preventativeInvariant: '',
  affectedProject: '',
  evidence: '',
  promotedToHarness: false,
  harnessVersion: '',
  date: new Date().toISOString().slice(0, 10),
  relatedEntities: '',
});

export const MemoryView: React.FC<MemoryViewProps> = ({
  activeSubSection,
  onSelectSubSection,
  onShowToast,
}) => {
  const [records, setRecords] = useState<MemoryRecord[]>([]);
  const [timeline, setTimeline] = useState<ActivityEvent[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<MemoryRecord | null>(null);
  const [formError, setFormError] = useState('');
  const [actionError, setActionError] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editing, setEditing] = useState<MemoryRecord | null>(null);
  const [draft, setDraft] = useState<MemoryDraft>(emptyDraft());

  const refresh = async () => {
    setLoading(true);
    setLoadError('');
    try {
      const [memory, activity] = await Promise.all([loadMemory(), loadActivity()]);
      setRecords(memory);
      setTimeline(activity);
    } catch (error) {
      setLoadError(error instanceof Error ? error.message : String(error));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void refresh();
  }, []);

  const visibleRecords = useMemo(
    () =>
      records.filter((record) =>
        activeSubSection === 'decisions'
          ? record.type === 'DECISION'
          : activeSubSection === 'lessons'
            ? record.type !== 'DECISION'
            : false
      ),
    [activeSubSection, records]
  );

  const openCreate = () => {
    setFormError('');
    setEditing(null);
    setDraft(emptyDraft());
    setIsModalOpen(true);
  };

  const openEdit = (record: MemoryRecord) => {
    setFormError('');
    setEditing(record);
    setDraft({
      type: record.type === 'DECISION' || record.type === 'INCIDENT' ? record.type : 'LESSON',
      title: record.title,
      problem: record.problem,
      rootCause: record.rootCause || '',
      resolution: record.resolution,
      preventativeInvariant: record.preventativeInvariant || '',
      affectedProject: record.affectedProject,
      evidence: record.evidence,
      promotedToHarness: record.promotedToHarness,
      harnessVersion: record.harnessVersion || '',
      date: record.date,
      relatedEntities: record.relatedEntities.join(', '),
    });
    setIsModalOpen(true);
  };

  const saveRecord = async (event: React.FormEvent) => {
    event.preventDefault();
    setSaving(true);
    setFormError('');
    try {
      const payload = {
        type: draft.type,
        title: draft.title.trim(),
        problem: draft.problem.trim(),
        rootCause: draft.rootCause.trim() || undefined,
        resolution: draft.resolution.trim(),
        preventativeInvariant: draft.preventativeInvariant.trim() || undefined,
        affectedProject: draft.affectedProject.trim(),
        evidence: draft.evidence.trim(),
        promotedToHarness: draft.promotedToHarness,
        harnessVersion: draft.harnessVersion.trim() || undefined,
        date: draft.date,
        relatedEntities: draft.relatedEntities
          .split(',')
          .map((value) => value.trim())
          .filter(Boolean),
      };

      if (editing) {
        const updated = await updateMemory({ ...editing, ...payload });
        setRecords((current) =>
          current.map((record) => (record.id === updated.id ? updated : record))
        );
        onShowToast('Engineering memory updated.');
      } else {
        const created = await createMemory(payload);
        setRecords((current) => [created, ...current]);
        onShowToast('Engineering memory persisted.');
      }

      setTimeline(await loadActivity());
      setIsModalOpen(false);
      setEditing(null);
      setDraft(emptyDraft());
    } catch (error) {
      setFormError(
        'Memory save failed. ' + (error instanceof Error ? error.message : String(error))
      );
    } finally {
      setSaving(false);
    }
  };

  const removeRecord = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    setActionError('');
    try {
      await deleteMemory(deleteTarget.id);
      setRecords((current) => current.filter((item) => item.id !== deleteTarget.id));
      setTimeline(await loadActivity());
      onShowToast('Engineering memory deleted.');
      setDeleteTarget(null);
    } catch (error) {
      setActionError(
        'Memory delete failed. ' + (error instanceof Error ? error.message : String(error))
      );
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="space-y-6 max-w-[1600px] mx-auto w-full pb-12">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-3 border-b border-neutral-800 gap-3">
        <div>
          <h1 className="text-lg font-semibold tracking-tight text-neutral-100">
            Engineering Memory & Decisions
          </h1>
          <p className="text-xs text-neutral-400 mt-0.5">
            Persistent decisions, lessons, incidents, and the audit trail they generate.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div role="tablist" aria-label="Engineering Memory sections" className="flex items-center border border-neutral-800 bg-neutral-950 p-0.5 text-xs font-mono overflow-x-auto max-w-full">
            {[
              { id: 'decisions', label: 'Decisions' },
              { id: 'lessons', label: 'Lessons & Incidents' },
              { id: 'activity', label: 'Activity Log' },
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={activeSubSection === tab.id}
                onClick={() => onSelectSubSection(tab.id as MemorySubSection)}
                className={`px-3 py-1 transition-colors whitespace-nowrap ${
                  activeSubSection === tab.id
                    ? 'bg-neutral-800 text-white font-medium'
                    : 'text-neutral-400 hover:text-white'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={() => void refresh()}
            disabled={loading}
            className="p-2 text-neutral-400 hover:text-white disabled:opacity-50"
            aria-label="Refresh engineering memory"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
          </button>

          <button
            type="button"
            onClick={openCreate}
            className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-mono text-neutral-900 bg-neutral-100 hover:bg-white font-medium"
          >
            <Plus className="w-3.5 h-3.5" />
            Record Memory
          </button>
        </div>
      </div>

      {loadError && (
        <div className="border border-rose-900/60 bg-rose-950/20 p-4 text-xs text-rose-300">
          Failed to load persisted memory: {loadError}
        </div>
      )}

      {loading && records.length === 0 ? (
        <div className="border border-neutral-800 bg-neutral-950 p-8 text-sm text-neutral-400 flex items-center gap-2">
          <Loader2 className="w-4 h-4 animate-spin" />
          Loading persisted engineering memory…
        </div>
      ) : activeSubSection === 'activity' ? (
        <div className="border border-neutral-800 bg-neutral-950 divide-y divide-neutral-800">
          {timeline.length === 0 ? (
            <div className="p-8 text-center text-xs text-neutral-500 font-mono">
              No activity has been recorded yet.
            </div>
          ) : (
            timeline.map((event) => (
              <div key={event.id} className="p-4 space-y-1">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1 text-[11px] font-mono text-neutral-400">
                  <div>
                    <span className="text-neutral-200 font-semibold">{event.project}</span>
                    <span className="mx-2 text-neutral-700">·</span>
                    <span className="text-sky-400">{event.type}</span>
                  </div>
                  <span className="tabular-nums">{event.timestamp}</span>
                </div>
                <p className="text-xs text-neutral-200 leading-relaxed">{event.description}</p>
                <div className="text-[10px] font-mono text-neutral-500">
                  Actor: {event.actor} · Evidence: {event.evidence}
                </div>
              </div>
            ))
          )}
        </div>
      ) : visibleRecords.length === 0 ? (
        <div className="border border-neutral-800 bg-neutral-950 p-8 text-center">
          <p className="text-sm text-neutral-300">No records in this view.</p>
          <p className="text-xs text-neutral-500 mt-1">
            Create a record and it will persist in SQLite across refreshes and restarts.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {visibleRecords.map((record) => (
            <article key={record.id} className="border border-neutral-800 bg-neutral-950 p-5 space-y-3">
              <header className="flex flex-col sm:flex-row sm:items-start justify-between gap-3 pb-3 border-b border-neutral-800">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-mono text-xs text-sky-400">{record.id}</span>
                    <span className="text-neutral-700">·</span>
                    <span className="font-mono text-[10px] uppercase text-neutral-500">{record.type}</span>
                  </div>
                  <h2 className="text-sm font-semibold text-neutral-100 mt-1">{record.title}</h2>
                  <div className="text-[11px] font-mono text-neutral-500 mt-1">
                    {record.affectedProject} · {record.date}
                  </div>
                </div>
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() => openEdit(record)}
                    className="p-2 text-neutral-400 hover:text-white"
                    aria-label={'Edit ' + record.title}
                  >
                    <Pencil className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setDeleteTarget(record)}
                    className="p-2 text-neutral-500 hover:text-rose-300"
                    aria-label={'Delete ' + record.title}
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </header>

              <div className="grid gap-3 text-xs">
                <div>
                  <span className="text-[10px] font-mono uppercase text-neutral-500">Context / Problem</span>
                  <p className="text-neutral-300 leading-relaxed mt-1">{record.problem}</p>
                </div>
                {record.rootCause && (
                  <div>
                    <span className="text-[10px] font-mono uppercase text-rose-400">Root Cause</span>
                    <p className="text-neutral-300 leading-relaxed mt-1">{record.rootCause}</p>
                  </div>
                )}
                <div>
                  <span className="text-[10px] font-mono uppercase text-emerald-400">Resolution</span>
                  <p className="text-neutral-200 leading-relaxed mt-1">{record.resolution}</p>
                </div>
                {record.preventativeInvariant && (
                  <div>
                    <span className="text-[10px] font-mono uppercase text-amber-400">
                      Preventative Invariant
                    </span>
                    <p className="text-neutral-300 leading-relaxed mt-1">
                      {record.preventativeInvariant}
                    </p>
                  </div>
                )}
              </div>

              <footer className="pt-3 border-t border-neutral-800 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-[10px] font-mono text-neutral-500">
                <span>Evidence: {record.evidence || 'None recorded'}</span>
                {record.promotedToHarness && (
                  <span className="flex items-center gap-1 text-emerald-400">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    Promoted to Harness{record.harnessVersion ? ' · ' + record.harnessVersion : ''}
                  </span>
                )}
              </footer>
            </article>
          ))}
        </div>
      )}

      <ModalDialog
        open={isModalOpen}
        onClose={() => {
          if (!saving) setIsModalOpen(false);
        }}
        labelledBy="memory-form-title"
        describedBy="memory-form-description"
        className="max-w-2xl"
      >
        <div className="p-5 sm:p-6">
            <div className="flex items-center justify-between pb-3 border-b border-neutral-800">
              <div>
                <h3 id="memory-form-title" className="text-sm font-semibold text-neutral-100">
                  {editing ? 'Edit Engineering Memory' : 'Record Engineering Memory'}
                </h3>
                <p id="memory-form-description" className="text-[11px] text-neutral-500 mt-1">
                  Saved through the platform API and persisted in SQLite.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setIsModalOpen(false)}
                className="p-1.5 text-neutral-400 hover:text-white"
                aria-label="Close memory form"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={saveRecord} className="grid grid-cols-1 sm:grid-cols-2 gap-3 mt-4 text-xs">
              {formError && (
                <div role="alert" className="sm:col-span-2 border border-rose-900/60 bg-rose-950/20 p-3 text-rose-200">
                  {formError}
                </div>
              )}
              <label className="space-y-1">
                <span className="font-mono text-[10px] uppercase text-neutral-500">Type</span>
                <select
                  value={draft.type}
                  onChange={(event) =>
                    setDraft((current) => ({
                      ...current,
                      type: event.target.value as MemoryDraft['type'],
                    }))
                  }
                  className="w-full bg-neutral-900 border border-neutral-800 p-2 text-neutral-200"
                >
                  <option value="LESSON">Lesson</option>
                  <option value="DECISION">Decision</option>
                  <option value="INCIDENT">Incident</option>
                </select>
              </label>

              <label className="space-y-1">
                <span className="font-mono text-[10px] uppercase text-neutral-500">Date</span>
                <input
                  type="date"
                  required
                  value={draft.date}
                  onChange={(event) =>
                    setDraft((current) => ({ ...current, date: event.target.value }))
                  }
                  className="w-full bg-neutral-900 border border-neutral-800 p-2 text-neutral-200 font-mono"
                />
              </label>

              <label className="space-y-1 sm:col-span-2">
                <span className="font-mono text-[10px] uppercase text-neutral-500">Title</span>
                <input
                  required
                  value={draft.title}
                  onChange={(event) =>
                    setDraft((current) => ({ ...current, title: event.target.value }))
                  }
                  className="w-full bg-neutral-900 border border-neutral-800 p-2 text-neutral-100"
                />
              </label>

              <label className="space-y-1">
                <span className="font-mono text-[10px] uppercase text-neutral-500">
                  Affected Project
                </span>
                <input
                  required
                  value={draft.affectedProject}
                  onChange={(event) =>
                    setDraft((current) => ({
                      ...current,
                      affectedProject: event.target.value,
                    }))
                  }
                  className="w-full bg-neutral-900 border border-neutral-800 p-2 text-neutral-100"
                />
              </label>

              <label className="space-y-1">
                <span className="font-mono text-[10px] uppercase text-neutral-500">
                  Related Entities
                </span>
                <input
                  value={draft.relatedEntities}
                  onChange={(event) =>
                    setDraft((current) => ({
                      ...current,
                      relatedEntities: event.target.value,
                    }))
                  }
                  placeholder="repo, experiment, agent"
                  className="w-full bg-neutral-900 border border-neutral-800 p-2 text-neutral-100"
                />
              </label>

              {[
                ['problem', 'Context / Problem'],
                ['rootCause', 'Root Cause'],
                ['resolution', 'Resolution'],
                ['preventativeInvariant', 'Preventative Invariant'],
                ['evidence', 'Evidence'],
              ].map(([field, label]) => (
                <label key={field} className="space-y-1 sm:col-span-2">
                  <span className="font-mono text-[10px] uppercase text-neutral-500">{label}</span>
                  <textarea
                    rows={field === 'resolution' ? 4 : 3}
                    required={field === 'problem' || field === 'resolution'}
                    value={draft[field as keyof MemoryDraft] as string}
                    onChange={(event) =>
                      setDraft((current) => ({ ...current, [field]: event.target.value }))
                    }
                    className="w-full bg-neutral-900 border border-neutral-800 p-2 text-neutral-100 leading-relaxed"
                  />
                </label>
              ))}

              <label className="sm:col-span-2 flex items-center gap-2 py-2 text-neutral-300">
                <input
                  type="checkbox"
                  checked={draft.promotedToHarness}
                  onChange={(event) =>
                    setDraft((current) => ({
                      ...current,
                      promotedToHarness: event.target.checked,
                    }))
                  }
                />
                Promoted to canonical Harness
              </label>

              {draft.promotedToHarness && (
                <label className="space-y-1 sm:col-span-2">
                  <span className="font-mono text-[10px] uppercase text-neutral-500">
                    Harness Version / SHA
                  </span>
                  <input
                    value={draft.harnessVersion}
                    onChange={(event) =>
                      setDraft((current) => ({
                        ...current,
                        harnessVersion: event.target.value,
                      }))
                    }
                    className="w-full bg-neutral-900 border border-neutral-800 p-2 text-neutral-100 font-mono"
                  />
                </label>
              )}

              <div className="sm:col-span-2 pt-3 border-t border-neutral-800 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-3 py-1.5 text-neutral-400 hover:text-white font-mono"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="px-4 py-1.5 bg-neutral-100 text-neutral-900 hover:bg-white disabled:opacity-50 font-mono font-medium flex items-center gap-2"
                >
                  {saving && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                  {editing ? 'Save Changes' : 'Persist Record'}
                </button>
              </div>
            </form>
          </div>
      </ModalDialog>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete engineering memory"
        description={
          deleteTarget
            ? '"' + deleteTarget.title + '" will be permanently removed from Engineering Memory. The deletion event remains in the audit trail.'
            : ''
        }
        confirmLabel="Delete Record"
        destructive
        busy={deleting}
        onConfirm={() => void removeRecord()}
        onCancel={() => {
          if (!deleting) setDeleteTarget(null);
        }}
      />
    </div>
  );
};
