import { WorksheetElement, WorksheetProject } from '../types/studio';
import { uid } from './storage';
import { SHEET_DESIGN_PRESETS } from '../data/worksheetDesigns';

export interface SnapGuide {
  axis: 'x' | 'y';
  position: number;
  kind: 'center' | 'edge';
}

export interface RectBox {
  x: number;
  y: number;
  width: number;
  height: number;
}

/**
 * Computes alignment snap guides (Hilfslinien) against page center, margins, and sibling elements.
 */
export function computeSnapGuides(
  dragRect: RectBox,
  siblings: WorksheetElement[],
  pageWidth: number,
  pageHeight: number,
  threshold = 6
): { snappedX: number; snappedY: number; guides: SnapGuide[] } {
  const guides: SnapGuide[] = [];
  let snappedX = dragRect.x;
  let snappedY = dragRect.y;

  const myCenterX = dragRect.x + dragRect.width / 2;
  const myRight = dragRect.x + dragRect.width;
  const myCenterY = dragRect.y + dragRect.height / 2;
  const myBottom = dragRect.y + dragRect.height;

  const xTargets: { pos: number; kind: 'center' | 'edge' }[] = [
    { pos: Math.round(pageWidth / 2), kind: 'center' },
    { pos: 40, kind: 'edge' },
    { pos: pageWidth - 40, kind: 'edge' },
  ];
  const yTargets: { pos: number; kind: 'center' | 'edge' }[] = [
    { pos: Math.round(pageHeight / 2), kind: 'center' },
    { pos: 40, kind: 'edge' },
    { pos: pageHeight - 40, kind: 'edge' },
  ];

  siblings.forEach((s) => {
    xTargets.push({ pos: s.x, kind: 'edge' });
    xTargets.push({ pos: s.x + s.width, kind: 'edge' });
    xTargets.push({ pos: Math.round(s.x + s.width / 2), kind: 'center' });
    yTargets.push({ pos: s.y, kind: 'edge' });
    yTargets.push({ pos: s.y + s.height, kind: 'edge' });
    yTargets.push({ pos: Math.round(s.y + s.height / 2), kind: 'center' });
  });

  let bestDx = threshold + 1;
  let bestXGuide: SnapGuide | null = null;
  for (const t of xTargets) {
    const candidates: [number, number][] = [
      [dragRect.x, t.pos - dragRect.x],
      [myCenterX, t.pos - myCenterX],
      [myRight, t.pos - myRight],
    ];
    for (const [, diff] of candidates) {
      if (Math.abs(diff) <= threshold && Math.abs(diff) < bestDx) {
        bestDx = Math.abs(diff);
        snappedX = dragRect.x + diff;
        bestXGuide = { axis: 'x', position: t.pos, kind: t.kind };
      }
    }
  }
  if (bestXGuide) guides.push(bestXGuide);

  let bestDy = threshold + 1;
  let bestYGuide: SnapGuide | null = null;
  for (const t of yTargets) {
    const candidates: [number, number][] = [
      [dragRect.y, t.pos - dragRect.y],
      [myCenterY, t.pos - myCenterY],
      [myBottom, t.pos - myBottom],
    ];
    for (const [, diff] of candidates) {
      if (Math.abs(diff) <= threshold && Math.abs(diff) < bestDy) {
        bestDy = Math.abs(diff);
        snappedY = dragRect.y + diff;
        bestYGuide = { axis: 'y', position: t.pos, kind: t.kind };
      }
    }
  }
  if (bestYGuide) guides.push(bestYGuide);

  return {
    snappedX: Math.round(snappedX),
    snappedY: Math.round(snappedY),
    guides,
  };
}

/**
 * Safely evaluates simple school arithmetic expressions like "34 + 18" or "7 * 9".
 */
