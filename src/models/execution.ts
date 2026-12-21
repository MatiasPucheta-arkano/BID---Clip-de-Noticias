import type { ReportType } from './report';

export type ExecutionStatus = 'Running' | 'ReadyToAnalyze' | 'PendingReview' | 'Distributed' | 'Completed' | 'Error';
export type Severity = 'Info' | 'Warning' | 'Error';

export interface Execution {
  id: string;
  countryId: string;
  groupId: string | null;
  type: ReportType;
  triggeredById: string | null;
  startedOn: string | null;
  finishedOn: string | null;
  status: ExecutionStatus;
  newsFound: number;
  newsAnalyzed: number;
  reportsGenerated: number;
  errorCount: number;
}

export interface ProcessLog {
  id: string;
  executionId: string;
  workflow: string;
  step: string;
  severity: Severity;
  message: string;
  technicalDetail: string;
  createdOn: string | null;
}
