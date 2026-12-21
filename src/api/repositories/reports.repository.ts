import { Cr1dc_distributionsService, Cr1dc_reportnewsesService, Cr1dc_reportsService } from '@/generated';
import type { Distribution, Report, ReportNews, ReportStatus } from '@/models';
import { and, anyOf, bind, chunk, opt, quote, unwrap, type Rec } from '../client/dataverse';
import { REPORT_STATUS } from '../client/options';
import { toDistribution, toReport, toReportNews } from '../mappers/report.mapper';

export const reportsRepo = {
  list: async (groupIds: string[], status?: ReportStatus): Promise<Report[]> => {
    if (!groupIds.length) return [];
    return unwrap(
      await Cr1dc_reportsService.getAll({
        filter: and(anyOf('_cr1dc_group_value', groupIds), status && `cr1dc_status eq ${opt(REPORT_STATUS, status)}`),
        orderBy: ['createdon desc'],
        top: 500,
      }),
    ).map(toReport);
  },
  newsOf: async (reportId: string): Promise<ReportNews[]> =>
    unwrap(
      await Cr1dc_reportnewsesService.getAll({
        filter: `_cr1dc_report_value eq ${quote(reportId)}`,
        orderBy: ['cr1dc_displayorder asc'],
      }),
    ).map(toReportNews),
  // Las ediciones se guardan en ReportNews y no tocan la noticia original.
  updateNews: async (id: string, changes: Partial<Omit<ReportNews, 'id' | 'reportId' | 'analysisId'>>): Promise<void> => {
    const rec: Rec = {
      ...(changes.displayOrder !== undefined && { cr1dc_displayorder: changes.displayOrder }),
      ...(changes.included !== undefined && { cr1dc_included: changes.included }),
      ...(changes.editedTitle !== undefined && { cr1dc_editedtitle: changes.editedTitle }),
      ...(changes.editedSummary !== undefined && { cr1dc_editedsummary: changes.editedSummary }),
      ...(changes.editedReason !== undefined && { cr1dc_editedrelevancereason: changes.editedReason }),
      ...(changes.editedImplications !== undefined && { cr1dc_editedimplications: changes.editedImplications }),
    };
    unwrap(await Cr1dc_reportnewsesService.update(id, rec as never));
  },
  approve: async (id: string, reviewerId: string | null): Promise<void> => {
    unwrap(
      await Cr1dc_reportsService.update(id, {
        cr1dc_status: opt(REPORT_STATUS, 'Approved'),
        cr1dc_reviewedon: new Date().toISOString(),
        ...(reviewerId && { 'cr1dc_ReviewedBy@odata.bind': bind('cr1dc_applicationusers', reviewerId) }),
      } as never),
    );
  },
  distributionsOf: async (reportIds: string[]): Promise<Distribution[]> => {
    const out: Distribution[] = [];
    for (const ids of chunk(reportIds)) {
      const filter = anyOf('_cr1dc_report_value', ids);
      out.push(...unwrap(await Cr1dc_distributionsService.getAll({ filter })).map(toDistribution));
    }
    return out;
  },
};
