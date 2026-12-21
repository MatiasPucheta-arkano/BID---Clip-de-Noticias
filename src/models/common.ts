export type NewEntity<T extends { id: string }> = Omit<T, 'id'>;
export type Role = 'Admin' | 'Reviewer' | 'User';
export type Day = 'Lun' | 'Mar' | 'Mié' | 'Jue' | 'Vie' | 'Sáb' | 'Dom';
