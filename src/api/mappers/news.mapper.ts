import type { Cr1dc_newsanalysises } from '@/generated/models/Cr1dc_newsanalysisesModel';
import type { Cr1dc_newses } from '@/generated/models/Cr1dc_newsesModel';
import type { Cr1dc_newssources } from '@/generated/models/Cr1dc_newssourcesModel';
import type { News, NewsAnalysis, NewsSourceItem } from '@/models';
import { fromOpt } from '../client/dataverse';
import { FEEDBACK, LEVELS } from '../client/options';

export const toNews = (r: Cr1dc_newses): News => ({
  id: r.cr1dc_newsid,
  title: r.cr1dc_title ?? '',
  countryId: r._cr1dc_country_value ?? '',
  summary: r.cr1dc_summary ?? '',
  topic: r.cr1dc_topic ?? '',
  publishedOn: r.cr1dc_publishedon ?? null,
  sourceCount: r.cr1dc_sourcecount ?? 0,
  rawFileUrl: r.cr1dc_rawfileurl ?? '',
});

export const toNewsSource = (r: Cr1dc_newssources): NewsSourceItem => ({
  id: r.cr1dc_newssourceid,
  newsId: r._cr1dc_news_value ?? '',
  sourceId: r._cr1dc_source_value ?? '',
  originalTitle: r.cr1dc_originaltitle ?? '',
  originalUrl: r.cr1dc_originalurl ?? '',
  publishedOn: r.cr1dc_publishedon ?? null,
  extractedOn: r.cr1dc_extractedon ?? null,
});

export const toAnalysis = (r: Cr1dc_newsanalysises): NewsAnalysis => ({
  id: r.cr1dc_newsanalysisid,
  newsId: r._cr1dc_news_value ?? '',
  groupId: r._cr1dc_group_value ?? '',
  executionId: r._cr1dc_execution_value ?? null,
  score: r.cr1dc_relevancescore ?? 0,
  level: fromOpt(LEVELS, r.cr1dc_relevancelevel) ?? 'Low',
  reason: r.cr1dc_relevancereason ?? '',
  implications: r.cr1dc_implications ?? '',
  isImmediate: r.cr1dc_isimmediate ?? false,
  criteriaVersion: r.cr1dc_criteriaversion ?? 0,
  analyzedOn: r.cr1dc_analyzedon ?? null,
  feedback: fromOpt(FEEDBACK, r.cr1dc_userfeedback) ?? null,
});
