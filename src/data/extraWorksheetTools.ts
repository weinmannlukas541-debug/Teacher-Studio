import React from 'react';
import {
  AlignJustify,
  BookOpenCheck,
  CheckCircle,
  Clock,
  Coins,
  Compass,
  FileSearch,
  FlaskConical,
  Grid2x2,
  Grid3x3,
  Hash,
  HelpCircle,
  KeyRound,
  Languages,
  ListOrdered,
  MessageCircle,
  NotebookPen,
  Palette,
  PenTool,
  Route,
  Scale,
  Scissors,
  ScrollText,
  Shapes,
  Sparkles,
  Sun,
  Table,
  Target,
  Users,
} from 'lucide-react';
import { WorksheetElement } from '../types/studio';
import { uid } from '../services/storage';
import { svgToDataUrl } from './worksheetToolGenerators';

export type ExtraWsToolId =
  // Deutsch & Schreiben (6)
  | 'articleSort'
  | 'synonymAntonym'
  | 'dictationLines'
  | 'storyStarter'
  | 'conjugationTable'
  | 'punctuationFix'
  // Mathematik & Logik (6)
  | 'timesTable'
  | 'clockReading'
  | 'moneyCalc'
  | 'roundingTable'
  | 'compareNumbers'
  | 'geoShapes'
  // Englisch & Sprachen (4)
  | 'enIrregularVerbs'
  | 'enDialogue'
  | 'enWordMatch'
  | 'enColorsNumbers'
  // Rätsel, Spiele & Basteln (5)
  | 'sudoku4'
  | 'sudoku6'
  | 'secretCode'
  | 'mazeSvg'
  | 'spotOddOne'
  // Sachunterricht & MINT (4)
  | 'labProtocol'
  | 'weatherLog'
  | 'mapCompass'
  | 'sourceAnalysis'
  // Bewertung & Orga (5)
  | 'learningTarget'
  | 'flashcardStrip'
  | 'errorAnalysis'
  | 'partnerInterview'
  | 'studyTipsBox'
  // 15 neue Werkzeuge: Aufgaben & Gestalten
  | 'numberLine'
  | 'fractionCircles'
  | 'coordGrid'
  | 'columnCalc'
  | 'syllableArcs'
  | 'germanCases'
  | 'germanTenses'
  | 'enReadColour'
  | 'enTimeClocks'
  | 'enPrepositions'
  | 'cutAndSort'
  | 'magicSquare'
  | 'comicStrip'
  | 'cornellNotes'
  | 'sectionBanner';

export type ExtendedToolCategory =
  | 'Deutsch & Sprache'
  | 'Mathematik & Zahlen'
  | 'Englisch & Sprachen'
  | 'Rätsel & Spiele'
  | 'Sachunterricht & MINT'
  | 'Struktur & Methode'
  | 'Bewertung & Orga';

export interface ExtraToolMeta {
  id: ExtraWsToolId;
  category: ExtendedToolCategory;
  label: string;
  hint: string;
  icon: React.ComponentType<{ className?: string }>;
  inputLabel?: string;
  defaultInput?: string;
  inputRows?: number;
  previewNote: string;
  build: (
    baseBox: {
      page: number;
      x: number;
      y: number;
      width: number;
      borderColor: string;
      borderWidth: number;
      borderStyle: 'solid';
      borderRadius: number;
      bgColor: string;
      paddingPx: number;
    },
    input: string
  ) => WorksheetElement;
}

/* ---------- SVG HELPERS ---------- */
function buildClocksSvg(times: [number, number][], emptyHands = false): string {
  const cols = 3;
  const rows = 2;
  const cellW = 190;
  const cellH = 115;
  const w = cols * cellW;
  const h = rows * cellH;

  const items = times.slice(0, 6).map(([hr, min], idx) => {
    const cx = (idx % cols) * cellW + cellW / 2;
    const cy = Math.floor(idx / cols) * cellH + 46;
    const r = 36;
    const ticks = Array.from({ length: 12 })
      .map((_, i) => {
        const ang = (i * 30 - 90) * (Math.PI / 180);
        const x1 = cx + Math.cos(ang) * (r - 6);
        const y1 = cy + Math.sin(ang) * (r - 6);
        const x2 = cx + Math.cos(ang) * (r - 1);
        const y2 = cy + Math.sin(ang) * (r - 1);
        return `<line x1="${x1.toFixed(1)}" y1="${y1.toFixed(1)}" x2="${x2.toFixed(1)}" y2="${y2.toFixed(1)}" stroke="#0f172a" stroke-width="${i % 3 === 0 ? 2 : 1}"/>`;
      })
      .join('');
    const minAng = (min * 6 - 90) * (Math.PI / 180);
    const hrAng = (((hr % 12) + min / 60) * 30 - 90) * (Math.PI / 180);
    const hands = emptyHands
      ? ''
      : `<line x1="${cx}" y1="${cy}" x2="${(cx + Math.cos(hrAng) * 18).toFixed(1)}" y2="${(cy + Math.sin(hrAng) * 18).toFixed(1)}" stroke="#0f172a" stroke-width="2.6" stroke-linecap="round"/>
         <line x1="${cx}" y1="${cy}" x2="${(cx + Math.cos(minAng) * 26).toFixed(1)}" y2="${(cy + Math.sin(minAng) * 26).toFixed(1)}" stroke="#0f172a" stroke-width="1.6" stroke-linecap="round"/>`;
    const label = emptyHands
      ? `${String(hr).padStart(2, '0')}:${String(min).padStart(2, '0')} Uhr`
      : '____ : ____ Uhr';
    return `<g>
      <circle cx="${cx}" cy="${cy}" r="${r}" fill="#ffffff" stroke="#0f172a" stroke-width="2"/>
      ${ticks}${hands}
      <circle cx="${cx}" cy="${cy}" r="2.5" fill="#0f172a"/>
      <text x="${cx}" y="${cy + 56}" text-anchor="middle" font-family="Plus Jakarta Sans, Arial, sans-serif" font-size="11.5" font-weight="600" fill="#0f172a">${label}</text>
    </g>`;
  });

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}"><rect width="${w}" height="${h}" fill="#ffffff"/>${items.join('')}</svg>`;
}

function buildSudokuSvg(size: 4 | 6, grid: number[][]): string {
  const cell = size === 4 ? 54 : 40;
  const pad = 16;
  const w = size * cell + pad * 2;
  const h = w;
  const cells: string[] = [];

  for (let r = 0; r < size; r++) {
    for (let c = 0; c < size; c++) {
      const val = grid[r][c];
      const x = pad + c * cell;
      const y = pad + r * cell;
      cells.push(`<rect x="${x}" y="${y}" width="${cell}" height="${cell}" fill="#ffffff" stroke="#64748b" stroke-width="1"/>`);
      if (val > 0) {
        cells.push(
          `<text x="${x + cell / 2}" y="${y + cell / 2 + 6}" text-anchor="middle" font-family="Plus Jakarta Sans, Arial, sans-serif" font-size="${size === 4 ? 22 : 17}" font-weight="800" fill="#0f172a">${val}</text>`
        );
      }
    }
  }

  const boldLines: string[] = [];
  const blockH = 2;
  const blockW = size === 4 ? 2 : 3;
  for (let r = 0; r <= size; r += blockH) {
    const y = pad + r * cell;
    boldLines.push(`<line x1="${pad}" y1="${y}" x2="${pad + size * cell}" y2="${y}" stroke="#0f172a" stroke-width="2.6"/>`);
  }
  for (let c = 0; c <= size; c += blockW) {
    const x = pad + c * cell;
    boldLines.push(`<line x1="${x}" y1="${pad}" x2="${x}" y2="${pad + size * cell}" stroke="#0f172a" stroke-width="2.6"/>`);
  }

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}"><rect width="${w}" height="${h}" fill="#ffffff"/>${cells.join('')}${boldLines.join('')}</svg>`;
}

