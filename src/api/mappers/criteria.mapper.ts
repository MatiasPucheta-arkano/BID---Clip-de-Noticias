import type { Cr1dc_analysiscriterias } from '@/generated/models/Cr1dc_analysiscriteriasModel';
import type { AnalysisCriteria } from '@/models';

export const toCriteria = (r: Cr1dc_analysiscriterias): AnalysisCriteria => ({
  id: r.cr1dc_analysiscriteriaid,
  groupId: r._cr1dc_group_value ?? '',
  relevancePrompt: r.cr1dc_relevanceprompt ?? '',
  criticalityPrompt: r.cr1dc_criticalityprompt ?? '',
  immediateDeliveryPrompt: r.cr1dc_immediatedeliveryprompt ?? '',
  topics: r.cr1dc_topics ?? '',
  version: r.cr1dc_version ?? 1,
  isActive: r.cr1dc_isactive ?? false,
});
