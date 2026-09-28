import React, { useState } from 'react';
import { HARNESS_FILES_EXPLORER } from '../../data/harnessData';
import { HarnessFile } from '../../types';
import { Search, FileText, Copy, Check, Code, Eye } from 'lucide-react';

interface HarnessExplorerProps {
  onShowToast: (msg: string) => void;
}

export const HarnessExplorer: React.FC<HarnessExplorerProps> = ({ onShowToast }) => {
  const [selectedFile, setSelectedFile] = useState<HarnessFile>(HARNESS_FILES_EXPLORER[0]);
  const [search, setSearch] = useState('');
  const [activeCategory, setActiveCategory] = useState<string>('All');
  const [viewMode, setViewMode] = useState<'rendered' | 'raw'>('rendered');
  const [copied, setCopied] = useState(false);

  const categories = ['All', 'Constitution', 'Doctrine', 'Lifecycle', 'Role', 'UI', 'Template'];

  const filtered = HARNESS_FILES_EXPLORER.filter((f) => {
    const matchesSearch =
      f.title.toLowerCase().includes(search.toLowerCase()) ||
      f.path.toLowerCase().includes(search.toLowerCase()) ||
      f.description.toLowerCase().includes(search.toLowerCase());

    const matchesCategory = activeCategory === 'All' || f.category === activeCategory;

    return matchesSearch && matchesCategory;
  });

  const handleCopy = () => {
    navigator.clipboard.writeText(selectedFile.content);
    setCopied(true);
    onShowToast(`Copied ${selectedFile.path} to clipboard`);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="space-y-4 max-w-6xl">
      <div>
        <div className="text-[10px] font-mono uppercase tracking-wider text-amber-400">
          CURATED_REFERENCE SNAPSHOT
        </div>
        <h2 className="text-base font-semibold text-neutral-100 font-sans mt-1">
          Harness Reference Explorer
        </h2>
        <p className="text-xs text-neutral-400 mt-1">
          Inspect bundled reference excerpts for fast learning and navigation. These files are not the live canonical repository; use Harness Health and Export for current GitHub truth.
        </p>
      </div>

      {/* Explorer Split Pane */}
      <div className="border border-neutral-800 bg-neutral-950 grid grid-cols-1 lg:grid-cols-12 min-h-[560px]">
        {/* Left Column (4 cols): Search & File List */}
        <div className="lg:col-span-4 border-b lg:border-b-0 lg:border-r border-neutral-800 flex flex-col">
          {/* Search & Filter Header */}
          <div className="p-3 border-b border-neutral-800 space-y-2 bg-neutral-900/40">
            <div className="relative">
              <Search className="w-3.5 h-3.5 text-neutral-500 absolute left-2.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Filter files..."
                aria-label="Filter Harness reference files"
                className="w-full bg-neutral-950 border border-neutral-800 text-neutral-200 pl-8 pr-2 py-1.5 text-xs rounded-none focus:outline-none focus:border-neutral-600 font-mono"
              />
            </div>

            {/* Category tabs */}
            <div className="flex flex-wrap gap-1 text-[10px] font-mono">
              {categories.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setActiveCategory(cat)}
                  className={`px-2 py-0.5 transition-colors ${
                    activeCategory === cat
                      ? 'bg-neutral-800 text-white font-medium'
                      : 'text-neutral-400 hover:text-neutral-200'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>

          {/* Files List */}
          <div className="flex-1 overflow-y-auto divide-y divide-neutral-900">
            {filtered.map((file) => {
              const isSelected = selectedFile.path === file.path;
              return (
                <button
                  key={file.path}
                  type="button"
                  onClick={() => setSelectedFile(file)}
                  aria-pressed={isSelected}
                  className={`w-full text-left p-3 text-xs transition-colors ${
                    isSelected
                      ? 'bg-neutral-900 text-white'
                      : 'hover:bg-neutral-900/40 text-neutral-300'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-[10px] text-neutral-500 uppercase">
                      {file.category}
                    </span>
                    <span className="font-mono text-[10px] text-neutral-600 truncate max-w-[120px]">
                      {file.path.split('/').pop()}
                    </span>
                  </div>
                  <p className="font-medium text-neutral-200 mt-1 line-clamp-1">{file.title}</p>
                  <p className="text-[11px] text-neutral-500 line-clamp-1 mt-0.5">{file.description}</p>
                </button>
              );
            })}
          </div>
        </div>

        {/* Right Column (8 cols): Document View */}
        <div className="lg:col-span-8 flex flex-col bg-neutral-950">
          {/* File Action Bar */}
          <div className="h-12 px-4 border-b border-neutral-800 flex items-center justify-between bg-neutral-900/40 shrink-0">
            <div className="flex items-center gap-2 font-mono text-xs text-neutral-300 truncate">
              <FileText className="w-3.5 h-3.5 text-neutral-400 shrink-0" />
              <span className="truncate">{selectedFile.path}</span>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              {/* Rendered vs Raw View toggle */}
              <div className="flex items-center border border-neutral-800 text-xs font-mono">
                <button
                  type="button"
                  onClick={() => setViewMode('rendered')}
                  className={`px-2 py-1 flex items-center gap-1 transition-colors ${
                    viewMode === 'rendered' ? 'bg-neutral-800 text-white' : 'text-neutral-400 hover:text-white'
                  }`}
                >
                  <Eye className="w-3 h-3" />
                  <span>Preview</span>
                </button>
                <button
                  type="button"
                  onClick={() => setViewMode('raw')}
                  className={`px-2 py-1 flex items-center gap-1 transition-colors ${
                    viewMode === 'raw' ? 'bg-neutral-800 text-white' : 'text-neutral-400 hover:text-white'
                  }`}
                >
                  <Code className="w-3 h-3" />
                  <span>Raw</span>
                </button>
              </div>

              {/* Copy Button */}
              <button
                type="button"
                onClick={handleCopy}
                className="flex items-center gap-1 text-xs font-mono text-neutral-300 hover:text-white bg-neutral-900 hover:bg-neutral-800 border border-neutral-800 px-2.5 py-1 transition-colors"
                title="Copy source content"
              >
                {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copied ? 'Copied' : 'Copy'}</span>
              </button>
            </div>
          </div>

          {/* Content Pane */}
          <div className="flex-1 p-5 overflow-y-auto font-mono text-xs text-neutral-300">
            {viewMode === 'raw' ? (
              <pre className="whitespace-pre-wrap leading-relaxed selection:bg-neutral-800">
                {selectedFile.content}
              </pre>
            ) : (
              <div className="space-y-3 font-sans leading-relaxed text-neutral-200">
                <div className="border-b border-neutral-800 pb-3">
                  <h3 className="text-base font-bold text-neutral-100 font-sans">{selectedFile.title}</h3>
                  <p className="text-xs text-neutral-400 mt-1">{selectedFile.description}</p>
                </div>
                <pre className="whitespace-pre-wrap font-mono text-xs text-neutral-300 bg-neutral-900/60 p-4 border border-neutral-800 rounded-none leading-relaxed">
                  {selectedFile.content}
                </pre>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
