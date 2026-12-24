import React, { useMemo, useState } from 'react';
import {
  BookOpen,
  Printer,
  ChevronLeft,
  ChevronRight,
  Eye,
  EyeOff,
  ArrowLeft,
  Search,
  Lightbulb,
  CheckCircle2,
  FileText,
  Droplets,
} from 'lucide-react';
import { BookChapter, BookDiagramKind, LearningBook, MATH_BOOKS } from '../data/mathBooks';
import { LANGUAGE_BOOKS } from '../data/languageBooks';
import { EXTRA_LANGUAGE_BOOKS } from '../data/extraLanguageBooks';
import { SCIENCE_AND_HUMANITIES_BOOKS } from '../data/scienceAndHumanitiesBooks';

const ALL_BOOKS: LearningBook[] = [
  ...MATH_BOOKS,
  ...LANGUAGE_BOOKS,
  ...EXTRA_LANGUAGE_BOOKS,
  ...SCIENCE_AND_HUMANITIES_BOOKS,
];

type SubjectFilter =
  | 'Alle'
  | 'Mathematik'
  | 'Deutsch'
  | 'Englisch'
  | 'Biologie'
  | 'Physik'
  | 'Chemie'
  | 'Geschichte'
  | 'Geografie';
type PrintFormat = 'A4' | 'A5';

interface BooksModuleProps {
  schoolName?: string;
  inkSaver?: boolean;
  onToggleInkSaver?: () => void;
}

