import { ExamProject, ExamTask, WorksheetElement, WorksheetProject } from '../types/studio';
import {
  TopicBoardNote,
  TopicDiagramSpec,
  TopicExamTopicsOverview,
  TopicPackSpec,
} from '../data/subjectTopicPacks';
import { downloadHtmlAsPdf } from './htmlToPdf';

export interface TopicPackContent {
  worksheets: WorksheetProject[];
  kurztests: ExamProject[];
  klassenarbeit: ExamProject;
  boardNote: TopicBoardNote;
  examTopics: TopicExamTopicsOverview;
}

export interface TopicPackPrintOptions {
  includeCoverSheet?: boolean;
  includeBoardNote?: boolean;
  includeExamTopics?: boolean;
  worksheetIndices?: number[];
  kurztestIndices?: number[];
  diagramIndices?: number[];
  includeDiagramWordBank?: boolean;
  includeKlassenarbeit?: boolean;
  includeSolutions?: boolean;
  grayscale?: boolean;
}

function escapeHtml(value: string): string {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

/** Deterministic shuffle so printed word banks & matching columns are stable across prints */
function deterministicOrder<T>(items: T[], seedStr: string): T[] {
  const arr = items.slice();
  if (arr.length <= 1) return arr;
  let seed = 0;
  for (let i = 0; i < seedStr.length; i++) {
    seed = (seed * 31 + seedStr.charCodeAt(i)) >>> 0;
  }
  for (let i = arr.length - 1; i > 0; i--) {
    seed = (seed * 1103515245 + 12345) >>> 0;
    const j = seed % (i + 1);
    const tmp = arr[i];
    arr[i] = arr[j];
    arr[j] = tmp;
  }
  // Avoid identical order to source if possible
  const same = arr.every((item, idx) => item === items[idx]);
  if (same && arr.length >= 2) {
    const first = arr.shift()!;
    arr.push(first);
  }
  return arr;
}

/** Formats [[1:Wort]] or [[Wort]] cloze markers as crisp printable blank lines */
function renderClozeTextHtml(text: string, showGapNumbers = true): string {
  const escaped = escapeHtml(text);
  let autoIdx = 0;
  return escaped.replace(/\[\[(?:(\d+):)?([^\]]+)\]\]/g, (_match, numStr, word) => {
    autoIdx += 1;
    const num = numStr || String(autoIdx);
    const widthMm = Math.max(22, Math.min(48, Math.round(String(word).length * 2.5 + 10)));
    const numTag = showGapNumbers ? `<sup class="gap-num">${num}</sup>` : '';
    return `<span class="gap-slot">${numTag}<span class="gap-line" style="min-width:${widthMm}mm"></span></span>`;
  });
}

function renderLines(count: number, grid = false): string {
  if (grid) {
    const heightMm = Math.max(24, Math.min(92, count * 9));
    return `<div class="math-grid" style="height:${heightMm}mm"></div>`;
  }
  const safeCount = Math.max(2, Math.min(12, count));
  return `<div class="write-lines">${Array.from({ length: safeCount })
    .map(() => `<div class="write-line"></div>`)
    .join('')}</div>`;
}

function getWorksheetTotalPoints(ws: WorksheetProject): number {
  return ws.elements.reduce((acc, e) => acc + (typeof e.points === 'number' ? e.points : 0), 0);
}

function renderWorksheetElementHtml(
  el: WorksheetElement,
  totalPoints: number,
  accent: string
): string {
  switch (el.type) {
    case 'headerBanner':
    case 'nameDate':
      return '';

    case 'infoBox':
      return `
        <div class="box info-box" style="border-left-color:${accent}">
          <div class="box-label" style="color:${accent}">${escapeHtml(el.title || 'Merksatz')}</div>
          <div class="box-text preline">${escapeHtml(el.content || '')}</div>
        </div>
      `;

    case 'formula':
      return `
        <div class="box formula-box" style="border-color:${accent}">
          <div class="formula-title">${escapeHtml(el.title || 'Formel / Regel')}</div>
          <div class="formula-value">${escapeHtml(el.latex || el.content || '')}</div>
        </div>
      `;

    case 'fillBlank': {
      const words = el.clozeWords && el.clozeWords.length > 0
        ? deterministicOrder(el.clozeWords, el.title || el.id)
        : [];
      const bankHtml =
        el.showWordBank !== false && words.length > 0
          ? `<div class="word-bank"><span class="wb-label">Wortspeicher:</span> ${words
              .map((w) => `<span class="wb-word">${escapeHtml(w)}</span>`)
              .join('')}</div>`
          : '';
      return `
        <div class="task-card">
          ${renderTaskHeader(el.taskNumber, el.title || 'Lückentext', el.points, accent)}
          <div class="cloze-body">${renderClozeTextHtml(el.content || '', el.showGapNumbers !== false)}</div>
          ${bankHtml}
        </div>
      `;
    }

    case 'matching': {
      const pairs = el.matchingPairs || [];
      const rightShuffled = deterministicOrder(
        pairs.map((p) => p.right),
        el.title || el.id
      );
      const letters = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
      return `
        <div class="task-card">
          ${renderTaskHeader(el.taskNumber, el.title || 'Zuordnung', el.points, accent)}
          <div class="task-sub">${escapeHtml(el.content || 'Verbinde oder trage den passenden Buchstaben ein.')}</div>
          <table class="match-table">
            <thead>
              <tr>
                <th style="width:43%">Begriff / Aufgabe</th>
                <th style="width:12%;text-align:center">Zuord.</th>
                <th style="width:45%">Passende Beschreibung</th>
              </tr>
            </thead>
            <tbody>
              ${pairs
                .map(
                  (p, idx) => `
                  <tr>
                    <td><strong>${idx + 1}.</strong> ${escapeHtml(p.left)}</td>
                    <td style="text-align:center"><span class="match-box"></span></td>
                    <td><strong>${letters[idx] || idx + 1})</strong> ${escapeHtml(rightShuffled[idx] || '')}</td>
                  </tr>
                `
                )
                .join('')}
            </tbody>
          </table>
        </div>
      `;
    }

    case 'multipleChoice': {
      const options = el.options || [];
      const letters = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
      return `
        <div class="task-card">
          ${renderTaskHeader(el.taskNumber, el.title || 'Multiple Choice', el.points, accent)}
          <div class="task-prompt">${escapeHtml(el.content || '')}</div>
          <div class="mc-list">
            ${options
              .map(
                (opt, idx) => `
                <div class="mc-item">
                  <span class="check-sq"></span>
                  <span><strong>${letters[idx] || idx + 1})</strong> ${escapeHtml(opt)}</span>
                </div>
              `
              )
              .join('')}
          </div>
        </div>
      `;
    }

    case 'trueFalse': {
      const items = el.trueFalseItems || [];
      return `
        <div class="task-card">
          ${renderTaskHeader(el.taskNumber, el.title || 'Wahr oder Falsch?', el.points, accent)}
          <div class="task-sub">${escapeHtml(el.content || 'Kreuze jeweils an.')}</div>
          <table class="tf-table">
            <thead>
              <tr>
                <th style="text-align:left">Aussage</th>
                <th style="width:16mm;text-align:center">Wahr</th>
                <th style="width:16mm;text-align:center">Falsch</th>
              </tr>
            </thead>
            <tbody>
              ${items
                .map(
                  (item, idx) => `
                  <tr>
                    <td><strong>${idx + 1}.</strong> ${escapeHtml(item.statement)}</td>
                    <td style="text-align:center"><span class="check-sq"></span></td>
                    <td style="text-align:center"><span class="check-sq"></span></td>
                  </tr>
                `
                )
                .join('')}
            </tbody>
          </table>
        </div>
      `;
    }

    case 'checklist': {
      const items = el.checklistItems || [];
      return `
        <div class="task-card">
          <div class="task-head">
            <span class="task-title">${escapeHtml(el.title || 'Checkliste')}</span>
          </div>
          ${el.content ? `<div class="task-sub">${escapeHtml(el.content)}</div>` : ''}
          <ul class="check-list">
            ${items
              .map(
                (item) => `<li><span class="check-sq"></span><span>${escapeHtml(item)}</span></li>`
              )
              .join('')}
          </ul>
        </div>
      `;
    }

    case 'calcBox':
    case 'gridBox': {
      const gridLines = el.height >= 400 ? 9 : el.height >= 280 ? 6 : 4;
      return `
        <div class="task-card">
          ${renderTaskHeader(el.taskNumber, el.title || 'Rechenaufgabe', el.points, accent)}
          <div class="task-prompt preline">${escapeHtml(el.content || '')}</div>
          ${renderLines(gridLines, true)}
        </div>
      `;
    }

    case 'wordProblem':
    case 'freeAnswer':
    case 'taskBox': {
      const lineCount = el.lineCount
        ? el.lineCount
        : el.height >= 400
          ? 10
          : el.height >= 260
            ? 6
            : el.height >= 200
              ? 4
              : 3;
      return `
        <div class="task-card">
          ${renderTaskHeader(el.taskNumber, el.title || 'Aufgabe', el.points, accent)}
          <div class="task-prompt preline">${escapeHtml(el.content || '')}</div>
          ${renderLines(lineCount, false)}
        </div>
      `;
    }

    case 'writingLines':
      return `
        <div class="task-card">
          <div class="task-head">
            <span class="task-title">${escapeHtml(el.title || 'Notizen & Rechenwege')}</span>
          </div>
          ${renderLines(el.lineCount || 5, false)}
        </div>
      `;

    case 'trafficLight':
      return `
        <div class="traffic-box">
          <div>
            <div class="traffic-title">${escapeHtml(el.title || 'Selbsteinschätzung')}</div>
            <div class="traffic-sub">${escapeHtml(el.content || '')}</div>
          </div>
          <div class="traffic-options">
            <span><i class="tl-dot tl-green"></i> Sicher</span>
            <span><i class="tl-dot tl-yellow"></i> Teilweise</span>
            <span><i class="tl-dot tl-red"></i> Noch üben</span>
          </div>
        </div>
      `;

    case 'pointsBox': {
      const txt = (el.content || 'Erreichte Punkte: ____ / {{TOTAL}}').replace(
        /\{\{TOTAL\}\}/g,
        String(totalPoints)
      );
      return `
        <div class="points-box">
          <strong>${escapeHtml(el.title || 'Auswertung')}:</strong>
          <span>${escapeHtml(txt)}</span>
        </div>
      `;
    }

    default:
      return '';
  }
}

