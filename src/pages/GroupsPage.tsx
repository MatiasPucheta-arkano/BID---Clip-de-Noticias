import { useEffect, useState } from 'react';
import { groupsRepo } from '@/api';
import { ConfirmDelete, RowActions } from '@/components/abm';
import { ActiveBadge, Badge, ErrorBanner, PageHeader } from '@/components/common';
import { GroupDetail } from '@/components/groups';
import { useApp } from '@/context/AppContext';
import { useAbm, useAsyncList } from '@/hooks';
import type { Group } from '@/models';

const CHANNEL_LABEL = { Email: 'Correo', Teams: 'Teams', EmailAndTeams: 'Correo y Teams' } as const;

export default function GroupsPage() {
  const { country } = useApp();
  const { items, loading, error, setError, reload } = useAsyncList(
    async () => (country ? groupsRepo.list(country.id) : []),
    [country?.id],
  );
  const [openId, setOpenId] = useState<string | 'new' | null>(null);
  const { deleting, setDeleting, run } = useAbm<Group, null>({ empty: null, toForm: () => null, setError, onChanged: reload });

  useEffect(() => setOpenId(null), [country?.id]);

  if (openId && country) {
    const group = openId === 'new' ? null : items.find((g) => g.id === openId) ?? null;
    return (
      <GroupDetail
        key={openId}
        group={group}
        countryId={country.id}
        onClose={() => { setOpenId(null); reload(); }}
        onCreated={(id) => { setOpenId(id); reload(); }}
      />
    );
  }

  return (
    <>
      <PageHeader
        title={`Grupos de destinatarios de ${country?.name ?? '—'}.`}
        action={<button type="button" className="btn btn-primary" disabled={!country} onClick={() => setOpenId('new')}>+ Agregar grupo</button>}
      />
      <ErrorBanner message={error} />
      <table className="table">
        <thead><tr><th>Grupo</th><th>Frecuencia</th><th>Hora</th><th>Canal</th><th>Revisión</th><th>Formato</th><th>Estado</th><th /></tr></thead>
        <tbody>
          {items.map((g) => (
            <tr key={g.id}>
              <td className="strong">{g.name}</td>
              <td>{g.executionDays.join(', ') || '—'}</td>
              <td>{g.executionTime}</td>
              <td>{CHANNEL_LABEL[g.distributionChannel]}</td>
              <td>{g.requiresHumanReview ? <Badge tone="primary">Requiere</Badge> : 'No'}</td>
              <td>{g.reportFormat}</td>
              <td><ActiveBadge active={g.isActive} /></td>
              <RowActions
                isActive={g.isActive}
                editLabel="Abrir"
                onEdit={() => setOpenId(g.id)}
                onToggle={() => run(() => groupsRepo.update(g.id, { isActive: !g.isActive }))}
                onDelete={() => setDeleting(g)}
              />
            </tr>
          ))}
          {!loading && items.length === 0 && <tr><td colSpan={8} className="empty">No hay grupos para este país.</td></tr>}
        </tbody>
      </table>
      {loading && <p className="muted">Cargando…</p>}
      {deleting && (
        <ConfirmDelete
          what={deleting.name}
          onCancel={() => setDeleting(null)}
          onConfirm={() => run(async () => { await groupsRepo.remove(deleting.id); setDeleting(null); })}
        />
      )}
    </>
  );
}
