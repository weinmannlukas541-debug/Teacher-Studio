import type { TopicDiagramSpec } from './sexEdDiagrams';

function renderMultiplicationGridSvg(
  start: number,
  end: number,
  showLabels: boolean,
  grayscale: boolean,
  title: string,
  highlightDiagonal: boolean,
  prefillAnchors: Set<string>
): string {
  const count = end - start + 1; // 10
  const gridLeft = 104;
  const gridTop = 44;
  const cellW = 56;
  const cellH = 26;
  const accent = grayscale ? '#0f172a' : '#0284c7';
  const accentSoft = grayscale ? '#e2e8f0' : '#e0f2fe';
  const diagFill = grayscale ? '#cbd5e1' : '#fef3c7';
  const diagText = grayscale ? '#0f172a' : '#92400e';
  const headerText = '#ffffff';
  const border = grayscale ? '#475569' : '#94a3b8';
  const ink = '#0f172a';
  const muted = '#475569';

  const cells: string[] = [];

  // Top-left corner cell
  cells.push(
    `<rect x="${gridLeft - cellW}" y="${gridTop - cellH}" width="${cellW}" height="${cellH}" fill="${accent}" stroke="${border}" stroke-width="1" />` +
      `<text x="${gridLeft - cellW / 2}" y="${gridTop - cellH / 2 + 4.5}" text-anchor="middle" font-family="Inter, Arial, sans-serif" font-size="13" font-weight="800" fill="${headerText}">×</text>`
  );

  // Column headers
  for (let c = 0; c < count; c++) {
    const val = start + c;
    const x = gridLeft + c * cellW;
    cells.push(
      `<rect x="${x}" y="${gridTop - cellH}" width="${cellW}" height="${cellH}" fill="${accent}" stroke="${border}" stroke-width="1" />` +
        `<text x="${x + cellW / 2}" y="${gridTop - cellH / 2 + 4.5}" text-anchor="middle" font-family="Inter, Arial, sans-serif" font-size="12" font-weight="800" fill="${headerText}">${val}</text>`
    );
  }

  // Rows
  for (let r = 0; r < count; r++) {
    const rowVal = start + r;
    const y = gridTop + r * cellH;
    // Row header
    cells.push(
      `<rect x="${gridLeft - cellW}" y="${y}" width="${cellW}" height="${cellH}" fill="${accent}" stroke="${border}" stroke-width="1" />` +
        `<text x="${gridLeft - cellW / 2}" y="${y + cellH / 2 + 4.5}" text-anchor="middle" font-family="Inter, Arial, sans-serif" font-size="12" font-weight="800" fill="${headerText}">${rowVal}</text>`
    );

    for (let c = 0; c < count; c++) {
      const colVal = start + c;
      const x = gridLeft + c * cellW;
      const product = rowVal * colVal;
      const isDiag = r === c;
      const isAnchor = prefillAnchors.has(`${rowVal}x${colVal}`);
      const fill = isDiag && highlightDiagonal ? diagFill : r % 2 === 1 ? accentSoft : '#ffffff';
      const showVal = showLabels || isAnchor;
      const textFill = isDiag && highlightDiagonal ? diagText : isAnchor && !showLabels ? muted : ink;
      const fontWeight = isDiag || (isAnchor && !showLabels) ? '800' : '600';

      cells.push(
        `<rect x="${x}" y="${y}" width="${cellW}" height="${cellH}" fill="${fill}" stroke="${border}" stroke-width="0.9" />` +
          (showVal
            ? `<text x="${x + cellW / 2}" y="${y + cellH / 2 + 4.5}" text-anchor="middle" font-family="Inter, Arial, sans-serif" font-size="11.5" font-weight="${fontWeight}" fill="${textFill}">${product}</text>`
            : '')
      );
    }
  }

  const totalW = gridLeft + count * cellW;
  const captionX = (gridLeft - cellW + totalW) / 2;

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 720 342" width="100%" height="auto" role="img" aria-label="${title}">
  <rect x="0" y="0" width="720" height="342" rx="12" fill="#ffffff" />
  <rect x="6" y="6" width="708" height="330" rx="10" fill="none" stroke="#e2e8f0" stroke-width="1" />
  ${cells.join('')}
  <rect x="${gridLeft - cellW}" y="${gridTop + count * cellH + 10}" width="14" height="12" rx="2" fill="${diagFill}" stroke="${border}" stroke-width="0.8" />
  <text x="${gridLeft - cellW + 20}" y="${gridTop + count * cellH + 20}" font-family="Inter, Arial, sans-serif" font-size="10" fill="${muted}">Diagonale = Quadratzahlen (${start}² bis ${end}²)</text>
  <text x="${captionX}" y="330" text-anchor="middle" font-family="Inter, Arial, sans-serif" font-size="9.5" fill="${muted}">${showLabels ? 'Vollständig ausgefüllte Lösungsübersicht' : 'Trage die fehlenden Produkte in jedes weiße Kästchen ein (Beispielwerte grau vorgegeben).'}</text>
</svg>`;
}

function renderSquaresChartSvg(
  start: number,
  end: number,
  showLabels: boolean,
  grayscale: boolean,
  title: string
): string {
  const accent = grayscale ? '#0f172a' : '#0284c7';
  const accentSoft = grayscale ? '#f1f5f9' : '#eff6ff';
  const border = grayscale ? '#475569' : '#bae6fd';
  const ink = '#0f172a';
  const muted = '#475569';

  const cols = 5;
  const cardW = 128;
  const cardH = 112;
  const gapX = 12;
  const gapY = 18;
  const startX = 28;
  const startY = 58;

  const cards: string[] = [];
  for (let i = 0; i < end - start + 1; i++) {
    const n = start + i;
    const col = i % cols;
    const row = Math.floor(i / cols);
    const x = startX + col * (cardW + gapX);
    const y = startY + row * (cardH + gapY);
    const sq = n * n;
    const barSize = Math.min(34, Math.max(12, Math.round((n / end) * 34)));

    cards.push(`
      <g>
        <rect x="${x}" y="${y}" width="${cardW}" height="${cardH}" rx="10" fill="${accentSoft}" stroke="${border}" stroke-width="1.5" />
        <rect x="${x}" y="${y}" width="${cardW}" height="24" rx="10" fill="${accent}" />
        <rect x="${x}" y="${y + 12}" width="${cardW}" height="12" fill="${accent}" />
        <text x="${x + cardW / 2}" y="${y + 16}" text-anchor="middle" font-family="Inter, Arial, sans-serif" font-size="11.5" font-weight="800" fill="#ffffff">${n}² = ${n} × ${n}</text>
        <rect x="${x + cardW / 2 - barSize / 2}" y="${y + 34 + (34 - barSize) / 2}" width="${barSize}" height="${barSize}" rx="3" fill="${grayscale ? '#cbd5e1' : '#7dd3fc'}" stroke="${accent}" stroke-width="1.2" />
        ${
          showLabels
            ? `<text x="${x + cardW / 2}" y="${y + 96}" text-anchor="middle" font-family="Inter, Arial, sans-serif" font-size="18" font-weight="800" fill="${ink}">${sq}</text>`
            : `<line x1="${x + 28}" y1="${y + 96}" x2="${x + cardW - 28}" y2="${y + 96}" stroke="#64748b" stroke-width="1.4" stroke-dasharray="3,2.5" />`
        }
      </g>
    `);
  }

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 744 336" width="100%" height="auto" role="img" aria-label="${title}">
  <rect x="0" y="0" width="744" height="336" rx="12" fill="#ffffff" />
  <rect x="6" y="6" width="732" height="324" rx="10" fill="none" stroke="#e2e8f0" stroke-width="1" />
  <text x="372" y="34" text-anchor="middle" font-family="Inter, Arial, sans-serif" font-size="14" font-weight="800" fill="${accent}">${title}</text>
  ${cards.join('')}
  <text x="372" y="316" text-anchor="middle" font-family="Inter, Arial, sans-serif" font-size="10" fill="${muted}">Tipp: Quadratzahlen sind wichtige Ankeraufgaben – wer sie auswendig kann, rechnet Nachbaraufgaben blitzschnell!</text>
</svg>`;
}

