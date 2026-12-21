import { DAYS, DEFAULT_MAX_EMAILS } from '@/constants';
import type { Cr1dc_groupmembers } from '@/generated/models/Cr1dc_groupmembersModel';
import type { Cr1dc_groups } from '@/generated/models/Cr1dc_groupsModel';
import type { Group, GroupMember, NewEntity } from '@/models';
import { OPTION_BASE, bind, fromOpt, opt, type Rec } from '../client/dataverse';
import { CHANNELS, FREQUENCIES, GROUP_FORMATS } from '../client/options';

export const toGroup = (r: Cr1dc_groups): Group => ({
  id: r.cr1dc_groupid,
  name: r.cr1dc_name ?? '',
  countryId: r._cr1dc_country_value ?? '',
  description: r.cr1dc_description ?? '',
  isActive: r.cr1dc_isactive ?? false,
  frequency: fromOpt(FREQUENCIES, r.cr1dc_frequency) ?? 'Daily',
  executionDays: ((r.cr1dc_executiondays ?? []) as number[])
    .map((v) => DAYS[v - OPTION_BASE])
    .filter(Boolean),
  executionTime: r.cr1dc_executiontime ?? '',
  distributionChannel: fromOpt(CHANNELS, r.cr1dc_distributionchannel) ?? 'Email',
  requiresHumanReview: r.cr1dc_requireshumanreview ?? false,
  reviewerId: r._cr1dc_reviewer_value ?? null,
  reportFormat: fromOpt(GROUP_FORMATS, r.cr1dc_reportformat) ?? 'A',
  maxNews: r.cr1dc_maxnews ?? 10,
  maxEmailsPerDay: (r as Cr1dc_groups & { cr1dc_maxemailsperday?: number }).cr1dc_maxemailsperday ?? DEFAULT_MAX_EMAILS,
  showSummary: r.cr1dc_showsummary ?? false,
  showRelevance: r.cr1dc_showrelevance ?? false,
  showDateAndSource: r.cr1dc_showdateandsource ?? false,
  showLink: r.cr1dc_showlink ?? false,
  showImplications: r.cr1dc_showimplications ?? false,
});

export const groupRecord = (g: Partial<NewEntity<Group>>): Rec => ({
  ...(g.name !== undefined && { cr1dc_name: g.name }),
  ...(g.countryId !== undefined && { 'cr1dc_Country@odata.bind': bind('cr1dc_countries', g.countryId) }),
  ...(g.description !== undefined && { cr1dc_description: g.description }),
  ...(g.isActive !== undefined && { cr1dc_isactive: g.isActive }),
  ...(g.frequency !== undefined && { cr1dc_frequency: opt(FREQUENCIES, g.frequency) }),
  ...(g.executionDays !== undefined && { cr1dc_executiondays: g.executionDays.map((d) => OPTION_BASE + DAYS.indexOf(d)) }),
  ...(g.executionTime !== undefined && { cr1dc_executiontime: g.executionTime }),
  ...(g.distributionChannel !== undefined && { cr1dc_distributionchannel: opt(CHANNELS, g.distributionChannel) }),
  ...(g.requiresHumanReview !== undefined && { cr1dc_requireshumanreview: g.requiresHumanReview }),
  ...(g.reviewerId !== undefined && { 'cr1dc_Reviewer@odata.bind': bind('cr1dc_applicationusers', g.reviewerId) }),
  ...(g.reportFormat !== undefined && { cr1dc_reportformat: opt(GROUP_FORMATS, g.reportFormat) }),
  ...(g.maxNews !== undefined && { cr1dc_maxnews: g.maxNews }),
  ...(g.maxEmailsPerDay !== undefined && { cr1dc_maxemailsperday: g.maxEmailsPerDay }),
  ...(g.showSummary !== undefined && { cr1dc_showsummary: g.showSummary }),
  ...(g.showRelevance !== undefined && { cr1dc_showrelevance: g.showRelevance }),
  ...(g.showDateAndSource !== undefined && { cr1dc_showdateandsource: g.showDateAndSource }),
  ...(g.showLink !== undefined && { cr1dc_showlink: g.showLink }),
  ...(g.showImplications !== undefined && { cr1dc_showimplications: g.showImplications }),
});

export const toMember = (r: Cr1dc_groupmembers): GroupMember => ({
  id: r.cr1dc_groupmemberid,
  groupId: r._cr1dc_group_value ?? '',
  userId: r._cr1dc_user_value ?? '',
  isActive: r.cr1dc_isactive ?? false,
});
