import { Cr1dc_countriesService } from '@/generated';
import type { Country, NewEntity } from '@/models';
import { unwrap } from '../client/dataverse';
import { countryRecord, toCountry } from '../mappers/country.mapper';

export const countriesRepo = {
  list: async (): Promise<Country[]> =>
    unwrap(await Cr1dc_countriesService.getAll({ orderBy: ['cr1dc_name asc'] })).map(toCountry),
  create: async (input: NewEntity<Country>): Promise<Country> =>
    toCountry(unwrap(await Cr1dc_countriesService.create(countryRecord(input) as never))),
  update: async (id: string, changes: Partial<NewEntity<Country>>): Promise<void> => {
    unwrap(await Cr1dc_countriesService.update(id, countryRecord(changes) as never));
  },
  remove: async (id: string): Promise<void> => {
    unwrap(await Cr1dc_countriesService.delete(id));
  },
};
