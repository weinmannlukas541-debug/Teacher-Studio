import React, { useMemo, useState } from 'react';
import { Calculator, RotateCcw, X, ArrowRight } from 'lucide-react';

interface GradeCalculatorModalProps {
  open: boolean;
  onClose: () => void;
}

type GradeScalePreset = 'sek1' | 'ihk50' | 'mild';

interface ScaleBand {
  grade: number;
  label: string;
  minPct: number;
}

const SCALE_PRESETS: Record<
  GradeScalePreset,
  { name: string; desc: string; bands: ScaleBand[] }
> = {
  sek1: {
    name: 'Standard (4 ab 45%)',
    desc: 'Üblicher Schul-Notenschlüssel Sek I',
    bands: [
      { grade: 1, label: 'Sehr gut', minPct: 87 },
      { grade: 2, label: 'Gut', minPct: 75 },
      { grade: 3, label: 'Befriedigend', minPct: 60 },
      { grade: 4, label: 'Ausreichend', minPct: 45 },
      { grade: 5, label: 'Mangelhaft', minPct: 25 },
      { grade: 6, label: 'Ungenügend', minPct: 0 },
    ],
  },
  ihk50: {
    name: 'Streng (4 ab 50%)',
    desc: 'Bewertung mit Bestehensgrenze 50%',
    bands: [
      { grade: 1, label: 'Sehr gut', minPct: 92 },
      { grade: 2, label: 'Gut', minPct: 81 },
      { grade: 3, label: 'Befriedigend', minPct: 67 },
      { grade: 4, label: 'Ausreichend', minPct: 50 },
      { grade: 5, label: 'Mangelhaft', minPct: 30 },
      { grade: 6, label: 'Ungenügend', minPct: 0 },
    ],
  },
  mild: {
    name: 'Linear (1–6 gleichmäßig)',
    desc: 'Durchgehende lineare Berechnung',
    bands: [
      { grade: 1, label: 'Sehr gut', minPct: 85 },
      { grade: 2, label: 'Gut', minPct: 70 },
      { grade: 3, label: 'Befriedigend', minPct: 55 },
      { grade: 4, label: 'Ausreichend', minPct: 40 },
      { grade: 5, label: 'Mangelhaft', minPct: 20 },
      { grade: 6, label: 'Ungenügend', minPct: 0 },
    ],
  },
};

function parseNum(input: string): number {
  const n = Number(input.trim().replace(',', '.'));
  return Number.isFinite(n) ? n : NaN;
}

function getGradeColor(grade: number): string {
  if (grade < 1.75) return 'text-emerald-600 dark:text-emerald-400';
  if (grade < 2.75) return 'text-sky-600 dark:text-sky-400';
  if (grade < 3.75) return 'text-amber-600 dark:text-amber-400';
  if (grade < 4.5) return 'text-orange-600 dark:text-orange-400';
  return 'text-rose-600 dark:text-rose-400';
}

function getGradeBadgeBg(grade: number): string {
  if (grade < 1.75) return 'bg-emerald-50 border-emerald-200 dark:bg-emerald-950/40 dark:border-emerald-800';
  if (grade < 2.75) return 'bg-sky-50 border-sky-200 dark:bg-sky-950/40 dark:border-sky-800';
  if (grade < 3.75) return 'bg-amber-50 border-amber-200 dark:bg-amber-950/40 dark:border-amber-800';
  if (grade < 4.5) return 'bg-orange-50 border-orange-200 dark:bg-orange-950/40 dark:border-orange-800';
  return 'bg-rose-50 border-rose-200 dark:bg-rose-950/40 dark:border-rose-800';
}

function computeDecimalGrade(pct: number, preset: GradeScalePreset): number {
  const clamped = Math.max(0, Math.min(100, pct));
  if (preset === 'mild') {
    // Classic linear scale: 100% -> 1.0, 0% -> 6.0
    const raw = 6 - (clamped / 100) * 5;
    return Math.max(1, Math.min(6, Math.round(raw * 10) / 10));
  }
  const bands = SCALE_PRESETS[preset].bands;
  // Piecewise linear interpolation so decimal grade matches the selected scale boundaries exactly
  const topAnchors: { pct: number; grade: number }[] = [
    { pct: 100, grade: 1.0 },
    { pct: bands[0].minPct, grade: 1.5 },
    { pct: bands[1].minPct, grade: 2.5 },
    { pct: bands[2].minPct, grade: 3.5 },
    { pct: bands[3].minPct, grade: 4.5 },
    { pct: bands[4].minPct, grade: 5.5 },
    { pct: 0, grade: 6.0 },
  ];
  for (let i = 0; i < topAnchors.length - 1; i++) {
    const hi = topAnchors[i];
    const lo = topAnchors[i + 1];
    if (clamped >= lo.pct && clamped <= hi.pct) {
      const span = hi.pct - lo.pct || 1;
      const t = (hi.pct - clamped) / span;
      const g = hi.grade + t * (lo.grade - hi.grade);
      return Math.max(1, Math.min(6, Math.round(g * 10) / 10));
    }
  }
  return 6.0;
}

