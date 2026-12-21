import { DEFAULT_MAX_EMAILS } from '@/constants';
import type { CriteriaInput, Group, NewEntity } from '@/models';

export const newGroup = (countryId: string): NewEntity<Group> => ({
  name: '', countryId, description: '', isActive: true, frequency: 'Daily', executionDays: ['Lun', 'Mar', 'Mié', 'Jue', 'Vie'],
  executionTime: '07:00', distributionChannel: 'Email', requiresHumanReview: false, reviewerId: null, reportFormat: 'A', maxNews: 10,
  maxEmailsPerDay: DEFAULT_MAX_EMAILS,
  showSummary: true, showRelevance: true, showDateAndSource: true, showLink: true, showImplications: false,
});

export const isTimeValid = (t: string) => /^([01]\d|2[0-3]):[0-5]\d$/.test(t);

export const isGroupValid = (g: NewEntity<Group>) =>
  g.name.trim() !== '' && isTimeValid(g.executionTime) && (!g.requiresHumanReview || !!g.reviewerId) && g.maxNews > 0 && g.maxEmailsPerDay > 0;

export const emptyCriteria: CriteriaInput = {
  relevancePrompt: '', criticalityPrompt: '', immediateDeliveryPrompt: '',   topics: '',
};

  export const isCriteriaValid = (c: CriteriaInput) => c.relevancePrompt.trim() !== '';
