import React, { useState, useEffect } from 'react';
import { Sparkles, ArrowRight, ShieldCheck, FileText, Bookmark, PenTool, X } from 'lucide-react';

interface WelcomeBannerProps {
  onDismiss: () => void;
}

export const WelcomeBanner: React.FC<WelcomeBannerProps> = ({ onDismiss }) => {
  return (
    <div className="bg-gradient-to-r from-slate-900 via-slate-800 to-slate-900 text-white rounded-3xl p-8 shadow-xl border border-slate-700/80 relative overflow-hidden mb-8">
      {/* Decorative gradient overlay */}
      <div className="absolute top-0 right-0 w-96 h-96 bg-emerald-500/10 rounded-full blur-3xl pointer-events-none" />

      <div className="relative z-10 space-y-6">
        <div className="flex items-start justify-between">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/10 text-emerald-400 text-xs font-semibold border border-emerald-500/20">
              <Sparkles className="w-3.5 h-3.5" />
              Welcome to Veritas Career
            </div>
            <h2 className="text-2xl sm:text-3xl font-bold tracking-tight">
              Your Local-First AI Job-Search Copilot
            </h2>
            <p className="text-sm text-slate-300 max-w-3xl leading-relaxed">
              Veritas Career monitors company career RSS feeds and public ATS JSON endpoints (Greenhouse, Lever, Ashby), normalizes postings into clean plaintext, deduplicates via content hashes, and helps you curate and tailor applications with strict anti-hallucination guardrails.
            </p>
          </div>

          <button
            onClick={onDismiss}
            className="w-8 h-8 rounded-full bg-slate-800 text-slate-400 hover:text-white flex items-center justify-center transition-colors"
            title="Dismiss welcome message"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Feature Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-2">
          <div className="p-4 bg-slate-800/60 rounded-2xl border border-slate-700/60 space-y-2">
            <div className="flex items-center gap-2 text-xs font-bold text-emerald-400">
              <FileText className="w-4 h-4" />
              <span>01. Resume Ingestion & Overlap</span>
            </div>
            <p className="text-xs text-slate-300 leading-relaxed">
              Upload your PDF resume to extract core skills and instantly filter & rank matching open roles in your database.
            </p>
          </div>

          <div className="p-4 bg-slate-800/60 rounded-2xl border border-slate-700/60 space-y-2">
            <div className="flex items-center gap-2 text-xs font-bold text-amber-400">
              <Bookmark className="w-4 h-4" />
              <span>02. Human-in-the-Loop Triage</span>
            </div>
            <p className="text-xs text-slate-300 leading-relaxed">
              Maintain full control on a blank slate. Review plaintext descriptions, sort by match score, and save or apply manually.
            </p>
          </div>

          <div className="p-4 bg-slate-800/60 rounded-2xl border border-slate-700/60 space-y-2">
            <div className="flex items-center gap-2 text-xs font-bold text-blue-400">
              <PenTool className="w-4 h-4" />
              <span>03. RAG-Grounded Tailoring</span>
            </div>
            <p className="text-xs text-slate-300 leading-relaxed">
              Generate honest gap analysis and anti-cliché cover letters anchored strictly in your local experience bank.
            </p>
          </div>
        </div>

        {/* Getting Started Callout */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4 pt-4 border-t border-slate-800 text-xs">
          <span className="text-slate-400">
            👉 <strong className="text-white">Where to start:</strong> Drop in your PDF/text resume above or browse the 16 active roles in your Triage Inbox.
          </span>
          <button
            onClick={onDismiss}
            className="px-5 py-2.5 bg-white text-slate-900 rounded-xl font-semibold hover:bg-slate-100 transition-colors shadow-md flex items-center gap-2 whitespace-nowrap"
          >
            Get Started
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </div>
  );
};
