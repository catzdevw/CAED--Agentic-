import React, { useState } from 'react';
import { Bot, Play, ShieldCheck } from 'lucide-react';
import { generateAi } from '../../lib/api';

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
  const [result, setResult] = useState('');
  const [model, setModel] = useState('');
  const [running, setRunning] = useState(false);

  const run = async () => {
    setRunning(true);
    setResult('');
    try {
      const response = await generateAi(prompt, systemInstruction);
      setResult(response.text);
      setModel(response.model);
      onShowToast('Live Gemini execution completed.');
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error);
      setResult('ERROR: ' + message);
      onShowToast('AI execution failed: ' + message);
    } finally {
      setRunning(false);
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
      <section className="border border-neutral-800 bg-neutral-950 p-5 space-y-4">
        <div className="flex items-center gap-2 border-b border-neutral-800 pb-3">
          <Bot className="w-4 h-4 text-sky-400" />
          <div>
            <h2 className="text-sm font-semibold text-neutral-100">Live AI Runner</h2>
            <p className="text-[11px] text-neutral-500 font-mono">
              Server-side Gemini execution · API key never enters the browser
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
          onClick={run}
          disabled={running || !prompt.trim()}
          className="inline-flex items-center gap-2 bg-neutral-100 text-neutral-950 px-4 py-2 text-xs font-mono font-medium hover:bg-white disabled:opacity-40"
        >
          <Play className="w-3.5 h-3.5" />
          {running ? 'Executing…' : 'Execute Live Model'}
        </button>
      </section>

      <section className="border border-neutral-800 bg-neutral-950 p-5 min-h-[460px] flex flex-col">
        <div className="flex items-center justify-between gap-3 border-b border-neutral-800 pb-3">
          <div className="flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-emerald-400" />
            <h2 className="text-sm font-semibold text-neutral-100">Execution Output</h2>
          </div>
          <span className="text-[10px] font-mono text-neutral-500">
            {model || 'No run yet'}
          </span>
        </div>

        <pre className="flex-1 mt-4 whitespace-pre-wrap break-words text-xs leading-relaxed font-mono text-neutral-300 overflow-auto">
          {result || 'Run a prompt to produce live server-side model output.'}
        </pre>
      </section>
    </div>
  );
};