function trySolveSimpleMath(text: string): string | null {
  const cleaned = text
    .replace(/×/g, '*')
    .replace(/·/g, '*')
    .replace(/÷/g, '/')
    .replace(/:/g, '/')
    .replace(/−/g, '-')
    .replace(/,/g, '.');
  const eqMatches = Array.from(
    cleaned.matchAll(/(-?\d+(?:\.\d+)?)\s*([+\-*/])\s*(-?\d+(?:\.\d+)?)/g)
  );
  if (eqMatches.length === 0) return null;
  const results: string[] = [];
  for (const m of eqMatches.slice(0, 6)) {
    const a = Number(m[1]);
    const op = m[2];
    const b = Number(m[3]);
    if (!Number.isFinite(a) || !Number.isFinite(b)) continue;
    let res: number | null = null;
    if (op === '+') res = a + b;
    if (op === '-') res = a - b;
    if (op === '*') res = a * b;
    if (op === '/' && b !== 0) res = a / b;
    if (res === null) continue;
    const formatted = Number.isInteger(res) ? String(res) : res.toFixed(2).replace('.', ',');
    const exprLabel = m[0].replace('.', ',');
    results.push(`${exprLabel} = ${formatted}`);
  }
  return results.length > 0 ? results.join(' · ') : null;
}

/**
 * Deterministically builds sample solutions for all worksheet elements missing a solutionText.
 */
export function generateSolutionsForWorksheet(ws: WorksheetProject): {
  updated: WorksheetProject;
  filledCount: number;
} {
  let filledCount = 0;

  const elements = ws.elements.map((el) => {
    if (el.solutionText && el.solutionText.trim().length > 0) return el;

    let generated = '';

    if (el.type === 'multipleChoice' && el.options && el.options.length > 0) {
      if (el.multiSelect && el.correctIndices && el.correctIndices.length > 0) {
        generated = el.correctIndices
          .map((i) => el.options?.[i])
          .filter(Boolean)
          .join('; ');
      } else if (typeof el.correctIndex === 'number' && el.options[el.correctIndex]) {
        generated = `Richtig: ${String.fromCharCode(65 + el.correctIndex)}) ${el.options[el.correctIndex]}`;
      }
    } else if (el.type === 'trueFalse' && el.trueFalseItems && el.trueFalseItems.length > 0) {
      generated = el.trueFalseItems
        .map((it, idx) => `${idx + 1}. ${it.isTrue ? 'Richtig' : 'Falsch'}`)
        .join(' | ');
    } else if (el.type === 'fillBlank') {
      const gapMatches = Array.from((el.content || '').matchAll(/\[\[(?:\d+:)?([^\]]+)\]\]/g));
      if (gapMatches.length > 0) {
        generated = gapMatches.map((m, i) => `${i + 1}: ${m[1].trim()}`).join(', ');
      } else if (el.clozeWords && el.clozeWords.length > 0) {
        generated = el.clozeWords.map((w, i) => `${i + 1}: ${w}`).join(', ');
      }
    } else if (el.type === 'matching' && el.matchingPairs && el.matchingPairs.length > 0) {
      generated = el.matchingPairs.map((p) => `${p.left} → ${p.right}`).join(' | ');
    } else if (el.type === 'ordering' && el.orderingItems && el.orderingItems.length > 0) {
      generated = el.orderingItems.map((it, idx) => `${idx + 1}. ${it}`).join(' → ');
    } else if (el.type === 'sentenceBuilder' && el.sentenceSolution) {
      generated = el.sentenceSolution;
    } else if (el.type === 'labeling' && el.labelingPoints && el.labelingPoints.length > 0) {
      generated = el.labelingPoints.map((lp) => `${lp.num}: ${lp.answer}`).join(', ');
    } else if (el.type === 'vocabList' && el.vocabPairs && el.vocabPairs.length > 0) {
      generated = el.vocabPairs.map((v) => `${v.term} = ${v.translation}`).join(' | ');
    } else if (el.type === 'anagram' && el.anagramWords && el.anagramWords.length > 0) {
      generated = el.anagramWords.join(', ');
    } else if (el.type === 'wordSearch' && el.wordSearchWords && el.wordSearchWords.length > 0) {
      generated = `Gesuchte Wörter: ${el.wordSearchWords.join(', ')}`;
    } else if (el.type === 'clockFace' && typeof el.clockHour === 'number') {
      const hh = String(el.clockHour).padStart(2, '0');
      const mm = String(el.clockMinute ?? 0).padStart(2, '0');
      generated = `Uhrzeit: ${hh}:${mm} Uhr`;
    } else if (el.type === 'fractionBar' && typeof el.fractionNum === 'number' && typeof el.fractionDen === 'number') {
      generated = `Bruch: ${el.fractionNum}/${el.fractionDen}`;
    } else if (el.type === 'calcBox' || el.type === 'formula' || el.type === 'wordProblem' || el.type === 'taskBox') {
      const mathRes = trySolveSimpleMath(`${el.latex || ''} ${el.content || ''}`);
      if (mathRes) {
        generated = mathRes;
      } else if (el.type === 'taskBox' || el.type === 'wordProblem') {
        generated = 'Individuelle Schülerlösung (Rechnung/Begründung prüfen & Punkte gemäß Raster vergeben).';
      }
    } else if (el.type === 'freeAnswer' || el.type === 'writingLines') {
      generated = 'Erwartungshorizont: Fachbegriffe korrekt verwenden, vollständig in Sätzen antworten.';
    } else if (el.type === 'chart' && el.chartData && el.chartData.length > 0) {
      const maxItem = [...el.chartData].sort((a, b) => b.value - a.value)[0];
      const minItem = [...el.chartData].sort((a, b) => a.value - b.value)[0];
      const sum = el.chartData.reduce((s, d) => s + d.value, 0);
      generated = `Max: ${maxItem.label} (${maxItem.value}), Min: ${minItem.label} (${minItem.value}), Summe: ${sum}.`;
    } else if (el.type === 'mindmap' && el.mindmapCenter) {
      generated = `Zentralbegriff: ${el.mindmapCenter} – sinnvolle Fachbegriffe je Ast (${(el.mindmapBranches || []).join(', ')}).`;
    }

    if (generated) {
      filledCount++;
      return { ...el, solutionText: generated };
    }
    return el;
  });

  return {
    updated: { ...ws, elements, updatedAt: new Date().toISOString() },
    filledCount,
  };
}