export const MATH_DIAGRAMS_SMALL_1X1: TopicDiagramSpec[] = [
  {
    id: 'small_1x1_table',
    title: 'Die kleine Einmaleinstafel (1×1 bis 10×10)',
    subtitle: 'Übersichts- & Ausfüll-Schaubild · Klasse 2–5',
    taskPrompt:
      'Ergänze alle fehlenden Ergebnisse in der 10×10-Tabelle. Achte besonders auf die markierte Diagonale (Quadratzahlen) und die Tauschaufgaben.',
    caption: 'Komplette Einmaleinstafel von 1 × 1 bis 10 × 10.',
    labels: [
      { num: 1, term: '6 × 7 = 42', hint: 'Klassiker – leicht merken über 6 · 6 + 6' },
      { num: 2, term: '7 × 8 = 56', hint: 'Eselsbrücke: 5-6 = 7 × 8!' },
      { num: 3, term: '8 × 9 = 72', hint: '8 · 10 − 8 = 72' },
      { num: 4, term: '6 × 9 = 54', hint: 'Quersumme ist 9' },
      { num: 5, term: '7 × 7 = 49', hint: 'Quadratzahl in der 7er-Reihe' },
      { num: 6, term: '8 × 8 = 64', hint: 'Quadratzahl in der 8er-Reihe' },
    ],
    wordBank: ['56', '42', '64', '72', '49', '54'],
    renderSvg: (showLabels, grayscale = false) =>
      renderMultiplicationGridSvg(
        1,
        10,
        showLabels,
        grayscale,
        'Kleines Einmaleins 1×1 bis 10×10',
        true,
        new Set(['1x1', '2x5', '3x3', '4x6', '5x5', '6x10', '7x2', '10x10'])
      ),
  },
  {
    id: 'small_1x1_squares',
    title: 'Quadratzahlen im kleinen Einmaleins (1² bis 10²)',
    subtitle: 'Ankeraufgaben zum Auswendiglernen · Klasse 2–5',
    taskPrompt:
      'Trage unter jedem Quadrat die richtige Quadratzahl ein (Beispiel: 4² = 4 × 4 = 16).',
    caption: 'Jede Quadratzahl beschreibt ein Quadrat mit gleich langen Seiten.',
    labels: [
      { num: 1, term: '3² = 9', hint: '3 × 3' },
      { num: 2, term: '5² = 25', hint: '5 × 5' },
      { num: 3, term: '6² = 36', hint: '6 × 6' },
      { num: 4, term: '7² = 49', hint: '7 × 7' },
      { num: 5, term: '8² = 64', hint: '8 × 8' },
      { num: 6, term: '9² = 81', hint: '9 × 9' },
    ],
    wordBank: ['36', '81', '9', '64', '25', '49'],
    renderSvg: (showLabels, grayscale = false) =>
      renderSquaresChartSvg(1, 10, showLabels, grayscale, 'Die Quadratzahlen von 1² bis 10²'),
  },
];

