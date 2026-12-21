import { sourcesRepo } from '@/api';
import { ConfirmDelete, FormModal, RowActions } from '@/components/abm';
import { ActiveBadge, Badge, ErrorBanner, Field, PageHeader, Toggle } from '@/components/common';
import { useApp } from '@/context/AppContext';
import { useAbm, useAsyncList } from '@/hooks';
import type { Source, SourceType } from '@/models';
import { emptySource, isSourceValid, isUrlValid, type SourceForm } from '@/schemas';
import { fmtDate } from '@/utils/format';

export default function SourcesPage() {
  const { country } = useApp();
  const { items, loading, error, setError, reload } = useAsyncList(
    async () => (country ? sourcesRepo.list(country.id) : []),
    [country?.id],
  );
  const { editing, form, setForm, deleting, setDeleting, run, open, close } = useAbm<Source, SourceForm>({
    empty: emptySource,
    toForm: ({ id: _id, countryId: _c, ...rest }) => rest,
    setError,
    onChanged: reload,
  });

  const save = () =>
    run(async () => {
      if (editing === 'new' && country) await sourcesRepo.create({ ...form, countryId: country.id });
      else if (editing && editing !== 'new') await sourcesRepo.update(editing.id, form);
      close();
    });

  return (
    <>
      <PageHeader
        title={`Fuentes autorizadas de ${country?.name ?? '—'}`}
        action={<button type="button" className="btn btn-primary" disabled={!country} onClick={() => open('new')}>+ Agregar fuente</button>}
      />
      <ErrorBanner message={error} />
      <table className="table">
        <thead>
          <tr><th>Nombre</th><th>Dirección</th><th>Tipo</th><th>Usuario y contraseña</th><th>Clasificación</th><th>Estado</th><th>Última ejecución</th><th /></tr>
        </thead>
        <tbody>
          {items.map((s) => (
            <tr key={s.id}>
              <td className="strong">{s.name}</td>
              <td><a href={s.url} target="_blank" rel="noreferrer">{s.url}</a></td>
              <td>{s.sourceType === 'RSS' ? 'RSS' : 'Sitio web'}</td>
              <td>{s.requiresAuthentication ? 'Sí' : 'No'}</td>
              <td>{s.trigger ? <Badge tone="success">T{s.trigger}</Badge> : '—'}</td>
              <td><ActiveBadge active={s.isActive} /></td>
              <td>
                {fmtDate(s.lastExecutionOn)}{' '}
                {s.lastExecutionStatus && <Badge tone={s.lastExecutionStatus === 'OK' ? 'success' : 'warning'}>{s.lastExecutionStatus}</Badge>}
              </td>
              <RowActions
                isActive={s.isActive}
                onEdit={() => open(s)}
                onToggle={() => run(() => sourcesRepo.update(s.id, { isActive: !s.isActive }))}
                onDelete={() => setDeleting(s)}
              />
            </tr>
          ))}
          {!loading && items.length === 0 && <tr><td colSpan={8} className="empty">No hay fuentes para este país.</td></tr>}
        </tbody>
      </table>
      {loading && <p className="muted">Cargando…</p>}

      {editing && (
        <FormModal title={editing === 'new' ? 'Agregar fuente' : 'Editar fuente'} valid={isSourceValid(form)} onSave={save} onClose={close}>
          <Field label="Nombre *"><input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} /></Field>
          <Field label="Dirección (URL) *" hint={form.url && !isUrlValid(form.url) ? 'Debe comenzar con http:// o https://' : undefined}>
            <input value={form.url} onChange={(e) => setForm({ ...form, url: e.target.value })} />
          </Field>
          <Field label="Tipo">
            <select value={form.sourceType} onChange={(e) => setForm({ ...form, sourceType: e.target.value as SourceType })}>
              <option value="RSS">RSS</option>
              <option value="WebSite">Sitio web</option>
            </select>
          </Field>
          <Toggle checked={form.requiresAuthentication} onChange={(v) => setForm({ ...form, requiresAuthentication: v, credentialReference: v ? form.credentialReference : '' })} label="Requiere usuario y contraseña" />
          {form.requiresAuthentication && (
            <Field label="Nombre del secreto en Key Vault *" hint="Solo se guarda el nombre de referencia, nunca la contraseña.">
              <input value={form.credentialReference} onChange={(e) => setForm({ ...form, credentialReference: e.target.value })} />
            </Field>
          )}
          <Field label="Clasificación (Trigger 1, Trigger 2…)">
            <select value={form.trigger ?? ''} onChange={(e) => setForm({ ...form, trigger: e.target.value ? Number(e.target.value) : null })}>
              <option value="">Sin clasificar</option>
              {[1, 2, 3, 4, 5].map((n) => <option key={n} value={n}>Trigger {n} (T{n})</option>)}
            </select>
          </Field>
          <Toggle checked={form.isActive} onChange={(v) => setForm({ ...form, isActive: v })} label="Habilitada" />
        </FormModal>
      )}
      {deleting && (
        <ConfirmDelete
          what={deleting.name}
          onCancel={() => setDeleting(null)}
          onConfirm={() => run(async () => { await sourcesRepo.remove(deleting.id); setDeleting(null); })}
        />
      )}
    </>
  );
}