function computeWholeGrade(pct: number, preset: GradeScalePreset): ScaleBand {
  const clamped = Math.max(0, Math.min(100, pct));
  const bands = SCALE_PRESETS[preset].bands;
  return bands.find((b) => clamped >= b.minPct) || bands[bands.length - 1];
}

function computeTendency(decimalGrade: number): string {
  const rounded = Math.max(1, Math.min(6, Math.round(decimalGrade)));
  if (rounded === 6) return '6';
  const diff = decimalGrade - rounded;
  if (diff <= -0.18) return `${rounded}+`;
  if (diff >= 0.18) return `${rounded}-`;
  return `${rounded}`;
}

export const GradeCalculatorContent: React.FC<{ compact?: boolean }> = ({ compact = false }) => {
  const [achievedRaw, setAchievedRaw] = useState('18');
  const [totalRaw, setTotalRaw] = useState('25');
  const [mode, setMode] = useState<'decimal' | 'whole'>('decimal');
  const [preset, setPreset] = useState<GradeScalePreset>('sek1');
  const [history, setHistory] = useState<
    { id: string; points: string; total: string; pct: string; displayGrade: string; modeLabel: string }[]
  >([]);

  const achieved = parseNum(achievedRaw);
  const total = parseNum(totalRaw);
  const isValid = !Number.isNaN(achieved) && !Number.isNaN(total) && total > 0 && achieved >= 0;
  const pct = isValid ? (achieved / total) * 100 : 0;

  const result = useMemo(() => {
    if (!isValid) return null;
    const dec = computeDecimalGrade(pct, preset);
    const whole = computeWholeGrade(pct, preset);
    const oberstufePts = Math.max(0, Math.min(15, Math.round((Math.min(100, pct) / 100) * 15)));
    return {
      pct,
      decimal: dec,
      decimalStr: dec.toFixed(1).replace('.', ','),
      whole: whole.grade,
      wholeLabel: whole.label,
      tendency: computeTendency(dec),
      oberstufePts,
    };
  }, [isValid, pct, preset]);

  const adjustPoints = (delta: number) => {
    const base = Number.isNaN(achieved) ? 0 : achieved;
    const next = Math.max(0, Math.round((base + delta) * 2) / 2);
    setAchievedRaw(String(next).replace('.', ','));
  };

  const addToHistory = () => {
    if (!result) return;
    const entry = {
      id: `${Date.now()}`,
      points: achievedRaw.trim(),
      total: totalRaw.trim(),
      pct: `${result.pct.toFixed(1).replace('.', ',')}%`,
      displayGrade: mode === 'decimal' ? result.decimalStr : String(result.whole),
      modeLabel: mode === 'decimal' ? 'Komma' : 'Ganze',
    };
    setHistory((prev) => [entry, ...prev].slice(0, 6));
  };

  const activeBands = SCALE_PRESETS[preset].bands;

  return (
    <div className="space-y-4">
      {/* Input fields */}
      <div className="grid grid-cols-2 gap-3">
        <label className="space-y-1">
          <span className="text-xs font-semibold text-slate-700 dark:text-slate-200">
            Erreichte Punktzahl
          </span>
          <input
            type="text"
            inputMode="decimal"
            value={achievedRaw}
            onChange={(e) => setAchievedRaw(e.target.value)}
            placeholder="z. B. 18,5"
            className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-lg font-bold tabular-nums outline-none transition-colors focus:border-[var(--accent)] dark:border-slate-700 dark:bg-slate-900"
          />
          <div className="flex gap-1 pt-0.5">
            {[-1, -0.5, 0.5, 1].map((d) => (
              <button
                key={d}
                type="button"
                onClick={() => adjustPoints(d)}
                className="flex-1 rounded-lg border border-slate-200 py-1 text-[11px] font-semibold text-slate-600 hover:border-[var(--accent)] hover:text-[var(--accent)] dark:border-slate-700 dark:text-slate-300"
              >
                {d > 0 ? `+${String(d).replace('.', ',')}` : String(d).replace('.', ',')}
              </button>
            ))}
          </div>
        </label>

        <label className="space-y-1">
          <span className="text-xs font-semibold text-slate-700 dark:text-slate-200">
            Gesamtpunktzahl
          </span>
          <input
            type="text"
            inputMode="decimal"
            value={totalRaw}
            onChange={(e) => setTotalRaw(e.target.value)}
            placeholder="z. B. 25"
            className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-lg font-bold tabular-nums outline-none transition-colors focus:border-[var(--accent)] dark:border-slate-700 dark:bg-slate-900"
          />
          <div className="flex gap-1 pt-0.5">
            {[20, 25, 30, 40, 50].map((v) => (
              <button
                key={v}
                type="button"
                onClick={() => setTotalRaw(String(v))}
                className="flex-1 rounded-lg border border-slate-200 py-1 text-[11px] font-semibold text-slate-600 hover:border-[var(--accent)] hover:text-[var(--accent)] dark:border-slate-700 dark:text-slate-300"
              >
                {v}
              </button>
            ))}
          </div>
        </label>
      </div>

      {/* Mode Switch: Kommanote vs Ganze Note */}
      <div className="grid grid-cols-2 gap-2 rounded-xl bg-slate-100 p-1 dark:bg-slate-800/80">
        <button
          type="button"
          onClick={() => setMode('decimal')}
          className={`rounded-lg py-2 text-xs font-bold transition-all ${
            mode === 'decimal'
              ? 'bg-[var(--accent)] text-white shadow-sm'
              : 'text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white'
          }`}
        >
          Kommanote (z. B. 2,3)
        </button>
        <button
          type="button"
          onClick={() => setMode('whole')}
          className={`rounded-lg py-2 text-xs font-bold transition-all ${
            mode === 'whole'
              ? 'bg-[var(--accent)] text-white shadow-sm'
              : 'text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white'
          }`}
        >
          Ganze Note (1 – 6)
        </button>
      </div>

      {/* Live Result Card */}
      {result ? (
        <div
          className={`rounded-2xl border-2 p-5 text-center transition-colors ${getGradeBadgeBg(
            mode === 'decimal' ? result.decimal : result.whole
          )}`}
        >
          <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
            {mode === 'decimal' ? 'Berechnete Kommanote' : 'Berechnete Ganze Note'}
          </div>

          <div
            className={`font-display mt-1 text-5xl font-extrabold tabular-nums ${getGradeColor(
              mode === 'decimal' ? result.decimal : result.whole
            )}`}
          >
            {mode === 'decimal' ? result.decimalStr : result.whole}
          </div>

          <div className="mt-1.5 flex flex-wrap items-center justify-center gap-x-3 gap-y-1 text-xs font-medium text-slate-700 dark:text-slate-300">
            <span>{result.wholeLabel}</span>
            <span>·</span>
            <span className="tabular-nums">{result.pct.toFixed(1).replace('.', ',')} %</span>
            <span>·</span>
            <span>Tendenz: {result.tendency}</span>
            <span>·</span>
            <span>Oberstufe: {result.oberstufePts} P.</span>
          </div>

          <div className="mt-3 flex items-center justify-center gap-2">
            <button
              type="button"
              onClick={addToHistory}
              className="inline-flex items-center gap-1 rounded-lg border border-slate-300 bg-white/90 px-3 py-1 text-[11px] font-semibold text-slate-700 hover:border-[var(--accent)] hover:text-[var(--accent)] dark:border-slate-700 dark:bg-slate-900/70 dark:text-slate-200"
            >
              In Verlauf merken
            </button>
            <button
              type="button"
              onClick={() => setAchievedRaw('')}
              className="inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-[11px] font-medium text-slate-500 hover:text-slate-800 dark:hover:text-slate-200"
            >
              <RotateCcw className="h-3 w-3" />
              Nächste Punktzahl
            </button>
          </div>
        </div>
      ) : (
        <div className="rounded-2xl border border-dashed border-slate-300 p-6 text-center text-xs text-slate-500 dark:border-slate-700">
          Gib oben Punktzahl und Gesamtpunktzahl ein — die Note wird sofort berechnet.
        </div>
      )}

      {/* Scale Preset Selector */}
      <div className="space-y-1.5">
        <div className="text-[11px] font-semibold uppercase tracking-wide text-slate-400">
          Notenschlüssel
        </div>
        <div className="grid grid-cols-3 gap-1.5">
          {(Object.keys(SCALE_PRESETS) as GradeScalePreset[]).map((key) => (
            <button
              key={key}
              type="button"
              onClick={() => setPreset(key)}
              className={`rounded-xl border px-2 py-1.5 text-[11px] font-semibold transition-colors ${
                preset === key
                  ? 'border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent)]'
                  : 'border-slate-200 bg-white text-slate-600 hover:border-slate-300 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300'
              }`}
              title={SCALE_PRESETS[key].desc}
            >
              {SCALE_PRESETS[key].name}
            </button>
          ))}
        </div>
      </div>

      {/* Point Range Table */}
      {!compact && isValid && (
        <div className="overflow-hidden rounded-xl border border-slate-200 dark:border-slate-800">
          <table className="w-full text-xs">
            <thead>
              <tr className="bg-slate-50 text-left text-[11px] text-slate-500 dark:bg-slate-900">
                <th className="px-3 py-1.5 font-semibold">Note</th>
                <th className="px-3 py-1.5 font-semibold">Prozent</th>
                <th className="px-3 py-1.5 text-right font-semibold">Punktebereich (von {totalRaw})</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {activeBands.map((band, i) => {
                const maxPct = i === 0 ? 100 : activeBands[i - 1].minPct - 0.1;
                const minPts = Math.round(((band.minPct / 100) * total) * 2) / 2;
                const maxPts = i === 0 ? total : Math.max(minPts, Math.round(((maxPct / 100) * total) * 2) / 2 - 0.5);
                const isActiveRow = result?.whole === band.grade;
                return (
                  <tr
                    key={band.grade}
                    className={
                      isActiveRow
                        ? 'bg-[var(--accent-soft)] font-semibold text-slate-900 dark:text-white'
                        : 'bg-white dark:bg-[#141720]'
                    }
                  >
                    <td className="px-3 py-1.5">
                      {band.grade} <span className="font-normal text-slate-500">({band.label})</span>
                    </td>
                    <td className="px-3 py-1.5 tabular-nums text-slate-600 dark:text-slate-300">
                      ab {band.minPct} %
                    </td>
                    <td className="px-3 py-1.5 text-right tabular-nums">
                      {i === activeBands.length - 1
                        ? `bis ${String(maxPts).replace('.', ',')} P.`
                        : `${String(minPts).replace('.', ',')} – ${String(i === 0 ? total : maxPts).replace('.', ',')} P.`}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {/* Session Quick History */}
      {history.length > 0 && (
        <div className="space-y-1.5">
          <div className="text-[11px] font-semibold uppercase tracking-wide text-slate-400">
            Zuletzt berechnet
          </div>
          <div className="flex flex-wrap gap-1.5">
            {history.map((h) => (
              <div
                key={h.id}
                className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 text-[11px] dark:border-slate-700 dark:bg-slate-900"
              >
                <span className="tabular-nums text-slate-600 dark:text-slate-300">
                  {h.points}/{h.total}
                </span>
                <ArrowRight className="h-3 w-3 text-slate-400" />
                <span className="font-bold text-slate-900 dark:text-white">{h.displayGrade}</span>
                <span className="text-[10px] text-slate-400">({h.modeLabel})</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export const GradeCalculatorModal: React.FC<GradeCalculatorModalProps> = ({ open, onClose }) => {
  if (!open) return null;

  return (
    <div
      className="no-print fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4 backdrop-blur-xs"
      onClick={onClose}
    >
      <div
        className="w-full max-w-lg max-h-[92vh] overflow-y-auto rounded-2xl border border-slate-200 bg-white p-5 shadow-2xl dark:border-slate-800 dark:bg-[#141720]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="mb-4 flex items-center justify-between border-b border-slate-100 pb-3 dark:border-slate-800">
          <div className="flex items-center gap-2.5">
            <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-[var(--accent-soft)] text-[var(--accent)]">
              <Calculator className="h-5 w-5" />
            </span>
            <div>
              <h2 className="font-display text-base font-semibold text-slate-900 dark:text-white">
                Notenrechner
              </h2>
              <p className="text-[11px] text-slate-500">
                Punktzahl &amp; Gesamtpunktzahl eingeben — Kommanote oder ganze Note per Klick
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800"
            aria-label="Schließen"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <GradeCalculatorContent />
      </div>
    </div>
  );
};