function renderTaskHeader(
  taskNumber: number | undefined,
  title: string,
  points: number | undefined,
  accent: string
): string {
  const numHtml = taskNumber
    ? `<span class="task-num" style="background:${accent}">${taskNumber}</span>`
    : '';
  const ptsHtml =
    typeof points === 'number' && points > 0
      ? `<span class="pts-badge">${points} ${points === 1 ? 'Punkt' : 'Punkte'}</span>`
      : '';
  return `
    <div class="task-head">
      <div class="task-head-left">${numHtml}<span class="task-title">${escapeHtml(title)}</span></div>
      ${ptsHtml}
    </div>
  `;
}

function renderFooter(left: string, right: string): string {
  return `
    <footer class="sheet-footer">
      <span>${escapeHtml(left)}</span>
      <span>${escapeHtml(right)}</span>
    </footer>
  `;
}

function renderWorksheetPageHtml(
  pack: TopicPackSpec,
  ws: WorksheetProject,
  pageIdx: number,
  totalPages: number,
  teacherName: string,
  schoolName: string,
  accent: string
): string {
  const totalPoints = getWorksheetTotalPoints(ws);
  const headerEl = ws.elements.find((e) => e.type === 'headerBanner');
  const subtitle = headerEl?.content || `${pack.subject} · ${pack.gradeLevel}`;
  const heading = headerEl?.title || ws.title;
  const bodyHtml = ws.elements
    .map((el) => renderWorksheetElementHtml(el, totalPoints, accent))
    .join('');

  return `
    <section class="a4-page">
      <div class="sheet-content">
        <div class="ws-banner" style="background:${accent}">
          <div class="ws-banner-sub">${escapeHtml(subtitle)}</div>
          <div class="ws-banner-title">${escapeHtml(heading)}</div>
        </div>
        <div class="name-strip">
          <span><strong>Name:</strong> ____________________________</span>
          <span><strong>Klasse:</strong> __________</span>
          <span><strong>Datum:</strong> ____________</span>
        </div>
        <div class="ws-body">
          ${bodyHtml}
        </div>
      </div>
      ${renderFooter(
        `${schoolName} · ${teacherName} · ${pack.subject}`,
        `${pack.title} · Seite ${pageIdx} / ${totalPages}`
      )}
    </section>
  `;
}

function renderExamTaskHtml(task: ExamTask, accent: string): string {
  const metaParts: string[] = [];
  if (task.afbLevel) metaParts.push(task.afbLevel);
  if (task.difficulty) metaParts.push(task.difficulty);

  let inner = '';
  switch (task.taskFormat) {
    case 'lueckentext': {
      const words = task.clozeWords ? deterministicOrder(task.clozeWords, task.title + task.id) : [];
      inner = `
        <div class="cloze-body">${renderClozeTextHtml(task.prompt, true)}</div>
        ${
          words.length > 0
            ? `<div class="word-bank"><span class="wb-label">Wortspeicher:</span> ${words
                .map((w) => `<span class="wb-word">${escapeHtml(w)}</span>`)
                .join('')}</div>`
            : ''
        }
      `;
      break;
    }

    case 'multipleChoice': {
      const letters = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
      inner = `
        <div class="task-prompt">${escapeHtml(task.prompt)}</div>
        <div class="mc-list">
          ${(task.mcOptions || [])
            .map(
              (opt, idx) => `
              <div class="mc-item">
                <span class="check-sq"></span>
                <span><strong>${letters[idx] || idx + 1})</strong> ${escapeHtml(opt)}</span>
              </div>
            `
            )
            .join('')}
        </div>
      `;
      break;
    }

    case 'wahrFalsch':
      inner = `
        <div class="task-sub">${escapeHtml(task.prompt)}</div>
        <table class="tf-table">
          <thead>
            <tr>
              <th style="text-align:left">Aussage</th>
              <th style="width:16mm;text-align:center">Wahr</th>
              <th style="width:16mm;text-align:center">Falsch</th>
            </tr>
          </thead>
          <tbody>
            ${(task.trueFalseItems || [])
              .map(
                (item, idx) => `
                <tr>
                  <td><strong>${idx + 1}.</strong> ${escapeHtml(item.statement)}</td>
                  <td style="text-align:center"><span class="check-sq"></span></td>
                  <td style="text-align:center"><span class="check-sq"></span></td>
                </tr>
              `
              )
              .join('')}
          </tbody>
        </table>
      `;
      break;

    case 'zuordnung': {
      const pairs = task.matchingPairs || [];
      const rightShuffled = deterministicOrder(
        pairs.map((p) => p.right),
        task.title + task.id
      );
      const letters = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
      inner = `
        <div class="task-sub">${escapeHtml(task.prompt)}</div>
        <table class="match-table">
          <thead>
            <tr>
              <th style="width:43%">Begriff</th>
              <th style="width:12%;text-align:center">Zuord.</th>
              <th style="width:45%">Zuordnung</th>
            </tr>
          </thead>
          <tbody>
            ${pairs
              .map(
                (p, idx) => `
                <tr>
                  <td><strong>${idx + 1}.</strong> ${escapeHtml(p.left)}</td>
                  <td style="text-align:center"><span class="match-box"></span></td>
                  <td><strong>${letters[idx] || idx + 1})</strong> ${escapeHtml(rightShuffled[idx] || '')}</td>
                </tr>
              `
              )
              .join('')}
          </tbody>
        </table>
      `;
      break;
    }

    case 'rechnen':
      inner = `
        <div class="task-prompt preline">${escapeHtml(task.prompt)}</div>
        ${renderLines(task.answerLines || 5, true)}
      `;
      break;

    default:
      inner = `
        <div class="task-prompt preline">${escapeHtml(task.prompt)}</div>
        ${renderLines(task.answerLines || 4, Boolean(task.useGridLines))}
      `;
      break;
  }

  return `
    <div class="task-card">
      <div class="task-head">
        <div class="task-head-left">
          <span class="task-num" style="background:${accent}">${task.number}</span>
          <span class="task-title">${escapeHtml(task.title)}</span>
          ${metaParts.length > 0 ? `<span class="afb-tag">${escapeHtml(metaParts.join(' · '))}</span>` : ''}
        </div>
        <span class="pts-badge">${task.points} ${task.points === 1 ? 'Punkt' : 'Punkte'}</span>
      </div>
      ${inner}
    </div>
  `;
}