function buildMazeSvg(): string {
  const w = 440;
  const h = 210;
  const wall = 'stroke="#0f172a" stroke-width="2.5" stroke-linecap="square" fill="none"';
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">
    <rect width="${w}" height="${h}" fill="#ffffff"/>
    <text x="16" y="42" font-family="Plus Jakarta Sans, Arial, sans-serif" font-size="11" font-weight="700" fill="#0f172a">START →</text>
    <text x="380" y="180" font-family="Plus Jakarta Sans, Arial, sans-serif" font-size="11" font-weight="700" fill="#0f172a">→ ZIEL</text>
    <g transform="translate(65,16)">
      <path d="M 0 38 L 0 0 L 308 0 L 308 140" ${wall}/>
      <path d="M 0 68 L 0 178 L 308 178 L 308 168" ${wall}/>
      <path d="M 44 0 L 44 90 L 96 90 L 96 42 L 154 42" ${wall}/>
      <path d="M 44 134 L 140 134 L 140 84" ${wall}/>
      <path d="M 190 0 L 190 96 L 236 96" ${wall}/>
      <path d="M 190 138 L 266 138 L 266 44 L 230 44" ${wall}/>
      <path d="M 96 178 L 96 156" ${wall}/>
      <path d="M 224 178 L 224 156" ${wall}/>
      <path d="M 308 78 L 284 78" ${wall}/>
    </g>
  </svg>`;
}

function buildGeoShapesSvg(): string {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="580" height="120" viewBox="0 0 580 120">
    <rect width="580" height="120" fill="#ffffff"/>
    <rect x="20" y="24" width="76" height="52" fill="#f8fafc" stroke="#0f172a" stroke-width="2"/>
    <text x="58" y="100" text-anchor="middle" font-family="Plus Jakarta Sans, Arial, sans-serif" font-size="11" fill="#0f172a">__________</text>
    <polygon points="160,22 206,76 114,76" fill="#f8fafc" stroke="#0f172a" stroke-width="2"/>
    <text x="160" y="100" text-anchor="middle" font-family="Plus Jakarta Sans, Arial, sans-serif" font-size="11" fill="#0f172a">__________</text>
    <circle cx="268" cy="50" r="28" fill="#f8fafc" stroke="#0f172a" stroke-width="2"/>
    <text x="268" y="100" text-anchor="middle" font-family="Plus Jakarta Sans, Arial, sans-serif" font-size="11" fill="#0f172a">__________</text>
    <polygon points="340,34 396,34 416,18 360,18" fill="#e2e8f0" stroke="#0f172a" stroke-width="1.8"/>
    <rect x="340" y="34" width="56" height="42" fill="#f8fafc" stroke="#0f172a" stroke-width="1.8"/>
    <polygon points="396,34 416,18 416,60 396,76" fill="#cbd5e1" stroke="#0f172a" stroke-width="1.8"/>
    <text x="378" y="100" text-anchor="middle" font-family="Plus Jakarta Sans, Arial, sans-serif" font-size="11" fill="#0f172a">__________</text>
    <ellipse cx="496" cy="24" rx="28" ry="9" fill="#e2e8f0" stroke="#0f172a" stroke-width="1.8"/>
    <line x1="468" y1="24" x2="468" y2="70" stroke="#0f172a" stroke-width="1.8"/>
    <line x1="524" y1="24" x2="524" y2="70" stroke="#0f172a" stroke-width="1.8"/>
    <path d="M 468 70 A 28 9 0 0 0 524 70" fill="none" stroke="#0f172a" stroke-width="1.8"/>
    <text x="496" y="100" text-anchor="middle" font-family="Plus Jakarta Sans, Arial, sans-serif" font-size="11" fill="#0f172a">__________</text>
  </svg>`;
}

