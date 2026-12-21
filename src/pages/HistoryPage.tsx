import { useMemo, useState } from 'react';
import { newsRepo, reportsRepo, sourcesRepo, usersRepo } from '@/api';
import { Badge, ErrorBanner, PageHeader } from '@/components/common';
import { LevelBadge, LEVEL_LABEL, NewsDetailModal, TopicTag, loadItems, type AnalysisItem } from '@/components/news/newsUi';
import { useApp } from '@/context/AppContext';
import { useAsyncList, usePersistentState } from '@/hooks';
import type { Feedback, RelevanceLevel, ReportStatus, ReportType } from '@/models';
import { newsService } from '@/services';
import { fmtDate } from '@/utils/format';

const TYPE_LABEL: Record<ReportType, string> = { Scheduled: 'Programado', OnDemand: 'A demanda', Immediate: 'Inmediato' };
export const REPORT_STATUS_LABEL: Record<ReportStatus, string> = {
  Draft: 'Borrador', PendingReview: 'Pendiente de revisión', Approved: 'Aprobado', Distributed: 'Distribuido', Error: 'Error',
};
export const reportTone = (s: ReportStatus): 'success' | 'neutral' | 'primary' | 'warning' =>
  s === 'Distributed' ? 'success' : s === 'Error' ? 'warning' : s === 'Draft' ? 'neutral' : 'primary';

const PERIODS = [{ v: '7', l: 'Últimos 7 días' }, { v: '30', l: 'Últimos 30 días' }, { v: '90', l: 'Últimos 90 días' }, { v: '0', l: 'Todo' }];

