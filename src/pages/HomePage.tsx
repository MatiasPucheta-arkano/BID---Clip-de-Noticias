import { useEffect, useMemo, useState } from 'react';
import { ErrorBanner, PageHeader } from '@/components/common';
import { LEVEL_LABEL, LEVEL_RANK, LevelBadge, NewsDetailModal, REASON_LABEL, TopicTag, levelClass, loadItems, loadSourceLinks, topicClass, type AnalysisItem } from '@/components/news/newsUi';
import { SendGroupsModal } from '@/components/news/SendGroupsModal';
import { useApp } from '@/context/AppContext';
import { useAsyncList, usePersistentState } from '@/hooks';
import type { Feedback, Group, RelevanceLevel } from '@/models';
import { executionsService, newsService, reportsService } from '@/services';
import { fmtDate } from '@/utils/format';

const PERIODS = [{ v: '0', l: 'Hoy' }, { v: '1', l: 'Últimas 24 horas' }, { v: '7', l: 'Últimos 7 días' }];

const periodStart = (period: string) => {
  const d = new Date();
  if (period === '1') return new Date(d.getTime() - 86400000).toISOString();
  d.setHours(0, 0, 0, 0);
  d.setDate(d.getDate() - Number(period));
  return d.toISOString();
};

const normalize = (s: string) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();

