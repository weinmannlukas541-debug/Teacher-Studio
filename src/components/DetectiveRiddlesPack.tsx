import React, { useMemo, useState } from 'react';
import {
  BookOpen,
  CheckSquare,
  Droplet,
  Eye,
  EyeOff,
  FileKey2,
  Layers,
  Lightbulb,
  Printer,
  Scissors,
  Search,
  Square,
} from 'lucide-react';
import {
  BIG_DETECTIVE_RIDDLES,
  BigDetectiveRiddle,
  DETECTIVE_RIDDLES,
  DetectiveRiddle,
} from '../data/detectiveRiddles';

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function buildShortCardHtml(r: DetectiveRiddle, inkSaver: boolean): string {
  const accent = inkSaver ? '#0f172a' : '#1e293b';
  const badgeBg = inkSaver ? '#ffffff' : '#fef3c7';
  const badgeBorder = inkSaver ? '#0f172a' : '#d97706';
  const badgeText = inkSaver ? '#0f172a' : '#92400e';
  const softBg = inkSaver ? '#ffffff' : '#f8fafc';
  const witnessHtml = r.witnesses
    .map(
      (w) =>
        `<div class="dr-witness"><span class="dr-wname">${escapeHtml(w.name)}:</span> ${escapeHtml(
          w.statement
        )}</div>`
    )
    .join('');
  const cluesHtml =
    r.clues && r.clues.length > 0
      ? `<div class="dr-clues"><strong>Hinweise:</strong> ${r.clues
          .map((c) => `<span>• ${escapeHtml(c)}</span>`)
          .join(' ')}</div>`
      : '';
  const questionsHtml = r.questions
    .map(
      (q, i) =>
        `<div class="dr-q">
          <div class="dr-qtext">${i + 1}. ${escapeHtml(q)}</div>
          <div class="dr-line"></div>
        </div>`
    )
    .join('');

  return `
  <article class="dr-card ${inkSaver ? 'dr-bw' : ''}">
    <div class="dr-head" style="border-bottom: 1.5px solid ${accent};">
      <div class="dr-head-left">
        <span class="dr-stamp" style="background:${badgeBg};border:1px solid ${badgeBorder};color:${badgeText};">${escapeHtml(
          r.caseNumber
        )}</span>
        <span class="dr-title">${escapeHtml(r.title)}</span>
      </div>
      <div class="dr-meta">${escapeHtml(r.location)} · ${escapeHtml(r.time)} · <strong>${escapeHtml(
        r.difficulty
      )}</strong></div>
    </div>

    <div class="dr-story">${escapeHtml(r.story)}</div>
    ${cluesHtml}

    <div class="dr-section-label">Zeugenaussagen</div>
    <div class="dr-witnesses" style="background:${softBg};">
      ${witnessHtml}
    </div>

    <div class="dr-section-label">Deine Fragen</div>
    <div class="dr-questions">${questionsHtml}</div>

    <div class="dr-footer">
      <span>Detektiv-Akte · Halbseite A4</span>
      <span>Name: ________________________</span>
    </div>
  </article>`;
}

function buildBigDuplexHtml(r: BigDetectiveRiddle, inkSaver: boolean): string {
  const accent = '#0f172a';
  const badgeBg = inkSaver ? '#ffffff' : '#fef3c7';
  const badgeBorder = inkSaver ? '#0f172a' : '#d97706';
  const badgeText = inkSaver ? '#0f172a' : '#92400e';
  const softBg = inkSaver ? '#ffffff' : '#f8fafc';

  const storyHtml = r.story.map((p) => `<p class="bg-story-p">${escapeHtml(p)}</p>`).join('');
  const evidenceHtml = r.evidence.map((e) => `<li>&#9744; ${escapeHtml(e)}</li>`).join('');
  const witnessHtml = r.witnesses
    .map(
      (w) =>
        `<div class="bg-witness"><span class="bg-wname">${escapeHtml(w.name)}:</span> ${escapeHtml(
          w.statement
        )}</div>`
    )
    .join('');

  const suspectsHtml = r.suspects
    .map((s) => `<span class="bg-suspect">&#9744; ${escapeHtml(s)}</span>`)
    .join('');

  const questionsHtml = r.questions
    .map(
      (q, i) =>
        `<div class="bg-q">
          <div class="bg-qtext">${i + 1}. ${escapeHtml(q)}</div>
          <div class="bg-line"></div>
          <div class="bg-line"></div>
        </div>`
    )
    .join('');

  return `
  <!-- VORDERSEITE: TEXT & ZEUGEN -->
  <section class="bg-page ${inkSaver ? 'dr-bw' : ''}">
    <div class="bg-head" style="border-bottom:2px solid ${accent};">
      <div class="bg-head-top">
        <span class="dr-stamp" style="background:${badgeBg};border:1px solid ${badgeBorder};color:${badgeText};font-size:8.5pt;padding:0.9mm 2.6mm;">${escapeHtml(
          r.caseNumber
        )} · VORDERSEITE</span>
        <span class="bg-meta-side">${escapeHtml(r.difficulty)} · Duplexdruck: lange Kante wenden</span>
      </div>
      <h1 class="bg-title">${escapeHtml(r.title)}</h1>
      <div class="bg-meta">${escapeHtml(r.location)} · ${escapeHtml(r.time)}</div>
    </div>

    <div class="bg-story-wrap">
      <div class="bg-label">Was ist passiert?</div>
      ${storyHtml}
    </div>

    <div class="bg-grid-info">
      <div class="bg-box" style="background:${softBg};">
        <div class="bg-label">Spuren &amp; Indizien</div>
        <ul class="bg-evidence">${evidenceHtml}</ul>
      </div>
    </div>

    <div class="bg-section">
      <div class="bg-label">Zeugenaussagen</div>
      <div class="bg-witnesses" style="background:${softBg};">${witnessHtml}</div>
    </div>

    <div class="bg-notes-box">
      <div class="bg-label">Meine ersten Notizen &amp; Verdächtigen-Skizze</div>
      <div class="bg-note-lines">
        <div class="bg-line"></div>
        <div class="bg-line"></div>
        <div class="bg-line"></div>
        <div class="bg-line"></div>
        <div class="bg-line"></div>
      </div>
    </div>

    <div class="bg-footer">
      <span>Seite 1 von 2 · Fallakte lesen &rarr; umdrehen für alle Fragen!</span>
      <span>Name: ____________________________</span>
    </div>
  </section>

  <!-- RÜCKSEITE: KOMPLETTE FRAGENSEITE -->
  <section class="bg-page ${inkSaver ? 'dr-bw' : ''}">
    <div class="bg-head" style="border-bottom:2px solid ${accent};">
      <div class="bg-head-top">
        <span class="dr-stamp" style="background:${badgeBg};border:1px solid ${badgeBorder};color:${badgeText};font-size:8.5pt;padding:0.9mm 2.6mm;">${escapeHtml(
          r.caseNumber
        )} · RÜCKSEITE</span>
        <span class="bg-meta-side">Ermittlungsbogen · ${r.questions.length} Fragen</span>
      </div>
      <h2 class="bg-title-sm">${escapeHtml(r.title)} — Fragen zur Akte</h2>
    </div>

    <div class="bg-questions">${questionsHtml}</div>

    <div class="bg-verdict" style="background:${softBg};">
      <div class="bg-label">Mein Urteil: Wer war es?</div>
      <div class="bg-suspects">${suspectsHtml}</div>
      <div class="bg-verdict-sub">Kurz begründen:</div>
      <div class="bg-line"></div>
      <div class="bg-line"></div>
    </div>

    <div class="bg-footer">
      <span>Seite 2 von 2 · Detektiv-Ermittlungsbogen</span>
      <span>Datum: _______________ · Gelöst in: ______ Min.</span>
    </div>
  </section>`;
}

