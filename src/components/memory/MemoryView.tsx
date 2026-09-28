import React, { useState } from 'react';
import { MemorySubSection, MemoryRecord, ActivityEvent } from '../../types';
import { ENGINEERING_MEMORY, ACTIVITY_TIMELINE } from '../../data/memoryData';
import { History, Plus, FileText, CheckCircle2, ShieldAlert, ArrowRight, X } from 'lucide-react';

interface MemoryViewProps {
  activeSubSection: MemorySubSection;
  onSelectSubSection: (sub: MemorySubSection) => void;
  onShowToast: (msg: string) => void;
}

export const MemoryView: React.FC<MemoryViewProps> = ({
  activeSubSection,
  onSelectSubSection,
  onShowToast,
}) => {
  const [records, setRecords] = useState<MemoryRecord[]>(ENGINEERING_MEMORY);
  const [timeline, setTimeline] = useState<ActivityEvent[]>(ACTIVITY_TIMELINE);
  const [isModalOpen, setIsModalOpen] = useState(false);

  // Form State
  const [newType, setNewType] = useState<'LESSON' | 'DECISION' | 'INCIDENT'>('LESSON');
  const [newTitle, setNewTitle] = useState('');
  const [newProblem, setNewProblem] = useState('');
  const [newResolution, setNewResolution] = useState('');
  const [newProject, setNewProject] = useState('Talibon Intra-Office Portal');

  const handleCreateRecord = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim()) return;

    const newId = `${newType}-${String(records.length + 45).padStart(4, '0')}`;
    const newRec: MemoryRecord = {
      id: newId,
      type: newType,
      title: newTitle,
      problem: newProblem,
      resolution: newResolution,
      affectedProject: newProject,
      evidence: 'Recorded interactively in Engineering Memory by Jhayr',
      promotedToHarness: false,
      date: new Date().toISOString().split('T')[0],
      relatedEntities: [newProject],
    };

    setRecords([newRec, ...records]);

    // Also add to activity
    const newAct: ActivityEvent = {
      id: `act-${Date.now()}`,
      timestamp: new Date().toISOString().replace('T', ' ').substring(0, 16),
      type: newType === 'DECISION' ? 'DECISION_LOGGED' : 'LESSON_RECORDED',
      project: newProject,
      description: `${newType}: ${newTitle}`,
      evidence: 'Captured in local memory registry',
      actor: 'Jhayr',
      isSampleData: false,
    };
    setTimeline([newAct, ...timeline]);

    setIsModalOpen(false);
    setNewTitle('');
    setNewProblem('');
    setNewResolution('');
    onShowToast(`Recorded ${newId} in Engineering Memory.`);
  };

  return (
    <div className="space-y-6 max-w-6xl mx-auto pb-12">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-3 border-b border-neutral-800 gap-3">
        <div>
          <h1 className="text-lg font-semibold tracking-tight text-neutral-100 font-sans">
            Engineering Memory & Decisions
          </h1>
          <p className="text-xs text-neutral-400 mt-0.5">
            Long-term knowledge retention: architecture decision records (ADRs), post-mortem incident analyses, and verified lessons.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <div className="flex items-center border border-neutral-800 bg-neutral-950 p-0.5 text-xs font-mono">
            {[
              { id: 'decisions', label: 'Decisions (ADRs)' },
              { id: 'lessons', label: 'Lessons Learned' },
              { id: 'activity', label: 'Activity Log' },
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => onSelectSubSection(tab.id as MemorySubSection)}
                className={`px-3 py-1 transition-colors ${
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
            onClick={() => setIsModalOpen(true)}
            className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-mono text-neutral-900 bg-neutral-100 hover:bg-white font-medium transition-colors"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Record Memory</span>
          </button>
        </div>
      </div>

      {/* SUB-SECTION 1: DECISIONS (ADRs) */}
      {activeSubSection === 'decisions' && (
        <div className="space-y-4">
          <div className="border border-neutral-800 bg-neutral-950 p-4">
            <h2 className="text-xs font-mono uppercase tracking-wider text-neutral-400">
              Architecture Decision Records (ADRs)
            </h2>
            <p className="text-xs text-neutral-400 mt-1 font-sans">
              Structural engineering choices, tradeoffs evaluated, and concrete rationale.
            </p>
          </div>

          <div className="space-y-4">
            {records
              .filter((r) => r.type === 'DECISION')
              .map((adr) => (
                <div key={adr.id} className="border border-neutral-800 bg-neutral-950 p-5 space-y-3">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between border-b border-neutral-800 pb-2.5 gap-2">
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-xs font-bold text-sky-400">{adr.id}</span>
                      <span className="text-neutral-700">·</span>
                      <h3 className="text-sm font-semibold text-neutral-100 font-sans">{adr.title}</h3>
                    </div>
                    <div className="font-mono text-[11px] text-neutral-400">
                      <span>{adr.affectedProject}</span>
                      <span className="mx-1.5 text-neutral-700">·</span>
                      <span>{adr.date}</span>
                    </div>
                  </div>

                  <div className="space-y-2 text-xs font-sans">
                    <div className="space-y-1">
                      <span className="text-[10px] font-mono uppercase text-neutral-500 block">Context & Problem</span>
                      <p className="text-neutral-300 leading-relaxed">{adr.problem}</p>
                    </div>

                    <div className="space-y-1 pt-1">
                      <span className="text-[10px] font-mono uppercase text-emerald-400 block font-semibold">Adopted Resolution</span>
                      <p className="text-neutral-200 bg-neutral-900/50 p-3 border border-neutral-800 leading-relaxed font-sans">
                        {adr.resolution}
                      </p>
                    </div>

                    <div className="pt-2 text-[11px] font-mono text-neutral-400">
                      <span className="text-neutral-500">Supporting Evidence: </span>
                      <span className="text-neutral-300">{adr.evidence}</span>
                    </div>
                  </div>
                </div>
              ))}
          </div>
        </div>
      )}

      {/* SUB-SECTION 2: LESSONS & INCIDENTS */}
      {activeSubSection === 'lessons' && (
        <div className="space-y-4">
          <div className="border border-neutral-800 bg-neutral-950 p-4">
            <h2 className="text-xs font-mono uppercase tracking-wider text-neutral-400">
              Recorded Engineering Lessons & Incidents
            </h2>
            <p className="text-xs text-neutral-400 mt-1 font-sans">
              Failure post-mortems and preventative invariants promoted into KIKIAM Harness doctrine.
            </p>
          </div>

          <div className="space-y-4">
            {records
              .filter((r) => r.type !== 'DECISION')
              .map((rec) => (
                <div key={rec.id} className="border border-neutral-800 bg-neutral-950 p-5 space-y-3">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between border-b border-neutral-800 pb-2.5 gap-2">
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-xs font-bold text-amber-400">{rec.id}</span>
                      <span className="text-neutral-700">·</span>
                      <h3 className="text-sm font-semibold text-neutral-100 font-sans">{rec.title}</h3>
                    </div>
                    <div className="flex items-center gap-2 font-mono text-[11px] text-neutral-400">
                      <span>{rec.affectedProject}</span>
                      <span>·</span>
                      <span>{rec.date}</span>
                    </div>
                  </div>

                  <div className="space-y-2 text-xs font-sans">
                    <div className="space-y-1">
                      <span className="text-[10px] font-mono uppercase text-neutral-500 block">Observed Failure / Problem</span>
                      <p className="text-neutral-300 leading-relaxed">{rec.problem}</p>
                    </div>

                    {rec.rootCause && (
                      <div className="space-y-1 pt-1">
                        <span className="text-[10px] font-mono uppercase text-rose-400 block font-semibold">Root Cause</span>
                        <p className="text-rose-300/90 font-mono text-[11px] bg-rose-950/20 p-2.5 border border-rose-900/40">
                          {rec.rootCause}
                        </p>
                      </div>
                    )}

                    <div className="space-y-1 pt-1">
                      <span className="text-[10px] font-mono uppercase text-emerald-400 block font-semibold">Resolution & Preventative Invariant</span>
                      <p className="text-neutral-200 bg-neutral-900/50 p-2.5 border border-neutral-800 leading-relaxed">
                        {rec.resolution}
                      </p>
                    </div>

                    <div className="pt-2 border-t border-neutral-900 flex flex-wrap items-center justify-between gap-2 text-[11px] font-mono text-neutral-400">
                      <div>
                        <span className="text-neutral-500">Evidence: </span>
                        <span className="text-neutral-300">{rec.evidence}</span>
                      </div>

                      {rec.promotedToHarness && (
                        <div className="flex items-center gap-1.5 text-emerald-400">
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          <span>Promoted into Doctrine ({rec.harnessVersion})</span>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              ))}
          </div>
        </div>
      )}

      {/* SUB-SECTION 3: ACTIVITY TIMELINE */}
      {activeSubSection === 'activity' && (
        <div className="space-y-4">
          <div className="border border-neutral-800 bg-neutral-950 p-4">
            <h2 className="text-xs font-mono uppercase tracking-wider text-neutral-400">
              System Activity & Audit Timeline
            </h2>
            <p className="text-xs text-neutral-400 mt-1 font-sans">
              Chronological log of verified engineering milestones, slice completions, and doctrine updates.
            </p>
          </div>

          <div className="border border-neutral-800 bg-neutral-950 divide-y divide-neutral-850 font-mono text-xs">
            {timeline.map((act) => (
              <div key={act.id} className="p-4 space-y-1 hover:bg-neutral-900/30 transition-colors">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1 text-[11px] text-neutral-400">
                  <div className="flex items-center gap-2">
                    <span className="text-neutral-100 font-bold font-sans">{act.project}</span>
                    <span className="text-neutral-600">·</span>
                    <span className="text-sky-400">{act.type}</span>
                  </div>
                  <span>{act.timestamp}</span>
                </div>
                <p className="text-neutral-200 font-sans text-xs pt-1 leading-relaxed">
                  {act.description}
                </p>
                <div className="flex items-center gap-3 pt-1 text-[10px] text-neutral-500">
                  <span>Actor: {act.actor}</span>
                  <span>·</span>
                  <span>Evidence: {act.evidence}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* MODAL: RECORD MEMORY / DECISION */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="w-full max-w-lg bg-neutral-950 border border-neutral-700 p-6 space-y-4">
            <div className="flex items-center justify-between border-b border-neutral-800 pb-3">
              <h3 className="text-sm font-bold text-neutral-100 font-sans">
                Record Engineering Memory
              </h3>
              <button
                type="button"
                onClick={() => setIsModalOpen(false)}
                className="text-neutral-400 hover:text-white"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleCreateRecord} className="space-y-3 text-xs font-sans">
              <div className="space-y-1">
                <label className="text-[11px] font-mono text-neutral-400 uppercase tracking-wider block">
                  Record Type
                </label>
                <select
                  value={newType}
                  onChange={(e) => setNewType(e.target.value as any)}
                  className="w-full bg-neutral-900 border border-neutral-800 text-neutral-200 p-2 font-mono"
                >
                  <option value="LESSON">Lesson Learned (Root cause + resolution)</option>
                  <option value="DECISION">Architecture Decision (ADR)</option>
                  <option value="INCIDENT">Incident Analysis</option>
                </select>
              </div>

              <div className="space-y-1">
                <label className="text-[11px] font-mono text-neutral-400 uppercase tracking-wider block">
                  Title
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Preventing cross-slice UI modifications"
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  className="w-full bg-neutral-900 border border-neutral-800 p-2 text-neutral-100"
                />
              </div>

              <div className="space-y-1">
                <label className="text-[11px] font-mono text-neutral-400 uppercase tracking-wider block">
                  Affected Project
                </label>
                <input
                  type="text"
                  value={newProject}
                  onChange={(e) => setNewProject(e.target.value)}
                  className="w-full bg-neutral-900 border border-neutral-800 p-2 text-neutral-100 font-mono"
                />
              </div>

              <div className="space-y-1">
                <label className="text-[11px] font-mono text-neutral-400 uppercase tracking-wider block">
                  Observed Problem / Context
                </label>
                <textarea
                  rows={2}
                  required
                  placeholder="Describe failure state or architectural conflict..."
                  value={newProblem}
                  onChange={(e) => setNewProblem(e.target.value)}
                  className="w-full bg-neutral-900 border border-neutral-800 p-2 text-neutral-100"
                />
              </div>

              <div className="space-y-1">
                <label className="text-[11px] font-mono text-neutral-400 uppercase tracking-wider block">
                  Resolution / Preventative Invariant
                </label>
                <textarea
                  rows={3}
                  required
                  placeholder="Describe adopted rule or architectural pattern..."
                  value={newResolution}
                  onChange={(e) => setNewResolution(e.target.value)}
                  className="w-full bg-neutral-900 border border-neutral-800 p-2 text-neutral-100"
                />
              </div>

              <div className="pt-3 border-t border-neutral-800 flex justify-end gap-2 font-mono">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-3 py-1.5 text-neutral-400 hover:text-white"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-1.5 bg-neutral-100 text-neutral-900 hover:bg-white font-medium"
                >
                  Save Record
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
