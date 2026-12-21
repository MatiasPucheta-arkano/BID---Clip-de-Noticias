import type { Cr1dc_distributions } from '@/generated/models/Cr1dc_distributionsModel';
import type { Cr1dc_reportnewses } from '@/generated/models/Cr1dc_reportnewsesModel';
import type { Cr1dc_reports } from '@/generated/models/Cr1dc_reportsModel';
import type { Distribution, Report, ReportNews } from '@/models';
import { fromOpt } from '../client/dataverse';
import { DISTRIBUTION_CHANNELS, DISTRIBUTION_STATUS, REPORT_FORMATS, REPORT_STATUS, REPORT_TYPES } from '../client/options';

export const toReport = (r: Cr1dc_reports): Report => ({
  id: r.cr1dc_reportid,
  name: r.cr1dc_name ?? '',
  groupId: r._cr1dc_group_value ?? '',
  executionId: r._cr1dc_execution_value ?? null,
  type: fromOpt(REPORT_TYPES, r.cr1dc_reporttype) ?? 'Scheduled',
  format: fromOpt(REPORT_FORMATS, r.cr1dc_reportformat) ?? 'A',
  status: fromOpt(REPORT_STATUS, r.cr1dc_status) ?? 'Draft',
  reviewedById: r._cr1dc_reviewedby_value ?? null,
  reviewedOn: r.cr1dc_reviewedon ?? null,
  createdOn: r.createdon ?? null,
});

export const toReportNews = (r: Cr1dc_reportnewses): ReportNews => ({
  id: r.cr1dc_reportnewsid,
  reportId: r._cr1dc_report_value ?? '',
  analysisId: r._cr1dc_newsanalysis_value ?? '',
  displayOrder: r.cr1dc_displayorder ?? 0,
  included: r.cr1dc_included ?? true,
  editedTitle: r.cr1dc_editedtitle ?? '',
  editedSummary: r.cr1dc_editedsummary ?? '',
  editedReason: r.cr1dc_editedrelevancereason ?? '',
  editedImplications: r.cr1dc_editedimplications ?? '',
});

export const toDistribution = (r: Cr1dc_distributions): Distribution => ({
  id: r.cr1dc_distributionid,
  reportId: r._cr1dc_report_value ?? '',
  channel: fromOpt(DISTRIBUTION_CHANNELS, r.cr1dc_channel) ?? 'Email',
  sentOn: r.cr1dc_senton ?? null,
  status: fromOpt(DISTRIBUTION_STATUS, r.cr1dc_status) ?? 'Sent',
  errorMessage: r.cr1dc_errormessage ?? '',
});
