import { groupsRepo, membersRepo, usersRepo } from '@/api';
import type { ApplicationUser } from '@/models';

export const usersService = {
  // Admins (globales) más quienes integran algún grupo del país.
  async listByCountry(countryId: string): Promise<ApplicationUser[]> {
    const [all, groups] = await Promise.all([usersRepo.list(), groupsRepo.list(countryId)]);
    const members = await Promise.all(groups.map((g) => membersRepo.list(g.id)));
    const ids = new Set(members.flat().map((m) => m.userId));
    return all.filter((u) => u.role === 'Admin' || ids.has(u.id));
  },
};
