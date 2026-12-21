import type { Cr1dc_countries } from '@/generated/models/Cr1dc_countriesModel';
import type { Country, NewEntity } from '@/models';
import type { Rec } from '../client/dataverse';

export const toCountry = (r: Cr1dc_countries): Country => ({
  id: r.cr1dc_countryid,
  name: r.cr1dc_name ?? '',
  representation: r.cr1dc_representation ?? '',
  timeZone: r.cr1dc_timezone ?? '',
  isActive: r.cr1dc_isactive ?? false,
});

export const countryRecord = (c: Partial<NewEntity<Country>>): Rec => ({
  ...(c.name !== undefined && { cr1dc_name: c.name }),
  ...(c.representation !== undefined && { cr1dc_representation: c.representation }),
  ...(c.timeZone !== undefined && { cr1dc_timezone: c.timeZone }),
  ...(c.isActive !== undefined && { cr1dc_isactive: c.isActive }),
});