function renderExamPagesHtml(
  pack: TopicPackSpec,
  exam: ExamProject,
  startPageIdx: number,
  totalPages: number,
  teacherName: string,
  schoolName: string,
  accent: string
): string {
  const totalPoints = exam.tasks.reduce((sum, t) => sum + t.points, 0);
  const scaleHtml =
    exam.gradingScale && exam.gradingScale.length > 0
      ? `
        <div class="grade-scale">
          <div class="gs-title">Bewertungsschlüssel (${totalPoints} Punkte)</div>
          <div class="gs-grid">
            ${exam.gradingScale
              .map((g) => {
                const minPts = Math.ceil((g.minPercent / 100) * totalPoints);
                return `<div class="gs-cell"><strong>${escapeHtml(g.gradeLabel.replace(/\s*\([^)]*\)/, ''))}</strong><span>ab ${g.minPercent}% (${minPts} P.)</span></div>`;
              })
              .join('')}
          </div>
        </div>
      `
      : '';

  const isKlassenarbeit = exam.examType === 'Klassenarbeit';
  const taskChunks: ExamTask[][] = isKlassenarbeit && exam.tasks.length > 3
    ? [exam.tasks.slice(0, 3), exam.tasks.slice(3)]
    : [exam.tasks];

  return taskChunks
    .map((chunk, chunkIdx) => {
      const pNum = startPageIdx + chunkIdx;
      const isFirst = chunkIdx === 0;
      const isLast = chunkIdx === taskChunks.length - 1;
      return `
        <section class="a4-page">
          <div class="sheet-content">
            ${
              isFirst
                ? `
              <div class="exam-header" style="border-bottom-color:${accent}">
                <div>
                  <div class="exam-type" style="color:${accent}">${escapeHtml(exam.examType)} · ${escapeHtml(exam.subject)} (${escapeHtml(exam.gradeLevel)})</div>
                  <h1 class="exam-title">${escapeHtml(exam.title)}</h1>
                  <div class="exam-meta">Dauer: ${exam.durationMinutes} Minuten &nbsp;·&nbsp; Schwierigkeit: ${escapeHtml(exam.difficulty)} &nbsp;·&nbsp; Gesamtpunkte: ${totalPoints}</div>
                </div>
                <div class="exam-score-box">
                  <div><strong>Punkte:</strong> ___ / ${totalPoints}</div>
                  <div><strong>Note:</strong> _______</div>
                </div>
              </div>
              <div class="name-strip">
                <span><strong>Name:</strong> ____________________________</span>
                <span><strong>Klasse:</strong> __________</span>
                <span><strong>Datum:</strong> ____________</span>
              </div>
              ${exam.introText ? `<div class="exam-intro">${escapeHtml(exam.introText)}</div>` : ''}
            `
                : `
              <div class="exam-cont-head" style="border-bottom-color:${accent}">
                <strong>${escapeHtml(exam.title)}</strong>
                <span>Fortsetzung · Name: ________________________</span>
              </div>
            `
            }
            <div class="ws-body">
              ${chunk.map((t) => renderExamTaskHtml(t, accent)).join('')}
            </div>
            ${isLast ? scaleHtml : ''}
          </div>
          ${renderFooter(
            `${schoolName} · ${teacherName} · ${exam.examType}`,
            `${pack.title} · Seite ${pNum} / ${totalPages}`
          )}
        </section>
      `;
    })
    .join('');
}

function renderBoardNotePageHtml(
  pack: TopicPackSpec,
  bn: TopicBoardNote,
  pageIdx: number,
  totalPages: number,
  teacherName: string,
  schoolName: string,
  accent: string
): string {
  return `
    <section class="a4-page">
      <div class="sheet-content">
        <div class="exam-header" style="border-bottom-color:${accent}">
          <div>
            <div class="exam-type" style="color:${accent}">Tafelaufschrieb · ${escapeHtml(bn.subject)} (${escapeHtml(bn.gradeLevel)})</div>
            <h1 class="exam-title">${escapeHtml(bn.title)}</h1>
          </div>
          <div class="exam-meta">Datum: ____________</div>
        </div>

        <div class="box info-box" style="border-left-color:${accent};margin-bottom:4mm">
          <div class="box-label" style="color:${accent}">Merksatz</div>
          <div class="box-text" style="font-size:10.5pt;font-weight:600">${escapeHtml(bn.merksatz)}</div>
          ${bn.formulaLatex ? `<div class="formula-inline">${escapeHtml(bn.formulaLatex)}</div>` : ''}
        </div>

        <div class="word-bank" style="margin-bottom:4mm">
          <span class="wb-label">Schlüsselwörter:</span>
          ${bn.keyWords.map((w) => `<span class="wb-word">${escapeHtml(w)}</span>`).join('')}
        </div>

        <div class="bn-grid">
          ${bn.sections
            .map(
              (sec) => `
              <div class="bn-card">
                <div class="bn-heading" style="color:${accent}">${escapeHtml(sec.heading)}</div>
                <ul class="bn-list">
                  ${sec.lines.map((l) => `<li>${escapeHtml(l.replace(/^[•✓]\s*/, ''))}</li>`).join('')}
                </ul>
              </div>
            `
            )
            .join('')}
        </div>
      </div>
      ${renderFooter(
        `${schoolName} · ${teacherName} · Tafelaufschrieb`,
        `${pack.title} · Seite ${pageIdx} / ${totalPages}`
      )}
    </section>
  `;
}

function renderExamTopicsPageHtml(
  pack: TopicPackSpec,
  et: TopicExamTopicsOverview,
  pageIdx: number,
  totalPages: number,
  teacherName: string,
  schoolName: string,
  accent: string
): string {
  return `
    <section class="a4-page">
      <div class="sheet-content">
        <div class="exam-header" style="border-bottom-color:${accent}">
          <div>
            <div class="exam-type" style="color:${accent}">Info-Blatt für Schülerinnen und Schüler</div>
            <h1 class="exam-title">Was kommt in der Klassenarbeit dran?</h1>
            <div class="exam-meta">
              <strong>Fach:</strong> ${escapeHtml(et.subject)} (${escapeHtml(et.gradeLevel)}) &nbsp;·&nbsp;
              <strong>Thema:</strong> ${escapeHtml(pack.title)}
            </div>
          </div>
          <div class="exam-score-box">
            <div><strong>Dauer:</strong> ${et.durationMinutes} Min.</div>
            <div><strong>Punkte:</strong> ca. ${et.totalPoints}</div>
          </div>
        </div>

        <div class="name-strip">
          <span><strong>Termin der Klassenarbeit:</strong> ______________________</span>
          <span><strong>Hilfsmittel:</strong> ______________________</span>
        </div>

        <h2 class="section-h2">Themenschwerpunkte</h2>
        <table class="match-table" style="margin-bottom:5mm">
          <thead>
            <tr>
              <th style="width:10mm;text-align:center">Nr.</th>
              <th style="text-align:left">Thema &amp; Schwerpunkt</th>
              <th style="width:20mm;text-align:center">Niveau</th>
              <th style="width:20mm;text-align:center">Punkte</th>
            </tr>
          </thead>
          <tbody>
            ${et.items
              .map(
                (it) => `
                <tr>
                  <td style="text-align:center;font-weight:700">${it.number}</td>
                  <td>
                    <div style="font-weight:700">${escapeHtml(it.title)}</div>
                    <div style="font-size:8.5pt;color:#475569;margin-top:1mm">${escapeHtml(it.focus)}</div>
                  </td>
                  <td style="text-align:center;font-weight:600">${escapeHtml(it.afb)}</td>
                  <td style="text-align:center;font-weight:600">ca. ${it.points} P.</td>
                </tr>
              `
              )
              .join('')}
          </tbody>
        </table>

        <h2 class="section-h2">Checkliste: Das solltest du sicher können</h2>
        <ul class="check-list" style="margin-bottom:5mm">
          ${et.checklist
            .map((item) => `<li><span class="check-sq"></span><span>${escapeHtml(item)}</span></li>`)
            .join('')}
        </ul>

        <div class="box info-box" style="border-left-color:${accent}">
          <div class="box-label" style="color:${accent}">Lern-Tipp</div>
          <div class="box-text">${escapeHtml(et.prepTip)}</div>
        </div>
      </div>
      ${renderFooter(
        `${schoolName} · ${teacherName} · Themenliste Klassenarbeit`,
        `${pack.title} · Seite ${pageIdx} / ${totalPages}`
      )}
    </section>
  `;
}

