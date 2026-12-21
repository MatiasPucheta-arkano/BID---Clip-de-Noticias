import { Cr1dc_applicationusersService } from '@/generated';
import type { ApplicationUser, NewEntity } from '@/models';
import { unwrap } from '../client/dataverse';
import { toUser, userRecord } from '../mappers/user.mapper';

export const usersRepo = {
  list: async (): Promise<ApplicationUser[]> =>
    unwrap(await Cr1dc_applicationusersService.getAll({ orderBy: ['cr1dc_displayname asc'] })).map(toUser),
  create: async (input: NewEntity<ApplicationUser>): Promise<ApplicationUser> =>
    toUser(unwrap(await Cr1dc_applicationusersService.create(userRecord(input) as never))),
  update: async (id: string, changes: Partial<NewEntity<ApplicationUser>>): Promise<void> => {
    unwrap(await Cr1dc_applicationusersService.update(id, userRecord(changes) as never));
  },
  remove: async (id: string): Promise<void> => {
    unwrap(await Cr1dc_applicationusersService.delete(id));
  },
};