export default function HomePage() {
  const { country, currentUser, groups, groupId, setGroupId, groupsError } = useApp();
  const [items, setItems] = useState<AnalysisItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [open, setOpen] = useState<AnalysisItem | null>(null);
  const [requesting, setRequesting] = useState(false);
  const [sendOpen, setSendOpen] = useState(false);
  const fk = (name: string) => `home.${country?.id ?? 'none'}.${name}`;
  const [period, setPeriod] = usePersistentState(fk('period'), '7');

  useEffect(() => {
    if (!country || !groupId) { setItems([]); setLoading(false); return; }
    let alive = true;
    setLoading(true);
    const since = periodStart(period);
    Promise.all([loadItems(country.id, [groupId], since), reportsService.pendingReviewAnalysisIds(groupId)])
      .then(([r, pending]) => alive && (setItems(r.filter((i) => !pending.has(i.analysis.id) && i.news.publishedOn && Date.parse(i.news.publishedOn) >= Date.parse(since)).sort((a, b) => b.analysis.score - a.analysis.score)), setError(null)))
      .catch((e) => alive && setError(e instanceof Error ? e.message : 'Error inesperado.'))
      .finally(() => alive && setLoading(false));
    return () => { alive = false; };
  }, [country, groupId, period]);

  const group = groups.find((g) => g.id === groupId);

  const sendNow = async (selected: Group[]) => {
    if (!country || !currentUser || selected.length === 0) return;
    setRequesting(true);
    try {
      setError(null);
      await executionsService.requestOnDemand(country.id, selected, currentUser.id);
      setNotice(selected.length === 1 ? 'Pedido registrado. Vas a recibir el reporte en breve.' : `Se registraron ${selected.length} pedidos. Vas a recibir los reportes en breve.`);
      setSendOpen(false);
    } catch (e) {
      setNotice(null);
      setSendOpen(false);
      setError(e instanceof Error ? e.message : 'No se pudo registrar el pedido.');
    } finally {
      setRequesting(false);
    }
  };

  const onFeedback = (id: string, f: Feedback) => {
    setItems((prev) => prev.map((i) => (i.analysis.id === id ? { ...i, analysis: { ...i.analysis, feedback: f } } : i)));
    setOpen((o) => (o && o.analysis.id === id ? { ...o, analysis: { ...o.analysis, feedback: f } } : o));
  };

  const sendDisabled = requesting || groups.length === 0 || !currentUser;
  const sendTitle = !currentUser ? 'Elegí un usuario en "Vista como" para pedir un reporte' : undefined;
  const [topic, setTopic] = usePersistentState(fk('topic'), 'Todas');
  const topics = useMemo(() => ['Todas', ...Array.from(new Set(items.map((i) => i.news.topic).filter(Boolean)))], [items]);
  const [level, setLevel] = usePersistentState<RelevanceLevel | ''>(fk('level'), '');
  const [query, setQuery] = usePersistentState(fk('query'), '');
  const cid = country?.id ?? '';
  const sourcesList = useAsyncList(() => loadSourceLinks(cid, []).then((r) => r.sources), [cid]);
  const links = useAsyncList(() => loadSourceLinks('', items.map((i) => i.news.id)).then((r) => r.links), [items.map((i) => i.news.id).join(',')]);
  const sourceNamesOf = (cluster: AnalysisItem[]) => {
    const merged = newsService.mergeSources(cluster.map((c) => c.news), links.items, sourcesList.items);
    return Array.from(new Set(merged.map((m) => sourcesList.items.find((s) => s.id === m.sourceId)?.name ?? 'Medio')));
  };
  const sorted = useMemo(() => {
    const terms = normalize(query).split(/\s+/).filter(Boolean);
    const matches = (i: AnalysisItem) => {
      if (terms.length === 0) return true;
      const text = normalize([i.news.title, i.news.summary, i.analysis.reason, i.news.topic, ...sourceNamesOf([i])].join(' '));
      return terms.every((t) => text.includes(t));
    };
    return items
      .filter((i) => (topic === 'Todas' || i.news.topic === topic) && (!level || i.analysis.level === level) && matches(i))
      .sort((a, b) => LEVEL_RANK[a.analysis.level] - LEVEL_RANK[b.analysis.level] || b.analysis.score - a.analysis.score);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [items, topic, level, query, links.items, sourcesList.items]);
  useEffect(() => { if (!loading && !topics.includes(topic)) setTopic('Todas'); }, [topics, topic, loading]);
  const clusters = useMemo(() => newsService.clusterSimilar(sorted, (i) => i.news), [sorted]);
  const openCluster = useMemo(() => (open ? clusters.find((c) => c[0].analysis.id === open.analysis.id) : undefined), [clusters, open]);
  const openRelated = useMemo(() => openCluster?.slice(1).map((i) => i.news), [openCluster]);

  const levelCount = (l: RelevanceLevel) => items.filter((i) => i.analysis.level === l && (topic === 'Todas' || i.news.topic === topic)).length;

  return (
    <>
      <div className="page-fill">
      <PageHeader
        title="Reporte del día"
        subtitle={`${group ? `${group.name} · ` : ''}${new Date().toLocaleString('es', { dateStyle: 'long', timeStyle: 'short' })} · ${clusters.length} noticias`}
        action={<button type="button" className="btn btn-primary" disabled={sendDisabled} title={sendTitle} onClick={() => setSendOpen(true)}>Enviar ahora</button>}
      />
      <ErrorBanner message={error ?? groupsError} />
      {notice && <div className="banner-ok" role="status">{notice}</div>}
      <div className="feed">
        <aside className="feed-filters" aria-label="Filtros">
          <label className="filter-field">
            <span>Grupo</span>
            <select value={groupId} onChange={(e) => setGroupId(e.target.value)} disabled={groups.length === 0}>
              {groups.length === 0 && <option value="">Sin grupos</option>}
              {groups.map((g) => <option key={g.id} value={g.id}>{g.name}</option>)}
            </select>
          </label>
          <label className="filter-field">
            <span>Período</span>
            <select value={period} onChange={(e) => setPeriod(e.target.value)}>
              {PERIODS.map((p) => <option key={p.v} value={p.v}>{p.l}</option>)}
            </select>
          </label>
          <div className="filter-group" role="group" aria-label="Filtrar por relevancia">
            <span className="filter-title">Relevancia</span>
            <button type="button" aria-pressed={!level} className={`filter-opt${!level ? ' filter-opt-on' : ''}`} onClick={() => setLevel('')}>Todas</button>
            {(Object.keys(LEVEL_LABEL) as RelevanceLevel[]).map((l) => (
              <button key={l} type="button" aria-pressed={level === l} className={`filter-opt${level === l ? ' filter-opt-on' : ''}`} onClick={() => setLevel(l)}>
                <span className={`dot ${levelClass(l)}`} aria-hidden="true" />{LEVEL_LABEL[l]}<span className="filter-count">{levelCount(l)}</span>
              </button>
            ))}
          </div>
          <div className="filter-group" role="group" aria-label="Filtrar por tema">
            <span className="filter-title">Tema</span>
            {topics.map((t) => (
              <button key={t} type="button" aria-pressed={topic === t} className={`filter-opt${topic === t ? ' filter-opt-on' : ''}`} onClick={() => setTopic(t)}>
                {t !== 'Todas' && <span className={`${topicClass(t)} topic-dot`} aria-hidden="true" />}{t}
              </button>
            ))}
          </div>
        </aside>
        <section className="feed-main">
          <input type="search" className="feed-search" placeholder="Buscar noticias por título, resumen, tema o medio" aria-label="Buscar noticias" value={query} onChange={(e) => setQuery(e.target.value)} />
          <div className="news-scroll">
          {groups.length === 0 && !loading && <p className="muted">No pertenecés a ningún grupo en {country?.name ?? 'este país'}.</p>}
          {loading && <p className="muted">Cargando…</p>}
          <ul className="news-list">
            {clusters.map((cluster, idx) => {
              const i = cluster[0];
              const names = sourceNamesOf(cluster);
              const total = names.length || cluster.reduce((sum, c) => sum + c.news.sourceCount, 0);
              return (
                <li key={i.analysis.id}>
                  <button type="button" className={`news-card ${levelClass(i.analysis.level)}`} onClick={() => setOpen(i)}>
                    <div className="news-card-head">
                      <span className="news-card-index">{idx + 1}</span>
                      <LevelBadge level={i.analysis.level} />
                      {i.news.topic && <TopicTag topic={i.news.topic} />}
                      <span className="muted small news-card-date">{fmtDate(i.news.publishedOn)}</span>
                    </div>
                    <div className="news-card-title">{i.news.title}</div>
                    {i.news.summary && <p className="news-card-summary">{i.news.summary}</p>}
                    {i.analysis.reason && <p className="news-card-reason"><strong>{REASON_LABEL}</strong>{i.analysis.reason}</p>}
                    <div className="news-card-foot muted small">
                      <span>{total} {total === 1 ? 'fuente' : 'fuentes'}{names.length > 0 ? `: ${names.slice(0, 3).join(' · ')}${names.length > 3 ? ` +${names.length - 3}` : ''}` : ''}</span>
                      {cluster.length > 1 && <span className="merged-tag">{cluster.length} notas unificadas</span>}
                    </div>
                  </button>
                </li>
              );
            })}
          </ul>
          {!loading && groupId && sorted.length === 0 && <p className="muted">{query.trim() ? 'No hay noticias que coincidan con la búsqueda.' : 'No hay noticias para el período seleccionado.'}</p>}
                    </div>
        </section>
      </div>
                </div>

      {open && group && (
        <NewsDetailModal item={open} related={openRelated} countryId={country!.id} groupName={group.name} onClose={() => setOpen(null)} onFeedback={onFeedback} />
      )}
      {sendOpen && <SendGroupsModal groups={groups} currentGroupId={groupId} sending={requesting} onConfirm={sendNow} onClose={() => setSendOpen(false)} />}
    </>
  );
}
