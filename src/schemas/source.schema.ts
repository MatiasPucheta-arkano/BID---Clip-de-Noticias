import type { NewEntity, Source } from '@/models';

export type SourceForm = Omit<NewEntity<Source>, 'countryId'>;

export const emptySource: SourceForm = {
  name: '',
  url: '',
  sourceType: 'RSS',
  requiresAuthentication: false,
  credentialReference: '',
  isActive: true,
  trigger: null,
  lastExecutionOn: null,
  lastExecutionStatus: null,
};

export const isUrlValid = (url: string) => /^https?:\/\/.+/i.test(url.trim());

export const isSourceValid = (s: SourceForm) =>
  s.name.trim() !== '' && isUrlValid(s.url) && (!s.requiresAuthentication || s.credentialReference.trim() !== '');
