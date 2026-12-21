import type { ApplicationUser, NewEntity } from '@/models';

export const emptyUser: NewEntity<ApplicationUser> = { displayName: '', email: '', entraObjectId: '', role: 'User', isActive: true };

export const isUserValid = (u: NewEntity<ApplicationUser>) =>
  u.displayName.trim() !== '' && /^\S+@\S+\.\S+$/.test(u.email.trim());