/**
 * Counts how many elements on the worksheet are currently missing a sample solution.
 */
export function countMissingSolutions(ws: WorksheetProject): number {
  return generateSolutionsForWorksheet(ws).filledCount;
}

/**
 * Visually polishes a worksheet WITHOUT changing any task content, text, or answers.
 */
export function beautifyWorksheet(ws: WorksheetProject, pageWidth: number): WorksheetProject {
  const marginX = 44;
  const usableW = pageWidth - marginX * 2;
  const gap = 14;

  // Match current design preset or pick by subject
  const subj = (ws.subject || '').toLowerCase();
  const preset =
    SHEET_DESIGN_PRESETS.find((p) => p.id === ws.designStyle) ||
    SHEET_DESIGN_PRESETS.find((p) => subj.includes(p.id)) ||
    SHEET_DESIGN_PRESETS.find((p) => p.id === 'klassisch_schulbuch') ||
    SHEET_DESIGN_PRESETS[0];

  const byPage = new Map<number, WorksheetElement[]>();
  ws.elements.forEach((el) => {
    const arr = byPage.get(el.page) || [];
    arr.push(el);
    byPage.set(el.page, arr);
  });

  const polished = new Map<string, WorksheetElement>();

  byPage.forEach((pageEls) => {
    const sorted = [...pageEls].sort((a, b) => a.y - b.y || a.x - b.x);
    let curY = 44;

    sorted.forEach((el) => {
      const baseStyle: Partial<WorksheetElement> =
        el.type === 'headerBanner'
          ? {
              bgColor: preset.bannerBg,
              textColor: preset.bannerText,
              fontFamily: preset.elementFont,
              borderRadius: Math.max(8, preset.cardRadius),
              borderWidth: 0,
              paddingPx: 14,
              boxShadow: true,
            }
          : el.type === 'title'
          ? {
              fontFamily: preset.elementFont,
              fontWeight: 'bold',
              fontSize: Math.max(el.fontSize || 20, 20),
              textColor: preset.bannerBg !== 'transparent' && preset.bannerBg !== '#ffffff' ? preset.bannerBg : '#0f172a',
              borderWidth: 0,
              bgColor: 'transparent',
            }
          : el.type === 'subtitle'
          ? {
              fontFamily: preset.elementFont,
              textColor: '#475569',
              fontSize: Math.max(el.fontSize || 13, 12),
              borderWidth: 0,
              bgColor: 'transparent',
            }
          : el.type === 'divider'
          ? {
              borderColor: preset.cardBorder,
              paddingPx: 2,
              bgColor: 'transparent',
            }
          : el.type === 'image'
          ? {
              borderRadius: preset.cardRadius,
              borderColor: preset.cardBorder,
            }
          : {
              fontFamily: preset.elementFont,
              bgColor: preset.cardBg === 'transparent' ? '#ffffff' : preset.cardBg,
              borderColor: preset.cardBorder,
              borderWidth: el.borderStyle === 'none' ? 0 : 1,
              borderStyle: el.borderStyle === 'none' ? 'none' : preset.cardBorderStyle,
              borderRadius: preset.cardRadius,
              paddingPx: 12,
              boxShadow: false,
            };

      if (el.locked) {
        polished.set(el.id, { ...el, ...baseStyle });
        curY = Math.max(curY, el.y + el.height + gap);
        return;
      }

      const keepCompact =
        el.width < usableW * 0.56 &&
        !['headerBanner', 'title', 'subtitle', 'nameDate', 'divider', 'pointsBox', 'rubric'].includes(el.type);
      const nextWidth = keepCompact ? el.width : usableW;
      const nextX = keepCompact ? Math.max(marginX, Math.min(pageWidth - marginX - nextWidth, el.x)) : marginX;

      polished.set(el.id, {
        ...el,
        ...baseStyle,
        x: nextX,
        y: curY,
        width: nextWidth,
      });
      curY += el.height + gap;
    });
  });

  // Sequentially renumber task elements across pages
  let taskIdx = 1;
  const taskOrder = ws.elements
    .filter((e) => e.showTaskNumber || e.taskNumber)
    .sort((a, b) => a.page - b.page || (polished.get(a.id)?.y ?? a.y) - (polished.get(b.id)?.y ?? b.y))
    .map((e) => e.id);
  const taskNumMap = new Map<string, number>();
  taskOrder.forEach((id) => taskNumMap.set(id, taskIdx++));

  return {
    ...ws,
    designStyle: preset.id,
    pageBgColor: preset.pageBgColor,
    pageBorderStyle: preset.pageBorderStyle,
    elements: ws.elements.map((e) => {
      const next = polished.get(e.id) || e;
      if (taskNumMap.has(e.id)) {
        return { ...next, taskNumber: taskNumMap.get(e.id), showTaskNumber: true };
      }
      return next;
    }),
    updatedAt: new Date().toISOString(),
  };
}

