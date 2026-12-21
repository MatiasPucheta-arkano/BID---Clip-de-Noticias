import { useEffect, useState } from 'react';
import { criteriaRepo } from '@/api';
import { ErrorBanner, Field } from '@/components/common';
import { errorMessage } from '@/hooks';
import type { AnalysisCriteria, CriteriaInput } from '@/models';
import { emptyCriteria, isCriteriaValid, isUrlValid } from '@/schemas';
import { criteriaService } from '@/services';

export function CriteriaTab({ groupId }: { groupId: string }) {
  const [testUrl, setTestUrl] = useState('');
  const [test, setTest] = useState<ReturnType<typeof criteriaService.buildInstructionTest> | null>(null);
  const [active, setActive] = useState<AnalysisCriteria | null>(null);
  const [form, setForm] = useState<CriteriaInput>(emptyCriteria);
  const [error, setError] = useState<string | null>(null);
  const [msg, setMsg] = useState<string | null>(null);

  useEffect(() => {
    criteriaRepo.getActive(groupId).then((c) => {
      setActive(c);
      if (c) {
        const { id: _i, groupId: _g, version: _v, isActive: _a, ...rest } = c;
        setForm(rest);
      }
    });
  }, [groupId]);

  const set = (k: keyof CriteriaInput, v: string) => { setForm((f) => ({ ...f, [k]: v })); setMsg(null); };

  const save = async () => {
    try {
      setError(null);
      const created = await criteriaService.saveNewVersion(groupId, form);
      setActive(created);
      setMsg(`Se guardó la versión ${created.version}.`);
    } catch (e) {
      setError(errorMessage(e));
    }
  };

  return (
    <div className="form-panel wide">
      <p className="muted">{active ? `Versión activa: ${active.version}. Al guardar se crea una nueva versión y se conservan las anteriores.` : 'Este grupo todavía no tiene criterios.'}</p>
      <ErrorBanner message={error} />
      <Field label="Relevancia *" hint="Qué es relevante para el grupo."><textarea rows={4} value={form.relevancePrompt} onChange={(e) => set('relevancePrompt', e.target.value)} /></Field>
      <Field label="Criticidad" hint="Cuándo una noticia es crítica."><textarea rows={4} value={form.criticalityPrompt} onChange={(e) => set('criticalityPrompt', e.target.value)} /></Field>
      <Field label="Envío inmediato" hint="Qué noticias se envían en el momento."><textarea rows={4} value={form.immediateDeliveryPrompt} onChange={(e) => set('immediateDeliveryPrompt', e.target.value)} /></Field>
      <Field label="Temas"><textarea rows={3} value={form.topics} onChange={(e) => set('topics', e.target.value)} /></Field>
      <div className="save-bar">
        <button type="button" className="btn btn-primary" disabled={!isCriteriaValid(form)} onClick={save}>Guardar nueva versión</button>
        {msg && <span className="ok-text">{msg}</span>}
      </div>

      <h3>Probar instrucciones</h3>
      <p className="muted">Pegá la URL de una noticia para ver cómo se aplicaría la configuración actual, sin ejecutar el flujo.</p>
      <Field label="URL de la noticia" hint={testUrl && !isUrlValid(testUrl) ? 'Debe comenzar con http:// o https://' : undefined}>
        <input value={testUrl} onChange={(e) => { setTestUrl(e.target.value); setTest(null); }} />
      </Field>
      <div className="save-bar">
        <button type="button" className="btn btn-secondary" disabled={!isUrlValid(testUrl) || !isCriteriaValid(form)} onClick={() => setTest(criteriaService.buildInstructionTest(testUrl, form))}>Probar</button>
      </div>
      {test && (
        <div className="form-panel">
          <p className="muted">La respuesta del agente todavía no está conectada. Estas son las instrucciones que se le enviarían para <a href={test.url} target="_blank" rel="noreferrer">{test.url}</a>:</p>
          {test.instructions.map(([label, text]) => (
            <Field key={label} label={label}><textarea rows={3} readOnly value={text} /></Field>
          ))}
        </div>
      )}
    </div>
  );
}
