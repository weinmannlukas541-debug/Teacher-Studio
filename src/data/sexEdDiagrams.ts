export interface TopicDiagramLabel {
  num: number;
  term: string;
  hint?: string;
}

export interface TopicDiagramSpec {
  id: string;
  title: string;
  subtitle: string;
  taskPrompt: string;
  caption: string;
  labels: TopicDiagramLabel[];
  /** Deterministic shuffled word bank order for student sheets */
  wordBank: string[];
  /** Builds a crisp textbook-style vector SVG (760×360 viewBox) */
  renderSvg: (showLabels: boolean, grayscale?: boolean) => string;
}

function esc(str: string): string {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

interface Palette {
  accent: string;
  accentDark: string;
  tissueFill: string;
  tissueStroke: string;
  muscleFill: string;
  liningFill: string;
  cavityFill: string;
  glandFill: string;
  ovaryFill: string;
  bladderFill: string;
  tubeFill: string;
  highlight: string;
  highlightSoft: string;
  ink: string;
  muted: string;
  badgeFill: string;
  badgeText: string;
  line: string;
  paper: string;
}

function getPalette(grayscale: boolean): Palette {
  if (grayscale) {
    return {
      accent: '#1e293b',
      accentDark: '#0f172a',
      tissueFill: '#e2e8f0',
      tissueStroke: '#334155',
      muscleFill: '#cbd5e1',
      liningFill: '#94a3b8',
      cavityFill: '#f8fafc',
      glandFill: '#e2e8f0',
      ovaryFill: '#cbd5e1',
      bladderFill: '#f1f5f9',
      tubeFill: '#e2e8f0',
      highlight: '#0f172a',
      highlightSoft: '#e2e8f0',
      ink: '#0f172a',
      muted: '#475569',
      badgeFill: '#0f172a',
      badgeText: '#ffffff',
      line: '#334155',
      paper: '#ffffff',
    };
  }
  return {
    accent: '#15803d',
    accentDark: '#166534',
    tissueFill: '#fce7f3',
    tissueStroke: '#831843',
    muscleFill: '#f9a8d4',
    liningFill: '#e11d48',
    cavityFill: '#fff1f2',
    glandFill: '#fed7aa',
    ovaryFill: '#fde68a',
    bladderFill: '#dbeafe',
    tubeFill: '#fbcfe8',
    highlight: '#15803d',
    highlightSoft: '#dcfce7',
    ink: '#0f172a',
    muted: '#475569',
    badgeFill: '#15803d',
    badgeText: '#ffffff',
    line: '#334155',
    paper: '#ffffff',
  };
}

function drawCallout(
  num: number,
  bx: number,
  by: number,
  tx: number,
  ty: number,
  label: string,
  side: 'left' | 'right',
  showLabels: boolean,
  p: Palette,
  blankWidth = 135
): string {
  const r = 12;
  const lineEndX = side === 'left' ? bx + r : bx - r;
  const dot = `<circle cx="${tx}" cy="${ty}" r="3.2" fill="${p.badgeFill}" stroke="${p.paper}" stroke-width="1.2" />`;
  const leader = `<line x1="${lineEndX}" y1="${by}" x2="${tx}" y2="${ty}" stroke="${p.line}" stroke-width="1.4" />`;
  const badge = `
    <circle cx="${bx}" cy="${by}" r="${r}" fill="${p.badgeFill}" stroke="${p.paper}" stroke-width="1.5" />
    <text x="${bx}" y="${by + 4}" text-anchor="middle" font-family="Inter, Arial, sans-serif" font-size="11.5" font-weight="700" fill="${p.badgeText}">${num}</text>
  `;

  if (showLabels) {
    const labelX = side === 'left' ? bx - r - 8 : bx + r + 8;
    const anchor = side === 'left' ? 'end' : 'start';
    return `${leader}${dot}${badge}<text x="${labelX}" y="${by + 4}" text-anchor="${anchor}" font-family="Inter, Arial, sans-serif" font-size="12" font-weight="700" fill="${p.ink}">${esc(label)}</text>`;
  }

  const lx1 = side === 'left' ? bx - r - 6 - blankWidth : bx + r + 6;
  const lx2 = side === 'left' ? bx - r - 6 : bx + r + 6 + blankWidth;
  return `${leader}${dot}${badge}<line x1="${lx1}" y1="${by + 5}" x2="${lx2}" y2="${by + 5}" stroke="#94a3b8" stroke-width="1.2" stroke-dasharray="3,2.5" />`;
}

export const SEXED_DIAGRAMS_PUBERTY: TopicDiagramSpec[] = [
  {
    id: 'female_reproductive',
    title: 'Weibliche Geschlechtsorgane (Vorderansicht, schematisch)',
    subtitle: 'Beschriftungs-Schaubild · Klasse 6/7',
    taskPrompt:
      'Beschrifte die nummerierten Bestandteile (1–6) direkt am Schaubild oder in der Tabelle darunter. Nutze bei Bedarf den Wortspeicher.',
    caption: 'Schematischer Längsschnitt (Vorderansicht) der inneren weiblichen Geschlechtsorgane.',
    labels: [
      { num: 1, term: 'Eileiter', hint: 'Verbindung zwischen Eierstock und Gebärmutter' },
      { num: 2, term: 'Eierstock', hint: 'Ort der Eizellreifung und Hormonbildung' },
      { num: 3, term: 'Gebärmutter', hint: 'Kräftiger Hohlmuskel' },
      { num: 4, term: 'Gebärmutterschleimhaut', hint: 'Innere Schicht, baut sich zyklisch auf' },
      { num: 5, term: 'Gebärmutterhals', hint: 'Unterer schmaler Ausgang der Gebärmutter' },
      { num: 6, term: 'Scheide', hint: 'Elastischer Muskelschlauch nach außen' },
    ],
    wordBank: [
      'Gebärmutterschleimhaut',
      'Eierstock',
      'Scheide',
      'Gebärmutter',
      'Eileiter',
      'Gebärmutterhals',
    ],
    renderSvg: (showLabels, grayscale = false) => {
      const p = getPalette(grayscale);
      const wall = grayscale ? '#64748b' : '#be185d';
      const innerLine = grayscale ? '#334155' : '#9f1239';
      return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 760 350" width="100%" height="auto" role="img" aria-label="Schema weibliche Geschlechtsorgane">
  <rect x="0" y="0" width="760" height="350" rx="12" fill="${p.paper}" />
  <!-- subtle frame grid -->
  <rect x="8" y="8" width="744" height="334" rx="10" fill="none" stroke="#e2e8f0" stroke-width="1" />

  <!-- Ovarian ligaments -->
  <path d="M 332 148 Q 290 158 262 162" fill="none" stroke="${p.muted}" stroke-width="3" stroke-linecap="round" opacity="0.55" />
  <path d="M 428 148 Q 470 158 498 162" fill="none" stroke="${p.muted}" stroke-width="3" stroke-linecap="round" opacity="0.55" />

  <!-- Left Fallopian tube (Eileiter) -->
  <path d="M 332 118 C 306 100 264 88 232 110 C 214 122 210 138 206 146" fill="none" stroke="${wall}" stroke-width="16" stroke-linecap="round" />
  <path d="M 332 118 C 306 100 264 88 232 110 C 214 122 210 138 206 146" fill="none" stroke="${p.tubeFill}" stroke-width="11" stroke-linecap="round" />
  <!-- Left fimbriae -->
  <path d="M 206 142 C 194 150 198 160 206 154 M 208 144 C 202 158 212 166 216 154 M 212 142 C 214 156 226 160 222 148" fill="none" stroke="${wall}" stroke-width="3.2" stroke-linecap="round" />

  <!-- Right Fallopian tube (Eileiter) -->
  <path d="M 428 118 C 454 100 496 88 528 110 C 546 122 550 138 554 146" fill="none" stroke="${wall}" stroke-width="16" stroke-linecap="round" />
  <path d="M 428 118 C 454 100 496 88 528 110 C 546 122 550 138 554 146" fill="none" stroke="${p.tubeFill}" stroke-width="11" stroke-linecap="round" />
  <!-- Right fimbriae -->
  <path d="M 554 142 C 566 150 562 160 554 154 M 552 144 C 558 158 548 166 544 154 M 548 142 C 546 156 534 160 538 148" fill="none" stroke="${wall}" stroke-width="3.2" stroke-linecap="round" />

  <!-- Ovaries (Eierstöcke) -->
  <g transform="translate(242, 169) rotate(-14)">
    <ellipse cx="0" cy="0" rx="28" ry="16" fill="${p.ovaryFill}" stroke="${p.tissueStroke}" stroke-width="2.2" />
    <circle cx="-11" cy="-3" r="4" fill="#ffffff" opacity="0.65" stroke="${p.tissueStroke}" stroke-width="0.9" />
    <circle cx="4" cy="4" r="5.2" fill="#ffffff" opacity="0.7" stroke="${p.tissueStroke}" stroke-width="0.9" />
    <circle cx="14" cy="-4" r="3" fill="#ffffff" opacity="0.6" stroke="${p.tissueStroke}" stroke-width="0.8" />
  </g>
  <g transform="translate(518, 169) rotate(14)">
    <ellipse cx="0" cy="0" rx="28" ry="16" fill="${p.ovaryFill}" stroke="${p.tissueStroke}" stroke-width="2.2" />
    <circle cx="11" cy="-3" r="4" fill="#ffffff" opacity="0.65" stroke="${p.tissueStroke}" stroke-width="0.9" />
    <circle cx="-4" cy="4" r="5.2" fill="#ffffff" opacity="0.7" stroke="${p.tissueStroke}" stroke-width="0.9" />
    <circle cx="-14" cy="-4" r="3" fill="#ffffff" opacity="0.6" stroke="${p.tissueStroke}" stroke-width="0.8" />
  </g>

  <!-- Uterus outer muscle (Gebärmutter) -->
  <path d="M 380 86 C 414 86 438 102 436 128 C 434 156 414 186 404 208 C 399 220 398 232 398 242 L 362 242 C 362 232 361 220 356 208 C 346 186 326 156 324 128 C 322 102 346 86 380 86 Z"
        fill="${p.muscleFill}" stroke="${wall}" stroke-width="2.8" stroke-linejoin="round" />

  <!-- Endometrium (Gebärmutterschleimhaut) -->
  <path d="M 380 112 C 402 112 414 122 412 136 C 410 156 394 180 388 198 L 387 216 L 373 216 L 372 198 C 366 180 350 156 348 136 C 346 122 358 112 380 112 Z"
        fill="${p.liningFill}" stroke="${innerLine}" stroke-width="1.2" opacity="0.85" />

  <!-- Inner uterine cavity -->
  <path d="M 380 124 C 395 124 402 131 400 142 C 398 158 387 176 384 196 L 383 220 L 377 220 L 376 196 C 373 176 362 158 360 142 C 358 131 365 124 380 124 Z"
        fill="${p.cavityFill}" stroke="${innerLine}" stroke-width="0.9" />

  <!-- Cervix canal (Gebärmutterhals) -->
  <path d="M 358 228 L 402 228 C 402 240 398 248 394 252 L 366 252 C 362 248 358 240 358 228 Z"
        fill="${p.tissueFill}" stroke="${wall}" stroke-width="2" />
  <line x1="380" y1="216" x2="380" y2="252" stroke="${innerLine}" stroke-width="2.5" stroke-linecap="round" />

  <!-- Vagina (Scheide) -->
  <path d="M 356 248 L 364 250 L 364 318 L 352 318 Z" fill="${p.muscleFill}" stroke="${wall}" stroke-width="1.8" />
  <path d="M 404 248 L 396 250 L 396 318 L 408 318 Z" fill="${p.muscleFill}" stroke="${wall}" stroke-width="1.8" />
  <rect x="364" y="250" width="32" height="68" fill="${p.cavityFill}" />
  <!-- Subtle horizontal mucosal folds -->
  <path d="M 366 266 Q 380 270 394 266 M 366 280 Q 380 284 394 280 M 366 294 Q 380 298 394 294 M 366 308 Q 380 312 394 308"
        fill="none" stroke="${innerLine}" stroke-width="1.1" opacity="0.55" />

  <!-- Callouts (zero crossings) -->
  ${drawCallout(1, 180, 74, 274, 96, 'Eileiter', 'left', showLabels, p, 130)}
  ${drawCallout(2, 180, 174, 219, 172, 'Eierstock', 'left', showLabels, p, 130)}
  ${drawCallout(6, 180, 286, 354, 286, 'Scheide', 'left', showLabels, p, 130)}

  ${drawCallout(3, 560, 108, 424, 118, 'Gebärmutter', 'right', showLabels, p, 160)}
  ${drawCallout(4, 560, 176, 404, 152, 'Gebärmutterschleimhaut', 'right', showLabels, p, 160)}
  ${drawCallout(5, 560, 244, 398, 238, 'Gebärmutterhals', 'right', showLabels, p, 160)}

  <!-- Subtle bottom axis caption -->
  <text x="380" y="336" text-anchor="middle" font-family="Inter, Arial, sans-serif" font-size="10" fill="${p.muted}">
    Schematische Vorderansicht (nicht maßstabsgetreu)
  </text>
</svg>`;
    },
  },
  {
    id: 'male_reproductive',
    title: 'Männliche Geschlechtsorgane (Längsschnitt, schematisch)',
    subtitle: 'Beschriftungs-Schaubild · Klasse 6/7',
    taskPrompt:
      'Ordne die Fachbegriffe aus dem Wortspeicher den Ziffern 1–8 im Längsschnitt zu und beschrifte alle Strukturen.',
    caption: 'Vereinfachter medizinischer Längsschnitt der männlichen Geschlechtsorgane.',
    labels: [
      { num: 1, term: 'Harnblase', hint: 'Sammelt den Urin (gehört zum Harnsystem)' },
      { num: 2, term: 'Harnröhre', hint: 'Leitet Urin und Samenflüssigkeit ab' },
      { num: 3, term: 'Hodensack', hint: 'Hauttasche zum Schutz und zur Kühlung der Hoden' },
      { num: 4, term: 'Samenbläschen', hint: 'Bildet einen Großteil der Samenflüssigkeit' },
      { num: 5, term: 'Prostata', hint: 'Vorsteherdrüse unterhalb der Harnblase' },
      { num: 6, term: 'Samenleiter', hint: 'Transportiert die Spermien nach oben' },
      { num: 7, term: 'Nebenhoden', hint: 'Hier reifen und lagern die Spermien' },
      { num: 8, term: 'Hoden', hint: 'Bildet Spermien und Testosteron' },
    ],
    wordBank: [
      'Nebenhoden',
      'Harnblase',
      'Samenleiter',
      'Hoden',
      'Prostata',
      'Hodensack',
      'Samenbläschen',
      'Harnröhre',
    ],
    renderSvg: (showLabels, grayscale = false) => {
      const p = getPalette(grayscale);
      const ductColor = grayscale ? '#1e293b' : '#0369a1';
      const organFill = grayscale ? '#e2e8f0' : '#fef3c7';
      const organStroke = grayscale ? '#334155' : '#92400e';
      const prostateFill = grayscale ? '#cbd5e1' : '#fed7aa';
      const urethraFill = grayscale ? '#ffffff' : '#e0f2fe';
      return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 760 350" width="100%" height="auto" role="img" aria-label="Schema männliche Geschlechtsorgane">
  <rect x="0" y="0" width="760" height="350" rx="12" fill="${p.paper}" />
  <rect x="8" y="8" width="744" height="334" rx="10" fill="none" stroke="#e2e8f0" stroke-width="1" />

  <!-- Subtle orientation outline (abdomen/pelvis side schematic) -->
  <path d="M 320 44 L 320 142 Q 320 162 298 176" fill="none" stroke="#cbd5e1" stroke-width="1.4" stroke-dasharray="4,3" />
  <path d="M 432 44 L 432 212" fill="none" stroke="#cbd5e1" stroke-width="1.4" stroke-dasharray="4,3" />

  <!-- Bladder (Harnblase) -->
  <path d="M 332 62 C 332 46 398 46 398 62 C 408 82 398 118 370 122 L 358 122 C 330 118 320 82 332 62 Z"
        fill="${p.bladderFill}" stroke="${ductColor}" stroke-width="2.4" />
  <path d="M 342 64 C 350 56 380 56 388 64 C 394 80 388 106 364 110 C 340 106 334 80 342 64 Z"
        fill="#ffffff" opacity="0.45" />

  <!-- Seminal vesicle (Samenbläschen) -->
  <path d="M 404 108 C 414 96 436 92 444 104 C 448 112 438 122 426 124 C 416 126 404 128 396 134"
        fill="${prostateFill}" stroke="${organStroke}" stroke-width="2" stroke-linejoin="round" />

  <!-- Vas deferens (Samenleiter) curving from epididymis around bladder -->
  <path d="M 404 268 C 418 260 426 232 426 196 C 426 154 426 112 414 96 C 406 86 400 94 398 108 L 388 136"
        fill="none" stroke="${ductColor}" stroke-width="5.2" stroke-linecap="round" stroke-linejoin="round" />
  <path d="M 404 268 C 418 260 426 232 426 196 C 426 154 426 112 414 96 C 406 86 400 94 398 108 L 388 136"
        fill="none" stroke="#ffffff" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" opacity="0.7" />

  <!-- Prostate (Prostata) -->
  <ellipse cx="366" cy="144" rx="30" ry="20" fill="${prostateFill}" stroke="${organStroke}" stroke-width="2.2" />

  <!-- Clinical schematic external urethral conduit outline (neutral textbook cutaway) -->
  <path d="M 352 162 L 302 222 C 292 234 298 248 310 248 C 318 248 326 242 332 234 L 374 166"
        fill="${p.tissueFill}" stroke="${p.tissueStroke}" stroke-width="2.2" stroke-linejoin="round" />

  <!-- Urethra (Harnröhre) -->
  <path d="M 364 114 L 364 146 C 364 162 356 172 344 188 L 309 234"
        fill="none" stroke="${ductColor}" stroke-width="7.5" stroke-linecap="round" />
  <path d="M 364 114 L 364 146 C 364 162 356 172 344 188 L 309 234"
        fill="none" stroke="${urethraFill}" stroke-width="3.6" stroke-linecap="round" />

  <!-- Scrotum outline (Hodensack) -->
  <path d="M 342 234 C 330 264 334 316 378 318 C 418 320 426 284 416 246"
        fill="${p.tissueFill}" stroke="${p.tissueStroke}" stroke-width="2.2" stroke-linecap="round" />

  <!-- Testis (Hoden) -->
  <ellipse cx="375" cy="278" rx="24" ry="30" fill="${organFill}" stroke="${organStroke}" stroke-width="2.2" />
  <!-- Subtle lobule lines inside testis -->
  <path d="M 366 260 Q 375 270 366 286 M 377 254 Q 382 276 377 300" fill="none" stroke="${organStroke}" stroke-width="0.9" opacity="0.4" />

  <!-- Epididymis (Nebenhoden) -->
  <path d="M 362 246 C 378 236 402 244 405 268 C 408 286 402 298 394 300 C 392 294 396 282 396 268 C 394 252 376 248 362 248 Z"
        fill="${prostateFill}" stroke="${organStroke}" stroke-width="2" />

  <!-- Callouts (left side) -->
  ${drawCallout(1, 180, 82, 336, 86, 'Harnblase', 'left', showLabels, p, 128)}
  ${drawCallout(2, 180, 174, 342, 190, 'Harnröhre', 'left', showLabels, p, 128)}
  ${drawCallout(3, 180, 286, 338, 286, 'Hodensack', 'left', showLabels, p, 128)}

  <!-- Callouts (right side) -->
  ${drawCallout(4, 540, 102, 434, 110, 'Samenbläschen', 'right', showLabels, p, 148)}
  ${drawCallout(5, 540, 146, 394, 145, 'Prostata', 'right', showLabels, p, 148)}
  ${drawCallout(6, 540, 196, 426, 194, 'Samenleiter', 'right', showLabels, p, 148)}
  ${drawCallout(7, 540, 248, 404, 258, 'Nebenhoden', 'right', showLabels, p, 148)}
  ${drawCallout(8, 540, 298, 390, 286, 'Hoden', 'right', showLabels, p, 148)}

  <text x="380" y="336" text-anchor="middle" font-family="Inter, Arial, sans-serif" font-size="10" fill="${p.muted}">
    Vereinfachter Längsschnitt (schematische Schulbuchdarstellung)
  </text>
</svg>`;
    },
  },
  {
    id: 'menstrual_cycle',
    title: 'Der Menstruationszyklus (28-Tage-Schema)',
    subtitle: 'Ablauf- & Beschriftungs-Schaubild · Klasse 6/7',
    taskPrompt:
      'Beschrifte die Phasen und Bestandteile (1–6) im 28-Tage-Zyklus mithilfe des Wortspeichers.',
    caption: 'Typischer Verlauf von Follikelentwicklung und Gebärmutterschleimhaut (Durchschnitt: 28 Tage).',
    labels: [
      { num: 1, term: 'Regelblutung (Menstruation)', hint: 'Tag 1–5: alte Schleimhaut wird abgestoßen' },
      { num: 2, term: 'Aufbauphase', hint: 'Tag 6–13: Schleimhaut baut sich neu auf' },
      { num: 3, term: 'Eisprung (Ovulation)', hint: 'Ca. Tag 14: Abgabe der reifen Eizelle' },
      { num: 4, term: 'Gelbkörperphase', hint: 'Tag 15–28: Schleimhaut bereit zur Einnistung' },
      { num: 5, term: 'Reifender Follikel', hint: 'Eibläschen mit wachsender Eizelle im Eierstock' },
      { num: 6, term: 'Gebärmutterschleimhaut', hint: 'Dicke verändert sich im Zyklusverlauf' },
    ],
    wordBank: [
      'Gelbkörperphase',
      'Eisprung (Ovulation)',
      'Reifender Follikel',
      'Aufbauphase',
      'Gebärmutterschleimhaut',
      'Regelblutung (Menstruation)',
    ],
    renderSvg: (showLabels, grayscale = false) => {
      const p = getPalette(grayscale);
      const red = grayscale ? '#334155' : '#e11d48';
      const redSoft = grayscale ? '#cbd5e1' : '#ffe4e6';
      const buildFill = grayscale ? '#e2e8f0' : '#fbcfe8';
      const lutealFill = grayscale ? '#d1d5db' : '#f9a8d4';
      const ovuColor = grayscale ? '#0f172a' : '#15803d';
      const xStart = 76;
      const xEnd = 684;
      const xDay = (d: number) => Math.round(xStart + ((d - 1) / 27) * (xEnd - xStart));

      const ovuX = xDay(14);
      const d5X = xDay(5);
      const d13X = xDay(13);
      const d28X = xDay(28);

      return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 760 360" width="100%" height="auto" role="img" aria-label="Menstruationszyklus 28 Tage Schema">
  <rect x="0" y="0" width="760" height="360" rx="12" fill="${p.paper}" />
  <rect x="8" y="8" width="744" height="344" rx="10" fill="none" stroke="#e2e8f0" stroke-width="1" />

  <!-- Section headers left -->
  <text x="20" y="114" font-family="Inter, Arial, sans-serif" font-size="9.5" font-weight="700" fill="${p.muted}">Eierstock</text>
  <text x="20" y="126" font-family="Inter, Arial, sans-serif" font-size="8.5" fill="${p.muted}">(Follikel)</text>
  <text x="20" y="218" font-family="Inter, Arial, sans-serif" font-size="9.5" font-weight="700" fill="${p.muted}">Schleim-</text>
  <text x="20" y="230" font-family="Inter, Arial, sans-serif" font-size="9.5" font-weight="700" fill="${p.muted}">haut</text>

  <!-- Vertical Ovulation line (Tag 14) -->
  <line x1="${ovuX}" y1="62" x2="${ovuX}" y2="274" stroke="${ovuColor}" stroke-width="2" stroke-dasharray="5,4" />

  <!-- Ovarian phase band (y=86..148) -->
  <rect x="${xStart}" y="80" width="${xEnd - xStart}" height="74" rx="8" fill="#f8fafc" stroke="#e2e8f0" stroke-width="1" />

  <!-- Day 3: small follicle -->
  <circle cx="${xDay(3)}" cy="117" r="10" fill="${p.ovaryFill}" stroke="${p.tissueStroke}" stroke-width="1.5" />
  <circle cx="${xDay(3)}" cy="117" r="3" fill="#ffffff" stroke="${p.tissueStroke}" stroke-width="1" />

  <!-- Day 9: growing follicle -->
  <circle cx="${xDay(9)}" cy="117" r="17" fill="${p.ovaryFill}" stroke="${p.tissueStroke}" stroke-width="1.7" />
  <circle cx="${xDay(9) - 2}" cy="117" r="8" fill="#ffffff" stroke="${p.tissueStroke}" stroke-width="0.9" />
  <circle cx="${xDay(9) + 2}" cy="115" r="3.6" fill="${red}" />

  <!-- Day 14: ovulation -->
  <path d="M ${ovuX - 18} 102 A 19 19 0 1 0 ${ovuX + 16} 126" fill="${p.ovaryFill}" stroke="${p.tissueStroke}" stroke-width="1.8" />
  <circle cx="${ovuX + 14}" cy="100" r="5" fill="${red}" stroke="${p.paper}" stroke-width="1.5" />
  <path d="M ${ovuX + 6} 108 L ${ovuX + 11} 103" stroke="${ovuColor}" stroke-width="1.6" />

  <!-- Day 20: corpus luteum (Gelbkörper) -->
  <path d="M ${xDay(20) - 18} 117 Q ${xDay(20) - 14} 96 ${xDay(20)} 100 Q ${xDay(20) + 18} 96 ${xDay(20) + 18} 117 Q ${xDay(20) + 15} 138 ${xDay(20)} 134 Q ${xDay(20) - 16} 138 ${xDay(20) - 18} 117 Z"
        fill="${grayscale ? '#cbd5e1' : '#fcd34d'}" stroke="${p.tissueStroke}" stroke-width="1.6" />

  <!-- Day 26: regressing corpus luteum -->
  <circle cx="${xDay(26)}" cy="117" r="9" fill="#e2e8f0" stroke="${p.muted}" stroke-width="1.3" stroke-dasharray="2,2" />

  <!-- Endometrium thickness graph (base y=262) -->
  <line x1="${xStart}" y1="168" x2="${xEnd}" y2="168" stroke="#e2e8f0" stroke-width="1" />
  <!-- Phase 1: Regelblutung (Day 1–5) -->
  <path d="M ${xStart} 262 L ${xStart} 198 C ${xDay(2.5)} 214 ${xDay(4)} 238 ${d5X} 248 L ${d5X} 262 Z"
        fill="${redSoft}" stroke="${red}" stroke-width="1.8" />
  <!-- Small droplets -->
  <circle cx="${xDay(2)}" cy="242" r="2.6" fill="${red}" />
  <circle cx="${xDay(3.2)}" cy="250" r="2.6" fill="${red}" />
  <circle cx="${xDay(4.1)}" cy="254" r="2" fill="${red}" />

  <!-- Phase 2: Aufbauphase (Day 5–13) -->
  <path d="M ${d5X} 262 L ${d5X} 248 C ${xDay(8)} 236 ${xDay(11)} 212 ${d13X} 196 L ${d13X} 262 Z"
        fill="${buildFill}" stroke="${p.tissueStroke}" stroke-width="1.6" />

  <!-- Phase 3: Gelbkörperphase (Day 13–28) -->
  <path d="M ${d13X} 262 L ${d13X} 196 C ${xDay(18)} 180 ${xDay(22)} 178 ${xDay(25)} 186 C ${xDay(27)} 192 ${d28X} 198 ${d28X} 198 L ${d28X} 262 Z"
        fill="${lutealFill}" stroke="${p.tissueStroke}" stroke-width="1.6" />

  <!-- Timeline X axis -->
  <line x1="${xStart}" y1="262" x2="${xEnd}" y2="262" stroke="${p.ink}" stroke-width="2" />
  ${[1, 5, 14, 21, 28]
    .map((day) => {
      const tx = xDay(day);
      return `<line x1="${tx}" y1="262" x2="${tx}" y2="270" stroke="${p.ink}" stroke-width="1.6" />
              <text x="${tx}" y="284" text-anchor="middle" font-family="Inter, Arial, sans-serif" font-size="10.5" font-weight="600" fill="${p.ink}">Tag ${day}</text>`;
    })
    .join('')}

  <!-- Numbered label badges (top row: 5, 3; bottom row: 1, 2, 4, 6) -->
  <!-- 5: Reifender Follikel -->
  <line x1="${xDay(9)}" y1="54" x2="${xDay(9)}" y2="98" stroke="${p.line}" stroke-width="1.3" />
  <circle cx="${xDay(9)}" cy="98" r="3" fill="${p.badgeFill}" />
  <circle cx="${xDay(9)}" cy="42" r="12" fill="${p.badgeFill}" stroke="${p.paper}" stroke-width="1.5" />
  <text x="${xDay(9)}" y="46" text-anchor="middle" font-family="Inter, Arial, sans-serif" font-size="11.5" font-weight="700" fill="${p.badgeText}">5</text>
  ${
    showLabels
      ? `<text x="${xDay(9)}" y="24" text-anchor="middle" font-family="Inter, Arial, sans-serif" font-size="11.5" font-weight="700" fill="${p.ink}">Reifender Follikel</text>`
      : `<line x1="${xDay(9) - 56}" y1="25" x2="${xDay(9) + 56}" y2="25" stroke="#94a3b8" stroke-width="1.2" stroke-dasharray="3,2.5" />`
  }

  <!-- 3: Eisprung (Ovulation) -->
  <circle cx="${ovuX}" cy="42" r="12" fill="${p.badgeFill}" stroke="${p.paper}" stroke-width="1.5" />
  <text x="${ovuX}" y="46" text-anchor="middle" font-family="Inter, Arial, sans-serif" font-size="11.5" font-weight="700" fill="${p.badgeText}">3</text>
  ${
    showLabels
      ? `<text x="${ovuX}" y="24" text-anchor="middle" font-family="Inter, Arial, sans-serif" font-size="11.5" font-weight="700" fill="${p.ink}">Eisprung (Ovulation)</text>`
      : `<line x1="${ovuX - 58}" y1="25" x2="${ovuX + 58}" y2="25" stroke="#94a3b8" stroke-width="1.2" stroke-dasharray="3,2.5" />`
  }

  <!-- 6: Gebärmutterschleimhaut (top right) -->
  <line x1="${xDay(23)}" y1="54" x2="${xDay(23)}" y2="188" stroke="${p.line}" stroke-width="1.3" opacity="0.65" />
  <circle cx="${xDay(23)}" cy="188" r="3" fill="${p.badgeFill}" />
  <circle cx="${xDay(23)}" cy="42" r="12" fill="${p.badgeFill}" stroke="${p.paper}" stroke-width="1.5" />
  <text x="${xDay(23)}" y="46" text-anchor="middle" font-family="Inter, Arial, sans-serif" font-size="11.5" font-weight="700" fill="${p.badgeText}">6</text>
  ${
    showLabels
      ? `<text x="${xDay(23)}" y="24" text-anchor="middle" font-family="Inter, Arial, sans-serif" font-size="11.5" font-weight="700" fill="${p.ink}">Gebärmutterschleimhaut</text>`
      : `<line x1="${xDay(23) - 66}" y1="25" x2="${xDay(23) + 66}" y2="25" stroke="#94a3b8" stroke-width="1.2" stroke-dasharray="3,2.5" />`
  }

  <!-- Bottom phase brackets (y=298) -->
  <!-- 1: Regelblutung -->
  <path d="M ${xStart} 292 L ${xStart} 300 L ${d5X} 300 L ${d5X} 292" fill="none" stroke="${red}" stroke-width="1.6" />
  <circle cx="${(xStart + d5X) / 2}" cy="316" r="11" fill="${p.badgeFill}" />
  <text x="${(xStart + d5X) / 2}" y="320" text-anchor="middle" font-family="Inter, Arial, sans-serif" font-size="11" font-weight="700" fill="${p.badgeText}">1</text>
  ${
    showLabels
      ? `<text x="${(xStart + d5X) / 2}" y="340" text-anchor="middle" font-family="Inter, Arial, sans-serif" font-size="10.5" font-weight="700" fill="${p.ink}">Regelblutung</text>`
      : `<line x1="${xStart - 6}" y1="340" x2="${d5X + 6}" y2="340" stroke="#94a3b8" stroke-width="1.2" stroke-dasharray="3,2.5" />`
  }

  <!-- 2: Aufbauphase -->
  <path d="M ${d5X + 4} 292 L ${d5X + 4} 300 L ${d13X} 300 L ${d13X} 292" fill="none" stroke="${p.tissueStroke}" stroke-width="1.6" />
  <circle cx="${(d5X + d13X) / 2}" cy="316" r="11" fill="${p.badgeFill}" />
  <text x="${(d5X + d13X) / 2}" y="320" text-anchor="middle" font-family="Inter, Arial, sans-serif" font-size="11" font-weight="700" fill="${p.badgeText}">2</text>
  ${
    showLabels
      ? `<text x="${(d5X + d13X) / 2}" y="340" text-anchor="middle" font-family="Inter, Arial, sans-serif" font-size="10.5" font-weight="700" fill="${p.ink}">Aufbauphase</text>`
      : `<line x1="${d5X + 18}" y1="340" x2="${d13X - 14}" y2="340" stroke="#94a3b8" stroke-width="1.2" stroke-dasharray="3,2.5" />`
  }

  <!-- 4: Gelbkörperphase -->
  <path d="M ${ovuX + 6} 292 L ${ovuX + 6} 300 L ${d28X} 300 L ${d28X} 292" fill="none" stroke="${p.tissueStroke}" stroke-width="1.6" />
  <circle cx="${(ovuX + d28X) / 2}" cy="316" r="11" fill="${p.badgeFill}" />
  <text x="${(ovuX + d28X) / 2}" y="320" text-anchor="middle" font-family="Inter, Arial, sans-serif" font-size="11" font-weight="700" fill="${p.badgeText}">4</text>
  ${
    showLabels
      ? `<text x="${(ovuX + d28X) / 2}" y="340" text-anchor="middle" font-family="Inter, Arial, sans-serif" font-size="10.5" font-weight="700" fill="${p.ink}">Gelbkörperphase</text>`
      : `<line x1="${ovuX + 54}" y1="340" x2="${d28X - 42}" y2="340" stroke="#94a3b8" stroke-width="1.2" stroke-dasharray="3,2.5" />`
  }
</svg>`;
    },
  },
];

export const SEXED_DIAGRAMS_HEALTH: TopicDiagramSpec[] = [
  {
    id: 'fertilization_path',
    title: 'Weg der Befruchtung bis zur Einnistung (Schema)',
    subtitle: 'Beschriftungs-Schaubild · Klasse 8/9',
    taskPrompt:
      'Beschrifte alle sechs Stationen (1–6) vom Eisprung bis zur Einnistung in der Gebärmutterschleimhaut.',
    caption: 'Schematischer Ablauf: Tag 0 (Eisprung) bis Tag 6–7 (Einnistung in der Gebärmutter).',
    labels: [
      { num: 1, term: 'Eierstock (Eisprung)', hint: 'Reife Eizelle verlässt den Follikel' },
      { num: 2, term: 'Befruchtung im Eileiter', hint: 'Spermium trifft auf die Eizelle' },
      { num: 3, term: 'Zygote', hint: 'Befruchtete Eizelle (Tag 1)' },
      { num: 4, term: 'Erste Zellteilungen', hint: '2-, 4- und 8-Zell-Stadium (Tag 2–4)' },
      { num: 5, term: 'Blastozyste (Keimblase)', hint: 'Mehrstufige Zellkugel erreicht Gebärmutter (Tag 5)' },
      { num: 6, term: 'Einnistung in der Schleimhaut', hint: 'Verankerung im Endometrium (Tag 6–7)' },
    ],
    wordBank: [
      'Zygote',
      'Einnistung in der Schleimhaut',
      'Befruchtung im Eileiter',
      'Blastozyste (Keimblase)',
      'Eierstock (Eisprung)',
      'Erste Zellteilungen',
    ],
    renderSvg: (showLabels, grayscale = false) => {
      const p = getPalette(grayscale);
      const wall = grayscale ? '#475569' : '#be185d';
      const cellFill = grayscale ? '#334155' : '#0284c7';
      const cellStroke = grayscale ? '#0f172a' : '#075985';
      return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 760 350" width="100%" height="auto" role="img" aria-label="Weg der Befruchtung bis zur Einnistung">
  <rect x="0" y="0" width="760" height="350" rx="12" fill="${p.paper}" />
  <rect x="8" y="8" width="744" height="334" rx="10" fill="none" stroke="#e2e8f0" stroke-width="1" />

  <!-- Wide sweeping Fallopian tube from left ovary (x=150) to right uterus (x=540) -->
  <path d="M 156 178 C 166 112 246 76 346 84 C 426 90 476 116 510 156"
        fill="none" stroke="${wall}" stroke-width="48" stroke-linecap="round" />
  <path d="M 156 178 C 166 112 246 76 346 84 C 426 90 476 116 510 156"
        fill="none" stroke="${p.cavityFill}" stroke-width="38" stroke-linecap="round" />

  <!-- Left ovary -->
  <g transform="translate(158, 224) rotate(-8)">
    <ellipse cx="0" cy="0" rx="52" ry="29" fill="${p.ovaryFill}" stroke="${p.tissueStroke}" stroke-width="2.4" />
    <circle cx="-18" cy="2" r="10" fill="#ffffff" stroke="${p.tissueStroke}" stroke-width="1.2" opacity="0.7" />
    <circle cx="24" cy="-6" r="12" fill="#ffffff" stroke="${p.tissueStroke}" stroke-width="1.2" opacity="0.85" />
    <!-- Released egg arrow -->
    <path d="M 24 -12 Q 20 -36 16 -52" fill="none" stroke="${p.accent}" stroke-width="2" stroke-dasharray="3,2" />
  </g>

  <!-- Right half-uterus cross section -->
  <path d="M 484 128 C 524 108 618 110 648 154 C 668 184 662 242 630 282 C 612 304 590 316 568 316 L 542 316 L 542 260 C 542 222 512 184 484 166 Z"
        fill="${p.muscleFill}" stroke="${wall}" stroke-width="2.6" stroke-linejoin="round" />
  <!-- Thick vascular lining inside uterus -->
  <path d="M 508 148 C 544 134 606 138 626 170 C 642 196 636 244 612 272 C 598 288 578 294 562 294 L 562 252 C 562 214 532 178 508 164 Z"
        fill="${p.liningFill}" stroke="${wall}" stroke-width="1.2" opacity="0.72" />
  <!-- Inner cavity -->
  <path d="M 512 156 C 544 148 594 152 608 178 C 620 200 614 240 594 264 L 566 264 C 566 220 538 184 512 166 Z"
        fill="${p.cavityFill}" />

  <!-- Stage directional arrows inside tube -->
  <path d="M 222 110 L 236 102" fill="none" stroke="${p.muted}" stroke-width="2" stroke-linecap="round" />
  <path d="M 294 86 L 310 84" fill="none" stroke="${p.muted}" stroke-width="2" stroke-linecap="round" />
  <path d="M 380 92 L 396 96" fill="none" stroke="${p.muted}" stroke-width="2" stroke-linecap="round" />
  <path d="M 464 126 L 478 136" fill="none" stroke="${p.muted}" stroke-width="2" stroke-linecap="round" />

  <!-- Stage 1: Released Egg -->
  <circle cx="176" cy="144" r="9.5" fill="${p.liningFill}" stroke="${p.paper}" stroke-width="1.6" />

  <!-- Stage 2: Fertilization (egg + small schematic sperm) -->
  <circle cx="248" cy="96" r="10.5" fill="${p.liningFill}" stroke="${p.paper}" stroke-width="1.6" />
  <circle cx="258" cy="100" r="2.6" fill="${cellFill}" />
  <path d="M 260 100 Q 266 104 270 100" fill="none" stroke="${cellFill}" stroke-width="1.4" />
  <circle cx="236" cy="105" r="2.2" fill="${cellFill}" />
  <path d="M 234 106 Q 229 112 224 110" fill="none" stroke="${cellFill}" stroke-width="1.2" />

  <!-- Stage 3: Zygote -->
  <circle cx="332" cy="84" r="11" fill="${cellFill}" stroke="${cellStroke}" stroke-width="1.5" />
  <circle cx="332" cy="84" r="4" fill="#ffffff" opacity="0.8" />

  <!-- Stage 4: Cell divisions (4-cell cluster) -->
  <g transform="translate(422, 102)">
    <circle cx="-5.5" cy="-5" r="6" fill="${cellFill}" stroke="${p.paper}" stroke-width="1.1" />
    <circle cx="5.5" cy="-5" r="6" fill="${cellFill}" stroke="${p.paper}" stroke-width="1.1" />
    <circle cx="-5.5" cy="5.5" r="6" fill="${cellFill}" stroke="${p.paper}" stroke-width="1.1" />
    <circle cx="5.5" cy="5.5" r="6" fill="${cellFill}" stroke="${p.paper}" stroke-width="1.1" />
  </g>

  <!-- Stage 5: Blastocyst entering uterus -->
  <g transform="translate(526, 168)">
    <circle cx="0" cy="0" r="13" fill="#ffffff" stroke="${cellStroke}" stroke-width="3" stroke-dasharray="3,1.5" />
    <circle cx="-4" cy="-3" r="4.5" fill="${cellFill}" />
    <circle cx="2" cy="-5" r="3" fill="${cellFill}" />
  </g>

  <!-- Stage 6: Implantation inside lining -->
  <g transform="translate(612, 232)">
    <circle cx="0" cy="0" r="13" fill="${cellFill}" stroke="${p.paper}" stroke-width="2" />
    <circle cx="0" cy="0" r="6.5" fill="#ffffff" opacity="0.8" />
  </g>

  <!-- Day tags inside diagram -->
  <text x="180" y="198" font-family="Inter, Arial, sans-serif" font-size="9" font-weight="600" fill="${p.muted}">Tag 0</text>
  <text x="332" y="114" text-anchor="middle" font-family="Inter, Arial, sans-serif" font-size="9" font-weight="600" fill="${p.muted}">Tag 1</text>
  <text x="422" y="136" text-anchor="middle" font-family="Inter, Arial, sans-serif" font-size="9" font-weight="600" fill="${p.muted}">Tag 2–4</text>
  <text x="514" y="206" text-anchor="middle" font-family="Inter, Arial, sans-serif" font-size="9" font-weight="600" fill="${p.muted}">Tag 5</text>
  <text x="576" y="256" text-anchor="middle" font-family="Inter, Arial, sans-serif" font-size="9" font-weight="600" fill="${p.ink}">Tag 6–7</text>

  <!-- Clean non-crossing callouts -->
  ${drawCallout(1, 132, 294, 152, 248, 'Eierstock (Eisprung)', 'left', showLabels, p, 108)}
  ${drawCallout(2, 224, 38, 246, 86, 'Befruchtung im Eileiter', 'left', showLabels, p, 154)}
  ${drawCallout(3, 354, 36, 336, 72, 'Zygote', 'right', showLabels, p, 92)}
  ${drawCallout(4, 526, 46, 434, 96, 'Erste Zellteilungen', 'right', showLabels, p, 146)}
  ${drawCallout(5, 344, 296, 514, 174, 'Blastozyste (Keimblase)', 'left', showLabels, p, 144)}
  ${drawCallout(6, 560, 326, 610, 246, 'Einnistung in der Schleimhaut', 'right', showLabels, p, 162)}
</svg>`;
    },
  },
  {
    id: 'contraception_sites',
    title: 'Wirkorte wichtiger Verhütungsmethoden (Übersicht)',
    subtitle: 'Beschriftungs-Schaubild · Klasse 8/9',
    taskPrompt:
      'Ordne die Verhütungsmethoden und Wirkorte (1–6) im Schaubild zu. Markiere danach, welche Methode zusätzlich vor STIs schützt.',
    caption: 'Schematische Übersicht: Wo hormonelle, mechanische und langfristige Methoden ansetzen.',
    labels: [
      { num: 1, term: 'Pille / Hormonring', hint: 'Hormonell: unterdrückt u. a. den Eisprung' },
      { num: 2, term: 'Eileiter', hint: 'Ort der Befruchtung (z. B. bei Sterilisation)' },
      { num: 3, term: 'Kupferspirale', hint: 'Liegt hormonfrei in der Gebärmutter' },
      { num: 4, term: 'Gebärmutterschleimhaut', hint: 'Wird für Einnistung unzugänglich' },
      { num: 5, term: 'Diaphragma', hint: 'Barriere vor dem Gebärmutterhals' },
      { num: 6, term: 'Kondom (auch STI-Schutz!)', hint: 'Mechanische Barriere in der Scheide' },
    ],
    wordBank: [
      'Diaphragma',
      'Kondom (auch STI-Schutz!)',
      'Kupferspirale',
      'Pille / Hormonring',
      'Eileiter',
      'Gebärmutterschleimhaut',
    ],
    renderSvg: (showLabels, grayscale = false) => {
      const p = getPalette(grayscale);
      const wall = grayscale ? '#475569' : '#be185d';
      const copper = grayscale ? '#0f172a' : '#b45309';
      const barrier = grayscale ? '#334155' : '#0284c7';
      return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 760 350" width="100%" height="auto" role="img" aria-label="Wirkorte Verhütungsmethoden">
  <rect x="0" y="0" width="760" height="350" rx="12" fill="${p.paper}" />
  <rect x="8" y="8" width="744" height="334" rx="10" fill="none" stroke="#e2e8f0" stroke-width="1" />

  <!-- Tubes -->
  <path d="M 332 118 C 306 100 264 88 232 110 C 214 122 210 138 206 146" fill="none" stroke="${wall}" stroke-width="15" stroke-linecap="round" />
  <path d="M 332 118 C 306 100 264 88 232 110 C 214 122 210 138 206 146" fill="none" stroke="${p.tubeFill}" stroke-width="10" stroke-linecap="round" />
  <path d="M 428 118 C 454 100 496 88 528 110 C 546 122 550 138 554 146" fill="none" stroke="${wall}" stroke-width="15" stroke-linecap="round" />
  <path d="M 428 118 C 454 100 496 88 528 110 C 546 122 550 138 554 146" fill="none" stroke="${p.tubeFill}" stroke-width="10" stroke-linecap="round" />

  <!-- Ovaries -->
  <g transform="translate(242, 169) rotate(-14)">
    <ellipse cx="0" cy="0" rx="28" ry="16" fill="${p.ovaryFill}" stroke="${p.tissueStroke}" stroke-width="2.2" />
    <!-- Pill stop marker -->
    <circle cx="0" cy="0" r="9" fill="${barrier}" opacity="0.9" />
    <line x1="-5" y1="-5" x2="5" y2="5" stroke="#ffffff" stroke-width="2" />
    <line x1="5" y1="-5" x2="-5" y2="5" stroke="#ffffff" stroke-width="2" />
  </g>
  <g transform="translate(518, 169) rotate(14)">
    <ellipse cx="0" cy="0" rx="28" ry="16" fill="${p.ovaryFill}" stroke="${p.tissueStroke}" stroke-width="2.2" />
  </g>

  <!-- Uterus -->
  <path d="M 380 86 C 414 86 438 102 436 128 C 434 156 414 186 404 208 C 399 220 398 232 398 242 L 362 242 C 362 232 361 220 356 208 C 346 186 326 156 324 128 C 322 102 346 86 380 86 Z"
        fill="${p.muscleFill}" stroke="${wall}" stroke-width="2.6" stroke-linejoin="round" />
  <path d="M 380 112 C 402 112 414 122 412 136 C 410 156 394 180 388 198 L 387 216 L 373 216 L 372 198 C 366 180 350 156 348 136 C 346 122 358 112 380 112 Z"
        fill="${p.liningFill}" opacity="0.7" />
  <path d="M 380 124 C 395 124 402 131 400 142 C 398 158 387 176 384 196 L 383 220 L 377 220 L 376 196 C 373 176 362 158 360 142 C 358 131 365 124 380 124 Z"
        fill="${p.cavityFill}" />

  <!-- Copper IUD (Kupferspirale) inside uterus cavity -->
  <line x1="364" y1="138" x2="396" y2="138" stroke="${copper}" stroke-width="4" stroke-linecap="round" />
  <line x1="380" y1="138" x2="380" y2="188" stroke="${copper}" stroke-width="4" stroke-linecap="round" />
  <line x1="380" y1="188" x2="375" y2="216" stroke="${copper}" stroke-width="1.2" stroke-dasharray="2,2" />

  <!-- Vaginal canal -->
  <path d="M 356 248 L 364 250 L 364 316 L 352 316 Z" fill="${p.muscleFill}" stroke="${wall}" stroke-width="1.8" />
  <path d="M 404 248 L 396 250 L 396 316 L 408 316 Z" fill="${p.muscleFill}" stroke="${wall}" stroke-width="1.8" />
  <rect x="364" y="250" width="32" height="66" fill="${p.cavityFill}" />

  <!-- Diaphragm dome cap over cervix -->
  <path d="M 359 258 Q 380 232 401 258" fill="none" stroke="${barrier}" stroke-width="4.5" stroke-linecap="round" />

  <!-- Condom barrier icon in lower canal -->
  <path d="M 366 306 L 366 286 Q 380 276 394 286 L 394 306" fill="${p.highlightSoft}" stroke="${p.accent}" stroke-width="2.5" />
  <rect x="364" y="305" width="32" height="4.5" rx="2" fill="${p.accent}" />

  <!-- Callouts -->
  ${drawCallout(1, 180, 174, 219, 170, 'Pille / Hormonring', 'left', showLabels, p, 146)}
  ${drawCallout(5, 180, 246, 360, 250, 'Diaphragma', 'left', showLabels, p, 146)}
  ${drawCallout(6, 180, 300, 366, 294, 'Kondom (auch STI-Schutz!)', 'left', showLabels, p, 146)}

  ${drawCallout(2, 558, 92, 488, 98, 'Eileiter', 'right', showLabels, p, 152)}
  ${drawCallout(3, 558, 146, 396, 138, 'Kupferspirale', 'right', showLabels, p, 152)}
  ${drawCallout(4, 558, 204, 402, 168, 'Gebärmutterschleimhaut', 'right', showLabels, p, 152)}

  <!-- Legend box -->
  <text x="380" y="336" text-anchor="middle" font-family="Inter, Arial, sans-serif" font-size="9.5" fill="${p.muted}">
    Merke: Nur Barrieremethoden wie das Kondom schützen gleichzeitig vor Schwangerschaft und vielen STIs.
  </text>
</svg>`;
    },
  },
];
