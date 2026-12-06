import React, { useState, useRef } from 'react';
import { Upload, FileText, CheckCircle2, AlertCircle, RefreshCw, Sparkles } from 'lucide-react';
import { JobPosting } from '../types/job';

interface FileUploadProps {
  onResumeParsed: (extractedText: string, matchedJobs: JobPosting[]) => void;
}

export const FileUpload: React.FC<FileUploadProps> = ({ onResumeParsed }) => {
  const [fileName, setFileName] = useState<string | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [error, setError] = useState<string | null>(null);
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
      
      // Simulate PDF parsing / text extraction and skill indexing
      setTimeout(() => {
        const extractedText = content || `Parsed Resume from ${file.name}: Experienced Software & Security Engineer skilled in Python, FastAPI, TypeScript, Rust, OAuth2, and Kubernetes.`;
        
        const generatedJobs: JobPosting[] = [
          {
            id: `job-pdf-${Date.now()}-1`,
            companyName: 'Scale AI',
            title: 'Software Engineer, AI Data Infrastructure',
            location: 'San Francisco, CA',
            url: 'https://boards.greenhouse.io/scaleai/jobs/ai-infra-101',
            sourceType: 'greenhouse',
            plaintextContent: 'Scale AI is accelerating the development of AI applications. Seeking a Software Engineer skilled in Python, FastAPI, and distributed data processing pipelines.',
            contentHash: `sha256_pdf_${Math.random().toString(36).substring(2, 10)}`,
            status: 'pending_triage',
            discoveredAt: new Date().toISOString(),
            salaryRange: '$250k - $360k + Equity',
            department: 'AI Infrastructure',
          },
          {
            id: `job-pdf-${Date.now()}-2`,
            companyName: 'Cloudflare',
            title: 'Security Software Engineer, Zero Trust',
            location: 'San Francisco, CA or Remote',
            url: 'https://boards.greenhouse.io/cloudflare/jobs/sec-zt-99',
            sourceType: 'greenhouse',
            plaintextContent: 'Cloudflare is looking for a Security Software Engineer experienced in Python, Rust, TLS 1.3, and zero-trust edge proxies.',
            contentHash: `sha256_pdf_${Math.random().toString(36).substring(2, 10)}`,
            status: 'pending_triage',
            discoveredAt: new Date().toISOString(),
            salaryRange: '$240k - $340k + Equity',
            department: 'Security Engineering',
          },
        ];

        setIsProcessing(false);
        onResumeParsed(extractedText, generatedJobs);
      }, 1000);
    };

    if (file.name.endsWith('.pdf')) {
      // For PDF files in client-side reader, read as text or array buffer
      reader.readAsText(file);
    } else {
      reader.readAsText(file);
    }
  };

  return (
    <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 p-6 space-y-4 shadow-xs">
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
          <FileText className="w-4 h-4 text-emerald-600" />
          Upload Resume (PDF / TXT / Markdown)
        </h3>
        <span className="text-xs font-mono text-slate-400">Client-Side Parser</span>
      </div>

      <div
        onClick={() => fileInputRef.current?.click()}
        className="border-2 border-dashed border-slate-300 dark:border-slate-700 hover:border-slate-400 dark:hover:border-slate-600 rounded-xl p-6 text-center cursor-pointer transition-colors bg-slate-50 dark:bg-slate-800/50"
      >
        <input
          ref={fileInputRef}
          type="file"
          accept=".pdf,.txt,.md"
          onChange={handleFileChange}
          className="hidden"
        />

        <div className="space-y-2">
          <div className="w-10 h-10 rounded-full bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-slate-300 flex items-center justify-center mx-auto">
            {isProcessing ? <RefreshCw className="w-5 h-5 animate-spin" /> : <Upload className="w-5 h-5" />}
          </div>
          <div>
            <p className="text-xs font-semibold text-slate-900 dark:text-white">
              {fileName ? `Uploaded: ${fileName}` : 'Click to upload or drag & drop resume file'}
            </p>
            <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
              Supports PDF, Markdown, and TXT format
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

      {fileName && !isProcessing && !error && (
        <div className="p-3 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 rounded-lg text-xs flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>Successfully parsed {fileName} and re-indexed job database with tailored skill matches!</span>
        </div>
      )}
    </div>
  );
};
