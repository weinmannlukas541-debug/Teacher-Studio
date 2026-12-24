import React, { useMemo, useState } from 'react';
import {
  CheckSquare,
  Droplet,
  Eye,
  EyeOff,
  FileKey2,
  Printer,
  Scissors,
  Search,
  Square,
} from 'lucide-react';
import { DETECTIVE_RIDDLES, DetectiveRiddle } from '../data/detectiveRiddles';

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function buildCardHtml(r: DetectiveRiddle, inkSaver: boolean): string {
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
  .dr-title {
    font-size: 11.4pt;
    font-weight: 800;
    color: #0f172a;
  }
  .dr-meta {
    font-size: 7.5pt;
    color: #475569;
  }
  .dr-story {
    font-size: 8.5pt;
    line-height: 1.3;
    color: #0f172a;
  }
  .dr-clues {
    font-size: 7.8pt;
    line-height: 1.24;
    padding: 1.2mm 2.2mm;
    border-left: 2.5px solid #334155;
    background: #f8fafc;
    display: flex;
    flex-direction: column;
    gap: 0.2mm;
  }
  .dr-bw .dr-clues { background: #fff; border-left-color: #0f172a; }
  .dr-section-label {
    font-size: 7pt;
    font-weight: 800;
    text-transform: uppercase;
    letter-spacing: 0.09em;
    color: #334155;
    margin-top: 0.2mm;
  }
  .dr-witnesses {
    border: 1px solid #cbd5e1;
    border-radius: 4px;
    padding: 1.6mm 2.6mm;
    display: flex;
    flex-direction: column;
    gap: 0.7mm;
  }
  .dr-bw .dr-witnesses { border-color: #0f172a; }
  .dr-witness {
    font-size: 7.9pt;
    line-height: 1.24;
  }
  .dr-wname {
    font-weight: 700;
    color: #0f172a;
  }
  .dr-questions {
    display: flex;
    flex-direction: column;
    gap: 1.45mm;
    margin-top: 0.1mm;
  }
  .dr-qtext {
    font-size: 8pt;
    font-weight: 700;
    line-height: 1.22;
    margin-bottom: 0.5mm;
  }
  .dr-line {
    border-bottom: 1px dotted #475569;
    height: 4.1mm;
  }
  .dr-footer {
    margin-top: auto;
    padding-top: 1.2mm;
    border-top: 1px solid #e2e8f0;
    display: flex;
    justify-content: space-between;
    font-size: 7.2pt;
    color: #475569;
  }
  .dr-sol-page {
    width: 210mm;
    min-height: 297mm;
    padding: 14mm 16mm;
  }
  .dr-sol-head {
    border-bottom: 2px solid #0f172a;
    padding-bottom: 4mm;
    margin-bottom: 5mm;
    display: flex;
    justify-content: space-between;
    align-items: baseline;
  }
  .dr-sol-head h1 { margin: 0; font-size: 16pt; }
  .dr-sol-head span { font-size: 8.5pt; color: #475569; }
  .dr-sol-item {
    border: 1px solid #cbd5e1;
    border-radius: 5px;
    padding: 2.6mm 3.5mm;
    margin-bottom: 2.6mm;
    page-break-inside: avoid;
  }
  .dr-sol-item-title {
    font-size: 9.5pt;
    font-weight: 800;
    margin-bottom: 0.8mm;
  }
  .dr-sol-item-text {
    font-size: 8.6pt;
    line-height: 1.38;
    color: #1e293b;
  }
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
  const [inkSaver, setInkSaver] = useState(false);
  const [selectedIds, setSelectedIds] = useState<string[]>(() =>
    DETECTIVE_RIDDLES.map((r) => r.id)
  );
  const [revealedIds, setRevealedIds] = useState<string[]>([]);
  const [diffFilter, setDiffFilter] = useState<'Alle' | 'Leicht' | 'Mittel' | 'Knifflig'>('Alle');

  const visibleRiddles = useMemo(
    () =>
      diffFilter === 'Alle'
        ? DETECTIVE_RIDDLES
        : DETECTIVE_RIDDLES.filter((r) => r.difficulty === diffFilter),
    [diffFilter]
  );

  const selectedRiddles = useMemo(
    () => DETECTIVE_RIDDLES.filter((r) => selectedIds.includes(r.id)),
    [selectedIds]
  );

  const toggleSelect = (id: string) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const toggleReveal = (id: string) => {
    setRevealedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const selectAll = () => setSelectedIds(DETECTIVE_RIDDLES.map((r) => r.id));
  const clearAll = () => setSelectedIds([]);

  const printCases = (items: DetectiveRiddle[], title: string) => {
    if (items.length === 0) return;
    const pages: string[] = [];
    for (let i = 0; i < items.length; i += 2) {
      const top = items[i];
      const bottom = items[i + 1];
      pages.push(`
        <section class="dr-page">
          <div class="dr-slot">${buildCardHtml(top, inkSaver)}</div>
          <div class="dr-cut">
            <span>&#9986;</span>
            <div class="dr-cut-line"></div>
            <span>Hier durchschneiden (halbe A4-Seite)</span>
            <div class="dr-cut-line"></div>
            <span>&#9986;</span>
          </div>
          ${
            bottom
              ? `<div class="dr-slot">${buildCardHtml(bottom, inkSaver)}</div>`
              : `<div class="dr-slot"></div>`
          }
        </section>
      `);
    }
    openPrintIframe(title, pages.join(''));
  };

  const printSolutions = (items: DetectiveRiddle[]) => {
    const list = items.length > 0 ? items : DETECTIVE_RIDDLES;
    const html = `
      <section class="dr-sol-page">
        <div class="dr-sol-head">
          <h1>Lösungsblatt — Detektivrätsel</h1>
          <span>Nur für Detektiv-Leitung · ${list.length} ${list.length === 1 ? 'Fall' : 'Fälle'}</span>
        </div>
        ${list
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
    openPrintIframe('Lösungsblatt Detektivrätsel', html);
  };

  const pageCount = Math.ceil(selectedRiddles.length / 2);

  return (
    <div className="space-y-5">
      {/* Top Info & Print Bar */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-[#141720]">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="flex items-start gap-3">
            <span className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-slate-900 text-amber-300 dark:bg-amber-400/20 dark:text-amber-300">
              <Search className="h-5 w-5" />
            </span>
            <div>
              <h2 className="font-display text-xl font-semibold text-slate-900 dark:text-white">
                Detektivrätsel — 10 kurze echte Fälle
              </h2>
              <p className="mt-0.5 text-xs leading-relaxed text-slate-500 dark:text-slate-400">
                Kein Test, kein Arbeitsblatt: kurze Geschichte, Zeugenaussagen &amp; Fragen. Jedes
                Rätsel passt auf <strong>maximal eine halbe A4-Seite</strong> — beim Drucken stehen
                immer <strong>2 Fälle pro Seite mit Schnittlinie</strong>. Lösungen druckst du
                separat.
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
              onClick={() => printSolutions(selectedRiddles)}
              className="inline-flex items-center gap-1.5 rounded-xl border border-amber-300 bg-amber-50 px-3 py-2 text-xs font-semibold text-amber-900 hover:bg-amber-100 dark:border-amber-700/60 dark:bg-amber-950/40 dark:text-amber-200"
            >
              <FileKey2 className="h-3.5 w-3.5" />
              Lösungsblatt (1 Seite)
            </button>

            <button
              type="button"
              disabled={selectedRiddles.length === 0}
              onClick={() =>
                printCases(selectedRiddles, `Detektivrätsel (${selectedRiddles.length} Fälle)`)
              }
              className="inline-flex items-center gap-1.5 rounded-xl bg-slate-900 px-3.5 py-2 text-xs font-semibold text-white hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-40 dark:bg-amber-500 dark:text-slate-950 dark:hover:bg-amber-400"
            >
              <Printer className="h-3.5 w-3.5" />
              {selectedRiddles.length === DETECTIVE_RIDDLES.length
                ? `Alle 10 drucken (${pageCount} Seiten)`
                : `Auswahl drucken (${selectedRiddles.length} · ${pageCount} ${
                    pageCount === 1 ? 'Seite' : 'Seiten'
                  })`}
            </button>
          </div>
        </div>

        {/* Filter & Selection Row */}
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-3 dark:border-slate-800">
          <div className="flex flex-wrap items-center gap-1.5">
            {(['Alle', 'Leicht', 'Mittel', 'Knifflig'] as const).map((level) => (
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

          <div className="flex items-center gap-3 text-xs">
            <span className="inline-flex items-center gap-1 text-slate-500">
              <Scissors className="h-3.5 w-3.5" />2 Fälle pro A4-Seite
            </span>
            <button
              type="button"
              onClick={selectAll}
              className="font-semibold text-slate-700 hover:underline dark:text-slate-200"
            >
              Alle wählen
            </button>
            <button
              type="button"
              onClick={clearAll}
              className="font-semibold text-slate-500 hover:underline"
            >
              Keine
            </button>
          </div>
        </div>
      </div>

      {/* Half-Page Case Cards Grid */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        {visibleRiddles.map((r) => {
          const isSelected = selectedIds.includes(r.id);
          const isRevealed = revealedIds.includes(r.id);
          const diffStyle = inkSaver
            ? 'border-slate-900 bg-white text-slate-900'
            : r.difficulty === 'Leicht'
              ? 'border-emerald-200 bg-emerald-50 text-emerald-800 dark:border-emerald-800 dark:bg-emerald-950/50 dark:text-emerald-300'
              : r.difficulty === 'Mittel'
                ? 'border-amber-200 bg-amber-50 text-amber-800 dark:border-amber-800 dark:bg-amber-950/50 dark:text-amber-300'
                : 'border-rose-200 bg-rose-50 text-rose-800 dark:border-rose-800 dark:bg-rose-950/50 dark:text-rose-300';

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
              {/* Header */}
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
                    <span className={`rounded border px-2 py-0.5 text-[10px] font-semibold ${diffStyle}`}>
                      {r.difficulty}
                    </span>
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
                  onClick={() => toggleSelect(r.id)}
                  title={isSelected ? 'Aus Druckauswahl entfernen' : 'Für Druck auswählen'}
                  className="shrink-0 text-slate-700 hover:text-slate-950 dark:text-slate-300 dark:hover:text-white"
                >
                  {isSelected ? (
                    <CheckSquare className="h-5 w-5" />
                  ) : (
                    <Square className="h-5 w-5 opacity-45" />
                  )}
                </button>
              </div>

              {/* Story */}
              <p className="mt-3 text-[13px] leading-relaxed text-slate-800 dark:text-slate-200">
                {r.story}
              </p>

              {/* Optional Clues */}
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

              {/* Witnesses */}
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

              {/* Questions */}
              <div className="mt-3">
                <div className="mb-1 text-[10px] font-extrabold uppercase tracking-wider text-slate-500">
                  Fragen
                </div>
                <div className="space-y-2 text-xs font-semibold text-slate-900 dark:text-white">
                  {r.questions.map((q, idx) => (
                    <div key={idx}>
                      <div>
                        {idx + 1}. {q}
                      </div>
                      <div className="mt-2 border-b border-dotted border-slate-400" />
                    </div>
                  ))}
                </div>
              </div>

              {/* Toggleable Solution Preview */}
              {isRevealed && (
                <div className="mt-3 rounded-lg border border-amber-300 bg-amber-50 p-3 text-xs leading-relaxed text-amber-950 dark:border-amber-700/60 dark:bg-amber-950/40 dark:text-amber-100">
                  <div className="mb-0.5 text-[10px] font-extrabold uppercase tracking-wider text-amber-700 dark:text-amber-300">
                    Auflösung (wird nicht mit auf den Fall gedruckt)
                  </div>
                  {r.solution}
                </div>
              )}

              {/* Card Actions */}
              <div className="mt-auto flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-3 dark:border-slate-800">
                <button
                  type="button"
                  onClick={() => toggleReveal(r.id)}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
                >
                  {isRevealed ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
                  {isRevealed ? 'Lösung verbergen' : 'Lösung zeigen'}
                </button>

                <button
                  type="button"
                  onClick={() => printCases([r], `${r.caseNumber} - ${r.title}`)}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-slate-900 px-3 py-1.5 text-xs font-semibold text-white hover:bg-slate-800 dark:bg-amber-500 dark:text-slate-950 dark:hover:bg-amber-400"
                >
                  <Printer className="h-3.5 w-3.5" />
                  Einzeln drucken (½ Seite)
                </button>
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
};
