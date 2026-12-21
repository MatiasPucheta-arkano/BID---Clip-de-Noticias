import { useMemo, useState } from 'react';
import { analysisRepo, newsRepo, sourcesRepo } from '@/api';
import { ErrorBanner, Modal } from '@/components/common';
import { useAsyncList } from '@/hooks';
import type { Feedback, News, NewsAnalysis, NewsSourceItem, RelevanceLevel } from '@/models';
import { newsService } from '@/services';
import { fmtDate } from '@/utils/format';

export interface AnalysisItem {
  analysis: NewsAnalysis;
  news: News;
}

export const LEVEL_LABEL: Record<RelevanceLevel, string> = { Critical: 'Crítica', High: 'Alta', Medium: 'Media', Low: 'Baja' };
export const LEVEL_RANK: Record<RelevanceLevel, number> = { Critical: 0, High: 1, Medium: 2, Low: 3 };
export const levelClass = (level: RelevanceLevel) => `level-${level.toLowerCase()}`;
export const REASON_LABEL = 'Por qué es relevante';

export const LevelBadge = ({ level }: { level: RelevanceLevel }) => <span className={`badge badge-level ${levelClass(level)}`}>{LEVEL_LABEL[level]}</span>;

// Las categorías usan una paleta propia (sin rojo/naranja/amarillo/verde) para no confundirse con la criticidad.
const TOPIC_TONES = 6;
const topicTone = (topic: string) => Array.from(topic).reduce((h, c) => (h * 31 + c.charCodeAt(0)) >>> 0, 7) % TOPIC_TONES;
export const topicClass = (topic: string) => `topic topic-${topicTone(topic)}`;

export const TopicTag = ({ topic }: { topic: string }) => <span className={topicClass(topic)}>{topic}</span>;


// Por defecto devuelve solo el análisis más reciente de cada noticia; `includeAll` conserva los anteriores (p. ej. los ya incluidos en un reporte).
export async function loadItems(countryId: string, groupIds: string[], sinceIso?: string, includeAll = false): Promise<AnalysisItem[]> {
  const [analyses, news] = await Promise.all([analysisRepo.list(groupIds, sinceIso), newsRepo.listByCountry(countryId)]);
  const byId = new Map(news.map((n) => [n.id, n]));
  const items = analyses.flatMap((a) => {
    const n = byId.get(a.newsId);
    return n ? [{ analysis: a, news: n }] : [];
  });
  return includeAll ? items : newsService.latestPerNews(items, (i) => i.analysis);
}

export async function loadSourceLinks(countryId: string, newsIds: string[]) {
  const [sources, links] = await Promise.all([
    countryId ? sourcesRepo.list(countryId) : Promise.resolve([]),
    newsIds.length ? newsRepo.listSourcesOfNews(newsIds) : Promise.resolve([]),
  ]);
  return { sources, links };
}

const NO_RELATED: News[] = [];

export function NewsDetailModal({ item, related = NO_RELATED, countryId, groupName, onClose, onFeedback }: {
  item: AnalysisItem;
  related?: News[];
  countryId: string;
  groupName: string;
  onClose: () => void;
  onFeedback: (analysisId: string, feedback: Feedback) => void;
}) {
  const { analysis: a, news: n } = item;
  const all = useMemo(() => [n, ...related], [n, related]);
  const idsKey = all.map((x) => x.id).join(',');
  const media = useAsyncList(() => newsRepo.listSourcesOfNews(all.map((x) => x.id)), [idsKey]);
  const sources = useAsyncList(() => sourcesRepo.list(countryId), [countryId]);
  const mediaItems = useMemo(() => newsService.mergeSources(all, media.items, sources.items), [all, media.items, sources.items]);

  const [error, setError] = useState<string | null>(null);
  const sourceName = (m: NewsSourceItem) => sources.items.find((s) => s.id === m.sourceId)?.name ?? (m.originalUrl ? new URL(m.originalUrl, 'http://x').hostname.replace(/^www\./, '') : 'Medio');

  const vote = async (f: Feedback) => {
    try {
      setError(null);
      await analysisRepo.setFeedback(a.id, f);
      onFeedback(a.id, f);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'No se pudo guardar el feedback.');
    }
  };

  return (
    <Modal title="Detalle de noticia" onClose={onClose} wide footer={<span className="muted small">Prototipo navegable con datos de ejemplo</span>}>
      <button type="button" className="link-btn" onClick={onClose}>← Volver al reporte</button>
      <div className="detail">
      <div className="detail-main">
      <div>
        <h3 className="news-title">{n.title}</h3>
        <div className="news-meta">
          <LevelBadge level={a.level} />
          {n.topic && <TopicTag topic={n.topic} />}
          <span>{fmtDate(n.publishedOn)}</span>
          <span>{groupName}</span>
        </div>
      </div>
      <section><h4 className="section-title">Resumen</h4><p>{n.summary || '—'}</p></section>
      <section><h4 className="section-title">{REASON_LABEL}{a.level === 'Critical' ? ' y crítica' : ''}</h4><p>{a.reason || '—'}</p></section>
      <section><h4 className="section-title">Implicancias</h4><p>{a.implications || '—'}</p></section>
      <section>
        <h4 className="section-title">Puntaje de relevancia</h4>
        <div className="score"><div className="score-bar"><div style={{ width: `${Math.min(100, a.score)}%` }} /></div><strong>{a.score}/100</strong></div>
        {a.level === 'Critical' && <p className="muted small">Supera el umbral de criticidad del grupo.</p>}
      </section>
      <section>
        <h4 className="section-title">¿Te resultó útil?</h4>
        <ErrorBanner message={error} />
        <div className="feedback">
          <button type="button" aria-pressed={a.feedback === 'Useful'} className={`chip${a.feedback === 'Useful' ? ' chip-on' : ''}`} onClick={() => vote('Useful')}>Útil</button>
          <button type="button" aria-pressed={a.feedback === 'NotUseful'} className={`chip${a.feedback === 'NotUseful' ? ' chip-on' : ''}`} onClick={() => vote('NotUseful')}>No útil</button>
        </div>
                  <p className="muted small">Tu valoración se usa para ajustar las instrucciones del grupo.</p>
                </section>
                </div>
                <aside className="detail-side">
                  <h4 className="section-title">Fuentes ({mediaItems.length})</h4>
                  <ul className="source-cards">
                    {mediaItems.map((m) => {
                      const src = sources.items.find((s) => s.id === m.sourceId);
                      return (
                        <li key={m.id}>
                          <strong>{sourceName(m)}</strong>
                          <span className="muted small">{fmtDate(m.publishedOn)}{src?.requiresAuthentication ? ' · con suscripción' : ''}</span>
                          <span className="source-links">
                            {m.originalUrl ? <a href={m.originalUrl} target="_blank" rel="noreferrer">Leer nota ↗</a> : <span className="muted small">Sin enlace</span>}
                            {src?.requiresAuthentication && m.originalUrl && <a href={m.originalUrl} target="_blank" rel="noreferrer">Versión abierta ↗</a>}
                          </span>
                        </li>
                      );
                    })}
                    {!media.loading && !sources.loading && mediaItems.length === 0 && <li className="muted">Sin fuentes registradas.</li>}
                  </ul>
                </aside>
                </div>
    </Modal>
  );
}
