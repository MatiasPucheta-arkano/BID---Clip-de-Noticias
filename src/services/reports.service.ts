import { reportsRepo } from '@/api';

export const reportsService = {
  // Análisis que están en un reporte pendiente de revisión; no deben mostrarse como publicados.
  async pendingReviewAnalysisIds(groupId: string): Promise<Set<string>> {
    const pending = await reportsRepo.list([groupId], 'PendingReview');
    const rows = await Promise.all(pending.map((r) => reportsRepo.newsOf(r.id)));
    return new Set(rows.flat().map((r) => r.analysisId));
  },
};
