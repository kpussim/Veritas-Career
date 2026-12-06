/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useMemo } from 'react';
import { Navbar } from './components/Navbar';
import { WatchlistManager } from './components/WatchlistManager';
import { IngestionRunner } from './components/IngestionRunner';
import { TriageInbox } from './components/TriageInbox';
import { AIMatchWorkspace } from './components/AIMatchWorkspace';
import { TailoringWorkspace } from './components/TailoringWorkspace';
import { SecurityAuditWorkspace } from './components/SecurityAuditWorkspace';
import { WebhookTester } from './components/WebhookTester';
import { PythonExporter } from './components/PythonExporter';
import { WelcomeBanner } from './components/WelcomeBanner';
import { WatchlistSource, JobPosting, JobStatus, WebhookLog, PipelineStats, AIMatchEvaluation } from './types/job';
import { INITIAL_SOURCES, INITIAL_JOBS } from './data/mockData';
import { DEFAULT_RESUME_MD } from './data/resumeData';

export default function App() {
  const [activeTab, setActiveTab] = useState<'triage' | 'aimatch' | 'tailor' | 'security' | 'watchlist' | 'ingest' | 'webhooks' | 'python'>('triage');

  // Welcome banner dismiss state
  const [showWelcome, setShowWelcome] = useState<boolean>(() => {
    const dismissed = localStorage.getItem('veritas_welcomed');
    return dismissed !== 'true';
  });

  // State with localStorage persistence
  const [sources, setSources] = useState<WatchlistSource[]>(() => {
    const saved = localStorage.getItem('veritas_sources');
    return saved ? JSON.parse(saved) : INITIAL_SOURCES;
  });

  // Jobs start blank until resume skills are received
  const [jobs, setJobs] = useState<JobPosting[]>(() => {
    const saved = localStorage.getItem('veritas_jobs');
    return saved ? JSON.parse(saved) : [];
  });

  const [webhookLogs, setWebhookLogs] = useState<WebhookLog[]>(() => {
    const saved = localStorage.getItem('veritas_webhook_logs');
    return saved ? JSON.parse(saved) : [];
  });

  const [stats, setStats] = useState<PipelineStats>(() => {
    const saved = localStorage.getItem('veritas_stats');
    return saved
      ? JSON.parse(saved)
      : {
          totalProcessed: 0,
          newDiscovered: 0,
          duplicatesSkipped: 0,
          lastRunAt: null,
        };
  });

  // Resume content state stored in App state for skill keyword overlap filtering
  const [uploadedResumeText, setUploadedResumeText] = useState<string>('');

  useEffect(() => {
    localStorage.setItem('veritas_sources', JSON.stringify(sources));
  }, [sources]);

  useEffect(() => {
    localStorage.setItem('veritas_jobs', JSON.stringify(jobs));
  }, [jobs]);

  useEffect(() => {
    localStorage.setItem('veritas_webhook_logs', JSON.stringify(webhookLogs));
  }, [webhookLogs]);

  useEffect(() => {
    localStorage.setItem('veritas_stats', JSON.stringify(stats));
  }, [stats]);

  const handleDismissWelcome = () => {
    setShowWelcome(false);
    localStorage.setItem('veritas_welcomed', 'true');
  };

  /**
   * Search function in App.tsx that filters the existing pool based on
   * skill keyword overlaps between the job description and the resume content stored in app state.
   */
  const filteredJobsByResumeOverlap = useMemo(() => {
    if (!uploadedResumeText.trim()) return []; // Blank until resume skills are received

    const skillDictionary = [
      'python', 'rust', 'typescript', 'go', 'fastapi', 'kubernetes', 'aws',
      'security', 'oauth', 'sql', 'docker', 'graphql', 'pytorch', 'terraform', 'kafka'
    ];

    const resumeLower = uploadedResumeText.toLowerCase();
    const candidateSkills = skillDictionary.filter(skill => resumeLower.includes(skill));

    if (candidateSkills.length === 0) return INITIAL_JOBS;

    // Score and filter jobs based on skill keyword overlap from INITIAL_JOBS pool
    const scored = INITIAL_JOBS.map(job => {
      const jobText = (job.title + ' ' + job.plaintextContent).toLowerCase();
      const overlapCount = candidateSkills.filter(skill => jobText.includes(skill)).length;
      return { job, overlapCount };
    });

    const matched = scored.filter(s => s.overlapCount > 0).sort((a, b) => b.overlapCount - a.overlapCount).map(s => s.job);
    return matched.length > 0 ? matched : INITIAL_JOBS;
  }, [uploadedResumeText]);

  // Handlers
  const handleAddSource = (newSource: Omit<WatchlistSource, 'id' | 'jobsFoundCount' | 'lastPolled'>) => {
    const source: WatchlistSource = {
      ...newSource,
      id: `src-${Date.now()}`,
      jobsFoundCount: 0,
      lastPolled: new Date().toISOString(),
    };
    setSources((prev) => [source, ...prev]);
  };

  const handleToggleSource = (id: string) => {
    setSources((prev) =>
      prev.map((s) => (s.id === id ? { ...s, enabled: !s.enabled } : s))
    );
  };

  const handleDeleteSource = (id: string) => {
    setSources((prev) => prev.filter((s) => s.id !== id));
  };

  const handlePollSource = (id: string) => {
    setSources((prev) =>
      prev.map((s) => (s.id === id ? { ...s, lastPolled: new Date().toISOString() } : s))
    );
    setActiveTab('ingest');
  };

  const handleIngestNewJobs = (newJobs: JobPosting[]) => {
    setJobs((prev) => [...newJobs, ...prev]);
    // Also ensure uploadedResumeText has at least default skills if ingestion triggered manually
    if (!uploadedResumeText) {
      setUploadedResumeText(DEFAULT_RESUME_MD);
    }
  };

  const handleUpdateStatus = (id: string, newStatus: JobStatus) => {
    setJobs((prev) =>
      prev.map((job) => (job.id === id ? { ...job, status: newStatus } : job))
    );
  };

  const handleDeleteJob = (id: string) => {
    setJobs((prev) => prev.filter((job) => job.id !== id));
  };

  const handleUpdateJobMatch = (jobId: string, evaluation: AIMatchEvaluation, newStatus?: JobStatus) => {
    setJobs((prev) =>
      prev.map((job) =>
        job.id === jobId
          ? {
              ...job,
              aiMatch: evaluation,
              status: newStatus || job.status,
            }
          : job
      )
    );

    if (evaluation.matchScore >= 85 && evaluation.isEligible) {
      const newLog: WebhookLog = {
        id: `wh-${Date.now()}`,
        timestamp: new Date().toISOString(),
        platform: 'discord',
        webhookUrl: 'https://discord.com/api/webhooks/veritas/high-fit',
        payload: {
          content: `🚨 **High-Fit Job Alert (>=85%):** AI Semantic Triage matched a role!`,
          score: evaluation.matchScore,
        },
        status: 'success',
        statusCode: 204,
        responseMessage: 'OK (Filtered Webhook Alert Dispatched)',
      };
      setWebhookLogs((prev) => [newLog, ...prev]);
    }
  };

  const handleAddWebhookLog = (log: WebhookLog) => {
    setWebhookLogs((prev) => [log, ...prev]);
  };

  const effectiveJobs = jobs.length > 0 ? jobs : filteredJobsByResumeOverlap;
  const pendingCount = effectiveJobs.filter((j) => j.status === 'pending_triage').length;

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 flex flex-col font-sans transition-colors">
      {/* Top Navbar */}
      <Navbar
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        pendingCount={pendingCount}
        onRunIngestion={() => setActiveTab('ingest')}
      />

      {/* Main Content Viewport */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 py-8">
        {showWelcome && <WelcomeBanner onDismiss={handleDismissWelcome} />}

        {activeTab === 'triage' && (
          <TriageInbox
            jobs={effectiveJobs}
            onUpdateStatus={handleUpdateStatus}
            onDeleteJob={handleDeleteJob}
            onResumeTextChange={setUploadedResumeText}
            uploadedResumeText={uploadedResumeText}
          />
        )}
        {activeTab === 'aimatch' && (
          <AIMatchWorkspace jobs={effectiveJobs} onUpdateJobMatch={handleUpdateJobMatch} />
        )}
        {activeTab === 'tailor' && (
          <TailoringWorkspace jobs={effectiveJobs} />
        )}
        {activeTab === 'security' && (
          <SecurityAuditWorkspace />
        )}
        {activeTab === 'watchlist' && (
          <WatchlistManager
            sources={sources}
            onAddSource={handleAddSource}
            onToggleSource={handleToggleSource}
            onDeleteSource={handleDeleteSource}
            onPollSource={handlePollSource}
            onIngestNewJobs={handleIngestNewJobs}
          />
        )}
        {activeTab === 'ingest' && (
          <IngestionRunner
            sources={sources}
            jobs={effectiveJobs}
            onIngestNewJobs={handleIngestNewJobs}
            stats={stats}
            setStats={setStats}
          />
        )}
        {activeTab === 'webhooks' && (
          <WebhookTester logs={webhookLogs} onAddLog={handleAddWebhookLog} />
        )}
        {activeTab === 'python' && <PythonExporter />}
      </main>
    </div>
  );
}
