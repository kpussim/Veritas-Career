import React, { useState } from 'react';
import { WatchlistSource, JobPosting, PipelineStats } from '../types/job';
import { Play, CheckCircle2, ShieldAlert, Database, RefreshCw, Terminal, Cpu, ArrowRight } from 'lucide-react';

interface IngestionRunnerProps {
  sources: WatchlistSource[];
  jobs: JobPosting[];
  onIngestNewJobs: (newJobs: JobPosting[]) => void;
  stats: PipelineStats;
  setStats: React.Dispatch<React.SetStateAction<PipelineStats>>;
}

export const IngestionRunner: React.FC<IngestionRunnerProps> = ({
  sources,
  jobs,
  onIngestNewJobs,
  stats,
  setStats,
}) => {
  const [isRunning, setIsRunning] = useState(false);
  const [logs, setLogs] = useState<string[]>([
    'System initialized. SQLite local database connected at ~/.aurajob/jobs.db',
    'Loaded 4 watchlist sources into polling scheduler queue.',
    'Ready for incremental polling run.',
  ]);

  const runPipeline = () => {
    setIsRunning(true);
    setLogs((prev) => [`[${new Date().toLocaleTimeString()}] Starting scheduled ingestion poll across ${sources.filter(s => s.enabled).length} active sources...`, ...prev]);

    setTimeout(() => {
      setLogs((prev) => [
        `[${new Date().toLocaleTimeString()}] Fetching RSS feed: Anthropic Careers (HTTP 200 OK)...`,
        `[${new Date().toLocaleTimeString()}] Fetching Greenhouse API: Stripe (JSON parsed successfully)...`,
        ...prev,
      ]);
    }, 600);

    setTimeout(() => {
      setLogs((prev) => [
        `[${new Date().toLocaleTimeString()}] Stripping HTML tags, script blocks, and hidden metadata into clean plaintext...`,
        `[${new Date().toLocaleTimeString()}] Calculating SHA-256 content hashes for deterministic deduplication...`,
        ...prev,
      ]);
    }, 1400);

    setTimeout(() => {
      // Simulate finding 1 new role + 3 duplicates
      const sampleNewJob: JobPosting = {
        id: `job-synth-${Date.now().toString().slice(-4)}`,
        companyName: 'OpenAI',
        title: 'Research Scientist, Multimodal Reasoning',
        location: 'San Francisco, CA',
        url: 'https://boards.greenhouse.io/openai/jobs/ai-reasoning-2026',
        sourceType: 'greenhouse',
        rawHtml: '<div><p>OpenAI is researching artificial general intelligence.</p><p>We are seeking a Research Scientist to lead multimodal reasoning architectures.</p></div>',
        plaintextContent: 'OpenAI is researching artificial general intelligence.\n\nWe are seeking a Research Scientist to lead multimodal reasoning architectures.',
        contentHash: `sha256_${Math.random().toString(36).substring(2, 15)}`,
        status: 'pending_triage',
        discoveredAt: new Date().toISOString(),
        salaryRange: '$300k - $450k + Equity',
        department: 'Research',
      };

      onIngestNewJobs([sampleNewJob]);
      setStats({
        totalProcessed: stats.totalProcessed + 14,
        newDiscovered: stats.newDiscovered + 1,
        duplicatesSkipped: stats.duplicatesSkipped + 13,
        lastRunAt: new Date().toISOString(),
      });

      setLogs((prev) => [
        `[${new Date().toLocaleTimeString()}] Deduplication check complete: 13 existing hashes matched (skipped), 1 NEW unique posting found!`,
        `[${new Date().toLocaleTimeString()}] Successfully inserted 1 new posting into SQLite 'jobs' table with status 'pending_triage'.`,
        `[${new Date().toLocaleTimeString()}] Discord & Slack notification dispatched for new role at OpenAI.`,
        ...prev,
      ]);
      setIsRunning(false);
    }, 2200);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold tracking-tight text-slate-900 dark:text-white">
            Deterministic Ingestion Pipeline & Polling Runner
          </h2>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Incremental feed scraping, HTML sanitization, SHA-256 deduplication, and SQLite storage.
          </p>
        </div>
        <button
          onClick={runPipeline}
          disabled={isRunning}
          className="px-4 py-2 text-xs font-semibold text-white bg-slate-900 dark:bg-white dark:text-slate-900 rounded-lg hover:bg-slate-800 transition-colors shadow-sm flex items-center gap-2 self-start sm:self-auto disabled:opacity-50"
        >
          {isRunning ? (
            <>
              <RefreshCw className="w-4 h-4 animate-spin" />
              Running Ingestion...
            </>
          ) : (
            <>
              <Play className="w-4 h-4 fill-current" />
              Trigger Manual Poll Run
            </>
          )}
        </button>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white dark:bg-slate-900 p-5 rounded-xl border border-slate-200 dark:border-slate-800 shadow-xs">
          <div className="text-xs font-medium text-slate-500 dark:text-slate-400 mb-1">
            Total Items Processed
          </div>
          <div className="text-2xl font-bold font-mono tracking-tight text-slate-900 dark:text-white tabular-nums">
            {stats.totalProcessed}
          </div>
        </div>

        <div className="bg-white dark:bg-slate-900 p-5 rounded-xl border border-slate-200 dark:border-slate-800 shadow-xs">
          <div className="text-xs font-medium text-slate-500 dark:text-slate-400 mb-1">
            New Roles Discovered
          </div>
          <div className="text-2xl font-bold font-mono tracking-tight text-emerald-600 dark:text-emerald-400 tabular-nums">
            {stats.newDiscovered}
          </div>
        </div>

        <div className="bg-white dark:bg-slate-900 p-5 rounded-xl border border-slate-200 dark:border-slate-800 shadow-xs">
          <div className="text-xs font-medium text-slate-500 dark:text-slate-400 mb-1">
            Duplicates Skipped (Hash Match)
          </div>
          <div className="text-2xl font-bold font-mono tracking-tight text-blue-600 dark:text-blue-400 tabular-nums">
            {stats.duplicatesSkipped}
          </div>
        </div>

        <div className="bg-white dark:bg-slate-900 p-5 rounded-xl border border-slate-200 dark:border-slate-800 shadow-xs">
          <div className="text-xs font-medium text-slate-500 dark:text-slate-400 mb-1">
            Last Successful Poll
          </div>
          <div className="text-sm font-semibold text-slate-900 dark:text-white font-mono truncate pt-1">
            {stats.lastRunAt ? new Date(stats.lastRunAt).toLocaleTimeString() : 'Never'}
          </div>
        </div>
      </div>

      {/* Pipeline Architecture Diagram & Terminal Output */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 p-6 space-y-4">
          <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <Cpu className="w-4 h-4 text-slate-500" />
            Pipeline Stages & Invariants
          </h3>
          <div className="space-y-3 text-xs text-slate-600 dark:text-slate-300">
            <div className="p-3 bg-slate-50 dark:bg-slate-800/60 rounded-lg border border-slate-200/50 dark:border-slate-700">
              <span className="font-semibold text-slate-900 dark:text-white block mb-1">01. Async Feed Fetcher</span>
              Uses `httpx` to poll RSS feeds and Greenhouse/Lever/Ashby JSON endpoints concurrently.
            </div>
            <div className="p-3 bg-slate-50 dark:bg-slate-800/60 rounded-lg border border-slate-200/50 dark:border-slate-700">
              <span className="font-semibold text-slate-900 dark:text-white block mb-1">02. HTML & Script Stripping</span>
              Extracts clean plaintext by stripping tags, scripts, and hidden style markup.
            </div>
            <div className="p-3 bg-slate-50 dark:bg-slate-800/60 rounded-lg border border-slate-200/50 dark:border-slate-700">
              <span className="font-semibold text-slate-900 dark:text-white block mb-1">03. Content-Hash Deduplication</span>
              Computes SHA-256 hash of normalized text. Existing hashes are filtered out instantly in SQLite.
            </div>
          </div>
        </div>

        <div className="lg:col-span-2 bg-slate-950 rounded-xl border border-slate-800 p-6 flex flex-col font-mono text-xs">
          <div className="flex items-center justify-between pb-4 border-b border-slate-800 mb-4 text-slate-400">
            <div className="flex items-center gap-2">
              <Terminal className="w-4 h-4 text-emerald-400" />
              <span>sqlite:// ~/.aurajob/jobs.db [stdout]</span>
            </div>
            <span className="text-emerald-400 flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
              Live Stream
            </span>
          </div>

          <div className="flex-1 space-y-2 overflow-y-auto max-h-80 pr-2 text-slate-300">
            {logs.map((log, idx) => (
              <div key={idx} className="leading-relaxed">
                <span className="text-slate-500 mr-2">$</span>
                <span className={log.includes('SUCCESS') || log.includes('NEW') ? 'text-emerald-300 font-semibold' : ''}>
                  {log}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
