import { executionsRepo } from '@/api';
import { ON_DEMAND_DAILY_LIMIT } from '@/constants';

export const executionsService = {
  // Valida todos los grupos antes de registrar ningún pedido: sin corrida en curso y dentro del límite diario por grupo.
  async requestOnDemand(countryId: string, groups: { id: string; name: string }[], userId: string): Promise<void> {
    const running = await Promise.all(groups.map((g) => executionsRepo.countRunningByGroup(g.id)));
    const busy = groups.filter((_, i) => running[i] > 0);
    if (busy.length > 0) {
      throw new Error(`Ya hay una ejecución en curso para: ${busy.map((g) => g.name).join(', ')}. Esperá a que termine.`);
    }
    const start = new Date();
    start.setHours(0, 0, 0, 0);
    const requested = await executionsRepo.onDemandGroupsSince(userId, start.toISOString());
    const exceeded = groups.filter((g) => requested.filter((id) => id === g.id).length >= ON_DEMAND_DAILY_LIMIT);
    if (exceeded.length > 0) {
      throw new Error(`Alcanzaste el límite de ${ON_DEMAND_DAILY_LIMIT} pedidos por día para: ${exceeded.map((g) => g.name).join(', ')}.`);
    }
    for (const g of groups) await executionsRepo.createOnDemand(countryId, g.id, userId);
  },
};
