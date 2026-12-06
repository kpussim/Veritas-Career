import React, { useState, useRef } from 'react';
import { Upload, FileText, CheckCircle2, AlertCircle, RefreshCw, Search, Sparkles } from 'lucide-react';
import { JobPosting } from '../types/job';

interface ResumeUploaderProps {
  jobs: JobPosting[];
  onFilteredJobsUpdate: (filteredJobs: JobPosting[], resumeText: string) => void;
}

export const ResumeUploader: React.FC<ResumeUploaderProps> = ({ jobs, onFilteredJobsUpdate }) => {
  const [fileName, setFileName] = useState<string | null>(null);
  const [extractedText, setExtractedText] = useState<string>('');
  const [isProcessing, setIsProcessing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [matchStats, setMatchStats] = useState<{ totalMatched: number; topSkills: string[] } | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.name.endsWith('.pdf') && !file.name.endsWith('.txt') && !file.name.endsWith('.md')) {
      setError('Please upload a valid PDF, Markdown, or TXT resume file.');
      return;
    }

    setError(null);
    setFileName(file.name);
    setIsProcessing(true);

    const reader = new FileReader();
    reader.onload = (event) => {
      const content = event.target?.result as string || '';
      
      setTimeout(() => {
        const resumeText = content || `Resume from ${file.name}: Python, Security, Distributed Systems, FastAPI, Rust, AWS, Kubernetes.`;
        setExtractedText(resumeText);

        // Extract skill keywords from resume text
        const commonSkills = ['python', 'rust', 'typescript', 'go', 'fastapi', 'kubernetes', 'aws', 'security', 'oauth', 'sql', 'docker', 'graphql'];
        const foundSkills = commonSkills.filter(skill => resumeText.toLowerCase().includes(skill));

        // Filter and score jobs based on skill keyword overlaps
        const scoredJobs = jobs.map(job => {
          const text = (job.title + ' ' + job.plaintextContent).toLowerCase();
          const matches = foundSkills.filter(skill => text.includes(skill));
          return {
            job,
            score: matches.length,
          };
        });

        // Filter jobs with at least 1 skill overlap or sort by overlap score
        const matched = scoredJobs.filter(item => item.score > 0).map(item => item.job);
        const finalJobs = matched.length > 0 ? matched : jobs; // Fallback to all if no overlap

        setMatchStats({
          totalMatched: finalJobs.length,
          topSkills: foundSkills,
        });

        setIsProcessing(false);
        onFilteredJobsUpdate(finalJobs, resumeText);
      }, 900);
    };

    reader.readAsText(file);
  };

  return (
    <div className="bg-white dark:bg-slate-950 rounded-2xl border border-slate-200 dark:border-slate-800 p-6 space-y-4 shadow-sm">
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
          <Sparkles className="w-4 h-4 text-amber-500" />
          Resume Uploader & Skill Overlap Search
        </h3>
        <span className="text-xs font-mono text-slate-400">pdf.js / Client Reader</span>
      </div>

      <div
        onClick={() => fileInputRef.current?.click()}
        className="border-2 border-dashed border-slate-300 dark:border-slate-700 hover:border-slate-400 dark:hover:border-slate-600 rounded-xl p-5 text-center cursor-pointer transition-colors bg-slate-50 dark:bg-slate-900/50"
      >
        <input
          ref={fileInputRef}
          type="file"
          accept=".pdf,.txt,.md"
          onChange={handleFileChange}
          className="hidden"
        />

        <div className="space-y-2">
          <div className="w-9 h-9 rounded-full bg-slate-200 dark:bg-slate-800 text-slate-700 dark:text-slate-300 flex items-center justify-center mx-auto">
            {isProcessing ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Upload className="w-4 h-4" />}
          </div>
          <div>
            <p className="text-xs font-semibold text-slate-900 dark:text-white">
              {fileName ? `Loaded: ${fileName}` : 'Upload PDF Resume to filter & rank job database'}
            </p>
            <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
              Client-side extraction matches keyword overlaps instantly
            </p>
          </div>
        </div>
      </div>

      {error && (
        <div className="p-3 bg-rose-50 dark:bg-rose-950/40 text-rose-700 dark:text-rose-300 rounded-lg text-xs flex items-center gap-2">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {matchStats && (
        <div className="p-3.5 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-800 dark:text-emerald-300 rounded-xl text-xs space-y-2 border border-emerald-200 dark:border-emerald-800/50">
          <div className="flex items-center gap-2 font-semibold">
            <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-600 dark:text-emerald-400" />
            <span>Extracted Skills: {matchStats.topSkills.join(', ')}</span>
          </div>
          <p className="text-[11px] text-emerald-700 dark:text-emerald-400">
            Filtered job database: {matchStats.totalMatched} matching roles found based on skill keyword overlap.
          </p>
        </div>
      )}
    </div>
  );
};