/**
 * Shuffles task blocks on the active page (leaving header/title/nameDate/rubric/pointsBox anchored)
 * and renumbers all tasks cleanly.
 */
export function shuffleWorksheetTasks(ws: WorksheetProject, activePage: number): WorksheetProject {
  const fixedTypes = new Set([
    'headerBanner',
    'title',
    'subtitle',
    'nameDate',
    'pointsBox',
    'rubric',
    'divider',
  ]);
  const onPage = ws.elements
    .filter((e) => e.page === activePage)
    .sort((a, b) => a.y - b.y || a.x - b.x);

  const movable = onPage.filter((e) => !e.locked && !fixedTypes.has(e.type));
  if (movable.length <= 1) return ws;

  // Record original vertical slots
  const slots = movable.map((e) => ({ x: e.x, y: e.y, width: e.width }));
  const shuffled = [...movable];
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    const tmp = shuffled[i];
    shuffled[i] = shuffled[j];
    shuffled[j] = tmp;
  }

  // Re-stack smoothly from the top slot so heights don't overlap
  const gap = 14;
  let curY = slots[0].y;
  const movedMap = new Map<string, { x: number; y: number; width: number }>();
  shuffled.forEach((el, idx) => {
    const slot = slots[idx] || slots[0];
    movedMap.set(el.id, { x: slot.x, y: curY, width: el.width });
    curY += el.height + gap;
  });

  const updatedEls = ws.elements.map((el) => {
    const pos = movedMap.get(el.id);
    let next = pos ? { ...el, x: pos.x, y: pos.y, width: pos.width } : el;
    if (next.type === 'multipleChoice' && next.options && next.options.length > 1) {
      const paired = next.options.map((opt, idx) => ({
        opt,
        wasSingle: next.correctIndex === idx,
        wasMulti: Boolean(next.correctIndices?.includes(idx)),
      }));
      for (let i = paired.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        const tmp = paired[i];
        paired[i] = paired[j];
        paired[j] = tmp;
      }
      next = {
        ...next,
        options: paired.map((p) => p.opt),
        correctIndex: paired.findIndex((p) => p.wasSingle),
        correctIndices: paired.map((p, idx) => (p.wasMulti ? idx : -1)).filter((i) => i >= 0),
      };
    }
    if (next.type === 'ordering' && next.orderingItems && next.orderingItems.length > 1) {
      const order = next.orderingItems.map((_, i) => i);
      for (let i = order.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        const tmp = order[i];
        order[i] = order[j];
        order[j] = tmp;
      }
      next = { ...next, orderingDisplayOrder: order };
    }
    return next;
  });

  // Renumber tasks sequentially
  let num = 1;
  const orderIds = [...updatedEls]
    .filter((e) => e.showTaskNumber || e.taskNumber)
    .sort((a, b) => a.page - b.page || a.y - b.y)
    .map((e) => e.id);
  const numMap = new Map<string, number>();
  orderIds.forEach((id) => numMap.set(id, num++));

  return {
    ...ws,
    elements: updatedEls.map((el) =>
      numMap.has(el.id) ? { ...el, taskNumber: numMap.get(el.id), showTaskNumber: true } : el
    ),
    updatedAt: new Date().toISOString(),
  };
}

