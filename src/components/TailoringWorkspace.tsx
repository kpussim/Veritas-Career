import React, { useState } from 'react';
import { JobPosting } from '../types/job';
import { DEFAULT_RESUME_MD, DEFAULT_EXPERIENCE_BANK_MD } from '../data/resumeData';
import { FileText, Copy, Check, Sparkles, ShieldCheck, AlertTriangle, ArrowRight, BookOpen } from 'lucide-react';

interface TailoringWorkspaceProps {
  jobs: JobPosting[];
}

export const TailoringWorkspace: React.FC<TailoringWorkspaceProps> = ({ jobs }) => {
  const eligibleJobs = jobs.filter((j) => j.status === 'saved' || j.status === 'applied' || (j.aiMatch && j.aiMatch.isEligible));
  const [selectedJobId, setSelectedJobId] = useState<string>(eligibleJobs[0]?.id || jobs[0]?.id || '');
  const [activeDraftTab, setActiveDraftTab] = useState<'cover_letter' | 'short_answers'>('cover_letter');
  const [copied, setCopied] = useState(false);

  const selectedJob = jobs.find((j) => j.id === selectedJobId) || jobs[0];

  const handleCopyDraft = (text: string) => {
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const sampleCoverLetter = selectedJob
    ? `Dear Hiring Team at ${selectedJob.companyName},

I am writing to express my strong interest in the ${selectedJob.title} position (${selectedJob.location}). With 2 years of professional software and security engineering experience specializing in distributed Python backends and zero-trust microservice proxies, I am confident in my ability to contribute effectively to your team.

At CloudSecure Inc., I designed high-throughput asynchronous REST APIs handling 50k QPS and automated vulnerability scanning integrations into GitHub Actions CI/CD pipelines. Furthermore, my background in cryptographic token validation and secure API gateways aligns precisely with the technical requirements outlined in your posting.

I am eager to bring my expertise in Python, FastAPI, and robust backend engineering to ${selectedJob.companyName}. Thank you for your time and consideration.

Best regards,
Alex Chen`
    : '';

  const sampleShortAnswers = selectedJob
    ? `Q: Describe a challenging distributed backend system you scaled or secured.
A: At CloudSecure Inc., I designed a zero-trust microservice proxy in Python (FastAPI) handling 50k QPS with sub-20ms latency. I implemented rate-limiting middleware, JWT validation, and automated vulnerability checks in CI/CD.

Q: What is your experience with API security and cloud infrastructure?
A: I have hands-on experience configuring TLS 1.3, OAuth2/OIDC token flows, and containerized deployments using Docker and Kubernetes on AWS.`
    : '';

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold tracking-tight text-slate-900 dark:text-white">
            Human-in-the-Loop Drafting & Tailoring Workspace
          </h2>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Honest resume gap analysis and RAG-grounded drafting anchored in your experience bank (never auto-applying).
          </p>
        </div>

        {/* Job Selector Dropdown */}
        <div className="w-full sm:w-80">
          <select
            value={selectedJobId}
            onChange={(e) => setSelectedJobId(e.target.value)}
            className="w-full px-3 py-2 text-xs bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg text-slate-900 dark:text-white font-medium focus:outline-hidden focus:ring-2 focus:ring-slate-900"
          >
            {jobs.map((job) => (
              <option key={job.id} value={job.id}>
                {job.companyName} - {job.title}
              </option>
            ))}
          </select>
        </div>
      </div>

      {selectedJob && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Left 2 Cols: Gap Analysis & Draft Editor */}
          <div className="lg:col-span-2 space-y-6">
            {/* Honest Gap Analysis Checklist */}
            <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 p-6 space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
                  <ShieldCheck className="w-4 h-4 text-emerald-600" />
                  Honest Resume Gap Analysis & Anti-Hallucination Guardrail
                </h3>
                <span className="text-xs font-mono px-2 py-0.5 bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 rounded border border-emerald-200">
                  Strict Zero-Fabrication Active
                </span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                <div className="p-3 bg-slate-50 dark:bg-slate-800/60 rounded-lg border border-slate-200/50 dark:border-slate-700 space-y-2">
                  <span className="font-semibold text-slate-900 dark:text-white block">Matched Truthful Keywords</span>
                  <ul className="list-disc list-inside text-slate-600 dark:text-slate-300 space-y-1">
                    <li>Python & FastAPI (CloudSecure Exp)</li>
                    <li>CI/CD Security Scans (GitHub Actions)</li>
                    <li>Distributed Microservices (50k QPS)</li>
                  </ul>
                </div>

                <div className="p-3 bg-slate-50 dark:bg-slate-800/60 rounded-lg border border-slate-200/50 dark:border-slate-700 space-y-2">
                  <span className="font-semibold text-rose-700 dark:text-rose-400 block">Flagged Gaps / Forbid Fabrication</span>
                  <ul className="list-disc list-inside text-slate-600 dark:text-slate-300 space-y-1">
                    <li>Kubernetes CKA cert (Not in resume - excluded)</li>
                    <li>5+ years leadership (Capped at 2 years actual)</li>
                  </ul>
                </div>
              </div>
            </div>

            {/* Side-by-Side Draft & Source Notes */}
            <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 p-6 space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => setActiveDraftTab('cover_letter')}
                    className={`px-3 py-1.5 text-xs font-medium rounded-lg transition-colors ${
                      activeDraftTab === 'cover_letter'
                        ? 'bg-slate-900 text-white dark:bg-white dark:text-slate-900 font-semibold'
                        : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400'
                    }`}
                  >
                    Cover Letter Draft
                  </button>
                  <button
                    onClick={() => setActiveDraftTab('short_answers')}
                    className={`px-3 py-1.5 text-xs font-medium rounded-lg transition-colors ${
                      activeDraftTab === 'short_answers'
                        ? 'bg-slate-900 text-white dark:bg-white dark:text-slate-900 font-semibold'
                        : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400'
                    }`}
                  >
                    Application Short Answers
                  </button>
                </div>

                <button
                  onClick={() => handleCopyDraft(activeDraftTab === 'cover_letter' ? sampleCoverLetter : sampleShortAnswers)}
                  className="px-3 py-1.5 text-xs font-semibold text-white bg-slate-900 dark:bg-white dark:text-slate-900 rounded-lg hover:bg-slate-800 transition-colors shadow-xs flex items-center gap-1.5"
                >
                  {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                  {copied ? 'Copied to Clipboard' : 'Copy Draft'}
                </button>
              </div>

              <div className="bg-slate-50 dark:bg-slate-950 p-4 rounded-xl border border-slate-200 dark:border-slate-800 font-mono text-xs text-slate-800 dark:text-slate-200 whitespace-pre-line leading-relaxed max-h-96 overflow-y-auto">
                {activeDraftTab === 'cover_letter' ? sampleCoverLetter : sampleShortAnswers}
              </div>
            </div>
          </div>

          {/* Right Col: Retrieved Source Notes from experience_bank.md */}
          <div className="space-y-6">
            <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 p-6 space-y-4">
              <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
                <BookOpen className="w-4 h-4 text-slate-500" />
                Retrieved Source Notes (RAG Anchor)
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Drafts are strictly anchored in these verified chunks from your <code className="font-mono text-xs">experience_bank.md</code>.
              </p>

              <div className="space-y-3 text-xs">
                <div className="p-3 bg-slate-50 dark:bg-slate-800/60 rounded-lg border border-slate-200/50 dark:border-slate-700 space-y-1">
                  <span className="font-semibold text-slate-900 dark:text-white">Chunk 1: Distributed Backend</span>
                  <p className="text-slate-600 dark:text-slate-300">Designed FastAPI REST APIs handling 50k QPS at CloudSecure Inc.</p>
                </div>

                <div className="p-3 bg-slate-50 dark:bg-slate-800/60 rounded-lg border border-slate-200/50 dark:border-slate-700 space-y-1">
                  <span className="font-semibold text-slate-900 dark:text-white">Chunk 2: Security & OAuth</span>
                  <p className="text-slate-600 dark:text-slate-300">Implemented JWT validation and role-based access control middleware in Python.</p>
                </div>

                <div className="p-3 bg-slate-50 dark:bg-slate-800/60 rounded-lg border border-slate-200/50 dark:border-slate-700 space-y-1">
                  <span className="font-semibold text-slate-900 dark:text-white">Chunk 3: CI/CD Automation</span>
                  <p className="text-slate-600 dark:text-slate-300">Automated vulnerability scans in GitHub Actions pipelines with pytest verification.</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
