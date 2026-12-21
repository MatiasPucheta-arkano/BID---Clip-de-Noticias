import { useState } from 'react';
import { executionsRepo, groupsRepo } from '@/api';
import { Badge, ErrorBanner, Modal, PageHeader } from '@/components/common';
import { useApp } from '@/context/AppContext';
import { useAsyncList } from '@/hooks';
import type { Execution, ExecutionStatus, ReportType } from '@/models';
import { fmtDate } from '@/utils/format';

const TYPE: Record<ReportType, string> = { Scheduled: 'Programada', OnDemand: 'A demanda', Immediate: 'Inmediata' };
const STATUS: Record<ExecutionStatus, string> = { Running: 'En curso', ReadyToAnalyze: 'Listo para analizar', PendingReview: 'Pendiente de revisión', Distributed: 'Distribuida', Completed: 'Completada', Error: 'Error' };
const TONE: Record<ExecutionStatus, 'success' | 'neutral' | 'primary' | 'warning'> = { Running: 'primary', ReadyToAnalyze: 'primary', PendingReview: 'neutral', Distributed: 'success', Completed: 'success', Error: 'warning' };

const duration = (e: Execution) => {
  if (!e.startedOn || !e.finishedOn) return '—';
  const s = Math.max(0, Math.round((+new Date(e.finishedOn) - +new Date(e.startedOn)) / 1000));
  return s >= 60 ? `${Math.floor(s / 60)} min ${s % 60} s` : `${s} s`;
};

function LogsModal({ exec, onClose }: { exec: Execution; onClose: () => void }) {
  const logs = useAsyncList(() => executionsRepo.logs(exec.id), [exec.id]);
  return (
    <Modal title={`Logs de la ejecución · ${fmtDate(exec.startedOn)}`} onClose={onClose} wide>
      <ErrorBanner message={logs.error} />
      <table className="table">
        <thead><tr><th>Hora</th><th>Flujo</th><th>Paso</th><th>Severidad</th><th>Mensaje</th></tr></thead>
        <tbody>
          {logs.items.map((l) => (
            <tr key={l.id}>
              <td>{fmtDate(l.createdOn)}</td><td>{l.workflow}</td><td>{l.step}</td>
              <td><Badge tone={l.severity === 'Info' ? 'neutral' : 'warning'}>{l.severity}</Badge></td>
              <td>{l.message}{l.technicalDetail && <details><summary>Detalle técnico</summary><pre className="pre">{l.technicalDetail}</pre></details>}</td>
            </tr>
          ))}
          {!logs.loading && logs.items.length === 0 && <tr><td colSpan={5} className="muted">Sin registros.</td></tr>}
        </tbody>
      </table>
    </Modal>
  );
}

export default function ExecutionsPage() {
  const { country } = useApp();
  const cid = country?.id ?? '';
  const execs = useAsyncList(() => (cid ? executionsRepo.listByCountry(cid) : Promise.resolve([])), [cid]);
  const groups = useAsyncList(() => (cid ? groupsRepo.list(cid) : Promise.resolve([])), [cid]);
  const [open, setOpen] = useState<Execution | null>(null);
  const gName = (id: string | null) => groups.items.find((g) => g.id === id)?.name ?? '—';

  return (
    <>
      <PageHeader title="Ejecuciones" subtitle="Monitoreo de los procesos automáticos" action={<button type="button" className="btn btn-secondary" onClick={execs.reload}>Actualizar</button>} />
      <ErrorBanner message={execs.error} />
      <table className="table">
        <thead><tr><th>Fecha y hora</th><th>Tipo</th><th>País</th><th>Grupo</th><th>Duración</th><th>Estado</th><th>Noticias</th><th>Analizadas</th><th>Reportes</th><th>Errores</th></tr></thead>
        <tbody>
          {execs.items.map((e) => (
            <tr key={e.id} className="row-click" tabIndex={0} onClick={() => setOpen(e)} onKeyDown={(ev) => ev.key === 'Enter' && setOpen(e)}>
              <td>{fmtDate(e.startedOn)}</td><td>{TYPE[e.type]}</td><td>{country?.name}</td><td>{gName(e.groupId)}</td><td>{duration(e)}</td>
              <td><Badge tone={TONE[e.status]}>{STATUS[e.status]}</Badge></td>
              <td>{e.newsFound}</td><td>{e.newsAnalyzed}</td><td>{e.reportsGenerated}</td><td>{e.errorCount}</td>
            </tr>
          ))}
          {!execs.loading && execs.items.length === 0 && <tr><td colSpan={10} className="muted">Todavía no hay ejecuciones.</td></tr>}
        </tbody>
      </table>
      {open && <LogsModal exec={open} onClose={() => setOpen(null)} />}
    </>
  );
}
