export type RelevanceLevel = 'Critical' | 'High' | 'Medium' | 'Low';
export type Feedback = 'Useful' | 'NotUseful';

export interface News {
  id: string;
  title: string;
  countryId: string;
  summary: string;
  topic: string;
  publishedOn: string | null;
  sourceCount: number;
  rawFileUrl: string;
}

export interface NewsSourceItem {
  id: string;
  newsId: string;
  sourceId: string;
  originalTitle: string;
  originalUrl: string;
  publishedOn: string | null;
  extractedOn: string | null;
}

export interface NewsAnalysis {
  id: string;
  newsId: string;
  groupId: string;
  executionId: string | null;
  score: number;
  level: RelevanceLevel;
  reason: string;
  implications: string;
  isImmediate: boolean;
  criteriaVersion: number;
  analyzedOn: string | null;
  feedback: Feedback | null;
}
