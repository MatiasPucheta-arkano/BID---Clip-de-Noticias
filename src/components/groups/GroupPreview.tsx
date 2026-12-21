import type { Group, NewEntity, ReportFormat } from '@/models';

export const FORMAT_LABEL: Record<ReportFormat, string> = { A: 'A – Boletín', B: 'B – Titulares', C: 'C – Informe por secciones', D: 'D – Tarjetas' };

export function GroupPreview({ form }: { form: NewEntity<Group> }) {
  const n = Math.min(form.maxNews, 3);
  const items = Array.from({ length: n }, (_, i) => i);
  return (
    <div className="preview" aria-label="Vista previa">
      <div className="preview-title">Vista previa · {FORMAT_LABEL[form.reportFormat]}</div>
      <div className={form.reportFormat === 'D' ? 'preview-cards' : ''}>
        {items.map((i) => (
          <div key={i} className={`preview-item${i === 0 && form.reportFormat !== 'B' ? ' preview-item-first' : ''}`}>
            <div className="strong">{form.reportFormat === 'B' ? `${i + 1}. ` : ''}Título de la noticia de ejemplo</div>
            {form.showDateAndSource && form.reportFormat !== 'C' && <div className="muted small">Medio de ejemplo · 26/11/2026</div>}
            {form.showSummary && form.reportFormat !== 'B' && <div className="small">Resumen breve de la noticia generado por IA.</div>}
            {form.showRelevance && form.reportFormat !== 'B' && <div className="small muted">Por qué es relevante: coincide con los criterios del grupo.</div>}
            {form.showImplications && <div className="small muted">Implicancia: impacto esperado en la operación.</div>}
            {form.showLink && <a className="small" href="#preview" onClick={(e) => e.preventDefault()}>Ver nota</a>}
          </div>
        ))}
        {n === 0 && <div className="muted small">Sin noticias configuradas.</div>}
      </div>
    </div>
  );
}