/**
 * Swaps all elements between two pages cleanly (page reordering).
 */
export function swapWorksheetPages(
  ws: WorksheetProject,
  pageA: number,
  pageB: number
): WorksheetProject {
  if (pageA === pageB || pageA < 1 || pageB < 1 || pageA > ws.pageCount || pageB > ws.pageCount) {
    return ws;
  }
  return {
    ...ws,
    elements: ws.elements.map((el) => {
      if (el.page === pageA) return { ...el, page: pageB };
      if (el.page === pageB) return { ...el, page: pageA };
      return el;
    }),
    updatedAt: new Date().toISOString(),
  };
}

/**
 * Creates a grading rubric element automatically calibrated to the worksheet's total points.
 */
export function generateWorksheetRubricElement(
  ws: WorksheetProject,
  page: number,
  y: number,
  pageWidth: number
): WorksheetElement {
  const usableW = Math.max(420, pageWidth - 88);
  const total = Math.max(
    1,
    ws.elements.reduce((sum, el) => sum + (Number(el.points) || 0), 0)
  );
  const p1 = Math.max(1, Math.round(total * 0.4));
  const p2 = Math.max(1, Math.round(total * 0.25));
  const p3 = Math.max(1, Math.round(total * 0.2));
  const p4 = Math.max(1, total - p1 - p2 - p3);

  return {
    id: uid('wse'),
    type: 'rubric',
    page,
    x: 44,
    y,
    width: usableW,
    height: 175,
    title: `Bewertungsraster (Gesamt: ${total} Punkte)`,
    content: 'Kriterienorientierte Rückmeldung zum Arbeitsblatt:',
    tableData: [
      ['Kriterium', 'Voll erfüllt', 'Teilweise erfüllt', 'Noch üben', 'Punkte'],
      ['Fachliche Richtigkeit', 'Korrekt & vollständig', 'Meist korrekt', 'Lückenhaft', `___ / ${p1} P.`],
      ['Rechenweg / Begründung', 'Klar nachvollziehbar', 'Ansätze erkennbar', 'Fehlt weitgehend', `___ / ${p2} P.`],
      ['Fachsprache & Rechtschreibung', 'Sicher angewendet', 'Einzelne Fehler', 'Häufig unsicher', `___ / ${p3} P.`],
      ['Form & Sauberkeit', 'Übersichtlich', 'Akzeptabel', 'Unübersichtlich', `___ / ${p4} P.`],
    ],
    bgColor: '#f8fafc',
    borderColor: '#cbd5e1',
    borderWidth: 1,
    borderStyle: 'solid',
    borderRadius: 8,
    paddingPx: 10,
    fontSize: 11,
    fontFamily: 'DM Sans',
  };
}

