export interface AnalysisCriteria {
  id: string;
  groupId: string;
  relevancePrompt: string;
  criticalityPrompt: string;
  immediateDeliveryPrompt: string;
  topics: string;
  version: number;
  isActive: boolean;
}

export type CriteriaInput = Omit<AnalysisCriteria, 'id' | 'groupId' | 'version' | 'isActive'>;
