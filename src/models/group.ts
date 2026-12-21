import type { Day } from './common';

export type Frequency = 'Daily' | 'Weekly' | 'Custom';
export type Channel = 'Email' | 'Teams' | 'EmailAndTeams';
export type ReportFormat = 'A' | 'B' | 'C' | 'D';

export interface Group {
  id: string;
  name: string;
  countryId: string;
  description: string;
  isActive: boolean;
  frequency: Frequency;
  executionDays: Day[];
  executionTime: string;
  distributionChannel: Channel;
  requiresHumanReview: boolean;
  reviewerId: string | null;
  reportFormat: ReportFormat;
  maxNews: number;
  maxEmailsPerDay: number;
  showSummary: boolean;
  showRelevance: boolean;
  showDateAndSource: boolean;
  showLink: boolean;
  showImplications: boolean;
}

export interface GroupMember {
  id: string;
  groupId: string;
  userId: string;
  isActive: boolean;
}
