import React from 'react';
import { Terminal, RefreshCw, Bookmark, Bell, Code, ShieldCheck, Sparkles, PenTool, ShieldAlert } from 'lucide-react';

interface NavbarProps {
  activeTab: 'triage' | 'aimatch' | 'tailor' | 'security' | 'watchlist' | 'ingest' | 'webhooks' | 'python';
  setActiveTab: (tab: 'triage' | 'aimatch' | 'tailor' | 'security' | 'watchlist' | 'ingest' | 'webhooks' | 'python') => void;
  pendingCount: number;
  onRunIngestion: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({ activeTab, setActiveTab, pendingCount, onRunIngestion }) => {
  return (
    <header className="flex items-center justify-between gap-8 px-6 py-4 bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 sticky top-0 z-30 transition-colors">
      {/* Zone 1: Single text element wordmark */}
      <div className="flex items-center gap-3">
        <div className="w-8 h-8 rounded-lg bg-slate-900 dark:bg-white text-white dark:text-slate-900 flex items-center justify-center font-bold text-sm">
          VC
        </div>
        <span className="text-lg font-bold tracking-tight text-slate-900 dark:text-white whitespace-nowrap shrink-0">
          Veritas Career
        </span>
        <span className="hidden sm:inline-flex items-center gap-1.5 px-2 py-0.5 text-xs font-medium text-emerald-700 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/50 rounded-md border border-emerald-200/50 dark:border-emerald-800/50">
          <ShieldCheck className="w-3.5 h-3.5" />
          Local SQLite Copilot
        </span>
      </div>

      {/* Zone 2: 4-5 clean single-line text navigation links */}
      <nav className="hidden 2xl:flex items-center gap-3 text-sm font-medium text-slate-600 dark:text-slate-400">
        <button
          onClick={() => setActiveTab('triage')}
          className={`transition-colors whitespace-nowrap shrink-0 flex items-center gap-1.5 pb-1 border-b-2 ${
            activeTab === 'triage'
              ? 'border-slate-900 dark:border-white text-slate-900 dark:text-white font-semibold'
              : 'border-transparent hover:text-slate-900 dark:hover:text-white'
          }`}
        >
          <Bookmark className="w-4 h-4" />
          Triage Inbox
          {pendingCount > 0 && (
            <span className="px-1.5 py-0.2 text-xs bg-amber-100 dark:bg-amber-950/80 text-amber-800 dark:text-amber-300 rounded-full font-mono">
              {pendingCount}
            </span>
          )}
        </button>
        <button
          onClick={() => setActiveTab('aimatch')}
          className={`transition-colors whitespace-nowrap shrink-0 flex items-center gap-1.5 pb-1 border-b-2 ${
            activeTab === 'aimatch'
              ? 'border-slate-900 dark:border-white text-slate-900 dark:text-white font-semibold'
              : 'border-transparent hover:text-slate-900 dark:hover:text-white'
          }`}
        >
          <Sparkles className="w-4 h-4 text-amber-500" />
          AI Match & Triage
        </button>
        <button
          onClick={() => setActiveTab('tailor')}
          className={`transition-colors whitespace-nowrap shrink-0 flex items-center gap-1.5 pb-1 border-b-2 ${
            activeTab === 'tailor'
              ? 'border-slate-900 dark:border-white text-slate-900 dark:text-white font-semibold'
              : 'border-transparent hover:text-slate-900 dark:hover:text-white'
          }`}
        >
          <PenTool className="w-4 h-4 text-blue-500" />
          Tailoring & Drafts
        </button>
        <button
          onClick={() => setActiveTab('security')}
          className={`transition-colors whitespace-nowrap shrink-0 flex items-center gap-1.5 pb-1 border-b-2 ${
            activeTab === 'security'
              ? 'border-slate-900 dark:border-white text-slate-900 dark:text-white font-semibold'
              : 'border-transparent hover:text-slate-900 dark:hover:text-white'
          }`}
        >
          <ShieldAlert className="w-4 h-4 text-purple-500" />
          Security Audit
        </button>
        <button
          onClick={() => setActiveTab('watchlist')}
          className={`transition-colors whitespace-nowrap shrink-0 flex items-center gap-1.5 pb-1 border-b-2 ${
            activeTab === 'watchlist'
              ? 'border-slate-900 dark:border-white text-slate-900 dark:text-white font-semibold'
              : 'border-transparent hover:text-slate-900 dark:hover:text-white'
          }`}
        >
          <Terminal className="w-4 h-4" />
          Watchlist Feeds
        </button>
        <button
          onClick={() => setActiveTab('ingest')}
          className={`transition-colors whitespace-nowrap shrink-0 flex items-center gap-1.5 pb-1 border-b-2 ${
            activeTab === 'ingest'
              ? 'border-slate-900 dark:border-white text-slate-900 dark:text-white font-semibold'
              : 'border-transparent hover:text-slate-900 dark:hover:text-white'
          }`}
        >
          <RefreshCw className="w-4 h-4" />
          Pipeline Runner
        </button>
        <button
          onClick={() => setActiveTab('webhooks')}
          className={`transition-colors whitespace-nowrap shrink-0 flex items-center gap-1.5 pb-1 border-b-2 ${
            activeTab === 'webhooks'
              ? 'border-slate-900 dark:border-white text-slate-900 dark:text-white font-semibold'
              : 'border-transparent hover:text-slate-900 dark:hover:text-white'
          }`}
        >
          <Bell className="w-4 h-4" />
          Webhook Alarms
        </button>
        <button
          onClick={() => setActiveTab('python')}
          className={`transition-colors whitespace-nowrap shrink-0 flex items-center gap-1.5 pb-1 border-b-2 ${
            activeTab === 'python'
              ? 'border-slate-900 dark:border-white text-slate-900 dark:text-white font-semibold'
              : 'border-transparent hover:text-slate-900 dark:hover:text-white'
          }`}
        >
          <Code className="w-4 h-4" />
          Python Core & CLI
        </button>
      </nav>

      {/* Zone 3: 1 primary action */}
      <div className="flex items-center gap-3 shrink-0">
        <button
          onClick={onRunIngestion}
          className="px-4 py-2 text-xs font-semibold text-white bg-slate-900 dark:bg-white dark:text-slate-900 rounded-lg hover:bg-slate-800 dark:hover:bg-slate-100 transition-colors whitespace-nowrap shrink-0 shadow-sm flex items-center gap-2"
        >
          <RefreshCw className="w-3.5 h-3.5" />
          Run Ingestion Poll
        </button>
      </div>
    </header>
  );
};
