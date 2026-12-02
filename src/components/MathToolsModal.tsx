import React, { useMemo, useState } from 'react';
import { X, Calculator, Compass, Sigma, LineChart, Check, Copy, Plus } from 'lucide-react';
import { MathFormula } from './MathFormula';

export interface MathInsertPayload {
  kind: 'latex' | 'svgImage' | 'exerciseText';
  latex?: string;
  dataUrl?: string;
  text?: string;
  label: string;
}

interface MathToolsModalProps {
  open: boolean;
  onClose: () => void;
  onInsert: (payload: MathInsertPayload) => void;
}

const FORMULA_SNIPPETS: { label: string; latex: string }[] = [
  { label: 'Bruch', latex: '\\frac{a}{b}' },
  { label: 'Potenz', latex: 'x^{n}' },
  { label: 'Wurzel', latex: '\\sqrt{x}' },
  { label: 'n-te Wurzel', latex: '\\sqrt[n]{x}' },
  { label: 'pq-Formel', latex: 'x_{1,2} = -\\frac{p}{2} \\pm \\sqrt{\\left(\\frac{p}{2}\\right)^2 - q}' },
  { label: 'Pythagoras', latex: 'a^2 + b^2 = c^2' },
  { label: 'Lineare Funktion', latex: 'f(x) = m \\cdot x + b' },
  { label: 'Integral', latex: '\\int_{a}^{b} f(x)\\,dx' },
  { label: 'Summe', latex: '\\sum_{i=1}^{n} x_i' },
  { label: 'Vektor', latex: '\\vec{v} = \\begin{pmatrix} x \\\\ y \\end{pmatrix}' },
  { label: 'Prozent', latex: 'W = G \\cdot \\frac{p}{100}' },
  { label: 'Ungleichung', latex: 'a \\le b \\neq c \\ge d' },
];

const MATH_SYMBOLS = ['±', '·', '÷', '≠', '≤', '≥', '≈', '∞', 'π', 'α', 'β', 'γ', 'Δ', '°', '∠', '⊥', '∥', '∈', '∉', 'ℕ', 'ℤ', 'ℚ', 'ℝ'];