function renderCoverSheetPageHtml(
  pack: TopicPackSpec,
  tocItems: string[],
  totalPages: number,
  teacherName: string,
  schoolName: string,
  accent: string
): string {
  return `
    <section class="a4-page">
      <div class="cover-frame" style="border-color:${accent}">
        <div class="cover-top">
          <span class="cover-badge" style="background:${accent}">${escapeHtml(pack.subject)}</span>
          <span class="cover-grade">${escapeHtml(pack.gradeLevel)}</span>
        </div>
        <div class="cover-main">
          <div class="cover-kicker">Unterrichts- &amp; Arbeitsblätterpaket</div>
          <h1 class="cover-title">${escapeHtml(pack.title)}</h1>
          <div class="cover-sub">${escapeHtml(pack.subtitle)}</div>
          <p class="cover-desc">${escapeHtml(pack.description)}</p>
        </div>
        <div class="cover-toc">
          <div class="cover-toc-title">Enthaltene Materialien (${tocItems.length})</div>
          <ul class="cover-toc-list">
            ${tocItems
              .map((item) => `<li><span class="check-sq"></span><span>${escapeHtml(item)}</span></li>`)
              .join('')}
          </ul>
        </div>
        <div class="cover-bottom">
          <div><strong>Schule:</strong> ${escapeHtml(schoolName)}</div>
          <div><strong>Lehrkraft:</strong> ${escapeHtml(teacherName)}</div>
          <div><strong>Umfang:</strong> ${totalPages} Seiten (inkl. Deckblatt)</div>
        </div>
      </div>
    </section>
  `;
}

interface SolutionSection {
  heading: string;
  badge: string;
  entries: { label: string; text: string }[];
}

function buildWorksheetSolutionSection(ws: WorksheetProject): SolutionSection | null {
  const entries = ws.elements
    .filter((e) => e.solutionText)
    .map((e) => ({
      label: e.taskNumber ? `Aufgabe ${e.taskNumber}${e.title ? ` (${e.title})` : ''}` : e.title || 'Lösung',
      text: e.solutionText || '',
    }));
  if (entries.length === 0) return null;
  return { heading: ws.title, badge: 'Arbeitsblatt', entries };
}

function buildExamSolutionSection(exam: ExamProject): SolutionSection | null {
  const entries = exam.tasks
    .filter((t) => t.sampleSolution)
    .map((t) => ({
      label: `Aufgabe ${t.number}: ${t.title} (${t.points} P.)`,
      text: `${t.sampleSolution}${t.expectation ? `\nErwartung: ${t.expectation}` : ''}`,
    }));
  if (entries.length === 0) return null;
  return { heading: exam.title, badge: exam.examType, entries };
}

function renderSolutionPagesHtml(
  pack: TopicPackSpec,
  sections: SolutionSection[],
  startPageIdx: number,
  totalPages: number,
  teacherName: string,
  schoolName: string,
  accent: string
): string {
  if (sections.length === 0) return '';
  const perPage = 3;
  const pages: string[] = [];
  for (let i = 0; i < sections.length; i += perPage) {
    const chunk = sections.slice(i, i + perPage);
    const pNum = startPageIdx + Math.floor(i / perPage);
    pages.push(`
      <section class="a4-page">
        <div class="sheet-content">
          <div class="exam-header" style="border-bottom-color:${accent}">
            <div>
              <div class="exam-type" style="color:${accent}">Lösungsblatt · Nur für Lehrkräfte</div>
              <h1 class="exam-title">Musterlösungen: ${escapeHtml(pack.title)}</h1>
              <div class="exam-meta">${escapeHtml(pack.subject)} · ${escapeHtml(pack.gradeLevel)}</div>
            </div>
          </div>
          <div class="sol-stack">
            ${chunk
              .map(
                (sec) => `
                <div class="sol-card">
                  <div class="sol-card-head">
                    <strong>${escapeHtml(sec.heading)}</strong>
                    <span class="sol-badge">${escapeHtml(sec.badge)}</span>
                  </div>
                  ${sec.entries
                    .map(
                      (en) => `
                      <div class="sol-entry">
                        <div class="sol-label">${escapeHtml(en.label)}</div>
                        <div class="sol-text preline">${escapeHtml(en.text)}</div>
                      </div>
                    `
                    )
                    .join('')}
                </div>
              `
              )
              .join('')}
          </div>
        </div>
        ${renderFooter(
          `${schoolName} · ${teacherName} · Lösungsblatt`,
          `${pack.title} · Seite ${pNum} / ${totalPages}`
        )}
      </section>
    `);
  }
  return pages.join('');
}

