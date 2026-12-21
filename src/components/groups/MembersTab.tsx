import { useState } from 'react';
import { membersRepo, usersRepo } from '@/api';
import { Field } from '@/components/common';
import { useAsyncList } from '@/hooks';

export function MembersTab({ groupId }: { groupId: string }) {
  const members = useAsyncList(() => membersRepo.list(groupId), [groupId]);
  const users = useAsyncList(() => usersRepo.list());
  const [q, setQ] = useState('');
  const memberIds = new Set(members.items.map((m) => m.userId));
  const term = q.trim().toLowerCase();
  const results = term
    ? users.items.filter((u) => u.isActive && !memberIds.has(u.id) && (u.displayName.toLowerCase().includes(term) || u.email.toLowerCase().includes(term)))
    : [];
  const name = (id: string) => users.items.find((u) => u.id === id);

  return (
    <div className="form-panel wide">
      <Field label="Agregar persona" hint="Buscá por nombre o correo.">
        <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Nombre o correo" />
      </Field>
      {term && (
        <ul className="list">
          {results.map((u) => (
            <li key={u.id}>
              <span>{u.displayName} <span className="muted">· {u.email}</span></span>
              <button type="button" className="link" onClick={async () => { await membersRepo.add(groupId, u.id); setQ(''); members.reload(); }}>Agregar</button>
            </li>
          ))}
          {results.length === 0 && <li className="muted">Sin resultados.</li>}
        </ul>
      )}
      <h3 className="section-title">Miembros ({members.items.length})</h3>
      <ul className="list">
        {members.items.map((m) => (
          <li key={m.id}>
            <span>{name(m.userId)?.displayName ?? <span className="muted">Usuario que ya no existe</span>} <span className="muted">· {name(m.userId)?.email}</span></span>
            <button type="button" className="link text-danger" onClick={async () => { await membersRepo.remove(m.id); members.reload(); }}>Quitar</button>
          </li>
        ))}
        {members.items.length === 0 && <li className="muted">Este grupo no tiene miembros.</li>}
      </ul>
    </div>
  );
}
