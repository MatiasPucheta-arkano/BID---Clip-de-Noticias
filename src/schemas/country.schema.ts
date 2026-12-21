import type { Country, NewEntity } from '@/models';

export const emptyCountry: NewEntity<Country> = { name: '', representation: '', timeZone: '', isActive: true };

export const isCountryValid = (c: NewEntity<Country>) => c.name.trim() !== '';