function buildCoordinateSvg(fnExpr: string, range: number, showGrid: boolean): string {
  const size = 400;
  const pad = 24;
  const inner = size - pad * 2;
  const toPx = (x: number) => pad + ((x + range) / (2 * range)) * inner;
  const toPy = (y: number) => pad + ((range - y) / (2 * range)) * inner;

  const gridLines: string[] = [];
  for (let i = -range; i <= range; i++) {
    const px = toPx(i);
    const py = toPy(i);
    if (showGrid) {
      gridLines.push(`<line x1="${px}" y1="${pad}" x2="${px}" y2="${size - pad}" stroke="#e2e8f0" stroke-width="1"/>`);
      gridLines.push(`<line x1="${pad}" y1="${py}" x2="${size - pad}" y2="${py}" stroke="#e2e8f0" stroke-width="1"/>`);
    }
    if (i !== 0 && i % Math.max(1, Math.floor(range / 5)) === 0) {
      gridLines.push(`<line x1="${px}" y1="${toPy(0) - 4}" x2="${px}" y2="${toPy(0) + 4}" stroke="#475569" stroke-width="1.2"/>`);
      gridLines.push(`<text x="${px}" y="${toPy(0) + 16}" font-size="10" fill="#475569" text-anchor="middle" font-family="sans-serif">${i}</text>`);
      gridLines.push(`<line x1="${toPx(0) - 4}" y1="${py}" x2="${toPx(0) + 4}" y2="${py}" stroke="#475569" stroke-width="1.2"/>`);
      gridLines.push(`<text x="${toPx(0) - 8}" y="${py + 3}" font-size="10" fill="#475569" text-anchor="end" font-family="sans-serif">${i}</text>`);
    }
  }

  let pathD = '';
  if (fnExpr.trim()) {
    const safeExpr = fnExpr
      .replace(/,/g, '.')
      .replace(/(\d)(x)/gi, '$1*$2')
      .replace(/\^/g, '**')
      .replace(/\bsin\b/g, 'Math.sin')
      .replace(/\bcos\b/g, 'Math.cos')
      .replace(/\btan\b/g, 'Math.tan')
      .replace(/\bsqrt\b/g, 'Math.sqrt')
      .replace(/\babs\b/g, 'Math.abs');

    let started = false;
    const steps = 160;
    for (let s = 0; s <= steps; s++) {
      const x = -range + (s / steps) * (2 * range);
      try {
        const y = Function('x', `"use strict"; return (${safeExpr});`)(x);
        if (typeof y === 'number' && Number.isFinite(y) && Math.abs(y) <= range * 1.3) {
          const px = toPx(x).toFixed(1);
          const py = toPy(y).toFixed(1);
          pathD += started ? ` L ${px} ${py}` : `M ${px} ${py}`;
          started = true;
        } else {
          started = false;
        }
      } catch {
        started = false;
      }
    }
  }

  const cx = toPx(0);
  const cy = toPy(0);
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 ${size} ${size}">
    <rect width="${size}" height="${size}" fill="#ffffff"/>
    ${gridLines.join('\n')}
    <line x1="${pad}" y1="${cy}" x2="${size - pad}" y2="${cy}" stroke="#0f172a" stroke-width="1.8"/>
    <line x1="${cx}" y1="${size - pad}" x2="${cx}" y2="${pad}" stroke="#0f172a" stroke-width="1.8"/>
    <polygon points="${size - pad},${cy} ${size - pad - 7},${cy - 4} ${size - pad - 7},${cy + 4}" fill="#0f172a"/>
    <polygon points="${cx},${pad} ${cx - 4},${pad + 7} ${cx + 4},${pad + 7}" fill="#0f172a"/>
    <text x="${size - pad - 4}" y="${cy - 8}" font-size="12" font-weight="bold" fill="#0f172a" font-family="sans-serif">x</text>
    <text x="${cx + 10}" y="${pad + 10}" font-size="12" font-weight="bold" fill="#0f172a" font-family="sans-serif">y</text>
    ${pathD ? `<path d="${pathD}" fill="none" stroke="#0071e3" stroke-width="2.5"/>` : ''}
  </svg>`;
}

function buildGeometrySvg(shape: 'rightTriangle' | 'triangle' | 'circle' | 'rectangle', labelA: string, labelB: string, labelC: string): string {
  const w = 360;
  const h = 240;
  let body = '';
  if (shape === 'rightTriangle') {
    body = `
      <polygon points="60,190 290,190 60,50" fill="#eff6ff" stroke="#1e293b" stroke-width="2.2"/>
      <path d="M 60 172 A 18 18 0 0 1 78 190" fill="none" stroke="#1e293b" stroke-width="1.5"/>
      <circle cx="67" cy="183" r="1.8" fill="#1e293b"/>
      <text x="175" y="210" font-size="14" font-family="sans-serif" text-anchor="middle" fill="#0f172a">${labelA}</text>
      <text x="42" y="122" font-size="14" font-family="sans-serif" text-anchor="end" fill="#0f172a">${labelB}</text>
      <text x="190" y="108" font-size="14" font-family="sans-serif" fill="#0071e3" font-weight="bold">${labelC}</text>
    `;
  } else if (shape === 'triangle') {
    body = `
      <polygon points="55,195 305,195 165,45" fill="#f8fafc" stroke="#1e293b" stroke-width="2.2"/>
      <text x="180" y="215" font-size="14" font-family="sans-serif" text-anchor="middle" fill="#0f172a">${labelA}</text>
      <text x="95" y="115" font-size="14" font-family="sans-serif" text-anchor="end" fill="#0f172a">${labelB}</text>
      <text x="245" y="115" font-size="14" font-family="sans-serif" fill="#0f172a">${labelC}</text>
    `;
  } else if (shape === 'circle') {
    body = `
      <circle cx="180" cy="120" r="82" fill="#eff6ff" stroke="#1e293b" stroke-width="2.2"/>
      <circle cx="180" cy="120" r="3" fill="#0f172a"/>
      <line x1="180" y1="120" x2="262" y2="120" stroke="#0071e3" stroke-width="2"/>
      <text x="220" y="112" font-size="14" font-family="sans-serif" text-anchor="middle" fill="#0071e3" font-weight="bold">${labelA}</text>
    `;
  } else {
    body = `
      <rect x="65" y="55" width="230" height="130" fill="#f8fafc" stroke="#1e293b" stroke-width="2.2"/>
      <text x="180" y="206" font-size="14" font-family="sans-serif" text-anchor="middle" fill="#0f172a">${labelA}</text>
      <text x="50" y="124" font-size="14" font-family="sans-serif" text-anchor="end" fill="#0f172a">${labelB}</text>
    `;
  }

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">
    <rect width="${w}" height="${h}" fill="#ffffff"/>
    ${body}
  </svg>`;
}

