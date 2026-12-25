import { DocumentProject, ExamProject, WorksheetProject } from '../types/studio';
import { MATH_BOOKS, LearningBook } from '../data/mathBooks';
import { LANGUAGE_BOOKS } from '../data/languageBooks';
import { EXTRA_LANGUAGE_BOOKS } from '../data/extraLanguageBooks';
import { SCIENCE_AND_HUMANITIES_BOOKS } from '../data/scienceAndHumanitiesBooks';
import { ALL_WORKBOOKS, getWorkbookCoverSvg } from '../data/workbooks';
import { SEXED_DIAGRAMS_HEALTH, SEXED_DIAGRAMS_PUBERTY } from '../data/sexEdDiagrams';
import { BoardPage } from '../types/classroomBoard';

export const ALL_CLASSROOM_BOOKS: LearningBook[] = [
  ...MATH_BOOKS,
  ...LANGUAGE_BOOKS,
  ...EXTRA_LANGUAGE_BOOKS,
  ...SCIENCE_AND_HUMANITIES_BOOKS,
];

function escapeHtml(s: string): string {
  return String(s || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function getSexEdDiagramSvg(id: string): string {
  const found = [...SEXED_DIAGRAMS_PUBERTY, ...SEXED_DIAGRAMS_HEALTH].find((d) => d.id === id);
  return found ? found.renderSvg(false, false) : '';
}

export function resolveBoardBackgroundHtml(
  page: BoardPage,
  data: {
    worksheets: WorksheetProject[];
    documents: DocumentProject[];
    exams: ExamProject[];
    schoolName?: string;
  }
): { html: string; darkBg: boolean } {
  if (page.sourceKind === 'paper') {
    return {
      html: '',
      darkBg: page.paper === 'chalkGreen' || page.paper === 'darkSlate',
    };
  }

  if (page.sourceKind === 'image' && page.imageDataUrl) {
    return {
      html: `<img src="${page.imageDataUrl}" alt="${escapeHtml(page.title)}" style="width:100%;height:100%;object-fit:contain;display:block;user-select:none;pointer-events:none;" />`,
      darkBg: false,
    };
  }

  const refId = page.sourceRef?.itemId;
  if (!refId) return { html: '', darkBg: false };

  /* ---- WORKSHEET ---- */
  if (page.sourceKind === 'worksheet') {
    const ws = data.worksheets.find((w) => w.id === refId);
    if (!ws) {
      return { html: `<div style="padding:36px;color:#64748b;font-size:15px">Arbeitsblatt nicht mehr gefunden.</div>`, darkBg: false };
    }
    const pageNum = page.sourceRef?.extraIndex ?? 1;
    const elems = ws.elements
      .filter((el) => (el.page || 1) === pageNum)
      .map((el) => {
        if (el.type === 'title' || el.type === 'headerBanner') {
          return `<div style="margin-bottom:12px;border-bottom:2px solid #1d4ed8;padding-bottom:8px">
            <div style="font-size:11px;font-weight:700;color:#1d4ed8;text-transform:uppercase">${escapeHtml(ws.subject)} · ${escapeHtml(ws.gradeLevel)}</div>
            <div style="font-size:24px;font-weight:800;color:#0f172a;margin-top:2px">${escapeHtml(el.title || el.content || ws.title)}</div>
          </div>`;
        }
        if (el.type === 'nameDate') {
          return `<div style="display:flex;gap:24px;margin-bottom:14px;font-size:13px;color:#475569">
            <div style="flex:1;border-bottom:1px solid #94a3b8;padding-bottom:4px">Name:</div>
            <div style="width:150px;border-bottom:1px solid #94a3b8;padding-bottom:4px">Datum:</div>
          </div>`;
        }
        if (el.type === 'infoBox') {
          return `<div style="margin-bottom:14px;border:1.5px solid #0284c7;background:#f0f9ff;border-radius:10px;padding:12px 16px">
            ${el.title ? `<div style="font-weight:800;font-size:13px;color:#0369a1;margin-bottom:4px">${escapeHtml(el.title)}</div>` : ''}
            <div style="font-size:14px;line-height:1.55;color:#0f172a;white-space:pre-line">${escapeHtml(el.content)}</div>
          </div>`;
        }
        if (el.type === 'writingLines') {
          const cnt = Math.min(8, Math.max(2, el.lineCount || 4));
          return `<div style="margin:10px 0">${Array.from({ length: cnt })
            .map(() => `<div style="height:28px;border-bottom:1px solid #cbd5e1"></div>`)
            .join('')}</div>`;
        }
        if (el.type === 'gridBox' || el.type === 'calcBox') {
          return `<div style="margin:10px 0;height:110px;border:1px solid #94a3b8;border-radius:6px;background-image:linear-gradient(to right,#cbd5e1 1px,transparent 1px),linear-gradient(to bottom,#cbd5e1 1px,transparent 1px);background-size:20px 20px"></div>`;
        }
        if (el.type === 'multipleChoice' && el.options?.length) {
          return `<div style="margin-bottom:12px;padding:10px 14px;border:1px solid #e2e8f0;border-radius:8px">
            <div style="font-weight:700;font-size:14px;margin-bottom:6px">${el.taskNumber ? `${el.taskNumber}. ` : ''}${escapeHtml(el.title || el.content)}</div>
            <div style="display:grid;gap:6px;font-size:13px">${el.options
              .map((o) => `<div style="display:flex;align-items:center;gap:8px"><span style="width:14px;height:14px;border:1.5px solid #334155;border-radius:3px;display:inline-block"></span>${escapeHtml(o)}</div>`)
              .join('')}</div>
          </div>`;
        }
        if (el.type === 'table' && el.tableData?.length) {
          return `<table style="width:100%;border-collapse:collapse;margin:10px 0;font-size:13px">${el.tableData
            .map(
              (row, ri) =>
                `<tr>${row
                  .map(
                    (c) =>
                      `<${ri === 0 ? 'th' : 'td'} style="border:1px solid #94a3b8;padding:7px 10px;text-align:left;${ri === 0 ? 'background:#f1f5f9;font-weight:700' : 'height:32px'}">${escapeHtml(c)}</${ri === 0 ? 'th' : 'td'}>`
                  )
                  .join('')}</tr>`
            )
            .join('')}</table>`;
        }
        if (el.type === 'image' && el.imageUrl) {
          return `<div style="margin:12px 0;text-align:center"><img src="${el.imageUrl}" alt="" style="max-height:240px;max-width:100%;border-radius:8px;pointer-events:none" /></div>`;
        }
        return `<div style="margin-bottom:12px">
          ${el.title ? `<div style="font-weight:700;font-size:15px;color:#0f172a;margin-bottom:3px">${el.taskNumber ? `${el.taskNumber}. ` : ''}${escapeHtml(el.title)}</div>` : ''}
          ${el.content ? `<div style="font-size:14px;line-height:1.55;color:#1e293b;white-space:pre-line">${escapeHtml(el.content)}</div>` : ''}
        </div>`;
      })
      .join('');

    return {
      darkBg: false,
      html: `<div style="padding:36px 44px;color:#0f172a;font-family:'Plus Jakarta Sans',Arial,sans-serif">
        ${elems || `<h2 style="font-size:24px;font-weight:800;margin:0 0 8px">${escapeHtml(ws.title)}</h2><p style="color:#64748b">${escapeHtml(ws.subject)} · ${escapeHtml(ws.gradeLevel)}</p>`}
      </div>`,
    };
  }

  /* ---- DOCUMENT ---- */
  if (page.sourceKind === 'document') {
    const doc = data.documents.find((d) => d.id === refId);
    if (!doc) return { html: `<div style="padding:36px;color:#64748b">Dokument nicht gefunden.</div>`, darkBg: false };
    const pIdx = page.sourceRef?.extraIndex ?? 0;
    const content = doc.pages[pIdx]?.html || doc.pages[0]?.html || '';
    return {
      darkBg: false,
      html: `<div style="padding:40px 48px;color:#0f172a;font-family:'Plus Jakarta Sans',Arial,sans-serif;font-size:15px;line-height:1.6">
        <div style="font-size:11px;font-weight:700;color:#64748b;border-bottom:1px solid #cbd5e1;padding-bottom:6px;margin-bottom:18px;display:flex;justify-content:space-between">
          <span>${escapeHtml(doc.title)}</span>
          <span>Seite ${pIdx + 1} / ${doc.pages.length}</span>
        </div>
        <div>${content}</div>
      </div>`,
    };
  }

  /* ---- EXAM ---- */
  if (page.sourceKind === 'exam') {
    const ex = data.exams.find((x) => x.id === refId);
    if (!ex) return { html: `<div style="padding:36px;color:#64748b">Prüfung nicht gefunden.</div>`, darkBg: false };
    const tasks = ex.tasks
      .map(
        (t) => `<div style="margin-bottom:16px;padding:12px 14px;border:1px solid #cbd5e1;border-radius:8px">
          <div style="display:flex;justify-content:space-between;font-weight:700;font-size:14px;margin-bottom:4px">
            <span>Aufgabe ${t.number}: ${escapeHtml(t.title)}</span>
            <span style="color:#475569">${t.points} P.</span>
          </div>
          <div style="font-size:13.5px;line-height:1.5;color:#1e293b;white-space:pre-line">${escapeHtml(t.prompt)}</div>
          ${t.mcOptions?.length ? `<div style="margin-top:8px;display:grid;gap:4px;font-size:13px">${t.mcOptions.map((o) => `<div>☐ ${escapeHtml(o)}</div>`).join('')}</div>` : ''}
          ${t.answerLines > 0 ? `<div style="margin-top:8px">${Array.from({ length: Math.min(4, t.answerLines) }).map(() => `<div style="height:24px;border-bottom:1px solid #cbd5e1"></div>`).join('')}</div>` : ''}
        </div>`
      )
      .join('');
    return {
      darkBg: false,
      html: `<div style="padding:36px 44px;color:#0f172a;font-family:'Plus Jakarta Sans',Arial,sans-serif">
        <div style="border-bottom:2px solid #0f172a;padding-bottom:10px;margin-bottom:16px">
          <div style="font-size:11px;font-weight:700;color:#475569;text-transform:uppercase">${escapeHtml(ex.examType)} · ${escapeHtml(ex.subject)} · ${escapeHtml(ex.gradeLevel)}</div>
          <div style="font-size:24px;font-weight:800;margin-top:2px">${escapeHtml(ex.title)}</div>
        </div>
        ${ex.introText ? `<p style="font-size:13.5px;color:#334155;margin:0 0 14px">${escapeHtml(ex.introText)}</p>` : ''}
        ${tasks}
      </div>`,
    };
  }

  /* ---- BOOK CHAPTER ---- */
  if (page.sourceKind === 'bookChapter') {
    const book = ALL_CLASSROOM_BOOKS.find((b) => b.id === refId);
    if (!book) return { html: `<div style="padding:36px;color:#64748b">Buch nicht gefunden.</div>`, darkBg: false };
    const ch = book.chapters.find((c) => c.id === page.sourceRef?.subId) || book.chapters[0];
    if (!ch) return { html: '', darkBg: false };
    return {
      darkBg: false,
      html: `<div style="padding:34px 44px;color:#0f172a;font-family:'Plus Jakarta Sans',Arial,sans-serif">
        <div style="display:flex;justify-content:space-between;font-size:11px;font-weight:700;color:${book.accentHex};border-bottom:2px solid ${book.accentHex};padding-bottom:6px;margin-bottom:14px">
          <span>${escapeHtml(book.title)}</span>
          <span>Kapitel ${ch.number}</span>
        </div>
        <h2 style="font-size:26px;font-weight:800;margin:0 0 4px">${escapeHtml(ch.title)}</h2>
        <p style="font-size:14px;color:#475569;margin:0 0 14px">${escapeHtml(ch.subtitle)}</p>
        ${ch.explanation.map((p) => `<p style="font-size:14px;line-height:1.6;margin:0 0 10px;color:#1e293b">${escapeHtml(p)}</p>`).join('')}
        <div style="margin:14px 0;padding:12px 16px;border:1.5px solid ${book.accentHex};border-radius:10px;background:#f8fafc">
          <div style="font-weight:800;font-size:13px;color:${book.accentHex};margin-bottom:4px">${escapeHtml(ch.keyRule.heading)}</div>
          <div style="font-size:13.5px;line-height:1.5">${escapeHtml(ch.keyRule.text)}</div>
          ${ch.keyRule.formula ? `<div style="margin-top:8px;font-family:monospace;font-weight:700;font-size:14px;background:#fff;display:inline-block;padding:4px 10px;border-radius:6px;border:1px solid #cbd5e1">${escapeHtml(ch.keyRule.formula)}</div>` : ''}
        </div>
        <div style="margin-top:16px">
          <div style="font-size:13px;font-weight:800;border-bottom:1px solid #cbd5e1;padding-bottom:4px;margin-bottom:8px">Aufgaben fürs Heft</div>
          ${ch.exercises.slice(0, 4).map((e) => `<div style="font-size:13.5px;margin-bottom:8px"><strong>${escapeHtml(e.label)}</strong> (${escapeHtml(e.level)}) ${escapeHtml(e.prompt)}</div>`).join('')}
        </div>
      </div>`,
    };
  }

  /* ---- WORKBOOK COVER ---- */
  if (page.sourceKind === 'workbookCover') {
    const wb = ALL_WORKBOOKS.find((w) => w.id === refId);
    if (!wb) return { html: '', darkBg: false };
    const art = wb.coverImage
      ? `<img src="${wb.coverImage}" style="width:100%;height:100%;object-fit:cover;object-position:${wb.coverImagePosition || 'center'};transform:scale(${wb.coverImageScale || 1});display:block;pointer-events:none" />`
      : wb.coverSvgKey
      ? getWorkbookCoverSvg(wb.coverSvgKey, false)
      : '';
    return {
      darkBg: false,
      html: `<div style="display:flex;flex-direction:column;height:100%;font-family:'Plus Jakarta Sans',Arial,sans-serif">
        <div style="background:${wb.accentDarkHex};color:#fff;padding:12px 28px;display:flex;justify-content:space-between;font-size:12px;font-weight:700">
          <span>${escapeHtml(wb.seriesLabel)}</span>
          <span>${escapeHtml(wb.editionLabel)}</span>
        </div>
        <div style="background:${wb.accentHex};color:#fff;padding:28px 34px">
          <div style="display:flex;justify-content:space-between;align-items:center">
            <span style="font-size:13px;font-weight:700;letter-spacing:0.1em;text-transform:uppercase">Arbeitsheft</span>
            <span style="background:#fff;color:${wb.accentHex};padding:4px 12px;border-radius:6px;font-size:20px;font-weight:800">${escapeHtml(wb.bandNumber)}</span>
          </div>
          <div style="font-size:48px;font-weight:800;line-height:1.05;margin-top:8px">${escapeHtml(wb.title)}</div>
          <div style="font-size:16px;opacity:0.94;margin-top:6px">${escapeHtml(wb.subtitle)}</div>
        </div>
        <div style="flex:1;overflow:hidden;position:relative;background:#f1f5f9">${art}</div>
        <div style="background:#fff;padding:22px 34px;border-top:2px solid ${wb.accentHex}">
          <div style="font-size:13px;color:#475569;font-weight:600">${escapeHtml(data.schoolName || 'Meine Schule')} · ${escapeHtml(wb.gradeRange)} · ${escapeHtml(wb.badgeText)}</div>
        </div>
      </div>`,
    };
  }

  /* ---- WORKBOOK PAGE ---- */
  if (page.sourceKind === 'workbookPage') {
    const wb = ALL_WORKBOOKS.find((w) => w.id === refId);
    if (!wb) return { html: '', darkBg: false };
    const wp = wb.pages.find((p) => p.id === page.sourceRef?.subId) || wb.pages[0];
    if (!wp) return { html: '', darkBg: false };

    const diagram = wp.sexEdDiagramId
      ? `<div style="margin:12px 0;border:1px solid #cbd5e1;border-radius:8px;padding:8px;background:#fff">${getSexEdDiagramSvg(wp.sexEdDiagramId)}</div>`
      : '';

    const tasksHtml = wp.tasks
      .map((t) => {
        let body = '';
        if (t.kind === 'fillBlank') {
          const bank = t.wordBank?.length
            ? `<div style="border:1px dashed #64748b;border-radius:6px;padding:6px 10px;margin-bottom:8px;font-size:12px"><strong>Wortkasten:</strong> ${t.wordBank.map((w) => escapeHtml(w)).join(' · ')}</div>`
            : '';
          body = `${bank}${t.lines
            .map((l, i) => `<div style="font-size:14px;margin-bottom:10px">${String.fromCharCode(97 + i)}) ${escapeHtml(l.before)} <span style="display:inline-block;min-width:130px;border-bottom:1.5px solid #334155">&nbsp;</span> ${escapeHtml(l.after || '')}</div>`)
            .join('')}`;
        } else if (t.kind === 'calcGrid') {
          body = `<div style="display:grid;grid-template-columns:1fr 1fr;gap:14px">${t.problems
            .map((p) => `<div style="font-family:monospace;font-size:15px;font-weight:700">${escapeHtml(p.expr)} <span style="display:inline-block;min-width:90px;border-bottom:1.5px solid #334155">&nbsp;</span></div>`)
            .join('')}</div>`;
        } else if (t.kind === 'table') {
          body = `<table style="width:100%;border-collapse:collapse;font-size:13px"><thead><tr>${t.headers
            .map((h) => `<th style="border:1px solid #94a3b8;background:#f1f5f9;padding:6px 10px;text-align:left">${escapeHtml(h)}</th>`)
            .join('')}</tr></thead><tbody>${t.rows
            .map((r) => `<tr>${r.cells.map((c) => `<td style="border:1px solid #94a3b8;padding:8px 10px;height:36px">${escapeHtml(c)}</td>`).join('')}</tr>`)
            .join('')}</tbody></table>`;
        } else if (t.kind === 'multipleChoice') {
          body = t.items
            .map((it, i) => `<div style="margin-bottom:8px;font-size:13.5px"><strong>${String.fromCharCode(97 + i)})</strong> ${escapeHtml(it.question)}<div style="margin-top:4px;display:flex;gap:18px;flex-wrap:wrap">${it.options.map((o) => `<span>☐ ${escapeHtml(o)}</span>`).join('')}</div></div>`)
            .join('');
        } else if (t.kind === 'trueFalse') {
          body = t.items
            .map((it) => `<div style="display:flex;justify-content:space-between;border-bottom:1px solid #e2e8f0;padding:6px 0;font-size:13.5px"><span>${escapeHtml(it.statement)}</span><span style="white-space:nowrap;font-weight:700">☐ R &nbsp; ☐ F</span></div>`)
            .join('');
        } else if (t.kind === 'matching') {
          body = `<div style="display:grid;grid-template-columns:1.2fr 1fr;gap:18px;font-size:13.5px"><div>${t.leftItems
            .map((l, i) => `<div style="display:flex;justify-content:space-between;padding:5px 0;border-bottom:1px dotted #cbd5e1"><span>${i + 1}. ${escapeHtml(l)}</span><span style="width:32px;height:22px;border:1.5px solid #334155;display:inline-block"></span></div>`)
            .join('')}</div><div style="background:#f8fafc;border:1px solid #e2e8f0;border-radius:6px;padding:8px 12px">${t.rightItems.map((r) => `<div style="margin-bottom:4px">${escapeHtml(r)}</div>`).join('')}</div></div>`;
        } else if (t.kind === 'openLines') {
          body = `${t.starterPrompt ? `<div style="font-size:13.5px;font-weight:600;margin-bottom:6px">${escapeHtml(t.starterPrompt)}</div>` : ''}${Array.from({ length: Math.min(5, t.lineCount) })
            .map(() => `<div style="height:28px;border-bottom:1px solid #94a3b8"></div>`)
            .join('')}`;
        } else if (t.kind === 'drawingBox') {
          body = `<div style="height:${Math.min(180, t.heightPx)}px;border:1.5px solid #64748b;border-radius:8px;padding:8px;${t.grid ? 'background-image:linear-gradient(to right,#cbd5e1 1px,transparent 1px),linear-gradient(to bottom,#cbd5e1 1px,transparent 1px);background-size:20px 20px;' : ''}"><span style="font-size:11px;font-style:italic;color:#64748b">${escapeHtml(t.hint)}</span></div>`;
        }

        return `<div style="margin-bottom:18px">
          <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:4px">
            <div style="display:flex;align-items:center;gap:8px">
              <span style="background:${wb.accentHex};color:#fff;width:24px;height:24px;border-radius:6px;display:inline-flex;align-items:center;justify-content:center;font-weight:800;font-size:12px">${t.number}</span>
              <span style="font-weight:700;font-size:15px">${escapeHtml(t.title)}</span>
            </div>
            <span style="font-size:11.5px;color:#64748b">${t.points} P.</span>
          </div>
          <div style="font-size:12.5px;color:#475569;margin-bottom:6px">${escapeHtml(t.instruction)}</div>
          ${body}
        </div>`;
      })
      .join('');

    return {
      darkBg: false,
      html: `<div style="padding:32px 42px;color:#0f172a;font-family:'Plus Jakarta Sans',Arial,sans-serif">
        <div style="display:flex;justify-content:space-between;border-bottom:2px solid ${wb.accentHex};padding-bottom:6px;font-size:11.5px;color:#475569;margin-bottom:14px">
          <span style="color:${wb.accentHex};font-weight:700">${escapeHtml(wp.unitTag)}</span>
          <span>${escapeHtml(wb.title)} · Seite ${wp.pageNumber}</span>
        </div>
        <h2 style="font-size:24px;font-weight:800;margin:0 0 2px">${escapeHtml(wp.title)}</h2>
        <p style="font-size:13.5px;color:#475569;margin:0 0 12px">${escapeHtml(wp.subtitle)}</p>
        <div style="border:1.5px solid ${wb.accentHex};background:${wb.accentLightHex};border-radius:8px;padding:10px 14px;margin-bottom:16px">
          <div style="font-weight:800;font-size:12.5px;color:${wb.accentHex}">${escapeHtml(wp.merke.heading)}</div>
          <div style="font-size:13px;line-height:1.45">${escapeHtml(wp.merke.text)}</div>
          ${wp.merke.formula ? `<div style="margin-top:6px;font-family:monospace;font-weight:700;font-size:13px;background:#fff;display:inline-block;padding:2px 8px;border-radius:4px;border:1px solid #cbd5e1">${escapeHtml(wp.merke.formula)}</div>` : ''}
        </div>
        ${diagram}
        ${tasksHtml}
      </div>`,
    };
  }

  return { html: '', darkBg: false };
}
