import { criteriaRepo } from '@/api';
import type { AnalysisCriteria, CriteriaInput } from '@/models';

export const criteriaService = {
  // Cada guardado crea una versión nueva; las anteriores se conservan inactivas.
  async saveNewVersion(groupId: string, input: CriteriaInput): Promise<AnalysisCriteria> {
    const all = await criteriaRepo.listByGroup(groupId);
    for (const c of all.filter((x) => x.isActive)) await criteriaRepo.deactivate(c.id);
    const version = Math.max(0, ...all.map((c) => c.version)) + 1;
    return criteriaRepo.create(groupId, version, input);
  },

  // Prueba sin ejecutar el flujo. Todavía no hay endpoint del agente: devuelve el pedido que se le enviaría.
  buildInstructionTest(url: string, input: CriteriaInput) {
    return {
      url: url.trim(),
      instructions: [
        ['Relevancia', input.relevancePrompt],
        ['Criticidad', input.criticalityPrompt],
        ['Envío inmediato', input.immediateDeliveryPrompt],
        ['Temas', input.topics],
      ].filter(([, v]) => v.trim() !== '') as [string, string][],
    };
  },
};