interface TipPackItem {
  caseNumber: string;
  title: string;
  tips: [string, string, string];
}

function buildTipCardsHtml(items: TipPackItem[], inkSaver: boolean): string {
  const pages: string[] = [];
  const cardBlocks: string[] = [];

  for (const item of items) {
    item.tips.forEach((tip, idx) => {
      const level = idx === 0 ? 'TIPP 1 · Denkanstoß' : idx === 1 ? 'TIPP 2 · Heiße Spur' : 'TIPP 3 · Fast die Lösung';
      const badgeBg = inkSaver ? '#ffffff' : idx === 0 ? '#dbeafe' : idx === 1 ? '#fef3c7' : '#fee2e2';
      const badgeBorder = inkSaver ? '#0f172a' : idx === 0 ? '#2563eb' : idx === 1 ? '#d97706' : '#dc2626';
      const badgeColor = inkSaver ? '#0f172a' : idx === 0 ? '#1e40af' : idx === 1 ? '#92400e' : '#991b1b';
      cardBlocks.push(`
        <div class="tp-card">
          <div class="tp-top">
            <span class="tp-case">${escapeHtml(item.caseNumber)}</span>
            <span class="tp-badge" style="background:${badgeBg};border:1px solid ${badgeBorder};color:${badgeColor};">${level}</span>
          </div>
          <div class="tp-title">${escapeHtml(item.title)}</div>
          <div class="tp-text">${escapeHtml(tip)}</div>
          <div class="tp-foot">&#9986; Nur bei Bedarf umdrehen / austeilen</div>
        </div>
      `);
    });
  }

  // 12 tip cards per A4 sheet (2 cols × 6 rows)
  const perPage = 12;
  for (let i = 0; i < cardBlocks.length; i += perPage) {
    const chunk = cardBlocks.slice(i, i + perPage);
    pages.push(`
      <section class="tp-page">
        <div class="tp-header">
          <strong>Tipp-Karten zum Ausschneiden — Detektivrätsel</strong>
          <span>Erst Tipp 1 geben, dann Tipp 2, zuletzt Tipp 3 · Entlang der Linien schneiden</span>
        </div>
        <div class="tp-grid">${chunk.join('')}</div>
      </section>
    `);
  }

  return pages.join('');
}