/**
 * Deterministic Aufgaben-Generator by subject, grade, difficulty & topic.
 */
export function generateTopicTaskPack(params: {
  subject: string;
  gradeLevel: string;
  topic: string;
  difficulty: 'Leicht' | 'Mittel' | 'Anspruchsvoll';
  count: number;
  page: number;
  startY: number;
  pageWidth: number;
  startTaskNumber: number;
}): WorksheetElement[] {
  const { subject, gradeLevel, topic, difficulty, count, page, startY, pageWidth, startTaskNumber } = params;
  const w = Math.max(420, pageWidth - 88);
  const t = topic.trim() || 'Wichtige Grundlagen';
  const subj = subject.trim() || 'Allgemein';
  const isMath = /math/i.test(subj);
  const ptsBase = difficulty === 'Leicht' ? 2 : difficulty === 'Mittel' ? 4 : 6;
  const starPrefix = difficulty === 'Leicht' ? '★ ' : difficulty === 'Mittel' ? '★★ ' : '★★★ ';

  const templates: (() => WorksheetElement)[] = [
    () => ({
      id: uid('wse'),
      type: 'multipleChoice',
      page,
      x: 44,
      y: startY,
      width: w,
      height: 158,
      title: `${starPrefix}Überblick: ${t}`,
      content: `Kreuze die Aussage an, die im Bereich ${subj} (${gradeLevel}) zum Thema „${t}“ am besten passt:`,
      taskNumber: startTaskNumber,
      showTaskNumber: true,
      points: ptsBase,
      showPoints: true,
      difficulty,
      options: [
        `Grundbegriffe zu „${t}“ werden systematisch angewendet und überprüft.`,
        `Bei „${t}“ spielen Beispiele und Zusammenhänge keine Rolle.`,
        `Ergebnisse zu „${t}“ müssen niemals begründet werden.`,
      ],
      correctIndex: 0,
      bgColor: '#ffffff',
      borderColor: '#cbd5e1',
      borderWidth: 1,
      borderStyle: 'solid',
      borderRadius: 8,
      paddingPx: 12,
      fontSize: 12,
      fontFamily: 'DM Sans',
      solutionText: `Richtig: A) Grundbegriffe zu „${t}“ werden systematisch angewendet und überprüft.`,
    }),
    () => ({
      id: uid('wse'),
      type: isMath ? 'calcBox' : 'fillBlank',
      page,
      x: 44,
      y: startY,
      width: w,
      height: 156,
      title: isMath ? `${starPrefix}Rechentraining: ${t}` : `${starPrefix}Fachbegriffe sichern: ${t}`,
      content: isMath
        ? difficulty === 'Leicht'
          ? 'Berechne im Kopf oder schriftlich: 12 + 18 ; 45 - 17 ; 6 * 7'
          : difficulty === 'Mittel'
          ? 'Berechne sauber mit Rechenweg: 125 + 348 ; 640 - 275 ; 18 * 12'
          : 'Berechne und prüfe mit der Umkehraufgabe: 48 * 25 ; 936 / 12 ; 1450 - 678'
        : `Im Thema „${t}“ (${subj}) ist es wichtig, [[1:Fachbegriffe]] genau zu kennen und mit passenden [[2:Beispielen]] sicher zu [[3:erklären]].`,
      latex: isMath
        ? difficulty === 'Leicht'
          ? '12 + 18 = ___   |   45 - 17 = ___'
          : '125 + 348 = ___   |   18 · 12 = ___'
        : undefined,
      clozeWords: isMath ? undefined : ['Fachbegriffe', 'Beispielen', 'erklären'],
      showWordBank: !isMath,
      shuffleWordBank: !isMath,
      showGapNumbers: true,
      gapStyle: 'line',
      taskNumber: startTaskNumber + 1,
      showTaskNumber: true,
      points: ptsBase + 1,
      showPoints: true,
      difficulty,
      bgColor: '#ffffff',
      borderColor: '#cbd5e1',
      borderWidth: 1,
      borderStyle: 'solid',
      borderRadius: 8,
      paddingPx: 12,
      fontSize: 12,
      fontFamily: 'DM Sans',
      solutionText: isMath ? undefined : '1: Fachbegriffe, 2: Beispielen, 3: erklären',
    }),
    () => ({
      id: uid('wse'),
      type: 'trueFalse',
      page,
      x: 44,
      y: startY,
      width: w,
      height: 158,
      title: `${starPrefix}Wahr oder Falsch? (${t})`,
      content: `Prüfe jede Aussage zum Thema „${t}“ und kreuze an:`,
      taskNumber: startTaskNumber + 2,
      showTaskNumber: true,
      points: ptsBase,
      showPoints: true,
      difficulty,
      trueFalseItems: [
        { statement: `Das Thema „${t}“ gehört zum Fach ${subj}.`, isTrue: true },
        { statement: `Fachbegriffe erleichtern die Erklärung von „${t}“.`, isTrue: true },
        { statement: `Beim Bearbeiten von „${t}“ darf man wichtige Schritte weglassen.`, isTrue: false },
      ],
      bgColor: '#ffffff',
      borderColor: '#cbd5e1',
      borderWidth: 1,
      borderStyle: 'solid',
      borderRadius: 8,
      paddingPx: 12,
      fontSize: 12,
      fontFamily: 'DM Sans',
      solutionText: '1. Richtig | 2. Richtig | 3. Falsch',
    }),
    () => ({
      id: uid('wse'),
      type: 'freeAnswer',
      page,
      x: 44,
      y: startY,
      width: w,
      height: difficulty === 'Anspruchsvoll' ? 195 : 165,
      title: `${starPrefix}${difficulty === 'Anspruchsvoll' ? 'Beurteilen & Übertragen' : 'Erklären in eigenen Worten'}: ${t}`,
      content:
        difficulty === 'Leicht'
          ? `Nenne zwei wichtige Dinge, die du über „${t}“ gelernt hast.`
          : difficulty === 'Mittel'
          ? `Erkläre das Thema „${t}“ in 3–4 vollständigen Sätzen und nenne ein passendes Beispiel.`
          : `Bewerte die Bedeutung von „${t}“ im Alltag oder Unterricht. Begründe deine Antwort ausführlich mit mindestens zwei Fachbegriffen.`,
      lineCount: difficulty === 'Leicht' ? 3 : difficulty === 'Mittel' ? 4 : 6,
      taskNumber: startTaskNumber + 3,
      showTaskNumber: true,
      points: ptsBase + 2,
      showPoints: true,
      difficulty,
      bgColor: '#ffffff',
      borderColor: '#cbd5e1',
      borderWidth: 1,
      borderStyle: 'solid',
      borderRadius: 8,
      paddingPx: 12,
      fontSize: 12,
      fontFamily: 'DM Sans',
      solutionText: `Erwartet: ${difficulty === 'Leicht' ? '2 passende Kernaussagen' : difficulty === 'Mittel' ? 'klare Erklärung + Beispiel' : 'fundierte Bewertung mit Fachbegriffen'} zu „${t}“.`,
    }),
    () => ({
      id: uid('wse'),
      type: 'matching',
      page,
      x: 44,
      y: startY,
      width: w,
      height: 162,
      title: `${starPrefix}Zuordnen: ${t}`,
      content: `Verbinde die Begriffe links mit den passenden Erklärungen rechts:`,
      matchingPairs: [
        { left: `Kernbegriff (${t})`, right: 'Zentrale Idee des Themas' },
        { left: 'Beispiel', right: 'Anschauliche Anwendung im Alltag' },
        { left: 'Überprüfung', right: 'Kontrolle des eigenen Ergebnisses' },
      ],
      taskNumber: startTaskNumber + 4,
      showTaskNumber: true,
      points: 3,
      showPoints: true,
      difficulty,
      bgColor: '#ffffff',
      borderColor: '#cbd5e1',
      borderWidth: 1,
      borderStyle: 'solid',
      borderRadius: 8,
      paddingPx: 12,
      fontSize: 12,
      fontFamily: 'DM Sans',
      solutionText: `Kernbegriff (${t}) → Zentrale Idee | Beispiel → Anwendung | Überprüfung → Kontrolle`,
    }),
  ];

  const chosen = templates.slice(0, Math.max(1, Math.min(count, templates.length)));
  let curY = startY;
  return chosen.map((build, idx) => {
    const el = build();
    const placed = {
      ...el,
      y: curY,
      taskNumber: startTaskNumber + idx,
    };
    curY += placed.height + 14;
    return placed;
  });
}

