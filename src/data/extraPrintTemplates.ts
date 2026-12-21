export type HomeTemplateId =
  | 'weekPlanner'
  | 'shoppingList'
  | 'choresList'
  | 'packingList'
  | 'ticTacToe'
  | 'battleship'
  | 'cityCountryRiver'
  | 'scoreSheet'
  | 'homeLabels'
  | 'paperSheets';

export interface HomeTemplateMeta {
  id: HomeTemplateId;
  group: 'Planer & Listen' | 'Spiele & Papier';
  label: string;
  sub: string;
}

export const HOME_TEMPLATES: HomeTemplateMeta[] = [
  { id: 'weekPlanner', group: 'Planer & Listen', label: 'Wochenplaner (Mo–So)', sub: 'Termine, To-Dos & Notizen' },
  { id: 'shoppingList', group: 'Planer & Listen', label: 'Einkaufsliste (2× A4)', sub: 'Zum Durchschneiden mit Kategorien' },
  { id: 'choresList', group: 'Planer & Listen', label: 'Haushalts- & Zimmer-Plan', sub: 'Abhak-Checkliste für die Woche' },
  { id: 'packingList', group: 'Planer & Listen', label: 'Packliste (Urlaub & Ausflug)', sub: 'Nichts mehr vergessen' },
  { id: 'homeLabels', group: 'Planer & Listen', label: 'Boxen- & Vorrats-Etiketten', sub: '8× pro A4 zum Aufkleben' },
  { id: 'ticTacToe', group: 'Spiele & Papier', label: 'Tic-Tac-Toe Block (6×)', sub: 'Schnell drucken & losspielen' },
  { id: 'battleship', group: 'Spiele & Papier', label: 'Schiffe versenken (2×)', sub: 'A–J × 1–10 für 2 Felder' },
  { id: 'cityCountryRiver', group: 'Spiele & Papier', label: 'Stadt-Land-Fluss', sub: 'Spieleblock mit eigenen Spalten' },
  { id: 'scoreSheet', group: 'Spiele & Papier', label: 'Spiele-Punktetabelle', sub: 'Für Brett- & Kartenspiele' },
  { id: 'paperSheets', group: 'Spiele & Papier', label: 'Karo, Liniert & Punkte', sub: 'Blanko-Notizpapier auf A4' },
];

