import React, { useMemo, useState } from 'react';
import {
  X,
  Printer,
  Download,
  Plus,
  Grid,
  AlignJustify,
  MoveHorizontal,
  Percent,
  Clock,
  Music,
  Crosshair,
  Ruler,
  RefreshCw,
} from 'lucide-react';

export type PaperTemplateKind =
  | 'grid'
  | 'lined'
  | 'millimeter'
  | 'numberLine'
  | 'fractions'
  | 'clocks'
  | 'music'
  | 'coordinates';

interface PaperTemplateGeneratorModalProps {
  open: boolean;
  onClose: () => void;
  onInsertSvg?: (payload: { dataUrl: string; title: string; width: number; height: number }) => void;
}

const PAPER_TABS: {
  id: PaperTemplateKind;
  label: string;
  shortLabel: string;
  icon: React.ComponentType<{ className?: string }>;
}[] = [
  { id: 'grid', label: 'Rechenkästchen', shortLabel: 'Kariert', icon: Grid },
  { id: 'lined', label: 'Schreiblineatur', shortLabel: 'Liniert', icon: AlignJustify },
  { id: 'millimeter', label: 'Millimeterpapier', shortLabel: 'Millimeter', icon: Ruler },
  { id: 'numberLine', label: 'Zahlenstrahl', shortLabel: 'Zahlenstrahl', icon: MoveHorizontal },
  { id: 'fractions', label: 'Bruchkreise & Streifen', shortLabel: 'Brüche', icon: Percent },
  { id: 'clocks', label: 'Analoge Uhren', shortLabel: 'Uhren', icon: Clock },
  { id: 'music', label: 'Musik-Notenpapier', shortLabel: 'Noten', icon: Music },
  { id: 'coordinates', label: 'Koordinatensystem', shortLabel: 'Koordinaten', icon: Crosshair },
];

const A4_W = 794;
const A4_H = 1123;
const PX_PER_MM = A4_W / 210;

