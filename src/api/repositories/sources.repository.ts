import { Cr1dc_sourcesService } from '@/generated';
import type { NewEntity, Source } from '@/models';
import { quote, unwrap } from '../client/dataverse';
import { sourceRecord, toSource } from '../mappers/source.mapper';

export const sourcesRepo = {
  list: async (countryId?: string): Promise<Source[]> =>
    unwrap(
      await Cr1dc_sourcesService.getAll({
        orderBy: ['cr1dc_name asc'],
        ...(countryId && { filter: `_cr1dc_country_value eq ${quote(countryId)}` }),
      }),
    ).map(toSource),
  create: async (input: NewEntity<Source>): Promise<Source> =>
    toSource(unwrap(await Cr1dc_sourcesService.create(sourceRecord(input) as never))),
  update: async (id: string, changes: Partial<NewEntity<Source>>): Promise<void> => {
    unwrap(await Cr1dc_sourcesService.update(id, sourceRecord(changes) as never));
  },
  remove: async (id: string): Promise<void> => {
    unwrap(await Cr1dc_sourcesService.delete(id));
  },
};
