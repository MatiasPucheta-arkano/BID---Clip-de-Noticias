import type { Cr1dc_executions } from '@/generated/models/Cr1dc_executionsModel';
import type { Cr1dc_processlogs } from '@/generated/models/Cr1dc_processlogsModel';
import type { Execution, ExecutionStatus, ProcessLog } from '@/models';
import { fromOpt } from '../client/dataverse';
import { EXEC_STATUS_VALUE, REPORT_TYPES, SEVERITIES, WORKFLOWS } from '../client/options';

export const toExecution = (r: Cr1dc_executions): Execution => ({
  id: r.cr1dc_executionid,
  countryId: r._cr1dc_country_value ?? '',
  groupId: r._cr1dc_group_value ?? null,
  type: fromOpt(REPORT_TYPES, r.cr1dc_executiontype) ?? 'Scheduled',
  triggeredById: r._cr1dc_triggeredby_value ?? null,
  startedOn: r.cr1dc_startedon ?? null,
  finishedOn: r.cr1dc_finishedon ?? null,
  status: (Object.keys(EXEC_STATUS_VALUE) as ExecutionStatus[]).find((k) => EXEC_STATUS_VALUE[k] === r.cr1dc_status) ?? 'Running',
  newsFound: r.cr1dc_newsfound ?? 0,
  newsAnalyzed: r.cr1dc_newsanalyzed ?? 0,
  reportsGenerated: r.cr1dc_reportsgenerated ?? 0,
  errorCount: r.cr1dc_errorcount ?? 0,
});

export const toLog = (r: Cr1dc_processlogs): ProcessLog => ({
  id: r.cr1dc_processlogid,
  executionId: r._cr1dc_execution_value ?? '',
  workflow: fromOpt(WORKFLOWS, r.cr1dc_workflow) ?? '',
  step: r.cr1dc_step ?? '',
  severity: fromOpt(SEVERITIES, r.cr1dc_severity) ?? 'Info',
  message: r.cr1dc_message ?? '',
  technicalDetail: r.cr1dc_technicaldetail ?? '',
  createdOn: r.createdon ?? null,
});