function getPrintStyles(grayscale: boolean): string {
  return `
  @page { size: A4 portrait; margin: 0; }
  * { box-sizing: border-box; -webkit-print-color-adjust: exact !important; print-color-adjust: exact !important; }
  html, body {
    margin: 0; padding: 0;
    font-family: "Inter", "Plus Jakarta Sans", -apple-system, BlinkMacSystemFont, Arial, sans-serif;
    color: #0f172a; background: #ffffff;
    font-size: 9.5pt; line-height: 1.4;
  }
  .a4-page {
    width: 210mm;
    height: 297mm;
    padding: 12mm 14mm 11mm;
    display: flex;
    flex-direction: column;
    justify-content: space-between;
    page-break-after: always;
    break-after: page;
    overflow: hidden;
    background: #ffffff;
  }
  .a4-page:last-child {
    page-break-after: auto;
    break-after: auto;
  }
  .sheet-content {
    flex: 1;
    display: flex;
    flex-direction: column;
    min-height: 0;
  }
  .sheet-footer {
    margin-top: 3mm;
    padding-top: 2mm;
    border-top: 0.7pt solid #cbd5e1;
    display: flex;
    justify-content: space-between;
    font-size: 7.5pt;
    color: #64748b;
  }
  .ws-banner {
    border-radius: 3mm;
    padding: 4mm 5mm;
    color: #ffffff;
    margin-bottom: 3mm;
    ${grayscale ? 'background:#ffffff !important;color:#0f172a !important;border:1.5pt solid #0f172a;' : ''}
  }
  .ws-banner-sub {
    font-size: 7.5pt;
    text-transform: uppercase;
    letter-spacing: 0.06em;
    opacity: 0.9;
    font-weight: 600;
  }
  .ws-banner-title {
    font-size: 14pt;
    font-weight: 800;
    margin-top: 0.5mm;
    line-height: 1.2;
  }
  .name-strip {
    display: flex;
    justify-content: space-between;
    gap: 4mm;
    padding: 2mm 3mm;
    border: 0.8pt solid #94a3b8;
    border-radius: 1.8mm;
    background: #f8fafc;
    font-size: 8.5pt;
    margin-bottom: 3.5mm;
  }
  .ws-body {
    display: flex;
    flex-direction: column;
    gap: 3mm;
    flex: 1;
  }
  .box {
    border: 0.8pt solid #cbd5e1;
    border-radius: 2mm;
    padding: 2.8mm 3.5mm;
    background: #f8fafc;
  }
  .info-box {
    border-left: 3pt solid #0f172a;
  }
  .box-label {
    font-size: 7.5pt;
    font-weight: 800;
    text-transform: uppercase;
    letter-spacing: 0.05em;
    margin-bottom: 1mm;
  }
  .box-text { font-size: 9pt; color: #1e293b; }
  .formula-box {
    text-align: center;
    background: ${grayscale ? '#f8fafc' : '#eff6ff'};
    border-width: 1pt;
  }
  .formula-title {
    font-size: 7.5pt;
    font-weight: 700;
    text-transform: uppercase;
    color: #475569;
    margin-bottom: 1mm;
  }
  .formula-value {
    font-family: "JetBrains Mono", ui-monospace, monospace;
    font-size: 11.5pt;
    font-weight: 700;
    color: #0f172a;
  }
  .formula-inline {
    display: inline-block;
    margin-top: 2mm;
    padding: 1mm 2.5mm;
    border: 0.7pt solid #94a3b8;
    border-radius: 1.2mm;
    background: #ffffff;
    font-family: ui-monospace, monospace;
    font-size: 9.5pt;
    font-weight: 600;
  }
  .task-card {
    border: 0.8pt solid #cbd5e1;
    border-radius: 2mm;
    padding: 2.8mm 3.5mm;
    background: #ffffff;
    break-inside: avoid;
  }
  .task-head {
    display: flex;
    justify-content: space-between;
    align-items: center;
    gap: 2mm;
    margin-bottom: 1.8mm;
  }
  .task-head-left {
    display: flex;
    align-items: center;
    gap: 2mm;
    min-width: 0;
  }
  .task-num {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    width: 5.5mm;
    height: 5.5mm;
    border-radius: 1.4mm;
    color: #ffffff;
    font-size: 8.5pt;
    font-weight: 800;
    flex-shrink: 0;
    ${grayscale ? 'background:#0f172a !important;' : ''}
  }
  .task-title {
    font-size: 9.8pt;
    font-weight: 700;
    color: #0f172a;
  }
  .afb-tag {
    font-size: 7pt;
    font-weight: 700;
    color: #475569;
    background: #f1f5f9;
    padding: 0.4mm 1.6mm;
    border-radius: 1mm;
  }
  .pts-badge {
    font-size: 7.5pt;
    font-weight: 700;
    border: 0.7pt solid #94a3b8;
    border-radius: 1.2mm;
    padding: 0.5mm 2mm;
    white-space: nowrap;
    background: #f8fafc;
  }
  .task-prompt { font-size: 9.2pt; margin-bottom: 2mm; color: #0f172a; }
  .task-sub { font-size: 8.5pt; color: #475569; margin-bottom: 1.8mm; }
  .preline { white-space: pre-line; }
  .cloze-body { font-size: 9.5pt; line-height: 2; color: #0f172a; }
  .gap-slot { display: inline-flex; align-items: baseline; white-space: nowrap; margin: 0 0.8mm; }
  .gap-num { font-size: 6.5pt; font-weight: 700; color: #475569; margin-right: 0.5mm; }
  .gap-line { display: inline-block; border-bottom: 0.9pt solid #0f172a; height: 3.5mm; }
  .word-bank {
    margin-top: 2mm;
    padding: 1.8mm 2.5mm;
    border: 0.7pt dashed #64748b;
    border-radius: 1.5mm;
    background: #f8fafc;
    font-size: 8.5pt;
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 1.6mm;
  }
  .wb-label { font-weight: 700; color: #334155; margin-right: 1mm; }
  .wb-word {
    border: 0.6pt solid #94a3b8;
    background: #ffffff;
    border-radius: 1mm;
    padding: 0.3mm 2mm;
    font-weight: 600;
  }
  .match-table, .tf-table {
    width: 100%;
    border-collapse: collapse;
    font-size: 8.6pt;
  }
  .match-table th, .match-table td, .tf-table th, .tf-table td {
    border: 0.6pt solid #cbd5e1;
    padding: 1.6mm 2.2mm;
    vertical-align: middle;
  }
  .match-table th, .tf-table th {
    background: #f1f5f9;
    font-weight: 700;
    font-size: 7.8pt;
    color: #334155;
  }
  .match-box {
    display: inline-block;
    width: 7mm;
    height: 5.5mm;
    border: 0.8pt solid #475569;
    border-radius: 1mm;
    background: #ffffff;
  }
  .check-sq {
    display: inline-block;
    width: 3.6mm;
    height: 3.6mm;
    border: 0.9pt solid #334155;
    border-radius: 0.6mm;
    flex-shrink: 0;
    background: #ffffff;
    vertical-align: middle;
  }
  .mc-list { display: flex; flex-direction: column; gap: 1.6mm; margin-top: 1.5mm; }
  .mc-item { display: flex; align-items: center; gap: 2mm; font-size: 9pt; }
  .check-list { list-style: none; padding: 0; margin: 1.5mm 0 0; display: flex; flex-direction: column; gap: 2mm; }
  .check-list li { display: flex; align-items: flex-start; gap: 2.2mm; font-size: 9pt; }
  .write-lines { display: flex; flex-direction: column; gap: 0; margin-top: 1mm; }
  .write-line { height: 7.2mm; border-bottom: 0.6pt solid #94a3b8; }
  .math-grid {
    width: 100%;
    border: 0.7pt solid #94a3b8;
    border-radius: 1mm;
    background-image:
      linear-gradient(to right, #cbd5e1 0.5pt, transparent 0.5pt),
      linear-gradient(to bottom, #cbd5e1 0.5pt, transparent 0.5pt);
    background-size: 5mm 5mm;
    background-color: #ffffff;
  }
  .traffic-box {
    border: 0.8pt solid #cbd5e1;
    border-radius: 2mm;
    padding: 2.6mm 3.5mm;
    display: flex;
    justify-content: space-between;
    align-items: center;
    background: #f8fafc;
    margin-top: auto;
  }
  .traffic-title { font-size: 9pt; font-weight: 700; }
  .traffic-sub { font-size: 7.8pt; color: #64748b; }
  .traffic-options { display: flex; gap: 4mm; font-size: 8.5pt; font-weight: 600; }
  .traffic-options span { display: inline-flex; align-items: center; gap: 1.5mm; }
  .tl-dot { display: inline-block; width: 4.5mm; height: 4.5mm; border-radius: 999px; border: 0.9pt solid #334155; }
  .tl-green { background: ${grayscale ? '#cbd5e1' : '#22c55e'}; }
  .tl-yellow { background: ${grayscale ? '#e2e8f0' : '#facc15'}; }
  .tl-red { background: ${grayscale ? '#ffffff' : '#ef4444'}; }
  .points-box {
    border: 1pt solid #334155;
    border-radius: 2mm;
    padding: 2.4mm 3.5mm;
    background: #f8fafc;
    display: flex;
    justify-content: space-between;
    align-items: center;
    font-size: 8.8pt;
    margin-top: auto;
  }
  .exam-header {
    display: flex;
    justify-content: space-between;
    align-items: flex-start;
    gap: 4mm;
    border-bottom: 2.2pt solid #0f172a;
    padding-bottom: 2.5mm;
    margin-bottom: 3mm;
  }
  .exam-type { font-size: 7.5pt; font-weight: 800; text-transform: uppercase; letter-spacing: 0.06em; }
  .exam-title { font-size: 14.5pt; font-weight: 800; margin: 0.5mm 0 1mm; line-height: 1.2; }
  .exam-meta { font-size: 8.2pt; color: #475569; }
  .exam-score-box {
    border: 1pt solid #334155;
    border-radius: 2mm;
    padding: 2mm 3.5mm;
    font-size: 8.5pt;
    line-height: 1.5;
    white-space: nowrap;
    background: #f8fafc;
  }
  .exam-intro {
    font-size: 8.5pt;
    font-style: italic;
    color: #334155;
    margin-bottom: 3mm;
    padding: 1.6mm 2.5mm;
    background: #f8fafc;
    border-left: 2pt solid #94a3b8;
  }
  .exam-cont-head {
    display: flex;
    justify-content: space-between;
    align-items: center;
    border-bottom: 1.4pt solid #0f172a;
    padding-bottom: 1.5mm;
    margin-bottom: 3mm;
    font-size: 8.5pt;
  }
  .grade-scale {
    margin-top: 3.5mm;
    border: 0.8pt solid #94a3b8;
    border-radius: 2mm;
    padding: 2.2mm 3mm;
    background: #f8fafc;
  }
  .gs-title { font-size: 7.8pt; font-weight: 700; text-transform: uppercase; color: #334155; margin-bottom: 1.5mm; }
  .gs-grid { display: grid; grid-template-columns: repeat(6, 1fr); gap: 1.5mm; }
  .gs-cell {
    border: 0.6pt solid #cbd5e1;
    border-radius: 1.2mm;
    padding: 1.2mm;
    text-align: center;
    background: #ffffff;
    display: flex;
    flex-direction: column;
    font-size: 7.2pt;
  }
  .bn-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 3.5mm; }
  .bn-card {
    border: 0.8pt solid #cbd5e1;
    border-radius: 2mm;
    padding: 3.2mm;
    background: #ffffff;
  }
  .bn-heading { font-size: 9pt; font-weight: 800; margin-bottom: 1.8mm; border-bottom: 0.7pt solid #e2e8f0; padding-bottom: 1mm; }
  .bn-list { margin: 0; padding-left: 4.5mm; font-size: 8.8pt; line-height: 1.5; }
  .bn-list li { margin-bottom: 1.2mm; }
  .section-h2 { font-size: 10.5pt; font-weight: 800; margin: 2mm 0 2mm; color: #0f172a; }
  .cover-frame {
    flex: 1;
    border: 2.5pt solid #0f172a;
    border-radius: 4mm;
    padding: 14mm 12mm;
    display: flex;
    flex-direction: column;
    justify-content: space-between;
    background: #ffffff;
  }
  .cover-top { display: flex; justify-content: space-between; align-items: center; }
  .cover-badge {
    padding: 1.8mm 5mm;
    border-radius: 2mm;
    color: #ffffff;
    font-weight: 800;
    font-size: 10pt;
    text-transform: uppercase;
    letter-spacing: 0.06em;
    ${grayscale ? 'background:#ffffff !important;color:#0f172a !important;border:1.5pt solid #0f172a;' : ''}
  }
  .cover-grade {
    border: 1pt solid #94a3b8;
    border-radius: 2mm;
    padding: 1.5mm 4mm;
    font-weight: 700;
    font-size: 10pt;
  }
  .cover-main { text-align: center; padding: 8mm 4mm; }
  .cover-kicker { font-size: 9pt; text-transform: uppercase; letter-spacing: 0.1em; color: #64748b; font-weight: 700; }
  .cover-title { font-size: 28pt; font-weight: 900; margin: 3mm 0 2mm; line-height: 1.15; color: #0f172a; }
  .cover-sub { font-size: 13pt; font-weight: 600; color: #475569; margin-bottom: 4mm; }
  .cover-desc { font-size: 10pt; color: #334155; max-width: 145mm; margin: 0 auto; line-height: 1.5; }
  .cover-toc {
    border: 1pt solid #cbd5e1;
    border-radius: 3mm;
    padding: 5mm 6mm;
    background: #f8fafc;
  }
  .cover-toc-title { font-size: 9pt; font-weight: 800; text-transform: uppercase; letter-spacing: 0.05em; color: #334155; margin-bottom: 3mm; }
  .cover-toc-list { list-style: none; padding: 0; margin: 0; display: flex; flex-direction: column; gap: 2mm; font-size: 9.2pt; }
  .cover-toc-list li { display: flex; align-items: center; gap: 2.5mm; }
  .cover-bottom {
    border-top: 1pt solid #cbd5e1;
    padding-top: 4mm;
    display: flex;
    justify-content: space-between;
    font-size: 8.8pt;
    color: #334155;
  }
  .sol-stack { display: flex; flex-direction: column; gap: 3.5mm; }
  .sol-card {
    border: 0.8pt solid #94a3b8;
    border-radius: 2mm;
    padding: 3mm 3.5mm;
    background: #f8fafc;
    break-inside: avoid;
  }
  .sol-card-head {
    display: flex;
    justify-content: space-between;
    align-items: center;
    border-bottom: 0.7pt solid #cbd5e1;
    padding-bottom: 1.2mm;
    margin-bottom: 2mm;
    font-size: 9.5pt;
  }
  .sol-badge {
    font-size: 7.2pt;
    font-weight: 700;
    padding: 0.4mm 2mm;
    border-radius: 1mm;
    border: 0.6pt solid #64748b;
    background: #ffffff;
  }
  .sol-entry { margin-bottom: 1.8mm; }
  .sol-entry:last-child { margin-bottom: 0; }
  .sol-label { font-size: 8.2pt; font-weight: 700; color: #0f172a; }
  .sol-text { font-size: 8.4pt; color: #334155; margin-top: 0.4mm; }
  .diagram-frame {
    border: 0.9pt solid #cbd5e1;
    border-radius: 2.5mm;
    padding: 3mm;
    background: #ffffff;
    margin-top: 2mm;
    break-inside: avoid;
  }
  .diagram-frame svg {
    width: 100%;
    height: auto;
    display: block;
    max-height: 112mm;
  }
  .diagram-caption {
    font-size: 7.8pt;
    color: #475569;
    margin-top: 1.5mm;
    text-align: center;
  }
  .label-grid {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 2.5mm 6mm;
    margin-top: 3.5mm;
  }
  .label-row {
    display: flex;
    align-items: center;
    gap: 2.5mm;
    font-size: 8.8pt;
    padding: 1.4mm 0;
  }
  .label-num {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    width: 5.8mm;
    height: 5.8mm;
    border-radius: 50%;
    color: #ffffff;
    font-weight: 700;
    font-size: 8pt;
    flex-shrink: 0;
  }
  .label-line {
    flex: 1;
    border-bottom: 0.9pt solid #334155;
    height: 5mm;
  }
  .label-term-filled {
    font-weight: 700;
    color: #0f172a;
  }
  .label-hint {
    font-size: 7.6pt;
    color: #64748b;
    display: block;
  }
  .diagram-sol-badge {
    display: inline-block;
    font-size: 7.4pt;
    font-weight: 700;
    padding: 0.6mm 2.2mm;
    border-radius: 1.2mm;
    color: #ffffff;
    margin-left: 2mm;
    vertical-align: middle;
  }
  `;
}

