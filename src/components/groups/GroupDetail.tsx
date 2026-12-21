import { useState } from 'react';
import { groupsRepo, usersRepo } from '@/api';
import { ErrorBanner, Field, PageHeader, Switch, Toggle } from '@/components/common';
import { DAYS } from '@/constants';
import { errorMessage, useAsyncList } from '@/hooks';
import type { Day, Frequency, Group, ReportFormat } from '@/models';
import { isGroupValid, isTimeValid, newGroup } from '@/schemas';
import { CriteriaTab } from './CriteriaTab';
import { FORMAT_LABEL, GroupPreview } from './GroupPreview';
import { MembersTab } from './MembersTab';

const OUTPUT_CHANNELS = ['WhatsApp', 'Email', 'App'];

type Tab = 'general' | 'delivery' | 'members' | 'criteria' | 'format';
const TABS: [Tab, string][] = [
  ['general', 'General'],
  ['delivery', 'Envío'],
  ['members', 'Miembros'],
  ['criteria', 'Criterios de análisis'],
  ['format', 'Formato'],
];

interface Props {
  group: Group | null;
  countryId: string;
  onClose: () => void;
  onCreated: (id: string) => void;
}

export function GroupDetail({ group, countryId, onClose, onCreated }: Props) {
  const [tab, setTab] = useState<Tab>('general');
  const [form, setForm] = useState<Omit<Group, 'id'>>(() => {
    if (!group) return newGroup(countryId);
    const { id: _id, ...rest } = group;
    return rest;
  });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);
  const users = useAsyncList(() => usersRepo.list());
  const reviewers = users.items.filter((u) => u.isActive && (u.role === 'Reviewer' || u.role === 'Admin'));
  const set = <K extends keyof Group>(k: K, v: Group[K]) => { setForm((f) => ({ ...f, [k]: v })); setSaved(false); };

  const timeOk = isTimeValid(form.executionTime);
  const valid = isGroupValid(form);

  const save = async () => {
    setSaving(true);
    try {
      setError(null);
      if (group) {
        await groupsRepo.update(group.id, form);
        setSaved(true);
      } else {
        const created = await groupsRepo.create(form);
        onCreated(created.id);
      }
    } catch (e) {
      setError(errorMessage(e));
    } finally {
      setSaving(false);
    }
  };

  const toggleDay = (d: Day) => set('executionDays', form.executionDays.includes(d) ? form.executionDays.filter((x) => x !== d) : DAYS.filter((x) => x === d || form.executionDays.includes(x)));

  return (
    <>
      <PageHeader
        title={group ? form.name || group.name : 'Nuevo grupo'}
        subtitle="Configuración del grupo"
        action={<button type="button" className="btn btn-secondary" onClick={onClose}>← Volver a grupos</button>}
      />
      <div className="tabs" role="tablist">
        {TABS.map(([k, label]) => (
          <button key={k} type="button" role="tab" aria-selected={tab === k} className={`tab${tab === k ? ' tab-active' : ''}`} disabled={!group && (k === 'members' || k === 'criteria')} onClick={() => setTab(k)}>
            {label}
          </button>
        ))}
      </div>
      <ErrorBanner message={error} />

      {tab === 'general' && (
        <div className="form-panel">
          <Field label="Nombre *"><input value={form.name} onChange={(e) => set('name', e.target.value)} /></Field>
          <Field label="Descripción"><textarea rows={3} value={form.description} onChange={(e) => set('description', e.target.value)} /></Field>
          <Toggle checked={form.isActive} onChange={(v) => set('isActive', v)} label="Habilitado" />
        </div>
      )}

      {tab === 'delivery' && (
        <div className="form-panel">
          <Field label="Frecuencia">
            <select value={form.frequency} onChange={(e) => set('frequency', e.target.value as Frequency)}>
              <option value="Daily">Diaria</option>
              <option value="Weekly">Semanal</option>
              <option value="Custom">Personalizada</option>
            </select>
          </Field>
          <Field label="Días">
            <div className="chips">
              {DAYS.map((d) => (
                <button key={d} type="button" aria-pressed={form.executionDays.includes(d)} className={`chip${form.executionDays.includes(d) ? ' chip-on' : ''}`} onClick={() => toggleDay(d)}>{d}</button>
              ))}
            </div>
          </Field>
          <Field label="Hora (HH:mm)" hint={!timeOk ? 'Formato inválido. Ej.: 07:00' : undefined}>
            <input value={form.executionTime} onChange={(e) => set('executionTime', e.target.value)} />
          </Field>
          <Field label="Canales de salida" hint="Este grupo se envía por correo. WhatsApp y App: próximamente.">
            <div className="check-row">
              {OUTPUT_CHANNELS.map((c) => (
                <label key={c} className="check">
                  <input type="checkbox" disabled checked={c === 'Email' && form.distributionChannel !== 'Teams'} readOnly />
                  <span>{c}</span>
                </label>
              ))}
            </div>
          </Field>
          <Field label="Máximo de correos por día" hint="Cantidad máxima de correos que recibe cada destinatario por día, sumando reportes programados y alertas inmediatas.">
            <input type="number" min={1} max={100} value={form.maxEmailsPerDay} onChange={(e) => set('maxEmailsPerDay', Math.min(100, Math.max(0, Math.floor(Number(e.target.value)))))} />
          </Field>
          <Switch checked={form.requiresHumanReview} onChange={(v) => { set('requiresHumanReview', v); if (!v) set('reviewerId', null); }} label="Requiere revisión humana" />
          {form.requiresHumanReview && (
            <Field label="Revisor *">
              <select value={form.reviewerId ?? ''} onChange={(e) => set('reviewerId', e.target.value || null)}>
                <option value="">Seleccionar…</option>
                {reviewers.map((u) => <option key={u.id} value={u.id}>{u.displayName}</option>)}
              </select>
            </Field>
          )}
        </div>
      )}

      {tab === 'members' && group && <MembersTab groupId={group.id} />}
      {tab === 'criteria' && group && <CriteriaTab groupId={group.id} />}

      {tab === 'format' && (
        <div className="split">
          <div className="form-panel">
            <Field label="Formato de reporte">
              <select value={form.reportFormat} onChange={(e) => set('reportFormat', e.target.value as ReportFormat)}>
                {Object.entries(FORMAT_LABEL).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
              </select>
            </Field>
            <Field label="Cantidad máxima de noticias">
              <input type="number" min={1} value={form.maxNews} onChange={(e) => set('maxNews', Math.max(0, Math.floor(Number(e.target.value))))} />
            </Field>
            <Toggle checked={form.showSummary} onChange={(v) => set('showSummary', v)} label="Resumen" />
            <Toggle checked={form.showRelevance} onChange={(v) => set('showRelevance', v)} label="Relevancia" />
            <Toggle checked={form.showDateAndSource} onChange={(v) => set('showDateAndSource', v)} label="Fecha y medio" />
            <Toggle checked={form.showLink} onChange={(v) => set('showLink', v)} label="Enlace" />
            <Toggle checked={form.showImplications} onChange={(v) => set('showImplications', v)} label="Implicancias" />
          </div>
          <GroupPreview form={form} />
        </div>
      )}

      {(tab === 'general' || tab === 'delivery' || tab === 'format') && (
        <div className="save-bar">
          <button type="button" className="btn btn-primary" disabled={!valid || saving} onClick={save}>{group ? 'Guardar cambios' : 'Crear grupo'}</button>
          {saved && <span className="ok-text">Cambios guardados</span>}
        </div>
      )}
    </>
  );
}