function escapeXml(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function seededRandom(seed: number): () => number {
  let s = seed % 2147483647;
  if (s <= 0) s += 2147483646;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

function svgToDataUrl(svg: string): string {
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
}

function openPrintSvgWindow(svg: string, title: string) {
  const iframe = document.createElement('iframe');
  iframe.style.position = 'fixed';
  iframe.style.right = '0';
  iframe.style.bottom = '0';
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
<title>${escapeXml(title)}</title>
<style>
  @page { size: A4 portrait; margin: 0; }
  html, body { margin: 0; padding: 0; background: #fff; }
  svg { width: 210mm; height: 297mm; display: block; }
</style>
</head>
<body>${svg}</body>
</html>`);
  doc.close();

  window.setTimeout(() => {
    try {
      iframe.contentWindow?.focus();
      iframe.contentWindow?.print();
    } finally {
      window.setTimeout(() => {
        if (document.body.contains(iframe)) document.body.removeChild(iframe);
      }, 1000);
    }
  }, 150);
}

export const PaperTemplateGeneratorModal: React.FC<PaperTemplateGeneratorModalProps> = ({
  open,
  onClose,
  onInsertSvg,
}) => {
  const [kind, setKind] = useState<PaperTemplateKind>('grid');
  const [showHeader, setShowHeader] = useState(true);
  const [headerTitle, setHeaderTitle] = useState('Vorlage');

  // Grid settings
  const [gridMm, setGridMm] = useState(5);
  const [gridColor, setGridColor] = useState('#94a3b8');
  const [gridMargin, setGridMargin] = useState(true);

  // Lined settings
  const [lineStyle, setLineStyle] = useState<'kl1' | 'kl2' | 'kl3' | 'sek1'>('kl2');
  const [lineColor, setLineColor] = useState('#64748b');

  // Millimeter settings
  const [mmColor, setMmColor] = useState('#ea580c');

  // Number line settings
  const [nlMin, setNlMin] = useState(0);
  const [nlMax, setNlMax] = useState(20);
  const [nlStep, setNlStep] = useState(1);
  const [nlCount, setNlCount] = useState(4);
  const [nlLabels, setNlLabels] = useState<'all' | 'ends' | 'none'>('ends');

  // Fraction settings
  const [fracMode, setFracMode] = useState<'circle' | 'bar'>('circle');
  const [fracDenomsText, setFracDenomsText] = useState('2, 3, 4, 5, 6, 8');
  const [fracFilled, setFracFilled] = useState(false);

  // Clock settings
  const [clockCount, setClockCount] = useState<4 | 6 | 9 | 12>(6);
  const [clockMode, setClockMode] = useState<'read' | 'draw' | 'empty'>('read');
  const [clockStep, setClockStep] = useState<60 | 30 | 15 | 5>(15);
  const [clockSeed, setClockSeed] = useState(42);
  const [clockShowSolution, setClockShowSolution] = useState(false);

  // Music settings
  const [musicStaves, setMusicStaves] = useState(10);
  const [musicClef, setMusicClef] = useState<'none' | 'treble' | 'bass'>('treble');
  const [musicBars, setMusicBars] = useState(true);

  // Coordinate system settings
  const [coordCount, setCoordCount] = useState<1 | 2 | 4>(2);
  const [coordRange, setCoordRange] = useState(5);
  const [coordFirstOnly, setCoordFirstOnly] = useState(false);

  const generated = useMemo(() => {
    const parts: string[] = [];
    const padX = 48;
    const topStart = showHeader ? 104 : 44;
    const bottomEnd = A4_H - 42;
    const innerW = A4_W - padX * 2;
    const innerH = bottomEnd - topStart;

    parts.push(`<rect width="${A4_W}" height="${A4_H}" fill="#ffffff"/>`);

    if (showHeader) {
      const displayTitle =
        headerTitle.trim() && headerTitle !== 'Vorlage'
          ? headerTitle
          : PAPER_TABS.find((t) => t.id === kind)?.label || 'Druckvorlage';
      parts.push(
        `<text x="${padX}" y="58" font-family="Plus Jakarta Sans, Arial, sans-serif" font-size="20" font-weight="700" fill="#0f172a">${escapeXml(displayTitle)}</text>`
      );
      parts.push(
        `<text x="${A4_W - padX}" y="58" text-anchor="end" font-family="Plus Jakarta Sans, Arial, sans-serif" font-size="11" fill="#475569">Name: ______________________   Datum: ___________</text>`
      );
      parts.push(
        `<line x1="${padX}" y1="74" x2="${A4_W - padX}" y2="74" stroke="#cbd5e1" stroke-width="1.2"/>`
      );
    }

    if (kind === 'grid') {
      const step = gridMm * PX_PER_MM;
      const x0 = gridMargin ? padX : 0;
      const y0 = gridMargin ? topStart : showHeader ? 86 : 0;
      const w = gridMargin ? innerW : A4_W;
      const h = gridMargin ? innerH : A4_H - y0;
      const cols = Math.floor(w / step);
      const rows = Math.floor(h / step);
      const maxX = x0 + cols * step;
      const maxY = y0 + rows * step;

      for (let i = 0; i <= cols; i++) {
        const x = (x0 + i * step).toFixed(2);
        parts.push(`<line x1="${x}" y1="${y0}" x2="${x}" y2="${maxY}" stroke="${gridColor}" stroke-width="0.7"/>`);
      }
      for (let j = 0; j <= rows; j++) {
        const y = (y0 + j * step).toFixed(2);
        parts.push(`<line x1="${x0}" y1="${y}" x2="${maxX}" y2="${y}" stroke="${gridColor}" stroke-width="0.7"/>`);
      }
      if (gridMargin) {
        parts.push(
          `<rect x="${x0}" y="${y0}" width="${cols * step}" height="${rows * step}" fill="none" stroke="${gridColor}" stroke-width="1.2"/>`
        );
      }
    } else if (kind === 'lined') {
      const configs = {
        kl1: { band: 16, gap: 18, sub: 3, tint: '#e0f2fe', base: 2 },
        kl2: { band: 13, gap: 14, sub: 3, tint: '#f1f5f9', base: 2 },
        kl3: { band: 10, gap: 11, sub: 3, tint: '#f8fafc', base: 2 },
        sek1: { band: 9 * PX_PER_MM, gap: 0, sub: 1, tint: 'none', base: 0 },
      };
      const cfg = configs[lineStyle];
      let y = topStart + 12;
      if (lineStyle === 'sek1') {
        const step = 9 * PX_PER_MM;
        while (y < bottomEnd) {
          parts.push(
            `<line x1="${padX}" y1="${y.toFixed(1)}" x2="${A4_W - padX}" y2="${y.toFixed(1)}" stroke="${lineColor}" stroke-width="0.85"/>`
          );
          y += step;
        }
        parts.push(
          `<line x1="${padX + 68}" y1="${topStart}" x2="${padX + 68}" y2="${bottomEnd}" stroke="#dc2626" stroke-width="0.9" stroke-opacity="0.7"/>`
        );
      } else {
        const totalBand = cfg.band * cfg.sub;
        while (y + totalBand < bottomEnd) {
          // Highlighted writing band (middle line)
          parts.push(
            `<rect x="${padX}" y="${(y + cfg.band).toFixed(1)}" width="${innerW}" height="${cfg.band}" fill="${cfg.tint}"/>`
          );
          for (let r = 0; r <= cfg.sub; r++) {
            const ly = y + r * cfg.band;
            const isBase = r === cfg.base;
            parts.push(
              `<line x1="${padX}" y1="${ly.toFixed(1)}" x2="${A4_W - padX}" y2="${ly.toFixed(1)}" stroke="${lineColor}" stroke-width="${isBase ? 1.35 : 0.65}" stroke-opacity="${isBase ? 0.95 : 0.6}"/>`
            );
          }
          y += totalBand + cfg.gap;
        }
      }
    } else if (kind === 'millimeter') {
      const mmX = padX;
      const mmY = topStart;
      const cols = Math.floor(innerW / PX_PER_MM);
      const rows = Math.floor(innerH / PX_PER_MM);
      const endX = mmX + cols * PX_PER_MM;
      const endY = mmY + rows * PX_PER_MM;

      for (let i = 0; i <= cols; i++) {
        const x = (mmX + i * PX_PER_MM).toFixed(2);
        const sw = i % 10 === 0 ? 1.15 : i % 5 === 0 ? 0.65 : 0.25;
        const op = i % 10 === 0 ? 0.9 : i % 5 === 0 ? 0.65 : 0.4;
        parts.push(
          `<line x1="${x}" y1="${mmY}" x2="${x}" y2="${endY}" stroke="${mmColor}" stroke-width="${sw}" stroke-opacity="${op}"/>`
        );
      }
      for (let j = 0; j <= rows; j++) {
        const y = (mmY + j * PX_PER_MM).toFixed(2);
        const sw = j % 10 === 0 ? 1.15 : j % 5 === 0 ? 0.65 : 0.25;
        const op = j % 10 === 0 ? 0.9 : j % 5 === 0 ? 0.65 : 0.4;
        parts.push(
          `<line x1="${mmX}" y1="${y}" x2="${endX}" y2="${y}" stroke="${mmColor}" stroke-width="${sw}" stroke-opacity="${op}"/>`
        );
      }
    } else if (kind === 'numberLine') {
      const min = Number.isFinite(nlMin) ? nlMin : 0;
      const max = Number.isFinite(nlMax) && nlMax > min ? nlMax : min + 10;
      const step = Math.max(0.5, Number(nlStep) || 1);
      const count = Math.max(1, Math.min(8, nlCount));
      const rowH = innerH / count;
      const xStart = padX + 18;
      const xEnd = A4_W - padX - 24;
      const span = max - min;
      const numTicks = Math.min(60, Math.round(span / step));

      for (let r = 0; r < count; r++) {
        const cy = topStart + rowH * r + rowH * 0.52;
        parts.push(
          `<text x="${padX}" y="${(cy - 34).toFixed(1)}" font-family="Plus Jakarta Sans, Arial, sans-serif" font-size="11" font-weight="600" fill="#475569">${r + 1}.</text>`
        );
        parts.push(
          `<line x1="${xStart}" y1="${cy.toFixed(1)}" x2="${xEnd + 14}" y2="${cy.toFixed(1)}" stroke="#0f172a" stroke-width="2"/>`
        );
        parts.push(
          `<polygon points="${xEnd + 20},${cy.toFixed(1)} ${xEnd + 10},${(cy - 5).toFixed(1)} ${xEnd + 10},${(cy + 5).toFixed(1)}" fill="#0f172a"/>`
        );

        for (let t = 0; t <= numTicks; t++) {
          const val = min + t * step;
          const x = xStart + (t / numTicks) * (xEnd - xStart);
          const isMajor = t === 0 || t === numTicks || t % Math.max(1, Math.round(numTicks / 10)) === 0;
          const tickH = isMajor ? 11 : 6;
          parts.push(
            `<line x1="${x.toFixed(1)}" y1="${(cy - tickH).toFixed(1)}" x2="${x.toFixed(1)}" y2="${(cy + tickH).toFixed(1)}" stroke="#0f172a" stroke-width="${isMajor ? 1.8 : 1.1}"/>`
          );
          const showLbl =
            nlLabels === 'all' || (nlLabels === 'ends' && (t === 0 || t === numTicks));
          if (showLbl) {
            const label = Number.isInteger(val) ? String(val) : val.toFixed(1).replace('.', ',');
            parts.push(
              `<text x="${x.toFixed(1)}" y="${(cy + 27).toFixed(1)}" text-anchor="middle" font-family="Plus Jakarta Sans, Arial, sans-serif" font-size="11" font-weight="600" fill="#0f172a">${label}</text>`
            );
          }
        }
      }
    } else if (kind === 'fractions') {
      const denoms = fracDenomsText
        .split(/[\s,;]+/)
        .map((n) => parseInt(n, 10))
        .filter((n) => Number.isFinite(n) && n >= 2 && n <= 16)
        .slice(0, 12);
      const list = denoms.length > 0 ? denoms : [2, 3, 4, 6, 8];

      if (fracMode === 'circle') {
        const cols = 3;
        const rows = Math.ceil(list.length / cols);
        const cellW = innerW / cols;
        const cellH = Math.min(230, innerH / Math.max(rows, 1));
        const radius = Math.min(cellW, cellH) * 0.34;

        list.forEach((den, idx) => {
          const col = idx % cols;
          const row = Math.floor(idx / cols);
          const cx = padX + col * cellW + cellW / 2;
          const cy = topStart + row * cellH + cellH * 0.44;

          for (let s = 0; s < den; s++) {
            const a0 = -Math.PI / 2 + (s / den) * Math.PI * 2;
            const a1 = -Math.PI / 2 + ((s + 1) / den) * Math.PI * 2;
            const x0 = cx + radius * Math.cos(a0);
            const y0 = cy + radius * Math.sin(a0);
            const x1 = cx + radius * Math.cos(a1);
            const y1 = cy + radius * Math.sin(a1);
            const large = a1 - a0 > Math.PI ? 1 : 0;
            const fill = fracFilled && s === 0 ? '#bae6fd' : '#ffffff';
            parts.push(
              `<path d="M ${cx.toFixed(1)} ${cy.toFixed(1)} L ${x0.toFixed(1)} ${y0.toFixed(1)} A ${radius.toFixed(1)} ${radius.toFixed(1)} 0 ${large} 1 ${x1.toFixed(1)} ${y1.toFixed(1)} Z" fill="${fill}" stroke="#0f172a" stroke-width="1.5"/>`
            );
          }
          parts.push(
            `<text x="${cx.toFixed(1)}" y="${(cy + radius + 24).toFixed(1)}" text-anchor="middle" font-family="Plus Jakarta Sans, Arial, sans-serif" font-size="13" font-weight="600" fill="#0f172a">${fracFilled ? `1/${den}` : `____ / ${den}`}</text>`
          );
        });
      } else {
        const barH = Math.min(54, (innerH - list.length * 24) / Math.max(list.length, 1));
        list.forEach((den, idx) => {
          const y = topStart + idx * (barH + 34) + 12;
          parts.push(
            `<text x="${padX}" y="${(y - 6).toFixed(1)}" font-family="Plus Jakarta Sans, Arial, sans-serif" font-size="11" font-weight="600" fill="#475569">${fracFilled ? `1/${den}` : `___ / ${den}`}</text>`
          );
          const barW = innerW;
          const segW = barW / den;
          for (let s = 0; s < den; s++) {
            const x = padX + s * segW;
            const fill = fracFilled && s === 0 ? '#bae6fd' : '#ffffff';
            parts.push(
              `<rect x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${segW.toFixed(1)}" height="${barH.toFixed(1)}" fill="${fill}" stroke="#0f172a" stroke-width="1.5"/>`
            );
          }
        });
      }
    } else if (kind === 'clocks') {
      const cols = clockCount === 4 ? 2 : clockCount === 6 ? 2 : 3;
      const rows = Math.ceil(clockCount / cols);
      const cellW = innerW / cols;
      const cellH = innerH / rows;
      const r = Math.min(cellW, cellH) * 0.34;
      const rand = seededRandom(clockSeed);

      for (let i = 0; i < clockCount; i++) {
        const col = i % cols;
        const row = Math.floor(i / cols);
        const cx = padX + col * cellW + cellW / 2;
        const cy = topStart + row * cellH + cellH * 0.43;

        const hour = Math.floor(rand() * 12) + 1;
        const minuteSteps = Math.max(1, Math.floor(60 / clockStep));
        const minute = Math.floor(rand() * minuteSteps) * clockStep;

        parts.push(`<circle cx="${cx.toFixed(1)}" cy="${cy.toFixed(1)}" r="${r.toFixed(1)}" fill="#ffffff" stroke="#0f172a" stroke-width="2.4"/>`);
        for (let m = 0; m < 60; m++) {
          const ang = -Math.PI / 2 + (m / 60) * Math.PI * 2;
          const isHour = m % 5 === 0;
          const innerR = isHour ? r * 0.86 : r * 0.93;
          parts.push(
            `<line x1="${(cx + innerR * Math.cos(ang)).toFixed(1)}" y1="${(cy + innerR * Math.sin(ang)).toFixed(1)}" x2="${(cx + r * Math.cos(ang)).toFixed(1)}" y2="${(cy + r * Math.sin(ang)).toFixed(1)}" stroke="#0f172a" stroke-width="${isHour ? 2 : 0.8}"/>`
          );
        }
        for (let h = 1; h <= 12; h++) {
          const ang = -Math.PI / 2 + (h / 12) * Math.PI * 2;
          const nr = r * 0.72;
          parts.push(
            `<text x="${(cx + nr * Math.cos(ang)).toFixed(1)}" y="${(cy + nr * Math.sin(ang) + 4).toFixed(1)}" text-anchor="middle" font-family="Plus Jakarta Sans, Arial, sans-serif" font-size="${Math.max(10, Math.round(r * 0.16))}" font-weight="600" fill="#0f172a">${h}</text>`
          );
        }

        const drawHands = clockMode === 'read' || clockShowSolution;
        if (drawHands) {
          const minAng = -Math.PI / 2 + (minute / 60) * Math.PI * 2;
          const hrAng = -Math.PI / 2 + (((hour % 12) + minute / 60) / 12) * Math.PI * 2;
          parts.push(
            `<line x1="${cx.toFixed(1)}" y1="${cy.toFixed(1)}" x2="${(cx + r * 0.5 * Math.cos(hrAng)).toFixed(1)}" y2="${(cy + r * 0.5 * Math.sin(hrAng)).toFixed(1)}" stroke="#0f172a" stroke-width="4" stroke-linecap="round"/>`
          );
          parts.push(
            `<line x1="${cx.toFixed(1)}" y1="${cy.toFixed(1)}" x2="${(cx + r * 0.76 * Math.cos(minAng)).toFixed(1)}" y2="${(cy + r * 0.76 * Math.sin(minAng)).toFixed(1)}" stroke="#0284c7" stroke-width="2.6" stroke-linecap="round"/>`
          );
        }
        parts.push(`<circle cx="${cx.toFixed(1)}" cy="${cy.toFixed(1)}" r="3.5" fill="#0f172a"/>`);

        const formatted = `${String(hour).padStart(2, '0')}:${String(minute).padStart(2, '0')} Uhr`;
        const showTime = clockMode === 'draw' || clockShowSolution;
        const caption = showTime ? formatted : '_____ : _____ Uhr';
        parts.push(
          `<text x="${cx.toFixed(1)}" y="${(cy + r + 24).toFixed(1)}" text-anchor="middle" font-family="Plus Jakarta Sans, Arial, sans-serif" font-size="13" font-weight="${showTime ? '700' : '500'}" fill="${clockShowSolution && clockMode === 'read' ? '#047857' : '#0f172a'}">${caption}</text>`
        );
      }
    } else if (kind === 'music') {
      const count = Math.max(4, Math.min(14, musicStaves));
      const slotH = innerH / count;
      const lineGap = Math.min(9.5, (slotH * 0.54) / 4);
      const staffH = lineGap * 4;

      for (let s = 0; s < count; s++) {
        const y0 = topStart + s * slotH + (slotH - staffH) / 2;
        for (let l = 0; l < 5; l++) {
          const y = y0 + l * lineGap;
          parts.push(
            `<line x1="${padX}" y1="${y.toFixed(1)}" x2="${A4_W - padX}" y2="${y.toFixed(1)}" stroke="#0f172a" stroke-width="0.9"/>`
          );
        }
        // Left & right end lines
        parts.push(`<line x1="${padX}" y1="${y0.toFixed(1)}" x2="${padX}" y2="${(y0 + staffH).toFixed(1)}" stroke="#0f172a" stroke-width="1.6"/>`);
        parts.push(`<line x1="${A4_W - padX}" y1="${y0.toFixed(1)}" x2="${A4_W - padX}" y2="${(y0 + staffH).toFixed(1)}" stroke="#0f172a" stroke-width="1.8"/>`);

        if (musicBars) {
          for (let b = 1; b <= 3; b++) {
            const bx = padX + (innerW * b) / 4;
            parts.push(`<line x1="${bx.toFixed(1)}" y1="${y0.toFixed(1)}" x2="${bx.toFixed(1)}" y2="${(y0 + staffH).toFixed(1)}" stroke="#334155" stroke-width="0.85"/>`);
          }
        }
        if (musicClef === 'treble') {
          parts.push(
            `<text x="${padX + 6}" y="${(y0 + staffH - lineGap * 0.35).toFixed(1)}" font-family="serif" font-size="${(staffH * 1.48).toFixed(1)}" fill="#0f172a">𝄞</text>`
          );
        } else if (musicClef === 'bass') {
          parts.push(
            `<text x="${padX + 7}" y="${(y0 + staffH - lineGap * 0.5).toFixed(1)}" font-family="serif" font-size="${(staffH * 1.12).toFixed(1)}" fill="#0f172a">𝄢</text>`
          );
        }
      }
    } else if (kind === 'coordinates') {
      const cols = coordCount === 4 ? 2 : 1;
      const rows = coordCount === 1 ? 1 : 2;
      const cellW = innerW / cols;
      const cellH = innerH / rows;
      const range = Math.max(3, Math.min(10, coordRange));

      for (let i = 0; i < coordCount; i++) {
        const col = i % cols;
        const row = Math.floor(i / cols);
        const boxPad = coordCount === 4 ? 26 : 36;
        const size = Math.min(cellW - boxPad * 2, cellH - boxPad * 2, 460);
        const ox = padX + col * cellW + (cellW - size) / 2;
        const oy = topStart + row * cellH + (cellH - size) / 2;

        const minVal = coordFirstOnly ? 0 : -range;
        const maxVal = coordFirstOnly ? range * 2 : range;
        const span = maxVal - minVal;
        const toX = (x: number) => ox + ((x - minVal) / span) * size;
        const toY = (y: number) => oy + ((maxVal - y) / span) * size;

        for (let v = minVal; v <= maxVal; v++) {
          const px = toX(v);
          const py = toY(v);
          parts.push(`<line x1="${px.toFixed(1)}" y1="${oy.toFixed(1)}" x2="${px.toFixed(1)}" y2="${(oy + size).toFixed(1)}" stroke="#cbd5e1" stroke-width="0.9"/>`);
          parts.push(`<line x1="${ox.toFixed(1)}" y1="${py.toFixed(1)}" x2="${(ox + size).toFixed(1)}" y2="${py.toFixed(1)}" stroke="#cbd5e1" stroke-width="0.9"/>`);
        }

        const axY = toY(0);
        const axX = toX(0);
        parts.push(`<line x1="${ox.toFixed(1)}" y1="${axY.toFixed(1)}" x2="${(ox + size + 10).toFixed(1)}" y2="${axY.toFixed(1)}" stroke="#0f172a" stroke-width="1.8"/>`);
        parts.push(`<polygon points="${(ox + size + 16).toFixed(1)},${axY.toFixed(1)} ${(ox + size + 6).toFixed(1)},${(axY - 4.5).toFixed(1)} ${(ox + size + 6).toFixed(1)},${(axY + 4.5).toFixed(1)}" fill="#0f172a"/>`);
        parts.push(`<text x="${(ox + size + 12).toFixed(1)}" y="${(axY - 9).toFixed(1)}" font-family="Plus Jakarta Sans, Arial, sans-serif" font-size="12" font-weight="700" fill="#0f172a">x</text>`);

        parts.push(`<line x1="${axX.toFixed(1)}" y1="${(oy + size).toFixed(1)}" x2="${axX.toFixed(1)}" y2="${(oy - 10).toFixed(1)}" stroke="#0f172a" stroke-width="1.8"/>`);
        parts.push(`<polygon points="${axX.toFixed(1)},${(oy - 16).toFixed(1)} ${(axX - 4.5).toFixed(1)},${(oy - 6).toFixed(1)} ${(axX + 4.5).toFixed(1)},${(oy - 6).toFixed(1)}" fill="#0f172a"/>`);
        parts.push(`<text x="${(axX + 10).toFixed(1)}" y="${(oy - 8).toFixed(1)}" font-family="Plus Jakarta Sans, Arial, sans-serif" font-size="12" font-weight="700" fill="#0f172a">y</text>`);

        const stepLbl = span > 12 ? 2 : 1;
        for (let v = minVal; v <= maxVal; v++) {
          if (v === 0 || (v - minVal) % stepLbl !== 0) continue;
          const px = toX(v);
          const py = toY(v);
          parts.push(`<line x1="${px.toFixed(1)}" y1="${(axY - 3.5).toFixed(1)}" x2="${px.toFixed(1)}" y2="${(axY + 3.5).toFixed(1)}" stroke="#0f172a" stroke-width="1.2"/>`);
          parts.push(`<text x="${px.toFixed(1)}" y="${(axY + 14).toFixed(1)}" text-anchor="middle" font-family="Plus Jakarta Sans, Arial, sans-serif" font-size="9" fill="#334155">${v}</text>`);
          parts.push(`<line x1="${(axX - 3.5).toFixed(1)}" y1="${py.toFixed(1)}" x2="${(axX + 3.5).toFixed(1)}" y2="${py.toFixed(1)}" stroke="#0f172a" stroke-width="1.2"/>`);
          parts.push(`<text x="${(axX - 7).toFixed(1)}" y="${(py + 3).toFixed(1)}" text-anchor="end" font-family="Plus Jakarta Sans, Arial, sans-serif" font-size="9" fill="#334155">${v}</text>`);
        }
      }
    }

    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${A4_W}" height="${A4_H}" viewBox="0 0 ${A4_W} ${A4_H}">${parts.join('')}</svg>`;
    return svg;
  }, [
    kind,
    showHeader,
    headerTitle,
    gridMm,
    gridColor,
    gridMargin,
    lineStyle,
    lineColor,
    mmColor,
    nlMin,
    nlMax,
    nlStep,
    nlCount,
    nlLabels,
    fracMode,
    fracDenomsText,
    fracFilled,
    clockCount,
    clockMode,
    clockStep,
    clockSeed,
    clockShowSolution,
    musicStaves,
    musicClef,
    musicBars,
    coordCount,
    coordRange,
    coordFirstOnly,
  ]);

  if (!open) return null;

  const activeLabel = PAPER_TABS.find((t) => t.id === kind)?.label || 'Druckvorlage';

  const handleDownloadSvg = () => {
    const blob = new Blob([generated], { type: 'image/svg+xml;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${activeLabel.toLowerCase().replace(/\s+/g, '-')}-a4.svg`;
    a.click();
    window.setTimeout(() => URL.revokeObjectURL(url), 500);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4 backdrop-blur-xs">
      <div className="flex h-[90vh] w-full max-w-6xl flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl dark:border-slate-800 dark:bg-[#141720]">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-200 px-5 py-3.5 dark:border-slate-800">
          <div>
            <h2 className="font-display text-base font-semibold text-slate-900 dark:text-white">
              Druckpapier- &amp; Fachvorlagen-Generator
            </h2>
            <p className="text-xs text-slate-500">
              Druckfertige A4-Vorlagen für Mathe, Deutsch, Musik und Sachunterricht — sofort drucken oder ins Arbeitsblatt einfügen.
            </p>
          </div>
          <button
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800"
            aria-label="Schließen"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Template Selector Bar */}
        <div className="flex flex-wrap items-center gap-1.5 border-b border-slate-200 bg-slate-50/70 px-5 py-2.5 dark:border-slate-800 dark:bg-slate-900/40">
          {PAPER_TABS.map((t) => {
            const Icon = t.icon;
            const active = kind === t.id;
            return (
              <button
                key={t.id}
                onClick={() => {
                  setKind(t.id);
                  setHeaderTitle('Vorlage');
                }}
                className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium whitespace-nowrap transition-colors ${
                  active
                    ? 'bg-[var(--accent)] text-white'
                    : 'bg-white text-slate-700 hover:bg-slate-100 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700'
                }`}
              >
                <Icon className="h-3.5 w-3.5" />
                {t.shortLabel}
              </button>
            );
          })}
        </div>

        {/* Body: Controls Left + Live A4 Preview Right */}
        <div className="flex min-h-0 flex-1 flex-col md:flex-row">
          {/* Controls */}
          <div className="w-full shrink-0 space-y-4 overflow-y-auto border-b border-slate-200 p-5 md:w-80 md:border-r md:border-b-0 dark:border-slate-800">
            <div className="space-y-2.5">
              <label className="flex items-center justify-between text-xs font-medium text-slate-700 dark:text-slate-300">
                <span>Kopfzeile (Titel, Name, Datum)</span>
                <input
                  type="checkbox"
                  checked={showHeader}
                  onChange={(e) => setShowHeader(e.target.checked)}
                  className="h-4 w-4 accent-[var(--accent)]"
                />
              </label>
              {showHeader && (
                <input
                  value={headerTitle === 'Vorlage' ? '' : headerTitle}
                  onChange={(e) => setHeaderTitle(e.target.value || 'Vorlage')}
                  placeholder={`Titel (${activeLabel})`}
                  className="w-full rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs dark:border-slate-700 dark:bg-slate-900 dark:text-white"
                />
              )}
            </div>

            <div className="border-t border-slate-200 pt-4 dark:border-slate-800">
              {kind === 'grid' && (
                <div className="space-y-3 text-xs">
                  <div>
                    <label className="mb-1 flex justify-between font-medium">
                      <span>Kästchengröße</span>
                      <span className="font-mono-tabular text-slate-500">{gridMm} mm</span>
                    </label>
                    <div className="grid grid-cols-4 gap-1.5">
                      {[4, 5, 7, 10].map((mm) => (
                        <button
                          key={mm}
                          onClick={() => setGridMm(mm)}
                          className={`rounded-lg py-1.5 font-medium ${
                            gridMm === mm
                              ? 'bg-[var(--accent)] text-white'
                              : 'border border-slate-200 bg-white dark:border-slate-700 dark:bg-slate-900'
                          }`}
                        >
                          {mm} mm
                        </button>
                      ))}
                    </div>
                  </div>
                  <div>
                    <label className="mb-1 block font-medium">Linienfarbe</label>
                    <div className="flex gap-2">
                      {[
                        { label: 'Grau', val: '#94a3b8' },
                        { label: 'Hellblau', val: '#60a5fa' },
                        { label: 'Dunkel', val: '#334155' },
                      ].map((c) => (
                        <button
                          key={c.val}
                          onClick={() => setGridColor(c.val)}
                          className={`flex-1 rounded-lg border py-1.5 text-[11px] font-medium ${
                            gridColor === c.val
                              ? 'border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent)]'
                              : 'border-slate-200 dark:border-slate-700'
                          }`}
                        >
                          {c.label}
                        </button>
                      ))}
                    </div>
                  </div>
                  <label className="flex items-center justify-between">
                    <span>Sauberer Seitenrand</span>
                    <input
                      type="checkbox"
                      checked={gridMargin}
                      onChange={(e) => setGridMargin(e.target.checked)}
                      className="h-4 w-4 accent-[var(--accent)]"
                    />
                  </label>
                </div>
              )}

              {kind === 'lined' && (
                <div className="space-y-3 text-xs">
                  <div>
                    <label className="mb-1.5 block font-medium">Lineatur auswählen</label>
                    <div className="grid grid-cols-2 gap-1.5">
                      {[
                        { id: 'kl1', label: 'Klasse 1 (groß)' },
                        { id: 'kl2', label: 'Klasse 2 (mittel)' },
                        { id: 'kl3', label: 'Klasse 3/4' },
                        { id: 'sek1', label: 'Sek I (liniert)' },
                      ].map((item) => (
                        <button
                          key={item.id}
                          onClick={() => setLineStyle(item.id as typeof lineStyle)}
                          className={`rounded-lg py-2 text-[11px] font-medium ${
                            lineStyle === item.id
                              ? 'bg-[var(--accent)] text-white'
                              : 'border border-slate-200 bg-white dark:border-slate-700 dark:bg-slate-900'
                          }`}
                        >
                          {item.label}
                        </button>
                      ))}
                    </div>
                  </div>
                  <div>
                    <label className="mb-1 block font-medium">Linienfarbe</label>
                    <div className="flex gap-2">
                      {[
                        { label: 'Schiefer', val: '#64748b' },
                        { label: 'Schwarz', val: '#1e293b' },
                        { label: 'Blau', val: '#2563eb' },
                      ].map((c) => (
                        <button
                          key={c.val}
                          onClick={() => setLineColor(c.val)}
                          className={`flex-1 rounded-lg border py-1.5 text-[11px] font-medium ${
                            lineColor === c.val
                              ? 'border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent)]'
                              : 'border-slate-200 dark:border-slate-700'
                          }`}
                        >
                          {c.label}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {kind === 'millimeter' && (
                <div className="space-y-3 text-xs">
                  <label className="mb-1 block font-medium">Rasterfarbe</label>
                  <div className="grid grid-cols-3 gap-2">
                    {[
                      { label: 'Orange', val: '#ea580c' },
                      { label: 'Türkis', val: '#0d9488' },
                      { label: 'Grau', val: '#475569' },
                    ].map((c) => (
                      <button
                        key={c.val}
                        onClick={() => setMmColor(c.val)}
                        className={`rounded-lg border py-1.5 text-[11px] font-medium ${
                          mmColor === c.val
                            ? 'border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent)]'
                            : 'border-slate-200 dark:border-slate-700'
                        }`}
                      >
                        {c.label}
                      </button>
                    ))}
                  </div>
                  <p className="text-[11px] text-slate-500">
                    1-mm-Feinlinien, hervorgehobene 5-mm- und kräftige 10-mm-Linien — exakt auf A4 skaliert.
                  </p>
                </div>
              )}

              {kind === 'numberLine' && (
                <div className="space-y-3 text-xs">
                  <div className="grid grid-cols-3 gap-2">
                    <div>
                      <label className="mb-1 block text-slate-500">Start</label>
                      <input
                        type="number"
                        value={nlMin}
                        onChange={(e) => setNlMin(Number(e.target.value))}
                        className="w-full rounded-lg border border-slate-200 px-2 py-1.5 dark:border-slate-700 dark:bg-slate-900"
                      />
                    </div>
                    <div>
                      <label className="mb-1 block text-slate-500">Ende</label>
                      <input
                        type="number"
                        value={nlMax}
                        onChange={(e) => setNlMax(Number(e.target.value))}
                        className="w-full rounded-lg border border-slate-200 px-2 py-1.5 dark:border-slate-700 dark:bg-slate-900"
                      />
                    </div>
                    <div>
                      <label className="mb-1 block text-slate-500">Schritt</label>
                      <input
                        type="number"
                        min={0.5}
                        step={0.5}
                        value={nlStep}
                        onChange={(e) => setNlStep(Number(e.target.value) || 1)}
                        className="w-full rounded-lg border border-slate-200 px-2 py-1.5 dark:border-slate-700 dark:bg-slate-900"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="mb-1 flex justify-between font-medium">
                      <span>Anzahl Strahlen pro Seite</span>
                      <span className="font-mono-tabular text-slate-500">{nlCount}</span>
                    </label>
                    <input
                      type="range"
                      min={1}
                      max={8}
                      value={nlCount}
                      onChange={(e) => setNlCount(Number(e.target.value))}
                      className="w-full accent-[var(--accent)]"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block font-medium">Zahlen-Beschriftung</label>
                    <div className="grid grid-cols-3 gap-1.5">
                      {[
                        { id: 'all', label: 'Alle' },
                        { id: 'ends', label: 'Start/Ende' },
                        { id: 'none', label: 'Leer' },
                      ].map((m) => (
                        <button
                          key={m.id}
                          onClick={() => setNlLabels(m.id as typeof nlLabels)}
                          className={`rounded-lg py-1.5 text-[11px] font-medium ${
                            nlLabels === m.id
                              ? 'bg-[var(--accent)] text-white'
                              : 'border border-slate-200 dark:border-slate-700'
                          }`}
                        >
                          {m.label}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {kind === 'fractions' && (
                <div className="space-y-3 text-xs">
                  <div className="grid grid-cols-2 gap-1.5">
                    <button
                      onClick={() => setFracMode('circle')}
                      className={`rounded-lg py-2 font-medium ${
                        fracMode === 'circle'
                          ? 'bg-[var(--accent)] text-white'
                          : 'border border-slate-200 dark:border-slate-700'
                      }`}
                    >
                      Bruchkreise
                    </button>
                    <button
                      onClick={() => setFracMode('bar')}
                      className={`rounded-lg py-2 font-medium ${
                        fracMode === 'bar'
                          ? 'bg-[var(--accent)] text-white'
                          : 'border border-slate-200 dark:border-slate-700'
                      }`}
                    >
                      Bruchstreifen
                    </button>
                  </div>
                  <div>
                    <label className="mb-1 block font-medium">Nenner (kommagetrennt)</label>
                    <input
                      value={fracDenomsText}
                      onChange={(e) => setFracDenomsText(e.target.value)}
                      placeholder="2, 3, 4, 5, 6, 8"
                      className="w-full rounded-lg border border-slate-200 px-3 py-1.5 dark:border-slate-700 dark:bg-slate-900"
                    />
                  </div>
                  <label className="flex items-center justify-between">
                    <span>Ein Stück vorfärben (Beispiel)</span>
                    <input
                      type="checkbox"
                      checked={fracFilled}
                      onChange={(e) => setFracFilled(e.target.checked)}
                      className="h-4 w-4 accent-[var(--accent)]"
                    />
                  </label>
                </div>
              )}

              {kind === 'clocks' && (
                <div className="space-y-3 text-xs">
                  <div>
                    <label className="mb-1 block font-medium">Modus</label>
                    <div className="grid grid-cols-3 gap-1">
                      {[
                        { id: 'read', label: 'Ablesen' },
                        { id: 'draw', label: 'Einzeichnen' },
                        { id: 'empty', label: 'Leer' },
                      ].map((m) => (
                        <button
                          key={m.id}
                          onClick={() => setClockMode(m.id as typeof clockMode)}
                          className={`rounded-lg py-1.5 text-[11px] font-medium ${
                            clockMode === m.id
                              ? 'bg-[var(--accent)] text-white'
                              : 'border border-slate-200 dark:border-slate-700'
                          }`}
                        >
                          {m.label}
                        </button>
                      ))}
                    </div>
                  </div>
                  <div>
                    <label className="mb-1 block font-medium">Anzahl Uhren</label>
                    <div className="grid grid-cols-4 gap-1.5">
                      {([4, 6, 9, 12] as const).map((n) => (
                        <button
                          key={n}
                          onClick={() => setClockCount(n)}
                          className={`rounded-lg py-1.5 font-medium ${
                            clockCount === n
                              ? 'bg-[var(--accent)] text-white'
                              : 'border border-slate-200 dark:border-slate-700'
                          }`}
                        >
                          {n}
                        </button>
                      ))}
                    </div>
                  </div>
                  <div>
                    <label className="mb-1 block font-medium">Schrittweite</label>
                    <select
                      value={clockStep}
                      onChange={(e) => setClockStep(Number(e.target.value) as typeof clockStep)}
                      className="w-full rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 dark:border-slate-700 dark:bg-slate-900"
                    >
                      <option value={60}>Volle Stunden</option>
                      <option value={30}>Halbe Stunden</option>
                      <option value={15}>Viertelstunden</option>
                      <option value={5}>5-Minuten-Schritte</option>
                    </select>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => setClockSeed((s) => s + 7)}
                      className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-lg border border-slate-200 py-1.5 font-medium hover:bg-slate-50 dark:border-slate-700 dark:hover:bg-slate-800"
                    >
                      <RefreshCw className="h-3.5 w-3.5" /> Neue Zeiten
                    </button>
                  </div>
                  <label className="flex items-center justify-between">
                    <span>Lösung anzeigen</span>
                    <input
                      type="checkbox"
                      checked={clockShowSolution}
                      onChange={(e) => setClockShowSolution(e.target.checked)}
                      className="h-4 w-4 accent-[var(--accent)]"
                    />
                  </label>
                </div>
              )}

              {kind === 'music' && (
                <div className="space-y-3 text-xs">
                  <div>
                    <label className="mb-1 flex justify-between font-medium">
                      <span>Notensysteme pro Seite</span>
                      <span className="font-mono-tabular text-slate-500">{musicStaves}</span>
                    </label>
                    <input
                      type="range"
                      min={6}
                      max={14}
                      value={musicStaves}
                      onChange={(e) => setMusicStaves(Number(e.target.value))}
                      className="w-full accent-[var(--accent)]"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block font-medium">Notenschlüssel</label>
                    <div className="grid grid-cols-3 gap-1.5">
                      {[
                        { id: 'none', label: 'Ohne' },
                        { id: 'treble', label: 'Violin 𝄞' },
                        { id: 'bass', label: 'Bass 𝄢' },
                      ].map((c) => (
                        <button
                          key={c.id}
                          onClick={() => setMusicClef(c.id as typeof musicClef)}
                          className={`rounded-lg py-1.5 text-[11px] font-medium ${
                            musicClef === c.id
                              ? 'bg-[var(--accent)] text-white'
                              : 'border border-slate-200 dark:border-slate-700'
                          }`}
                        >
                          {c.label}
                        </button>
                      ))}
                    </div>
                  </div>
                  <label className="flex items-center justify-between">
                    <span>Taktstriche einzeichnen (4 Takte)</span>
                    <input
                      type="checkbox"
                      checked={musicBars}
                      onChange={(e) => setMusicBars(e.target.checked)}
                      className="h-4 w-4 accent-[var(--accent)]"
                    />
                  </label>
                </div>
              )}

              {kind === 'coordinates' && (
                <div className="space-y-3 text-xs">
                  <div>
                    <label className="mb-1 block font-medium">Anzahl pro Seite</label>
                    <div className="grid grid-cols-3 gap-1.5">
                      {([1, 2, 4] as const).map((n) => (
                        <button
                          key={n}
                          onClick={() => setCoordCount(n)}
                          className={`rounded-lg py-1.5 font-medium ${
                            coordCount === n
                              ? 'bg-[var(--accent)] text-white'
                              : 'border border-slate-200 dark:border-slate-700'
                          }`}
                        >
                          {n}×
                        </button>
                      ))}
                    </div>
                  </div>
                  <div>
                    <label className="mb-1 flex justify-between font-medium">
                      <span>Achsen-Wertebereich</span>
                      <span className="font-mono-tabular text-slate-500">±{coordRange}</span>
                    </label>
                    <input
                      type="range"
                      min={3}
                      max={10}
                      value={coordRange}
                      onChange={(e) => setCoordRange(Number(e.target.value))}
                      className="w-full accent-[var(--accent)]"
                    />
                  </div>
                  <label className="flex items-center justify-between">
                    <span>Nur 1. Quadrant (nur positive Werte)</span>
                    <input
                      type="checkbox"
                      checked={coordFirstOnly}
                      onChange={(e) => setCoordFirstOnly(e.target.checked)}
                      className="h-4 w-4 accent-[var(--accent)]"
                    />
                  </label>
                </div>
              )}
            </div>

            <div className="space-y-2 border-t border-slate-200 pt-4 dark:border-slate-800">
              <button
                onClick={() => openPrintSvgWindow(generated, activeLabel)}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-[var(--accent)] py-2.5 text-xs font-semibold text-white hover:bg-[var(--accent-hover)]"
              >
                <Printer className="h-4 w-4" /> A4-Vorlage drucken
              </button>
              <button
                onClick={handleDownloadSvg}
                className="flex w-full items-center justify-center gap-2 rounded-xl border border-slate-200 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
              >
                <Download className="h-3.5 w-3.5" /> Als SVG speichern
              </button>
              {onInsertSvg && (
                <button
                  onClick={() => {
                    onInsertSvg({
                      dataUrl: svgToDataUrl(generated),
                      title: headerTitle === 'Vorlage' ? activeLabel : headerTitle,
                      width: 680,
                      height: 480,
                    });
                    onClose();
                  }}
                  className="flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-600 py-2 text-xs font-semibold text-white hover:bg-emerald-700"
                >
                  <Plus className="h-3.5 w-3.5" /> Ins Arbeitsblatt einfügen
                </button>
              )}
            </div>
          </div>

          {/* Live Preview */}
          <div className="flex flex-1 items-start justify-center overflow-auto bg-[#e9ecf2] p-6 dark:bg-[#0b0d12]">
            <div className="w-full max-w-[540px] overflow-hidden rounded-lg bg-white shadow-xl">
              <img
                src={svgToDataUrl(generated)}
                alt={activeLabel}
                className="block h-auto w-full"
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
