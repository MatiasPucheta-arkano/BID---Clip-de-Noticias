import { Cr1dc_analysiscriteriasService } from '@/generated';
import type { AnalysisCriteria, CriteriaInput } from '@/models';
import { bind, quote, unwrap } from '../client/dataverse';
import { toCriteria } from '../mappers/criteria.mapper';

export const criteriaRepo = {
  getActive: async (groupId: string): Promise<AnalysisCriteria | null> => {
    const rows = unwrap(
      await Cr1dc_analysiscriteriasService.getAll({
        filter: `_cr1dc_group_value eq ${quote(groupId)} and cr1dc_isactive eq true`,
        orderBy: ['cr1dc_version desc'],
        top: 1,
      }),
    );
    return rows[0] ? toCriteria(rows[0]) : null;
  },
  listByGroup: async (groupId: string): Promise<AnalysisCriteria[]> =>
    unwrap(
      await Cr1dc_analysiscriteriasService.getAll({ filter: `_cr1dc_group_value eq ${quote(groupId)}` }),
    ).map(toCriteria),
  deactivate: async (id: string): Promise<void> => {
    unwrap(await Cr1dc_analysiscriteriasService.update(id, { cr1dc_isactive: false } as never));
  },
  create: async (groupId: string, version: number, input: CriteriaInput): Promise<AnalysisCriteria> =>
    toCriteria(
      unwrap(
        await Cr1dc_analysiscriteriasService.create({
          'cr1dc_Group@odata.bind': bind('cr1dc_groups', groupId),
          cr1dc_name: `Criterios v${version}`,
          cr1dc_relevanceprompt: input.relevancePrompt,
          cr1dc_criticalityprompt: input.criticalityPrompt,
          cr1dc_immediatedeliveryprompt: input.immediateDeliveryPrompt,
          cr1dc_topics: input.topics,
          cr1dc_version: version,
          cr1dc_isactive: true,
        } as never),
      ),
    ),
};
