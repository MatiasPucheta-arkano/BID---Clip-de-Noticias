// Helpers comunes para hablar con Dataverse. Es la única capa que conoce el formato de sus respuestas.

// Los valores de las opciones de Dataverse son 100000000 + posición en la lista.
export const OPTION_BASE = 100000000;

export const opt = <T extends string>(list: readonly T[], v: T) => OPTION_BASE + list.indexOf(v);

export const fromOpt = <T extends string>(list: readonly T[], v: number | undefined | null): T | undefined =>
  v == null ? undefined : list[v - OPTION_BASE];

export function unwrap<T>(result: { success: boolean; data: T; error?: { message?: string } }): T {
  if (!result.success) throw new Error(result.error?.message ?? 'Error al acceder a Dataverse');
  return result.data;
}

export const bind = (set: string, id: string | null | undefined) => (id ? `/${set}(${id})` : null);
export const quote = (id: string) => id.replace(/'/g, "''");

export const anyOf = (field: string, ids: string[]) =>
  ids.length ? `(${ids.map((id) => `${field} eq ${quote(id)}`).join(' or ')})` : '';

export const and = (...parts: (string | undefined | false)[]) => parts.filter(Boolean).join(' and ');

// Divide en lotes para no exceder el largo máximo de un filtro OData.
export const chunk = <T>(items: T[], size = 25): T[][] => {
  const out: T[][] = [];
  for (let i = 0; i < items.length; i += size) out.push(items.slice(i, i + size));
  return out;
};

export type Rec = Record<string, unknown>;
