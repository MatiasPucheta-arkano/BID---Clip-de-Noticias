import { countriesRepo, groupsRepo, sourcesRepo } from '@/api';
import { ConfirmDelete, FormModal, RowActions } from '@/components/abm';
import { ActiveBadge, ErrorBanner, Field, PageHeader, Toggle } from '@/components/common';
import { useApp } from '@/context/AppContext';
import { useAbm, useAsyncList } from '@/hooks';
import type { Country } from '@/models';
import { emptyCountry, isCountryValid } from '@/schemas';

export default function CountriesPage() {
  const { refreshCountries } = useApp();
  const { items, loading, error, setError, reload } = useAsyncList(async () => {
    const [countries, sources, groups] = await Promise.all([countriesRepo.list(), sourcesRepo.list(), groupsRepo.list()]);
    return countries.map((c) => ({
      ...c,
      sourceCount: sources.filter((s) => s.countryId === c.id).length,
      groupCount: groups.filter((g) => g.countryId === c.id).length,
    }));
  });
  const { editing, form, setForm, deleting, setDeleting, run, open, close } = useAbm<Country, Omit<Country, 'id'>>({
    empty: emptyCountry,
    toForm: ({ id: _id, ...rest }) => rest,
    setError,
    onChanged: () => { reload(); refreshCountries(); },
  });

  const save = () =>
    run(async () => {
      if (editing === 'new') await countriesRepo.create(form);
      else if (editing) await countriesRepo.update(editing.id, form);
      close();
    });

  return (
    <>
      <PageHeader
        title="Países"
        subtitle="Cada país es un espacio independiente con sus fuentes, grupos y reportes."
        action={<button type="button" className="btn btn-primary" onClick={() => open('new')}>+ Agregar país</button>}
      />
      <ErrorBanner message={error} />
      <table className="table">
        <thead>
          <tr><th>País</th><th>Representación</th><th>Zona horaria</th><th>Fuentes</th><th>Grupos</th><th>Estado</th><th /></tr>
        </thead>
        <tbody>
          {items.map((c) => (
            <tr key={c.id}>
              <td className="strong">{c.name}</td>
              <td>{c.representation}</td>
              <td>{c.timeZone}</td>
              <td>{c.sourceCount}</td>
              <td>{c.groupCount}</td>
              <td><ActiveBadge active={c.isActive} /></td>
              <RowActions
                isActive={c.isActive}
                onEdit={() => open(c)}
                onToggle={() => run(() => countriesRepo.update(c.id, { isActive: !c.isActive }))}
                onDelete={() => setDeleting(c)}
              />
            </tr>
          ))}
          {!loading && items.length === 0 && <tr><td colSpan={7} className="empty">No hay países configurados.</td></tr>}
        </tbody>
      </table>
      {loading && <p className="muted">Cargando…</p>}

      {editing && (
        <FormModal title={editing === 'new' ? 'Agregar país' : 'Editar país'} valid={isCountryValid(form)} onSave={save} onClose={close}>
          <Field label="Nombre *"><input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} /></Field>
          <Field label="Representación"><input value={form.representation} onChange={(e) => setForm({ ...form, representation: e.target.value })} /></Field>
          <Field label="Zona horaria" hint="Ej.: America/Argentina/Buenos_Aires"><input value={form.timeZone} onChange={(e) => setForm({ ...form, timeZone: e.target.value })} /></Field>
          <Toggle checked={form.isActive} onChange={(v) => setForm({ ...form, isActive: v })} label="Habilitado" />
        </FormModal>
      )}
      {deleting && (
        <ConfirmDelete
          what={deleting.name}
          onCancel={() => setDeleting(null)}
          onConfirm={() => run(async () => { await countriesRepo.remove(deleting.id); setDeleting(null); })}
        />
      )}
    </>
  );
}
