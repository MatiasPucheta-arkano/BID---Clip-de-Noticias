import type { Day } from '@/models';

export const DAYS: Day[] = ['Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb', 'Dom'];

// Límite de pedidos a demanda por usuario y día.
export const ON_DEMAND_DAILY_LIMIT = 3;

// Límite de correos por destinatario y día en un grupo nuevo.
export const DEFAULT_MAX_EMAILS = 5;
