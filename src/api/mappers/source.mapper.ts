import type { Cr1dc_sources } from '@/generated/models/Cr1dc_sourcesModel';
import type { NewEntity, Source } from '@/models';
import { bind, fromOpt, opt, type Rec } from '../client/dataverse';
import { SOURCE_EXEC_STATUS, SOURCE_TYPES } from '../client/options';

export const toSource = (r: Cr1dc_sources): Source => ({
  id: r.cr1dc_sourceid,
  name: r.cr1dc_name ?? '',
  countryId: r._cr1dc_country_value ?? '',
  url: r.cr1dc_url ?? '',
  sourceType: fromOpt(SOURCE_TYPES, r.cr1dc_sourcetype) ?? 'RSS',
  requiresAuthentication: r.cr1dc_requiresauthentication ?? false,
  credentialReference: r.cr1dc_credentialreference ?? '',
  isActive: r.cr1dc_isactive ?? false,
  trigger: (r as Cr1dc_sources & { cr1dc_triggerlevel?: number | null }).cr1dc_triggerlevel ?? null,
  lastExecutionOn: r.cr1dc_lastexecutionon ?? null,
  lastExecutionStatus: fromOpt(SOURCE_EXEC_STATUS, r.cr1dc_lastexecutionstatus) ?? null,
});

export const sourceRecord = (s: Partial<NewEntity<Source>>): Rec => ({
  ...(s.name !== undefined && { cr1dc_name: s.name }),
  ...(s.countryId !== undefined && { 'cr1dc_Country@odata.bind': bind('cr1dc_countries', s.countryId) }),
  ...(s.url !== undefined && { cr1dc_url: s.url }),
  ...(s.sourceType !== undefined && { cr1dc_sourcetype: opt(SOURCE_TYPES, s.sourceType) }),
  ...(s.requiresAuthentication !== undefined && { cr1dc_requiresauthentication: s.requiresAuthentication }),
  ...(s.credentialReference !== undefined && { cr1dc_credentialreference: s.credentialReference }),
  ...(s.isActive !== undefined && { cr1dc_isactive: s.isActive }),
  ...(s.trigger !== undefined && { cr1dc_triggerlevel: s.trigger }),
});
