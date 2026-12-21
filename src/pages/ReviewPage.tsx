import { useEffect, useState } from 'react';
import { groupsRepo, membersRepo, reportsRepo } from '@/api';
import { Badge, ErrorBanner, Field, Modal, PageHeader, Toggle } from '@/components/common';
import { LevelBadge, REASON_LABEL, TopicTag, loadItems, type AnalysisItem } from '@/components/news/newsUi';
import { useApp } from '@/context/AppContext';
import { useAsyncList } from '@/hooks';
import type { Report, ReportNews } from '@/models';
import { fmtDate } from '@/utils/format';

interface Row { rn: ReportNews; item: AnalysisItem | undefined }

function EditModal({ row, onClose, onSave }: { row: Row; onClose: () => void; onSave: (c: Partial<ReportNews>) => Promise<void> }) {
  const n = row.item?.news; const a = row.item?.analysis;
  const [title, setTitle] = useState(row.rn.editedTitle || n?.title || '');
  const [summary, setSummary] = useState(row.rn.editedSummary || n?.summary || '');
  const [reason, setReason] = useState(row.rn.editedReason || a?.reason || '');
  const [impl, setImpl] = useState(row.rn.editedImplications || a?.implications || '');
  const [saving, setSaving] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const save = async () => {
    setSaving(true);
    try { await onSave({ editedTitle: title, editedSummary: summary, editedReason: reason, editedImplications: impl }); onClose(); }
    catch (e) { setErr(e instanceof Error ? e.message : 'No se pudo guardar.'); setSaving(false); }
  };
  return (
    <Modal title="Editar noticia del reporte" onClose={onClose}
      footer={<><button type="button" className="btn btn-secondary" onClick={onClose}>Cancelar</button><button type="button" className="btn btn-primary" disabled={saving || !title.trim()} onClick={save}>Guardar</button></>}>
      <ErrorBanner message={err} />
      <p className="muted small">Los cambios aplican solo a este reporte; la noticia original no se modifica.</p>
      <Field label="Título"><input value={title} onChange={(e) => setTitle(e.target.value)} /></Field>
      <Field label="Resumen"><textarea rows={4} value={summary} onChange={(e) => setSummary(e.target.value)} /></Field>
      <Field label={REASON_LABEL}><textarea rows={3} value={reason} onChange={(e) => setReason(e.target.value)} /></Field>
      <Field label="Implicancias"><textarea rows={3} value={impl} onChange={(e) => setImpl(e.target.value)} /></Field>
    </Modal>
  );
}

function ReportCard({ report, groupName, countryId, reviewerId, onDone }: { report: Report; groupName: string; countryId: string; reviewerId: string | null; onDone: () => void }) {
  const [rows, setRows] = useState<Row[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [edit, setEdit] = useState<Row | null>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    let alive = true;
    (async () => {
      try {
        const rn = await reportsRepo.newsOf(report.id);
        const items = await loadItems(countryId, [report.groupId], undefined, true);
        const byA = new Map(items.map((i) => [i.analysis.id, i]));
        const seen = new Set<string>();
        const unique = rn.map((r) => ({ rn: r, item: byA.get(r.analysisId) })).filter(({ item }) => {
          if (!item) return true;
          if (seen.has(item.news.id)) return false;
          seen.add(item.news.id);
          return true;
        });
        if (alive) setRows(unique);
      } catch (e) { if (alive) setError(e instanceof Error ? e.message : 'Error inesperado.'); }
      finally { if (alive) setLoading(false); }
    })();
    return () => { alive = false; };
  }, [report.id, report.groupId, countryId]);

  const patch = async (id: string, c: Partial<ReportNews>) => {
    await reportsRepo.updateNews(id, c);
    setRows((p) => p.map((r) => (r.rn.id === id ? { ...r, rn: { ...r.rn, ...c } } : r)));
  };
  const toggle = (r: Row, v: boolean) => patch(r.rn.id, { included: v }).catch((e) => setError(e instanceof Error ? e.message : 'No se pudo actualizar.'));
  const confirm = async () => {
    setBusy(true);
    try { await reportsRepo.approve(report.id, reviewerId); onDone(); }
    catch (e) { setError(e instanceof Error ? e.message : 'No se pudo confirmar.'); setBusy(false); }
  };
  const included = rows.filter((r) => r.rn.included).length;

  return (
    <section className="card">
      <div className="card-head">
        <div><h3 className="news-title">{groupName}</h3><div className="muted small">Generado {fmtDate(report.createdOn)} · Formato {report.format}</div></div>
        <Badge tone="primary">Pendiente de revisión</Badge>
      </div>
      <ErrorBanner message={error} />
      {loading && <p className="muted">Cargando…</p>}
      <ul className="list">
        {rows.map((r) => (
          <li key={r.rn.id}>
            <div className="grow">
              <div className="news-card-title">{r.rn.editedTitle || r.item?.news.title || 'Noticia no disponible'}</div>
              <div className="muted small">{r.item && <LevelBadge level={r.item.analysis.level} />} {r.item?.news.topic && <TopicTag topic={r.item.news.topic} />}</div>
            </div>
            <Toggle checked={r.rn.included} onChange={(v) => toggle(r, v)} label="Incluida" />
            <button type="button" className="btn btn-secondary" onClick={() => setEdit(r)}>Editar</button>
          </li>
        ))}
        {!loading && rows.length === 0 && <li className="muted">El reporte no tiene noticias.</li>}
      </ul>
      <div className="card-foot">
        <span className="muted small">{included} de {rows.length} noticias incluidas</span>
        <button type="button" className="btn btn-primary" disabled={busy || included === 0} onClick={confirm}>Confirmar envío</button>
      </div>
      {edit && <EditModal row={edit} onClose={() => setEdit(null)} onSave={(c) => patch(edit.rn.id, c)} />}
    </section>
  );
}

export default function ReviewPage() {
  const { country, currentUser, role } = useApp();
  const cid = country?.id ?? '';
  const [notice, setNotice] = useState<string | null>(null);
  const groups = useAsyncList(() => (cid ? groupsRepo.list(cid) : Promise.resolve([])), [cid]);
  const mine = useAsyncList(async () => {
    if (role === 'Admin' || !currentUser) return groups.items.map((g) => g.id);
    const ms = await membersRepo.listByUser(currentUser.id);
    const set = new Set(ms.map((m) => m.groupId));
    return groups.items.filter((g) => set.has(g.id) && g.reviewerId === currentUser.id).map((g) => g.id);
  }, [groups.items.length, currentUser?.id, role]);
  const reports = useAsyncList(() => (mine.items.length ? reportsRepo.list(mine.items, 'PendingReview') : Promise.resolve([])), [mine.items.join(',')]);

  return (
    <>
      <PageHeader title="Revisión" subtitle="Reportes pendientes de aprobación antes de su envío" />
      <ErrorBanner message={reports.error ?? groups.error} />
      {notice && <div className="banner-ok" role="status">{notice}</div>}
      {reports.items.map((r) => (
        <ReportCard key={r.id} report={r} countryId={cid} groupName={groups.items.find((g) => g.id === r.groupId)?.name ?? '—'}
          reviewerId={currentUser?.id ?? null} onDone={() => { setNotice('Reporte aprobado. Quedó listo para su distribución.'); reports.reload(); }} />
      ))}
      {!reports.loading && reports.items.length === 0 && <p className="muted">No hay reportes pendientes de revisión.</p>}
    </>
  );
}
