function escapeXml(s: string): string {
  return s
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

export function svgToDataUrl(svg: string): string {
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
}

/* ---------- 1. SILBEN-LESETEXT ---------- */
export function splitGermanSyllables(word: string): string {
  // Clean heuristic for German classroom reading support
  return word.replace(
    /([bcdfghjklmnpqrstvwxyzß]+)([aeiouäöü])/gi,
    (match, cons: string, vowel: string, offset: number, str: string) => {
      if (offset === 0) return match;
      const prev = str[offset - 1];
      if (!/[aeiouäöü]/i.test(prev)) return match;
      const lower = cons.toLowerCase();
      if (lower.length === 1) return `·${cons}${vowel}`;
      if (lower === 'ch' || lower === 'sch' || lower === 'ph' || lower === 'st' || lower === 'sp' || lower === 'ck') {
        if (lower === 'ck') return `k·k${vowel}`;
        return `·${cons}${vowel}`;
      }
      const splitIdx = cons.length - 1;
      return `${cons.slice(0, splitIdx)}·${cons.slice(splitIdx)}${vowel}`;
    }
  );
}

export function convertTextToSyllables(text: string): string {
  return text.replace(/[A-Za-zÄÖÜäöüß]{4,}/g, (w) => splitGermanSyllables(w));
}

/* ---------- 2. RECHTSCHREIB-LÜCKEN ---------- */
export function buildOrthoCloze(
  text: string,
  focus: 'ie_i' | 's_ss' | 'dt' | 'all'
): { cloze: string; answers: string[] } {
  const answers: string[] = [];
  let out = text;

  const patterns: { regex: RegExp; pick: (m: string) => string }[] = [];
  if (focus === 'ie_i' || focus === 'all') {
    patterns.push({ regex: /ie/gi, pick: () => '___' });
  }
  if (focus === 's_ss' || focus === 'all') {
    patterns.push({ regex: /ss|ß/gi, pick: () => '___' });
  }
  if (focus === 'dt' || focus === 'all') {
    patterns.push({ regex: /\b(\w*?)([dt])\b/gi, pick: (m) => `${m.slice(0, -1)}___` });
  }

  let count = 0;
  for (const p of patterns) {
    out = out.replace(p.regex, (match) => {
      if (count >= 14) return match;
      if (match.length < 1) return match;
      count += 1;
      if (focus === 'dt' && match.length > 2) {
        answers.push(`${count}. ${match} (${match.slice(-1)})`);
        return `${match.slice(0, -1)}[${count}:__]`;
      }
      answers.push(`${count}. ${match}`);
      return `[${count}:${p.pick(match)}]`;
    });
  }

  return { cloze: out, answers };
}

/* ---------- 3. KOPFRECHEN-REIHE ---------- */
export function generateMentalMathTasks(
  op: 'add' | 'sub' | 'mul' | 'div' | 'mix',
  maxVal: number,
  count: number
): { tasks: string[]; solutions: string[] } {
  const tasks: string[] = [];
  const solutions: string[] = [];
  const ops: ('add' | 'sub' | 'mul' | 'div')[] = op === 'mix' ? ['add', 'sub', 'mul', 'div'] : [op];

  for (let i = 0; i < count; i++) {
    const cur = ops[i % ops.length];
    if (cur === 'add') {
      const a = Math.floor(Math.random() * Math.max(5, Math.floor(maxVal * 0.6))) + 2;
      const b = Math.floor(Math.random() * Math.max(5, maxVal - a)) + 2;
      tasks.push(`${a} + ${b} = ______`);
      solutions.push(`${a} + ${b} = ${a + b}`);
    } else if (cur === 'sub') {
      const a = Math.floor(Math.random() * Math.max(8, maxVal - 5)) + 6;
      const b = Math.floor(Math.random() * (a - 2)) + 1;
      tasks.push(`${a} − ${b} = ______`);
      solutions.push(`${a} − ${b} = ${a - b}`);
    } else if (cur === 'mul') {
      const cap = maxVal <= 20 ? 5 : maxVal <= 100 ? 10 : 12;
      const a = Math.floor(Math.random() * (cap - 1)) + 2;
      const b = Math.floor(Math.random() * (cap - 1)) + 2;
      tasks.push(`${a} · ${b} = ______`);
      solutions.push(`${a} · ${b} = ${a * b}`);
    } else {
      const cap = maxVal <= 20 ? 5 : maxVal <= 100 ? 10 : 12;
      const b = Math.floor(Math.random() * (cap - 1)) + 2;
      const q = Math.floor(Math.random() * (cap - 1)) + 2;
      const a = b * q;
      tasks.push(`${a} : ${b} = ______`);
      solutions.push(`${a} : ${b} = ${q}`);
    }
  }
  return { tasks, solutions };
}

/* ---------- 4. SVG RECHENPYRAMIDE ---------- */
export function buildMathPyramidSvg(
  rows: 3 | 4,
  baseValues: number[],
  showSolutions = false
): { svg: string; solutionText: string } {
  const pyramid: number[][] = [baseValues.slice(0, rows)];
  for (let r = 1; r < rows; r++) {
    const prev = pyramid[r - 1];
    const next: number[] = [];
    for (let i = 0; i < prev.length - 1; i++) {
      next.push(prev[i] + prev[i + 1]);
    }
    pyramid.push(next);
  }

  const brickW = 86;
  const brickH = 42;
  const w = rows * brickW + 40;
  const h = rows * brickH + 40;
  const rects: string[] = [];

  for (let r = 0; r < rows; r++) {
    const rowVals = pyramid[r];
    const y = h - 20 - (r + 1) * brickH;
    const startX = (w - rowVals.length * brickW) / 2;
    rowVals.forEach((val, idx) => {
      const x = startX + idx * brickW;
      const isBase = r === 0;
      const showVal = isBase || showSolutions;
      rects.push(
        `<rect x="${x}" y="${y}" width="${brickW}" height="${brickH}" rx="4" fill="${isBase ? '#f1f5f9' : '#ffffff'}" stroke="#0f172a" stroke-width="1.6"/>`
      );
      if (showVal) {
        rects.push(
          `<text x="${x + brickW / 2}" y="${y + brickH / 2 + 5}" text-anchor="middle" font-family="Plus Jakarta Sans, Arial, sans-serif" font-size="16" font-weight="700" fill="${isBase ? '#0f172a' : '#059669'}">${val}</text>`
        );
      }
    });
  }

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}"><rect width="${w}" height="${h}" fill="#ffffff"/>${rects.join('')}</svg>`;
  const solLines = [...pyramid]
    .reverse()
    .map((r, i) => `Reihe ${i + 1}: ${r.join(' | ')}`);
  return { svg, solutionText: solLines.join('\n') };
}

