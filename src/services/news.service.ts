import type { News, NewsAnalysis, NewsSourceItem, Source } from '@/models';

const host = (url: string): string => {
  try {
    return new URL(url).hostname.replace(/^www\./, '');
  } catch {
    return '';
  }
};

const STOPWORDS = new Set(['para', 'como', 'sobre', 'entre', 'desde', 'hasta', 'tras', 'ante', 'este', 'esta', 'estos', 'estas', 'cada', 'pero', 'mas', 'sus', 'por', 'con', 'del', 'los', 'las', 'una', 'uno', 'que', 'ser', 'fue', 'sera', 'dijo', 'anuncio', 'segun']);
const MAX_GAP_MS = 3 * 86400000;

const tokens = (title: string): Set<string> =>
  new Set(
    title
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .toLowerCase()
      .split(/[^a-z0-9]+/)
      .filter((t) => t.length >= 4 && !STOPWORDS.has(t)),
  );

const similar = (a: News, b: News, ta: Set<string>, tb: Set<string>): boolean => {
  if (a.publishedOn && b.publishedOn && Math.abs(Date.parse(a.publishedOn) - Date.parse(b.publishedOn)) > MAX_GAP_MS) return false;
  let shared = 0;
  ta.forEach((t) => tb.has(t) && shared++);
  if (shared < 3) return false;
  const union = ta.size + tb.size - shared;
  return shared / union >= 0.5 || shared / Math.min(ta.size, tb.size) >= 0.7;
};

// Si la noticia no tiene filas en "Medio de noticia", se deduce el medio por el dominio de su URL original.
export const newsService = {
  // Una misma noticia puede tener varios análisis (reejecuciones o análisis manuales); se conserva el más reciente por noticia y grupo.
  latestPerNews<T>(items: T[], analysisOf: (item: T) => NewsAnalysis): T[] {
    const key = (a: NewsAnalysis) => `${a.newsId}|${a.groupId}`;
    const time = (a: NewsAnalysis) => Date.parse(a.analyzedOn ?? '') || 0;
    const latest = new Map<string, T>();
    for (const item of items) {
      const a = analysisOf(item);
      const prev = latest.get(key(a));
      if (!prev || time(a) > time(analysisOf(prev))) latest.set(key(a), item);
    }
    return items.filter((i) => latest.get(key(analysisOf(i))) === i);
  },

  // Agrupa elementos cuyas noticias tratan el mismo tema (títulos muy parecidos, fechas cercanas).
  // Respeta el orden de entrada: el primero de cada grupo es el principal.
  clusterSimilar<T>(items: T[], newsOf: (item: T) => News): T[][] {
    const toks = items.map((i) => tokens(newsOf(i).title));
    const parent = items.map((_, i) => i);
    const find = (i: number): number => (parent[i] === i ? i : (parent[i] = find(parent[i])));
    for (let i = 0; i < items.length; i++) {
      for (let j = i + 1; j < items.length; j++) {
        if (find(i) !== find(j) && similar(newsOf(items[i]), newsOf(items[j]), toks[i], toks[j])) parent[find(j)] = find(i);
      }
    }
    const groups = new Map<number, T[]>();
    items.forEach((item, i) => {
      const root = find(i);
      groups.set(root, [...(groups.get(root) ?? []), item]);
    });
    return Array.from(groups.values());
  },

  // Fuentes de varias noticias unificadas, sin repetir el mismo enlace.
  mergeSources(newsList: News[], links: NewsSourceItem[], sources: Source[]): NewsSourceItem[] {
    const seen = new Set<string>();
    return newsList
      .flatMap((n) => newsService.resolveSources(n, links.filter((l) => l.newsId === n.id), sources))
      .filter((l) => {
        const key = l.originalUrl || `${l.sourceId}:${l.id}`;
        if (seen.has(key)) return false;
        seen.add(key);
        return true;
      });
  },

  resolveSources(news: News, links: NewsSourceItem[], sources: Source[]): NewsSourceItem[] {
    // Los datos no recolectados en su momento (fecha, enlace) se completan con los de la noticia;
    // si la fila no tiene medio asignado, se deduce por el dominio del enlace.
    const withSource = (l: NewsSourceItem): NewsSourceItem => {
      const filled: NewsSourceItem = {
        ...l,
        publishedOn: l.publishedOn ?? l.extractedOn ?? news.publishedOn,
        originalUrl: l.originalUrl || (links.length === 1 ? news.rawFileUrl : ''),
      };
      if (filled.sourceId) return filled;
      const h = host(filled.originalUrl);
      const source = h ? sources.find((s) => host(s.url) === h) : undefined;
      return source ? { ...filled, sourceId: source.id } : filled;
    };
    if (links.length > 0) return links.map(withSource);
    const h = host(news.rawFileUrl);
    const source = h ? sources.find((s) => host(s.url) === h) : undefined;
    if (!source) return [];
    return [{
      id: `derived-${news.id}`,
      newsId: news.id,
      sourceId: source.id,
      originalTitle: news.title,
      originalUrl: news.rawFileUrl,
      publishedOn: news.publishedOn,
      extractedOn: null,
    }];
  },
};