function renderDiagramPageHtml(
  pack: TopicPackSpec,
  diagram: TopicDiagramSpec,
  showLabels: boolean,
  showWordBank: boolean,
  pageIdx: number,
  totalPages: number,
  teacherName: string,
  schoolName: string,
  accent: string,
  grayscale: boolean
): string {
  const bankWords = showWordBank
    ? deterministicOrder(diagram.wordBank, diagram.id + diagram.title)
    : [];
  const rowsHtml = diagram.labels
    .map((lbl) => {
      if (showLabels) {
        return `
          <div class="label-row">
            <span class="label-num" style="background:${accent}">${lbl.num}</span>
            <div>
              <span class="label-term-filled">${escapeHtml(lbl.term)}</span>
              ${lbl.hint ? `<span class="label-hint">${escapeHtml(lbl.hint)}</span>` : ''}
            </div>
          </div>
        `;
      }
      return `
        <div class="label-row">
          <span class="label-num" style="background:${accent}">${lbl.num}</span>
          <div style="flex:1;display:flex;flex-direction:column;">
            <span class="label-line"></span>
            ${lbl.hint ? `<span class="label-hint" style="margin-top:0.8mm;">Hinweis: ${escapeHtml(lbl.hint)}</span>` : ''}
          </div>
        </div>
      `;
    })
    .join('');

  return `
    <section class="a4-page">
      <div class="sheet-content">
        <div class="ws-banner" style="background:${accent}">
          <div class="ws-banner-sub">${escapeHtml(pack.subject)} · ${escapeHtml(pack.gradeLevel)} · ${showLabels ? 'Lösungsblatt (beschriftet)' : 'Beschriftungs-Schaubild'}</div>
          <div class="ws-banner-title">${escapeHtml(diagram.title)}</div>
        </div>
        ${
          showLabels
            ? ''
            : `<div class="name-strip">
                <span><strong>Name:</strong> ____________________________</span>
                <span><strong>Klasse:</strong> __________</span>
                <span><strong>Datum:</strong> ____________</span>
              </div>`
        }
        <div class="task-card">
          <div class="task-head">
            <div class="task-head-left">
              <span class="task-num" style="background:${accent}">${showLabels ? 'L' : 'S'}</span>
              <span class="task-title">${showLabels ? 'Musterlösung – Alle Beschriftungen' : 'Arbeitsauftrag: Schaubild beschriften'}</span>
            </div>
            <span class="pts-badge">${diagram.labels.length} Begriffe</span>
          </div>
          ${
            showLabels
              ? `<div class="task-sub">Vergleiche deine Beschriftung mit den eingetragenen Fachbegriffen.</div>`
              : `<div class="task-prompt">${escapeHtml(diagram.taskPrompt)}</div>`
          }
          <div class="diagram-frame">
            ${diagram.renderSvg(showLabels, grayscale)}
            <div class="diagram-caption">${escapeHtml(diagram.caption)}</div>
          </div>
          ${
            !showLabels && bankWords.length > 0
              ? `<div class="word-bank" style="margin-top:3.5mm;">
                  <span class="wb-label">Wortspeicher:</span>
                  ${bankWords.map((w) => `<span class="wb-word">${escapeHtml(w)}</span>`).join('')}
                </div>`
              : ''
          }
        </div>

        <div class="task-card" style="margin-top:3mm;">
          <div class="task-head">
            <span class="task-title">${showLabels ? 'Begriffsübersicht & Kurzbeschreibung' : 'Deine Beschriftung (Nummer 1–' + diagram.labels.length + ')'}</span>
          </div>
          <div class="label-grid">
            ${rowsHtml}
          </div>
        </div>
      </div>
      ${renderFooter(
        `${schoolName} · ${teacherName} · ${showLabels ? 'Lösung Schaubild' : 'Schaubild zum Beschriften'}`,
        `${pack.title} · Seite ${pageIdx} / ${totalPages}`
      )}
    </section>
  `;
}

