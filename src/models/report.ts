export type ReportType = 'Scheduled' | 'OnDemand' | 'Immediate';
export type ReportStatus = 'Draft' | 'PendingReview' | 'Approved' | 'Distributed' | 'Error';

export interface Report {
  id: string;
  name: string;
  groupId: string;
  executionId: string | null;
  type: ReportType;
  format: 'A' | 'B' | 'C' | 'D' | 'E';
  status: ReportStatus;
  reviewedById: string | null;
  reviewedOn: string | null;
  createdOn: string | null;
}

export interface ReportNews {
  id: string;
  reportId: string;
  analysisId: string;
  displayOrder: number;
  included: boolean;
  editedTitle: string;
  editedSummary: string;
  editedReason: string;
  editedImplications: string;
}

export interface Distribution {
  id: string;
  reportId: string;
  channel: 'Email' | 'Teams';
  sentOn: string | null;
  status: 'Sent' | 'Error';
  errorMessage: string;
}
