export type SourceType = 'rss' | 'greenhouse' | 'lever' | 'ashby';

export type JobStatus = 'pending_triage' | 'saved' | 'applied' | 'archived';

export interface WatchlistSource {
  id: string;
  name: string;
  type: SourceType;
  url: string;
  enabled: boolean;
  pollIntervalMinutes: number;
  lastPolled?: string;
  jobsFoundCount: number;
}

export interface AIMatchEvaluation {
  isEligible: boolean;
  matchScore: number;
  requiredYears: number;
  clearanceRequired: boolean;
  missingHardRequirements: string[];
  reasoning: string;
  evaluatedAt: string;
}

export interface JobPosting {
  id: string;
  companyName: string;
  title: string;
  location: string;
  url: string;
  sourceType: SourceType;
  rawHtml?: string;
  plaintextContent: string;
  contentHash: string;
  status: JobStatus;
  discoveredAt: string;
  salaryRange?: string;
  department?: string;
  aiMatch?: AIMatchEvaluation;
}

export interface WebhookLog {
  id: string;
  timestamp: string;
  platform: 'discord' | 'slack';
  webhookUrl: string;
  payload: any;
  status: 'success' | 'failed';
  statusCode: number;
  responseMessage: string;
}

export interface PipelineStats {
  totalProcessed: number;
  newDiscovered: number;
  duplicatesSkipped: number;
  lastRunAt: string | null;
}
