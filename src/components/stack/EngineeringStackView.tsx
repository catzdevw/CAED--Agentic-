import React, { useState } from 'react';
import { ENGINEERING_STACK, STACK_CATEGORIES } from '../../data/stackData';
import { StackTechnology } from '../../types';
import { StatusBadge } from '../common/StatusBadge';
import { Layers, Search, Wrench, CheckCircle2, ArrowRight } from 'lucide-react';

type StackLifecycle = 'Current' | 'Learning' | 'Experimental' | 'Retired';

function lifecycleOf(technology: StackTechnology): StackLifecycle {
  if (technology.status === 'Archived') return 'Retired';
  if (technology.status === 'Experimental' || technology.currentSkillLevel === 'Evaluating') {
    return 'Experimental';
  }
  if (technology.currentSkillLevel === 'Active Study') return 'Learning';
  return 'Current';
}

export const EngineeringStackView: React.FC = () => {
  const [selectedTech, setSelectedTech] = useState<StackTechnology>(ENGINEERING_STACK[0]);
  const [activeCategory, setActiveCategory] = useState<string>('All');
  const [activeLifecycle, setActiveLifecycle] = useState<'All' | StackLifecycle>('All');
  const [search, setSearch] = useState<string>('');

  const filtered = ENGINEERING_STACK.filter((t) => {
    const matchesCat = activeCategory === 'All' || t.category === activeCategory;
    const matchesLifecycle = activeLifecycle === 'All' || lifecycleOf(t) === activeLifecycle;
    const matchesSearch =
      t.name.toLowerCase().includes(search.toLowerCase()) ||
      t.purpose.toLowerCase().includes(search.toLowerCase()) ||
      t.category.toLowerCase().includes(search.toLowerCase()) ||
      t.coreConcepts.some((c) => c.toLowerCase().includes(search.toLowerCase()));
    return matchesCat && matchesLifecycle && matchesSearch;
  });

  return (
    <div className="space-y-6 max-w-[1600px] mx-auto w-full pb-12">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-3 border-b border-neutral-800 gap-3">
        <div>
          <div className="text-[10px] font-mono uppercase tracking-wider text-amber-400 mb-1">
            CURATED_REFERENCE
          </div>
          <h1 className="text-lg font-semibold tracking-tight text-neutral-100 font-sans">
            Engineering Stack Registry
          </h1>
          <p className="text-xs text-neutral-400 mt-0.5">
            Maintained engineering environment inventory separated into Current, Learning, Experimental, and Retired states.
          </p>
        </div>

        {/* Search */}
        <div className="relative">
          <Search className="w-3.5 h-3.5 text-neutral-500 absolute left-2.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search technologies, tools..."
            aria-label="Search engineering stack"
            className="bg-neutral-900 border border-neutral-800 text-neutral-200 pl-8 pr-3 py-1.5 text-xs rounded-none focus:outline-none focus:border-neutral-600 font-sans w-56"
          />
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <span className="text-[10px] font-mono uppercase tracking-wider text-neutral-500">
          Lifecycle
        </span>
        <div className="flex items-center gap-1 text-[11px] font-mono">
          {(['All', 'Current', 'Learning', 'Experimental', 'Retired'] as const).map((state) => (
            <button
              key={state}
              type="button"
              onClick={() => setActiveLifecycle(state)}
              className={`px-2.5 py-1 whitespace-nowrap transition-colors ${
                activeLifecycle === state
                  ? 'bg-neutral-800 text-white font-medium'
                  : 'text-neutral-400 hover:text-white hover:bg-neutral-900'
              }`}
            >
              {state}
              {state !== 'All' &&
                ' (' + ENGINEERING_STACK.filter((item) => lifecycleOf(item) === state).length + ')'}
            </button>
          ))}
        </div>
      </div>

      {/* Category Pills (Functional buttons, NOT candy pills) */}
      <div className="flex items-center gap-1 overflow-x-auto text-[11px] font-mono py-1">
        <button
          type="button"
          onClick={() => setActiveCategory('All')}
          className={`px-2.5 py-1 whitespace-nowrap transition-colors ${
            activeCategory === 'All'
              ? 'bg-neutral-800 text-white font-medium'
              : 'text-neutral-400 hover:text-white hover:bg-neutral-900'
          }`}
        >
          All ({ENGINEERING_STACK.length})
        </button>
        {STACK_CATEGORIES.map((cat) => (
          <button
            key={cat}
            type="button"
            onClick={() => setActiveCategory(cat)}
            className={`px-2.5 py-1 whitespace-nowrap transition-colors ${
              activeCategory === cat
                ? 'bg-neutral-800 text-white font-medium'
                : 'text-neutral-400 hover:text-white hover:bg-neutral-900'
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* Master-Detail Split Pane */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Column (5 cols): Technologies Table */}
        <div className="lg:col-span-5 space-y-2">
          <h2 className="text-xs font-mono uppercase tracking-wider text-neutral-400 mb-2">
            Catalog ({filtered.length} matching)
          </h2>

          <div className="space-y-1.5 max-h-[640px] overflow-y-auto">
            {filtered.map((tech) => {
              const isSelected = selectedTech.id === tech.id;
              return (
                <button
                  key={tech.id}
                  type="button"
                  onClick={() => setSelectedTech(tech)}
                  aria-pressed={isSelected}
                  className={`w-full text-left p-3 border transition-colors text-xs ${
                    isSelected
                      ? 'border-neutral-600 bg-neutral-900 text-white'
                      : 'border-neutral-800 bg-neutral-950 text-neutral-300 hover:bg-neutral-900/40'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="font-semibold text-neutral-100">{tech.name}</span>
                    <span className="font-mono text-[10px] text-neutral-400">
                      {lifecycleOf(tech)}
                    </span>
                  </div>
                  <div className="flex items-center gap-2 text-[10px] font-mono text-neutral-400 mt-1">
                    <span>{tech.category}</span>
                    <span>·</span>
                    <span>{tech.currentSkillLevel}</span>
                  </div>
                  <p className="text-[11px] text-neutral-400 line-clamp-1 mt-1 font-sans">
                    {tech.purpose}
                  </p>
                </button>
              );
            })}
          </div>
        </div>

        {/* Right Column (7 cols): Selected Technology Detail View */}
        <div className="lg:col-span-7">
          <div className="border border-neutral-800 bg-neutral-950 p-5 space-y-5 sticky top-20">
            {/* Header */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between border-b border-neutral-800 pb-3 gap-2">
              <div>
                <div className="flex items-center gap-2">
                  <h3 className="text-base font-bold text-neutral-100 font-sans">
                    {selectedTech.name}
                  </h3>
                  <span className="font-mono text-[10px] text-neutral-400">
                    {lifecycleOf(selectedTech)}
                  </span>
                </div>
                <div className="text-[11px] font-mono text-neutral-400 mt-0.5">
                  Category: {selectedTech.category} · Skill Level: {selectedTech.currentSkillLevel}
                </div>
              </div>

              <div className="text-[11px] font-mono text-neutral-400">
                <span>{selectedTech.usedInProjects.length} Projects</span>
              </div>
            </div>

            {/* Purpose */}
            <div className="space-y-1">
              <span className="text-[10px] font-mono uppercase tracking-wider text-neutral-500">
                Primary Purpose
              </span>
              <p className="text-xs text-neutral-200 bg-neutral-900/50 p-3 border border-neutral-800 leading-relaxed font-sans">
                {selectedTech.purpose}
              </p>
            </div>

            {/* Used in Projects & Tools */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs font-mono">
              <div className="p-3 border border-neutral-800 bg-neutral-900/30 space-y-1">
                <span className="text-[10px] uppercase text-neutral-500 block">Used in Projects</span>
                <ul className="text-neutral-200 space-y-0.5">
                  {selectedTech.usedInProjects.map((p, i) => (
                    <li key={i}>· {p}</li>
                  ))}
                </ul>
              </div>

              <div className="p-3 border border-neutral-800 bg-neutral-900/30 space-y-1">
                <span className="text-[10px] uppercase text-neutral-500 block">Associated Tools</span>
                <ul className="text-neutral-200 space-y-0.5">
                  {selectedTech.associatedTools.map((t, i) => (
                    <li key={i}>· {t}</li>
                  ))}
                </ul>
              </div>
            </div>

            {/* Core Concepts */}
            <div className="space-y-1.5">
              <span className="text-[10px] font-mono uppercase tracking-wider text-neutral-500">
                Core Conceptual Areas
              </span>
              <div className="flex flex-wrap gap-1 font-mono text-xs">
                {selectedTech.coreConcepts.map((concept) => (
                  <span
                    key={concept}
                    className="p-1.5 bg-neutral-900 border border-neutral-800 text-neutral-300"
                  >
                    {concept}
                  </span>
                ))}
              </div>
            </div>

            {/* Notes / Lessons Learned */}
            {selectedTech.lessonsLearned && (
              <div className="p-3 border border-neutral-800 bg-neutral-900/40 space-y-1 text-xs font-sans">
                <span className="text-[10px] font-mono uppercase text-sky-400 block font-semibold">
                  Recorded Engineering Lesson
                </span>
                <p className="text-neutral-300 leading-relaxed">
                  {selectedTech.lessonsLearned}
                </p>
              </div>
            )}

            {/* Experiments */}
            {selectedTech.experiments && (
              <div className="text-[11px] font-mono text-neutral-400 pt-2 border-t border-neutral-900">
                <span className="text-neutral-500">Related Experiment: </span>
                <span className="text-neutral-300">{selectedTech.experiments}</span>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
