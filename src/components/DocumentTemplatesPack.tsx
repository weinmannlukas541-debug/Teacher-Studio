import React, { useMemo, useState } from 'react';
import {
  ArrowRight,
  Eye,
  FileEdit,
  FileText,
  Printer,
  Search,
  X,
} from 'lucide-react';
import { DocumentProject } from '../types/studio';
import {
  DOCUMENT_TEMPLATE_CATEGORIES,
  DOCUMENT_TEMPLATES,
  DocumentTemplateCategory,
  DocumentTemplateItem,
  printDocumentTemplate,
} from '../data/documentTemplates';

interface DocumentTemplatesPackProps {
  teacherName: string;
  schoolName: string;
  onInstantiateDocument: (doc: DocumentProject) => void;
  externalQuery?: string;
}

function buildPreviewSrcDoc(doc: DocumentProject): string {
  const landscape = doc.orientation === 'landscape';
  const m = doc.marginsMm;
  const borderCss =
    doc.borderStyle === 'double'
      ? `border: 4pt double ${doc.accentColor || '#334155'}; padding: 6mm;`
      : doc.borderStyle === 'thin'
        ? `border: 1pt solid ${doc.accentColor || '#334155'}; padding: 6mm;`
        : '';
  const body = doc.pages.map((p) => p.html).join('<hr/>');
  return `<!doctype html>
<html lang="de">
<head>
<meta charset="utf-8" />
<style>
  * { box-sizing: border-box; }
  html, body {
    margin: 0; padding: 14px;
    background: #e2e8f0;
    font-family: "Inter", -apple-system, BlinkMacSystemFont, Arial, sans-serif;
    color: #0f172a; font-size: 10pt; line-height: 1.45;
    display: flex; justify-content: center;
  }
  .sheet {
    width: ${landscape ? '297mm' : '210mm'};
    min-height: ${landscape ? '200mm' : '285mm'};
    background: #ffffff;
    box-shadow: 0 10px 30px rgba(15, 23, 42, 0.16);
    padding: ${m.top}mm ${m.right}mm ${m.bottom}mm ${m.left}mm;
    display: flex; flex-direction: column; justify-content: space-between;
  }
  .inner { flex: 1; ${borderCss} }
  .footer {
    margin-top: 4mm; padding-top: 2mm;
    border-top: 0.6pt solid #cbd5e1;
    display: flex; justify-content: space-between;
    font-size: 7.5pt; color: #64748b;
  }
</style>
</head>
<body>
  <div class="sheet">
    <div class="inner">${body}</div>
    ${
      doc.headerStyle !== 'plain'
        ? `<div class="footer"><span>${doc.headerText.replace(/</g, '&lt;')}</span><span>${doc.footerText.replace(/</g, '&lt;')}</span></div>`
        : ''
    }
  </div>
</body>
</html>`;
}

