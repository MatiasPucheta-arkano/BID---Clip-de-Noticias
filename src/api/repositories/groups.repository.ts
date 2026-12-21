import { Cr1dc_groupsService } from '@/generated';
import type { Group, NewEntity } from '@/models';
import { quote, unwrap } from '../client/dataverse';
import { groupRecord, toGroup } from '../mappers/group.mapper';

export const groupsRepo = {
  list: async (countryId?: string): Promise<Group[]> =>
    unwrap(
      await Cr1dc_groupsService.getAll({
        orderBy: ['cr1dc_name asc'],
        ...(countryId && { filter: `_cr1dc_country_value eq ${quote(countryId)}` }),
      }),
    ).map(toGroup),
  create: async (input: NewEntity<Group>): Promise<Group> =>
    toGroup(unwrap(await Cr1dc_groupsService.create(groupRecord(input) as never))),
  update: async (id: string, changes: Partial<NewEntity<Group>>): Promise<void> => {
    unwrap(await Cr1dc_groupsService.update(id, groupRecord(changes) as never));
  },
  remove: async (id: string): Promise<void> => {
    unwrap(await Cr1dc_groupsService.delete(id));
  },
};