export const MATH_DIAGRAMS_BIG_1X1: TopicDiagramSpec[] = [
  {
    id: 'big_1x1_table',
    title: 'Die große Einmaleinstafel (11×11 bis 20×20)',
    subtitle: 'Übersichts- & Ausfüll-Schaubild · Klasse 4–6',
    taskPrompt:
      'Berechne alle fehlenden Produkte von 11 × 11 bis 20 × 20. Nutze das Zerlegen (z. B. 14 · 13 = 14 · 10 + 14 · 3).',
    caption: 'Rechentafel für das große Einmaleins (11 bis 20).',
    labels: [
      { num: 1, term: '12 × 13 = 156', hint: '12 · 12 + 12' },
      { num: 2, term: '14 × 15 = 210', hint: '7 · 30' },
      { num: 3, term: '16 × 12 = 192', hint: '16 · 10 + 16 · 2' },
      { num: 4, term: '17 × 11 = 187', hint: 'Ziffernsumme in die Mitte: 1 (1+7) 7' },
      { num: 5, term: '18 × 19 = 342', hint: '18 · 20 − 18' },
      { num: 6, term: '15 × 15 = 225', hint: 'Quadratzahl der 15er-Reihe' },
    ],
    wordBank: ['210', '187', '225', '156', '342', '192'],
    renderSvg: (showLabels, grayscale = false) =>
      renderMultiplicationGridSvg(
        11,
        20,
        showLabels,
        grayscale,
        'Großes Einmaleins 11×11 bis 20×20',
        true,
        new Set(['11x11', '12x15', '15x15', '14x20', '18x12', '20x20'])
      ),
  },
  {
    id: 'big_1x1_squares',
    title: 'Quadratzahlen im großen Einmaleins (11² bis 20²)',
    subtitle: 'Wichtige Kopfrechen-Anker · Klasse 4–7',
    taskPrompt:
      'Ergänze alle Quadratzahlen von 11² bis 20². Tipp: Von einer Quadratzahl zur nächsten steigt der Abstand immer um die nächste ungerade Zahl (+23, +25, +27, ...).',
    caption: 'Die zehn wichtigsten Quadratzahlen des großen Einmaleins.',
    labels: [
      { num: 1, term: '11² = 121', hint: '11 × 11' },
      { num: 2, term: '12² = 144', hint: '12 × 12 (ein Gros)' },
      { num: 3, term: '13² = 169', hint: '13 × 13 (Zahlendreher zu 14²!)' },
      { num: 4, term: '14² = 196', hint: '14 × 14 (Zahlendreher zu 13²!)' },
      { num: 5, term: '16² = 256', hint: '16 × 16' },
      { num: 6, term: '19² = 361', hint: '19 × 19' },
    ],
    wordBank: ['196', '121', '361', '144', '256', '169'],
    renderSvg: (showLabels, grayscale = false) =>
      renderSquaresChartSvg(11, 20, showLabels, grayscale, 'Die Quadratzahlen von 11² bis 20²'),
  },
];
