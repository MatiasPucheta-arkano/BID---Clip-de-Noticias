import type { ReactNode } from 'react';
import { Modal } from '../common';

export function ConfirmDelete({ what, onConfirm, onCancel }: { what: string; onConfirm: () => void; onCancel: () => void }) {
  return (
    <Modal
      title="Confirmar eliminación"
      onClose={onCancel}
      footer={
        <>
          <button type="button" className="btn btn-secondary" onClick={onCancel}>Cancelar</button>
          <button type="button" className="btn btn-secondary text-danger" onClick={onConfirm}>Eliminar</button>
        </>
      }
    >
      <p>¿Seguro que querés eliminar <strong>{what}</strong>? Esta acción no se puede deshacer.</p>
    </Modal>
  );
}

// Modal de alta/edición con botones Cancelar / Guardar.
export function FormModal({ title, valid, onSave, onClose, children }: { title: string; valid: boolean; onSave: () => void; onClose: () => void; children: ReactNode }) {
  return (
    <Modal
      title={title}
      onClose={onClose}
      footer={
        <>
          <button type="button" className="btn btn-secondary" onClick={onClose}>Cancelar</button>
          <button type="button" className="btn btn-primary" disabled={!valid} onClick={onSave}>Guardar</button>
        </>
      }
    >
      {children}
    </Modal>
  );
}

// Acciones estándar de una fila ABM: editar, habilitar/deshabilitar y eliminar.
export function RowActions({ isActive, onEdit, onToggle, onDelete, editLabel = 'Editar' }: { isActive: boolean; onEdit: () => void; onToggle: () => void; onDelete: () => void; editLabel?: string }) {
  return (
    <td className="actions">
      <button type="button" className="link" onClick={onEdit}>{editLabel}</button>
      <button type="button" className="link" onClick={onToggle}>{isActive ? 'Deshabilitar' : 'Habilitar'}</button>
      <button type="button" className="link text-danger" onClick={onDelete}>Eliminar</button>
    </td>
  );
}
