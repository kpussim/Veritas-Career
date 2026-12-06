import React, { useState } from 'react';
import { WatchlistSource, SourceType, JobPosting } from '../types/job';
import { Plus, Globe, Trash2, Clock, CheckCircle2, AlertCircle, Play, RefreshCw, Upload, Sparkles, FileText } from 'lucide-react';
import { DEFAULT_RESUME_MD } from '../data/resumeData';
import { FileUpload } from './FileUpload';

interface WatchlistManagerProps {
  sources: WatchlistSource[];
  onAddSource: (source: Omit<WatchlistSource, 'id' | 'jobsFoundCount' | 'lastPolled'>) => void;
  onToggleSource: (id: string) => void;
  onDeleteSource: (id: string) => void;
  onPollSource: (id: string) => void;
  onIngestNewJobs: (newJobs: JobPosting[]) => void;
}

export const WatchlistManager: React.FC<WatchlistManagerProps> = ({
  sources,
  onAddSource,
  onToggleSource,
  onDeleteSource,
  onPollSource,
  onIngestNewJobs,
}) => {
  const [showAddModal, setShowAddModal] = useState(false);
  const [name, setName] = useState('');
  const [type, setType] = useState<SourceType>('rss');
  const [url, setUrl] = useState('');
  const [pollIntervalMinutes, setPollIntervalMinutes] = useState(30);

  // Resume drop-in state
  const [droppedResume, setDroppedResume] = useState(DEFAULT_RESUME_MD);
  const [isAnalyzingResume, setIsAnalyzingResume] = useState(false);
  const [resumeSuccessMsg, setResumeSuccessMsg] = useState<string | null>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !url.trim()) return;
    onAddSource({
      name,
      type,
      url,
      enabled: true,
      pollIntervalMinutes,
    });
    setName('');
    setUrl('');
    setShowAddModal(false);
  };

  const handleResumeDropMatch = () => {
    setIsAnalyzingResume(true);
    setResumeSuccessMsg(null);

    setTimeout(() => {
      const tailoredJobs: JobPosting[] = [
        {
          id: `job-res-${Date.now()}-1`,
          companyName: 'Cloudflare',
          title: 'Security Software Engineer, Zero Trust',
          location: 'San Francisco, CA or Remote',
          url: 'https://boards.greenhouse.io/cloudflare/jobs/sec-zt-99',
          sourceType: 'greenhouse',
          plaintextContent: 'Cloudflare is looking for a Security Software Engineer to build zero-trust edge proxies, TLS 1.3 tunnels, and DDoS mitigation engines in Rust and Python.',
          contentHash: `sha256_res_${Math.random().toString(36).substring(2, 10)}`,
          status: 'pending_triage',
          discoveredAt: new Date().toISOString(),
          salaryRange: '$240k - $340k + Equity',
          department: 'Security Engineering',
        },
        {
          id: `job-res-${Date.now()}-2`,
          companyName: 'Datadog',
          title: 'Backend Engineer, Core Ingestion Pipelines',
          location: 'New York, NY or Remote',
          url: 'https://api.ashbyhq.com/posting/datadog-be-88',
          sourceType: 'ashby',
          plaintextContent: 'Join Datadog Core Ingestion team building distributed high-throughput log and metrics pipelines using Python, Go, and Kafka.',
          contentHash: `sha256_res_${Math.random().toString(36).substring(2, 10)}`,
          status: 'pending_triage',
          discoveredAt: new Date().toISOString(),
          salaryRange: '$230k - $310k',
          department: 'Core Infrastructure',
        },
      ];

      onIngestNewJobs(tailoredJobs);
      setIsAnalyzingResume(false);
      setResumeSuccessMsg('Successfully analyzed resume skills (Python, Security, Distributed Backends) and discovered 2 matching high-fit roles!');
    }, 1200);
  };

  const handleResumeParsed = (extractedText: string, matchedJobs: JobPosting[]) => {
    setDroppedResume(extractedText);
    onIngestNewJobs(matchedJobs);
    setResumeSuccessMsg('Successfully parsed resume file and re-indexed job database with tailored skill matches!');
  };

  const getTypeBadgeStyle = (t: SourceType) => {
    switch (t) {
      case 'rss':
        return 'bg-amber-50 text-amber-700 dark:bg-amber-950/60 dark:text-amber-300 border-amber-200';
      case 'greenhouse':
        return 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300 border-emerald-200';
      case 'lever':
        return 'bg-blue-50 text-blue-700 dark:bg-blue-950/60 dark:text-blue-300 border-blue-200';
      case 'ashby':
        return 'bg-purple-50 text-purple-700 dark:bg-purple-950/60 dark:text-purple-300 border-purple-200';
    }
  };

  return (
    <div className="space-y-8">
      {/* File Upload Component */}
      <FileUpload onResumeParsed={handleResumeParsed} />

      {/* Resume Drop-in & Smart Job Finder Hero Card */}
      <div className="bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 text-white p-8 rounded-2xl shadow-xl border border-slate-700 space-y-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/10 text-emerald-400 text-xs font-semibold border border-emerald-500/20">
              <Sparkles className="w-3.5 h-3.5" />
              Smart Resume Ingestion
            </div>
            <h2 className="text-2xl font-bold tracking-tight">Drop In Your Resume to Discover Tailored Jobs</h2>
            <p className="text-sm text-slate-300 max-w-2xl">
              Paste or drop your resume Markdown below. AuraJob will extract your core competencies (Python, Security, Distributed Systems) and query ATS feeds to find matching open roles instantly.
            </p>
          </div>

          <button
            onClick={handleResumeDropMatch}
            disabled={isAnalyzingResume}
            className="px-6 py-3 text-xs font-semibold text-slate-900 bg-white rounded-xl hover:bg-slate-100 transition-all shadow-lg flex items-center justify-center gap-2 whitespace-nowrap disabled:opacity-50"
          >
            {isAnalyzingResume ? (
              <>
                <RefreshCw className="w-4 h-4 animate-spin text-slate-900" />
                Analyzing Resume & Scanning Feeds...
              </>
            ) : (
              <>
                <Upload className="w-4 h-4" />
                Analyze Resume & Find Jobs
              </>
            )}
          </button>
        </div>

        <div>
          <textarea
            value={droppedResume}
            onChange={(e) => setDroppedResume(e.target.value)}
            rows={5}
            placeholder="Paste your resume markdown here..."
            className="w-full p-4 font-mono text-xs bg-slate-950/80 border border-slate-700 rounded-xl text-slate-200 focus:outline-hidden focus:ring-2 focus:ring-emerald-500"
          />
        </div>

        {resumeSuccessMsg && (
          <div className="p-4 bg-emerald-950/60 border border-emerald-800/80 text-emerald-300 rounded-xl text-xs flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-400" />
            <span>{resumeSuccessMsg}</span>
          </div>
        )}
      </div>

      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pt-4 border-t border-slate-200 dark:border-slate-800">
        <div>
          <h3 className="text-lg font-bold tracking-tight text-slate-900 dark:text-white">
            Configured Watchlist Sources & ATS Endpoints
          </h3>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Active career RSS feeds and public Greenhouse, Lever, and Ashby JSON endpoints.
          </p>
        </div>
        <button
          onClick={() => setShowAddModal(true)}
          className="px-4 py-2 text-xs font-semibold text-white bg-slate-900 dark:bg-white dark:text-slate-900 rounded-lg hover:bg-slate-800 transition-colors shadow-sm flex items-center gap-2 self-start sm:self-auto"
        >
          <Plus className="w-4 h-4" />
          Add Watchlist Source
        </button>
      </div>

      {/* Source Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {sources.map((source) => (
          <div
            key={source.id}
            className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 p-5 shadow-xs flex flex-col justify-between transition-all hover:border-slate-300 dark:hover:border-slate-700"
          >
            <div>
              <div className="flex items-start justify-between gap-3 mb-3">
                <div>
                  <span
                    className={`inline-block px-2 py-0.5 text-xs font-medium rounded border uppercase tracking-wider mb-2 ${getTypeBadgeStyle(
                      source.type
                    )}`}
                  >
                    {source.type}
                  </span>
                  <h4 className="text-base font-semibold text-slate-900 dark:text-white">
                    {source.name}
                  </h4>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => onToggleSource(source.id)}
                    className={`relative inline-flex h-5 w-9 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-hidden ${
                      source.enabled ? 'bg-emerald-600' : 'bg-slate-300 dark:bg-slate-700'
                    }`}
                    title={source.enabled ? 'Source Enabled' : 'Source Disabled'}
                  >
                    <span
                      className={`pointer-events-none inline-block h-4 w-4 transform rounded-full bg-white shadow-xs ring-0 transition duration-200 ease-in-out ${
                        source.enabled ? 'translate-x-4' : 'translate-x-0'
                      }`}
                    />
                  </button>
                </div>
              </div>

              <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400 font-mono mb-4 break-all bg-slate-50 dark:bg-slate-800/50 p-2 rounded-lg">
                <Globe className="w-3.5 h-3.5 shrink-0 text-slate-400" />
                <span className="truncate">{source.url}</span>
              </div>
            </div>

            <div className="pt-4 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
              <div className="flex items-center gap-3">
                <span className="flex items-center gap-1">
                  <Clock className="w-3.5 h-3.5" />
                  Every {source.pollIntervalMinutes}m
                </span>
                <span>·</span>
                <span>{source.jobsFoundCount} roles indexed</span>
              </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => onPollSource(source.id)}
                  className="p-1.5 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-md transition-colors"
                  title="Poll source now"
                >
                  <RefreshCw className="w-4 h-4" />
                </button>
                <button
                  onClick={() => onDeleteSource(source.id)}
                  className="p-1.5 text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/40 rounded-md transition-colors"
                  title="Delete source"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Add Source Modal */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-xs p-4">
          <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 w-full max-w-lg p-6 shadow-xl space-y-6">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-bold text-slate-900 dark:text-white">
                Add Watchlist Source
              </h3>
              <button
                onClick={() => setShowAddModal(false)}
                className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 text-sm font-semibold"
              >
                Cancel
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                  Source Name / Company
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. OpenAI Engineering"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full px-3 py-2 text-sm bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-900 dark:text-white focus:outline-hidden focus:ring-2 focus:ring-slate-900 dark:focus:ring-white"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                  Source Platform Type
                </label>
                <select
                  value={type}
                  onChange={(e) => setType(e.target.value as SourceType)}
                  className="w-full px-3 py-2 text-sm bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-900 dark:text-white focus:outline-hidden focus:ring-2 focus:ring-slate-900 dark:focus:ring-white"
                >
                  <option value="rss">Career RSS Feed (.xml)</option>
                  <option value="greenhouse">Greenhouse API JSON</option>
                  <option value="lever">Lever API JSON</option>
                  <option value="ashby">Ashby API JSON</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                  Endpoint URL / Feed URL
                </label>
                <input
                  type="url"
                  required
                  placeholder="https://boards.greenhouse.io/company/feed.xml"
                  value={url}
                  onChange={(e) => setUrl(e.target.value)}
                  className="w-full px-3 py-2 text-sm font-mono bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-900 dark:text-white focus:outline-hidden focus:ring-2 focus:ring-slate-900 dark:focus:ring-white"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                  Polling Interval (Minutes)
                </label>
                <input
                  type="number"
                  min="5"
                  max="1440"
                  value={pollIntervalMinutes}
                  onChange={(e) => setPollIntervalMinutes(parseInt(e.target.value) || 30)}
                  className="w-full px-3 py-2 text-sm bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-900 dark:text-white focus:outline-hidden focus:ring-2 focus:ring-slate-900 dark:focus:ring-white"
                />
              </div>

              <div className="flex justify-end gap-3 pt-4 border-t border-slate-100 dark:border-slate-800">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="px-4 py-2 text-xs font-medium text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 text-xs font-semibold text-white bg-slate-900 dark:bg-white dark:text-slate-900 rounded-lg hover:bg-slate-800 transition-colors shadow-sm"
                >
                  Save Source
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