function openPrintIframe(title: string, bodyHtml: string) {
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
<style>
  @page { size: A4 portrait; margin: 0; }
  * { box-sizing: border-box; -webkit-print-color-adjust: exact !important; print-color-adjust: exact !important; }
  html, body {
    margin: 0; padding: 0;
    font-family: "Plus Jakarta Sans", -apple-system, BlinkMacSystemFont, Arial, sans-serif;
    color: #0f172a; background: #ffffff;
  }

  /* ---- KURZ-FÄLLE (2 pro A4-Seite) ---- */
  .dr-page {
    width: 210mm;
    height: 297mm;
    padding: 7mm 11mm;
    display: flex;
    flex-direction: column;
    justify-content: flex-start;
    page-break-after: always;
    overflow: hidden;
  }
  .dr-page:last-child { page-break-after: auto; }
  .dr-slot {
    height: 134mm;
    display: flex;
    flex-direction: column;
  }
  .dr-cut {
    height: 14mm;
    display: flex;
    align-items: center;
    gap: 6px;
    font-size: 8pt;
    color: #64748b;
  }
  .dr-cut-line {
    flex: 1;
    border-top: 1px dashed #64748b;
  }
  .dr-card {
    flex: 1;
    border: 1.5px solid #0f172a;
    border-radius: 6px;
    padding: 3.6mm 5.5mm 2.8mm;
    display: flex;
    flex-direction: column;
    gap: 1.7mm;
    background: #fff;
  }
  .dr-bw { border-color: #0f172a; }
  .dr-head {
    display: flex;
    flex-direction: column;
    gap: 0.9mm;
    padding-bottom: 1.5mm;
  }
  .dr-head-left {
    display: flex;
    align-items: center;
    gap: 2.5mm;
  }
  .dr-stamp {
    font-size: 7.4pt;
    font-weight: 800;
    letter-spacing: 0.08em;
    padding: 0.5mm 2mm;
    border-radius: 3px;
    white-space: nowrap;
  }
  .dr-title { font-size: 11.4pt; font-weight: 800; color: #0f172a; }
  .dr-meta { font-size: 7.5pt; color: #475569; }
  .dr-story { font-size: 8.5pt; line-height: 1.3; color: #0f172a; }
  .dr-clues {
    font-size: 7.8pt; line-height: 1.24; padding: 1.2mm 2.2mm;
    border-left: 2.5px solid #334155; background: #f8fafc;
    display: flex; flex-direction: column; gap: 0.2mm;
  }
  .dr-bw .dr-clues { background: #fff; border-left-color: #0f172a; }
  .dr-section-label {
    font-size: 7pt; font-weight: 800; text-transform: uppercase;
    letter-spacing: 0.09em; color: #334155; margin-top: 0.2mm;
  }
  .dr-witnesses {
    border: 1px solid #cbd5e1; border-radius: 4px;
    padding: 1.6mm 2.6mm; display: flex; flex-direction: column; gap: 0.7mm;
  }
  .dr-bw .dr-witnesses { border-color: #0f172a; }
  .dr-witness { font-size: 7.9pt; line-height: 1.24; }
  .dr-wname { font-weight: 700; color: #0f172a; }
  .dr-questions { display: flex; flex-direction: column; gap: 1.45mm; margin-top: 0.1mm; }
  .dr-qtext { font-size: 8pt; font-weight: 700; line-height: 1.22; margin-bottom: 0.5mm; }
  .dr-line { border-bottom: 1px dotted #475569; height: 4.1mm; }
  .dr-footer {
    margin-top: auto; padding-top: 1.2mm; border-top: 1px solid #e2e8f0;
    display: flex; justify-content: space-between; font-size: 7.2pt; color: #475569;
  }

  /* ---- GROSSE FÄLLE (Vorder- & Rückseite Duplex A4) ---- */
  .bg-page {
    width: 210mm;
    height: 297mm;
    padding: 13mm 15mm 11mm;
    display: flex;
    flex-direction: column;
    gap: 4.5mm;
    page-break-after: always;
    overflow: hidden;
  }
  .bg-page:last-child { page-break-after: auto; }
  .bg-head { padding-bottom: 3mm; }
  .bg-head-top { display: flex; justify-content: space-between; align-items: center; margin-bottom: 2mm; }
  .bg-meta-side { font-size: 8pt; color: #475569; font-weight: 600; }
  .bg-title { margin: 0; font-size: 18pt; font-weight: 800; line-height: 1.15; }
  .bg-title-sm { margin: 0; font-size: 14.5pt; font-weight: 800; line-height: 1.2; }
  .bg-meta { margin-top: 1mm; font-size: 9pt; color: #475569; }
  .bg-label {
    font-size: 8pt; font-weight: 800; text-transform: uppercase;
    letter-spacing: 0.09em; color: #334155; margin-bottom: 1.8mm;
  }
  .bg-story-wrap { font-size: 10.2pt; line-height: 1.5; }
  .bg-story-p { margin: 0 0 2.5mm; }
  .bg-story-p:last-child { margin-bottom: 0; }
  .bg-box {
    border: 1.2px solid #cbd5e1; border-radius: 6px; padding: 3.5mm 4.5mm;
  }
  .dr-bw .bg-box { border-color: #0f172a; }
  .bg-evidence {
    margin: 0; padding: 0; list-style: none;
    display: grid; grid-template-columns: 1fr 1fr; gap: 1.8mm 5mm;
    font-size: 9.2pt; line-height: 1.35;
  }
  .bg-witnesses {
    border: 1.2px solid #cbd5e1; border-radius: 6px;
    padding: 3.5mm 4.5mm; display: flex; flex-direction: column; gap: 2.3mm;
  }
  .dr-bw .bg-witnesses { border-color: #0f172a; }
  .bg-witness { font-size: 9.4pt; line-height: 1.38; }
  .bg-wname { font-weight: 800; }
  .bg-notes-box {
    flex: 1;
    border: 1.2px dashed #64748b;
    border-radius: 6px;
    padding: 3.5mm 4.5mm;
    display: flex;
    flex-direction: column;
  }
  .bg-note-lines {
    flex: 1; display: flex; flex-direction: column; justify-content: space-evenly;
  }
  .bg-questions {
    display: flex;
    flex-direction: column;
    gap: 3.6mm;
    flex: 1;
  }
  .bg-qtext { font-size: 9.6pt; font-weight: 700; margin-bottom: 1.2mm; }
  .bg-line { border-bottom: 1px dotted #475569; height: 6.4mm; }
  .bg-verdict {
    border: 1.5px solid #0f172a;
    border-radius: 6px;
    padding: 3.5mm 4.5mm 4mm;
  }
  .bg-suspects {
    display: flex; flex-wrap: wrap; gap: 2mm 6mm;
    font-size: 9.6pt; font-weight: 700; margin-bottom: 2mm;
  }
  .bg-verdict-sub { font-size: 8.5pt; color: #475569; font-weight: 600; margin-top: 1mm; }
  .bg-footer {
    margin-top: auto; padding-top: 2.2mm; border-top: 1px solid #cbd5e1;
    display: flex; justify-content: space-between; font-size: 7.8pt; color: #475569;
  }

  /* ---- TIPP-KARTEN (12 pro A4-Seite) ---- */
  .tp-page {
    width: 210mm;
    height: 297mm;
    padding: 9mm 11mm;
    page-break-after: always;
    overflow: hidden;
  }
  .tp-page:last-child { page-break-after: auto; }
  .tp-header {
    display: flex; justify-content: space-between; align-items: baseline;
    border-bottom: 1.5px solid #0f172a; padding-bottom: 2mm; margin-bottom: 4mm;
    font-size: 8.5pt; color: #334155;
  }
  .tp-header strong { font-size: 11pt; color: #0f172a; }
  .tp-grid {
    display: grid;
    grid-template-columns: 1fr 1fr;
    grid-auto-rows: 42mm;
    gap: 3mm;
  }
  .tp-card {
    border: 1.3px dashed #0f172a;
    border-radius: 5px;
    padding: 2.8mm 3.4mm;
    display: flex;
    flex-direction: column;
    gap: 1.2mm;
    background: #fff;
  }
  .tp-top { display: flex; justify-content: space-between; align-items: center; gap: 2mm; }
  .tp-case { font-size: 7.5pt; font-weight: 800; color: #0f172a; letter-spacing: 0.06em; }
  .tp-badge {
    font-size: 6.7pt; font-weight: 800; padding: 0.5mm 1.8mm;
    border-radius: 3px; white-space: nowrap;
  }
  .tp-title { font-size: 8.2pt; font-weight: 700; color: #334155; }
  .tp-text { font-size: 8.6pt; line-height: 1.32; color: #0f172a; }
  .tp-foot { margin-top: auto; font-size: 6.8pt; color: #64748b; }

  /* ---- LÖSUNGSBLATT ---- */
  .dr-sol-page {
    width: 210mm;
    min-height: 297mm;
    padding: 13mm 15mm;
  }
  .dr-sol-head {
    border-bottom: 2px solid #0f172a; padding-bottom: 3.5mm; margin-bottom: 4.5mm;
    display: flex; justify-content: space-between; align-items: baseline;
  }
  .dr-sol-head h1 { margin: 0; font-size: 15.5pt; }
  .dr-sol-head span { font-size: 8.5pt; color: #475569; }
  .dr-sol-item {
    border: 1px solid #cbd5e1; border-radius: 5px;
    padding: 2.3mm 3.3mm; margin-bottom: 2.2mm; page-break-inside: avoid;
  }
  .dr-sol-item-title { font-size: 9.2pt; font-weight: 800; margin-bottom: 0.6mm; }
  .dr-sol-item-text { font-size: 8.3pt; line-height: 1.35; color: #1e293b; }
</style>
</head>
<body>${bodyHtml}</body>
</html>`);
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
  }, 180);
}

export const DetectiveRiddlesPack: React.FC = () => {
  const [viewMode, setViewMode] = useState<'short' | 'big'>('short');
  const [inkSaver, setInkSaver] = useState(false);

  const [selectedShortIds, setSelectedShortIds] = useState<string[]>(() =>
    DETECTIVE_RIDDLES.map((r) => r.id)
  );
  const [selectedBigIds, setSelectedBigIds] = useState<string[]>(() =>
    BIG_DETECTIVE_RIDDLES.map((r) => r.id)
  );

  const [revealedSolutions, setRevealedSolutions] = useState<string[]>([]);
  const [revealedTips, setRevealedTips] = useState<string[]>([]);
  const [diffFilter, setDiffFilter] = useState<'Alle' | 'Leicht' | 'Mittel' | 'Knifflig' | 'Profi'>('Alle');

  const visibleShort = useMemo(
    () =>
      diffFilter === 'Alle'
        ? DETECTIVE_RIDDLES
        : DETECTIVE_RIDDLES.filter((r) => r.difficulty === diffFilter),
    [diffFilter]
  );

  const visibleBig = useMemo(
    () =>
      diffFilter === 'Alle'
        ? BIG_DETECTIVE_RIDDLES
        : BIG_DETECTIVE_RIDDLES.filter((r) => r.difficulty === diffFilter),
    [diffFilter]
  );

  const selectedShort = useMemo(
    () => DETECTIVE_RIDDLES.filter((r) => selectedShortIds.includes(r.id)),
    [selectedShortIds]
  );

  const selectedBig = useMemo(
    () => BIG_DETECTIVE_RIDDLES.filter((r) => selectedBigIds.includes(r.id)),
    [selectedBigIds]
  );

  const toggleInList = (
    setter: React.Dispatch<React.SetStateAction<string[]>>,
    id: string
  ) => {
    setter((prev) => (prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]));
  };

  const printShortCases = (items: DetectiveRiddle[], title: string) => {
    if (items.length === 0) return;
    const pages: string[] = [];
    for (let i = 0; i < items.length; i += 2) {
      const top = items[i];
      const bottom = items[i + 1];
      pages.push(`
        <section class="dr-page">
          <div class="dr-slot">${buildShortCardHtml(top, inkSaver)}</div>
          <div class="dr-cut">
            <span>&#9986;</span>
            <div class="dr-cut-line"></div>
            <span>Hier durchschneiden (halbe A4-Seite)</span>
            <div class="dr-cut-line"></div>
            <span>&#9986;</span>
          </div>
          ${
            bottom
              ? `<div class="dr-slot">${buildShortCardHtml(bottom, inkSaver)}</div>`
              : `<div class="dr-slot"></div>`
          }
        </section>
      `);
    }
    openPrintIframe(title, pages.join(''));
  };

  const printBigCases = (items: BigDetectiveRiddle[], title: string) => {
    if (items.length === 0) return;
    openPrintIframe(title, items.map((r) => buildBigDuplexHtml(r, inkSaver)).join(''));
  };

  const printTips = (items: TipPackItem[], title: string) => {
    if (items.length === 0) return;
    openPrintIframe(title, buildTipCardsHtml(items, inkSaver));
  };

  const printSolutions = (
    items: { caseNumber: string; title: string; solution: string }[],
    label: string
  ) => {
    if (items.length === 0) return;
    const html = `
      <section class="dr-sol-page">
        <div class="dr-sol-head">
          <h1>Lösungsblatt — ${escapeHtml(label)}</h1>
          <span>Nur für Detektiv-Leitung · ${items.length} ${items.length === 1 ? 'Fall' : 'Fälle'}</span>
        </div>
        ${items
          .map(
            (r) => `
          <div class="dr-sol-item">
            <div class="dr-sol-item-title">${escapeHtml(r.caseNumber)}: ${escapeHtml(r.title)}</div>
            <div class="dr-sol-item-text">${escapeHtml(r.solution)}</div>
          </div>`
          )
          .join('')}
      </section>
    `;
    openPrintIframe(`Lösungsblatt ${label}`, html);
  };

  const shortPages = Math.ceil(selectedShort.length / 2);
  const bigPages = selectedBig.length * 2;
  const activeCount = viewMode === 'short' ? selectedShort.length : selectedBig.length;
  const tipCardCount = activeCount * 3;
  const tipPages = Math.ceil(tipCardCount / 12);

  const renderDifficultyPill = (difficulty: string) => {
    const cls = inkSaver
      ? 'border-slate-900 bg-white text-slate-900'
      : difficulty === 'Leicht'
        ? 'border-emerald-200 bg-emerald-50 text-emerald-800 dark:border-emerald-800 dark:bg-emerald-950/50 dark:text-emerald-300'
        : difficulty === 'Mittel'
          ? 'border-amber-200 bg-amber-50 text-amber-800 dark:border-amber-800 dark:bg-amber-950/50 dark:text-amber-300'
          : difficulty === 'Knifflig'
            ? 'border-rose-200 bg-rose-50 text-rose-800 dark:border-rose-800 dark:bg-rose-950/50 dark:text-rose-300'
            : 'border-purple-200 bg-purple-50 text-purple-800 dark:border-purple-800 dark:bg-purple-950/50 dark:text-purple-300';
    return (
      <span className={`rounded border px-2 py-0.5 text-[10px] font-semibold ${cls}`}>
        {difficulty}
      </span>
    );
  };

  return (
    <div className="space-y-5">
      {/* Top Info & Print Controls */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-[#141720]">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="flex items-start gap-3">
            <span className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-slate-900 text-amber-300 dark:bg-amber-400/20 dark:text-amber-300">
              <Search className="h-5 w-5" />
            </span>
            <div>
              <h2 className="font-display text-xl font-semibold text-slate-900 dark:text-white">
                Detektivrätsel-Pack (14 Fälle inkl. Tipps)
              </h2>
              <p className="mt-0.5 text-xs leading-relaxed text-slate-500 dark:text-slate-400">
                Wähle zwischen <strong>10 Kurz-Fällen</strong> (max. ½ A4-Seite, 2 pro Blatt) und{' '}
                <strong>4 Großen Duplex-Fällen</strong> (Vorderseite Geschichte/Zeugen, ganze
                Rückseite voller Fragen). Zu jedem Fall kannst du auch{' '}
                <strong>3 abgestufte Tipp-Karten</strong> und das <strong>Lösungsblatt</strong>{' '}
                separat drucken.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setInkSaver((prev) => !prev)}
              className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-semibold transition-colors ${
                inkSaver
                  ? 'border-slate-900 bg-slate-900 text-white dark:border-white dark:bg-white dark:text-slate-900'
                  : 'border-slate-200 bg-white text-slate-700 hover:border-slate-300 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200'
              }`}
            >
              <Droplet className="h-3.5 w-3.5" />
              {inkSaver ? 'Tinte sparen: AN (S/W)' : 'Tinte sparen (S/W)'}
            </button>

            <button
              type="button"
              disabled={activeCount === 0}
              onClick={() =>
                viewMode === 'short'
                  ? printTips(selectedShort, 'Tipp-Karten Kurz-Fälle')
                  : printTips(selectedBig, 'Tipp-Karten Große Fälle')
              }
              className="inline-flex items-center gap-1.5 rounded-xl border border-sky-300 bg-sky-50 px-3 py-2 text-xs font-semibold text-sky-900 hover:bg-sky-100 disabled:cursor-not-allowed disabled:opacity-40 dark:border-sky-700/60 dark:bg-sky-950/40 dark:text-sky-200"
            >
              <Lightbulb className="h-3.5 w-3.5" />
              Tipps drucken ({tipCardCount} · {tipPages} {tipPages === 1 ? 'Seite' : 'Seiten'})
            </button>

            <button
              type="button"
              disabled={activeCount === 0}
              onClick={() =>
                viewMode === 'short'
                  ? printSolutions(selectedShort, 'Kurz-Fälle')
                  : printSolutions(selectedBig, 'Große Fälle')
              }
              className="inline-flex items-center gap-1.5 rounded-xl border border-amber-300 bg-amber-50 px-3 py-2 text-xs font-semibold text-amber-900 hover:bg-amber-100 disabled:cursor-not-allowed disabled:opacity-40 dark:border-amber-700/60 dark:bg-amber-950/40 dark:text-amber-200"
            >
              <FileKey2 className="h-3.5 w-3.5" />
              Lösungsblatt
            </button>

            <button
              type="button"
              disabled={activeCount === 0}
              onClick={() =>
                viewMode === 'short'
                  ? printShortCases(selectedShort, `Detektivrätsel Kurz-Fälle (${selectedShort.length})`)
                  : printBigCases(selectedBig, `Detektivrätsel Große Fälle (${selectedBig.length})`)
              }
              className="inline-flex items-center gap-1.5 rounded-xl bg-slate-900 px-3.5 py-2 text-xs font-semibold text-white hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-40 dark:bg-amber-500 dark:text-slate-950 dark:hover:bg-amber-400"
            >
              <Printer className="h-3.5 w-3.5" />
              {viewMode === 'short'
                ? `Auswahl drucken (${selectedShort.length} · ${shortPages} ${
                    shortPages === 1 ? 'Seite' : 'Seiten'
                  })`
                : `Duplex drucken (${selectedBig.length} · ${bigPages} Seiten)`}
            </button>
          </div>
        </div>

        {/* Mode Switcher: Kurz-Fälle vs Große Duplex-Fälle */}
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-3 dark:border-slate-800">
          <div className="inline-flex flex-wrap gap-1.5 rounded-xl bg-slate-100 p-1 dark:bg-slate-900">
            <button
              type="button"
              onClick={() => {
                setViewMode('short');
                if (diffFilter === 'Profi') setDiffFilter('Alle');
              }}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
                viewMode === 'short'
                  ? 'bg-white text-slate-900 shadow-sm dark:bg-slate-800 dark:text-white'
                  : 'text-slate-600 hover:text-slate-900 dark:text-slate-400'
              }`}
            >
              <Scissors className="h-3.5 w-3.5" />
              Kurz-Fälle (10 · ½ Seite)
            </button>
            <button
              type="button"
              onClick={() => {
                setViewMode('big');
                if (diffFilter === 'Leicht') setDiffFilter('Alle');
              }}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
                viewMode === 'big'
                  ? 'bg-white text-slate-900 shadow-sm dark:bg-slate-800 dark:text-white'
                  : 'text-slate-600 hover:text-slate-900 dark:text-slate-400'
              }`}
            >
              <Layers className="h-3.5 w-3.5" />
              Große Fälle (4 · Vorder- &amp; Rückseite)
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-2 text-xs">
            <div className="flex flex-wrap gap-1">
              {(viewMode === 'short'
                ? (['Alle', 'Leicht', 'Mittel', 'Knifflig'] as const)
                : (['Alle', 'Mittel', 'Knifflig', 'Profi'] as const)
              ).map((level) => (
                <button
                  key={level}
                  type="button"
                  onClick={() => setDiffFilter(level)}
                  className={`rounded-lg px-2.5 py-1 text-xs font-medium transition-colors ${
                    diffFilter === level
                      ? 'bg-slate-900 text-white dark:bg-white dark:text-slate-900'
                      : 'bg-slate-100 text-slate-600 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300'
                  }`}
                >
                  {level}
                </button>
              ))}
            </div>

            <span className="text-slate-300 dark:text-slate-700">|</span>
            <button
              type="button"
              onClick={() =>
                viewMode === 'short'
                  ? setSelectedShortIds(DETECTIVE_RIDDLES.map((r) => r.id))
                  : setSelectedBigIds(BIG_DETECTIVE_RIDDLES.map((r) => r.id))
              }
              className="font-semibold text-slate-700 hover:underline dark:text-slate-200"
            >
              Alle wählen
            </button>
            <button
              type="button"
              onClick={() =>
                viewMode === 'short' ? setSelectedShortIds([]) : setSelectedBigIds([])
              }
              className="font-semibold text-slate-500 hover:underline"
            >
              Keine
            </button>
          </div>
        </div>
      </div>

      {/* VIEW 1: KURZ-FÄLLE (2 pro A4-Seite) */}
      {viewMode === 'short' && (
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
          {visibleShort.map((r) => {
            const isSelected = selectedShortIds.includes(r.id);
            const showSol = revealedSolutions.includes(r.id);
            const showTips = revealedTips.includes(r.id);

            return (
              <article
                key={r.id}
                className={`flex flex-col rounded-2xl border-2 p-5 transition-all ${
                  inkSaver
                    ? 'border-slate-900 bg-white text-slate-900'
                    : isSelected
                      ? 'border-slate-800 bg-white shadow-sm dark:border-amber-400/70 dark:bg-[#141720]'
                      : 'border-slate-200 bg-white/80 dark:border-slate-800 dark:bg-[#141720]/70'
                }`}
              >
                <div className="flex items-start justify-between gap-3 border-b-2 border-slate-900/80 pb-2.5 dark:border-slate-700">
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span
                        className={`rounded px-2 py-0.5 text-[10px] font-extrabold tracking-widest ${
                          inkSaver
                            ? 'border border-slate-900 bg-white text-slate-900'
                            : 'bg-amber-100 text-amber-900 dark:bg-amber-400/20 dark:text-amber-200'
                        }`}
                      >
                        {r.caseNumber}
                      </span>
                      {renderDifficultyPill(r.difficulty)}
                    </div>
                    <h3 className="font-display mt-1.5 text-base font-bold leading-snug text-slate-900 dark:text-white">
                      {r.title}
                    </h3>
                    <div className="mt-0.5 text-[11px] text-slate-500">
                      {r.location} · {r.time}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => toggleInList(setSelectedShortIds, r.id)}
                    className="shrink-0 text-slate-700 hover:text-slate-950 dark:text-slate-300 dark:hover:text-white"
                  >
                    {isSelected ? (
                      <CheckSquare className="h-5 w-5" />
                    ) : (
                      <Square className="h-5 w-5 opacity-45" />
                    )}
                  </button>
                </div>

                <p className="mt-3 text-[13px] leading-relaxed text-slate-800 dark:text-slate-200">
                  {r.story}
                </p>

                {r.clues && r.clues.length > 0 && (
                  <div
                    className={`mt-2.5 rounded-lg border-l-[3px] px-3 py-2 text-xs leading-relaxed ${
                      inkSaver
                        ? 'border-slate-900 bg-white text-slate-900'
                        : 'border-slate-700 bg-slate-50 text-slate-700 dark:border-amber-400 dark:bg-slate-900/60 dark:text-slate-200'
                    }`}
                  >
                    <div className="mb-0.5 text-[10px] font-extrabold uppercase tracking-wider text-slate-500">
                      Hinweise
                    </div>
                    <ul className="space-y-0.5">
                      {r.clues.map((clue, idx) => (
                        <li key={idx}>• {clue}</li>
                      ))}
                    </ul>
                  </div>
                )}

                <div className="mt-3">
                  <div className="mb-1 text-[10px] font-extrabold uppercase tracking-wider text-slate-500">
                    Zeugenaussagen
                  </div>
                  <div
                    className={`space-y-1.5 rounded-lg border p-2.5 text-xs leading-snug ${
                      inkSaver
                        ? 'border-slate-900 bg-white text-slate-900'
                        : 'border-slate-200 bg-slate-50/70 text-slate-800 dark:border-slate-800 dark:bg-slate-900/40 dark:text-slate-200'
                    }`}
                  >
                    {r.witnesses.map((w, idx) => (
                      <div key={idx}>
                        <span className="font-bold">{w.name}:</span> {w.statement}
                      </div>
                    ))}
                  </div>
                </div>

                <div className="mt-3">
                  <div className="mb-1 text-[10px] font-extrabold uppercase tracking-wider text-slate-500">
                    Fragen ({r.questions.length})
                  </div>
                  <div className="space-y-1.5 text-xs font-semibold text-slate-900 dark:text-white">
                    {r.questions.map((q, idx) => (
                      <div key={idx}>
                        <div>
                          {idx + 1}. {q}
                        </div>
                        <div className="mt-1.5 border-b border-dotted border-slate-400" />
                      </div>
                    ))}
                  </div>
                </div>

                {showTips && (
                  <div className="mt-3 rounded-lg border border-sky-200 bg-sky-50 p-3 text-xs leading-relaxed text-sky-950 dark:border-sky-800 dark:bg-sky-950/40 dark:text-sky-100">
                    <div className="mb-1 text-[10px] font-extrabold uppercase tracking-wider text-sky-700 dark:text-sky-300">
                      3 abgestufte Tipps
                    </div>
                    <ol className="space-y-1">
                      {r.tips.map((t, i) => (
                        <li key={i}>
                          <strong>Tipp {i + 1}:</strong> {t}
                        </li>
                      ))}
                    </ol>
                  </div>
                )}

                {showSol && (
                  <div className="mt-3 rounded-lg border border-amber-300 bg-amber-50 p-3 text-xs leading-relaxed text-amber-950 dark:border-amber-700/60 dark:bg-amber-950/40 dark:text-amber-100">
                    <div className="mb-0.5 text-[10px] font-extrabold uppercase tracking-wider text-amber-700 dark:text-amber-300">
                      Auflösung (separates Lösungsblatt)
                    </div>
                    {r.solution}
                  </div>
                )}

                <div className="mt-auto flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-3 dark:border-slate-800">
                  <div className="flex flex-wrap gap-1.5">
                    <button
                      type="button"
                      onClick={() => toggleInList(setRevealedTips, r.id)}
                      className="inline-flex items-center gap-1 rounded-lg border border-sky-200 px-2.5 py-1.5 text-xs font-medium text-sky-800 hover:bg-sky-50 dark:border-sky-800 dark:text-sky-300 dark:hover:bg-sky-950/40"
                    >
                      <Lightbulb className="h-3.5 w-3.5" />
                      {showTips ? 'Tipps aus' : 'Tipps'}
                    </button>
                    <button
                      type="button"
                      onClick={() => toggleInList(setRevealedSolutions, r.id)}
                      className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
                    >
                      {showSol ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
                      {showSol ? 'Zu' : 'Lösung'}
                    </button>
                  </div>

                  <div className="flex flex-wrap gap-1.5">
                    <button
                      type="button"
                      onClick={() => printTips([r], `Tipps ${r.caseNumber}`)}
                      className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
                    >
                      <Lightbulb className="h-3.5 w-3.5" />
                      Tipps drucken
                    </button>
                    <button
                      type="button"
                      onClick={() => printShortCases([r], `${r.caseNumber} - ${r.title}`)}
                      className="inline-flex items-center gap-1 rounded-lg bg-slate-900 px-2.5 py-1.5 text-xs font-semibold text-white hover:bg-slate-800 dark:bg-amber-500 dark:text-slate-950 dark:hover:bg-amber-400"
                    >
                      <Printer className="h-3.5 w-3.5" />
                      ½ Seite
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* VIEW 2: GROSSE FÄLLE (Vorderseite Text max. ½ Seite, ganze Rückseite Fragen) */}
      {viewMode === 'big' && (
        <div className="space-y-4">
          <div className="rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-xs text-slate-600 dark:border-slate-800 dark:bg-slate-900/50 dark:text-slate-300">
            <strong>Duplexdruck-Tipp:</strong> Jeder große Fall druckt automatisch{' '}
            <strong>2 A4-Seiten</strong> — Seite 1 ist die Fallakte (ca. ½ Seite Text, Spuren,
            Zeugenaussagen &amp; Notizfeld), Seite 2 ist die <strong>komplette Rückseite</strong>{' '}
            nur mit 8 Fragen, Verdächtigen-Check und Urteils-Kasten. Beim Drucker{' '}
            <em>„Beidseitig / Lange Kante“</em> wählen!
          </div>

          <div className="grid grid-cols-1 gap-4">
            {visibleBig.map((r) => {
              const isSelected = selectedBigIds.includes(r.id);
              const showSol = revealedSolutions.includes(r.id);
              const showTips = revealedTips.includes(r.id);

              return (
                <article
                  key={r.id}
                  className={`rounded-2xl border-2 p-5 transition-all ${
                    inkSaver
                      ? 'border-slate-900 bg-white text-slate-900'
                      : isSelected
                        ? 'border-slate-800 bg-white shadow-sm dark:border-amber-400/70 dark:bg-[#141720]'
                        : 'border-slate-200 bg-white/80 dark:border-slate-800 dark:bg-[#141720]/70'
                  }`}
                >
                  {/* Header */}
                  <div className="flex flex-wrap items-start justify-between gap-3 border-b-2 border-slate-900/80 pb-3 dark:border-slate-700">
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <span
                          className={`rounded px-2 py-0.5 text-[10px] font-extrabold tracking-widest ${
                            inkSaver
                              ? 'border border-slate-900 bg-white text-slate-900'
                              : 'bg-amber-100 text-amber-900 dark:bg-amber-400/20 dark:text-amber-200'
                          }`}
                        >
                          {r.caseNumber}
                        </span>
                        {renderDifficultyPill(r.difficulty)}
                        <span className="inline-flex items-center gap-1 rounded bg-slate-100 px-2 py-0.5 text-[10px] font-semibold text-slate-700 dark:bg-slate-800 dark:text-slate-300">
                          <BookOpen className="h-3 w-3" />
                          Vorderseite + ganze Rückseite ({r.questions.length} Fragen)
                        </span>
                      </div>
                      <h3 className="font-display mt-1.5 text-lg font-bold text-slate-900 dark:text-white">
                        {r.title}
                      </h3>
                      <div className="text-xs text-slate-500">
                        {r.location} · {r.time}
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => toggleInList(setSelectedBigIds, r.id)}
                      className="text-slate-700 hover:text-slate-950 dark:text-slate-300 dark:hover:text-white"
                    >
                      {isSelected ? (
                        <CheckSquare className="h-5 w-5" />
                      ) : (
                        <Square className="h-5 w-5 opacity-45" />
                      )}
                    </button>
                  </div>

                  {/* Two-column preview: Vorderseite | Rückseite */}
                  <div className="mt-4 grid grid-cols-1 gap-4 lg:grid-cols-2">
                    {/* Front side preview */}
                    <div
                      className={`rounded-xl border p-4 ${
                        inkSaver
                          ? 'border-slate-900 bg-white'
                          : 'border-slate-200 bg-slate-50/70 dark:border-slate-800 dark:bg-slate-900/40'
                      }`}
                    >
                      <div className="mb-2 text-[10px] font-extrabold uppercase tracking-wider text-slate-500">
                        Vorderseite — Text &amp; Zeugenaussagen
                      </div>
                      <div className="space-y-2 text-xs leading-relaxed text-slate-800 dark:text-slate-200">
                        {r.story.map((p, i) => (
                          <p key={i}>{p}</p>
                        ))}
                      </div>

                      <div className="mt-3 text-[10px] font-extrabold uppercase tracking-wider text-slate-500">
                        Spuren &amp; Indizien
                      </div>
                      <ul className="mt-1 space-y-0.5 text-xs text-slate-700 dark:text-slate-300">
                        {r.evidence.map((e, i) => (
                          <li key={i}>☐ {e}</li>
                        ))}
                      </ul>

                      <div className="mt-3 text-[10px] font-extrabold uppercase tracking-wider text-slate-500">
                        Zeugenaussagen
                      </div>
                      <div className="mt-1 space-y-1 text-xs leading-snug text-slate-800 dark:text-slate-200">
                        {r.witnesses.map((w, i) => (
                          <div key={i}>
                            <span className="font-bold">{w.name}:</span> {w.statement}
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Back side preview */}
                    <div
                      className={`rounded-xl border p-4 ${
                        inkSaver
                          ? 'border-slate-900 bg-white'
                          : 'border-slate-200 bg-white dark:border-slate-800 dark:bg-[#0f1219]'
                      }`}
                    >
                      <div className="mb-2 text-[10px] font-extrabold uppercase tracking-wider text-slate-500">
                        Rückseite — Komplette Fragenseite ({r.questions.length} Fragen)
                      </div>
                      <ol className="space-y-2 text-xs font-semibold text-slate-900 dark:text-slate-100">
                        {r.questions.map((q, i) => (
                          <li key={i}>
                            {i + 1}. {q}
                          </li>
                        ))}
                      </ol>

                      <div className="mt-4 rounded-lg border border-slate-200 bg-slate-50 p-2.5 text-xs dark:border-slate-800 dark:bg-slate-900/50">
                        <div className="mb-1 text-[10px] font-extrabold uppercase tracking-wider text-slate-500">
                          Urteils-Check
                        </div>
                        <div className="flex flex-wrap gap-x-3 gap-y-1 font-medium">
                          {r.suspects.map((s) => (
                            <span key={s}>☐ {s}</span>
                          ))}
                        </div>
                      </div>
                    </div>
                  </div>

                  {showTips && (
                    <div className="mt-3 rounded-lg border border-sky-200 bg-sky-50 p-3 text-xs leading-relaxed text-sky-950 dark:border-sky-800 dark:bg-sky-950/40 dark:text-sky-100">
                      <div className="mb-1 text-[10px] font-extrabold uppercase tracking-wider text-sky-700 dark:text-sky-300">
                        3 abgestufte Tipps (ausschneidbar druckbar)
                      </div>
                      <ol className="space-y-1">
                        {r.tips.map((t, i) => (
                          <li key={i}>
                            <strong>Tipp {i + 1}:</strong> {t}
                          </li>
                        ))}
                      </ol>
                    </div>
                  )}

                  {showSol && (
                    <div className="mt-3 rounded-lg border border-amber-300 bg-amber-50 p-3 text-xs leading-relaxed text-amber-950 dark:border-amber-700/60 dark:bg-amber-950/40 dark:text-amber-100">
                      <div className="mb-0.5 text-[10px] font-extrabold uppercase tracking-wider text-amber-700 dark:text-amber-300">
                        Auflösung (separates Lösungsblatt)
                      </div>
                      {r.solution}
                    </div>
                  )}

                  {/* Footer buttons */}
                  <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-3 dark:border-slate-800">
                    <div className="flex flex-wrap gap-1.5">
                      <button
                        type="button"
                        onClick={() => toggleInList(setRevealedTips, r.id)}
                        className="inline-flex items-center gap-1 rounded-lg border border-sky-200 px-3 py-1.5 text-xs font-medium text-sky-800 hover:bg-sky-50 dark:border-sky-800 dark:text-sky-300 dark:hover:bg-sky-950/40"
                      >
                        <Lightbulb className="h-3.5 w-3.5" />
                        {showTips ? 'Tipps ausblenden' : 'Tipps zeigen'}
                      </button>
                      <button
                        type="button"
                        onClick={() => toggleInList(setRevealedSolutions, r.id)}
                        className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
                      >
                        {showSol ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
                        {showSol ? 'Lösung verbergen' : 'Lösung zeigen'}
                      </button>
                    </div>

                    <div className="flex flex-wrap gap-2">
                      <button
                        type="button"
                        onClick={() => printTips([r], `Tipp-Karten ${r.caseNumber}`)}
                        className="inline-flex items-center gap-1.5 rounded-lg border border-sky-300 bg-sky-50 px-3 py-1.5 text-xs font-semibold text-sky-900 hover:bg-sky-100 dark:border-sky-700/60 dark:bg-sky-950/40 dark:text-sky-200"
                      >
                        <Lightbulb className="h-3.5 w-3.5" />
                        Tipps drucken (3 Karten)
                      </button>
                      <button
                        type="button"
                        onClick={() => printBigCases([r], `${r.caseNumber} - ${r.title}`)}
                        className="inline-flex items-center gap-1.5 rounded-lg bg-slate-900 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-slate-800 dark:bg-amber-500 dark:text-slate-950 dark:hover:bg-amber-400"
                      >
                        <Printer className="h-3.5 w-3.5" />
                        Fall drucken (2 Seiten Duplex)
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};
