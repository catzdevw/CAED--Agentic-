import React, { useState } from 'react';
import { KnowledgeSubSection, LearningPath } from '../../types';
import { KIKADEMY_LEARNING_PATHS, ENGINEERING_RESOURCES } from '../../data/knowledgeData';
import { BookOpen, CheckSquare, Square, ExternalLink, Search, Bookmark, CheckCircle2 } from 'lucide-react';

interface KnowledgeViewProps {
  activeSubSection: KnowledgeSubSection;
  onSelectSubSection: (sub: KnowledgeSubSection) => void;
  onShowToast: (msg: string) => void;
}

export const KnowledgeView: React.FC<KnowledgeViewProps> = ({
  activeSubSection,
  onSelectSubSection,
  onShowToast,
}) => {
  const [selectedPath, setSelectedPath] = useState<LearningPath>(KIKADEMY_LEARNING_PATHS[0]);
  const [resourceSearch, setResourceSearch] = useState<string>('');
  const [resourceCategory, setResourceCategory] = useState<string>('All');

  const filteredResources = ENGINEERING_RESOURCES.filter((res) => {
    const matchesCat = resourceCategory === 'All' || res.category === resourceCategory;
    const matchesSearch =
      res.title.toLowerCase().includes(resourceSearch.toLowerCase()) ||
      res.whyItMatters.toLowerCase().includes(resourceSearch.toLowerCase()) ||
      res.relatedTopics.some((t) => t.toLowerCase().includes(resourceSearch.toLowerCase()));
    return matchesCat && matchesSearch;
  });

  return (
    <div className="space-y-6 max-w-[1600px] mx-auto w-full pb-12">
      {/* Sub-Navigation Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-3 border-b border-neutral-800 gap-3">
        <div>
          <div className="text-[10px] font-mono uppercase tracking-wider text-amber-400 mb-1">
            CURATED_REFERENCE
          </div>
          <h1 className="text-lg font-semibold tracking-tight text-neutral-100 font-sans">
            Knowledge & Kikademy
          </h1>
          <p className="text-xs text-neutral-400 mt-0.5">
            Curated learning pathways, notes, resources, and research questions. This content does not auto-update from runtime systems.
          </p>
        </div>

        <div role="tablist" aria-label="Knowledge sections" className="flex items-center border border-neutral-800 bg-neutral-950 p-0.5 text-xs font-mono overflow-x-auto max-w-full">
          {[
            { id: 'kikademy', label: 'Kikademy' },
            { id: 'notes', label: 'Notes' },
            { id: 'resources', label: 'Resources' },
            { id: 'research', label: 'Research' },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={activeSubSection === tab.id}
              onClick={() => onSelectSubSection(tab.id as KnowledgeSubSection)}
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
      </div>

      {/* SUB-SECTION 1: KIKADEMY */}
      {activeSubSection === 'kikademy' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Left Column (5 cols): Learning Paths */}
          <div className="lg:col-span-5 space-y-2">
            <h2 className="text-xs font-mono uppercase tracking-wider text-neutral-400 mb-2">
              Curricula & Learning Paths ({KIKADEMY_LEARNING_PATHS.length})
            </h2>

            <div className="space-y-2">
              {KIKADEMY_LEARNING_PATHS.map((path) => {
                const totalLessons = path.modules.flatMap((m) => m.lessons).length;
                const completedLessons = path.modules
                  .flatMap((m) => m.lessons)
                  .filter((l) => l.completed).length;

                const isSelected = selectedPath.id === path.id;

                return (
                  <button
                    key={path.id}
                    type="button"
                    onClick={() => setSelectedPath(path)}
                    aria-pressed={isSelected}
                    className={`w-full text-left p-3.5 border transition-colors text-xs ${
                      isSelected
                        ? 'border-neutral-600 bg-neutral-900 text-white'
                        : 'border-neutral-800 bg-neutral-950 text-neutral-300 hover:bg-neutral-900/40'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-mono text-[10px] uppercase text-neutral-500">
                        {path.category}
                      </span>
                      <span className="font-mono text-[10px] text-neutral-400">
                        Level: {path.level}
                      </span>
                    </div>

                    <h3 className="font-semibold text-neutral-100 mt-1 font-sans">
                      {path.title}
                    </h3>

                    <p className="text-[11px] text-neutral-400 mt-1 line-clamp-2 font-sans leading-relaxed">
                      {path.description}
                    </p>

                    <div className="pt-2 mt-2 border-t border-neutral-900 flex items-center justify-between font-mono text-[11px] text-neutral-400">
                      <span>Progress:</span>
                      <span className="text-neutral-200">
                        {completedLessons}/{totalLessons} lessons completed
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Right Column (7 cols): Selected Curriculum Modules & Lessons */}
          <div className="lg:col-span-7">
            <div className="border border-neutral-800 bg-neutral-950 p-5 space-y-5">
              <div className="border-b border-neutral-800 pb-3">
                <span className="text-[10px] font-mono uppercase tracking-wider text-sky-400">
                  {selectedPath.category} · {selectedPath.level}
                </span>
                <h3 className="text-lg font-bold text-neutral-100 font-sans mt-0.5">
                  {selectedPath.title}
                </h3>
                <p className="text-xs text-neutral-400 mt-1 font-sans leading-relaxed">
                  {selectedPath.description}
                </p>
              </div>

              {/* Modules Accordion / List */}
              <div className="space-y-4">
                {selectedPath.modules.map((mod, modIdx) => (
                  <div key={mod.id} className="border border-neutral-800/80 bg-neutral-900/30 p-4 space-y-3">
                    <div className="flex items-center justify-between border-b border-neutral-800/60 pb-2">
                      <span className="font-mono text-xs font-bold text-neutral-200">
                        Module 0{modIdx + 1}: {mod.title}
                      </span>
                      <span className="font-mono text-[10px] text-neutral-500">
                        {mod.lessons.length} lessons
                      </span>
                    </div>

                    <p className="text-[11px] text-neutral-400 font-sans">
                      {mod.description}
                    </p>

                    {/* Lessons */}
                    <div className="space-y-2 pt-1 font-sans text-xs">
                      {mod.lessons.map((lesson) => (
                        <div
                          key={lesson.id}
                          className="p-3 border border-neutral-850 bg-neutral-950 space-y-1.5"
                        >
                          <div className="flex items-center justify-between">
                            <div className="flex items-center gap-2">
                              {lesson.completed ? (
                                <CheckSquare className="w-4 h-4 text-emerald-400 shrink-0" />
                              ) : (
                                <Square className="w-4 h-4 text-neutral-600 shrink-0" />
                              )}
                              <span className="font-medium text-neutral-200">{lesson.title}</span>
                            </div>
                            <span className="font-mono text-[10px] text-neutral-500">
                              {lesson.duration}
                            </span>
                          </div>
                          <p className="text-[11px] text-neutral-400 pl-6 leading-relaxed">
                            {lesson.summary}
                          </p>
                          {lesson.practicalTask && (
                            <div className="ml-6 p-2 bg-neutral-900/60 border border-neutral-800 text-[11px] text-sky-300 font-mono">
                              Practical Task: {lesson.practicalTask}
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* SUB-SECTION 2: NOTES */}
      {activeSubSection === 'notes' && (
        <div className="space-y-4">
          <div className="border border-neutral-800 bg-neutral-950 p-4">
            <h2 className="text-xs font-mono uppercase tracking-wider text-neutral-400">
              Personal Engineering Notes
            </h2>
            <p className="text-xs text-neutral-400 mt-1 font-sans">
              Curated engineering memos and design axioms. Treat these as maintained reference notes, not live measurements.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="border border-neutral-800 bg-neutral-950 p-4 space-y-2">
              <span className="text-[10px] font-mono uppercase text-sky-400">Architecture Axiom</span>
              <h3 className="text-sm font-semibold text-neutral-100 font-sans">
                PostgreSQL Soft Deletes and Partial Indexes
              </h3>
              <p className="text-xs text-neutral-400 leading-relaxed font-sans">
                When using soft deletes in Laravel, never create general indexes on deleted_at alone. Create partial indexes filtered with WHERE deleted_at IS NULL. This reduces index b-tree size by up to 90% on large tables and drastically speeds up active row queries.
              </p>
            </div>

            <div className="border border-neutral-800 bg-neutral-950 p-4 space-y-2">
              <span className="text-[10px] font-mono uppercase text-sky-400">Agentic Practice</span>
              <h3 className="text-sm font-semibold text-neutral-100 font-sans">
                Negative Invariants Over Positive Suggestions
              </h3>
              <p className="text-xs text-neutral-400 leading-relaxed font-sans">
                Frontier LLMs frequently violate boundary suggestions if phrased softly. State negative invariants explicitly: "Do NOT create new files outside [MANIFEST]. Do NOT install new packages." Negative constraints have 3x higher retention in 100k+ token contexts.
              </p>
            </div>
          </div>
        </div>
      )}

      {/* SUB-SECTION 3: RESOURCES */}
      {activeSubSection === 'resources' && (
        <div className="space-y-4">
          {/* Filter & Search */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="relative">
              <Search className="w-3.5 h-3.5 text-neutral-500 absolute left-2.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={resourceSearch}
                onChange={(e) => setResourceSearch(e.target.value)}
                placeholder="Filter resources, topics..."
                aria-label="Search engineering resources"
                className="bg-neutral-900 border border-neutral-800 text-neutral-200 pl-8 pr-3 py-1.5 text-xs rounded-none focus:outline-none focus:border-neutral-600 font-sans w-64"
              />
            </div>

            <div className="flex flex-wrap gap-1 text-[11px] font-mono">
              {['All', 'Documentation', 'Research Papers', 'GitHub Repositories', 'Books'].map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setResourceCategory(cat)}
                  className={`px-2.5 py-1 transition-colors ${
                    resourceCategory === cat
                      ? 'bg-neutral-800 text-white font-medium'
                      : 'text-neutral-400 hover:text-white'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>

          {/* Resources Table/Grid */}
          <div className="border border-neutral-800 bg-neutral-950 divide-y divide-neutral-850">
            {filteredResources.map((res) => (
              <div key={res.id} className="p-4 space-y-2 hover:bg-neutral-900/30 transition-colors">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1 font-mono text-xs">
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-neutral-100 text-sm font-sans">{res.title}</span>
                    <span className="text-[10px] text-neutral-500 uppercase">({res.category})</span>
                  </div>
                  <div className="flex items-center gap-2 text-[11px] text-neutral-400">
                    <span className={res.priority === 'Critical' ? 'text-amber-400' : 'text-neutral-400'}>
                      Priority: {res.priority}
                    </span>
                    <span>·</span>
                    <span>Status: {res.status}</span>
                  </div>
                </div>

                <p className="text-xs text-neutral-300 font-sans leading-relaxed">
                  {res.whyItMatters}
                </p>

                <div className="flex flex-wrap items-center justify-between gap-2 pt-1 text-[11px] font-mono text-neutral-400">
                  <div className="flex flex-wrap items-center gap-1">
                    <span>Topics:</span>
                    {res.relatedTopics.map((t) => (
                      <span key={t} className="bg-neutral-900 border border-neutral-800 px-1.5 py-0.5 text-neutral-300">
                        {t}
                      </span>
                    ))}
                  </div>

                  <a
                    href={res.url}
                    target="_blank"
                    rel="noreferrer"
                    className="flex items-center gap-1 text-sky-400 hover:text-sky-300"
                  >
                    <span>Inspect Source</span>
                    <ExternalLink className="w-3 h-3" />
                  </a>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* SUB-SECTION 4: RESEARCH */}
      {activeSubSection === 'research' && (
        <div className="border border-neutral-800 bg-neutral-950 p-5 space-y-3 font-sans text-xs">
          <h2 className="text-xs font-mono uppercase tracking-wider text-neutral-400">
            Active Research Questions
          </h2>
          <p className="text-neutral-300 leading-relaxed">
            Investigating deterministic context engineering, MCP (Model Context Protocol) tool integration patterns, and sub-agent memory serialization.
          </p>
          <div className="p-3 border border-neutral-800 bg-neutral-900/40 text-neutral-400 font-mono text-[11px]">
            Notice: Empirical experimental data lives strictly in the Agentic Lab to maintain clear separation from governing doctrine.
          </div>
        </div>
      )}
    </div>
  );
};
