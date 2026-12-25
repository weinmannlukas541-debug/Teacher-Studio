import { SEXED_DIAGRAMS_HEALTH, SEXED_DIAGRAMS_PUBERTY } from '../data/sexEdDiagrams';
import { getWorkbookCoverSvg } from '../data/workbooks';
import {
  Workbook,
  WorkbookCustomMeta,
  WorkbookPage,
  WorkbookTask,
} from '../data/workbookTypes';
import { downloadHtmlAsPdf } from './htmlToPdf';

export type WorkbookPrintFormat = 'A4' | 'A5' | 'A5x2';

function escapeHtml(s: string): string {
  return String(s || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function getSexEdDiagramSvg(id: string, showLabels: boolean, grayscale: boolean): string {
  const found = [...SEXED_DIAGRAMS_PUBERTY, ...SEXED_DIAGRAMS_HEALTH].find((d) => d.id === id);
  return found ? found.renderSvg(showLabels, grayscale) : '';
}

function getPageTotalPoints(page: WorkbookPage): number {
  return page.tasks.reduce((sum, t) => sum + t.points, 0);
}

function renderTaskPrintHtml(
  task: WorkbookTask,
  accent: string,
  showSolutions: boolean,
  inkSaver: boolean
): string {
  const taskHead = `
    <div class="wb-task-head">
      <div class="wb-task-title-row">
        <span class="wb-task-num" style="background:${inkSaver ? '#fff' : accent};color:${inkSaver ? '#0f172a' : '#fff'};border:${inkSaver ? '1.2px solid #0f172a' : 'none'}">${task.number}</span>
        <span class="wb-task-title">${escapeHtml(task.title)}</span>
      </div>
      <span class="wb-task-meta">${escapeHtml(task.level)} · ${task.points} P.</span>
    </div>
    <p class="wb-task-instr">${escapeHtml(task.instruction)}</p>
  `;

  let body = '';

  if (task.kind === 'fillBlank') {
    const bank = task.wordBank?.length
      ? `<div class="wb-wordbank"><strong>Wortkasten:</strong> ${task.wordBank.map((w) => `<span>${escapeHtml(w)}</span>`).join('')}</div>`
      : '';
    const lines = task.lines
      .map(
        (ln, idx) => `
      <div class="wb-fill-line">
        <span class="wb-letter">${String.fromCharCode(97 + idx)})</span>
        <span>${escapeHtml(ln.before)}</span>
        <span class="wb-blank${showSolutions ? ' wb-blank-sol' : ''}">${showSolutions ? escapeHtml(ln.answer) : '&nbsp;'}</span>
        <span>${escapeHtml(ln.after || '')}</span>
      </div>`
      )
      .join('');
    body = `${bank}<div class="wb-fill-list">${lines}</div>`;
  } else if (task.kind === 'calcGrid') {
    const rows = task.problems
      .map(
        (p) => `
      <div class="wb-calc-item">
        <div class="wb-calc-expr">${escapeHtml(p.expr)} <span class="wb-calc-line${showSolutions ? ' wb-blank-sol' : ''}">${showSolutions ? escapeHtml(p.answer) : '&nbsp;'}</span></div>
        ${(task.gridRows || 0) > 2 ? `<div class="wb-karo-box" style="height:${(task.gridRows || 3) * 5}mm"></div>` : ''}
      </div>`
      )
      .join('');
    body = `<div class="wb-calc-grid">${rows}</div>`;
  } else if (task.kind === 'table') {
    const thead = `<tr>${task.headers.map((h) => `<th>${escapeHtml(h)}</th>`).join('')}</tr>`;
    const tbody = task.rows
      .map(
        (row) =>
          `<tr>${row.cells
            .map((cell, ci) => {
              const isGiven = cell.trim().length > 0;
              if (isGiven) return `<td class="wb-td-given">${escapeHtml(cell)}</td>`;
              return `<td class="wb-td-write${showSolutions ? ' wb-sol-text' : ''}">${showSolutions ? escapeHtml(row.solutions[ci] || '') : '&nbsp;'}</td>`;
            })
            .join('')}</tr>`
      )
      .join('');
    body = `<table class="wb-table"><thead>${thead}</thead><tbody>${tbody}</tbody></table>`;
  } else if (task.kind === 'multipleChoice') {
    body = `<div class="wb-mc-list">${task.items
      .map(
        (it, idx) => `
      <div class="wb-mc-item">
        <div class="wb-mc-q"><strong>${String.fromCharCode(97 + idx)})</strong> ${escapeHtml(it.question)}</div>
        <div class="wb-mc-opts">${it.options
          .map((opt, oi) => {
            const checked = showSolutions && oi === it.correctIndex;
            return `<span class="wb-mc-opt${checked ? ' wb-sol-text' : ''}"><span class="wb-box">${checked ? '✕' : ''}</span> ${escapeHtml(opt)}</span>`;
          })
          .join('')}</div>
      </div>`
      )
      .join('')}</div>`;
  } else if (task.kind === 'trueFalse') {
    body = `<table class="wb-tf-table">
      <thead><tr><th>Aussage</th><th class="wb-tf-col">R</th><th class="wb-tf-col">F</th></tr></thead>
      <tbody>${task.items
        .map((it) => {
          const rMark = showSolutions && it.isTrue ? '✕' : '';
          const fMark = showSolutions && !it.isTrue ? '✕' : '';
          return `<tr>
            <td>${escapeHtml(it.statement)}${showSolutions && !it.isTrue && it.correction ? `<div class="wb-tf-corr">Richtig: ${escapeHtml(it.correction)}</div>` : ''}</td>
            <td class="wb-tf-col"><span class="wb-box">${rMark}</span></td>
            <td class="wb-tf-col"><span class="wb-box">${fMark}</span></td>
          </tr>`;
        })
        .join('')}</tbody>
    </table>`;
  } else if (task.kind === 'matching') {
    const left = task.leftItems
      .map(
        (l, idx) => `
      <div class="wb-match-row">
        <span class="wb-match-num">${idx + 1}.</span>
        <span class="wb-match-text">${escapeHtml(l)}</span>
        <span class="wb-match-box${showSolutions ? ' wb-sol-text' : ''}">${showSolutions ? escapeHtml(task.solutions[idx] || '') : ''}</span>
      </div>`
      )
      .join('');
    const right = task.rightItems
      .map((r) => `<div class="wb-match-right-item">${escapeHtml(r)}</div>`)
      .join('');
    body = `<div class="wb-match-grid"><div>${left}</div><div class="wb-match-right">${right}</div></div>`;
  } else if (task.kind === 'openLines') {
    const prompt = task.starterPrompt
      ? `<div class="wb-starter">${escapeHtml(task.starterPrompt)}</div>`
      : '';
    if (task.lineStyle === 'grid') {
      const hMm = Math.max(20, task.lineCount * 7);
      body = `${prompt}<div class="wb-karo-box" style="height:${hMm}mm"></div>`;
    } else {
      const lines = Array.from({ length: task.lineCount })
        .map(() => `<div class="wb-write-line"></div>`)
        .join('');
      body = `${prompt}<div class="wb-write-lines">${lines}</div>`;
    }
    if (showSolutions) {
      body += `<div class="wb-sol-banner"><strong>Lösungshinweis:</strong> ${escapeHtml(task.solution)}</div>`;
    }
  } else if (task.kind === 'drawingBox') {
    const hMm = Math.max(24, Math.round(task.heightPx * 0.25));
    body = `<div class="wb-draw-box${task.grid ? ' wb-karo-bg' : ''}" style="height:${hMm}mm">
      <div class="wb-draw-hint">${escapeHtml(task.hint)}</div>
    </div>${showSolutions ? `<div class="wb-sol-banner"><strong>Lösungshinweis:</strong> ${escapeHtml(task.solutionNote)}</div>` : ''}`;
  }

  return `<div class="wb-task">${taskHead}${body}</div>`;
}

export function renderWorkbookCoverInnerHtml(
  wb: Workbook,
  meta: WorkbookCustomMeta,
  inkSaver: boolean
): string {
  const accent = inkSaver ? '#0f172a' : wb.accentHex;
  const dark = inkSaver ? '#0f172a' : wb.accentDarkHex;
  const schoolName = meta.schoolName || 'Meine Schule';
  const schoolYear = meta.schoolYear || '2025/2026';
  const className = meta.className || '';
  const subtitle = meta.customSubtitle || wb.subtitle;

  const customCover = meta.customCoverDataUrl;
  const artworkHtml = customCover
    ? `<img src="${customCover}" alt="${escapeHtml(wb.title)}" style="width:100%;height:100%;object-fit:cover;display:block;${inkSaver ? 'filter:grayscale(100%) contrast(1.1);' : ''}" />`
    : wb.coverImage
    ? `<img src="${wb.coverImage}" alt="${escapeHtml(wb.title)}" style="width:100%;height:100%;object-fit:cover;object-position:${wb.coverImagePosition || 'center'};transform:scale(${wb.coverImageScale || 1});display:block;${inkSaver ? 'filter:grayscale(100%) contrast(1.1);' : ''}" />`
    : wb.coverSvgKey
    ? getWorkbookCoverSvg(wb.coverSvgKey, inkSaver)
    : '';

  return `
  <div class="wb-cover${inkSaver ? ' wb-cover-bw' : ''}">
    <!-- Top Publisher Color Band -->
    <div class="wb-cover-topbar" style="background:${inkSaver ? '#fff' : dark};color:${inkSaver ? '#0f172a' : '#fff'};border-bottom:${inkSaver ? '2px solid #0f172a' : 'none'}">
      <div class="wb-cover-series">${escapeHtml(wb.seriesLabel)}</div>
      <div class="wb-cover-edition">${escapeHtml(wb.editionLabel)}</div>
    </div>

    <!-- Main Publisher Title Field -->
    <div class="wb-cover-hero" style="background:${inkSaver ? '#fff' : accent};color:${inkSaver ? '#0f172a' : '#fff'}">
      <div class="wb-cover-grade-row">
        <span class="wb-cover-type">${escapeHtml('Arbeitsheft')}</span>
        <span class="wb-cover-grade" style="background:${inkSaver ? '#0f172a' : '#fff'};color:${inkSaver ? '#fff' : accent}">${escapeHtml(wb.bandNumber)}</span>
      </div>
      <div class="wb-cover-title">${escapeHtml(wb.title)}</div>
      <div class="wb-cover-sub">${escapeHtml(subtitle)}</div>
      <div class="wb-cover-badge" style="color:${inkSaver ? '#0f172a' : '#fff'};border-color:${inkSaver ? '#0f172a' : 'rgba(255,255,255,0.48)'}">${escapeHtml(wb.badgeText)}</div>
    </div>

    <!-- Full-Bleed Artwork Window -->
    <div class="wb-cover-art">
      ${artworkHtml}
      <div class="wb-cover-cut" style="background:${inkSaver ? '#fff' : '#fff'}"></div>
    </div>

    <!-- Bottom Features & Student Name Strip -->
    <div class="wb-cover-bottom">
      <div class="wb-cover-features">
        ${wb.features.map((f) => `<div class="wb-cover-feat"><span class="wb-dot" style="background:${accent}"></span>${escapeHtml(f)}</div>`).join('')}
      </div>
      <div class="wb-cover-owner" style="border-color:${accent}">
        <div class="wb-owner-row">
          <div class="wb-owner-field wb-owner-grow"><span>Name</span><div class="wb-owner-line"></div></div>
          <div class="wb-owner-field wb-owner-sm"><span>Klasse</span><div class="wb-owner-line">${escapeHtml(className)}</div></div>
        </div>
        <div class="wb-owner-row">
          <div class="wb-owner-field wb-owner-grow"><span>Schule</span><div class="wb-owner-line">${escapeHtml(schoolName)}</div></div>
          <div class="wb-owner-field wb-owner-sm"><span>Schuljahr</span><div class="wb-owner-line">${escapeHtml(schoolYear)}</div></div>
        </div>
      </div>
    </div>
  </div>`;
}

export function renderWorkbookTocInnerHtml(
  wb: Workbook,
  meta: WorkbookCustomMeta,
  inkSaver: boolean
): string {
  const accent = inkSaver ? '#0f172a' : wb.accentHex;
  const rows = wb.pages
    .map(
      (p) => `
    <div class="wb-toc-row">
      <div class="wb-toc-num" style="color:${accent}">${p.pageNumber}</div>
      <div class="wb-toc-info">
        <div class="wb-toc-unit">${escapeHtml(p.unitTag)}</div>
        <div class="wb-toc-title">${escapeHtml(p.title)}</div>
        <div class="wb-toc-sub">${escapeHtml(p.subtitle)} · ${p.tasks.length} Aufgaben · ${getPageTotalPoints(p)} Punkte</div>
      </div>
      <div class="wb-toc-check"><span class="wb-box"></span><span class="wb-toc-pg">S. ${p.pageNumber + 2}</span></div>
    </div>`
    )
    .join('');

  return `
  <div class="wb-inner-page">
    <div class="wb-run-head" style="border-color:${accent}">
      <span style="color:${accent};font-weight:700">${escapeHtml(wb.seriesLabel)}</span>
      <span>Inhaltsverzeichnis</span>
    </div>
    <h1 class="wb-h1">Inhalt & Lernfahrplan</h1>
    <p class="wb-lead">Hake jede fertig bearbeitete Arbeitsseite ab. Die Punkte und die Selbsteinschätzung helfen dir beim Wiederholen vor der Klassenarbeit.</p>

    <div class="wb-toc-list">${rows}</div>

    <div class="wb-howto" style="border-color:${inkSaver ? '#0f172a' : accent};background:${inkSaver ? '#fff' : wb.accentLightHex}">
      <div class="wb-howto-title" style="color:${accent}">So arbeitest du mit diesem Arbeitsheft</div>
      <ul>
        <li>Lies zuerst den <strong>Merke-Kasten</strong> oben auf der Seite aufmerksam durch.</li>
        <li>Bearbeite alle Aufgaben direkt auf den Linien, in den Kästchen und Tabellen im Heft.</li>
        <li>Zähle am Ende deine Punkte zusammen und kreuze bei der Ampel an, wie sicher du bist.</li>
      </ul>
    </div>

    <div class="wb-run-foot">
      <span>${escapeHtml(meta.schoolName || 'Meine Schule')} · ${escapeHtml(wb.title)} (${escapeHtml(wb.gradeRange)})</span>
      <span>Seite 2</span>
    </div>
  </div>`;
}

export function renderWorkbookPageInnerHtml(
  wb: Workbook,
  page: WorkbookPage,
  meta: WorkbookCustomMeta,
  showSolutions: boolean,
  inkSaver: boolean,
  printedPageNumber: number
): string {
  const accent = inkSaver ? '#0f172a' : wb.accentHex;
  const totalPts = getPageTotalPoints(page);
  const diagramHtml = page.sexEdDiagramId
    ? `<div class="wb-diagram">${getSexEdDiagramSvg(page.sexEdDiagramId, showSolutions, inkSaver)}</div>`
    : '';
  const tasksHtml = page.tasks
    .map((t) => renderTaskPrintHtml(t, accent, showSolutions, inkSaver))
    .join('');

  return `
  <div class="wb-inner-page">
    <div class="wb-run-head" style="border-color:${accent}">
      <span style="color:${accent};font-weight:700">${escapeHtml(page.unitTag)}</span>
      <span>${escapeHtml(wb.title)} · ca. ${page.estimatedMinutes} Min.</span>
    </div>

    <div class="wb-page-title-block">
      <div class="wb-page-badge" style="background:${inkSaver ? '#fff' : accent};color:${inkSaver ? '#0f172a' : '#fff'};border:${inkSaver ? '1.2px solid #0f172a' : 'none'}">${page.pageNumber}</div>
      <div>
        <h1 class="wb-h1">${escapeHtml(page.title)}</h1>
        <p class="wb-sub">${escapeHtml(page.subtitle)}</p>
      </div>
    </div>

    <div class="wb-merke" style="border-color:${inkSaver ? '#0f172a' : accent};background:${inkSaver ? '#fff' : wb.accentLightHex}">
      <div class="wb-merke-title" style="color:${accent}">${escapeHtml(page.merke.heading)}</div>
      <p>${escapeHtml(page.merke.text)}</p>
      ${page.merke.formula ? `<div class="wb-formula">${escapeHtml(page.merke.formula)}</div>` : ''}
    </div>

    ${diagramHtml}
    <div class="wb-tasks">${tasksHtml}</div>

    <div class="wb-selfcheck">
      <div class="wb-sc-score">Punkte: <span class="wb-sc-line"></span> / ${totalPts}</div>
      <div class="wb-sc-mood">So sicher bin ich: <span>○ sicher</span> <span>○ geht so</span> <span>○ noch üben</span></div>
    </div>

    <div class="wb-run-foot">
      <span>${escapeHtml(meta.schoolName || 'Meine Schule')} · ${escapeHtml(wb.subject)}-Arbeitsheft (${escapeHtml(wb.gradeRange)})</span>
      <span>Seite ${printedPageNumber}</span>
    </div>
  </div>`;
}

export function renderWorkbookSolutionsInnerHtml(
  wb: Workbook,
  meta: WorkbookCustomMeta,
  inkSaver: boolean,
  printedPageNumber: number
): string {
  const accent = inkSaver ? '#0f172a' : wb.accentHex;
  const blocks = wb.pages
    .map((p) => {
      const items = p.tasks
        .map((t) => {
          let sol = '';
          if (t.kind === 'fillBlank') {
            sol = t.lines.map((l, i) => `${String.fromCharCode(97 + i)}) ${l.answer}`).join(' · ');
          } else if (t.kind === 'calcGrid') {
            sol = t.problems.map((pr) => `${pr.expr} ${pr.answer}`).join(' · ');
          } else if (t.kind === 'table') {
            sol = t.rows.map((r) => r.solutions.join(' | ')).join(' / ');
          } else if (t.kind === 'multipleChoice') {
            sol = t.items.map((it, i) => `${String.fromCharCode(97 + i)}) ${it.options[it.correctIndex]}`).join(' · ');
          } else if (t.kind === 'trueFalse') {
            sol = t.items.map((it, i) => `${i + 1}. ${it.isTrue ? 'R' : 'F'}${it.correction ? ` (${it.correction})` : ''}`).join(' · ');
          } else if (t.kind === 'matching') {
            sol = t.solutions.map((s, i) => `${i + 1}→${s}`).join(', ');
          } else if (t.kind === 'openLines') {
            sol = t.solution;
          } else if (t.kind === 'drawingBox') {
            sol = t.solutionNote;
          }
          return `<div class="wb-key-item"><strong>Aufg. ${t.number}:</strong> ${escapeHtml(sol)}</div>`;
        })
        .join('');
      return `<div class="wb-key-block">
        <div class="wb-key-head" style="color:${accent}">Seite ${p.pageNumber + 2} · ${escapeHtml(p.title)}</div>
        ${items}
      </div>`;
    })
    .join('');

  return `
  <div class="wb-inner-page">
    <div class="wb-run-head" style="border-color:${accent}">
      <span style="color:${accent};font-weight:700">${escapeHtml(wb.title)}</span>
      <span>Lösungsheft (Kurzübersicht)</span>
    </div>
    <h1 class="wb-h1">Lösungen zur Selbstkontrolle</h1>
    <div class="wb-key-grid">${blocks}</div>
    <div class="wb-run-foot">
      <span>${escapeHtml(meta.schoolName || 'Meine Schule')} · Lösungsanhang</span>
      <span>Seite ${printedPageNumber}</span>
    </div>
  </div>`;
}

function getWorkbookPrintCss(format: WorkbookPrintFormat, inkSaver: boolean): string {
  const isSpread = format === 'A5x2';
  const isCompact = format === 'A5' || isSpread;
  return `
  @page { size: ${isSpread ? 'A4 landscape' : format === 'A5' ? 'A5 portrait' : 'A4 portrait'}; margin: ${isSpread ? '6mm' : isCompact ? '8mm' : '11mm 12mm'}; }
  * { box-sizing: border-box; -webkit-print-color-adjust: exact !important; print-color-adjust: exact !important; }
  body { margin: 0; font-family: "Plus Jakarta Sans", Arial, sans-serif; color: #0f172a; background: #fff; font-size: ${isSpread ? '7.3pt' : isCompact ? '8.2pt' : '9.6pt'}; line-height: 1.38; }
  .wb-sheet { page-break-after: always; width: 100%; height: ${isSpread ? '196mm' : isCompact ? '192mm' : '274mm'}; }
  .wb-sheet:last-child { page-break-after: auto; }
  .wb-spread { page-break-after: always; display: grid; grid-template-columns: minmax(0,1fr) auto minmax(0,1fr); gap: 4mm; height: 196mm; align-items: stretch; }
  .wb-spread:last-child { page-break-after: auto; }
  .wb-spread-slot { height: 100%; overflow: hidden; }
  .wb-spread-div { border-left: 1px dashed #94a3b8; height: 100%; }
  .wb-spread-gap { width: 3mm; }

  /* Cover */
  .wb-cover { display: flex; flex-direction: column; height: 100%; border: ${inkSaver ? '2px solid #0f172a' : '1px solid #e2e8f0'}; overflow: hidden; background: #fff; border-radius: 3mm; }
  .wb-cover-topbar { display: flex; justify-content: space-between; align-items: center; padding: ${isSpread ? '2.5mm 4mm' : '3.5mm 6mm'}; font-size: ${isSpread ? '6.4pt' : '8.2pt'}; font-weight: 700; letter-spacing: 0.02em; }
  .wb-cover-edition { font-weight: 500; opacity: 0.88; font-size: ${isSpread ? '5.8pt' : '7.4pt'}; }
  .wb-cover-hero { padding: ${isSpread ? '4mm 4.5mm 5mm' : '7mm 7mm 8mm'}; position: relative; }
  .wb-cover-grade-row { display: flex; justify-content: space-between; align-items: center; margin-bottom: ${isSpread ? '2mm' : '3.5mm'}; }
  .wb-cover-type { font-size: ${isSpread ? '7pt' : '9.5pt'}; font-weight: 700; text-transform: uppercase; letter-spacing: 0.08em; }
  .wb-cover-grade { padding: ${isSpread ? '1mm 2.8mm' : '1.4mm 4mm'}; border-radius: 1.5mm; font-size: ${isSpread ? '9pt' : '14pt'}; font-weight: 800; }
  .wb-cover-title { font-size: ${isSpread ? '18pt' : isCompact ? '22pt' : '32pt'}; font-weight: 800; line-height: 1.05; letter-spacing: -0.02em; }
  .wb-cover-sub { margin-top: ${isSpread ? '1.5mm' : '2.5mm'}; font-size: ${isSpread ? '7.2pt' : '10.5pt'}; opacity: 0.94; max-width: 92%; }
  .wb-cover-badge { margin-top: ${isSpread ? '2.5mm' : '4mm'}; display: inline-block; border: 1.2px solid; padding: 0.7mm 2.6mm; border-radius: 1mm; font-size: ${isSpread ? '6.4pt' : '8pt'}; font-weight: 700; }
  .wb-cover-art { flex: 1; min-height: ${isSpread ? '55mm' : '92mm'}; position: relative; overflow: hidden; background: #f1f5f9; }
  .wb-cover-cut { position: absolute; left: -5%; right: -5%; bottom: -9%; height: 18%; transform: rotate(-2.4deg); }
  .wb-cover-bottom { padding: ${isSpread ? '3mm 4.5mm 4mm' : '5mm 7mm 6.5mm'}; background: #fff; }
  .wb-cover-features { display: grid; gap: ${isSpread ? '1mm' : '1.6mm'}; margin-bottom: ${isSpread ? '3mm' : '5mm'}; }
  .wb-cover-feat { display: flex; align-items: center; gap: 2mm; font-size: ${isSpread ? '6.5pt' : '8.6pt'}; font-weight: 600; color: #1e293b; }
  .wb-dot { width: 1.8mm; height: 1.8mm; border-radius: 99px; flex-shrink: 0; }
  .wb-cover-owner { border: 1.4px solid; border-radius: 2mm; padding: ${isSpread ? '2.2mm 3mm' : '3.5mm 4.5mm'}; display: grid; gap: ${isSpread ? '1.8mm' : '3mm'}; }
  .wb-owner-row { display: flex; gap: 4mm; }
  .wb-owner-grow { flex: 1; }
  .wb-owner-sm { width: 32%; }
  .wb-owner-field span { display: block; font-size: ${isSpread ? '5.6pt' : '6.8pt'}; font-weight: 700; color: #64748b; text-transform: uppercase; letter-spacing: 0.04em; }
  .wb-owner-line { border-bottom: 1px solid #94a3b8; min-height: ${isSpread ? '3.8mm' : '5.2mm'}; font-size: ${isSpread ? '6.8pt' : '8.8pt'}; font-weight: 600; color: #0f172a; padding-top: 0.5mm; }

  /* Interior Pages */
  .wb-inner-page { display: flex; flex-direction: column; height: 100%; padding: ${isSpread ? '1mm 2mm' : '0'}; }
  .wb-run-head { display: flex; justify-content: space-between; font-size: ${isSpread ? '6pt' : '7.6pt'}; color: #475569; border-bottom: 1.4px solid; padding-bottom: 1.2mm; margin-bottom: ${isSpread ? '2.2mm' : '3.8mm'}; }
  .wb-run-foot { margin-top: auto; display: flex; justify-content: space-between; font-size: ${isSpread ? '5.9pt' : '7.4pt'}; color: #64748b; border-top: 1px solid #cbd5e1; padding-top: 1.4mm; }
  .wb-page-title-block { display: flex; align-items: flex-start; gap: 3mm; margin-bottom: ${isSpread ? '2.2mm' : '3.5mm'}; }
  .wb-page-badge { width: ${isSpread ? '7mm' : '10mm'}; height: ${isSpread ? '7mm' : '10mm'}; border-radius: 2mm; display: flex; align-items: center; justify-content: center; font-size: ${isSpread ? '10pt' : '14pt'}; font-weight: 800; flex-shrink: 0; }
  .wb-h1 { margin: 0; font-size: ${isSpread ? '11.5pt' : isCompact ? '13pt' : '16.5pt'}; font-weight: 800; line-height: 1.15; color: #0f172a; }
  .wb-sub { margin: 0.5mm 0 0; font-size: ${isSpread ? '6.6pt' : '8.6pt'}; color: #475569; }
  .wb-lead { margin: 1.5mm 0 4mm; font-size: ${isSpread ? '6.8pt' : '8.8pt'}; color: #475569; }
  .wb-merke { border: 1.3px solid; border-radius: 2mm; padding: ${isSpread ? '2mm 2.8mm' : '3mm 4mm'}; margin-bottom: ${isSpread ? '2.4mm' : '4mm'}; }
  .wb-merke-title { font-weight: 800; font-size: ${isSpread ? '7pt' : '8.8pt'}; margin-bottom: 0.7mm; }
  .wb-merke p { margin: 0; font-size: ${isSpread ? '6.7pt' : '8.5pt'}; }
  .wb-formula { margin-top: 1.2mm; display: inline-block; background: #fff; border: 1px solid #cbd5e1; border-radius: 1.2mm; padding: 0.6mm 2mm; font-family: "JetBrains Mono", monospace; font-weight: 700; font-size: ${isSpread ? '6.5pt' : '8.2pt'}; }
  .wb-diagram { border: 1px solid #cbd5e1; border-radius: 2mm; padding: 1.5mm; margin-bottom: 3mm; background: #fff; }
  .wb-diagram svg { max-height: ${isSpread ? '48mm' : '72mm'}; width: 100%; height: auto; display: block; margin: 0 auto; }

  /* Tasks */
  .wb-tasks { display: flex; flex-direction: column; gap: ${isSpread ? '2.6mm' : '4.4mm'}; }
  .wb-task { break-inside: avoid; }
  .wb-task-head { display: flex; justify-content: space-between; align-items: center; gap: 2mm; margin-bottom: 0.8mm; }
  .wb-task-title-row { display: flex; align-items: center; gap: 1.8mm; }
  .wb-task-num { display: inline-flex; align-items: center; justify-content: center; width: ${isSpread ? '4.4mm' : '5.6mm'}; height: ${isSpread ? '4.4mm' : '5.6mm'}; border-radius: 1.2mm; font-size: ${isSpread ? '6.5pt' : '8pt'}; font-weight: 800; }
  .wb-task-title { font-weight: 700; font-size: ${isSpread ? '7.5pt' : '9.6pt'}; }
  .wb-task-meta { font-size: ${isSpread ? '6pt' : '7.4pt'}; color: #64748b; white-space: nowrap; }
  .wb-task-instr { margin: 0 0 1.4mm; font-size: ${isSpread ? '6.7pt' : '8.6pt'}; color: #334155; }
  .wb-wordbank { border: 1px dashed #64748b; border-radius: 1.6mm; padding: 1.4mm 2.4mm; margin-bottom: 1.8mm; font-size: ${isSpread ? '6.4pt' : '8pt'}; display: flex; flex-wrap: wrap; gap: 2.2mm; align-items: center; }
  .wb-wordbank span { background: ${inkSaver ? '#fff' : '#f1f5f9'}; border: ${inkSaver ? '1px solid #94a3b8' : 'none'}; padding: 0.3mm 1.8mm; border-radius: 1mm; font-weight: 600; }
  .wb-fill-list { display: grid; gap: ${isSpread ? '1.6mm' : '2.4mm'}; }
  .wb-fill-line { display: flex; flex-wrap: wrap; align-items: baseline; gap: 1.2mm; font-size: ${isSpread ? '6.9pt' : '8.9pt'}; }
  .wb-letter { font-weight: 700; color: #475569; min-width: 4mm; }
  .wb-blank { display: inline-block; min-width: ${isSpread ? '22mm' : '34mm'}; border-bottom: 1px solid #334155; text-align: center; padding: 0 1mm; }
  .wb-blank-sol { color: ${inkSaver ? '#0f172a' : '#b91c1c'}; font-weight: 700; border-bottom-style: dashed; }
  .wb-sol-text { color: ${inkSaver ? '#0f172a' : '#b91c1c'} !important; font-weight: 700; }
  .wb-calc-grid { display: grid; grid-template-columns: 1fr 1fr; gap: ${isSpread ? '2mm 3.5mm' : '2.8mm 5mm'}; }
  .wb-calc-expr { font-family: "JetBrains Mono", monospace; font-size: ${isSpread ? '6.8pt' : '8.6pt'}; font-weight: 600; }
  .wb-calc-line { display: inline-block; min-width: ${isSpread ? '14mm' : '22mm'}; border-bottom: 1px solid #334155; text-align: center; }
  .wb-karo-box, .wb-karo-bg {
    margin-top: 1.2mm;
    border: 1px solid #94a3b8;
    border-radius: 1.2mm;
    background-image: linear-gradient(to right, #cbd5e1 1px, transparent 1px), linear-gradient(to bottom, #cbd5e1 1px, transparent 1px);
    background-size: 5mm 5mm;
  }
  .wb-table, .wb-tf-table { width: 100%; border-collapse: collapse; font-size: ${isSpread ? '6.7pt' : '8.5pt'}; }
  .wb-table th, .wb-table td, .wb-tf-table th, .wb-tf-table td { border: 1px solid #94a3b8; padding: ${isSpread ? '1.2mm 1.8mm' : '2mm 2.8mm'}; text-align: left; }
  .wb-table th, .wb-tf-table th { background: ${inkSaver ? '#f8fafc' : '#f1f5f9'}; font-weight: 700; }
  .wb-td-write { height: ${isSpread ? '6.5mm' : '9mm'}; }
  .wb-tf-col { width: 9mm; text-align: center !important; }
  .wb-tf-corr { font-size: 0.9em; color: #b91c1c; font-style: italic; margin-top: 0.4mm; }
  .wb-box { display: inline-flex; align-items: center; justify-content: center; width: 3.8mm; height: 3.8mm; border: 1.1px solid #0f172a; font-size: 7.5pt; font-weight: 800; vertical-align: middle; margin-right: 0.8mm; }
  .wb-mc-list { display: grid; gap: 1.8mm; }
  .wb-mc-q { font-size: ${isSpread ? '6.8pt' : '8.7pt'}; margin-bottom: 0.6mm; }
  .wb-mc-opts { display: flex; flex-wrap: wrap; gap: 3mm; font-size: ${isSpread ? '6.6pt' : '8.4pt'}; }
  .wb-mc-opt { display: inline-flex; align-items: center; gap: 0.8mm; }
  .wb-match-grid { display: grid; grid-template-columns: 1.2fr 1fr; gap: 4mm; font-size: ${isSpread ? '6.7pt' : '8.5pt'}; }
  .wb-match-row { display: flex; align-items: center; gap: 1.5mm; padding: 1mm 0; border-bottom: 1px dotted #cbd5e1; }
  .wb-match-num { font-weight: 700; width: 4mm; }
  .wb-match-text { flex: 1; }
  .wb-match-box { width: 8mm; height: 6mm; border: 1.1px solid #334155; display: inline-flex; align-items: center; justify-content: center; font-weight: 700; }
  .wb-match-right { background: ${inkSaver ? '#fff' : '#f8fafc'}; border: 1px solid #e2e8f0; border-radius: 1.5mm; padding: 1.6mm 2.4mm; display: grid; gap: 1.2mm; }
  .wb-starter { font-size: ${isSpread ? '6.8pt' : '8.6pt'}; font-weight: 600; margin-bottom: 1mm; }
  .wb-write-lines { display: grid; gap: 0; }
  .wb-write-line { height: ${isSpread ? '5.4mm' : '7.4mm'}; border-bottom: 1px solid #94a3b8; }
  .wb-draw-box { border: 1.2px solid #64748b; border-radius: 1.8mm; position: relative; padding: 2mm; }
  .wb-draw-hint { font-size: ${isSpread ? '6pt' : '7.4pt'}; color: #64748b; font-style: italic; }
  .wb-sol-banner { margin-top: 1.4mm; padding: 1.2mm 2mm; border-radius: 1.2mm; background: ${inkSaver ? '#fff' : '#fef2f2'}; border: 1px solid ${inkSaver ? '#0f172a' : '#fecaca'}; color: ${inkSaver ? '#0f172a' : '#991b1b'}; font-size: ${isSpread ? '6.3pt' : '7.8pt'}; }

  /* Self-check footer */
  .wb-selfcheck { margin-top: 3mm; padding: 1.8mm 3mm; border: 1px dashed #94a3b8; border-radius: 1.8mm; display: flex; justify-content: space-between; align-items: center; font-size: ${isSpread ? '6.3pt' : '7.8pt'}; font-weight: 600; color: #334155; }
  .wb-sc-line { display: inline-block; width: 10mm; border-bottom: 1px solid #334155; }
  .wb-sc-mood span { margin-left: 2mm; font-weight: 500; }

  /* TOC & Solution Key */
  .wb-toc-list { display: grid; gap: ${isSpread ? '1.8mm' : '2.8mm'}; margin-bottom: 5mm; }
  .wb-toc-row { display: flex; align-items: center; gap: 3mm; padding: ${isSpread ? '1.8mm 2.5mm' : '2.8mm 3.5mm'}; border: 1px solid #e2e8f0; border-radius: 2mm; }
  .wb-toc-num { font-size: ${isSpread ? '10pt' : '13pt'}; font-weight: 800; width: 6mm; text-align: center; }
  .wb-toc-info { flex: 1; min-width: 0; }
  .wb-toc-unit { font-size: ${isSpread ? '5.6pt' : '7pt'}; color: #64748b; font-weight: 600; }
  .wb-toc-title { font-size: ${isSpread ? '7.6pt' : '9.8pt'}; font-weight: 700; }
  .wb-toc-sub { font-size: ${isSpread ? '6pt' : '7.6pt'}; color: #475569; }
  .wb-toc-check { display: flex; align-items: center; gap: 2mm; font-weight: 700; font-size: ${isSpread ? '6.6pt' : '8.2pt'}; white-space: nowrap; }
  .wb-howto { border: 1.2px solid; border-radius: 2mm; padding: ${isSpread ? '2.5mm 3mm' : '4mm 5mm'}; font-size: ${isSpread ? '6.6pt' : '8.5pt'}; }
  .wb-howto-title { font-weight: 800; margin-bottom: 1mm; }
  .wb-howto ul { margin: 0; padding-left: 4.5mm; display: grid; gap: 0.8mm; }
  .wb-key-grid { display: grid; gap: ${isSpread ? '2mm' : '3.2mm'}; margin-top: 2mm; }
  .wb-key-block { border: 1px solid #e2e8f0; border-radius: 1.8mm; padding: ${isSpread ? '1.8mm 2.4mm' : '2.5mm 3.5mm'}; break-inside: avoid; }
  .wb-key-head { font-weight: 800; font-size: ${isSpread ? '7pt' : '8.8pt'}; margin-bottom: 1mm; }
  .wb-key-item { font-size: ${isSpread ? '6.4pt' : '8pt'}; line-height: 1.38; margin-bottom: 0.6mm; }
  `;
}

function wrapSheetsForFormat(
  innerPages: string[],
  format: WorkbookPrintFormat,
  showCutLine: boolean
): string {
  if (format !== 'A5x2') {
    return innerPages.map((html) => `<section class="wb-sheet">${html}</section>`).join('');
  }
  const spreads: string[] = [];
  for (let i = 0; i < innerPages.length; i += 2) {
    const left = innerPages[i];
    const right = innerPages[i + 1] || '';
    spreads.push(`<section class="wb-spread">
      <div class="wb-spread-slot">${left}</div>
      <div class="${showCutLine ? 'wb-spread-div' : 'wb-spread-gap'}"></div>
      <div class="wb-spread-slot">${right}</div>
    </section>`);
  }
  return spreads.join('');
}

function openFastPrintIframe(htmlContent: string, title: string, css: string) {
  const iframe = document.createElement('iframe');
  iframe.style.position = 'fixed';
  iframe.style.width = '0';
  iframe.style.height = '0';
  iframe.style.border = '0';
  document.body.appendChild(iframe);
  const doc = iframe.contentWindow?.document;
  if (!doc) {
    document.body.removeChild(iframe);
    return;
  }
  doc.open();
  doc.write(`<!doctype html><html lang="de"><head><meta charset="utf-8"/><title>${escapeHtml(title)}</title><style>${css}</style></head><body>${htmlContent}</body></html>`);
  doc.close();
  window.setTimeout(() => {
    try {
      iframe.contentWindow?.focus();
      iframe.contentWindow?.print();
    } finally {
      window.setTimeout(() => {
        if (document.body.contains(iframe)) document.body.removeChild(iframe);
      }, 1200);
    }
  }, 30);
}

export function buildWorkbookPagesHtml(
  wb: Workbook,
  meta: WorkbookCustomMeta,
  options: {
    showSolutions: boolean;
    inkSaver: boolean;
    includeCover: boolean;
    includeToc: boolean;
    includeSolutionsAppendix: boolean;
    singleIndex?: number; // 0 = cover, 1 = toc, 2..n+1 = pages, n+2 = solutions
  }
): string[] {
  const all: string[] = [];
  if (options.includeCover) {
    all.push(renderWorkbookCoverInnerHtml(wb, meta, options.inkSaver));
  }
  if (options.includeToc) {
    all.push(renderWorkbookTocInnerHtml(wb, meta, options.inkSaver));
  }
  wb.pages.forEach((p, idx) => {
    const printedNum = idx + (options.includeCover ? 1 : 0) + (options.includeToc ? 1 : 0) + 1;
    all.push(renderWorkbookPageInnerHtml(wb, p, meta, options.showSolutions, options.inkSaver, printedNum));
  });
  if (options.includeSolutionsAppendix) {
    all.push(renderWorkbookSolutionsInnerHtml(wb, meta, options.inkSaver, all.length + 1));
  }
  if (typeof options.singleIndex === 'number' && all[options.singleIndex]) {
    return [all[options.singleIndex]];
  }
  return all;
}

export function printWorkbook(
  wb: Workbook,
  meta: WorkbookCustomMeta,
  options: {
    format: WorkbookPrintFormat;
    showCutLine: boolean;
    showSolutions: boolean;
    inkSaver: boolean;
    includeSolutionsAppendix: boolean;
    singleIndex?: number;
  }
) {
  const pages = buildWorkbookPagesHtml(wb, meta, {
    showSolutions: options.showSolutions,
    inkSaver: options.inkSaver,
    includeCover: true,
    includeToc: true,
    includeSolutionsAppendix: options.includeSolutionsAppendix,
    singleIndex: options.singleIndex,
  });
  const bodyHtml = wrapSheetsForFormat(pages, options.format, options.showCutLine);
  const css = getWorkbookPrintCss(options.format, options.inkSaver);
  openFastPrintIframe(bodyHtml, `${wb.title} – Arbeitsheft`, css);
}

export async function downloadWorkbookPdf(
  wb: Workbook,
  meta: WorkbookCustomMeta,
  options: {
    format: WorkbookPrintFormat;
    showCutLine: boolean;
    showSolutions: boolean;
    inkSaver: boolean;
    includeSolutionsAppendix: boolean;
    singleIndex?: number;
    label?: string;
  }
): Promise<void> {
  const pages = buildWorkbookPagesHtml(wb, meta, {
    showSolutions: options.showSolutions,
    inkSaver: options.inkSaver,
    includeCover: true,
    includeToc: true,
    includeSolutionsAppendix: options.includeSolutionsAppendix,
    singleIndex: options.singleIndex,
  });
  const isSpread = options.format === 'A5x2';
  const bodyHtml = wrapSheetsForFormat(pages, options.format, options.showCutLine);
  const css = getWorkbookPrintCss(options.format, options.inkSaver);
  await downloadHtmlAsPdf({
    title: options.label || `${wb.title} ${wb.gradeRange} Arbeitsheft`,
    bodyHtml,
    extraCss: css,
    landscape: isSpread,
    grayscale: options.inkSaver,
    pageSelector: isSpread ? '.wb-spread' : '.wb-sheet',
  });
}
