import { useState } from 'react';
import { Modal } from '@/components/common';
import type { Group } from '@/models';

type Props = {
  groups: Group[];
  currentGroupId: string;
  sending: boolean;
  onConfirm: (groups: Group[]) => void;
  onClose: () => void;
};

export function SendGroupsModal({ groups, currentGroupId, sending, onConfirm, onClose }: Props) {
  const [all, setAll] = useState(false);
  const [selected, setSelected] = useState<Set<string>>(() => new Set(currentGroupId ? [currentGroupId] : []));
  const chosen = all ? groups : groups.filter((g) => selected.has(g.id));
  const toggle = (id: string) =>
    setSelected((prev) => {
      const next = new Set(prev);
      if (!next.delete(id)) next.add(id);
      return next;
    });

  return (
    <Modal
      title="Enviar reporte"
      onClose={onClose}
      footer={
        <>
          <button type="button" className="btn btn-secondary" onClick={onClose}>Cancelar</button>
          <button type="button" className="btn btn-primary" disabled={sending || chosen.length === 0} onClick={() => onConfirm(chosen)}>
            {sending ? 'Enviando…' : `Enviar${chosen.length > 0 ? ` (${chosen.length})` : ''}`}
          </button>
        </>
      }
    >
      <p>Elegí a qué grupos querés volver a enviar el reporte.</p>
      <div className="send-options" role="radiogroup" aria-label="Alcance del envío">
        <label className="send-option">
          <input type="radio" name="send-scope" checked={all} onChange={() => setAll(true)} />
          <span>Todos los grupos <span className="muted">({groups.length})</span></span>
        </label>
        <label className="send-option">
          <input type="radio" name="send-scope" checked={!all} onChange={() => setAll(false)} />
          <span>Elegir grupos</span>
        </label>
      </div>
      <fieldset className="send-groups" disabled={all} aria-label="Grupos">
        {groups.map((g) => (
          <label key={g.id} className="send-option">
            <input type="checkbox" checked={all || selected.has(g.id)} onChange={() => toggle(g.id)} />
            <span>{g.name}</span>
          </label>
        ))}
      </fieldset>
    </Modal>
  );
}
