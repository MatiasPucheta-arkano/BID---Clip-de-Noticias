export type SourceType = 'RSS' | 'WebSite';

export interface Source {
  id: string;
  name: string;
  countryId: string;
  url: string;
  sourceType: SourceType;
  requiresAuthentication: boolean;
  credentialReference: string;
  isActive: boolean;
  trigger: number | null;
  lastExecutionOn: string | null;
  lastExecutionStatus: 'OK' | 'Error' | null;
}