function buildCompassSvg(): string {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="580" height="160" viewBox="0 0 580 160">
    <rect width="580" height="160" fill="#ffffff"/>
    <g transform="translate(88,80)">
      <circle r="50" fill="#f8fafc" stroke="#0f172a" stroke-width="2"/>
      <line x1="0" y1="-44" x2="0" y2="44" stroke="#0f172a" stroke-width="2"/>
      <line x1="-44" y1="0" x2="44" y2="0" stroke="#0f172a" stroke-width="2"/>
      <polygon points="0,-48 -6,-26 6,-26" fill="#0f172a"/>
      <text x="0" y="-56" text-anchor="middle" font-family="Plus Jakarta Sans, Arial, sans-serif" font-size="13" font-weight="800" fill="#0f172a">N</text>
      <text x="0" y="66" text-anchor="middle" font-family="Plus Jakarta Sans, Arial, sans-serif" font-size="12" font-weight="700" fill="#0f172a">___</text>
      <text x="58" y="4" text-anchor="start" font-family="Plus Jakarta Sans, Arial, sans-serif" font-size="12" font-weight="700" fill="#0f172a">___</text>
      <text x="-58" y="4" text-anchor="end" font-family="Plus Jakarta Sans, Arial, sans-serif" font-size="12" font-weight="700" fill="#0f172a">___</text>
    </g>
    <rect x="190" y="14" width="374" height="132" rx="8" fill="#ffffff" stroke="#64748b" stroke-width="1.4" stroke-dasharray="5 4"/>
    <text x="377" y="34" text-anchor="middle" font-family="Plus Jakarta Sans, Arial, sans-serif" font-size="10.5" fill="#475569">Zeichne hier deine Skizze / deinen Schulweg ein</text>
  </svg>`;
}

function buildFlashcardsSvg(cards: string[]): string {
  const cols = 4;
  const rows = 2;
  const cw = 148;
  const ch = 84;
  const w = cols * cw;
  const h = rows * ch;
  const items = Array.from({ length: 8 }).map((_, i) => {
    const x = (i % cols) * cw;
    const y = Math.floor(i / cols) * ch;
    const txt = (cards[i] || '').slice(0, 26);
    return `<g>
      <rect x="${x + 2}" y="${y + 2}" width="${cw - 4}" height="${ch - 4}" rx="4" fill="#ffffff" stroke="#0f172a" stroke-width="1.3" stroke-dasharray="5 3"/>
      <text x="${x + 10}" y="${y + 16}" font-family="Plus Jakarta Sans, Arial, sans-serif" font-size="8" font-weight="700" fill="#64748b">KARTE ${i + 1}</text>
      <text x="${x + cw / 2}" y="${y + ch / 2 + 5}" text-anchor="middle" font-family="Plus Jakarta Sans, Arial, sans-serif" font-size="11" font-weight="700" fill="#0f172a">${txt.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')}</text>
    </g>`;
  });
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}"><rect width="${w}" height="${h}" fill="#ffffff"/>${items.join('')}</svg>`;
}

/* ---------- 30 NEW WORKSHEET TOOLS ---------- */
export const EXTRA_TOOLS_META: ExtraToolMeta[] = [
  // 1–6: Deutsch & Sprache
  {
    id: 'articleSort',
    category: 'Deutsch & Sprache',
    label: 'Artikel-Sortierung (der/die/das)',
    hint: 'Nomen den richtigen Artikeln zuordnen',
    icon: ListOrdered,
    inputLabel: 'Nomen (kommagetrennt)',
    defaultInput: 'Apfel, Blume, Buch, Stuhl, Lampe, Fenster, Hund, Katze, Auto, Baum, Sonne, Kind',
    inputRows: 3,
    previewNote: 'Erzeugt eine 3-Spalten-Tabelle (der / die / das) mit Wortbank.',
    build: (base, input) => {
      const words = input.split(/[,;\n]+/).map((s) => s.trim()).filter(Boolean);
      return {
        ...base,
        id: uid('wse'),
        type: 'table',
        height: 215,
        title: 'Artikel-Sortierung: der, die oder das?',
        content: `Ordne alle Nomen richtig ein: ${words.join(' · ')}`,
        tableData: [
          ['der (männlich)', 'die (weiblich)', 'das (sächlich)'],
          ['', '', ''],
          ['', '', ''],
          ['', '', ''],
          ['', '', ''],
        ],
      };
    },
  },
  {
    id: 'synonymAntonym',
    category: 'Deutsch & Sprache',
    label: 'Synonyme & Gegenteile',
    hint: 'Wortfamilie mit gleicher & gegenteiliger Bedeutung',
    icon: Scale,
    inputLabel: 'Wörter (eins pro Zeile)',
    defaultInput: 'groß\nschnell\nwarm\nlaut\nfröhlich\nleicht',
    inputRows: 4,
    previewNote: 'Tabelle mit Vorgabewort, Synonym (ähnlich) und Gegenteil (Antonym).',
    build: (base, input) => {
      const words = input.split('\n').map((s) => s.trim()).filter(Boolean);
      return {
        ...base,
        id: uid('wse'),
        type: 'table',
        height: Math.max(170, 62 + words.length * 30),
        title: 'Synonyme & Gegenteile finden',
        content: 'Trage jeweils ein passendes ähnliches Wort und das Gegenteil ein.',
        tableData: [
          ['Wort', 'Synonym (ähnliches Wort)', 'Gegenteil (Antonym)'],
          ...words.map((w) => [w, '', '']),
        ],
      };
    },
  },
  {
    id: 'dictationLines',
    category: 'Deutsch & Sprache',
    label: 'Diktat- & Abschreibvorlage',
    hint: 'Saubere Schreiblinien + Fehlerzählung',
    icon: AlignJustify,
    inputLabel: 'Titel der Diktat-Übung',
    defaultInput: 'Partnerdiktat / Abschreibübung',
    inputRows: 1,
    previewNote: 'Erzeugt 6 großzügige Schreibzeilen mit Selbstkontrolle-Kästchen.',
    build: (base, input) => ({
      ...base,
      id: uid('wse'),
      type: 'writingLines',
      height: 210,
      title: input.trim() || 'Diktat- & Abschreibvorlage',
      content: 'Schreibe ordentlich und kontrolliere anschließend:  ☐ Groß/Klein  ☐ Punkt/Komma  ☐ Fehler: ___',
      lineCount: 6,
      lineSpacingPx: 28,
    }),
  },
  {
    id: 'storyStarter',
    category: 'Deutsch & Sprache',
    label: 'Geschichten-Anfang / Erzählbox',
    hint: 'Kreatives Schreiben mit W-Fragen-Hilfe',
    icon: NotebookPen,
    inputLabel: 'Erzählimpuls / erster Satz',
    defaultInput: 'Als wir morgens die Klassenzimmertür öffneten, lag ein geheimnisvoller Umschlag auf dem Lehrerpult …',
    inputRows: 3,
    previewNote: 'Impulsbox mit Schreibanfang, Ideenkasten und Zeilen.',
    build: (base, input) => ({
      ...base,
      id: uid('wse'),
      type: 'freeAnswer',
      height: 250,
      title: 'Kreatives Schreiben: Schreibe die Geschichte weiter!',
      content: `${input.trim()}\n\nHilfe: Wer kommt vor? · Wo passiert es? · Was ist das Problem? · Wie geht es aus?`,
      lineCount: 5,
    }),
  },
  {
    id: 'conjugationTable',
    category: 'Deutsch & Sprache',
    label: 'Verb-Konjugationstabelle',
    hint: 'ich, du, er/sie/es, wir, ihr, sie beugen',
    icon: Table,
    inputLabel: 'Verb in Grundform',
    defaultInput: 'laufen',
    inputRows: 1,
    previewNote: 'Konjugationstabelle für Präsens, Präteritum und Perfekt.',
    build: (base, input) => {
      const verb = input.trim() || 'spielen';
      return {
        ...base,
        id: uid('wse'),
        type: 'table',
        height: 225,
        title: `Verb beugen: „${verb}“`,
        content: 'Setze die richtigen Verbformen in alle drei Zeitformen ein.',
        tableData: [
          ['Person', 'Präsens (Gegenwart)', 'Präteritum (Vergangenheit)', 'Perfekt (2. Verg.)'],
          ['ich', '', '', ''],
          ['du', '', '', ''],
          ['er / sie / es', '', '', ''],
          ['wir', '', '', ''],
          ['ihr', '', '', ''],
          ['sie / Sie', '', '', ''],
        ],
      };
    },
  },
  {
    id: 'punctuationFix',
    category: 'Deutsch & Sprache',
    label: 'Satzzeichen-Retter',
    hint: 'Sätze ohne Punkt, ? oder ! korrigieren',
    icon: PenTool,
    inputLabel: 'Sätze ohne Satzzeichen (eins pro Zeile)',
    defaultInput: 'Kommst du heute Nachmittag mit ins Schwimmbad\nPass bitte auf die Straße auf\nGestern haben wir zusammen ein Spiel gespielt\nOh nein ich habe mein Heft vergessen',
    inputRows: 4,
    previewNote: 'Zeigt die Sätze sauber nummeriert mit Lücke zum Einsetzen.',
    build: (base, input) => {
      const lines = input.split('\n').map((s) => s.trim()).filter(Boolean);
      return {
        ...base,
        id: uid('wse'),
        type: 'freeAnswer',
        height: Math.max(185, 70 + lines.length * 36),
        title: 'Satzzeichen-Retter: Setze . , ? oder ! ein',
        content: lines.map((l, i) => `${i + 1}. ${l}  [ ___ ]`).join('\n'),
        lineCount: 2,
      };
    },
  },

  // 7–12: Mathematik & Logik
  {
    id: 'timesTable',
    category: 'Mathematik & Zahlen',
    label: 'Einmaleins-Training',
    hint: '1×1 Reihe (z. B. 7) oder gemischt',
    icon: Hash,
    inputLabel: 'Zahl der Reihe (2–10)',
    defaultInput: '7',
    inputRows: 1,
    previewNote: 'Erzeugt die komplette 1×1-Reihe von 1 bis 10 als zweispaltige Tabelle.',
    build: (base, input) => {
      const n = Math.max(2, Math.min(12, parseInt(input, 10) || 7));
      const rows = [
        ['Aufgabe', 'Ergebnis', 'Aufgabe', 'Ergebnis'],
        [`1 · ${n} =`, '', `6 · ${n} =`, ''],
        [`2 · ${n} =`, '', `7 · ${n} =`, ''],
        [`3 · ${n} =`, '', `8 · ${n} =`, ''],
        [`4 · ${n} =`, '', `9 · ${n} =`, ''],
        [`5 · ${n} =`, '', `10 · ${n} =`, ''],
      ];
      return {
        ...base,
        id: uid('wse'),
        type: 'table',
        height: 195,
        title: `Einmaleins-Training: Die ${n}er-Reihe`,
        content: 'Rechne möglichst schnell und ohne Finger. Zeit: _____ Sek.',
        tableData: rows,
        solutionText: Array.from({ length: 10 }, (_, i) => `${i + 1}·${n}=${(i + 1) * n}`).join('  |  '),
      };
    },
  },
  {
    id: 'clockReading',
    category: 'Mathematik & Zahlen',
    label: 'Uhrzeiten ablesen (6 Uhren)',
    hint: 'Analoge SVG-Ziffernblätter zum Eintragen',
    icon: Clock,
    inputLabel: 'Uhrzeiten (HH:MM, kommagetrennt)',
    defaultInput: '03:00, 07:30, 10:15, 04:45, 09:20, 12:05',
    inputRows: 2,
    previewNote: 'Zeichnet 6 saubere analoge Uhren als druckfeste SVG-Grafik.',
    build: (base, input) => {
      const parsed: [number, number][] = input
        .split(/[,;\n]+/)
        .map((s) => s.trim())
        .map((s) => {
          const [h, m] = s.split(':').map((x) => parseInt(x, 10));
          return [Number.isFinite(h) ? h : 3, Number.isFinite(m) ? m : 0] as [number, number];
        });
      while (parsed.length < 6) parsed.push([parsed.length + 1, 15]);
      return {
        ...base,
        id: uid('wse'),
        type: 'image',
        height: 245,
        title: 'Wie spät ist es? Lies die Uhrzeiten ab',
        content: '',
        imageUrl: svgToDataUrl(buildClocksSvg(parsed, false)),
        solutionText: parsed.slice(0, 6).map(([h, m]) => `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`).join(' · '),
      };
    },
  },
  {
    id: 'moneyCalc',
    category: 'Mathematik & Zahlen',
    label: 'Rechnen mit Geld (€ & Rückgeld)',
    hint: 'Einkaufen, Summen & Rückgeld berechnen',
    icon: Coins,
    previewNote: 'Alltagsnahe Einkaufstabelle mit Preis, Bezahlt und Rückgeld.',
    build: (base) => ({
      ...base,
      id: uid('wse'),
      type: 'table',
      height: 210,
      title: 'Einkaufen & Rückgeld berechnen',
      content: 'Berechne jeweils das passende Rückgeld in Euro und Cent.',
      tableData: [
        ['Einkauf', 'Preis', 'Gegeben', 'Rückgeld'],
        ['Heft & Stift', '3,40 €', '5,00 €', ''],
        ['Brötchen & Saft', '2,85 €', '5,00 €', ''],
        ['Taschenbuch', '8,95 €', '10,00 €', ''],
        ['Rucksack', '24,50 €', '30,00 €', ''],
        ['Kinoticket & Popcorn', '13,20 €', '20,00 €', ''],
      ],
      solutionText: '1,60 € · 2,15 € · 1,05 € · 5,50 € · 6,80 €',
    }),
  },
  {
    id: 'roundingTable',
    category: 'Mathematik & Zahlen',
    label: 'Runden-Tabelle (Z, H, T)',
    hint: 'Auf Zehner, Hunderter und Tausender runden',
    icon: Sparkles,
    inputLabel: 'Zahlen (kommagetrennt)',
    defaultInput: '437, 1284, 5629, 895, 2412',
    inputRows: 2,
    previewNote: 'Übungstabelle für Rundungsregeln (0–4 abrunden, 5–9 aufrunden).',
    build: (base, input) => {
      const nums = input.split(/[,;\s]+/).map((n) => parseInt(n, 10)).filter(Number.isFinite).slice(0, 6);
      return {
        ...base,
        id: uid('wse'),
        type: 'table',
        height: 205,
        title: 'Zahlen runden: Zehner (Z), Hunderter (H) & Tausender (T)',
        content: 'Merke: Bei 0–4 abrunden, bei 5–9 aufrunden.',
        tableData: [
          ['Zahl', 'auf Z', 'auf H', 'auf T'],
          ...nums.map((n) => [String(n), '', '', '']),
        ],
        solutionText: nums
          .map((n) => `${n}: Z=${Math.round(n / 10) * 10}, H=${Math.round(n / 100) * 100}, T=${Math.round(n / 1000) * 1000}`)
          .join(' | '),
      };
    },
  },
  {
    id: 'compareNumbers',
    category: 'Mathematik & Zahlen',
    label: 'Zahlen vergleichen (<, =, >)',
    hint: 'Vergleichspaare mit Lückenfeld',
    icon: Scale,
    previewNote: '8 abwechslungsreiche Vergleichsaufgaben inkl. Dezimalzahlen.',
    build: (base) => ({
      ...base,
      id: uid('wse'),
      type: 'table',
      height: 195,
      title: 'Vergleiche: Setze < , = oder > ein',
      content: 'Tipp: Das „Maul“ zeigt immer zur größeren Zahl.',
      tableData: [
        ['Links', '< = >', 'Rechts', 'Links', '< = >', 'Rechts'],
        ['48', '___', '84', '1,5', '___', '1,50'],
        ['309', '___', '299', '0,4', '___', '0,38'],
        ['7 · 6', '___', '42', '1/2', '___', '3/4'],
        ['100 − 25', '___', '80', '2 m', '___', '190 cm'],
      ],
      solutionText: '<, >, =, <  |  =, >, <, >',
    }),
  },
  {
    id: 'geoShapes',
    category: 'Mathematik & Zahlen',
    label: 'Flächen- & Körperformen',
    hint: 'SVG-Formen erkennen und benennen',
    icon: Shapes,
    previewNote: 'Zeigt Rechteck, Dreieck, Kreis, Quader & Zylinder zum Beschriften.',
    build: (base) => ({
      ...base,
      id: uid('wse'),
      type: 'image',
      height: 155,
      title: 'Erkenne und benenne alle Flächen & Körper',
      content: '',
      imageUrl: svgToDataUrl(buildGeoShapesSvg()),
      solutionText: 'Rechteck · Dreieck · Kreis · Quader · Zylinder',
    }),
  },

  // 13–16: Englisch & Sprachen
  {
    id: 'enIrregularVerbs',
    category: 'Englisch & Sprachen',
    label: 'Unregelmäßige Verben (EN)',
    hint: 'Infinitive · Simple Past · Past Participle',
    icon: Languages,
    previewNote: 'Lückentabelle mit 7 wichtigen unregelmäßigen Verben.',
    build: (base) => ({
      ...base,
      id: uid('wse'),
      type: 'table',
      height: 230,
      title: 'Irregular Verbs – Fill in the gaps!',
      content: 'Complete the table with the missing verb forms and German meanings.',
      tableData: [
        ['Infinitive', 'Simple Past', 'Past Participle', 'Deutsch'],
        ['go', '', 'gone', 'gehen'],
        ['see', 'saw', '', ''],
        ['', 'ate', 'eaten', 'essen'],
        ['take', '', '', 'nehmen'],
        ['write', 'wrote', '', ''],
        ['have', '', 'had', 'haben'],
        ['come', '', 'come', ''],
      ],
      solutionText: 'go-went-gone | see-saw-seen | eat-ate-eaten | take-took-taken | write-wrote-written | have-had-had | come-came-come',
    }),
  },
  {
    id: 'enDialogue',
    category: 'Englisch & Sprachen',
    label: 'Dialog-Lückentext (EN)',
    hint: 'Alltagsgespräch ergänzen & vorspielen',
    icon: MessageCircle,
    previewNote: 'Kurzer Kennenlern-Dialog auf Englisch zum Ausfüllen.',
    build: (base) => ({
      ...base,
      id: uid('wse'),
      type: 'infoBox',
      height: 195,
      title: 'Dialogue: Meeting a new friend',
      content:
        'Ben: Hello! My name is Ben. What is your ________?\n' +
        'Mia: Hi Ben! ________ am Mia.\n' +
        'Ben: How ________ are you?\n' +
        'Mia: I am ________ years old. Where do you ________?\n' +
        'Ben: I live in ________. What is your favourite colour?\n' +
        'Mia: My favourite colour is ________!',
      bgColor: '#f8fafc',
      borderColor: '#94a3b8',
    }),
  },
  {
    id: 'enWordMatch',
    category: 'Englisch & Sprachen',
    label: 'Vokabel-Paare verbinden (EN)',
    hint: 'Englische Wörter mit Deutsch verknüpfen',
    icon: BookOpenCheck,
    inputLabel: 'Paare (english = deutsch)',
    defaultInput: 'school = Schule\napple = Apfel\nfriend = Freund\nweather = Wetter\nbook = Buch\nwater = Wasser',
    inputRows: 4,
    previewNote: 'Mischt die rechte Spalte automatisch zum Verbinden mit Pfeilen.',
    build: (base, input) => {
      const pairs = input
        .split('\n')
        .map((l) => {
          const [left, ...r] = l.split('=');
          return { left: (left || '').trim(), right: r.join('=').trim() };
        })
        .filter((p) => p.left && p.right);
      const rightShuffled = [...pairs.map((p) => p.right)].sort(() => Math.random() - 0.5);
      return {
        ...base,
        id: uid('wse'),
        type: 'table',
        height: Math.max(175, 62 + pairs.length * 30),
        title: 'Match the pairs! Verbinde die Vokabeln',
        content: 'Zeichne saubere Pfeile von links nach rechts.',
        tableData: [
          ['English', ' ', 'Deutsch (gemischt)'],
          ...pairs.map((p, i) => [p.left, '•          •', rightShuffled[i] || '']),
        ],
        solutionText: pairs.map((p) => `${p.left} = ${p.right}`).join(' · '),
      };
    },
  },
  {
    id: 'enColorsNumbers',
    category: 'Englisch & Sprachen',
    label: 'Colours & Numbers Check',
    hint: '10 Farben & 10 Zahlen (inkl. -teen/-ty)',
    icon: Palette,
    previewNote: 'Umfangreiche Übungstabelle mit 10 Farben, 10 wichtigen Zahlen (inkl. 14/40, 15/50) und kompletter Lösung.',
    build: (base) => ({
      ...base,
      id: uid('wse'),
      type: 'table',
      height: 295,
      title: 'Colours & Numbers – Big Practice Check!',
      content: 'Schreibe alle 10 Farben und 10 Zahlen fehlerfrei auf Englisch. Tipp: „forty“ ohne „u“ und Bindestrich bei 21–99!',
      tableData: [
        ['Farbe (DE)', 'English', 'Zahl', 'English word'],
        ['rot', '', '8', ''],
        ['blau', '', '11', ''],
        ['grün', '', '12', ''],
        ['gelb', '', '14', ''],
        ['orange', '', '40', ''],
        ['lila', '', '15', ''],
        ['rosa', '', '50', ''],
        ['braun', '', '27', ''],
        ['schwarz', '', '80', ''],
        ['grau', '', '100', ''],
      ],
      solutionText:
        'Colours: red, blue, green, yellow, orange, purple, pink, brown, black, grey (gray) | Numbers: eight, eleven, twelve, fourteen, forty, fifteen, fifty, twenty-seven, eighty, one hundred',
    }),
  },

  // 17–21: Rätsel, Spiele & Basteln
  {
    id: 'sudoku4',
    category: 'Rätsel & Spiele',
    label: 'Mini-Sudoku (4×4)',
    hint: 'Leichtes Logikrätsel mit Zahlen 1–4',
    icon: Grid2x2,
    previewNote: 'Druckbares 4×4-Sudoku als gestochen scharfe SVG-Grafik.',
    build: (base) => {
      const puzzle = [
        [1, 0, 0, 4],
        [0, 4, 1, 0],
        [0, 1, 4, 0],
        [4, 0, 0, 1],
      ];
      return {
        ...base,
        id: uid('wse'),
        type: 'image',
        height: 255,
        title: 'Mini-Sudoku (1 bis 4 in jeder Zeile, Spalte & Box)',
        content: '',
        imageUrl: svgToDataUrl(buildSudokuSvg(4, puzzle)),
        solutionText: '1 3 2 4 | 2 4 1 3 | 3 1 4 2 | 4 2 3 1',
      };
    },
  },
  {
    id: 'sudoku6',
    category: 'Rätsel & Spiele',
    label: 'Schul-Sudoku (6×6)',
    hint: 'Mittleres Logikrätsel mit Zahlen 1–6',
    icon: Grid3x3,
    previewNote: 'Druckbares 6×6-Sudoku mit 2×3-Blöcken als SVG-Grafik.',
    build: (base) => {
      const puzzle = [
        [0, 2, 0, 4, 0, 6],
        [4, 0, 6, 0, 2, 0],
        [0, 3, 0, 5, 0, 1],
        [5, 0, 1, 0, 3, 0],
        [0, 4, 0, 6, 0, 2],
        [6, 0, 2, 0, 4, 0],
      ];
      return {
        ...base,
        id: uid('wse'),
        type: 'image',
        height: 280,
        title: 'Schul-Sudoku (1 bis 6 in jeder Zeile, Spalte & 2×3-Box)',
        content: '',
        imageUrl: svgToDataUrl(buildSudokuSvg(6, puzzle)),
      };
    },
  },
  {
    id: 'secretCode',
    category: 'Rätsel & Spiele',
    label: 'Geheimschrift-Code (A=1…Z=26)',
    hint: 'Geheime Botschaft mit Zahlen entschlüsseln',
    icon: KeyRound,
    inputLabel: 'Geheime Botschaft (A–Z)',
    defaultInput: 'SUPER GEMACHT',
    inputRows: 1,
    previewNote: 'Übersetzt deinen Text automatisch in einen Zahlen-Code inkl. Tabelle.',
    build: (base, input) => {
      const raw = (input || 'SUPER').toUpperCase().replace(/[^A-Z ]/g, '');
      const coded = raw
        .split(' ')
        .map((w) =>
          w
            .split('')
            .map((ch) => ch.charCodeAt(0) - 64)
            .join('-')
        )
        .join('   /   ');
      return {
        ...base,
        id: uid('wse'),
        type: 'infoBox',
        height: 150,
        title: 'Geheimschrift-Rätsel: Knacke den Code!',
        content: `Code (A=1, B=2, C=3, …, Z=26):\n\n${coded}\n\nLösung: ______________________________________________`,
        solutionText: raw,
        bgColor: '#f8fafc',
        borderColor: '#0f172a',
        fontSize: 12,
      };
    },
  },
  {
    id: 'mazeSvg',
    category: 'Rätsel & Spiele',
    label: 'Mini-Labyrinth',
    hint: 'Auflockerung für schnelle Kinder',
    icon: Route,
    previewNote: 'Einfaches Schwarz-Weiß-Labyrinth von START bis ZIEL.',
    build: (base) => ({
      ...base,
      id: uid('wse'),
      type: 'image',
      height: 230,
      title: 'Finde den Weg durch das Labyrinth!',
      content: '',
      imageUrl: svgToDataUrl(buildMazeSvg()),
    }),
  },
  {
    id: 'spotOddOne',
    category: 'Rätsel & Spiele',
    label: 'Was passt nicht? (Ausreißer)',
    hint: 'Begriff finden und kurz begründen',
    icon: HelpCircle,
    previewNote: '5 spannende Reihen — ein Begriff passt jeweils nicht dazu.',
    build: (base) => ({
      ...base,
      id: uid('wse'),
      type: 'table',
      height: 205,
      title: 'Was passt nicht? Streiche das falsche Wort durch!',
      content: 'Schreibe rechts kurz auf, warum es nicht passt.',
      tableData: [
        ['Begriffsreihe', 'Begründung'],
        ['Apfel · Birne · Banane · Karotte', ''],
        ['Quadrat · Kreis · Würfel · Dreieck', ''],
        ['Hund · Katze · Adler · Pferd', ''],
        ['laufen · springen · lesen · blau', ''],
        ['Berlin · Paris · Rom · Alpen', ''],
      ],
      solutionText: 'Karotte (Gemüse) · Würfel (Körper) · Adler (Vogel) · blau (Adjektiv) · Alpen (Gebirge)',
    }),
  },

  // 22–25: Sachunterricht & MINT
  {
    id: 'labProtocol',
    category: 'Sachunterricht & MINT',
    label: 'Versuchs-Protokoll',
    hint: 'Struktur für Experimente in NaWi/Bio/Chemie',
    icon: FlaskConical,
    inputLabel: 'Name des Experiments',
    defaultInput: 'Experiment: ________________________',
    inputRows: 1,
    previewNote: 'Komplettes Protokoll: Frage, Vermutung, Material, Ablauf, Beobachtung, Erklärung.',
    build: (base, input) => ({
      ...base,
      id: uid('wse'),
      type: 'table',
      height: 265,
      title: input.trim() || 'Versuchs-Protokoll',
      content: 'Arbeite sauber und trage jeden Schritt genau ein.',
      tableData: [
        ['Schritt', 'Dein Eintrag'],
        ['1. Fragestellung', ''],
        ['2. Vermutung', ''],
        ['3. Material', ''],
        ['4. Durchführung', ''],
        ['5. Beobachtung', ''],
        ['6. Erklärung / Ergebnis', ''],
      ],
    }),
  },
  {
    id: 'weatherLog',
    category: 'Sachunterricht & MINT',
    label: 'Wetter-Tagebuch (Mo–Fr)',
    hint: 'Temperatur, Wolken, Wind & Regen notieren',
    icon: Sun,
    previewNote: 'Wochen-Beobachtungsblatt für den Sachunterricht.',
    build: (base) => ({
      ...base,
      id: uid('wse'),
      type: 'table',
      height: 215,
      title: 'Mein Wetter-Tagebuch (Montag bis Freitag)',
      content: 'Trage jeden Tag zur gleichen Uhrzeit das Wetter ein.',
      tableData: [
        ['Tag', 'Temperatur (°C)', 'Himmel / Wolken', 'Regen / Wind'],
        ['Montag', '', '', ''],
        ['Dienstag', '', '', ''],
        ['Mittwoch', '', '', ''],
        ['Donnerstag', '', '', ''],
        ['Freitag', '', '', ''],
      ],
    }),
  },
  {
    id: 'mapCompass',
    category: 'Sachunterricht & MINT',
    label: 'Himmelsrichtungen & Skizze',
    hint: 'SVG-Kompassrose + Zeichenfeld',
    icon: Compass,
    previewNote: 'Beschrifte O, S, W und zeichne einen Weg oder Raum dazu.',
    build: (base) => ({
      ...base,
      id: uid('wse'),
      type: 'image',
      height: 185,
      title: 'Himmelsrichtungen ergänzen & Skizze zeichnen',
      content: '',
      imageUrl: svgToDataUrl(buildCompassSvg()),
    }),
  },
  {
    id: 'sourceAnalysis',
    category: 'Sachunterricht & MINT',
    label: 'Quellen-Steckbrief (Geschichte)',
    hint: 'Historische Quellen systematisch untersuchen',
    icon: FileSearch,
    previewNote: 'Leitfragen: Wer, Wann, Wo, Art der Quelle, Aussage & Bewertung.',
    build: (base) => ({
      ...base,
      id: uid('wse'),
      type: 'table',
      height: 225,
      title: 'Quellen-Check (Geschichte & Gesellschaft)',
      content: 'Untersuche die Quelle Schritt für Schritt.',
      tableData: [
        ['Leitfrage', 'Antwort'],
        ['Art der Quelle (Text/Bild/Karte)', ''],
        ['Autor / Urheber', ''],
        ['Wann und wo entstanden?', ''],
        ['Kernaussage in 2 Sätzen', ''],
        ['Wem könnte der Text nützen?', ''],
      ],
    }),
  },

  // 26–30: Bewertung & Orga
  {
    id: 'learningTarget',
    category: 'Bewertung & Orga',
    label: 'Wochenplan-Aufgabenbox',
    hint: 'Pflicht-, Wahl- & Sternchen-Aufgaben',
    icon: Target,
    previewNote: 'Übersichtliche Wochenplan-Tabelle mit Kontrollkästchen.',
    build: (base) => ({
      ...base,
      id: uid('wse'),
      type: 'table',
      height: 215,
      title: 'Mein Wochenplan',
      content: 'Hake jede fertige Aufgabe sauber ab.',
      tableData: [
        ['Stufe', 'Aufgabe / Seite', 'Fertig', 'Geprüft'],
        ['Pflicht ★', '', '☐', '☐'],
        ['Pflicht ★', '', '☐', '☐'],
        ['Wahl ★★', '', '☐', '☐'],
        ['Zusatz ★★★', '', '☐', '☐'],
        ['Zusatz ★★★', '', '☐', '☐'],
      ],
    }),
  },
  {
    id: 'flashcardStrip',
    category: 'Bewertung & Orga',
    label: 'Ausschneide-Lernkarten (8×)',
    hint: '8 Karten im gestrichelten Schnittraster',
    icon: Scissors,
    inputLabel: 'Kartentexte (kommagetrennt, bis 8)',
    defaultInput: 'Begriff 1, Begriff 2, Begriff 3, Begriff 4, Begriff 5, Begriff 6, Begriff 7, Begriff 8',
    inputRows: 2,
    previewNote: 'Perfekt zum Ausdrucken, Beschriften auf der Rückseite und Laminieren.',
    build: (base, input) => {
      const cards = input.split(/[,;\n]+/).map((s) => s.trim()).filter(Boolean);
      return {
        ...base,
        id: uid('wse'),
        type: 'image',
        height: 195,
        title: 'Ausschneide-Lernkarten (Lösung auf die Rückseite schreiben)',
        content: '',
        imageUrl: svgToDataUrl(buildFlashcardsSvg(cards)),
      };
    },
  },
  {
    id: 'errorAnalysis',
    category: 'Bewertung & Orga',
    label: 'Fehler-Analyse-Bogen',
    hint: 'Nach Arbeiten aus Fehlern lernen',
    icon: CheckCircle,
    previewNote: 'Tabelle: Aufgabe · Mein Fehler · Richtig · Das merke ich mir.',
    build: (base) => ({
      ...base,
      id: uid('wse'),
      type: 'table',
      height: 210,
      title: 'Aus Fehlern lernen (Berichtigung)',
      content: 'Trage deine Fehler aus der Arbeit oder Übung ein und verbessere sie.',
      tableData: [
        ['Aufg.', 'Was war mein Fehler?', 'So geht es richtig', 'Das merke ich mir'],
        ['', '', '', ''],
        ['', '', '', ''],
        ['', '', '', ''],
        ['', '', '', ''],
      ],
    }),
  },
  {
    id: 'partnerInterview',
    category: 'Bewertung & Orga',
    label: 'Partner-Interview',
    hint: '5 Fragen für Bewegung & Austausch',
    icon: Users,
    previewNote: 'Vorlage für Kennenlern- oder Themen-Interviews in der Klasse.',
    build: (base) => ({
      ...base,
      id: uid('wse'),
      type: 'table',
      height: 215,
      title: 'Partner-Interview',
      content: 'Befrage deinen Partner / deine Partnerin und notiere die Antworten.',
      tableData: [
        ['Frage', 'Antwort von: ________________'],
        ['1. Was hat dir heute besonders gut gefallen?', ''],
        ['2. Was kannst du schon richtig gut?', ''],
        ['3. Wo wünschst du dir noch etwas Hilfe?', ''],
        ['4. Dein bester Tipp zum Lernen?', ''],
        ['5. Eine Frage an den Rest der Klasse:', ''],
      ],
    }),
  },
  {
    id: 'studyTipsBox',
    category: 'Bewertung & Orga',
    label: 'Merkzettel & Lern-Check',
    hint: 'Wichtiges für die nächste Arbeit zusammenfassen',
    icon: ScrollText,
    previewNote: 'Kompakter Spick-/Merkzettel-Rahmen mit 3 Bereichen.',
    build: (base) => ({
      ...base,
      id: uid('wse'),
      type: 'infoBox',
      height: 175,
      title: 'Mein Merkzettel für die nächste Klassenarbeit',
      content:
        'Das muss ich sicher können:\n• ____________________________________________________________\n• ____________________________________________________________\n\nWichtige Regel / Formel:\n______________________________________________________________\n\nSo übe ich zu Hause:  ☐ Karteikarten   ☐ Nochmal rechnen   ☐ Jemandem erklären',
      bgColor: '#f8fafc',
      borderColor: '#0f172a',
    }),
  },
  // ─── 15 NEUE WERKZEUGE (Aufgaben erstellen & Arbeitsblatt gestalten) ───
  {
    id: 'numberLine',
    category: 'Mathematik & Zahlen',
    label: 'Zahlenstrahl (SVG)',
    hint: 'Markierte Skala zum Ablesen & Eintragen',
    icon: ListOrdered,
    inputLabel: 'Zahlenbereich (z. B. 0-10, 0-20, 0-100 oder -10-10)',
    defaultInput: '0-20',
    inputRows: 1,
    previewNote: 'Druckscharfer SVG-Zahlenstrahl mit klaren Teilstrichen und Eintragsauftrag.',
    build: (base, input) => {
      const m = input.match(/(-?\d+)\s*[-–bis]+\s*(-?\d+)/i);
      const minV = m ? Number(m[1]) : 0;
      const maxV = m ? Number(m[2]) : 20;
      const span = Math.max(4, maxV - minV);
      const steps = span <= 20 ? span : 10;
      const stepVal = span / steps;
      const svgW = 640;
      const x0 = 36;
      const x1 = svgW - 36;
      const ticks: string[] = [];
      for (let i = 0; i <= steps; i++) {
        const x = x0 + ((x1 - x0) * i) / steps;
        const val = Math.round(minV + stepVal * i);
        const showLabel = i === 0 || i === steps || i === Math.floor(steps / 2) || (steps <= 10 && i % 2 === 0);
        ticks.push(`<line x1="${x}" y1="${showLabel ? 26 : 32}" x2="${x}" y2="${showLabel ? 54 : 48}" stroke="#0f172a" stroke-width="${showLabel ? 2 : 1.3}"/>`);
        if (showLabel) {
          ticks.push(`<text x="${x}" y="72" text-anchor="middle" font-family="Arial,sans-serif" font-size="13" font-weight="700" fill="#0f172a">${val}</text>`);
        } else {
          ticks.push(`<rect x="${x - 14}" y="58" width="28" height="18" rx="3" fill="#ffffff" stroke="#94a3b8" stroke-dasharray="3,2"/>`);
        }
      }
      const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${svgW}" height="92" viewBox="0 0 ${svgW} 92">
        <line x1="20" y1="40" x2="${svgW - 18}" y2="40" stroke="#0f172a" stroke-width="2.6"/>
        <polygon points="${svgW - 10},40 ${svgW - 22},33 ${svgW - 22},47" fill="#0f172a"/>
        ${ticks.join('')}
      </svg>`;
      return {
        ...base,
        id: uid('wse'),
        type: 'image',
        height: 185,
        title: `Zahlenstrahl von ${minV} bis ${maxV}`,
        content: 'a) Ergänze die fehlenden Zahlen in den Kästchen.  b) Markiere die Mitte mit einem farbigen Punkt.',
        imageUrl: svgToDataUrl(svg),
        showPoints: true,
        points: 5,
      };
    },
  },
  {
    id: 'fractionCircles',
    category: 'Mathematik & Zahlen',
    label: 'Bruchkreise zum Anmalen (SVG)',
    hint: '4 geteilte Kreise (Halbe, Viertel, Sechstel, Achtel)',
    icon: Target,
    previewNote: 'Erzeugt 4 klare SVG-Bruchkreise inklusive Malauftrag.',
    build: (base) => {
      const specs = [
        { n: 2, label: '1/2 anmalen' },
        { n: 4, label: '3/4 anmalen' },
        { n: 6, label: '4/6 anmalen' },
        { n: 8, label: '5/8 anmalen' },
      ];
      const circles = specs
        .map((sp, idx) => {
          const cx = 80 + idx * 155;
          const cy = 58;
          const r = 42;
          const lines: string[] = [];
          for (let k = 0; k < sp.n; k++) {
            const ang = (Math.PI * 2 * k) / sp.n - Math.PI / 2;
            lines.push(`<line x1="${cx}" y1="${cy}" x2="${(cx + Math.cos(ang) * r).toFixed(1)}" y2="${(cy + Math.sin(ang) * r).toFixed(1)}" stroke="#0f172a" stroke-width="1.6"/>`);
          }
          return `<circle cx="${cx}" cy="${cy}" r="${r}" fill="#ffffff" stroke="#0f172a" stroke-width="2.2"/>
            ${lines.join('')}
            <text x="${cx}" y="122" text-anchor="middle" font-family="Arial,sans-serif" font-size="12" font-weight="700" fill="#0f172a">${sp.label}</text>`;
        })
        .join('');
      const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="640" height="136" viewBox="0 0 640 136">${circles}</svg>`;
      return {
        ...base,
        id: uid('wse'),
        type: 'image',
        height: 225,
        title: 'Brüche erkennen & anmalen',
        content: 'Male bei jedem Kreis genau den angegebenen Bruchteil sauber aus.',
        imageUrl: svgToDataUrl(svg),
        showPoints: true,
        points: 4,
      };
    },
  },
  {
    id: 'coordGrid',
    category: 'Mathematik & Zahlen',
    label: 'Koordinatensystem (SVG)',
    hint: 'Sauberes 0–8 × 0–8 Raster mit Achsenpfeilen',
    icon: Grid3x3,
    previewNote: 'Druckscharfes Koordinatenraster (1. Quadrant) für Punkte & Figuren.',
    build: (base) => {
      const size = 8;
      const cell = 28;
      const ox = 48;
      const oy = 24;
      const w = ox + size * cell + 36;
      const h = oy + size * cell + 42;
      const grid: string[] = [];
      for (let i = 0; i <= size; i++) {
        const x = ox + i * cell;
        const y = oy + i * cell;
        grid.push(`<line x1="${x}" y1="${oy}" x2="${x}" y2="${oy + size * cell}" stroke="#94a3b8" stroke-width="${i === 0 ? 0 : 1}"/>`);
        grid.push(`<line x1="${ox}" y1="${y}" x2="${ox + size * cell}" y2="${y}" stroke="#94a3b8" stroke-width="${i === size ? 0 : 1}"/>`);
        grid.push(`<text x="${x}" y="${oy + size * cell + 16}" text-anchor="middle" font-family="Arial,sans-serif" font-size="11" fill="#0f172a">${i}</text>`);
        grid.push(`<text x="${ox - 12}" y="${oy + (size - i) * cell + 4}" text-anchor="end" font-family="Arial,sans-serif" font-size="11" fill="#0f172a">${i}</text>`);
      }
      const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">
        ${grid.join('')}
        <line x1="${ox}" y1="${oy + size * cell}" x2="${ox + size * cell + 14}" y2="${oy + size * cell}" stroke="#0f172a" stroke-width="2.2"/>
        <polygon points="${ox + size * cell + 20},${oy + size * cell} ${ox + size * cell + 10},${oy + size * cell - 5} ${ox + size * cell + 10},${oy + size * cell + 5}" fill="#0f172a"/>
        <text x="${ox + size * cell + 24}" y="${oy + size * cell + 4}" font-family="Arial,sans-serif" font-size="12" font-weight="700">x</text>
        <line x1="${ox}" y1="${oy + size * cell}" x2="${ox}" y2="${oy - 10}" stroke="#0f172a" stroke-width="2.2"/>
        <polygon points="${ox},${oy - 18} ${ox - 5},${oy - 8} ${ox + 5},${oy - 8}" fill="#0f172a"/>
        <text x="${ox - 14}" y="${oy - 10}" font-family="Arial,sans-serif" font-size="12" font-weight="700">y</text>
      </svg>`;
      return {
        ...base,
        id: uid('wse'),
        type: 'image',
        height: 310,
        title: 'Punkte ins Koordinatensystem eintragen',
        content: 'Zeichne ein und verbinde der Reihe nach: A(1|1) → B(6|1) → C(6|5) → D(1|5) → A. Was entsteht?  Antwort: ______________',
        imageUrl: svgToDataUrl(svg),
        solutionText: 'Ein Rechteck mit Breite 5 und Höhe 4.',
        showPoints: true,
        points: 5,
      };
    },
  },
  {
    id: 'columnCalc',
    category: 'Mathematik & Zahlen',
    label: 'Schriftliches Rechnen (H/Z/E)',
    hint: '4 sauber ausgerichtete Stellenwert-Aufgaben',
    icon: Hash,
    previewNote: 'Erstellt 4 schriftliche Plus-/Minus-Aufgaben mit Übertragszeile.',
    build: (base) => {
      const cells = [
        ['a)  H Z E', '  4 5 8\n+ 2 7 6\n───────\n  _ _ _'],
        ['b)  H Z E', '  8 3 4\n− 3 6 9\n───────\n  _ _ _'],
        ['c)  H Z E', '  3 8 7\n+ 4 4 5\n───────\n  _ _ _'],
        ['d)  H Z E', '  9 0 2\n− 5 4 8\n───────\n  _ _ _'],
      ];
      return {
        ...base,
        id: uid('wse'),
        type: 'table',
        content: '',
        height: 195,
        title: 'Schriftlich addieren & subtrahieren (Stellenwerte beachten!)',
        showPoints: true,
        points: 8,
        tableData: [
          cells.map((c) => c[0]),
          cells.map((c) => c[1]),
        ],
        solutionText: 'a) 734 · b) 465 · c) 832 · d) 354',
      };
    },
  },
  {
    id: 'syllableArcs',
    category: 'Deutsch & Sprache',
    label: 'Silbenbögen-Training',
    hint: 'Wörter weit auseinander zum Schwingen & Markieren',
    icon: PenTool,
    inputLabel: 'Wörter (Komma oder Zeilenumbruch)',
    defaultInput: 'Schmetterling, Fahrrad, Banane, Schokolade, Fenster, Blumenwiese, Kindergarten, Sonnenblume',
    inputRows: 2,
    previewNote: 'Stellt Wörter groß und luftig dar, ideal für Silbenbögen und Königsbuchstaben.',
    build: (base, input) => {
      const words = input
        .split(/[\n,;]+/)
        .map((s) => s.trim())
        .filter(Boolean)
        .slice(0, 12);
      const list = words.length ? words : ['Schmetterling', 'Fahrrad', 'Banane', 'Sonnenblume'];
      return {
        ...base,
        id: uid('wse'),
        type: 'taskBox',
        height: 195,
        title: 'Silben schwingen & Vokale (a, e, i, o, u) einkreisen',
        content:
          'Zeichne unter jedes Wort die Silbenbögen ein und schreibe die Anzahl dahinter:\n\n' +
          list.map((w) => `${w}   [ ___ Silben ]`).join('        '),
        showPoints: true,
        points: list.length,
        fontSize: 13,
      };
    },
  },
  {
    id: 'germanCases',
    category: 'Deutsch & Sprache',
    label: 'Die 4 Fälle (Kasus-Tabelle)',
    hint: 'Nominativ, Genitiv, Dativ & Akkusativ bestimmen',
    icon: Table,
    previewNote: 'Übersichtliche Kasus-Übung mit Fragewörtern & Lösungsbeispielen.',
    build: (base) => ({
      ...base,
      id: uid('wse'),
      type: 'table',
      content: '',
      height: 225,
      title: 'Die 4 Fälle (Kasus) üben — Fragewort & Beispiel einsetzen',
      showPoints: true,
      points: 8,
      tableData: [
        ['Fall (Kasus)', 'Fragewort', 'Markiertes Wort im Satz', 'Bestimmter Fall'],
        ['1. Nominativ', 'Wer oder was?', 'Der Hund bellt laut.', '____________________'],
        ['2. Genitiv', '_________________', 'Das Fell des Hundes ist weich.', '____________________'],
        ['3. Dativ', '_________________', 'Anna gibt dem Hund Wasser.', '____________________'],
        ['4. Akkusativ', '_________________', 'Paul streichelt den Hund.', '____________________'],
      ],
      solutionText: '2. Wessen? · 3. Wem? · 4. Wen oder was? | Fälle: Nominativ, Genitiv, Dativ, Akkusativ',
    }),
  },
  {
    id: 'germanTenses',
    category: 'Deutsch & Sprache',
    label: 'Zeitformen-Tabelle (Deutsch)',
    hint: 'Präsens, Präteritum, Perfekt & Futur I üben',
    icon: BookOpenCheck,
    inputLabel: 'Verben (Komma-getrennt)',
    defaultInput: 'gehen, lesen, schreiben, schwimmen, essen, kaufen',
    inputRows: 2,
    previewNote: 'Erzeugt eine leere Zeitformen-Tabelle in der ich-Form.',
    build: (base, input) => {
      const verbs = input
        .split(/[\n,;]+/)
        .map((s) => s.trim())
        .filter(Boolean)
        .slice(0, 7);
      const list = verbs.length ? verbs : ['gehen', 'lesen', 'schreiben', 'essen', 'kaufen'];
      return {
        ...base,
        id: uid('wse'),
        type: 'table',
        content: '',
        height: 60 + (list.length + 1) * 32,
        title: 'Zeitformen bilden (immer in der „ich“-Form)',
        showPoints: true,
        points: list.length * 3,
        tableData: [
          ['Infinitiv', 'Präsens (jetzt)', 'Präteritum (früher)', 'Perfekt (geschehen)', 'Futur I (Zukunft)'],
          ...list.map((v) => [v, '', '', '', '']),
        ],
      };
    },
  },
  {
    id: 'enReadColour',
    category: 'Englisch & Sprachen',
    label: 'EN: Read & Colour! (SVG)',
    hint: '6 Formen zum Ausmalen nach englischen Anweisungen',
    icon: Palette,
    previewNote: 'Kombiniert englisches Leseverständnis mit Farben & light/dark.',
    build: (base) => {
      const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="640" height="128" viewBox="0 0 640 128">
        <circle cx="62" cy="56" r="34" fill="#fff" stroke="#0f172a" stroke-width="2.2"/>
        <text x="62" y="112" text-anchor="middle" font-family="Arial" font-size="11" font-weight="700">1. circle</text>
        <rect x="132" y="22" width="68" height="68" fill="#fff" stroke="#0f172a" stroke-width="2.2"/>
        <text x="166" y="112" text-anchor="middle" font-family="Arial" font-size="11" font-weight="700">2. square</text>
        <polygon points="270,22 232,90 308,90" fill="#fff" stroke="#0f172a" stroke-width="2.2"/>
        <text x="270" y="112" text-anchor="middle" font-family="Arial" font-size="11" font-weight="700">3. triangle</text>
        <polygon points="374,20 385,46 414,48 392,66 399,94 374,78 349,94 356,66 334,48 363,46" fill="#fff" stroke="#0f172a" stroke-width="2.2"/>
        <text x="374" y="112" text-anchor="middle" font-family="Arial" font-size="11" font-weight="700">4. star</text>
        <path d="M478,90 C442,66 442,30 464,28 C472,28 478,36 478,36 C478,36 484,28 492,28 C514,30 514,66 478,90 Z" fill="#fff" stroke="#0f172a" stroke-width="2.2"/>
        <text x="478" y="112" text-anchor="middle" font-family="Arial" font-size="11" font-weight="700">5. heart</text>
        <polygon points="580,20 614,56 580,92 546,56" fill="#fff" stroke="#0f172a" stroke-width="2.2"/>
        <text x="580" y="112" text-anchor="middle" font-family="Arial" font-size="11" font-weight="700">6. diamond</text>
      </svg>`;
      return {
        ...base,
        id: uid('wse'),
        type: 'image',
        height: 245,
        title: 'Read and colour! (Lies genau und male richtig aus)',
        content:
          '1. Colour the circle light blue.   2. Colour the square dark green.   3. Colour the triangle yellow.\n' +
          '4. Colour the star orange.   5. Colour the heart red or pink.   6. Colour the diamond purple.',
        imageUrl: svgToDataUrl(svg),
        solutionText: '1 hellblau · 2 dunkelgrün · 3 gelb · 4 orange · 5 rot oder rosa · 6 lila',
        showPoints: true,
        points: 6,
      };
    },
  },
  {
    id: 'enTimeClocks',
    category: 'Englisch & Sprachen',
    label: 'EN: What time is it? (SVG)',
    hint: '4 analoge Uhren auf Englisch ablesen',
    icon: Clock,
    previewNote: 'Übt o’clock, quarter past, half past und quarter to.',
    build: (base) => {
      const clocks = [
        { h: 8, m: 0, label: 'a)' },
        { h: 3, m: 15, label: 'b)' },
        { h: 6, m: 30, label: 'c)' },
        { h: 10, m: 45, label: 'd)' },
      ];
      const drawn = clocks
        .map((c, idx) => {
          const cx = 80 + idx * 155;
          const cy = 54;
          const r = 40;
          const mAng = ((c.m / 60) * 360 - 90) * (Math.PI / 180);
          const hAng = (((c.h % 12) + c.m / 60) / 12 * 360 - 90) * (Math.PI / 180);
          const marks = Array.from({ length: 12 }).map((_, k) => {
            const a = ((k * 30 - 90) * Math.PI) / 180;
            return `<line x1="${(cx + Math.cos(a) * (r - 6)).toFixed(1)}" y1="${(cy + Math.sin(a) * (r - 6)).toFixed(1)}" x2="${(cx + Math.cos(a) * (r - 1)).toFixed(1)}" y2="${(cy + Math.sin(a) * (r - 1)).toFixed(1)}" stroke="#0f172a" stroke-width="${k % 3 === 0 ? 2 : 1}"/>`;
          }).join('');
          return `<circle cx="${cx}" cy="${cy}" r="${r}" fill="#fff" stroke="#0f172a" stroke-width="2.2"/>
            ${marks}
            <line x1="${cx}" y1="${cy}" x2="${(cx + Math.cos(hAng) * 20).toFixed(1)}" y2="${(cy + Math.sin(hAng) * 20).toFixed(1)}" stroke="#0f172a" stroke-width="3" stroke-linecap="round"/>
            <line x1="${cx}" y1="${cy}" x2="${(cx + Math.cos(mAng) * 30).toFixed(1)}" y2="${(cy + Math.sin(mAng) * 30).toFixed(1)}" stroke="#0f172a" stroke-width="2" stroke-linecap="round"/>
            <circle cx="${cx}" cy="${cy}" r="2.6" fill="#0f172a"/>
            <text x="${cx}" y="114" text-anchor="middle" font-family="Arial" font-size="11" font-weight="700">${c.label} It is ______________</text>`;
        })
        .join('');
      const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="640" height="126" viewBox="0 0 640 126">${drawn}</svg>`;
      return {
        ...base,
        id: uid('wse'),
        type: 'image',
        height: 220,
        title: 'What time is it? (Write the English time!)',
        content: 'Tipp: o’clock = volle Stunde · quarter past = Viertel nach · half past = halb nach · quarter to = Viertel vor.',
        imageUrl: svgToDataUrl(svg),
        solutionText: 'a) eight o’clock · b) quarter past three · c) half past six · d) quarter to eleven',
        showPoints: true,
        points: 4,
      };
    },
  },
  {
    id: 'enPrepositions',
    category: 'Englisch & Sprachen',
    label: 'EN: in, on, under, next to',
    hint: 'Ortspräpositionen mit Lückensätzen & Lösung',
    icon: Languages,
    previewNote: 'Wichtige englische Ortsangaben direkt mit Beispielen üben.',
    build: (base) => ({
      ...base,
      id: uid('wse'),
      type: 'taskBox',
      height: 205,
      title: 'Prepositions of place: in · on · under · next to · behind',
      content:
        'Setze die richtige englische Präposition ein:\n\n' +
        '1. The books are _____ (in) my school bag.\n' +
        '2. The blue pencil is _____ (auf) the desk.\n' +
        '3. The cat is sleeping _____ (unter) the chair.\n' +
        '4. Lisa is sitting _____ (neben) her best friend Tom.\n' +
        '5. The garden is _____ (hinter) the house.',
      solutionText: '1. in · 2. on · 3. under · 4. next to · 5. behind',
      showPoints: true,
      points: 5,
    }),
  },
  {
    id: 'cutAndSort',
    category: 'Rätsel & Spiele',
    label: 'Ausschneiden, Sortieren & Kleben',
    hint: '2 Klebespalten + 8 Schneidekärtchen unten',
    icon: Scissors,
    inputLabel: 'Überschriften & Begriffe (Zeile 1: Kategorie A|B, danach je Zeile Wort)',
    defaultInput: 'Nomen|Verben\nHund\nlachen\nSchule\nschwimmen\nApfel\nschreiben\nFahrrad\nsingen',
    inputRows: 6,
    previewNote: 'Erstellt eine Klebetabelle plus 8 gestrichelte Kärtchen zum Ausschneiden.',
    build: (base, input) => {
      const lines = input.split('\n').map((l) => l.trim()).filter(Boolean);
      const cats = (lines[0] || 'Gruppe A|Gruppe B').split('|').map((s) => s.trim());
      const words = lines.slice(1, 9);
      while (words.length < 8) words.push('Begriff');
      return {
        ...base,
        id: uid('wse'),
        type: 'table',
        content: '',
        height: 265,
        title: `Ausschneiden & richtig einkleben: ${cats[0] || 'A'} vs. ${cats[1] || 'B'}`,
        showPoints: true,
        points: 8,
        tableData: [
          [cats[0] || 'Gruppe A', cats[1] || 'Gruppe B'],
          ['\n\n\n', '\n\n\n'],
          ['✂ ' + words[0], '✂ ' + words[1]],
          ['✂ ' + words[2], '✂ ' + words[3]],
          ['✂ ' + words[4], '✂ ' + words[5]],
          ['✂ ' + words[6], '✂ ' + words[7]],
        ],
      };
    },
  },
  {
    id: 'magicSquare',
    category: 'Rätsel & Spiele',
    label: 'Magisches Quadrat (3×3)',
    hint: 'Jede Zeile, Spalte & Diagonale ergibt 15!',
    icon: Grid2x2,
    previewNote: 'Beliebte Knobelaufgabe für schnelle Rechner mit Lösung.',
    build: (base) => {
      const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="380" height="170" viewBox="0 0 380 170">
        <g transform="translate(20,16)">
          <rect x="0" y="0" width="138" height="138" fill="#fff" stroke="#0f172a" stroke-width="2.4"/>
          <line x1="46" y1="0" x2="46" y2="138" stroke="#0f172a" stroke-width="1.6"/>
          <line x1="92" y1="0" x2="92" y2="138" stroke="#0f172a" stroke-width="1.6"/>
          <line x1="0" y1="46" x2="138" y2="46" stroke="#0f172a" stroke-width="1.6"/>
          <line x1="0" y1="92" x2="138" y2="92" stroke="#0f172a" stroke-width="1.6"/>
          <text x="23" y="30" text-anchor="middle" font-family="Arial" font-size="20" font-weight="700">8</text>
          <text x="115" y="30" text-anchor="middle" font-family="Arial" font-size="20" font-weight="700">6</text>
          <text x="69" y="76" text-anchor="middle" font-family="Arial" font-size="20" font-weight="700">5</text>
          <text x="23" y="122" text-anchor="middle" font-family="Arial" font-size="20" font-weight="700">4</text>
        </g>
        <g transform="translate(205,16)">
          <rect x="0" y="0" width="138" height="138" fill="#fff" stroke="#0f172a" stroke-width="2.4"/>
          <line x1="46" y1="0" x2="46" y2="138" stroke="#0f172a" stroke-width="1.6"/>
          <line x1="92" y1="0" x2="92" y2="138" stroke="#0f172a" stroke-width="1.6"/>
          <line x1="0" y1="46" x2="138" y2="46" stroke="#0f172a" stroke-width="1.6"/>
          <line x1="0" y1="92" x2="138" y2="92" stroke="#0f172a" stroke-width="1.6"/>
          <text x="69" y="30" text-anchor="middle" font-family="Arial" font-size="20" font-weight="700">9</text>
          <text x="23" y="76" text-anchor="middle" font-family="Arial" font-size="20" font-weight="700">7</text>
          <text x="115" y="76" text-anchor="middle" font-family="Arial" font-size="20" font-weight="700">3</text>
          <text x="69" y="122" text-anchor="middle" font-family="Arial" font-size="20" font-weight="700">1</text>
        </g>
        <text x="89" y="166" text-anchor="middle" font-family="Arial" font-size="11" font-weight="700">Quadrat A (Summe = 15)</text>
        <text x="274" y="166" text-anchor="middle" font-family="Arial" font-size="11" font-weight="700">Quadrat B (Summe = 15)</text>
      </svg>`;
      return {
        ...base,
        id: uid('wse'),
        type: 'image',
        height: 255,
        title: 'Magisches Quadrat: Nutze die Zahlen 1 bis 9 (jede nur 1×!)',
        content: 'In jeder Zeile, jeder Spalte und jeder Diagonale muss die Summe genau 15 ergeben.',
        imageUrl: svgToDataUrl(svg),
        solutionText: 'A: [8,1,6 / 3,5,7 / 4,9,2] · B: [2,9,4 / 7,5,3 / 6,1,8]',
        showPoints: true,
        points: 6,
      };
    },
  },
  {
    id: 'comicStrip',
    category: 'Struktur & Methode',
    label: 'Comic- & Bildergeschichte (6 Felder)',
    hint: 'Zeichenkästen + Textzeilen für kreative Geschichten',
    icon: Shapes,
    inputLabel: 'Thema / Titel (optional)',
    defaultInput: 'Zeichne und erzähle deine Geschichte in 6 Bildern',
    inputRows: 1,
    previewNote: 'Erstellt 6 sauber gerahmte Comic-Kästen mit Schreiblinien.',
    build: (base, input) => ({
      ...base,
      id: uid('wse'),
      type: 'table',
      content: '',
      height: 310,
      title: input.trim() || 'Comic- & Bildergeschichte',
      tableData: [
        ['1. Anfang', '2. Dann passiert…', '3. Oh nein!'],
        ['\n\n\n\n_________________', '\n\n\n\n_________________', '\n\n\n\n_________________'],
        ['4. Eine Idee!', '5. Lösung', '6. Ende'],
        ['\n\n\n\n_________________', '\n\n\n\n_________________', '\n\n\n\n_________________'],
      ],
    }),
  },
  {
    id: 'cornellNotes',
    category: 'Struktur & Methode',
    label: 'Cornell-Notizblatt (Lernstruktur)',
    hint: 'Stichworte links · Notizen rechts · Fazit unten',
    icon: NotebookPen,
    previewNote: 'Beliebte Lernmethode zum übersichtlichen Mitschreiben und Wiederholen.',
    build: (base) => ({
      ...base,
      id: uid('wse'),
      type: 'table',
      content: '',
      height: 295,
      title: 'Mein Lern- & Notizblatt (Cornell-Methode)',
      tableData: [
        ['Schlüsselwörter / Fragen', 'Ausführliche Notizen & Beispiele'],
        ['\n\n\n\n\n\n\n', '\n\n\n\n\n\n\n'],
        ['Zusammenfassung in 2 Sätzen', '___________________________________________________________\n___________________________________________________________'],
      ],
    }),
  },
  {
    id: 'sectionBanner',
    category: 'Bewertung & Orga',
    label: 'Kapitel-Trennbanner (Gestalten)',
    hint: 'Schicker Abschnittstitel mit Niveau, Zeit & Sozialform',
    icon: Sparkles,
    inputLabel: 'Abschnittstitel',
    defaultInput: 'TEIL B · Übung & Anwendung',
    inputRows: 1,
    previewNote: 'Ideal zum übersichtlichen Gliedern langer Arbeitsblätter.',
    build: (base, input) => ({
      ...base,
      id: uid('wse'),
      type: 'infoBox',
      height: 78,
      title: input.trim() || 'TEIL B · Übung & Anwendung',
      content: 'Niveau:  ☐ ★ Basis   ☐ ★★ Mittel   ☐ ★★★ Profi      ·      Sozialform:  ☐ allein   ☐ Partner   ☐ Gruppe      ·      Zeit: ____ Min.',
      bgColor: '#f1f5f9',
      borderColor: '#0f172a',
      borderWidth: 2,
      borderRadius: 10,
      fontSize: 10,
    }),
  },
];