function escapeHtml(s: string): string {
  return s
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

export function renderHomeTemplateHtml(
  id: HomeTemplateId,
  options: {
    bw: boolean;
    customTitle: string;
    paperKind: 'grid' | 'lined' | 'dots';
    cityCols: string;
  }
): string {
  const accent = options.bw ? '#0f172a' : '#0284c7';
  const softBg = options.bw ? '#ffffff' : '#f1f5f9';
  const base = `
    h1 { font-size: 16pt; margin: 0 0 1.5mm; font-weight: 800; color: #0f172a; }
    .sub { font-size: 8.5pt; color: #475569; margin-bottom: 3.5mm; border-bottom: 1.8px solid ${accent}; padding-bottom: 1.5mm; display:flex; justify-content:space-between; }
    table.t { width: 100%; border-collapse: collapse; font-size: 8.6pt; }
    table.t th, table.t td { border: 1px solid #334155; padding: 2mm; text-align: left; vertical-align: top; }
    table.t th { background: ${softBg}; font-weight: 700; }
  `;

  if (id === 'weekPlanner') {
    const days = ['Montag', 'Dienstag', 'Mittwoch', 'Donnerstag', 'Freitag', 'Samstag', 'Sonntag'];
    return `<style>${base}
      .grid { display:grid; grid-template-columns: repeat(2, 1fr); gap: 3.5mm; }
      .box { border: 1.4px solid ${accent}; border-radius: 2mm; height: 59mm; display:flex; flex-direction:column; overflow:hidden; }
      .bh { background: ${softBg}; border-bottom: 1px solid #475569; padding: 1.6mm 3mm; font-weight: 800; font-size: 9.5pt; display:flex; justify-content:space-between; }
      .lines { flex:1; padding: 2mm 3mm; display:flex; flex-direction:column; justify-content:space-between; }
      .ln { border-bottom: 1px dotted #94a3b8; height: 6.5mm; }
    </style>
    <h1>${escapeHtml(options.customTitle || 'Wochenplaner')}</h1>
    <div class="sub"><span>Woche / Datum: ______________________</span><span>Fokus dieser Woche: ________________________</span></div>
    <div class="grid">
      ${days
        .map(
          (d) => `<div class="box"><div class="bh"><span>${d}</span><span style="font-weight:400;font-size:8pt;color:#64748b">___.__.</span></div><div class="lines">${Array.from({ length: 6 }).map(() => '<div class="ln"></div>').join('')}</div></div>`
        )
        .join('')}
      <div class="box"><div class="bh"><span>Wichtige Notizen &amp; Ideen</span><span>★</span></div><div class="lines">${Array.from({ length: 6 }).map(() => '<div class="ln"></div>').join('')}</div></div>
    </div>`;
  }

  if (id === 'shoppingList') {
    const cats = ['Obst & Gemüse', 'Kühlung & Milch', 'Brot & Trockenwaren', 'Getränke & Sonstiges'];
    const half = `<div class="half">
      <h1>Einkaufsliste</h1>
      <div class="sub"><span>Datum: __________</span><span>Laden: ______________</span></div>
      ${cats
        .map(
          (c) => `<div class="cat"><div class="ch">${c}</div>${Array.from({ length: 6 }).map(() => '<div class="row"><span class="cb"></span><span class="ln"></span></div>').join('')}</div>`
        )
        .join('')}
    </div>`;
    return `<style>${base}
      .split { display:grid; grid-template-columns: 1fr 1fr; gap: 6mm; }
      .half { border: 1.4px dashed #0f172a; padding: 4.5mm; border-radius: 2mm; min-height: 266mm; }
      .cat { margin-bottom: 4.5mm; }
      .ch { font-size: 9pt; font-weight: 800; background: ${softBg}; border: 1px solid #334155; padding: 1.2mm 2.5mm; margin-bottom: 1.5mm; }
      .row { display:flex; align-items:flex-end; gap: 2mm; height: 7.4mm; }
      .cb { width: 3.8mm; height: 3.8mm; border: 1.1px solid #0f172a; display:inline-block; shrink:0; }
      .ln { flex:1; border-bottom: 1px dotted #64748b; }
    </style><div class="split">${half}${half}</div>`;
  }

  if (id === 'choresList') {
    const tasks = [
      'Zimmer aufräumen',
      'Schreibtisch frei machen',
      'Bett machen',
      'Müll rausbringen',
      'Spülmaschine ausräumen',
      'Tisch abwischen / decken',
      'Wäsche in den Korb',
      'Pflanzen gießen',
      'Staubsaugen / Fegen',
      'Flur / Schuhe ordnen',
      'Papiere abheften',
      'Eigene Aufgabe:',
    ];
    return `<style>${base}
      table.t td { height: 15mm; text-align:center; vertical-align:middle; }
      table.t td.task { text-align:left; font-weight:600; font-size:9.5pt; width: 64mm; }
    </style>
    <h1>Haushalts- &amp; Zimmer-Checkliste</h1>
    <div class="sub"><span>Name: ______________________</span><span>Woche: ______________________</span></div>
    <table class="t">
      <thead><tr><th style="width:64mm">Aufgabe</th><th>Mo</th><th>Di</th><th>Mi</th><th>Do</th><th>Fr</th><th>Sa</th><th>So</th></tr></thead>
      <tbody>${tasks.map((t) => `<tr><td class="task">${t}</td>${Array.from({ length: 7 }).map(() => '<td>☐</td>').join('')}</tr>`).join('')}</tbody>
    </table>`;
  }

  if (id === 'packingList') {
    const groups = [
      { title: 'Kleidung', items: ['T-Shirts / Oberteile', 'Hosen / Shorts', 'Socken & Unterwäsche', 'Schlafanzug', 'Jacke / Regenjacke', 'Bequeme Schuhe'] },
      { title: 'Hygiene & Bad', items: ['Zahnbürste & -pasta', 'Duschgel & Shampoo', 'Bürste / Kamm', 'Taschentücher', 'Sonnencreme', 'Pflaster / Medikamente'] },
      { title: 'Technik & Papiere', items: ['Ausweis / Karte', 'Ladegerät & Kabel', 'Kopfhörer', 'Powerbank', 'Trinkflasche', 'Geld / Portemonnaie'] },
      { title: 'Freizeit & Sonstiges', items: ['Buch / Zeitschrift', 'Spiel / Karten', 'Sonnenbrille', 'Rucksack', 'Snacks für unterwegs', 'Eigene Sachen: _______'] },
    ];
    return `<style>${base}
      .grid { display:grid; grid-template-columns: 1fr 1fr; gap: 5mm; }
      .card { border: 1.4px solid ${accent}; border-radius: 2mm; padding: 3.5mm; }
      .ch { font-size: 10pt; font-weight: 800; border-bottom: 1.2px solid ${accent}; padding-bottom: 1.2mm; margin-bottom: 2.5mm; }
      .it { display:flex; align-items:center; gap: 2.5mm; padding: 1.8mm 0; border-bottom: 1px dotted #cbd5e1; font-size: 9pt; }
      .cb { width: 4mm; height: 4mm; border: 1.2px solid #0f172a; display:inline-block; }
    </style>
    <h1>Packliste · Urlaub &amp; Ausflug</h1>
    <div class="sub"><span>Reiseziel: ________________________</span><span>Abreise: ____________</span></div>
    <div class="grid">
      ${groups
        .map(
          (g) => `<div class="card"><div class="ch">${g.title}</div>${g.items.map((it) => `<div class="it"><span class="cb"></span><span>${it}</span></div>`).join('')}${Array.from({ length: 3 }).map(() => '<div class="it"><span class="cb"></span><span style="flex:1;border-bottom:1px dotted #94a3b8">&nbsp;</span></div>').join('')}</div>`
        )
        .join('')}
    </div>`;
  }

  if (id === 'homeLabels') {
    return `<style>${base}
      .grid { display:grid; grid-template-columns: repeat(2, 1fr); gap: 5mm; }
      .lbl { border: 1.8px dashed ${accent}; border-radius: 3mm; height: 59mm; padding: 4mm; display:flex; flex-direction:column; justify-content:space-between; }
      .top { font-size: 7.5pt; font-weight: 700; color: #475569; text-transform: uppercase; letter-spacing: 0.08em; border-bottom: 1px solid #cbd5e1; padding-bottom: 1.5mm; }
      .mid { border-bottom: 1.4px dotted #64748b; height: 14mm; margin: 4mm 0; }
      .bot { font-size: 8pt; color: #475569; display:flex; justify-content:space-between; }
    </style>
    <h1>Etiketten für Boxen, Ordner &amp; Vorräte</h1>
    <div class="sub"><span>8× pro A4 · Drucken, beschriften, laminieren &amp; ausschneiden</span><span>S/W bereit</span></div>
    <div class="grid">${Array.from({ length: 8 }).map((_, i) => `<div class="lbl"><div class="top"><span>Etikett Nr. ${i + 1}</span></div><div class="mid"></div><div class="mid"></div><div class="bot"><span>Inhalt / Kategorie</span><span>Datum: ________</span></div></div>`).join('')}</div>`;
  }

  if (id === 'ticTacToe') {
    const board = `<div class="board">${Array.from({ length: 9 }).map(() => '<div class="cell"></div>').join('')}</div>`;
    return `<style>${base}
      .grid { display:grid; grid-template-columns: repeat(2, 1fr); gap: 8mm; margin-top: 4mm; }
      .card { border: 1.4px dashed #475569; border-radius: 3mm; padding: 5mm; text-align:center; }
      .ct { font-size: 9pt; font-weight: 800; margin-bottom: 3mm; }
      .board { display:grid; grid-template-columns: repeat(3, 1fr); width: 54mm; height: 54mm; margin: 0 auto; border: 2px solid #0f172a; }
      .cell { border: 1.5px solid #0f172a; }
      .foot { font-size: 7.5pt; color: #475569; margin-top: 3mm; }
    </style>
    <h1>Tic-Tac-Toe · 6 Spielfelder</h1>
    <div class="sub"><span>Drucken, Optional laminieren (mit Folienstift immer wieder spielbar!)</span><span>X vs. O</span></div>
    <div class="grid">${Array.from({ length: 6 }).map((_, i) => `<div class="card"><div class="ct">Spiel ${i + 1}</div>${board}<div class="foot">Sieger: ☐ X &nbsp; ☐ O &nbsp; ☐ Unentsch.</div></div>`).join('')}</div>`;
  }

  if (id === 'battleship') {
    const letters = ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H', 'I', 'J'];
    const makeGrid = (title: string) => `<div class="gbox">
      <div class="gt">${title}</div>
      <table class="bt"><thead><tr><th></th>${letters.map((l) => `<th>${l}</th>`).join('')}</tr></thead>
      <tbody>${Array.from({ length: 10 }).map((_, r) => `<tr><th>${r + 1}</th>${letters.map(() => '<td></td>').join('')}</tr>`).join('')}</tbody></table>
    </div>`;
    return `<style>${base}
      .pair { display:grid; grid-template-columns: 1fr 1fr; gap: 6mm; margin-bottom: 6mm; border: 1.4px dashed #0f172a; padding: 4mm; border-radius: 2mm; }
      .gt { font-size: 9.5pt; font-weight: 800; margin-bottom: 2mm; text-align:center; }
      table.bt { width: 100%; border-collapse: collapse; table-layout: fixed; }
      table.bt th, table.bt td { border: 1px solid #0f172a; height: 7.4mm; text-align:center; font-size: 7.5pt; }
      table.bt th { background: ${softBg}; }
      .fleet { font-size: 7.8pt; color: #334155; grid-column: 1 / -1; text-align:center; padding-top: 1.5mm; border-top: 1px dotted #94a3b8; }
    </style>
    <h1>Schiffe versenken · 2er-Bogen</h1>
    <div class="sub"><span>Zum Spielen auf Papier oder laminiert mit abwischbarem Stift</span><span>A–J × 1–10</span></div>
    <div class="pair">${makeGrid('Meine Schiffe')}${makeGrid('Gegner-Treffer')}<div class="fleet">Flotte: 1× 5er · 1× 4er · 2× 3er · 1× 2er &nbsp;&nbsp;(Treffer = X · Wasser = •)</div></div>
    <div class="pair">${makeGrid('Meine Schiffe')}${makeGrid('Gegner-Treffer')}<div class="fleet">Flotte: 1× 5er · 1× 4er · 2× 3er · 1× 2er &nbsp;&nbsp;(Treffer = X · Wasser = •)</div></div>`;
  }

  if (id === 'cityCountryRiver') {
    const cols = options.cityCols
      .split(/[,;\n]+/)
      .map((s) => s.trim())
      .filter(Boolean)
      .slice(0, 7);
    if (cols.length < 2) cols.push('Stadt', 'Land', 'Fluss', 'Tier', 'Beruf');
    return `<style>${base}
      table.t td { height: 11.8mm; }
      table.t th { font-size: 8.5pt; text-align:center; }
    </style>
    <h1>Stadt · Land · Fluss</h1>
    <div class="sub"><span>Spieler: ______________________</span><span>Punkte: 20 allein · 10 normal · 5 doppelt</span></div>
    <table class="t">
      <thead><tr><th style="width:14mm">Buchst.</th>${cols.map((c) => `<th>${escapeHtml(c)}</th>`).join('')}<th style="width:15mm">Punkte</th></tr></thead>
      <tbody>${Array.from({ length: 18 }).map(() => `<tr><td></td>${cols.map(() => '<td></td>').join('')}<td></td></tr>`).join('')}</tbody>
    </table>`;
  }

  if (id === 'scoreSheet') {
    return `<style>${base}
      table.t td { height: 11.2mm; text-align:center; }
      table.t th { text-align:center; }
    </style>
    <h1>Spiele-Punktetabelle</h1>
    <div class="sub"><span>Spiel: ___________________________</span><span>Datum: ______________</span></div>
    <table class="t">
      <thead><tr><th style="width:16mm">Runde</th><th>Spieler 1</th><th>Spieler 2</th><th>Spieler 3</th><th>Spieler 4</th><th>Spieler 5</th></tr></thead>
      <tbody>
        ${Array.from({ length: 18 }).map((_, i) => `<tr><td style="font-weight:700">${i + 1}.</td><td></td><td></td><td></td><td></td><td></td></tr>`).join('')}
        <tr style="background:${softBg};font-weight:800"><td>Gesamt</td><td></td><td></td><td></td><td></td><td></td></tr>
      </tbody>
    </table>`;
  }

  // paperSheets
  if (options.paperKind === 'lined') {
    return `<style>
      .line { height: 9mm; border-bottom: 1px solid #94a3b8; }
      .hd { font-size: 8pt; color: #64748b; display:flex; justify-content:space-between; margin-bottom: 3mm; }
    </style><div class="hd"><span>Liniertes Notizblatt (A4)</span><span>Datum: ______________</span></div>${Array.from({ length: 28 }).map(() => '<div class="line"></div>').join('')}`;
  }
  if (options.paperKind === 'dots') {
    return `<style>
      .dots { width: 100%; height: 274mm; background-image: radial-gradient(#64748b 0.9px, transparent 0.9px); background-size: 5mm 5mm; }
    </style><div class="dots"></div>`;
  }
  return `<style>
    .grid5 { width: 100%; height: 274mm; background-image: linear-gradient(to right, #94a3b8 0.5px, transparent 0.5px), linear-gradient(to bottom, #94a3b8 0.5px, transparent 0.5px); background-size: 5mm 5mm; border: 0.6px solid #94a3b8; }
  </style><div class="grid5"></div>`;
}