function openPrintIframe(title: string, bodyHtml: string, grayscale: boolean) {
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
  doc.write(`<!doctype html>
<html lang="de">
<head>
<meta charset="utf-8" />
<title>${escapeHtml(title)}</title>
<style>${getPrintStyles(grayscale)}</style>
</head>
<body>${bodyHtml}</body>
</html>`);
  doc.close();
  window.setTimeout(() => {
    iframe.contentWindow?.focus();
    iframe.contentWindow?.print();
    window.setTimeout(() => {
      if (iframe.parentNode) document.body.removeChild(iframe);
    }, 1500);
  }, 220);
}

export function estimateTopicPackPages(
  content: TopicPackContent,
  options: TopicPackPrintOptions
): number {
  let pages = 0;
  if (options.includeCoverSheet) pages += 1;
  if (options.includeBoardNote) pages += 1;
  pages += (options.worksheetIndices || []).length;
  const diagCount = (options.diagramIndices || []).length;
  pages += diagCount;
  pages += (options.kurztestIndices || []).length;
  if (options.includeKlassenarbeit) {
    pages += content.klassenarbeit.tasks.length > 3 ? 2 : 1;
  }
  if (options.includeExamTopics) pages += 1;
  if (options.includeSolutions) {
    const solCount =
      (options.worksheetIndices || []).length +
      (options.kurztestIndices || []).length +
      (options.includeKlassenarbeit ? 1 : 0);
    if (solCount > 0) pages += Math.ceil(solCount / 3);
    pages += diagCount;
  }
  return pages;
}

function buildTopicPackHtml(
  pack: TopicPackSpec,
  content: TopicPackContent,
  options: TopicPackPrintOptions,
  teacherName: string,
  schoolName: string
): { bodyHtml: string; grayscale: boolean } | null {
  const grayscale = Boolean(options.grayscale);
  const accent = grayscale ? '#0f172a' : pack.accentHex;
  const wsIndices = (options.worksheetIndices || []).filter(
    (idx) => idx >= 0 && idx < content.worksheets.length
  );
  const ktIndices = (options.kurztestIndices || []).filter(
    (idx) => idx >= 0 && idx < content.kurztests.length
  );
  const allDiagrams = pack.diagrams || [];
  const diagIndices = (options.diagramIndices || []).filter(
    (idx) => idx >= 0 && idx < allDiagrams.length
  );
  const showWordBank = options.includeDiagramWordBank !== false;

  const tocItems: string[] = [];
  if (options.includeBoardNote) tocItems.push(`Tafelaufschrieb: ${content.boardNote.title}`);
  wsIndices.forEach((idx) => tocItems.push(content.worksheets[idx].title));
  diagIndices.forEach((idx) => tocItems.push(`Schaubild: ${allDiagrams[idx].title}`));
  ktIndices.forEach((idx) => tocItems.push(content.kurztests[idx].title));
  if (options.includeExamTopics) tocItems.push('Info-Blatt: Was kommt in der Klassenarbeit dran?');
  if (options.includeKlassenarbeit) tocItems.push(content.klassenarbeit.title);

  const solutionSections: SolutionSection[] = [];
  if (options.includeSolutions) {
    wsIndices.forEach((idx) => {
      const s = buildWorksheetSolutionSection(content.worksheets[idx]);
      if (s) solutionSections.push(s);
    });
    ktIndices.forEach((idx) => {
      const s = buildExamSolutionSection(content.kurztests[idx]);
      if (s) solutionSections.push(s);
    });
    if (options.includeKlassenarbeit) {
      const s = buildExamSolutionSection(content.klassenarbeit);
      if (s) solutionSections.push(s);
    }
    if (solutionSections.length > 0 || diagIndices.length > 0) {
      tocItems.push(
        `Lösungsblätter (${solutionSections.length + diagIndices.length} Materialien)`
      );
    }
  }

  const totalPages = estimateTopicPackPages(content, {
    ...options,
    diagramIndices: diagIndices,
  });
  if (totalPages === 0) return null;

  const pageParts: string[] = [];
  let cursor = 1;

  if (options.includeCoverSheet) {
    pageParts.push(
      renderCoverSheetPageHtml(pack, tocItems, totalPages, teacherName, schoolName, accent)
    );
    cursor += 1;
  }
  if (options.includeBoardNote) {
    pageParts.push(
      renderBoardNotePageHtml(
        pack,
        content.boardNote,
        cursor,
        totalPages,
        teacherName,
        schoolName,
        accent
      )
    );
    cursor += 1;
  }
  wsIndices.forEach((idx) => {
    pageParts.push(
      renderWorksheetPageHtml(
        pack,
        content.worksheets[idx],
        cursor,
        totalPages,
        teacherName,
        schoolName,
        accent
      )
    );
    cursor += 1;
  });
  diagIndices.forEach((idx) => {
    pageParts.push(
      renderDiagramPageHtml(
        pack,
        allDiagrams[idx],
        false,
        showWordBank,
        cursor,
        totalPages,
        teacherName,
        schoolName,
        accent,
        grayscale
      )
    );
    cursor += 1;
  });
  ktIndices.forEach((idx) => {
    pageParts.push(
      renderExamPagesHtml(
        pack,
        content.kurztests[idx],
        cursor,
        totalPages,
        teacherName,
        schoolName,
        accent
      )
    );
    cursor += 1;
  });
  if (options.includeExamTopics) {
    pageParts.push(
      renderExamTopicsPageHtml(
        pack,
        content.examTopics,
        cursor,
        totalPages,
        teacherName,
        schoolName,
        accent
      )
    );
    cursor += 1;
  }
  if (options.includeKlassenarbeit) {
    pageParts.push(
      renderExamPagesHtml(
        pack,
        content.klassenarbeit,
        cursor,
        totalPages,
        teacherName,
        schoolName,
        accent
      )
    );
    cursor += content.klassenarbeit.tasks.length > 3 ? 2 : 1;
  }
  if (options.includeSolutions && solutionSections.length > 0) {
    pageParts.push(
      renderSolutionPagesHtml(
        pack,
        solutionSections,
        cursor,
        totalPages,
        teacherName,
        schoolName,
        accent
      )
    );
    cursor += Math.ceil(solutionSections.length / 3);
  }
  if (options.includeSolutions && diagIndices.length > 0) {
    diagIndices.forEach((idx) => {
      pageParts.push(
        renderDiagramPageHtml(
          pack,
          allDiagrams[idx],
          true,
          false,
          cursor,
          totalPages,
          teacherName,
          schoolName,
          accent,
          grayscale
        )
      );
      cursor += 1;
    });
  }

  return { bodyHtml: pageParts.join(''), grayscale };
}

