import { usersRepo } from '@/api';
import { ConfirmDelete, FormModal, RowActions } from '@/components/abm';
import { ActiveBadge, Badge, ErrorBanner, Field, PageHeader, Toggle } from '@/components/common';
import { useApp } from '@/context/AppContext';
import { useAbm, useAsyncList } from '@/hooks';
import type { ApplicationUser, Role } from '@/models';
import { emptyUser, isUserValid } from '@/schemas';
import { usersService } from '@/services';

const ROLE_LABEL: Record<Role, string> = { Admin: 'Admin', Reviewer: 'Revisor', User: 'Usuario' };

export default function UsersPage() {
  const { refreshUsers, country } = useApp();
  const { items, loading, error, setError, reload } = useAsyncList(
    () => (country ? usersService.listByCountry(country.id) : Promise.resolve([])),
    [country?.id],
  );
  const { editing, form, setForm, deleting, setDeleting, run, open, close } = useAbm<ApplicationUser, Omit<ApplicationUser, 'id'>>({
    empty: emptyUser,
    toForm: ({ id: _id, ...rest }) => rest,
    setError,
    onChanged: () => { reload(); refreshUsers(); },
  });

  const save = () =>
    run(async () => {
      if (editing === 'new') await usersRepo.create(form);
      else if (editing) await usersRepo.update(editing.id, form);
      close();
    });

  return (
    <>
      <PageHeader
        title="Usuarios registrados en Uruguay"
        action={<button type="button" className="btn btn-primary" onClick={() => open('new')}>+ Agregar usuario</button>}
      />
      <ErrorBanner message={error} />
      <table className="table">
        <thead><tr><th>Nombre</th><th>Correo</th><th>Rol</th><th>Estado</th><th /></tr></thead>
        <tbody>
          {items.map((u) => (
            <tr key={u.id}>
              <td className="strong">{u.displayName}</td>
              <td>{u.email}</td>
              <td><Badge tone={u.role === 'Admin' ? 'primary' : 'neutral'}>{ROLE_LABEL[u.role]}</Badge></td>
              <td><ActiveBadge active={u.isActive} /></td>
              <RowActions
                isActive={u.isActive}
                onEdit={() => open(u)}
                onToggle={() => run(() => usersRepo.update(u.id, { isActive: !u.isActive }))}
                onDelete={() => setDeleting(u)}
              />
            </tr>
          ))}
          {!loading && items.length === 0 && <tr><td colSpan={5} className="empty">No hay usuarios.</td></tr>}
        </tbody>
      </table>
      {loading && <p className="muted">Cargando…</p>}

      {editing && (
        <FormModal title={editing === 'new' ? 'Agregar usuario' : 'Editar usuario'} valid={isUserValid(form)} onSave={save} onClose={close}>
          {/* TODO: reemplazar la carga manual por búsqueda en Entra ID (Office365Users / Graph). */}
          <Field label="Nombre *"><input value={form.displayName} onChange={(e) => setForm({ ...form, displayName: e.target.value })} /></Field>
          <Field label="Correo *"><input type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} /></Field>
          <Field label="Entra Object ID"><input value={form.entraObjectId} onChange={(e) => setForm({ ...form, entraObjectId: e.target.value })} /></Field>
          <Field label="Rol">
            <select value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value as Role })}>
              <option value="Admin">Admin</option>
              <option value="Reviewer">Revisor</option>
              <option value="User">Usuario</option>
            </select>
          </Field>
          <Toggle checked={form.isActive} onChange={(v) => setForm({ ...form, isActive: v })} label="Habilitado" />
        </FormModal>
      )}
      {deleting && (
        <ConfirmDelete
          what={deleting.displayName}
          onCancel={() => setDeleting(null)}
          onConfirm={() => run(async () => { await usersRepo.remove(deleting.id); setDeleting(null); })}
        />
      )}
    </>
  );
}
