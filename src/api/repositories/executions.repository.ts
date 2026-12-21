import { Cr1dc_executionsService, Cr1dc_processlogsService } from '@/generated';
import type { Execution, ProcessLog } from '@/models';
import { and, bind, opt, quote, unwrap } from '../client/dataverse';
import { EXEC_STATUS_VALUE, REPORT_TYPES } from '../client/options';
import { toExecution, toLog } from '../mappers/execution.mapper';

const IN_PROGRESS = ['Running', 'ReadyToAnalyze'] as const;

export const executionsRepo = {
  listByCountry: async (countryId: string): Promise<Execution[]> =>
    unwrap(
      await Cr1dc_executionsService.getAll({
        filter: `_cr1dc_country_value eq ${quote(countryId)}`,
        orderBy: ['cr1dc_startedon desc'],
        top: 500,
      }),
    ).map(toExecution),
  logs: async (executionId: string): Promise<ProcessLog[]> =>
    unwrap(
      await Cr1dc_processlogsService.getAll({
        filter: `_cr1dc_execution_value eq ${quote(executionId)}`,
        orderBy: ['createdon asc'],
      }),
    ).map(toLog),
  countRunningByGroup: async (groupId: string): Promise<number> =>
    unwrap(
      await Cr1dc_executionsService.getAll({
        filter: and(
          `_cr1dc_group_value eq ${quote(groupId)}`,
          `(${IN_PROGRESS.map((s) => `cr1dc_status eq ${EXEC_STATUS_VALUE[s]}`).join(' or ')})`,
        ),
        top: 1,
      }),
    ).length,
  // Grupo de cada pedido a demanda del usuario desde la fecha indicada.
  onDemandGroupsSince: async (userId: string, sinceIso: string): Promise<string[]> =>
    unwrap(
      await Cr1dc_executionsService.getAll({
        filter: and(
          `_cr1dc_triggeredby_value eq ${quote(userId)}`,
          `cr1dc_executiontype eq ${opt(REPORT_TYPES, 'OnDemand')}`,
          `cr1dc_startedon ge ${sinceIso}`,
        ),
      }),
    ).map((r) => r._cr1dc_group_value ?? ''),
  // Registra el pedido; el flujo WF01 lo toma y lo procesa.
  createOnDemand: async (countryId: string, groupId: string, userId: string): Promise<void> => {
    unwrap(
      await Cr1dc_executionsService.create({
        cr1dc_name: `A demanda ${new Date().toLocaleString('es-AR')}`,
        'cr1dc_Country@odata.bind': bind('cr1dc_countries', countryId),
        'cr1dc_Group@odata.bind': bind('cr1dc_groups', groupId),
        'cr1dc_TriggeredBy@odata.bind': bind('cr1dc_applicationusers', userId),
        cr1dc_executiontype: opt(REPORT_TYPES, 'OnDemand'),
        cr1dc_status: EXEC_STATUS_VALUE.Running,
        cr1dc_startedon: new Date().toISOString(),
        cr1dc_newsfound: 0,
        cr1dc_newsanalyzed: 0,
        cr1dc_reportsgenerated: 0,
        cr1dc_errorcount: 0,
      } as never),
    );
  },
};
