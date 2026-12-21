// Listas de opciones de Dataverse (el orden define el valor numérico).
export const CHANNELS = ['Email', 'Teams', 'EmailAndTeams'] as const;
export const DISTRIBUTION_CHANNELS = ['Email', 'Teams'] as const;
export const FREQUENCIES = ['Daily', 'Weekly', 'Custom'] as const;
export const GROUP_FORMATS = ['A', 'B', 'C', 'D'] as const;
export const REPORT_FORMATS = ['A', 'B', 'C', 'D', 'E'] as const;
export const SOURCE_TYPES = ['RSS', 'WebSite'] as const;
export const SOURCE_EXEC_STATUS = ['OK', 'Error'] as const;
export const ROLES = ['Admin', 'Reviewer', 'User'] as const;
export const LEVELS = ['Critical', 'High', 'Medium', 'Low'] as const;
export const FEEDBACK = ['Useful', 'NotUseful'] as const;
export const REPORT_TYPES = ['Scheduled', 'OnDemand', 'Immediate'] as const;
export const REPORT_STATUS = ['Draft', 'PendingReview', 'Approved', 'Distributed', 'Error'] as const;
export const DISTRIBUTION_STATUS = ['Sent', 'Error'] as const;
// A diferencia del resto, los valores de estado de ejecución no son consecutivos.
export const EXEC_STATUS_VALUE = {
  Running: 100000000,
  PendingReview: 100000001,
  Distributed: 100000002,
  Error: 100000003,
  ReadyToAnalyze: 100720001,
  Completed: 100720002,
} as const;
export const WORKFLOWS = ['WF01', 'WF02', 'WF03', 'WF04', 'WF05', 'WF06', 'Extractor'] as const;
export const SEVERITIES = ['Info', 'Warning', 'Error'] as const;