/* ---------- 5. EINHEITEN-UMRECHNER ---------- */
export function generateUnitConversions(
  kind: 'length' | 'mass' | 'time' | 'money'
): { rows: string[][]; solution: string } {
  const pool: Record<typeof kind, [string, string][]> = {
    length: [
      ['3 m = ______ cm', '300 cm'],
      ['450 cm = ______ m', '4,5 m'],
      ['2,5 km = ______ m', '2 500 m'],
      ['80 mm = ______ cm', '8 cm'],
      ['1,2 m = ______ mm', '1 200 mm'],
      ['600 m = ______ km', '0,6 km'],
    ],
    mass: [
      ['2 kg = ______ g', '2 000 g'],
      ['3 500 g = ______ kg', '3,5 kg'],
      ['4 t = ______ kg', '4 000 kg'],
      ['750 g = ______ kg', '0,75 kg'],
      ['1,5 t = ______ kg', '1 500 kg'],
      ['0,4 kg = ______ g', '400 g'],
    ],
    time: [
      ['2 h = ______ min', '120 min'],
      ['90 min = ______ h', '1,5 h'],
      ['3 min = ______ s', '180 s'],
      ['180 s = ______ min', '3 min'],
      ['1 Tag = ______ h', '24 h'],
      ['2 Wochen = ______ Tage', '14 Tage'],
    ],
    money: [
      ['3,50 € = ______ ct', '350 ct'],
      ['420 ct = ______ €', '4,20 €'],
      ['0,85 € = ______ ct', '85 ct'],
      ['12 € 5 ct = ______ €', '12,05 €'],
      ['999 ct = ______ €', '9,99 €'],
      ['7,05 € = ______ ct', '705 ct'],
    ],
  };
  const chosen = pool[kind];
  const rows: string[][] = [
    ['Aufgabe', 'Umrechnung'],
    ...chosen.map(([q], i) => [`${i + 1}. ${q.split('=')[0].trim()}`, '= _______________']),
  ];
  const solution = chosen.map(([q, s], i) => `${i + 1}. ${q.split('=')[0].trim()} = ${s}`).join('\n');
  return { rows, solution };
}

