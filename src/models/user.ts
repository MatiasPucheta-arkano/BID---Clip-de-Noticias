import type { Role } from './common';

export interface ApplicationUser {
  id: string;
  displayName: string;
  email: string;
  entraObjectId: string;
  role: Role;
  isActive: boolean;
}
