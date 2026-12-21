import type { Cr1dc_applicationusers } from '@/generated/models/Cr1dc_applicationusersModel';
import type { ApplicationUser, NewEntity } from '@/models';
import { fromOpt, opt, type Rec } from '../client/dataverse';
import { ROLES } from '../client/options';

export const toUser = (r: Cr1dc_applicationusers): ApplicationUser => ({
  id: r.cr1dc_applicationuserid,
  displayName: r.cr1dc_displayname ?? '',
  email: r.cr1dc_email ?? '',
  entraObjectId: r.cr1dc_entraobjectid ?? '',
  role: fromOpt(ROLES, r.cr1dc_role) ?? 'User',
  isActive: r.cr1dc_isactive ?? false,
});

export const userRecord = (u: Partial<NewEntity<ApplicationUser>>): Rec => ({
  ...(u.displayName !== undefined && { cr1dc_displayname: u.displayName }),
  ...(u.email !== undefined && { cr1dc_email: u.email }),
  ...(u.entraObjectId !== undefined && { cr1dc_entraobjectid: u.entraObjectId }),
  ...(u.role !== undefined && { cr1dc_role: opt(ROLES, u.role) }),
  ...(u.isActive !== undefined && { cr1dc_isactive: u.isActive }),
});