/* ---------- 6. ZAHLENREIHEN ---------- */
export function generateNumberSequences(): { rows: string[][]; solution: string } {
  const step1 = Math.floor(Math.random() * 5) + 3;
  const start1 = Math.floor(Math.random() * 10) + 2;
  const s1 = Array.from({ length: 6 }, (_, i) => start1 + i * step1);

  const step2 = Math.floor(Math.random() * 4) + 2;
  const start2 = 60 + Math.floor(Math.random() * 20);
  const s2 = Array.from({ length: 6 }, (_, i) => start2 - i * step2);

  const s3 = [2, 4, 8, 16, 32, 64];
  const s4 = [1, 4, 9, 16, 25, 36];
  const s5 = [1, 1, 2, 3, 5, 8];

  const rows: string[][] = [
    ['Start der Zahlenreihe', 'Nächste 2 Zahlen'],
    [`${s1.slice(0, 4).join(' · ')} · …`, '____ · ____'],
    [`${s2.slice(0, 4).join(' · ')} · …`, '____ · ____'],
    [`${s3.slice(0, 4).join(' · ')} · …`, '____ · ____'],
    [`${s4.slice(0, 4).join(' · ')} · …`, '____ · ____'],
    [`${s5.slice(0, 4).join(' · ')} · …`, '____ · ____'],
  ];
  const solution = [
    `1. +${step1} → ${s1[4]}, ${s1[5]}`,
    `2. −${step2} → ${s2[4]}, ${s2[5]}`,
    `3. ·2 → 32, 64`,
    `4. Quadratzahlen → 25, 36`,
    `5. Vorgänger addieren → 5, 8`,
  ].join('\n');
  return { rows, solution };
}

/* ---------- 7. SVG MINI-KREUZWORTRÄTSEL ---------- */
export function buildMiniCrosswordSvg(
  entries: { word: string; clue: string }[],
  showSolutions = false
): { svg: string; solutionText: string } {
  const clean = entries
    .map((e) => ({ word: e.word.trim().toUpperCase().replace(/[^A-ZÄÖÜ]/g, ''), clue: e.clue.trim() }))
    .filter((e) => e.word.length >= 2)
    .slice(0, 8);

  if (clean.length === 0) {
    return {
      svg: `<svg xmlns="http://www.w3.org/2000/svg" width="400" height="80"><text x="20" y="40" font-size="14">Bitte Begriffe eingeben</text></svg>`,
      solutionText: '',
    };
  }

  // Place first word vertically down the center; intersect remaining horizontally where possible
  const maxLen = Math.max(...clean.map((e) => e.word.length));
  const cell = 30;
  const cols = Math.max(14, maxLen + 4);
  const rows = Math.max(clean.length * 2 + 1, 10);
  const w = cols * cell + 24;
  const clueH = clean.length * 20 + 40;
  const h = rows * cell + clueH + 24;

  const grid: string[][] = Array.from({ length: rows }, () => Array(cols).fill(''));
  const nums: { r: number; c: number; n: number }[] = [];
  const placed: { word: string; clue: string; dir: string; n: number }[] = [];

  const mainWord = clean[0];
  const centerCol = Math.floor(cols / 2);
  const startRow = 1;
  mainWord.word.split('').forEach((ch, idx) => {
    if (startRow + idx < rows) grid[startRow + idx][centerCol] = ch;
  });
  nums.push({ r: startRow, c: centerCol, n: 1 });
  placed.push({ ...mainWord, dir: 'senkrecht', n: 1 });

  let nextNum = 2;
  let nextRow = 0;
  clean.slice(1).forEach((entry) => {
    let bestRow = -1;
    let bestCol = -1;
    for (let i = 0; i < entry.word.length; i++) {
      const ch = entry.word[i];
      for (let r = startRow; r < Math.min(rows, startRow + mainWord.word.length); r++) {
        if (grid[r][centerCol] === ch && Math.abs(r - nextRow) >= 2 && bestRow === -1) {
          const cStart = centerCol - i;
          if (cStart >= 0 && cStart + entry.word.length <= cols) {
            bestRow = r;
            bestCol = cStart;
          }
        }
      }
    }
    if (bestRow === -1) {
      bestRow = Math.min(rows - 1, nextRow + 2);
      bestCol = 0;
    }
    nextRow = bestRow;
    entry.word.split('').forEach((ch, idx) => {
      if (bestRow < rows && bestCol + idx < cols) {
        grid[bestRow][bestCol + idx] = ch;
      }
    });
    nums.push({ r: bestRow, c: bestCol, n: nextNum });
    placed.push({ ...entry, dir: 'waagerecht', n: nextNum });
    nextNum += 1;
  });

  const parts: string[] = [`<rect width="${w}" height="${h}" fill="#ffffff"/>`];
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const ch = grid[r][c];
      if (!ch) continue;
      const x = 12 + c * cell;
      const y = 12 + r * cell;
      parts.push(`<rect x="${x}" y="${y}" width="${cell}" height="${cell}" fill="#f8fafc" stroke="#0f172a" stroke-width="1.3"/>`);
      if (showSolutions) {
        parts.push(`<text x="${x + cell / 2}" y="${y + 20}" text-anchor="middle" font-family="Plus Jakarta Sans, Arial, sans-serif" font-size="14" font-weight="700" fill="#0f172a">${ch}</text>`);
      }
    }
  }
  nums.forEach((nu) => {
    const x = 14 + nu.c * cell;
    const y = 22 + nu.r * cell;
    parts.push(`<text x="${x}" y="${y}" font-family="Plus Jakarta Sans, Arial, sans-serif" font-size="8.5" font-weight="700" fill="#0284c7">${nu.n}</text>`);
  });

  const clueStartY = rows * cell + 28;
  parts.push(`<text x="14" y="${clueStartY}" font-family="Plus Jakarta Sans, Arial, sans-serif" font-size="12" font-weight="700" fill="#0f172a">Hinweise:</text>`);
  placed.forEach((p, idx) => {
    parts.push(
      `<text x="14" y="${clueStartY + 20 + idx * 19}" font-family="Plus Jakarta Sans, Arial, sans-serif" font-size="11" fill="#334155">${p.n}. (${p.dir}) ${escapeXml(p.clue || p.word)}</text>`
    );
  });

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">${parts.join('')}</svg>`;
  const solutionText = placed.map((p) => `${p.n}. (${p.dir}) ${p.word}`).join('\n');
  return { svg, solutionText };
}

