import { Cr1dc_newsanalysisesService } from '@/generated';
import type { Feedback, NewsAnalysis } from '@/models';
import { and, anyOf, chunk, opt, unwrap } from '../client/dataverse';
import { FEEDBACK } from '../client/options';
import { toAnalysis } from '../mappers/news.mapper';

export const analysisRepo = {
  list: async (groupIds: string[], sinceIso?: string): Promise<NewsAnalysis[]> => {
    if (!groupIds.length) return [];
    return unwrap(
      await Cr1dc_newsanalysisesService.getAll({
        filter: and(anyOf('_cr1dc_group_value', groupIds), sinceIso && `cr1dc_analyzedon ge ${sinceIso}`),
        orderBy: ['cr1dc_relevancescore desc'],
        top: 1000,
      }),
    ).map(toAnalysis);
  },
  getMany: async (ids: string[]): Promise<NewsAnalysis[]> => {
    const out: NewsAnalysis[] = [];
    for (const part of chunk(ids)) {
      const filter = anyOf('cr1dc_newsanalysisid', part);
      out.push(...unwrap(await Cr1dc_newsanalysisesService.getAll({ filter })).map(toAnalysis));
    }
    return out;
  },
  setFeedback: async (id: string, feedback: Feedback): Promise<void> => {
    unwrap(await Cr1dc_newsanalysisesService.update(id, { cr1dc_userfeedback: opt(FEEDBACK, feedback) } as never));
  },
};