function escapeHtml(s: string): string {
  return s
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function getDiagramSvg(kind: BookDiagramKind, accent: string): string {
  const wrap = (inner: string, w = 420, h = 150) =>
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="100%" height="${h}" style="max-width:${w}px;display:block;margin:0 auto">${inner}</svg>`;

  switch (kind) {
    case 'rounding':
      return wrap(`
        <line x1="30" y1="90" x2="390" y2="90" stroke="#334155" stroke-width="2"/>
        ${[0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10]
          .map((n) => {
            const x = 40 + n * 34;
            const col = n < 5 ? '#0284c7' : '#d97706';
            return `<line x1="${x}" y1="80" x2="${x}" y2="100" stroke="${col}" stroke-width="2"/>
              <text x="${x}" y="118" text-anchor="middle" font-size="11" font-weight="600" fill="#0f172a">${4300 + n * 10}</text>`;
          })
          .join('')}
        <text x="108" y="42" text-anchor="middle" font-size="11" font-weight="700" fill="#0284c7">0–4 abrunden (4 300)</text>
        <text x="305" y="42" text-anchor="middle" font-size="11" font-weight="700" fill="#d97706">5–9 aufrunden (4 400)</text>
        <circle cx="278" cy="90" r="6" fill="#dc2626"/>
        <text x="278" y="68" text-anchor="middle" font-size="11" font-weight="700" fill="#dc2626">4 368 ≈ 4 400</text>
      `);
    case 'fractions':
      return wrap(`
        <g transform="translate(95,75)">
          <circle r="48" fill="#f8fafc" stroke="#0f172a" stroke-width="2"/>
          <path d="M 0 0 L 0 -48 A 48 48 0 0 1 0 48 Z" fill="${accent}" fill-opacity="0.75" stroke="#0f172a" stroke-width="1.5"/>
          <text x="0" y="67" text-anchor="middle" font-size="13" font-weight="700" fill="#0f172a">1/2</text>
        </g>
        <text x="165" y="80" font-size="22" font-weight="700" fill="#334155">=</text>
        <g transform="translate(230,75)">
          <circle r="48" fill="#f8fafc" stroke="#0f172a" stroke-width="2"/>
          <path d="M 0 0 L 0 -48 A 48 48 0 0 1 0 48 Z" fill="${accent}" fill-opacity="0.75" stroke="#0f172a" stroke-width="1.5"/>
          <line x1="-48" y1="0" x2="48" y2="0" stroke="#0f172a" stroke-width="1.5"/>
          <text x="0" y="67" text-anchor="middle" font-size="13" font-weight="700" fill="#0f172a">2/4</text>
        </g>
        <text x="298" y="80" font-size="22" font-weight="700" fill="#334155">=</text>
        <g transform="translate(360,75)">
          <circle r="48" fill="#f8fafc" stroke="#0f172a" stroke-width="2"/>
          <path d="M 0 0 L 0 -48 A 48 48 0 0 1 0 48 Z" fill="${accent}" fill-opacity="0.75" stroke="#0f172a" stroke-width="1.5"/>
          <line x1="-48" y1="0" x2="48" y2="0" stroke="#0f172a" stroke-width="1.2"/>
          <line x1="-34" y1="-34" x2="34" y2="34" stroke="#0f172a" stroke-width="1.2"/>
          <line x1="34" y1="-34" x2="-34" y2="34" stroke="#0f172a" stroke-width="1.2"/>
          <text x="0" y="67" text-anchor="middle" font-size="13" font-weight="700" fill="#0f172a">4/8</text>
        </g>
      `);
    case 'decimals':
      return wrap(`
        <rect x="30" y="34" width="360" height="84" rx="6" fill="#f8fafc" stroke="#cbd5e1" stroke-width="1.5"/>
        <line x1="120" y1="34" x2="120" y2="118" stroke="#cbd5e1"/>
        <line x1="210" y1="34" x2="210" y2="118" stroke="${accent}" stroke-width="2.5"/>
        <line x1="300" y1="34" x2="300" y2="118" stroke="#cbd5e1"/>
        <line x1="30" y1="68" x2="390" y2="68" stroke="#cbd5e1"/>
        <text x="75" y="56" text-anchor="middle" font-size="12" font-weight="700" fill="#334155">Zehner (Z)</text>
        <text x="165" y="56" text-anchor="middle" font-size="12" font-weight="700" fill="#334155">Einer (E)</text>
        <text x="255" y="56" text-anchor="middle" font-size="12" font-weight="700" fill="#334155">Zehntel (z)</text>
        <text x="345" y="56" text-anchor="middle" font-size="12" font-weight="700" fill="#334155">Hundertstel (h)</text>
        <text x="75" y="100" text-anchor="middle" font-size="22" font-weight="700" fill="#0f172a">1</text>
        <text x="165" y="100" text-anchor="middle" font-size="22" font-weight="700" fill="#0f172a">2</text>
        <circle cx="210" cy="108" r="3.5" fill="${accent}"/>
        <text x="255" y="100" text-anchor="middle" font-size="22" font-weight="700" fill="#0f172a">4</text>
        <text x="345" y="100" text-anchor="middle" font-size="22" font-weight="700" fill="#0f172a">5</text>
      `);
    case 'angles':
      return wrap(`
        <g transform="translate(20,10)">
          <line x1="20" y1="100" x2="110" y2="100" stroke="#0f172a" stroke-width="2"/>
          <line x1="20" y1="100" x2="88" y2="52" stroke="${accent}" stroke-width="2"/>
          <path d="M 50 100 A 30 30 0 0 0 44 82" fill="none" stroke="${accent}" stroke-width="2"/>
          <text x="65" y="122" text-anchor="middle" font-size="11" font-weight="600" fill="#0f172a">spitz (&lt; 90°)</text>
        </g>
        <g transform="translate(155,10)">
          <line x1="20" y1="100" x2="105" y2="100" stroke="#0f172a" stroke-width="2"/>
          <line x1="20" y1="100" x2="20" y2="28" stroke="${accent}" stroke-width="2"/>
          <path d="M 20 78 A 22 22 0 0 1 42 100" fill="none" stroke="${accent}" stroke-width="2"/>
          <circle cx="27" cy="93" r="2" fill="#0f172a"/>
          <text x="62" y="122" text-anchor="middle" font-size="11" font-weight="600" fill="#0f172a">recht (= 90°)</text>
        </g>
        <g transform="translate(290,10)">
          <line x1="45" y1="100" x2="115" y2="100" stroke="#0f172a" stroke-width="2"/>
          <line x1="45" y1="100" x2="8" y2="48" stroke="${accent}" stroke-width="2"/>
          <path d="M 70 100 A 25 25 0 0 0 30 80" fill="none" stroke="${accent}" stroke-width="2"/>
          <text x="62" y="122" text-anchor="middle" font-size="11" font-weight="600" fill="#0f172a">stumpf (&gt; 90°)</text>
        </g>
      `);
    case 'areaPerimeter':
      return wrap(`
        <rect x="40" y="30" width="150" height="84" fill="${accent}" fill-opacity="0.14" stroke="#0f172a" stroke-width="2"/>
        <text x="115" y="76" text-anchor="middle" font-size="13" font-weight="700" fill="#0f172a">A = a · b</text>
        <text x="115" y="130" text-anchor="middle" font-size="12" font-weight="600" fill="#334155">a</text>
        <text x="27" y="76" text-anchor="middle" font-size="12" font-weight="600" fill="#334155">b</text>
        <polygon points="245,114 385,114 300,28" fill="${accent}" fill-opacity="0.14" stroke="#0f172a" stroke-width="2"/>
        <line x1="300" y1="28" x2="300" y2="114" stroke="${accent}" stroke-width="2" stroke-dasharray="4 3"/>
        <text x="315" y="76" font-size="12" font-weight="700" fill="${accent}">h</text>
        <text x="315" y="132" text-anchor="middle" font-size="12" font-weight="600" fill="#334155">g   (A = g·h : 2)</text>
      `);
    case 'cuboid':
      return wrap(`
        <g transform="translate(115,24)">
          <polygon points="0,35 120,35 120,105 0,105" fill="${accent}" fill-opacity="0.15" stroke="#0f172a" stroke-width="2"/>
          <polygon points="0,35 45,5 165,5 120,35" fill="${accent}" fill-opacity="0.28" stroke="#0f172a" stroke-width="2"/>
          <polygon points="120,35 165,5 165,75 120,105" fill="${accent}" fill-opacity="0.22" stroke="#0f172a" stroke-width="2"/>
          <line x1="0" y1="105" x2="45" y2="75" stroke="#64748b" stroke-width="1.4" stroke-dasharray="4 3"/>
          <line x1="45" y1="75" x2="165" y2="75" stroke="#64748b" stroke-width="1.4" stroke-dasharray="4 3"/>
          <line x1="45" y1="5" x2="45" y2="75" stroke="#64748b" stroke-width="1.4" stroke-dasharray="4 3"/>
          <text x="60" y="122" text-anchor="middle" font-size="12" font-weight="700" fill="#0f172a">a (Länge)</text>
          <text x="155" y="102" font-size="12" font-weight="700" fill="#0f172a">b</text>
          <text x="174" y="45" font-size="12" font-weight="700" fill="#0f172a">c</text>
        </g>
      `, 420, 155);
    case 'numberLineNeg':
      return wrap(`
        <line x1="26" y1="80" x2="394" y2="80" stroke="#0f172a" stroke-width="2"/>
        <polygon points="400,80 390,75 390,85" fill="#0f172a"/>
        ${[-5, -4, -3, -2, -1, 0, 1, 2, 3, 4, 5]
          .map((n) => {
            const x = 44 + (n + 5) * 33;
            return `<line x1="${x}" y1="${n === 0 ? 68 : 73}" x2="${x}" y2="${n === 0 ? 92 : 87}" stroke="${n < 0 ? '#dc2626' : '#0f172a'}" stroke-width="${n === 0 ? 2.5 : 1.6}"/>
              <text x="${x}" y="110" text-anchor="middle" font-size="11" font-weight="700" fill="${n < 0 ? '#dc2626' : '#0f172a'}">${n}</text>`;
          })
          .join('')}
        <path d="M 44 65 Q 176 22 308 65" fill="none" stroke="${accent}" stroke-width="2.2"/>
        <text x="176" y="34" text-anchor="middle" font-size="11" font-weight="700" fill="${accent}">(−5) + 8 = +3</text>
      `);
    case 'terms':
      return wrap(`
        <rect x="30" y="35" width="360" height="80" rx="10" fill="#f8fafc" stroke="#cbd5e1" stroke-width="1.5"/>
        <text x="210" y="70" text-anchor="middle" font-size="19" font-weight="700" fill="#0f172a">
          <tspan fill="${accent}">3</tspan> · (2x − 4)  =  6x − 12
        </text>
        <path d="M 118 48 Q 140 24 162 48" fill="none" stroke="${accent}" stroke-width="1.8"/>
        <path d="M 118 48 Q 160 12 204 48" fill="none" stroke="${accent}" stroke-width="1.8"/>
        <text x="210" y="99" text-anchor="middle" font-size="11" fill="#475569">Faktor vor der Klammer mit jedem Glied darin multiplizieren</text>
      `);
    case 'balance':
      return wrap(`
        <line x1="210" y1="35" x2="210" y2="122" stroke="#0f172a" stroke-width="3"/>
        <line x1="170" y1="122" x2="250" y2="122" stroke="#0f172a" stroke-width="4"/>
        <line x1="90" y1="62" x2="330" y2="62" stroke="#334155" stroke-width="3"/>
        <rect x="65" y="42" width="110" height="32" rx="6" fill="${accent}" fill-opacity="0.16" stroke="${accent}" stroke-width="1.8"/>
        <text x="120" y="63" text-anchor="middle" font-size="13" font-weight="700" fill="#0f172a">3x − 7</text>
        <rect x="245" y="42" width="110" height="32" rx="6" fill="${accent}" fill-opacity="0.16" stroke="${accent}" stroke-width="1.8"/>
        <text x="300" y="63" text-anchor="middle" font-size="13" font-weight="700" fill="#0f172a">11</text>
        <text x="210" y="26" text-anchor="middle" font-size="11" font-weight="700" fill="${accent}">Auf beiden Seiten dasselbe tun (+ 7, dann : 3)</text>
      `);
    case 'percentBar':
      return wrap(`
        <rect x="35" y="48" width="350" height="44" rx="6" fill="#f1f5f9" stroke="#0f172a" stroke-width="1.5"/>
        <rect x="35" y="48" width="87.5" height="44" rx="4" fill="${accent}" fill-opacity="0.82"/>
        <text x="79" y="75" text-anchor="middle" font-size="12" font-weight="700" fill="#ffffff">25 %</text>
        <text x="255" y="75" text-anchor="middle" font-size="12" font-weight="600" fill="#334155">Rest: 75 %</text>
        <text x="35" y="114" font-size="11" fill="#475569">0 %</text>
        <text x="210" y="114" text-anchor="middle" font-size="11" font-weight="700" fill="#0f172a">Grundwert G = 100 %</text>
        <text x="385" y="114" text-anchor="end" font-size="11" fill="#475569">100 %</text>
      `);
    case 'linearGraph':
      return wrap(`
        <g transform="translate(120,8)">
          <rect x="0" y="0" width="180" height="134" fill="#f8fafc" stroke="#e2e8f0"/>
          <line x1="0" y1="90" x2="180" y2="90" stroke="#0f172a" stroke-width="1.5"/>
          <line x1="55" y1="0" x2="55" y2="134" stroke="#0f172a" stroke-width="1.5"/>
          <line x1="20" y1="125" x2="165" y2="28" stroke="${accent}" stroke-width="2.5"/>
          <line x1="55" y1="90" x2="115" y2="90" stroke="#059669" stroke-width="1.8" stroke-dasharray="3 2"/>
          <line x1="115" y1="90" x2="115" y2="61" stroke="#dc2626" stroke-width="1.8" stroke-dasharray="3 2"/>
          <text x="85" y="106" text-anchor="middle" font-size="10" font-weight="700" fill="#059669">+1</text>
          <text x="128" y="79" font-size="10" font-weight="700" fill="#dc2626">m</text>
          <circle cx="55" cy="90" r="4" fill="#d97706"/>
          <text x="45" y="84" text-anchor="end" font-size="10" font-weight="700" fill="#d97706">b</text>
        </g>
      `);
    case 'probTree':
      return wrap(`
        <circle cx="50" cy="75" r="5" fill="#0f172a"/>
        <line x1="50" y1="75" x2="165" y2="40" stroke="#0f172a" stroke-width="1.8"/>
        <line x1="50" y1="75" x2="165" y2="110" stroke="#0f172a" stroke-width="1.8"/>
        <text x="102" y="48" font-size="11" font-weight="700" fill="${accent}">1/2</text>
        <text x="102" y="106" font-size="11" font-weight="700" fill="#475569">1/2</text>
        <text x="175" y="44" font-size="12" font-weight="700" fill="#0f172a">K</text>
        <text x="175" y="114" font-size="12" font-weight="700" fill="#0f172a">Z</text>
        <line x1="194" y1="40" x2="300" y2="20" stroke="#0f172a" stroke-width="1.6"/>
        <line x1="194" y1="40" x2="300" y2="60" stroke="#0f172a" stroke-width="1.6"/>
        <text x="310" y="24" font-size="11" font-weight="700" fill="${accent}">K, K  →  1/2 · 1/2 = 1/4</text>
        <text x="310" y="64" font-size="11" fill="#475569">K, Z  →  1/4</text>
        <line x1="194" y1="110" x2="300" y2="92" stroke="#0f172a" stroke-width="1.6"/>
        <line x1="194" y1="110" x2="300" y2="128" stroke="#0f172a" stroke-width="1.6"/>
        <text x="310" y="96" font-size="11" fill="#475569">Z, K  →  1/4</text>
        <text x="310" y="132" font-size="11" fill="#475569">Z, Z  →  1/4</text>
      `);
    case 'pythagoras':
      return wrap(`
        <g transform="translate(120,18)">
          <polygon points="30,108 170,108 30,22" fill="${accent}" fill-opacity="0.16" stroke="#0f172a" stroke-width="2.2"/>
          <path d="M 30 92 A 16 16 0 0 1 46 108" fill="none" stroke="#0f172a" stroke-width="1.5"/>
          <circle cx="36" cy="102" r="2" fill="#0f172a"/>
          <text x="100" y="126" text-anchor="middle" font-size="13" font-weight="700" fill="#0f172a">b (Kathete)</text>
          <text x="14" y="68" text-anchor="end" font-size="13" font-weight="700" fill="#0f172a">a</text>
          <text x="112" y="56" font-size="13" font-weight="700" fill="${accent}">c (Hypotenuse)</text>
        </g>
      `);
    case 'parabola':
      return wrap(`
        <g transform="translate(120,8)">
          <rect x="0" y="0" width="180" height="134" fill="#f8fafc" stroke="#e2e8f0"/>
          <line x1="0" y1="108" x2="180" y2="108" stroke="#0f172a" stroke-width="1.4"/>
          <line x1="90" y1="0" x2="90" y2="134" stroke="#0f172a" stroke-width="1.4"/>
          <path d="M 34 14 Q 90 198 146 14" fill="none" stroke="${accent}" stroke-width="2.6"/>
          <circle cx="90" cy="106" r="4" fill="#dc2626"/>
          <text x="102" y="122" font-size="10" font-weight="700" fill="#dc2626">S(d | e)</text>
        </g>
      `);
    case 'pq':
      return wrap(`
        <rect x="35" y="28" width="350" height="92" rx="10" fill="#f8fafc" stroke="#cbd5e1" stroke-width="1.5"/>
        <text x="210" y="62" text-anchor="middle" font-size="17" font-weight="700" fill="#0f172a">
          x₁,₂ = −(p/2) ± √((p/2)² − q)
        </text>
        <text x="210" y="90" text-anchor="middle" font-size="11.5" fill="#334155">D &gt; 0 → 2 Lösungen  ·  D = 0 → 1 Lösung  ·  D &lt; 0 → keine Lösung</text>
      `);
    case 'trigTriangle':
      return wrap(`
        <g transform="translate(105,14)">
          <polygon points="20,110 195,110 195,22" fill="${accent}" fill-opacity="0.14" stroke="#0f172a" stroke-width="2.2"/>
          <path d="M 55 110 A 35 35 0 0 0 49 95" fill="none" stroke="${accent}" stroke-width="2"/>
          <text x="64" y="103" font-size="12" font-weight="700" fill="${accent}">α</text>
          <text x="108" y="128" text-anchor="middle" font-size="11.5" font-weight="700" fill="#0f172a">Ankathete (A)</text>
          <text x="204" y="69" font-size="11.5" font-weight="700" fill="#0f172a">Gegenk. (G)</text>
          <text x="95" y="55" font-size="11.5" font-weight="700" fill="${accent}" text-anchor="middle">Hypotenuse (H)</text>
        </g>
      `);
    case 'cylinder':
      return wrap(`
        <g transform="translate(135,14)">
          <ellipse cx="75" cy="22" rx="46" ry="13" fill="${accent}" fill-opacity="0.28" stroke="#0f172a" stroke-width="2"/>
          <line x1="29" y1="22" x2="29" y2="108" stroke="#0f172a" stroke-width="2"/>
          <line x1="121" y1="22" x2="121" y2="108" stroke="#0f172a" stroke-width="2"/>
          <path d="M 29 108 A 46 13 0 0 0 121 108" fill="none" stroke="#0f172a" stroke-width="2"/>
          <path d="M 29 108 A 46 13 0 0 1 121 108" fill="none" stroke="#64748b" stroke-width="1.3" stroke-dasharray="4 3"/>
          <line x1="75" y1="22" x2="121" y2="22" stroke="${accent}" stroke-width="2"/>
          <text x="98" y="17" text-anchor="middle" font-size="11" font-weight="700" fill="${accent}">r</text>
          <text x="132" y="68" font-size="12" font-weight="700" fill="#0f172a">h</text>
        </g>
      `);
  }
}

function renderChapterPrintHtml(
  book: LearningBook,
  chapter: BookChapter,
  pageNumber: number,
  includeSolutions: boolean,
  inkSaver: boolean
): string {
  const diagramAccent = inkSaver ? '#0f172a' : book.accentHex;
  const diagramHtml = chapter.diagram
    ? `<div class="diagram">${getDiagramSvg(chapter.diagram, diagramAccent)}</div>`
    : '';

  const examplesHtml = chapter.examples
    .map(
      (ex, i) => `
      <div class="example">
        <div class="ex-title">Beispiel ${i + 1}: ${escapeHtml(ex.title)}</div>
        <div class="ex-task"><strong>Aufgabe:</strong> ${escapeHtml(ex.task)}</div>
        <ol class="steps">${ex.steps.map((s) => `<li>${escapeHtml(s)}</li>`).join('')}</ol>
        <div class="ex-result">Ergebnis: ${escapeHtml(ex.result)}</div>
      </div>`
    )
    .join('');

  const exercisesHtml = chapter.exercises
    .map(
      (ex) => `
      <div class="exercise">
        <div class="exo-head"><strong>${escapeHtml(ex.label)}</strong> <span>(${escapeHtml(ex.level)})</span> ${escapeHtml(ex.prompt)}</div>
        ${includeSolutions ? `<div class="sol"><strong>Lösung:</strong> ${escapeHtml(ex.solution)}</div>` : ''}
      </div>`
    )
    .join('');

  return `
  <section class="page">
    <header class="page-head">
      <span>${escapeHtml(book.title)}</span>
      <span>Kapitel ${chapter.number} · Seite ${pageNumber}</span>
    </header>
    <div class="kicker">Kapitel ${chapter.number} · ca. ${chapter.estimatedMinutes} Min.</div>
    <h1>${escapeHtml(chapter.title)}</h1>
    <p class="subtitle">${escapeHtml(chapter.subtitle)}</p>

    <h2>Erklärung</h2>
    ${chapter.explanation.map((p) => `<p class="body">${escapeHtml(p)}</p>`).join('')}

    <div class="rule">
      <div class="rule-title">${escapeHtml(chapter.keyRule.heading)}</div>
      <p>${escapeHtml(chapter.keyRule.text)}</p>
      ${chapter.keyRule.formula ? `<div class="formula">${escapeHtml(chapter.keyRule.formula)}</div>` : ''}
    </div>

    ${diagramHtml}
    ${chapter.tip ? `<div class="tip"><strong>Tipp:</strong> ${escapeHtml(chapter.tip)}</div>` : ''}

    <h2>${book.subject === 'Mathematik' ? 'Beispiele mit Rechenweg' : 'Beispiele'}</h2>
    ${examplesHtml}

    <h2>Aufgaben fürs Heft</h2>
    <p class="book-note">Bearbeite die Aufgaben in deinem eigenen Heft – dieses Buch ist nicht zum Reinschreiben gedacht.</p>
    ${exercisesHtml}

    <footer class="page-foot">
      <span>${escapeHtml(book.subject)}-Lernbuch · ${escapeHtml(book.gradeRange)}</span>
      <span>Seite ${pageNumber}</span>
    </footer>
  </section>`;
}

function openBookPrintWindow(
  htmlContent: string,
  title: string,
  accentHex: string,
  options?: { inkSaver?: boolean; printFormat?: PrintFormat }
) {
  const inkSaver = options?.inkSaver ?? false;
  const isA5 = options?.printFormat === 'A5';
  const accent = inkSaver ? '#0f172a' : accentHex;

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
  doc.write(`<!doctype html><html lang="de"><head><meta charset="utf-8"/><title>${escapeHtml(title)}</title>
<style>
  @page { size: ${isA5 ? 'A5 portrait' : 'A4 portrait'}; margin: ${isA5 ? '10mm 11mm' : '14mm 16mm'}; }
  * { box-sizing: border-box; }
  body { margin: 0; font-family: "Plus Jakarta Sans", Arial, sans-serif; color: #0f172a; font-size: ${isA5 ? '8.5pt' : '10.5pt'}; line-height: ${isA5 ? '1.38' : '1.45'}; background: #fff; }
  .page { page-break-after: always; display: flex; flex-direction: column; min-height: ${isA5 ? '186mm' : '265mm'}; }
  .page:last-child { page-break-after: auto; }
  .cover { justify-content: space-between; border: 2px solid ${accent}; padding: ${isA5 ? '11mm 9mm' : '18mm 14mm'}; border-radius: 4mm; background: #fff; }
  .cover-tag { color: ${accent}; font-weight: 700; font-size: ${isA5 ? '9.5pt' : '12pt'}; letter-spacing: 0.04em; text-transform: uppercase; }
  .cover h1 { font-size: ${isA5 ? '20pt' : '30pt'}; margin: ${isA5 ? '5mm 0 3mm' : '8mm 0 4mm'}; line-height: 1.15; }
  .cover p { font-size: ${isA5 ? '9.5pt' : '13pt'}; color: #334155; }
  .toc { margin-top: ${isA5 ? '6mm' : '12mm'}; border-top: 1.5px solid #cbd5e1; padding-top: ${isA5 ? '4mm' : '6mm'}; }
  .toc h2 { margin: 0 0 ${isA5 ? '2.5mm' : '4mm'}; font-size: ${isA5 ? '10.5pt' : '13pt'}; }
  .toc-row { display: flex; justify-content: space-between; padding: ${isA5 ? '1.6mm 0' : '2.5mm 0'}; border-bottom: 1px dotted #cbd5e1; font-size: ${isA5 ? '8.5pt' : '11pt'}; }
  .page-head { display: flex; justify-content: space-between; font-size: ${isA5 ? '7pt' : '8.5pt'}; color: #475569; border-bottom: 1px solid #cbd5e1; padding-bottom: 2mm; margin-bottom: ${isA5 ? '3mm' : '5mm'}; }
  .page-foot { margin-top: auto; display: flex; justify-content: space-between; font-size: ${isA5 ? '7pt' : '8.5pt'}; color: #475569; border-top: 1px solid #cbd5e1; padding-top: 2mm; }
  .kicker { font-size: ${isA5 ? '7.5pt' : '9pt'}; font-weight: 700; color: ${accent}; margin-bottom: 1mm; }
  h1 { font-size: ${isA5 ? '14.5pt' : '20pt'}; margin: 0 0 1mm; color: #0f172a; }
  .subtitle { margin: 0 0 ${isA5 ? '2.5mm' : '4mm'}; font-size: ${isA5 ? '8.5pt' : '10.5pt'}; color: #475569; }
  h2 { font-size: ${isA5 ? '9.8pt' : '12pt'}; margin: ${isA5 ? '3mm 0 1.5mm' : '4.5mm 0 2mm'}; color: #0f172a; border-bottom: 1px solid #cbd5e1; padding-bottom: 0.8mm; }
  p.body { margin: 0 0 ${isA5 ? '1.8mm' : '2.5mm'}; font-size: ${isA5 ? '8.1pt' : '9.8pt'}; }
  .rule { background: ${inkSaver ? '#fff' : '#f8fafc'}; border: 1.5px solid ${accent}; border-radius: 2mm; padding: ${isA5 ? '2.5mm 3mm' : '3.5mm 4.5mm'}; margin: ${isA5 ? '2.5mm 0' : '3.5mm 0'}; }
  .rule-title { font-weight: 700; font-size: ${isA5 ? '8.2pt' : '10pt'}; color: ${accent}; margin-bottom: 0.8mm; }
  .rule p { margin: 0; font-size: ${isA5 ? '7.9pt' : '9.5pt'}; }
  .formula { margin-top: 1.5mm; font-family: "JetBrains Mono", monospace; font-size: ${isA5 ? '7.9pt' : '9.5pt'}; font-weight: 700; background: #fff; padding: 1.2mm 2.5mm; border-radius: 1.5mm; border: 1px solid ${inkSaver ? '#0f172a' : '#e2e8f0'}; display: inline-block; }
  .diagram { margin: ${isA5 ? '2mm 0' : '3mm 0'}; padding: 2mm; border: 1px solid ${inkSaver ? '#94a3b8' : '#e2e8f0'}; border-radius: 2mm; background: #fff; }
  .tip { background: ${inkSaver ? '#fff' : '#fffbeb'}; border: 1px ${inkSaver ? 'dashed #0f172a' : 'solid #fcd34d'}; border-radius: 2mm; padding: ${isA5 ? '1.8mm 2.5mm' : '2.5mm 3.5mm'}; font-size: ${isA5 ? '7.6pt' : '9.2pt'}; margin: 2mm 0; }
  .example { background: ${inkSaver ? '#fff' : '#f8fafc'}; border: 1px solid ${inkSaver ? '#64748b' : '#e2e8f0'}; border-radius: 2mm; padding: ${isA5 ? '2mm 3mm' : '3mm 4mm'}; margin-bottom: ${isA5 ? '2mm' : '3mm'}; page-break-inside: avoid; }
  .ex-title { font-weight: 700; font-size: ${isA5 ? '8.1pt' : '9.8pt'}; color: ${accent}; }
  .ex-task { font-size: ${isA5 ? '7.9pt' : '9.5pt'}; margin: 0.8mm 0; }
  .steps { margin: 0.8mm 0; padding-left: 4.5mm; font-size: ${isA5 ? '7.7pt' : '9.3pt'}; }
  .ex-result { font-weight: 700; font-size: ${isA5 ? '7.9pt' : '9.5pt'}; margin-top: 1mm; color: #0f172a; }
  .exercise { margin-bottom: ${isA5 ? '2.2mm' : '3.2mm'}; page-break-inside: avoid; font-size: ${isA5 ? '8pt' : '9.7pt'}; }
  .exo-head span { font-size: ${isA5 ? '7.2pt' : '8.5pt'}; color: #475569; }
  .book-note { margin: 0 0 ${isA5 ? '2mm' : '2.6mm'}; font-size: ${isA5 ? '7.2pt' : '8.5pt'}; font-style: italic; color: #64748b; }
  .sol { margin-top: 1mm; padding: 1.2mm 2.2mm; background: ${inkSaver ? '#fff' : '#ecfdf5'}; border: ${inkSaver ? '1px solid #0f172a' : 'none'}; border-radius: 1.5mm; font-size: ${isA5 ? '7.5pt' : '9pt'}; color: ${inkSaver ? '#0f172a' : '#065f46'}; }
  ${inkSaver ? 'svg { filter: grayscale(100%) contrast(1.1); }' : ''}
</style></head><body>${htmlContent}</body></html>`);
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
  }, 180);
}

export const BooksModule: React.FC<BooksModuleProps> = ({
  schoolName = 'Meine Schule',
  inkSaver = false,
  onToggleInkSaver,
}) => {
  const [selectedBookId, setSelectedBookId] = useState<string | null>(null);
  const [chapterIndex, setChapterIndex] = useState(0);
  const [showSolutions, setShowSolutions] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [subjectFilter, setSubjectFilter] = useState<SubjectFilter>('Alle');
  const [printFormat, setPrintFormat] = useState<PrintFormat>('A4');

  const activeBook = useMemo(
    () => (selectedBookId ? ALL_BOOKS.find((b) => b.id === selectedBookId) || null : null),
    [selectedBookId]
  );

  const filteredBooks = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return ALL_BOOKS.filter((b) => {
      if (subjectFilter !== 'Alle' && b.subject !== subjectFilter) return false;
      if (!q) return true;
      return (
        b.title.toLowerCase().includes(q) ||
        b.subject.toLowerCase().includes(q) ||
        b.gradeRange.toLowerCase().includes(q) ||
        b.chapters.some(
          (c) => c.title.toLowerCase().includes(q) || c.subtitle.toLowerCase().includes(q)
        )
      );
    });
  }, [searchQuery, subjectFilter]);

  const formatBookShortTitle = (book: LearningBook) =>
    book.title.replace(/^[^·]+·\s*/, '');

  if (!activeBook) {
    const subjects: SubjectFilter[] = [
      'Alle',
      'Mathematik',
      'Deutsch',
      'Englisch',
      'Biologie',
      'Physik',
      'Chemie',
      'Geschichte',
      'Geografie',
    ];
    return (
      <div className="mx-auto max-w-6xl px-6 py-8">
        <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
          <div>
            <h1 className="font-display text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
              Lernbücher ({ALL_BOOKS.length})
            </h1>
            <p className="mt-1.5 text-sm text-slate-500">
              Reine Lern- und Nachschlagebücher zum Lesen und Drucken (ohne Schreiblinien – Aufgaben werden ins Heft gelöst) als A4-Buch oder A5-Heft.
            </p>
          </div>
          <div className="flex w-full items-center gap-2 sm:w-auto">
            {onToggleInkSaver && (
              <button
                onClick={onToggleInkSaver}
                className={`inline-flex shrink-0 items-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-medium whitespace-nowrap transition-colors ${
                  inkSaver
                    ? 'border-slate-900 bg-slate-900 text-white dark:border-white dark:bg-white dark:text-slate-900'
                    : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50 dark:border-slate-800 dark:bg-[#141720] dark:text-slate-200'
                }`}
                title="Tinten-Spar-Modus umschalten"
              >
                <Droplets className="h-3.5 w-3.5" />
                Tinte sparen
              </button>
            )}
            <div className="flex w-full items-center gap-2 rounded-xl border border-slate-200 bg-white px-3 py-2 sm:w-64 dark:border-slate-800 dark:bg-[#141720]">
              <Search className="h-4 w-4 text-slate-400" />
              <input
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Thema oder Klasse suchen…"
                className="w-full bg-transparent text-xs outline-none dark:text-white"
              />
            </div>
          </div>
        </div>

        {/* Subject Filter Tabs */}
        <div className="mb-6 flex flex-wrap items-center gap-1.5">
          {subjects.map((sub) => {
            const active = subjectFilter === sub;
            const count =
              sub === 'Alle'
                ? ALL_BOOKS.length
                : ALL_BOOKS.filter((b) => b.subject === sub).length;
            return (
              <button
                key={sub}
                onClick={() => setSubjectFilter(sub)}
                className={`inline-flex items-center gap-1.5 rounded-xl border px-3.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
                  active
                    ? 'border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent)]'
                    : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50 dark:border-slate-800 dark:bg-[#141720] dark:text-slate-300 dark:hover:bg-slate-800/60'
                }`}
              >
                <span>{sub}</span>
                <span className="font-mono-tabular text-[11px] opacity-70">{count}</span>
              </button>
            );
          })}
        </div>

        {filteredBooks.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center text-sm text-slate-500 dark:border-slate-700 dark:bg-[#141720]">
            Keine passenden Lernbücher gefunden.
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {filteredBooks.map((book) => (
              <button
                key={book.id}
                onClick={() => {
                  setSelectedBookId(book.id);
                  setChapterIndex(0);
                }}
                className="group flex flex-col justify-between overflow-hidden rounded-2xl border border-slate-200 bg-white text-left transition-all hover:border-slate-300 hover:shadow-md dark:border-slate-800 dark:bg-[#141720]"
              >
                <div>
                  <div
                    className={`px-6 py-6 ${inkSaver ? 'border-b-2 border-slate-900 bg-white text-slate-900' : 'text-white'}`}
                    style={inkSaver ? undefined : { backgroundColor: book.accentHex }}
                  >
                    <div
                      className={`flex items-center justify-between text-xs font-medium ${
                        inkSaver ? 'text-slate-600' : 'text-white/85'
                      }`}
                    >
                      <span>{book.subject} · {book.gradeRange}</span>
                      <span>{book.chapters.length} Kapitel</span>
                    </div>
                    <h2 className="font-display mt-3 text-xl font-bold leading-snug">
                      {formatBookShortTitle(book)}
                    </h2>
                    <p className={`mt-1.5 text-xs ${inkSaver ? 'text-slate-600' : 'text-white/90'}`}>
                      {book.subtitle}
                    </p>
                  </div>

                  <div className="p-5">
                    <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                      {book.coverDescription}
                    </p>
                    <ul className="mt-4 space-y-1.5 border-t border-slate-100 pt-3 text-xs text-slate-700 dark:border-slate-800 dark:text-slate-300">
                      {book.chapters.map((ch) => (
                        <li key={ch.id} className="truncate">
                          <span className="font-mono-tabular mr-1.5 text-slate-400">{ch.number}.</span>
                          {ch.title}
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>

                <div
                  className={`flex items-center justify-between border-t border-slate-100 px-5 py-3.5 text-xs font-semibold dark:border-slate-800 ${
                    inkSaver ? 'text-slate-900 dark:text-white' : 'text-[var(--accent)]'
                  }`}
                >
                  <span>Buch öffnen &amp; drucken</span>
                  <ChevronRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
                </div>
              </button>
            ))}
          </div>
        )}
      </div>
    );
  }

  const chapter = activeBook.chapters[chapterIndex] || activeBook.chapters[0];
  const pageNumber = chapterIndex + 1;
  const totalPages = activeBook.chapters.length;

  const displayAccent = inkSaver ? '#0f172a' : activeBook.accentHex;

  const handlePrintCurrentPage = () => {
    const html = renderChapterPrintHtml(activeBook, chapter, pageNumber, showSolutions, inkSaver);
    openBookPrintWindow(
      html,
      `${activeBook.title} – Seite ${pageNumber} (${printFormat})`,
      activeBook.accentHex,
      { inkSaver, printFormat }
    );
  };

  const handlePrintWholeBook = () => {
    const coverHtml = `
      <section class="page cover">
        <div>
          <div class="cover-tag">${escapeHtml(activeBook.subject)} · ${escapeHtml(activeBook.gradeRange)}</div>
          <h1>${escapeHtml(activeBook.title)}</h1>
          <p>${escapeHtml(activeBook.subtitle)}</p>
          <p style="font-size:${printFormat === 'A5' ? '8.5pt' : '10.5pt'};color:#475569;margin-top:4mm">${escapeHtml(activeBook.coverDescription)}</p>
          <div class="toc">
            <h2>Inhaltsverzeichnis</h2>
            ${activeBook.chapters
              .map(
                (ch, idx) =>
                  `<div class="toc-row"><span>${ch.number}. ${escapeHtml(ch.title)}</span><span>Seite ${idx + 2}</span></div>`
              )
              .join('')}
          </div>
        </div>
        <div style="font-size:${printFormat === 'A5' ? '8pt' : '10pt'};color:#64748b;display:flex;justify-content:space-between;border-top:1px solid #cbd5e1;padding-top:3mm">
          <span>${escapeHtml(schoolName)}</span>
          <span>Reines Lernbuch · Nicht zum Reinschreiben</span>
        </div>
      </section>`;

    const pagesHtml = activeBook.chapters
      .map((ch, idx) => renderChapterPrintHtml(activeBook, ch, idx + 2, showSolutions, inkSaver))
      .join('');

    const solutionAppendix = !showSolutions
      ? `
      <section class="page">
        <header class="page-head">
          <span>${escapeHtml(activeBook.title)}</span>
          <span>Lösungsanhang</span>
        </header>
        <h1>Lösungen zu allen Aufgaben</h1>
        <p class="subtitle">Zum Vergleichen und zur Selbstkontrolle.</p>
        ${activeBook.chapters
          .map(
            (ch) => `
          <div style="margin-bottom:3.5mm;page-break-inside:avoid">
            <h2 style="margin:2mm 0 1.2mm">Kapitel ${ch.number}: ${escapeHtml(ch.title)}</h2>
            ${ch.exercises
              .map(
                (ex) =>
                  `<div style="font-size:${printFormat === 'A5' ? '7.8pt' : '9.3pt'};margin-bottom:1mm"><strong>${escapeHtml(ex.label)}</strong> ${escapeHtml(ex.solution)}</div>`
              )
              .join('')}
          </div>`
          )
          .join('')}
      </section>`
      : '';

    openBookPrintWindow(
      coverHtml + pagesHtml + solutionAppendix,
      `${activeBook.title} (${printFormat})`,
      activeBook.accentHex,
      { inkSaver, printFormat }
    );
  };

  return (
    <div className="flex h-full overflow-hidden">
      {/* Left Table of Contents Sidebar */}
      <aside className="no-print hidden w-72 shrink-0 flex-col border-r border-slate-200 bg-white md:flex dark:border-slate-800 dark:bg-[#141720]">
        <div className="border-b border-slate-200 p-4 dark:border-slate-800">
          <button
            onClick={() => setSelectedBookId(null)}
            className="mb-3 inline-flex items-center gap-1.5 text-xs font-medium text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white"
          >
            <ArrowLeft className="h-3.5 w-3.5" /> Zur Buchübersicht
          </button>
          <div className="text-[11px] font-medium" style={{ color: displayAccent }}>
            {activeBook.subject} · {activeBook.gradeRange}
          </div>
          <h2 className="font-display mt-0.5 text-sm font-bold text-slate-900 dark:text-white">
            {formatBookShortTitle(activeBook)}
          </h2>
        </div>

        <nav className="flex-1 space-y-0.5 overflow-y-auto p-3">
          {activeBook.chapters.map((ch, idx) => {
            const active = idx === chapterIndex;
            return (
              <button
                key={ch.id}
                onClick={() => setChapterIndex(idx)}
                className={`flex w-full items-start gap-2.5 rounded-xl px-3 py-2.5 text-left text-xs transition-colors ${
                  active
                    ? 'bg-[var(--accent-soft)] font-semibold text-slate-900 dark:text-white'
                    : 'text-slate-600 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-800/60'
                }`}
              >
                <span
                  className="font-mono-tabular mt-0.5 shrink-0 font-bold"
                  style={{ color: active ? displayAccent : undefined }}
                >
                  {ch.number}.
                </span>
                <div className="min-w-0">
                  <div className="truncate">{ch.title}</div>
                  <div className="mt-0.5 text-[11px] font-normal text-slate-400">
                    Seite {idx + 1} · {ch.exercises.length} Aufgaben
                  </div>
                </div>
              </button>
            );
          })}
        </nav>

        <div className="space-y-2 border-t border-slate-200 p-4 dark:border-slate-800">
          <button
            onClick={handlePrintWholeBook}
            className="flex w-full items-center justify-center gap-2 rounded-xl border border-slate-200 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
          >
            <BookOpen className="h-3.5 w-3.5" /> Ganzes Buch drucken
          </button>
        </div>
      </aside>

      {/* Main Reader Area */}
      <div className="flex min-w-0 flex-1 flex-col overflow-hidden">
        {/* Reader Toolbar */}
        <div className="no-print flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 bg-white px-4 py-2.5 dark:border-slate-800 dark:bg-[#141720]">
          <div className="flex items-center gap-2">
            <button
              onClick={() => setSelectedBookId(null)}
              className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-medium md:hidden dark:border-slate-700"
            >
              <ArrowLeft className="h-3.5 w-3.5" /> Bücher
            </button>
            <div className="flex items-center gap-1 rounded-lg border border-slate-200 p-0.5 dark:border-slate-700">
              <button
                onClick={() => setChapterIndex((i) => Math.max(0, i - 1))}
                disabled={chapterIndex === 0}
                className="rounded-md p-1.5 text-slate-700 hover:bg-slate-100 disabled:opacity-30 dark:text-slate-200 dark:hover:bg-slate-800"
                title="Vorherige Seite"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
              <span className="font-mono-tabular px-2 text-xs font-semibold text-slate-700 dark:text-slate-200">
                Seite {pageNumber} / {totalPages}
              </span>
              <button
                onClick={() => setChapterIndex((i) => Math.min(totalPages - 1, i + 1))}
                disabled={chapterIndex === totalPages - 1}
                className="rounded-md p-1.5 text-slate-700 hover:bg-slate-100 disabled:opacity-30 dark:text-slate-200 dark:hover:bg-slate-800"
                title="Nächste Seite"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {/* A4 / A5 Print Format Toggle */}
            <div className="inline-flex items-center rounded-lg border border-slate-200 p-0.5 text-[11px] font-semibold dark:border-slate-700">
              <button
                onClick={() => setPrintFormat('A4')}
                className={`rounded-md px-2 py-1 transition-colors ${
                  printFormat === 'A4'
                    ? 'bg-slate-900 text-white dark:bg-white dark:text-slate-900'
                    : 'text-slate-600 hover:text-slate-900 dark:text-slate-300'
                }`}
                title="Normaler A4-Druck"
              >
                A4
              </button>
              <button
                onClick={() => setPrintFormat('A5')}
                className={`rounded-md px-2 py-1 transition-colors whitespace-nowrap ${
                  printFormat === 'A5'
                    ? 'bg-slate-900 text-white dark:bg-white dark:text-slate-900'
                    : 'text-slate-600 hover:text-slate-900 dark:text-slate-300'
                }`}
                title="Kompaktes A5-Heft-Format"
              >
                A5-Heft
              </button>
            </div>

            {onToggleInkSaver && (
              <button
                onClick={onToggleInkSaver}
                className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-medium whitespace-nowrap transition-colors ${
                  inkSaver
                    ? 'border-slate-900 bg-slate-900 text-white dark:border-white dark:bg-white dark:text-slate-900'
                    : 'border-slate-200 text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200'
                }`}
                title="Tinten-Spar-Modus umschalten"
              >
                <Droplets className="h-3.5 w-3.5" />
                Tinte sparen
              </button>
            )}

            <span className="rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 text-[11px] font-medium text-slate-600 dark:border-slate-700 dark:bg-slate-800/60 dark:text-slate-300">
              Reines Lernbuch
            </span>

            <button
              onClick={() => setShowSolutions((v) => !v)}
              className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors ${
                showSolutions
                  ? 'border-emerald-300 bg-emerald-50 text-emerald-800 dark:border-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-300'
                  : 'border-slate-200 text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200'
              }`}
            >
              {showSolutions ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
              {showSolutions ? 'Lösungen verbergen' : 'Lösungen zeigen'}
            </button>

            <button
              onClick={handlePrintCurrentPage}
              className="inline-flex items-center gap-1.5 rounded-lg bg-[var(--accent)] px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-[var(--accent-hover)]"
            >
              <Printer className="h-3.5 w-3.5" /> Seite drucken ({printFormat})
            </button>

            <button
              onClick={handlePrintWholeBook}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 md:hidden dark:border-slate-700 dark:text-slate-200"
            >
              <FileText className="h-3.5 w-3.5" /> Buch
            </button>
          </div>
        </div>

        {/* Textbook Page Canvas */}
        <div className="flex-1 overflow-y-auto bg-[#e9ecf2] p-4 sm:p-8 dark:bg-[#0b0d12]">
          <article
            className={`mx-auto flex flex-col rounded-lg bg-white text-slate-900 shadow-lg transition-all ${
              printFormat === 'A5'
                ? 'min-h-[820px] w-full max-w-[560px] p-6 sm:p-8'
                : 'min-h-[1040px] w-full max-w-[794px] p-8 sm:p-12'
            } ${inkSaver ? 'border-2 border-slate-900' : ''}`}
          >
            {/* Running Header */}
            <header className="mb-6 flex items-center justify-between border-b border-slate-200 pb-2.5 text-[11px] text-slate-500">
              <span>{activeBook.title}</span>
              <span>Kapitel {chapter.number} · Seite {pageNumber} von {totalPages} ({printFormat})</span>
            </header>

            {/* Chapter Title */}
            <div className="text-xs font-semibold" style={{ color: displayAccent }}>
              Kapitel {chapter.number} · ca. {chapter.estimatedMinutes} Minuten
            </div>
            <h1 className="font-display mt-1 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
              {chapter.title}
            </h1>
            <p className="mt-1 text-sm text-slate-500">{chapter.subtitle}</p>

            {/* Explanation */}
            <section className="mt-6">
              <h2 className="border-b border-slate-200 pb-1 text-sm font-bold text-slate-900">
                Erklärung
              </h2>
              <div className="mt-3 space-y-2.5 text-[13.5px] leading-relaxed text-slate-800">
                {chapter.explanation.map((p, i) => (
                  <p key={i}>{p}</p>
                ))}
              </div>
            </section>

            {/* Key Rule Box */}
            <section
              className={`mt-5 rounded-xl border p-4 ${inkSaver ? 'bg-white' : 'bg-slate-50/70'}`}
              style={{ borderColor: displayAccent }}
            >
              <div className="text-xs font-bold" style={{ color: displayAccent }}>
                {chapter.keyRule.heading}
              </div>
              <p className="mt-1 text-[13px] leading-relaxed text-slate-800">
                {chapter.keyRule.text}
              </p>
              {chapter.keyRule.formula && (
                <div className={`mt-2.5 inline-block rounded-lg border bg-white px-3 py-1.5 font-mono text-xs font-bold text-slate-900 ${inkSaver ? 'border-slate-900' : 'border-slate-200'}`}>
                  {chapter.keyRule.formula}
                </div>
              )}
            </section>

            {/* Visual Diagram */}
            {chapter.diagram && (
              <div
                className={`mt-5 rounded-xl border bg-white p-3 ${inkSaver ? 'border-slate-400 grayscale' : 'border-slate-200'}`}
                dangerouslySetInnerHTML={{
                  __html: getDiagramSvg(chapter.diagram, displayAccent),
                }}
              />
            )}

            {/* Study Tip */}
            {chapter.tip && (
              <div
                className={`mt-4 flex items-start gap-2.5 rounded-xl border px-4 py-3 text-xs leading-relaxed ${
                  inkSaver
                    ? 'border-dashed border-slate-900 bg-white text-slate-900'
                    : 'border-amber-200 bg-amber-50/80 text-amber-950'
                }`}
              >
                <Lightbulb className={`mt-0.5 h-4 w-4 shrink-0 ${inkSaver ? 'text-slate-900' : 'text-amber-600'}`} />
                <div>
                  <strong>Tipp:</strong> {chapter.tip}
                </div>
              </div>
            )}

            {/* Worked Examples */}
            <section className="mt-6">
              <h2 className="border-b border-slate-200 pb-1 text-sm font-bold text-slate-900">
                {activeBook.subject === 'Mathematik' ? 'Beispiele mit Rechenweg' : 'Beispiele'}
              </h2>
              <div className="mt-3 space-y-3">
                {chapter.examples.map((ex, i) => (
                  <div
                    key={i}
                    className={`rounded-xl border p-4 text-[13px] ${
                      inkSaver ? 'border-slate-500 bg-white' : 'border-slate-200 bg-slate-50/60'
                    }`}
                  >
                    <div className="font-bold" style={{ color: displayAccent }}>
                      Beispiel {i + 1}: {ex.title}
                    </div>
                    <p className="mt-1 text-slate-800">
                      <strong>Aufgabe:</strong> {ex.task}
                    </p>
                    <ol className="mt-1.5 list-decimal space-y-1 pl-5 text-slate-700">
                      {ex.steps.map((s, si) => (
                        <li key={si}>{s}</li>
                      ))}
                    </ol>
                    <div className="mt-2 font-bold text-slate-900">
                      Ergebnis: {ex.result}
                    </div>
                  </div>
                ))}
              </div>
            </section>

            {/* Practice Exercises */}
            <section className="mt-6 flex-1">
              <h2 className="border-b border-slate-200 pb-1 text-sm font-bold text-slate-900">
                Aufgaben fürs Heft
              </h2>
              <p className="mt-1.5 text-[11px] italic text-slate-500">
                Bearbeite die Aufgaben in deinem eigenen Heft – dieses Buch ist nicht zum Reinschreiben gedacht.
              </p>
              <div className="mt-3 space-y-3 text-[13px]">
                {chapter.exercises.map((ex, i) => (
                  <div key={i} className="space-y-1.5">
                    <div className="leading-relaxed text-slate-900">
                      <span className="font-bold">{ex.label}</span>{' '}
                      <span className="text-[11px] font-medium text-slate-500">
                        ({ex.level})
                      </span>{' '}
                      {ex.prompt}
                    </div>
                    {showSolutions && (
                      <div
                        className={`flex items-start gap-1.5 rounded-lg px-3 py-1.5 text-xs ${
                          inkSaver
                            ? 'border border-slate-900 bg-white text-slate-900'
                            : 'bg-emerald-50 text-emerald-900'
                        }`}
                      >
                        <CheckCircle2 className={`mt-0.5 h-3.5 w-3.5 shrink-0 ${inkSaver ? 'text-slate-900' : 'text-emerald-600'}`} />
                        <span>
                          <strong>Lösung:</strong> {ex.solution}
                        </span>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </section>

            {/* Running Footer */}
            <footer className="mt-10 flex items-center justify-between border-t border-slate-200 pt-3 text-[11px] text-slate-500">
              <span>{schoolName} · {activeBook.subject}-Lernbuch ({activeBook.gradeRange})</span>
              <span className="font-mono-tabular">Seite {pageNumber}</span>
            </footer>
          </article>
        </div>
      </div>
    </div>
  );
};