export function printTopicPack(
  pack: TopicPackSpec,
  content: TopicPackContent,
  options: TopicPackPrintOptions,
  teacherName: string,
  schoolName: string
): void {
  const built = buildTopicPackHtml(pack, content, options, teacherName, schoolName);
  if (!built) return;
  openPrintIframe(`${pack.subject} – ${pack.title}`, built.bodyHtml, built.grayscale);
}

export async function downloadTopicPackPdf(
  pack: TopicPackSpec,
  content: TopicPackContent,
  options: TopicPackPrintOptions,
  teacherName: string,
  schoolName: string
): Promise<void> {
  const built = buildTopicPackHtml(pack, content, options, teacherName, schoolName);
  if (!built) return;
  await downloadHtmlAsPdf({
    title: `${pack.subject} - ${pack.title}`,
    bodyHtml: built.bodyHtml,
    extraCss: getPrintStyles(built.grayscale),
    grayscale: built.grayscale,
    pageSelector: '.a4-page',
  });
}

function buildSingleDiagramHtml(
  pack: TopicPackSpec,
  diagram: TopicDiagramSpec,
  showWordBank: boolean,
  includeSolution: boolean,
  grayscale: boolean,
  teacherName: string,
  schoolName: string
): string {
  const accent = grayscale ? '#0f172a' : pack.accentHex;
  const totalPages = includeSolution ? 2 : 1;
  return [
    renderDiagramPageHtml(
      pack,
      diagram,
      false,
      showWordBank,
      1,
      totalPages,
      teacherName,
      schoolName,
      accent,
      grayscale
    ),
    includeSolution
      ? renderDiagramPageHtml(
          pack,
          diagram,
          true,
          false,
          2,
          totalPages,
          teacherName,
          schoolName,
          accent,
          grayscale
        )
      : '',
  ].join('');
}

export function printSingleDiagramFromPack(
  pack: TopicPackSpec,
  diagram: TopicDiagramSpec,
  showWordBank: boolean,
  includeSolution: boolean,
  grayscale: boolean,
  teacherName: string,
  schoolName: string
): void {
  openPrintIframe(
    diagram.title,
    buildSingleDiagramHtml(pack, diagram, showWordBank, includeSolution, grayscale, teacherName, schoolName),
    grayscale
  );
}

export async function downloadSingleDiagramPdf(
  pack: TopicPackSpec,
  diagram: TopicDiagramSpec,
  showWordBank: boolean,
  includeSolution: boolean,
  grayscale: boolean,
  teacherName: string,
  schoolName: string
): Promise<void> {
  await downloadHtmlAsPdf({
    title: `${pack.subject} - ${diagram.title}`,
    bodyHtml: buildSingleDiagramHtml(
      pack,
      diagram,
      showWordBank,
      includeSolution,
      grayscale,
      teacherName,
      schoolName
    ),
    extraCss: getPrintStyles(grayscale),
    grayscale,
    pageSelector: '.a4-page',
  });
}

function buildSingleWorksheetHtml(
  pack: TopicPackSpec,
  ws: WorksheetProject,
  includeSolutions: boolean,
  grayscale: boolean,
  teacherName: string,
  schoolName: string
): string {
  const accent = grayscale ? '#0f172a' : pack.accentHex;
  const solSec = includeSolutions ? buildWorksheetSolutionSection(ws) : null;
  const totalPages = solSec ? 2 : 1;
  return [
    renderWorksheetPageHtml(pack, ws, 1, totalPages, teacherName, schoolName, accent),
    solSec
      ? renderSolutionPagesHtml(pack, [solSec], 2, totalPages, teacherName, schoolName, accent)
      : '',
  ].join('');
}

export function printSingleWorksheetFromPack(
  pack: TopicPackSpec,
  ws: WorksheetProject,
  includeSolutions: boolean,
  grayscale: boolean,
  teacherName: string,
  schoolName: string
): void {
  openPrintIframe(
    ws.title,
    buildSingleWorksheetHtml(pack, ws, includeSolutions, grayscale, teacherName, schoolName),
    grayscale
  );
}

export async function downloadSingleWorksheetPdf(
  pack: TopicPackSpec,
  ws: WorksheetProject,
  includeSolutions: boolean,
  grayscale: boolean,
  teacherName: string,
  schoolName: string
): Promise<void> {
  await downloadHtmlAsPdf({
    title: `${pack.subject} - ${ws.title}`,
    bodyHtml: buildSingleWorksheetHtml(
      pack,
      ws,
      includeSolutions,
      grayscale,
      teacherName,
      schoolName
    ),
    extraCss: getPrintStyles(grayscale),
    grayscale,
    pageSelector: '.a4-page',
  });
}

function buildSingleExamHtml(
  pack: TopicPackSpec,
  exam: ExamProject,
  includeSolutions: boolean,
  grayscale: boolean,
  teacherName: string,
  schoolName: string
): string {
  const accent = grayscale ? '#0f172a' : pack.accentHex;
  const examPageCount = exam.examType === 'Klassenarbeit' && exam.tasks.length > 3 ? 2 : 1;
  const solSec = includeSolutions ? buildExamSolutionSection(exam) : null;
  const totalPages = examPageCount + (solSec ? 1 : 0);
  return [
    renderExamPagesHtml(pack, exam, 1, totalPages, teacherName, schoolName, accent),
    solSec
      ? renderSolutionPagesHtml(
          pack,
          [solSec],
          examPageCount + 1,
          totalPages,
          teacherName,
          schoolName,
          accent
        )
      : '',
  ].join('');
}

export function printSingleExamFromPack(
  pack: TopicPackSpec,
  exam: ExamProject,
  includeSolutions: boolean,
  grayscale: boolean,
  teacherName: string,
  schoolName: string
): void {
  openPrintIframe(
    exam.title,
    buildSingleExamHtml(pack, exam, includeSolutions, grayscale, teacherName, schoolName),
    grayscale
  );
}

export async function downloadSingleExamPdf(
  pack: TopicPackSpec,
  exam: ExamProject,
  includeSolutions: boolean,
  grayscale: boolean,
  teacherName: string,
  schoolName: string
): Promise<void> {
  await downloadHtmlAsPdf({
    title: `${pack.subject} - ${exam.title}`,
    bodyHtml: buildSingleExamHtml(
      pack,
      exam,
      includeSolutions,
      grayscale,
      teacherName,
      schoolName
    ),
    extraCss: getPrintStyles(grayscale),
    grayscale,
    pageSelector: '.a4-page',
  });
}