export const DocumentTemplatesPack: React.FC<DocumentTemplatesPackProps> = ({
  teacherName,
  schoolName,
  onInstantiateDocument,
  externalQuery = '',
}) => {
  const [category, setCategory] = useState<'Alle' | DocumentTemplateCategory>('Alle');
  const [localQuery, setLocalQuery] = useState('');
  const [previewTpl, setPreviewTpl] = useState<DocumentTemplateItem | null>(null);

  const combinedQuery = (localQuery || externalQuery).trim().toLowerCase();

  const filtered = useMemo(() => {
    return DOCUMENT_TEMPLATES.filter((tpl) => {
      if (category !== 'Alle' && tpl.category !== category) return false;
      if (!combinedQuery) return true;
      return (
        tpl.title.toLowerCase().includes(combinedQuery) ||
        tpl.description.toLowerCase().includes(combinedQuery) ||
        tpl.category.toLowerCase().includes(combinedQuery) ||
        tpl.tags.some((t) => t.toLowerCase().includes(combinedQuery))
      );
    });
  }, [category, combinedQuery]);

  const previewDoc = useMemo(
    () => (previewTpl ? previewTpl.buildDocument(teacherName, schoolName) : null),
    [previewTpl, teacherName, schoolName]
  );

  return (
    <div className="space-y-5">
      {/* Intro Banner */}
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-slate-200 bg-white px-5 py-4 dark:border-slate-800 dark:bg-[#141720]">
        <div className="flex items-center gap-3">
          <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-sky-600 text-white">
            <FileText className="h-5 w-5" />
          </span>
          <div>
            <h2 className="font-display text-lg font-semibold text-slate-900 dark:text-white">
              Dokument-Vorlagen ({DOCUMENT_TEMPLATES.length})
            </h2>
            <p className="text-xs text-slate-500">
              Fertige Elternbriefe, Ausflugsinfos, Präsentationsvorbereitung, Feedbackbögen &amp; Protokolle — direkt drucken oder im Dokument-Editor anpassen.
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 dark:border-slate-700 dark:bg-slate-900">
          <Search className="h-3.5 w-3.5 text-slate-400" />
          <input
            value={localQuery}
            onChange={(e) => setLocalQuery(e.target.value)}
            placeholder="Elternbrief, Referat, Karteikarten…"
            className="w-52 bg-transparent text-xs outline-none"
          />
        </div>
      </div>

      {/* Category Filter Tabs */}
      <div className="flex flex-wrap gap-1.5">
        {DOCUMENT_TEMPLATE_CATEGORIES.map((cat) => {
          const count =
            cat === 'Alle'
              ? DOCUMENT_TEMPLATES.length
              : DOCUMENT_TEMPLATES.filter((t) => t.category === cat).length;
          const active = category === cat;
          return (
            <button
              key={cat}
              type="button"
              onClick={() => setCategory(cat)}
              className={`rounded-lg px-3 py-1.5 text-xs font-medium transition-colors ${
                active
                  ? 'bg-[var(--accent)] text-white'
                  : 'border border-slate-200 bg-white text-slate-700 hover:border-slate-300 dark:border-slate-800 dark:bg-[#141720] dark:text-slate-300'
              }`}
            >
              {cat} ({count})
            </button>
          );
        })}
      </div>

      {/* Grid */}
      {filtered.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 p-10 text-center text-sm text-slate-500 dark:border-slate-700">
          Keine Dokument-Vorlagen gefunden.
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
          {filtered.map((tpl) => (
            <div
              key={tpl.id}
              className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 transition-all hover:border-slate-300 hover:shadow-md dark:border-slate-800 dark:bg-[#141720]"
              style={{ borderTopWidth: 4, borderTopColor: tpl.accentHex }}
            >
              <div>
                <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] font-semibold">
                  <span style={{ color: tpl.accentHex }}>{tpl.category}</span>
                  <div className="flex flex-wrap gap-1">
                    {tpl.tags.map((tag) => (
                      <span
                        key={tag}
                        className="rounded bg-slate-100 px-1.5 py-0.5 text-[10px] font-medium text-slate-600 dark:bg-slate-800 dark:text-slate-300"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                </div>
                <h3 className="font-display mt-2 text-base font-semibold text-slate-900 dark:text-white">
                  {tpl.title}
                </h3>
                <p className="mt-1.5 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                  {tpl.description}
                </p>
              </div>

              <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-slate-100 pt-3 dark:border-slate-800">
                <button
                  type="button"
                  onClick={() => setPreviewTpl(tpl)}
                  className="inline-flex items-center gap-1 rounded-xl border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 transition-colors hover:border-[var(--accent)] hover:text-[var(--accent)] dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
                >
                  <Eye className="h-3.5 w-3.5" />
                  Vorschau
                </button>
                <button
                  type="button"
                  onClick={() =>
                    printDocumentTemplate(tpl.buildDocument(teacherName, schoolName))
                  }
                  className="inline-flex items-center gap-1 rounded-xl border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-700 transition-colors hover:border-[var(--accent)] hover:text-[var(--accent)] dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
                >
                  <Printer className="h-3.5 w-3.5" />
                  Drucken
                </button>
                <button
                  type="button"
                  onClick={() =>
                    onInstantiateDocument(tpl.buildDocument(teacherName, schoolName))
                  }
                  className="ml-auto inline-flex items-center gap-1 rounded-xl bg-[var(--accent-soft)] px-3 py-1.5 text-xs font-semibold text-[var(--accent)] transition-colors hover:bg-[var(--accent)] hover:text-white"
                >
                  <FileEdit className="h-3.5 w-3.5" />
                  Öffnen
                  <ArrowRight className="h-3 w-3" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Sandboxed A4 Preview Modal */}
      {previewTpl && previewDoc && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/65 p-4 backdrop-blur-xs"
          onClick={() => setPreviewTpl(null)}
        >
          <div
            className="flex h-[90vh] w-full max-w-5xl flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl dark:border-slate-800 dark:bg-[#141720]"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 px-5 py-3 dark:border-slate-800">
              <div>
                <div className="text-[11px] font-semibold" style={{ color: previewTpl.accentHex }}>
                  {previewTpl.category} · {previewTpl.orientation === 'landscape' ? 'DIN A4 Querformat' : 'DIN A4 Hochformat'}
                </div>
                <h3 className="font-display text-base font-semibold text-slate-900 dark:text-white">
                  {previewTpl.title}
                </h3>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => printDocumentTemplate(previewDoc)}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:border-[var(--accent)] hover:text-[var(--accent)] dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
                >
                  <Printer className="h-3.5 w-3.5" />
                  Drucken
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onInstantiateDocument(previewDoc);
                    setPreviewTpl(null);
                  }}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-[var(--accent)] px-3.5 py-1.5 text-xs font-semibold text-white hover:opacity-90"
                >
                  <FileEdit className="h-3.5 w-3.5" />
                  Im Dokument-Editor bearbeiten
                </button>
                <button
                  type="button"
                  onClick={() => setPreviewTpl(null)}
                  className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-800"
                  aria-label="Vorschau schließen"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>
            </div>
            <iframe
              title={`Vorschau: ${previewTpl.title}`}
              sandbox=""
              srcDoc={buildPreviewSrcDoc(previewDoc)}
              className="w-full flex-1 bg-slate-200"
            />
          </div>
        </div>
      )}
    </div>
  );
};