export default function HistoryPage() {
  const { country, groups: myGroups, groupId, setGroupId } = useApp();
  const fk = (name: string) => `history.${country?.id ?? 'none'}.${name}`;
  const [tab, setTab] = usePersistentState<'news' | 'reports'>(fk('tab'), 'news');
  const [q, setQ] = usePersistentState(fk('q'), '');
  const [period, setPeriod] = usePersistentState(fk('period'), '30');
  const [topic, setTopic] = usePersistentState(fk('topic'), '');
  const [sourceId, setSourceId] = usePersistentState(fk('sourceId'), '');
  const [level, setLevel] = usePersistentState(fk('level'), '');
  const [open, setOpen] = useState<AnalysisItem | null>(null);
  const [overrides, setOverrides] = useState<Record<string, Feedback>>({});

  const cid = country?.id ?? '';
  const groups = { items: myGroups, error: null as string | null };
  const sources = useAsyncList(() => (cid ? sourcesRepo.list(cid) : Promise.resolve([])), [cid]);
  const users = useAsyncList(() => usersRepo.list(), []);
  const gIds = groupId ? [groupId] : [];
  const since = period === '0' ? undefined : new Date(Date.now() - Number(period) * 86400000).toISOString();

  const items = useAsyncList(() => (cid && gIds.length ? loadItems(cid, gIds, since) : Promise.resolve([])), [cid, gIds.join(','), since?.slice(0, 10)]);
  const links = useAsyncList(() => (cid ? newsRepo.listSourcesOfNews(items.items.map((i) => i.news.id)) : Promise.resolve([])), [items.items.length]);
  const reports = useAsyncList(() => (gIds.length ? reportsRepo.list(gIds) : Promise.resolve([])), [gIds.join(',')]);
  const dists = useAsyncList(() => reportsRepo.distributionsOf(reports.items.map((r) => r.id)), [reports.items.length]);

  const [rType, setRType] = usePersistentState(fk('rType'), '');
  const [rStatus, setRStatus] = usePersistentState(fk('rStatus'), '');

  const sourcesByNews = useMemo(() => {
    const m = new Map<string, Set<string>>();
    items.items.forEach(({ news }) => {
      const mine = links.items.filter((l) => l.newsId === news.id);
      newsService.resolveSources(news, mine, sources.items).forEach((l) => m.set(news.id, (m.get(news.id) ?? new Set()).add(l.sourceId)));
    });
    return m;
  }, [items.items, links.items, sources.items]);

  const topics = useMemo(() => [...new Set(items.items.map((i) => i.news.topic).filter(Boolean))].sort(), [items.items]);
  const rows = items.items.filter((i) => {
    const t = q.trim().toLowerCase();
    return (!t || i.news.title.toLowerCase().includes(t) || i.news.summary.toLowerCase().includes(t))
      && (!topic || i.news.topic === topic)
      && (!level || i.analysis.level === level)
      && (!sourceId || sourcesByNews.get(i.news.id)?.has(sourceId));
  }).sort((a, b) => (Date.parse(b.news.publishedOn ?? '') || 0) - (Date.parse(a.news.publishedOn ?? '') || 0) || b.analysis.score - a.analysis.score);
  const gName = (id: string) => groups.items.find((g) => g.id === id)?.name ?? '—';
  const repRows = reports.items.filter((r) => (!rType || r.type === rType) && (!rStatus || r.status === rStatus)
    && (!since || (r.createdOn ?? '') >= since))
    .sort((a, b) => (Date.parse(b.createdOn ?? '') || 0) - (Date.parse(a.createdOn ?? '') || 0));
  const recipients = (id: string) => dists.items.filter((d) => d.reportId === id && d.status === 'Sent').length;
  void users;

  const groupSelect = (
    <label className="inline-select"><span>Grupo</span>
      <select value={groupId} onChange={(e) => setGroupId(e.target.value)} disabled={groups.items.length === 0}>
        {groups.items.length === 0 && <option value="">Sin grupos</option>}
        {groups.items.map((g) => <option key={g.id} value={g.id}>{g.name}</option>)}
      </select></label>
  );
  const periodSelect = (
    <label className="inline-select"><span>Período</span>
      <select value={period} onChange={(e) => setPeriod(e.target.value)}>{PERIODS.map((p) => <option key={p.v} value={p.v}>{p.l}</option>)}</select></label>
  );

  return (
    <>
      <PageHeader title="Histórico" subtitle="Noticias analizadas y reportes generados" />
      <div className="tabs" role="tablist">
        <button type="button" role="tab" aria-selected={tab === 'news'} className={`tab${tab === 'news' ? ' tab-active' : ''}`} onClick={() => setTab('news')}>Noticias</button>
        <button type="button" role="tab" aria-selected={tab === 'reports'} className={`tab${tab === 'reports' ? ' tab-active' : ''}`} onClick={() => setTab('reports')}>Reportes</button>
      </div>
      <ErrorBanner message={items.error ?? reports.error ?? groups.error} />
      {tab === 'reports' && <p><Badge tone="warning">Sección en desarrollo</Badge></p>}

      {tab === 'news' ? (
        <>
          <div className="toolbar">
            <input type="search" placeholder="Buscar por título o resumen" aria-label="Buscar" value={q} onChange={(e) => setQ(e.target.value)} />
            {periodSelect}
            <label className="inline-select"><span>Tema</span>
              <select value={topic} onChange={(e) => setTopic(e.target.value)}><option value="">Todos</option>{topics.map((t) => <option key={t}>{t}</option>)}</select></label>
            <label className="inline-select"><span>Fuente</span>
              <select value={sourceId} onChange={(e) => setSourceId(e.target.value)}><option value="">Todas</option>{sources.items.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}</select></label>
            {groupSelect}
            <label className="inline-select"><span>Relevancia</span>
              <select value={level} onChange={(e) => setLevel(e.target.value)}><option value="">Todas</option>
                {(Object.keys(LEVEL_LABEL) as RelevanceLevel[]).map((l) => <option key={l} value={l}>{LEVEL_LABEL[l]}</option>)}</select></label>
          </div>
          <table className="table">
            <thead><tr><th>Fecha</th><th>Título</th><th>Tema</th><th>Grupo</th><th>Relevancia</th><th>Puntaje</th></tr></thead>
            <tbody>
              {rows.map((i) => (
                <tr key={i.analysis.id} className="row-click" tabIndex={0} onClick={() => setOpen(i)} onKeyDown={(e) => e.key === 'Enter' && setOpen(i)}>
                  <td>{fmtDate(i.news.publishedOn)}</td><td>{i.news.title}</td><td>{i.news.topic ? <TopicTag topic={i.news.topic} /> : '—'}</td>
                  <td>{gName(i.analysis.groupId)}</td><td><LevelBadge level={i.analysis.level} /></td><td>{i.analysis.score}</td>
                </tr>
              ))}
              {!items.loading && rows.length === 0 && <tr><td colSpan={6} className="muted">No hay noticias para los filtros elegidos.</td></tr>}
            </tbody>
          </table>
        </>
      ) : (
        <>
          <div className="toolbar">
            {periodSelect}{groupSelect}
            <label className="inline-select"><span>Tipo</span>
              <select value={rType} onChange={(e) => setRType(e.target.value)}><option value="">Todos</option>
                {(Object.keys(TYPE_LABEL) as ReportType[]).map((t) => <option key={t} value={t}>{TYPE_LABEL[t]}</option>)}</select></label>
            <label className="inline-select"><span>Estado</span>
              <select value={rStatus} onChange={(e) => setRStatus(e.target.value)}><option value="">Todos</option>
                {(Object.keys(REPORT_STATUS_LABEL) as ReportStatus[]).map((s) => <option key={s} value={s}>{REPORT_STATUS_LABEL[s]}</option>)}</select></label>
          </div>
          <table className="table">
            <thead><tr><th>Fecha</th><th>Grupo</th><th>Tipo</th><th>Formato</th><th>Estado</th><th>Destinatarios</th></tr></thead>
            <tbody>
              {repRows.map((r) => (
                <tr key={r.id}>
                  <td>{fmtDate(r.createdOn)}</td><td>{gName(r.groupId)}</td><td>{TYPE_LABEL[r.type]}</td><td>{r.format}</td>
                  <td><Badge tone={reportTone(r.status)}>{REPORT_STATUS_LABEL[r.status]}</Badge></td><td>{recipients(r.id)}</td>
                </tr>
              ))}
              {!reports.loading && repRows.length === 0 && <tr><td colSpan={6} className="muted">No hay reportes para los filtros elegidos.</td></tr>}
            </tbody>
          </table>
        </>
      )}

      {open && (
        <NewsDetailModal
          item={{ ...open, analysis: { ...open.analysis, feedback: overrides[open.analysis.id] ?? open.analysis.feedback } }}
          countryId={cid} groupName={gName(open.analysis.groupId)} onClose={() => setOpen(null)}
          onFeedback={(id, f) => setOverrides((o) => ({ ...o, [id]: f }))}
        />
      )}
    </>
  );
}