/**
 * Creates 3 differentiated tasks (★ Basis, ★★ Mittel, ★★★ Profi) or a single chosen tier on one topic.
 */
export function generateDifferentiatedTasks(params: {
  subject: string;
  gradeLevel: string;
  topic: string;
  level: 'Leicht' | 'Mittel' | 'Anspruchsvoll' | 'alle';
  page: number;
  startY: number;
  pageWidth: number;
  startTaskNumber: number;
}): WorksheetElement[] {
  const { subject, gradeLevel, topic, level, page, startY, pageWidth, startTaskNumber } = params;
  const w = Math.max(420, pageWidth - 88);
  const t = topic.trim() || 'Aktuelles Unterrichtsthema';
  const levels: ('Leicht' | 'Mittel' | 'Anspruchsvoll')[] =
    level === 'alle' ? ['Leicht', 'Mittel', 'Anspruchsvoll'] : [level];

  const styleByLevel = {
    Leicht: {
      bg: '#ecfdf5',
      border: '#6ee7b7',
      badge: '★ Basis-Niveau (mit Hilfestellung)',
      pts: 3,
      lines: 3,
      prompt: `Lies die Stichworte zu „${t}“ (${subject}, ${gradeLevel}). Vervollständige die Sätze oder kreuze die richtige Antwort an. Tipp: Nutze den Merkkasten!`,
      solution: `Basis: Kernaussagen zu „${t}“ korrekt wiedergeben.`,
    },
    Mittel: {
      bg: '#eff6ff',
      border: '#93c5fd',
      badge: '★★ Standard-Niveau (selbstständig)',
      pts: 5,
      lines: 4,
      prompt: `Erkläre den Zusammenhang beim Thema „${t}“ (${subject}, ${gradeLevel}) in eigenen Worten und ergänze ein passendes Beispiel.`,
      solution: `Standard: Fachlich korrekte Erklärung zu „${t}“ + ein stimmiges Beispiel.`,
    },
    Anspruchsvoll: {
      bg: '#fef3c7',
      border: '#fcd34d',
      badge: '★★★ Profi-Niveau (Transfer & Begründung)',
      pts: 7,
      lines: 5,
      prompt: `Übertrage dein Wissen zu „${t}“ (${subject}, ${gradeLevel}) auf eine neue Fragestellung. Vergleiche zwei Sichtweisen und begründe dein Fazit mit Fachbegriffen.`,
      solution: `Profi: Differenzierter Vergleich, Transferleistung und begründetes Fazit mit Fachsprache.`,
    },
  };

  let curY = startY;
  return levels.map((lv, idx) => {
    const cfg = styleByLevel[lv];
    const h = 152 + (cfg.lines - 3) * 18;
    const el: WorksheetElement = {
      id: uid('wse'),
      type: 'freeAnswer',
      page,
      x: 44,
      y: curY,
      width: w,
      height: h,
      title: `${cfg.badge} · ${t}`,
      content: cfg.prompt,
      lineCount: cfg.lines,
      taskNumber: startTaskNumber + idx,
      showTaskNumber: true,
      points: cfg.pts,
      showPoints: true,
      difficulty: lv,
      bgColor: cfg.bg,
      borderColor: cfg.border,
      borderWidth: 1.5,
      borderStyle: 'solid',
      borderRadius: 10,
      paddingPx: 12,
      fontSize: 12,
      fontFamily: 'DM Sans',
      solutionText: cfg.solution,
    };
    curY += h + 14;
    return el;
  });
}
