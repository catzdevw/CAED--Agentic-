import React, { useState } from 'react';
import { AgentSubSection, AgentEntity, PromptTemplate } from '../../types';
import { AGENTS_LIBRARY, PROMPT_LIBRARY, ROLE_MAPPINGS } from '../../data/agentsData';
import { StatusBadge } from '../common/StatusBadge';
import {
  Bot,
  Copy,
  Check,
  Search,
  CheckCircle,
  XCircle,
  ShieldAlert,
  ArrowRight,
  Terminal,
} from 'lucide-react';

interface AgentsViewProps {
  activeSubSection: AgentSubSection;
  onSelectSubSection: (sub: AgentSubSection) => void;
  onShowToast: (msg: string) => void;
}

export const AgentsView: React.FC<AgentsViewProps> = ({
  activeSubSection,
  onSelectSubSection,
  onShowToast,
}) => {
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [promptCategory, setPromptCategory] = useState<string>('All');
  const [promptSearch, setPromptSearch] = useState<string>('');
  const [selectedAgent, setSelectedAgent] = useState<AgentEntity>(AGENTS_LIBRARY[0]);

  const handleCopyPrompt = (prompt: PromptTemplate) => {
    navigator.clipboard.writeText(prompt.prompt);
    setCopiedId(prompt.id);
    onShowToast(`Copied prompt "${prompt.title}" to clipboard`);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const filteredPrompts = PROMPT_LIBRARY.filter((p) => {
    const matchesCat = promptCategory === 'All' || p.category === promptCategory;
    const matchesSearch =
      p.title.toLowerCase().includes(promptSearch.toLowerCase()) ||
      p.purpose.toLowerCase().includes(promptSearch.toLowerCase()) ||
      p.prompt.toLowerCase().includes(promptSearch.toLowerCase());
    return matchesCat && matchesSearch;
  });

  return (
    <div className="space-y-6 max-w-6xl mx-auto pb-12">
      {/* Sub-Navigation Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-3 border-b border-neutral-800 gap-3">
        <div>
          <h1 className="text-lg font-semibold tracking-tight text-neutral-100 font-sans">
            Agents & AI Systems
          </h1>
          <p className="text-xs text-neutral-400 mt-0.5">
            Engineering knowledge base, frontier model capabilities, prompt library, and empirical role mappings.
          </p>
        </div>

        <div className="flex items-center border border-neutral-800 bg-neutral-950 p-0.5 text-xs font-mono">
          {[
            { id: 'library', label: 'Agent Library' },
            { id: 'prompts', label: 'Prompt Library' },
            { id: 'role-mapping', label: 'Role Mapping' },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => onSelectSubSection(tab.id as AgentSubSection)}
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

      {/* SUB-SECTION 1: AGENT LIBRARY */}
      {activeSubSection === 'library' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Left Column (5 cols): Agent List */}
          <div className="lg:col-span-5 space-y-2">
            <h2 className="text-xs font-mono uppercase tracking-wider text-neutral-400 mb-2">
              Frontier & Local Agents ({AGENTS_LIBRARY.length})
            </h2>

            <div className="space-y-2">
              {AGENTS_LIBRARY.map((agent) => {
                const isSelected = selectedAgent.id === agent.id;
                return (
                  <div
                    key={agent.id}
                    onClick={() => setSelectedAgent(agent)}
                    className={`p-3.5 border cursor-pointer transition-colors ${
                      isSelected
                        ? 'border-neutral-600 bg-neutral-900 text-white'
                        : 'border-neutral-800 bg-neutral-950 text-neutral-300 hover:bg-neutral-900/40'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <Bot className="w-4 h-4 text-sky-400" />
                        <span className="font-semibold text-neutral-100">{agent.name}</span>
                      </div>
                      <StatusBadge status={agent.status} size="sm" />
                    </div>
                    <div className="text-[11px] font-mono text-neutral-400 mt-1">
                      {agent.provider} · {agent.model}
                    </div>
                    <p className="text-xs text-neutral-400 mt-1.5 line-clamp-2 font-sans">
                      {agent.primaryUse}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Right Column (7 cols): Selected Agent Technical Dossier */}
          <div className="lg:col-span-7">
            <div className="border border-neutral-800 bg-neutral-950 p-5 space-y-4 sticky top-20">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between border-b border-neutral-800 pb-3 gap-2">
                <div>
                  <h3 className="text-base font-bold text-neutral-100 font-sans">
                    {selectedAgent.name}
                  </h3>
                  <p className="text-xs font-mono text-neutral-400">
                    {selectedAgent.provider} · {selectedAgent.model}
                  </p>
                </div>
                <div className="text-right text-[11px] font-mono text-neutral-400">
                  <span>Last Evaluated: </span>
                  <span className="text-neutral-200">{selectedAgent.lastEvaluated}</span>
                </div>
              </div>

              {/* Primary Use */}
              <div className="space-y-1">
                <span className="text-[10px] font-mono uppercase tracking-wider text-neutral-500">
                  Primary Engineering Use
                </span>
                <p className="text-xs text-neutral-200 bg-neutral-900/50 p-2.5 border border-neutral-800 leading-relaxed font-sans">
                  {selectedAgent.primaryUse}
                </p>
              </div>

              {/* Technical Specifications */}
              <div className="grid grid-cols-2 gap-2 text-xs font-mono">
                <div className="p-2.5 border border-neutral-800 bg-neutral-900/40">
                  <span className="text-[10px] uppercase text-neutral-500 block">Context Window</span>
                  <span className="text-neutral-200">{selectedAgent.contextCapability}</span>
                </div>
                <div className="p-2.5 border border-neutral-800 bg-neutral-900/40">
                  <span className="text-[10px] uppercase text-neutral-500 block">Tool Access</span>
                  <span className="text-neutral-200">{selectedAgent.toolAccess}</span>
                </div>
              </div>

              {/* Strengths & Weaknesses */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2 text-xs font-sans">
                <div className="space-y-1">
                  <span className="text-[10px] font-mono uppercase tracking-wider text-emerald-400 flex items-center gap-1">
                    <CheckCircle className="w-3 h-3" />
                    Observed Strengths
                  </span>
                  <ul className="space-y-1 text-neutral-300 text-[11px]">
                    {selectedAgent.strengths.map((s, i) => (
                      <li key={i}>· {s}</li>
                    ))}
                  </ul>
                </div>

                <div className="space-y-1">
                  <span className="text-[10px] font-mono uppercase tracking-wider text-rose-400 flex items-center gap-1">
                    <XCircle className="w-3 h-3" />
                    Observed Weaknesses
                  </span>
                  <ul className="space-y-1 text-neutral-300 text-[11px]">
                    {selectedAgent.weaknesses.map((w, i) => (
                      <li key={i}>· {w}</li>
                    ))}
                  </ul>
                </div>
              </div>

              {/* Known Failure Patterns */}
              <div className="p-3 border border-rose-900/40 bg-rose-950/20 space-y-1">
                <span className="text-[10px] font-mono uppercase tracking-wider text-rose-400 flex items-center gap-1">
                  <ShieldAlert className="w-3 h-3" />
                  Known Failure Patterns & Guardrails
                </span>
                <ul className="space-y-0.5 text-xs text-rose-300/90 font-mono text-[11px]">
                  {selectedAgent.knownFailurePatterns.map((f, i) => (
                    <li key={i}>! {f}</li>
                  ))}
                </ul>
              </div>

              {/* Recommended Roles */}
              <div className="pt-2 border-t border-neutral-900 flex items-center justify-between text-xs font-mono text-neutral-400">
                <span>Recommended Roles:</span>
                <span className="text-neutral-200">{selectedAgent.recommendedRoles.join(', ')}</span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* SUB-SECTION 2: PROMPT LIBRARY */}
      {activeSubSection === 'prompts' && (
        <div className="space-y-5">
          {/* Filter & Search Bar */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="relative">
              <Search className="w-3.5 h-3.5 text-neutral-500 absolute left-2.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={promptSearch}
                onChange={(e) => setPromptSearch(e.target.value)}
                placeholder="Search prompt templates..."
                className="bg-neutral-900 border border-neutral-800 text-neutral-200 pl-8 pr-3 py-1.5 text-xs rounded-none focus:outline-none focus:border-neutral-600 font-sans w-64"
              />
            </div>

            {/* Category tabs */}
            <div className="flex flex-wrap gap-1 text-[11px] font-mono">
              {['All', 'Harness Loaders', 'Review', 'UI', 'Debugging'].map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setPromptCategory(cat)}
                  className={`px-2.5 py-1 transition-colors ${
                    promptCategory === cat
                      ? 'bg-neutral-800 text-white font-medium'
                      : 'text-neutral-400 hover:text-white'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>

          {/* Prompts Cards Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {filteredPrompts.map((p) => (
              <div
                key={p.id}
                className="border border-neutral-800 bg-neutral-950 p-4 space-y-3 flex flex-col justify-between"
              >
                <div className="space-y-2">
                  <div className="flex items-center justify-between border-b border-neutral-800 pb-2">
                    <span className="text-[10px] font-mono uppercase text-neutral-500">
                      {p.category}
                    </span>
                    <span className="text-[10px] font-mono text-neutral-400">
                      Target: {p.compatibleAgent.split('/')[0].trim()}
                    </span>
                  </div>

                  <h3 className="text-sm font-semibold text-neutral-100 font-sans">
                    {p.title}
                  </h3>

                  <p className="text-xs text-neutral-400 font-sans">
                    {p.purpose}
                  </p>

                  {/* Prompt Text Preview Box */}
                  <div className="relative mt-2">
                    <pre className="p-3 bg-neutral-900/70 border border-neutral-800 text-[11px] font-mono text-neutral-300 max-h-48 overflow-y-auto whitespace-pre-wrap leading-relaxed">
                      {p.prompt}
                    </pre>
                  </div>

                  {/* Variables */}
                  <div className="flex flex-wrap items-center gap-1 pt-1 text-[10px] font-mono text-neutral-400">
                    <span>Variables:</span>
                    {p.variables.map((v) => (
                      <span key={v} className="bg-neutral-900 border border-neutral-800 px-1 py-0.5 text-neutral-300">
                        {v}
                      </span>
                    ))}
                  </div>
                </div>

                {/* Footer Action */}
                <div className="pt-3 border-t border-neutral-900 flex items-center justify-between">
                  <span className="text-[10px] font-mono text-neutral-500 truncate max-w-[200px]">
                    {p.performanceNotes}
                  </span>

                  <button
                    type="button"
                    onClick={() => handleCopyPrompt(p)}
                    className="flex items-center gap-1 px-2.5 py-1 text-xs font-mono text-neutral-300 hover:text-white bg-neutral-900 hover:bg-neutral-800 border border-neutral-800 transition-colors"
                  >
                    {copiedId === p.id ? (
                      <>
                        <Check className="w-3.5 h-3.5 text-emerald-400" />
                        <span>Copied</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-3.5 h-3.5" />
                        <span>Copy Prompt</span>
                      </>
                    )}
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* SUB-SECTION 3: ROLE MAPPING */}
      {activeSubSection === 'role-mapping' && (
        <div className="space-y-4">
          <div className="border border-neutral-800 bg-neutral-950 p-4">
            <h2 className="text-xs font-mono uppercase tracking-wider text-neutral-400">
              Role-to-Agent Mapping (Empirically Driven)
            </h2>
            <p className="text-xs text-neutral-400 mt-1 font-sans">
              Assignments are driven by recorded experimental evidence in the Agentic Lab, not marketing benchmarks.
            </p>
          </div>

          <div className="border border-neutral-800 bg-neutral-950 overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse font-sans">
              <thead>
                <tr className="border-b border-neutral-800 bg-neutral-900/60 font-mono text-[11px] text-neutral-400 uppercase tracking-wider">
                  <th className="py-2.5 px-4 font-medium">Lifecycle Role</th>
                  <th className="py-2.5 px-4 font-medium">Selected Agent</th>
                  <th className="py-2.5 px-4 font-medium hidden md:table-cell">Empirical Evaluation Basis</th>
                  <th className="py-2.5 px-4 font-medium">Confidence</th>
                  <th className="py-2.5 px-4 font-medium hidden lg:table-cell">Fallback Agent</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-neutral-800/60">
                {ROLE_MAPPINGS.map((rm) => (
                  <tr key={rm.role} className="hover:bg-neutral-900/40">
                    <td className="py-3 px-4 font-semibold text-neutral-100 font-mono">
                      {rm.role}
                    </td>
                    <td className="py-3 px-4 font-mono text-sky-400">
                      {rm.selectedAgent}
                    </td>
                    <td className="py-3 px-4 hidden md:table-cell text-neutral-300 text-xs leading-relaxed max-w-sm">
                      {rm.evaluationBasis}
                    </td>
                    <td className="py-3 px-4 font-mono text-xs">
                      <span className={rm.confidence === 'High' ? 'text-emerald-400' : 'text-amber-400'}>
                        {rm.confidence}
                      </span>
                    </td>
                    <td className="py-3 px-4 hidden lg:table-cell font-mono text-neutral-400">
                      {rm.fallbackAgent}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};