/* ---------- 8. SVG DOMINO-STREIFEN ---------- */
export function buildDominoSvg(pairs: { left: string; right: string }[]): string {
  const list = pairs.slice(0, 6);
  const cardW = 320;
  const cardH = 52;
  const gap = 10;
  const cols = 2;
  const rows = Math.ceil(list.length / cols);
  const w = cols * cardW + (cols + 1) * gap;
  const h = rows * cardH + (rows + 1) * gap;
  const parts: string[] = [`<rect width="${w}" height="${h}" fill="#ffffff"/>`];

  list.forEach((p, idx) => {
    const col = idx % cols;
    const row = Math.floor(idx / cols);
    const x = gap + col * (cardW + gap);
    const y = gap + row * (cardH + gap);
    const nextRight = list[(idx + 1) % list.length].left;
    parts.push(`<rect x="${x}" y="${y}" width="${cardW}" height="${cardH}" rx="6" fill="#f8fafc" stroke="#475569" stroke-width="1.4" stroke-dasharray="5 3"/>`);
    parts.push(`<line x1="${x + cardW / 2}" y1="${y}" x2="${x + cardW / 2}" y2="${y + cardH}" stroke="#0f172a" stroke-width="1.4"/>`);
    parts.push(`<text x="${x + cardW * 0.25}" y="${y + 30}" text-anchor="middle" font-family="Plus Jakarta Sans, Arial, sans-serif" font-size="11.5" font-weight="600" fill="#0f172a">${escapeXml(p.right.slice(0, 22))}</text>`);
    parts.push(`<text x="${x + cardW * 0.75}" y="${y + 30}" text-anchor="middle" font-family="Plus Jakarta Sans, Arial, sans-serif" font-size="11.5" font-weight="700" fill="#0284c7">${escapeXml(nextRight.slice(0, 22))}</text>`);
  });

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">${parts.join('')}</svg>`;
}

/* ---------- 9. SVG MEMORY-KARTEN ---------- */
export function buildMemorySvg(pairs: { a: string; b: string }[]): string {
  const flat: { text: string; isTerm: boolean }[] = [];
  pairs.slice(0, 6).forEach((p) => {
    flat.push({ text: p.a, isTerm: true });
    flat.push({ text: p.b, isTerm: false });
  });
  // Shuffle deterministically-ish
  const shuffled = [...flat].sort(() => Math.random() - 0.5);
  const cols = 4;
  const rows = Math.ceil(shuffled.length / cols);
  const cw = 155;
  const ch = 72;
  const gap = 10;
  const w = cols * cw + (cols + 1) * gap;
  const h = rows * ch + (rows + 1) * gap;
  const parts: string[] = [`<rect width="${w}" height="${h}" fill="#ffffff"/>`];

  shuffled.forEach((card, idx) => {
    const col = idx % cols;
    const row = Math.floor(idx / cols);
    const x = gap + col * (cw + gap);
    const y = gap + row * (ch + gap);
    parts.push(`<rect x="${x}" y="${y}" width="${cw}" height="${ch}" rx="6" fill="${card.isTerm ? '#eff6ff' : '#f8fafc'}" stroke="#475569" stroke-width="1.4" stroke-dasharray="5 3"/>`);
    parts.push(`<text x="${x + cw / 2}" y="${y + ch / 2 + 4}" text-anchor="middle" font-family="Plus Jakarta Sans, Arial, sans-serif" font-size="11.5" font-weight="${card.isTerm ? '700' : '500'}" fill="#0f172a">${escapeXml(card.text.slice(0, 22))}</text>`);
  });

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">${parts.join('')}</svg>`;
}
