import { Cr1dc_groupmembersService } from '@/generated';
import type { GroupMember } from '@/models';
import { bind, quote, unwrap } from '../client/dataverse';
import { toMember } from '../mappers/group.mapper';

export const membersRepo = {
  listByUser: async (userId: string): Promise<GroupMember[]> =>
    unwrap(
      await Cr1dc_groupmembersService.getAll({ filter: `_cr1dc_user_value eq ${quote(userId)} and cr1dc_isactive eq true` }),
    ).map(toMember),
  list: async (groupId: string): Promise<GroupMember[]> =>
    unwrap(await Cr1dc_groupmembersService.getAll({ filter: `_cr1dc_group_value eq ${quote(groupId)}` })).map(toMember),
  // Si la relación ya existe (aunque esté inactiva) la reactiva en vez de duplicarla.
  add: async (groupId: string, userId: string): Promise<void> => {
    const existing = unwrap(
      await Cr1dc_groupmembersService.getAll({
        filter: `_cr1dc_group_value eq ${quote(groupId)} and _cr1dc_user_value eq ${quote(userId)}`,
      }),
    )[0];
    if (existing) {
      unwrap(await Cr1dc_groupmembersService.update(existing.cr1dc_groupmemberid, { cr1dc_isactive: true } as never));
      return;
    }
    unwrap(
      await Cr1dc_groupmembersService.create({
        'cr1dc_Group@odata.bind': bind('cr1dc_groups', groupId),
        'cr1dc_User@odata.bind': bind('cr1dc_applicationusers', userId),
        cr1dc_isactive: true,
      } as never),
    );
  },
  remove: async (id: string): Promise<void> => {
    unwrap(await Cr1dc_groupmembersService.delete(id));
  },
};