function svgToDataUrl(svg: string): string {
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
}

export const MathToolsModal: React.FC<MathToolsModalProps> = ({ open, onClose, onInsert }) => {
  const [tab, setTab] = useState<'formula' | 'coords' | 'geometry' | 'exercises'>('formula');
  const [latex, setLatex] = useState('x_{1,2} = -\\frac{p}{2} \\pm \\sqrt{\\left(\\frac{p}{2}\\right)^2 - q}');
  const [copied, setCopied] = useState(false);

  const [fnExpr, setFnExpr] = useState('0.5*x^2 - 2');
  const [coordRange, setCoordRange] = useState(6);
  const [showGrid, setShowGrid] = useState(true);

  const [geoShape, setGeoShape] = useState<'rightTriangle' | 'triangle' | 'circle' | 'rectangle'>('rightTriangle');
  const [geoLabelA, setGeoLabelA] = useState('a = 4 cm');
  const [geoLabelB, setGeoLabelB] = useState('b = 3 cm');
  const [geoLabelC, setGeoLabelC] = useState('c = ?');

  const [exTopic, setExTopic] = useState<'fractions' | 'linear' | 'percent' | 'powers'>('linear');
  const [exCount, setExCount] = useState(6);
  const [generatedExercises, setGeneratedExercises] = useState<string[]>([
    'a) 3x + 5 = 20   [x = 5]',
    'b) 4(x - 2) = 12   [x = 5]',
    'c) 7x - 9 = 2x + 16   [x = 5]',
  ]);

  const coordSvg = useMemo(() => buildCoordinateSvg(fnExpr, coordRange, showGrid), [fnExpr, coordRange, showGrid]);
  const geoSvg = useMemo(() => buildGeometrySvg(geoShape, geoLabelA, geoLabelB, geoLabelC), [geoShape, geoLabelA, geoLabelB, geoLabelC]);

  if (!open) return null;

  const generateExercises = () => {
    const out: string[] = [];
    const letters = 'abcdefghijklmnopqrstuvwxyz';
    for (let i = 0; i < exCount; i++) {
      const lbl = `${letters[i % 26]})`;
      if (exTopic === 'linear') {
        const x = Math.floor(Math.random() * 11) - 3;
        const a = Math.floor(Math.random() * 6) + 2;
        const b = Math.floor(Math.random() * 12) + 1;
        const c = a * x + b;
        out.push(`${lbl} ${a}x + ${b} = ${c}   (Lösung: x = ${x})`);
      } else if (exTopic === 'fractions') {
        const d1 = [2, 3, 4, 5, 6][Math.floor(Math.random() * 5)];
        const d2 = [2, 3, 4, 5, 6][Math.floor(Math.random() * 5)];
        const n1 = Math.floor(Math.random() * (d1 - 1)) + 1;
        const n2 = Math.floor(Math.random() * (d2 - 1)) + 1;
        out.push(`${lbl} ${n1}/${d1} + ${n2}/${d2}`);
      } else if (exTopic === 'percent') {
        const g = (Math.floor(Math.random() * 16) + 4) * 25;
        const p = [10, 15, 20, 25, 30, 40, 50][Math.floor(Math.random() * 7)];
        out.push(`${lbl} Berechne ${p}% von ${g} €   (Lösung: ${(g * p) / 100} €)`);
      } else {
        const base = Math.floor(Math.random() * 9) + 2;
        const exp = Math.floor(Math.random() * 3) + 2;
        out.push(`${lbl} ${base}^${exp} = ${Math.pow(base, exp)}`);
      }
    }
    setGeneratedExercises(out);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 p-4 backdrop-blur-xs">
      <div className="flex max-h-[90vh] w-full max-w-4xl flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl dark:border-slate-800 dark:bg-[#141720]">
        <div className="flex items-center justify-between border-b border-slate-200 px-6 py-4 dark:border-slate-800">
          <div className="flex items-center gap-3">
            <Sigma className="h-5 w-5 text-[var(--accent)]" />
            <h2 className="font-display text-lg font-semibold text-slate-900 dark:text-slate-100">
              Mathematische Werkzeuge
            </h2>
          </div>
          <button
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 hover:text-slate-900 dark:hover:bg-slate-800 dark:hover:text-slate-100"
            aria-label="Schließen"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="flex gap-1 border-b border-slate-200 bg-slate-50 px-6 py-2 dark:border-slate-800 dark:bg-[#0f1219]">
          {[
            { id: 'formula', label: 'Formel-Editor', icon: Sigma },
            { id: 'coords', label: 'Koordinatensystem', icon: LineChart },
            { id: 'geometry', label: 'Geometrische Figuren', icon: Compass },
            { id: 'exercises', label: 'Rechenaufgaben', icon: Calculator },
          ].map((item) => {
            const Icon = item.icon;
            const active = tab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setTab(item.id as typeof tab)}
                className={`flex items-center gap-2 rounded-lg px-3.5 py-2 text-xs font-medium whitespace-nowrap transition-colors ${
                  active
                    ? 'bg-white text-slate-900 shadow-xs dark:bg-slate-800 dark:text-white'
                    : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100'
                }`}
              >
                <Icon className="h-3.5 w-3.5" />
                {item.label}
              </button>
            );
          })}
        </div>

        <div className="flex-1 overflow-y-auto p-6">
          {tab === 'formula' && (
            <div className="space-y-5">
              <div className="rounded-xl border border-slate-200 bg-slate-50 p-6 text-center dark:border-slate-800 dark:bg-slate-900/60">
                <div className="mb-2 text-xs text-slate-500">Live-Vorschau (KaTeX)</div>
                <div className="min-h-14 flex items-center justify-center text-2xl text-slate-900 dark:text-slate-100">
                  <MathFormula latex={latex} displayMode />
                </div>
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-medium text-slate-700 dark:text-slate-300">
                  LaTeX-Formel eingeben
                </label>
                <textarea
                  value={latex}
                  onChange={(e) => setLatex(e.target.value)}
                  rows={2}
                  className="font-mono-tabular w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 outline-none focus:border-[var(--accent)] dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
                />
              </div>

              <div>
                <div className="mb-2 text-xs font-medium text-slate-600 dark:text-slate-400">
                  Bausteine & Vorlagen
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {FORMULA_SNIPPETS.map((s) => (
                    <button
                      key={s.label}
                      onClick={() => setLatex(s.latex)}
                      className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:border-[var(--accent)] hover:text-[var(--accent)] dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
                    >
                      {s.label}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <div className="mb-2 text-xs font-medium text-slate-600 dark:text-slate-400">
                  Mathematische Symbole einfügen
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {MATH_SYMBOLS.map((sym) => (
                    <button
                      key={sym}
                      onClick={() => setLatex((prev) => `${prev} ${sym}`)}
                      className="h-8 min-w-8 rounded-lg border border-slate-200 bg-slate-50 px-2 text-sm text-slate-800 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
                    >
                      {sym}
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex items-center justify-end gap-3 pt-2">
                <button
                  onClick={() => {
                    navigator.clipboard.writeText(latex);
                    setCopied(true);
                    setTimeout(() => setCopied(false), 1500);
                  }}
                  className="flex items-center gap-2 rounded-lg border border-slate-200 px-4 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
                >
                  {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                  {copied ? 'Kopiert' : 'LaTeX kopieren'}
                </button>
                <button
                  onClick={() => {
                    onInsert({ kind: 'latex', latex, label: 'Mathe-Formel' });
                    onClose();
                  }}
                  className="flex items-center gap-2 rounded-lg bg-[var(--accent)] px-4 py-2 text-xs font-medium text-white hover:bg-[var(--accent-hover)]"
                >
                  <Plus className="h-3.5 w-3.5" />
                  In aktuelles Studio einfügen
                </button>
              </div>
            </div>
          )}

          {tab === 'coords' && (
            <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
              <div className="space-y-4">
                <div>
                  <label className="mb-1.5 block text-xs font-medium text-slate-700 dark:text-slate-300">
                    Funktionsgleichung f(x) = (leer lassen für leeres Koordinatensystem)
                  </label>
                  <input
                    type="text"
                    value={fnExpr}
                    onChange={(e) => setFnExpr(e.target.value)}
                    placeholder="z.B. 2*x + 1 oder 0.5*x^2 - 2"
                    className="font-mono-tabular w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-sm text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
                  />
                </div>
                <div>
                  <label className="mb-1.5 block text-xs font-medium text-slate-700 dark:text-slate-300">
                    Achsenbereich: -{coordRange} bis +{coordRange}
                  </label>
                  <input
                    type="range"
                    min={4}
                    max={12}
                    value={coordRange}
                    onChange={(e) => setCoordRange(Number(e.target.value))}
                    className="w-full accent-[var(--accent)]"
                  />
                </div>
                <label className="flex items-center gap-2 text-sm text-slate-700 dark:text-slate-300">
                  <input
                    type="checkbox"
                    checked={showGrid}
                    onChange={(e) => setShowGrid(e.target.checked)}
                    className="rounded accent-[var(--accent)]"
                  />
                  Kariertes Gitternetz anzeigen
                </label>
                <div className="flex flex-wrap gap-2 pt-2">
                  {['2*x - 1', '0.5*x^2 - 2', 'sin(x)*3', ''].map((preset, i) => (
                    <button
                      key={i}
                      onClick={() => setFnExpr(preset)}
                      className="rounded-lg border border-slate-200 px-2.5 py-1 text-xs text-slate-700 hover:border-[var(--accent)] dark:border-slate-700 dark:text-slate-300"
                    >
                      {preset ? `f(x)=${preset}` : 'Leeres System'}
                    </button>
                  ))}
                </div>
                <button
                  onClick={() => {
                    onInsert({
                      kind: 'svgImage',
                      dataUrl: svgToDataUrl(coordSvg),
                      label: fnExpr ? `Koordinatensystem (${fnExpr})` : 'Koordinatensystem',
                    });
                    onClose();
                  }}
                  className="flex w-full items-center justify-center gap-2 rounded-lg bg-[var(--accent)] px-4 py-2.5 text-xs font-medium text-white hover:bg-[var(--accent-hover)]"
                >
                  <Plus className="h-4 w-4" />
                  Koordinatensystem einfügen
                </button>
              </div>
              <div className="flex items-center justify-center rounded-xl border border-slate-200 bg-white p-3 dark:border-slate-700">
                <img
                  src={svgToDataUrl(coordSvg)}
                  alt="Koordinatensystem Vorschau"
                  className="max-h-72 w-auto"
                />
              </div>
            </div>
          )}

          {tab === 'geometry' && (
            <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
              <div className="space-y-4">
                <div>
                  <label className="mb-1.5 block text-xs font-medium text-slate-700 dark:text-slate-300">
                    Geometrische Figur
                  </label>
                  <div className="grid grid-cols-2 gap-2">
                    {[
                      { id: 'rightTriangle', label: 'Rechtwinkliges Dreieck' },
                      { id: 'triangle', label: 'Allgemeines Dreieck' },
                      { id: 'circle', label: 'Kreis mit Radius' },
                      { id: 'rectangle', label: 'Rechteck' },
                    ].map((opt) => (
                      <button
                        key={opt.id}
                        onClick={() => setGeoShape(opt.id as typeof geoShape)}
                        className={`rounded-lg border px-3 py-2 text-xs font-medium transition-colors ${
                          geoShape === opt.id
                            ? 'border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent)]'
                            : 'border-slate-200 text-slate-700 dark:border-slate-700 dark:text-slate-300'
                        }`}
                      >
                        {opt.label}
                      </button>
                    ))}
                  </div>
                </div>
                <div className="grid grid-cols-3 gap-2">
                  <div>
                    <label className="mb-1 block text-xs text-slate-500">Seite / Radius a</label>
                    <input
                      value={geoLabelA}
                      onChange={(e) => setGeoLabelA(e.target.value)}
                      className="w-full rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs dark:border-slate-700 dark:bg-slate-900 dark:text-white"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs text-slate-500">Seite b</label>
                    <input
                      value={geoLabelB}
                      onChange={(e) => setGeoLabelB(e.target.value)}
                      className="w-full rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs dark:border-slate-700 dark:bg-slate-900 dark:text-white"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs text-slate-500">Seite c</label>
                    <input
                      value={geoLabelC}
                      onChange={(e) => setGeoLabelC(e.target.value)}
                      className="w-full rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs dark:border-slate-700 dark:bg-slate-900 dark:text-white"
                    />
                  </div>
                </div>
                <button
                  onClick={() => {
                    onInsert({
                      kind: 'svgImage',
                      dataUrl: svgToDataUrl(geoSvg),
                      label: `Geometrie: ${geoShape}`,
                    });
                    onClose();
                  }}
                  className="flex w-full items-center justify-center gap-2 rounded-lg bg-[var(--accent)] px-4 py-2.5 text-xs font-medium text-white hover:bg-[var(--accent-hover)]"
                >
                  <Plus className="h-4 w-4" />
                  Figur einfügen & in Medien speichern
                </button>
              </div>
              <div className="flex items-center justify-center rounded-xl border border-slate-200 bg-white p-3 dark:border-slate-700">
                <img src={svgToDataUrl(geoSvg)} alt="Geometrie Vorschau" className="max-h-60 w-auto" />
              </div>
            </div>
          )}

          {tab === 'exercises' && (
            <div className="space-y-4">
              <div className="flex flex-wrap items-end gap-3">
                <div>
                  <label className="mb-1 block text-xs font-medium text-slate-600 dark:text-slate-400">
                    Themenbereich
                  </label>
                  <select
                    value={exTopic}
                    onChange={(e) => setExTopic(e.target.value as typeof exTopic)}
                    className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-900 dark:text-white"
                  >
                    <option value="linear">Lineare Gleichungen</option>
                    <option value="fractions">Bruchrechnung</option>
                    <option value="percent">Prozentrechnung</option>
                    <option value="powers">Potenzen</option>
                  </select>
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium text-slate-600 dark:text-slate-400">
                    Anzahl Aufgaben
                  </label>
                  <input
                    type="number"
                    min={2}
                    max={15}
                    value={exCount}
                    onChange={(e) => setExCount(Number(e.target.value))}
                    className="w-24 rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-900 dark:text-white"
                  />
                </div>
                <button
                  onClick={generateExercises}
                  className="rounded-lg border border-slate-200 bg-slate-100 px-4 py-2 text-xs font-medium text-slate-800 hover:bg-slate-200 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
                >
                  Aufgabensatz generieren
                </button>
              </div>
              <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 font-mono-tabular text-sm text-slate-800 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200">
                {generatedExercises.map((line, idx) => (
                  <div key={idx} className="py-1">
                    {line}
                  </div>
                ))}
              </div>
              <div className="flex justify-end">
                <button
                  onClick={() => {
                    onInsert({
                      kind: 'exerciseText',
                      text: generatedExercises.join('\n'),
                      label: 'Rechenaufgaben',
                    });
                    onClose();
                  }}
                  className="flex items-center gap-2 rounded-lg bg-[var(--accent)] px-4 py-2 text-xs font-medium text-white hover:bg-[var(--accent-hover)]"
                >
                  <Plus className="h-4 w-4" />
                  Aufgaben einfügen
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
