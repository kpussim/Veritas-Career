import React, { useState } from 'react';
import { JobPosting, JobStatus } from '../types/job';
import { Bookmark, CheckCircle2, XCircle, ExternalLink, Search, Filter, FileText, Building2, MapPin, DollarSign, Clock, Sparkles, ArrowUpDown } from 'lucide-react';
import { ResumeUploader } from './ResumeUploader';

interface TriageInboxProps {
  jobs: JobPosting[];
  onUpdateStatus: (id: string, newStatus: JobStatus) => void;
  onDeleteJob: (id: string) => void;
  onResumeTextChange: (text: string) => void;
  uploadedResumeText: string;
}

export const TriageInbox: React.FC<TriageInboxProps> = ({
  jobs,
  onUpdateStatus,
  onDeleteJob,
  onResumeTextChange,
  uploadedResumeText,
}) => {
  const [selectedStatus, setSelectedStatus] = useState<JobStatus | 'all'>('pending_triage');
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState<'date' | 'company' | 'score'>('date');
  const [activeJobModal, setActiveJobModal] = useState<JobPosting | null>(null);

  const filteredJobs = jobs.filter((job) => {
    const matchesStatus = selectedStatus === 'all' || job.status === selectedStatus;
    const matchesSearch =
      job.companyName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      job.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      job.location.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesStatus && matchesSearch;
  });

  // Sort jobs based on sortBy
  const sortedJobs = [...filteredJobs].sort((a, b) => {
    if (sortBy === 'date') {
      return new Date(b.discoveredAt).getTime() - new Date(a.discoveredAt).getTime();
    } else if (sortBy === 'company') {
      return a.companyName.localeCompare(b.companyName);
    } else if (sortBy === 'score') {
      const scoreA = a.aiMatch?.matchScore || 0;
      const scoreB = b.aiMatch?.matchScore || 0;
      return scoreB - scoreA;
    }
    return 0;
  });

  const getStatusLabel = (s: JobStatus) => {
    switch (s) {
      case 'pending_triage':
        return 'Pending';
      case 'saved':
        return 'Saved';
      case 'applied':
        return 'Applied';
      case 'archived':
        return 'Dismissed';
    }
  };

  const handleResumeFiltered = (matched: JobPosting[], resumeText: string) => {
    onResumeTextChange(resumeText);
  };

  const getMatchedSkillsForJob = (jobText: string) => {
    if (!uploadedResumeText) return [];
    const skillDictionary = [
      'python', 'rust', 'typescript', 'go', 'fastapi', 'kubernetes', 'aws',
      'security', 'oauth', 'sql', 'docker', 'graphql', 'pytorch', 'terraform', 'kafka'
    ];
    const resumeLower = uploadedResumeText.toLowerCase();
    const candidateSkills = skillDictionary.filter(s => resumeLower.includes(s));
    const jobLower = jobText.toLowerCase();
    return candidateSkills.filter(s => jobLower.includes(s));
  };

  return (
    <div className="space-y-8">
      {/* Header section */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200/80 dark:border-slate-800 shadow-xs">
        <div>
          <span className="text-xs font-semibold text-emerald-600 dark:text-emerald-400 tracking-wider uppercase">
            Triage Control Center
          </span>
          <h2 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white mt-1">
            Human-in-the-Loop Job Inbox
          </h2>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
            Review normalized plaintext job postings, evaluate skill overlaps, and curate your pipeline.
          </p>
        </div>

        {/* Search Input */}
        <div className="relative w-full md:w-80">
          <Search className="absolute left-3.5 top-3 w-4 h-4 text-slate-400" />
          <input
            type="text"
            placeholder="Search company, title, location..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 text-xs bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white focus:outline-hidden focus:ring-2 focus:ring-slate-900 dark:focus:ring-white transition-all shadow-inner"
          />
        </div>
      </div>

      {/* Resume Uploader & Skill Overlap Filter Widget */}
      <ResumeUploader jobs={jobs} onFilteredJobsUpdate={handleResumeFiltered} />

      {/* Toolbar: Status Filter Buttons & Sort Dropdown */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-200/80 dark:border-slate-800 shadow-xs">
        {/* Status Filter Buttons */}
        <div className="flex items-center gap-1.5 overflow-x-auto">
          {(['pending_triage', 'saved', 'applied', 'archived', 'all'] as const).map((status) => {
            const count = status === 'all' ? jobs.length : jobs.filter((j) => j.status === status).length;
            return (
              <button
                key={status}
                onClick={() => setSelectedStatus(status)}
                className={`px-3.5 py-2 text-xs font-medium rounded-xl transition-all whitespace-nowrap flex items-center gap-2 ${
                  selectedStatus === status
                    ? 'bg-slate-900 text-white dark:bg-white dark:text-slate-900 font-semibold shadow-sm'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-50 dark:hover:bg-slate-800'
                }`}
              >
                <span>{status === 'all' ? 'All Roles' : getStatusLabel(status)}</span>
                <span className={`px-2 py-0.5 text-[10px] rounded-full font-mono tabular-nums ${
                  selectedStatus === status ? 'bg-slate-800 text-slate-200 dark:bg-slate-100 dark:text-slate-900' : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400'
                }`}>
                  {count}
                </span>
              </button>
            );
          })}
        </div>

        {/* Sort Dropdown */}
        <div className="flex items-center gap-2 shrink-0">
          <ArrowUpDown className="w-4 h-4 text-slate-400" />
          <span className="text-xs font-medium text-slate-500 dark:text-slate-400">Sort by:</span>
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as 'date' | 'company' | 'score')}
            className="px-3 py-2 text-xs font-medium bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white focus:outline-hidden focus:ring-2 focus:ring-slate-900"
          >
            <option value="date">Date Added (Newest)</option>
            <option value="company">Company (A-Z)</option>
            <option value="score">AI Match Score</option>
          </select>
        </div>
      </div>

      {/* Job Cards List */}
      <div className="space-y-4">
        {sortedJobs.length === 0 ? (
          <div className="text-center py-20 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/80 dark:border-slate-800 shadow-xs">
            <Bookmark className="w-12 h-12 text-slate-300 dark:text-slate-700 mx-auto mb-3" />
            <h3 className="text-base font-semibold text-slate-900 dark:text-white mb-1">
              No postings found matching your criteria
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Try adjusting your filter status or search query.
            </p>
          </div>
        ) : (
          sortedJobs.map((job) => {
            const matchedSkills = getMatchedSkillsForJob(job.title + ' ' + job.plaintextContent);
            return (
              <div
                key={job.id}
                className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/80 dark:border-slate-800 p-6 shadow-xs hover:shadow-md hover:border-slate-300 dark:hover:border-slate-700 transition-all flex flex-col lg:flex-row lg:items-center justify-between gap-6"
              >
                <div className="space-y-3 flex-1">
                  {/* Static Metadata with unboxed text and typographic separators */}
                  <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400 font-medium">
                    <span className="font-semibold text-slate-900 dark:text-white text-sm">{job.companyName}</span>
                    <span aria-hidden="true">·</span>
                    <span className="uppercase tracking-wider font-mono text-[11px] bg-slate-100 dark:bg-slate-800 px-2 py-0.5 rounded text-slate-700 dark:text-slate-300">{job.sourceType}</span>
                    <span aria-hidden="true">·</span>
                    <span className="flex items-center gap-1">
                      <MapPin className="w-3.5 h-3.5 text-slate-400" />
                      {job.location}
                    </span>
                    {job.department && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span>{job.department}</span>
                      </>
                    )}
                  </div>

                  <h3 className="text-lg font-bold text-slate-900 dark:text-white tracking-tight">
                    {job.title}
                  </h3>

                  {job.salaryRange && (
                    <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 text-xs font-semibold border border-emerald-200/60 dark:border-emerald-800/40">
                      <DollarSign className="w-3.5 h-3.5" />
                      <span>{job.salaryRange}</span>
                    </div>
                  )}

                  <p className="text-xs text-slate-600 dark:text-slate-300 line-clamp-2 max-w-4xl leading-relaxed">
                    {job.plaintextContent}
                  </p>

                  {/* Resume Skill Overlap Badges */}
                  {matchedSkills.length > 0 && (
                    <div className="flex flex-wrap items-center gap-1.5 pt-1">
                      <span className="text-[11px] font-semibold text-emerald-700 dark:text-emerald-400 flex items-center gap-1">
                        <Sparkles className="w-3 h-3" />
                        Matched Skills:
                      </span>
                      {matchedSkills.map((skill) => (
                        <span
                          key={skill}
                          className="px-2 py-0.5 text-[10px] font-mono bg-emerald-50 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300 rounded border border-emerald-200/60 dark:border-emerald-800/50 uppercase"
                        >
                          {skill}
                        </span>
                      ))}
                    </div>
                  )}
                </div>

                {/* Action Buttons */}
                <div className="flex flex-wrap items-center gap-2.5 shrink-0 pt-4 lg:pt-0 border-t lg:border-t-0 border-slate-100 dark:border-slate-800">
                  <button
                    onClick={() => setActiveJobModal(job)}
                    className="px-3.5 py-2 text-xs font-medium text-slate-700 dark:text-slate-300 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 rounded-xl transition-colors flex items-center gap-1.5 shadow-2xs"
                  >
                    <FileText className="w-3.5 h-3.5" />
                    Plaintext
                  </button>

                  <a
                    href={job.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="p-2 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-xl transition-colors border border-slate-200 dark:border-slate-700"
                    title="Open original posting"
                  >
                    <ExternalLink className="w-4 h-4" />
                  </a>

                  {job.status !== 'saved' && (
                    <button
                      onClick={() => onUpdateStatus(job.id, 'saved')}
                      className="px-4 py-2 text-xs font-semibold text-white bg-slate-900 dark:bg-white dark:text-slate-900 rounded-xl hover:bg-slate-800 dark:hover:bg-slate-100 transition-all shadow-sm"
                    >
                      Save
                    </button>
                  )}

                  {job.status !== 'applied' && (
                    <button
                      onClick={() => onUpdateStatus(job.id, 'applied')}
                      className="px-4 py-2 text-xs font-semibold text-emerald-700 dark:text-emerald-300 bg-emerald-50 dark:bg-emerald-950/60 hover:bg-emerald-100 dark:hover:bg-emerald-900/60 rounded-xl transition-all border border-emerald-200/50 dark:border-emerald-800/50"
                    >
                      Applied
                    </button>
                  )}

                  {job.status !== 'archived' && (
                    <button
                      onClick={() => onUpdateStatus(job.id, 'archived')}
                      className="px-3.5 py-2 text-xs font-medium text-slate-500 hover:text-slate-700 dark:hover:text-slate-300 rounded-xl transition-colors hover:bg-slate-100 dark:hover:bg-slate-800"
                    >
                      Dismiss
                    </button>
                  )}
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Detailed Plaintext Inspection Modal */}
      {activeJobModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-xs p-4 animate-in fade-in duration-200">
          <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 w-full max-w-2xl max-h-[90vh] flex flex-col shadow-2xl overflow-hidden">
            <div className="flex items-center justify-between p-6 border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/50">
              <div>
                <span className="text-xs font-mono uppercase text-slate-500 dark:text-slate-400 tracking-wider">
                  {activeJobModal.companyName} · {activeJobModal.sourceType}
                </span>
                <h3 className="text-xl font-bold text-slate-900 dark:text-white mt-0.5">
                  {activeJobModal.title}
                </h3>
              </div>
              <button
                onClick={() => setActiveJobModal(null)}
                className="w-8 h-8 rounded-full bg-slate-200 dark:bg-slate-800 text-slate-600 dark:text-slate-300 flex items-center justify-center font-bold text-sm hover:bg-slate-300 dark:hover:bg-slate-700 transition-colors"
              >
                ✕
              </button>
            </div>

            <div className="p-6 overflow-y-auto space-y-5 flex-1 text-xs">
              <div>
                <span className="font-semibold text-slate-700 dark:text-slate-300 block mb-1 uppercase tracking-wider text-[11px]">Location & Compensation:</span>
                <p className="text-slate-600 dark:text-slate-400 font-medium text-sm">{activeJobModal.location} {activeJobModal.salaryRange ? `· ${activeJobModal.salaryRange}` : ''}</p>
              </div>

              <div>
                <span className="font-semibold text-slate-700 dark:text-slate-300 block mb-1 uppercase tracking-wider text-[11px]">Content Hash (SHA-256 Deduplication):</span>
                <code className="bg-slate-100 dark:bg-slate-800/80 px-3 py-2 rounded-xl text-slate-700 dark:text-slate-300 font-mono block break-all border border-slate-200/60 dark:border-slate-700/60">
                  {activeJobModal.contentHash}
                </code>
              </div>

              <div>
                <span className="font-semibold text-slate-700 dark:text-slate-300 block mb-1 uppercase tracking-wider text-[11px]">Normalized Plaintext Content:</span>
                <div className="bg-slate-50 dark:bg-slate-950 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 text-slate-800 dark:text-slate-200 whitespace-pre-line leading-relaxed font-mono text-[11px]">
                  {activeJobModal.plaintextContent}
                </div>
              </div>
            </div>

            <div className="flex items-center justify-between p-6 border-t border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/50">
              <span className="text-xs text-slate-500 font-mono">
                Discovered: {new Date(activeJobModal.discoveredAt).toLocaleString()}
              </span>
              <a
                href={activeJobModal.url}
                target="_blank"
                rel="noopener noreferrer"
                className="px-5 py-2.5 text-xs font-semibold text-white bg-slate-900 dark:bg-white dark:text-slate-900 rounded-xl hover:bg-slate-800 dark:hover:bg-slate-100 transition-colors shadow-md flex items-center gap-2"
              >
                Open Original Link
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
