import React, { useEffect, useState } from 'react';
import { Bot, Clock, Loader2, Play, RefreshCw, ShieldCheck } from 'lucide-react';
import type { AiExperimentRun } from '../../types';
import { generateAi, loadAiExperimentRuns } from '../../lib/api';

interface AiRunnerProps {
  onShowToast: (message: string) => void;
}

export const AiRunner: React.FC<AiRunnerProps> = ({ onShowToast }) => {
  const [systemInstruction, setSystemInstruction] = useState(
    'You are an engineering assistant operating inside the KIKIAM Agentic Engineering Dashboard. Be precise, evidence-aware, and explicit about uncertainty.'
  );
  const [prompt, setPrompt] = useState(
    'Review the current engineering task and return a concise implementation checklist.'
  );
  const [runResult, setRunResult] = useState<AiExperimentRun | null>(null);
  const [history, setHistory] = useState<AiExperimentRun[]>([]);
  const [historyError, setHistoryError] = useState('');
  const [runError, setRunError] = useState('');
  const [running, setRunning] = useState(false);
  const [loadingHistory, setLoadingHistory] = useState(false);

  const refreshHistory = async () => {
    setLoadingHistory(true);
    setHistoryError('');
    try {
      setHistory(await loadAiExperimentRuns());
    } catch (error) {
      setHistoryError(error instanceof Error ? error.message : String(error));
    } finally {
      setLoadingHistory(false);
    }
  };

  useEffect(() => {
    void refreshHistory();
  }, []);

  const run = async () => {
    setRunning(true);
    setRunError('');
    setRunResult(null);
    try {
      const response = await generateAi(prompt, systemInstruction);
      setRunResult(response);
      setHistory((current) => [
        response,
        ...current.filter((item) => item.id !== response.id),
      ].slice(0, 200));
      onShowToast(
        'Live AI experiment completed in ' + response.durationMs.toLocaleString() + 'ms.'
      );
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error);
      setRunError(
        'AI execution failed. The prompt was not cleared. Check Gemini configuration or authentication, then retry. ' +
          message
      );
      void refreshHistory();
    } finally {
      setRunning(false);
    }
  };

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <section className="border border-neutral-800 bg-neutral-950 p-5 space-y-4">
          <div className="flex items-center gap-2 border-b border-neutral-800 pb-3">
            <Bot className="w-4 h-4 text-sky-400" />
            <div>
              <h2 className="text-sm font-semibold text-neutral-100">Live AI Runner</h2>
              <p className="text-[11px] text-neutral-500 font-mono">
                LIVE · server-side execution · persisted experiment evidence
              </p>
            </div>
          </div>

          <label className="block space-y-1.5">
            <span className="text-[10px] uppercase tracking-wider font-mono text-neutral-500">
              System instruction
            </span>
            <textarea
              rows={5}
              value={systemInstruction}
              onChange={(event) => setSystemInstruction(event.target.value)}
              className="w-full bg-neutral-900 border border-neutral-800 p-3 text-xs text-neutral-200 focus:outline-none focus:border-neutral-600"
            />
          </label>

          <label className="block space-y-1.5">
            <span className="text-[10px] uppercase tracking-wider font-mono text-neutral-500">
              Prompt
            </span>
            <textarea
              rows={8}
              value={prompt}
              onChange={(event) => setPrompt(event.target.value)}
              className="w-full bg-neutral-900 border border-neutral-800 p-3 text-xs text-neutral-200 focus:outline-none focus:border-neutral-600"
            />
          </label>

          <button
            type="button"
            onClick={() => void run()}
            disabled={running || !prompt.trim()}
            className="inline-flex items-center gap-2 bg-neutral-100 text-neutral-950 px-4 py-2 text-xs font-mono font-medium hover:bg-white disabled:opacity-40"
          >
            {running ? (
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
            ) : (
              <Play className="w-3.5 h-3.5" />
            )}
            {running ? 'Executing…' : 'Execute Live Model'}
          </button>
        </section>

        <section
          className="border border-neutral-800 bg-neutral-950 p-5 min-h-[460px] flex flex-col"
          aria-busy={running}
        >
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-neutral-800 pb-3">
            <div className="flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-emerald-400" />
              <h2 className="text-sm font-semibold text-neutral-100">Execution Output</h2>
            </div>
            <span className="text-[10px] font-mono text-neutral-500">
              {runResult
                ? runResult.model +
                  ' · ' +
                  runResult.durationMs.toLocaleString() +
                  'ms · ' +
                  runResult.status
                : 'No current run'}
            </span>
          </div>

          {runError && (
            <div role="alert" className="mt-4 border border-rose-900/60 bg-rose-950/20 p-3 text-xs text-rose-200 leading-relaxed">
              {runError}
            </div>
          )}

          <pre className="flex-1 mt-4 whitespace-pre-wrap break-words text-xs leading-relaxed font-mono text-neutral-300 overflow-auto">
            {runResult
              ? runResult.output || 'ERROR: ' + (runResult.error || 'Unknown execution error')
              : 'Run a prompt to produce live server-side model output.'}
          </pre>

          {runResult && (
            <div className="pt-3 border-t border-neutral-800 text-[10px] font-mono text-neutral-500">
              Run {runResult.id} · {runResult.createdAt}
            </div>
          )}
        </section>
      </div>

      <section className="border border-neutral-800 bg-neutral-950">
        <div className="p-4 border-b border-neutral-800 flex items-center justify-between gap-3">
          <div>
            <div className="text-[10px] font-mono uppercase tracking-wider text-neutral-500">
              PERSISTED
            </div>
            <h3 className="text-sm font-semibold text-neutral-100 mt-0.5">
              Recent AI Experiment Runs
            </h3>
          </div>
          <button
            type="button"
            onClick={() => void refreshHistory()}
            disabled={loadingHistory}
            className="p-2 text-neutral-400 hover:text-white disabled:opacity-50"
            aria-label="Refresh AI experiment history"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loadingHistory ? 'animate-spin' : ''}`} />
          </button>
        </div>

        {historyError ? (
          <div role="alert" className="p-4 text-xs text-rose-200">
            Experiment history is unavailable. Existing live execution is unaffected. {historyError}
          </div>
        ) : history.length === 0 ? (
          <div className="p-6 text-xs text-neutral-500 text-center">
            No persisted AI experiment runs yet.
          </div>
        ) : (
          <div className="divide-y divide-neutral-800">
            {history.slice(0, 8).map((item) => (
              <div key={item.id} className="p-3 grid grid-cols-1 md:grid-cols-12 gap-2 text-xs">
                <div className="md:col-span-3">
                  <div className="font-mono text-[10px] text-neutral-500">{item.id}</div>
                  <div className="text-neutral-200 font-medium mt-0.5">{item.model}</div>
                </div>
                <div className="md:col-span-5 min-w-0">
                  <div className="text-neutral-300 truncate">{item.prompt}</div>
                  {item.error && (
                    <div className="text-[10px] text-rose-300 mt-1 truncate">{item.error}</div>
                  )}
                </div>
                <div className="md:col-span-2 font-mono text-[11px] text-neutral-400 flex items-center gap-1.5">
                  <Clock className="w-3.5 h-3.5" />
                  {item.durationMs.toLocaleString()}ms
                </div>
                <div className="md:col-span-2 font-mono text-[10px] text-neutral-500 md:text-right">
                  <div className={item.status === 'PASS' ? 'text-emerald-400' : 'text-rose-400'}>
                    {item.status}
                  </div>
                  <div className="mt-0.5">{item.createdAt}</div>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
};
