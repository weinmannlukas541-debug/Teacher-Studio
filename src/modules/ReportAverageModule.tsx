import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertCircle,
  Award,
  Briefcase,
  Calculator,
  ChevronDown,
  ChevronUp,
  Droplets,
  GraduationCap,
  MapPin,
  Plus,
  Printer,
  RotateCcw,
  ShieldCheck,
  Trash2,
  TrendingUp,
} from 'lucide-react';
import {
  evaluateRealschule,
  filterEligibleCareers,
  GERMAN_STATE_RULES,
  GermanStateCode,
  OfficialCareer,
} from '../data/careerAndStateRules';

interface ReportAverageModuleProps {
  schoolName: string;
  teacherName: string;
  inkSaver: boolean;
  onToggleInkSaver: () => void;
}

type WeightMode = 'equal' | 'mainDouble' | 'custom';
type AverageSource = 'exact' | 'rounded';
type GradeArea = 'written' | 'oral';
type GradeKind =
  | 'Klassenarbeit'
  | 'Test / Kurztest'
  | 'Mündlich'
  | 'Mitarbeit'
  | 'Referat / Vortrag'
  | 'Projekt'
  | 'Hausaufgaben'
  | 'Praxis / Sport'
  | 'Sonstiges';

interface GradeDetailItem {
  id: string;
  kind: GradeKind;
  area: GradeArea;
  gradeInput: string;
  weight: number;
  title: string;
}

interface SubjectRow {
  id: string;
  name: string;
  isMain: boolean;
  customWeight: number;
  writtenShareOverride: number | null; // null = use global writtenShare
  gradesInput: string;
  oralInput: string;
  items: GradeDetailItem[];
  note: string;
}

interface StoredState {
  studentName: string;
  className: string;
  schoolYear: string;
  halfYear: '1. Halbjahr' | '2. Halbjahr (Jahreszeugnis)';
  schoolTitle: string;
  stateCode: GermanStateCode;
  weightMode: WeightMode;
  averageSource: AverageSource;
  splitOralWritten: boolean;
  writtenShare: number;
  includeCareersBackPage: boolean;
  rows: SubjectRow[];
}

const STORAGE_KEY = 'lehrerstudio_zeugnisrechner_v2';

const GRADE_KINDS: { label: GradeKind; defaultArea: GradeArea; defaultWeight: number; short: string }[] = [
  { label: 'Klassenarbeit', defaultArea: 'written', defaultWeight: 2, short: 'KA' },
  { label: 'Test / Kurztest', defaultArea: 'written', defaultWeight: 1, short: 'Test' },
  { label: 'Mündlich', defaultArea: 'oral', defaultWeight: 1, short: 'Mdl.' },
  { label: 'Mitarbeit', defaultArea: 'oral', defaultWeight: 1, short: 'MA' },
  { label: 'Referat / Vortrag', defaultArea: 'oral', defaultWeight: 1, short: 'Ref.' },
  { label: 'Projekt', defaultArea: 'written', defaultWeight: 1, short: 'Proj.' },
  { label: 'Hausaufgaben', defaultArea: 'oral', defaultWeight: 0.5, short: 'HA' },
  { label: 'Praxis / Sport', defaultArea: 'oral', defaultWeight: 1, short: 'Prx.' },
  { label: 'Sonstiges', defaultArea: 'oral', defaultWeight: 1, short: 'Sonst.' },
];

const KIND_SHORT: Record<GradeKind, string> = Object.fromEntries(
  GRADE_KINDS.map((k) => [k.label, k.short])
) as Record<GradeKind, string>;

const DEFAULT_SUBJECTS: SubjectRow[] = [
  {
    id: 's1',
    name: 'Deutsch',
    isMain: true,
    customWeight: 2,
    writtenShareOverride: 60,
    gradesInput: '2',
    oralInput: '',
    items: [
      { id: 'd1', kind: 'Klassenarbeit', area: 'written', gradeInput: '2', weight: 2, title: 'KA 1' },
      { id: 'd2', kind: 'Mündlich', area: 'oral', gradeInput: '2+', weight: 1, title: 'Mitarbeit' },
    ],
    note: '',
  },
  {
    id: 's2',
    name: 'Mathematik',
    isMain: true,
    customWeight: 2,
    writtenShareOverride: 60,
    gradesInput: '2-',
    oralInput: '',
    items: [
      { id: 'm1', kind: 'Klassenarbeit', area: 'written', gradeInput: '2-', weight: 2, title: 'KA 1' },
      { id: 'm2', kind: 'Test / Kurztest', area: 'written', gradeInput: '2', weight: 1, title: 'Test 1' },
    ],
    note: '',
  },
  {
    id: 's3',
    name: 'Englisch',
    isMain: true,
    customWeight: 2,
    writtenShareOverride: 50,
    gradesInput: '1,7',
    oralInput: '',
    items: [],
    note: '',
  },
  { id: 's4', name: 'Biologie', isMain: false, customWeight: 1, writtenShareOverride: null, gradesInput: '2', oralInput: '', items: [], note: '' },
  { id: 's5', name: 'Physik', isMain: false, customWeight: 1, writtenShareOverride: null, gradesInput: '3+', oralInput: '', items: [], note: '' },
  { id: 's6', name: 'Chemie', isMain: false, customWeight: 1, writtenShareOverride: null, gradesInput: '', oralInput: '', items: [], note: '' },
  { id: 's7', name: 'Geschichte', isMain: false, customWeight: 1, writtenShareOverride: null, gradesInput: '2', oralInput: '', items: [], note: '' },
  { id: 's8', name: 'Geografie', isMain: false, customWeight: 1, writtenShareOverride: null, gradesInput: '2', oralInput: '', items: [], note: '' },
  { id: 's9', name: 'Gemeinschaftskunde', isMain: false, customWeight: 1, writtenShareOverride: null, gradesInput: '', oralInput: '', items: [], note: '' },
  { id: 's10', name: 'Kunst', isMain: false, customWeight: 1, writtenShareOverride: null, gradesInput: '1', oralInput: '', items: [], note: '' },
  { id: 's11', name: 'Musik', isMain: false, customWeight: 1, writtenShareOverride: null, gradesInput: '2', oralInput: '', items: [], note: '' },
  { id: 's12', name: 'Sport', isMain: false, customWeight: 1, writtenShareOverride: null, gradesInput: '1', oralInput: '', items: [], note: '' },
  { id: 's13', name: 'Ethik / Religion', isMain: false, customWeight: 1, writtenShareOverride: null, gradesInput: '2', oralInput: '', items: [], note: '' },
];

function makeId(prefix = 'id'): string {
  return `${prefix}_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
}

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function parseSingleGrade(input: string): number | null {
  const cleaned = input.trim();
  if (!cleaned) return null;
  const match = cleaned.match(/^([1-6](?:[.,][0-9]+|[+-])?)$/);
  if (!match) return null;
  const token = match[1];
  if (token.endsWith('+')) {
    const base = parseInt(token[0], 10);
    return Math.max(1.0, Number((base - 0.3).toFixed(2)));
  }
  if (token.endsWith('-')) {
    const base = parseInt(token[0], 10);
    return Math.min(6.0, Number((base + 0.3).toFixed(2)));
  }
  const num = parseFloat(token.replace(',', '.'));
  if (Number.isNaN(num) || num < 1 || num > 6) return null;
  return Number(num.toFixed(2));
}

function parseGermanGrades(input: string): number[] {
  const cleaned = input.replace(/[;/|]+/g, ' ').trim();
  if (!cleaned) return [];
  const matches = cleaned.match(/[1-6](?:[.,][0-9]+|[+-])?/g);
  if (!matches) return [];
  const values: number[] = [];
  for (const token of matches) {
    const v = parseSingleGrade(token);
    if (v !== null) values.push(v);
  }
  return values;
}

function weightedMean(pairs: { val: number; w: number }[]): number | null {
  if (pairs.length === 0) return null;
  const wSum = pairs.reduce((a, p) => a + p.w, 0);
  if (wSum <= 0) return null;
  return pairs.reduce((a, p) => a + p.val * p.w, 0) / wSum;
}

function formatDe(num: number, digits = 2): string {
  return num.toFixed(digits).replace('.', ',');
}

function gradeWord(val: number): string {
  if (val < 1.5) return 'Sehr gut';
  if (val < 2.5) return 'Gut';
  if (val < 3.5) return 'Befriedigend';
  if (val < 4.5) return 'Ausreichend';
  if (val < 5.5) return 'Mangelhaft';
  return 'Ungenügend';
}

function roundGermanGrade(val: number): number {
  return Math.max(1, Math.min(6, Math.round(val)));
}

function openPrintReport(title: string, bodyHtml: string) {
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
    color: #0f172a; background: #fff;
  }
  .zr-page {
    width: 210mm;
    min-height: 297mm;
    height: 297mm;
    padding: 10mm 13mm 9mm;
    display: flex;
    flex-direction: column;
    gap: 3.6mm;
    page-break-after: always;
    overflow: hidden;
  }
  .zr-page:last-child { page-break-after: auto; }
  .zr-head {
    display: flex; justify-content: space-between; align-items: flex-end;
    border-bottom: 2px solid #0f172a; padding-bottom: 2.6mm;
  }
  .zr-title { margin: 0; font-size: 15.5pt; font-weight: 800; letter-spacing: -0.02em; }
  .zr-sub { font-size: 8pt; color: #475569; margin-top: 0.8mm; }
  .zr-school { text-align: right; font-size: 8.2pt; color: #334155; }
  .zr-info {
    display: grid; grid-template-columns: repeat(5, 1fr); gap: 2.5mm;
    border: 1px solid #cbd5e1; border-radius: 5px; padding: 2.2mm 3.2mm; background: #f8fafc;
  }
  .zr-bw .zr-info { background: #fff; border-color: #0f172a; }
  .zr-info-label { font-size: 6.4pt; font-weight: 800; text-transform: uppercase; letter-spacing: 0.08em; color: #64748b; }
  .zr-info-val { font-size: 8.8pt; font-weight: 700; margin-top: 0.4mm; }
  .zr-summary {
    display: grid; grid-template-columns: 1.35fr 1fr 1fr 1.15fr; gap: 2.5mm;
  }
  .zr-hero {
    border: 2px solid #0f172a; border-radius: 7px; padding: 2.6mm 3.6mm; background: #0f172a; color: #fff;
  }
  .zr-bw .zr-hero { background: #fff; color: #0f172a; }
  .zr-hero-label { font-size: 6.8pt; font-weight: 700; text-transform: uppercase; letter-spacing: 0.08em; opacity: 0.85; }
  .zr-hero-val { font-size: 21pt; font-weight: 800; line-height: 1.05; margin-top: 0.6mm; }
  .zr-hero-word { font-size: 8.5pt; font-weight: 700; margin-top: 0.5mm; }
  .zr-stat {
    border: 1px solid #cbd5e1; border-radius: 7px; padding: 2.5mm 3mm; background: #fff;
  }
  .zr-bw .zr-stat { border-color: #0f172a; }
  .zr-stat-label { font-size: 6.5pt; font-weight: 800; text-transform: uppercase; letter-spacing: 0.06em; color: #64748b; }
  .zr-stat-val { font-size: 13pt; font-weight: 800; margin-top: 0.7mm; }
  .zr-stat-sub { font-size: 7pt; color: #475569; margin-top: 0.4mm; line-height: 1.25; }

  .zr-school-box {
    border: 1.5px solid #0f172a; border-radius: 6px; padding: 2.4mm 3.4mm;
    background: #f8fafc;
  }
  .zr-school-box.zr-good { border-color: #047857; background: #ecfdf5; }
  .zr-school-box.zr-border { border-color: #b45309; background: #fffbeb; }
  .zr-bw .zr-school-box { border-color: #0f172a !important; background: #fff !important; }
  .zr-school-title { font-size: 9.2pt; font-weight: 800; margin-bottom: 0.6mm; }
  .zr-school-text { font-size: 7.7pt; line-height: 1.32; color: #1e293b; }

  table.zr-table { width: 100%; border-collapse: collapse; font-size: 7.8pt; }
  table.zr-table th {
    text-align: left; font-size: 6.6pt; text-transform: uppercase; letter-spacing: 0.05em;
    border-bottom: 1.5px solid #0f172a; padding: 1.5mm 1.8mm; color: #334155; background: #f1f5f9;
  }
  .zr-bw table.zr-table th { background: #fff; color: #0f172a; }
  table.zr-table td {
    border-bottom: 1px solid #e2e8f0; padding: 1.35mm 1.8mm; vertical-align: middle; line-height: 1.25;
  }
  table.zr-table tr:nth-child(even) td { background: #f8fafc; }
  .zr-bw table.zr-table tr:nth-child(even) td { background: #fff; }
  .zr-center { text-align: center; }
  .zr-pill {
    display: inline-block; padding: 0.2mm 1.4mm; border-radius: 3px; font-size: 6.2pt; font-weight: 700;
    border: 1px solid #64748b; color: #334155;
  }
  .zr-bw .zr-pill { border-color: #0f172a; color: #0f172a; }
  .zr-final-grade {
    display: inline-flex; align-items: center; justify-content: center;
    min-width: 6.4mm; height: 5.5mm; border-radius: 3px; font-weight: 800; font-size: 8.6pt;
    border: 1.2px solid #0f172a;
  }
  .zr-detail-list { font-size: 7pt; color: #334155; }
  .zr-dist {
    border: 1px solid #cbd5e1; border-radius: 5px; padding: 2.2mm 3.2mm;
  }
  .zr-bw .zr-dist { border-color: #0f172a; }
  .zr-dist-title { font-size: 6.8pt; font-weight: 800; text-transform: uppercase; letter-spacing: 0.08em; color: #334155; margin-bottom: 1.5mm; }
  .zr-dist-grid { display: grid; grid-template-columns: repeat(6, 1fr); gap: 2mm; text-align: center; }
  .zr-dist-cell { border: 1px solid #cbd5e1; border-radius: 4px; padding: 1.2mm 1mm; }
  .zr-bw .zr-dist-cell { border-color: #0f172a; }
  .zr-dist-num { font-size: 11pt; font-weight: 800; }
  .zr-dist-lbl { font-size: 6.6pt; color: #475569; }
  .zr-sign {
    margin-top: auto; padding-top: 5mm; display: grid; grid-template-columns: 1fr 1fr 1fr; gap: 7mm;
  }
  .zr-sign-line { border-top: 1px solid #0f172a; padding-top: 1.2mm; font-size: 7.2pt; color: #475569; }
  .zr-foot {
    border-top: 1px solid #e2e8f0; padding-top: 1.4mm;
    display: flex; justify-content: space-between; font-size: 6.9pt; color: #64748b;
  }

  /* ---- SEITE 2: OFFIZIELLE BERUFE ---- */
  .cb-banner {
    border: 1.4px solid #0f172a; border-radius: 6px; padding: 2.6mm 3.5mm; background: #f8fafc;
    font-size: 7.9pt; line-height: 1.32;
  }
  .zr-bw .cb-banner { background: #fff; }
  .cb-grid {
    display: grid; grid-template-columns: 1fr 1fr; gap: 2.5mm;
    align-content: start;
  }
  .cb-card {
    border: 1px solid #cbd5e1; border-radius: 5px; padding: 2.2mm 2.8mm;
    display: flex; flex-direction: column; gap: 0.7mm;
    page-break-inside: avoid;
  }
  .zr-bw .cb-card { border-color: #0f172a; }
  .cb-card-top { display: flex; justify-content: space-between; align-items: flex-start; gap: 2mm; }
  .cb-job-title { font-size: 8.3pt; font-weight: 800; color: #0f172a; line-height: 1.2; }
  .cb-badge {
    font-size: 6.1pt; font-weight: 700; padding: 0.3mm 1.5mm; border-radius: 3px;
    border: 1px solid #64748b; color: #334155; white-space: nowrap;
  }
  .zr-bw .cb-badge { border-color: #0f172a; color: #0f172a; }
  .cb-meta { font-size: 6.7pt; color: #475569; font-weight: 600; }
  .cb-desc { font-size: 7.1pt; line-height: 1.26; color: #1e293b; }
  .cb-empty {
    border: 1.5px dashed #64748b; border-radius: 7px; padding: 8mm; text-align: center;
    font-size: 9.5pt; color: #334155; line-height: 1.5;
  }
  .cb-note {
    margin-top: auto; border-top: 1px solid #cbd5e1; padding-top: 2mm;
    font-size: 7pt; line-height: 1.3; color: #475569;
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

export const ReportAverageModule: React.FC<ReportAverageModuleProps> = ({
  schoolName,
  teacherName,
  inkSaver,
  onToggleInkSaver,
}) => {
  const [state, setState] = useState<StoredState>(() => {
    const fallback: StoredState = {
      studentName: '',
      className: '',
      schoolYear: '2025/2026',
      halfYear: '1. Halbjahr',
      schoolTitle: schoolName || '',
      stateCode: 'BW',
      weightMode: 'mainDouble',
      averageSource: 'exact',
      splitOralWritten: true,
      writtenShare: 60,
      includeCareersBackPage: true,
      rows: DEFAULT_SUBJECTS,
    };
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return fallback;
      const parsed = JSON.parse(raw) as Partial<StoredState>;
      if (!Array.isArray(parsed.rows) || parsed.rows.length === 0) return fallback;
      return {
        ...fallback,
        ...parsed,
        rows: parsed.rows.map((r) => ({
          ...r,
          writtenShareOverride: r.writtenShareOverride ?? null,
          items: Array.isArray(r.items) ? r.items : [],
        })),
      };
    } catch {
      return fallback;
    }
  });

  const [expandedRowIds, setExpandedRowIds] = useState<string[]>(['s1']);
  const [draftByRow, setDraftByRow] = useState<
    Record<string, { kind: GradeKind; area: GradeArea; gradeInput: string; weight: number; title: string }>
  >({});

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // ignore storage errors
    }
  }, [state]);

  const activeStateRule = useMemo(
    () => GERMAN_STATE_RULES.find((s) => s.code === state.stateCode) || GERMAN_STATE_RULES[0],
    [state.stateCode]
  );

  const computedRows = useMemo(() => {
    return state.rows.map((row) => {
      const effectiveWrittenShare =
        row.writtenShareOverride !== null ? row.writtenShareOverride : state.writtenShare;
      const wRatio = Math.max(0, Math.min(100, effectiveWrittenShare)) / 100;

      const validItems = row.items
        .map((it) => ({ ...it, parsed: parseSingleGrade(it.gradeInput) }))
        .filter((it): it is GradeDetailItem & { parsed: number } => it.parsed !== null);

      let writtenAvg: number | null = null;
      let oralAvg: number | null = null;
      let exactAvg: number | null = null;
      const usesDetails = validItems.length > 0;

      if (usesDetails) {
        writtenAvg = weightedMean(
          validItems.filter((i) => i.area === 'written').map((i) => ({ val: i.parsed, w: i.weight }))
        );
        oralAvg = weightedMean(
          validItems.filter((i) => i.area === 'oral').map((i) => ({ val: i.parsed, w: i.weight }))
        );
        if (state.splitOralWritten) {
          if (writtenAvg !== null && oralAvg !== null) {
            exactAvg = writtenAvg * wRatio + oralAvg * (1 - wRatio);
          } else {
            exactAvg = writtenAvg ?? oralAvg;
          }
        } else {
          exactAvg = weightedMean(validItems.map((i) => ({ val: i.parsed, w: i.weight })));
        }
      } else {
        const wList = parseGermanGrades(row.gradesInput);
        const oList = parseGermanGrades(row.oralInput);
        writtenAvg = wList.length > 0 ? wList.reduce((a, b) => a + b, 0) / wList.length : null;
        oralAvg = oList.length > 0 ? oList.reduce((a, b) => a + b, 0) / oList.length : null;
        if (state.splitOralWritten) {
          if (writtenAvg !== null && oralAvg !== null) {
            exactAvg = writtenAvg * wRatio + oralAvg * (1 - wRatio);
          } else {
            exactAvg = writtenAvg ?? oralAvg;
          }
        } else {
          exactAvg = writtenAvg;
        }
      }

      const rounded = exactAvg !== null ? roundGermanGrade(exactAvg) : null;
      const weight =
        state.weightMode === 'equal'
          ? 1
          : state.weightMode === 'mainDouble'
            ? row.isMain
              ? 2
              : 1
            : Math.max(0.5, Number(row.customWeight) || 1);

      return {
        ...row,
        usesDetails,
        validItems,
        effectiveWrittenShare,
        writtenAvg,
        oralAvg,
        exactAvg,
        rounded,
        weight,
      };
    });
  }, [state]);

  const summary = useMemo(() => {
    const filled = computedRows.filter((r) => r.exactAvg !== null && r.rounded !== null);
    if (filled.length === 0) {
      return {
        count: 0,
        finalAvg: null as number | null,
        exactFinal: null as number | null,
        roundedFinal: null as number | null,
        totalWeight: 0,
        distribution: [0, 0, 0, 0, 0, 0],
        best: [] as typeof filled,
        worst: [] as typeof filled,
        fives: 0,
        sixes: 0,
        mainAvg: null as number | null,
        mainSubjectsFound: [] as string[],
        mainFives: 0,
        mainSixes: 0,
      };
    }

    const totalWeight = filled.reduce((a, r) => a + r.weight, 0);
    const exactSum = filled.reduce((a, r) => a + (r.exactAvg as number) * r.weight, 0);
    const roundedSum = filled.reduce((a, r) => a + (r.rounded as number) * r.weight, 0);
    const exactFinal = exactSum / totalWeight;
    const roundedFinal = roundedSum / totalWeight;
    const finalAvg = state.averageSource === 'exact' ? exactFinal : roundedFinal;

    const distribution = [0, 0, 0, 0, 0, 0];
    let fives = 0;
    let sixes = 0;
    let mainFives = 0;
    let mainSixes = 0;
    const mainRows = filled.filter((r) => r.isMain);
    const mainAvg =
      mainRows.length > 0
        ? mainRows.reduce((a, r) => a + (r.exactAvg as number), 0) / mainRows.length
        : null;

    for (const r of filled) {
      const idx = (r.rounded as number) - 1;
      if (idx >= 0 && idx < 6) distribution[idx] += 1;
      if (r.rounded === 5) {
        fives += 1;
        if (r.isMain) mainFives += 1;
      }
      if (r.rounded === 6) {
        sixes += 1;
        if (r.isMain) mainSixes += 1;
      }
    }

    const sorted = [...filled].sort((a, b) => (a.exactAvg as number) - (b.exactAvg as number));
    const bestVal = sorted[0].exactAvg as number;
    const worstVal = sorted[sorted.length - 1].exactAvg as number;
    const best = filled.filter((r) => Math.abs((r.exactAvg as number) - bestVal) < 0.001);
    const worst = filled.filter((r) => Math.abs((r.exactAvg as number) - worstVal) < 0.001);

    return {
      count: filled.length,
      finalAvg,
      exactFinal,
      roundedFinal,
      totalWeight,
      distribution,
      best,
      worst,
      fives,
      sixes,
      mainAvg,
      mainSubjectsFound: mainRows.map((r) => r.name),
      mainFives,
      mainSixes,
    };
  }, [computedRows, state.averageSource]);

  const trackEval = useMemo(
    () =>
      evaluateRealschule(
        activeStateRule,
        summary.finalAvg,
        summary.mainAvg,
        summary.mainSubjectsFound,
        summary.mainFives,
        summary.mainSixes,
        summary.fives,
        summary.sixes
      ),
    [activeStateRule, summary]
  );

  const eligibleCareers = useMemo<OfficialCareer[]>(
    () =>
      filterEligibleCareers(
        summary.finalAvg,
        summary.mainAvg,
        summary.fives,
        summary.sixes,
        trackEval
      ),
    [summary, trackEval]
  );

  const policeEligible = eligibleCareers.some((c) => c.id === 'polizist');

  const updateRow = (id: string, patch: Partial<SubjectRow>) => {
    setState((prev) => ({
      ...prev,
      rows: prev.rows.map((r) => (r.id === id ? { ...r, ...patch } : r)),
    }));
  };

  const toggleExpand = (id: string) => {
    setExpandedRowIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const getDraft = (rowId: string) =>
    draftByRow[rowId] || {
      kind: 'Klassenarbeit' as GradeKind,
      area: 'written' as GradeArea,
      gradeInput: '',
      weight: 2,
      title: '',
    };

  const setDraft = (
    rowId: string,
    patch: Partial<{ kind: GradeKind; area: GradeArea; gradeInput: string; weight: number; title: string }>
  ) => {
    setDraftByRow((prev) => ({
      ...prev,
      [rowId]: { ...getDraft(rowId), ...patch },
    }));
  };

  const addDetailItem = (rowId: string) => {
    const draft = getDraft(rowId);
    if (parseSingleGrade(draft.gradeInput) === null) return;
    const item: GradeDetailItem = {
      id: makeId('gi'),
      kind: draft.kind,
      area: draft.area,
      gradeInput: draft.gradeInput.trim(),
      weight: draft.weight,
      title: draft.title.trim() || draft.kind,
    };
    setState((prev) => ({
      ...prev,
      rows: prev.rows.map((r) => (r.id === rowId ? { ...r, items: [...r.items, item] } : r)),
    }));
    setDraftByRow((prev) => ({
      ...prev,
      [rowId]: { ...draft, gradeInput: '', title: '' },
    }));
  };

  const removeDetailItem = (rowId: string, itemId: string) => {
    setState((prev) => ({
      ...prev,
      rows: prev.rows.map((r) =>
        r.id === rowId ? { ...r, items: r.items.filter((i) => i.id !== itemId) } : r
      ),
    }));
  };

  const addRow = () => {
    const newId = makeId('subj');
    setState((prev) => ({
      ...prev,
      rows: [
        ...prev.rows,
        {
          id: newId,
          name: 'Neues Fach',
          isMain: false,
          customWeight: 1,
          writtenShareOverride: null,
          gradesInput: '',
          oralInput: '',
          items: [],
          note: '',
        },
      ],
    }));
    setExpandedRowIds((prev) => [...prev, newId]);
  };

  const removeRow = (id: string) => {
    setState((prev) => ({ ...prev, rows: prev.rows.filter((r) => r.id !== id) }));
  };

  const clearGrades = () => {
    setState((prev) => ({
      ...prev,
      rows: prev.rows.map((r) => ({ ...r, gradesInput: '', oralInput: '', items: [], note: '' })),
    }));
  };

  const resetAll = () => {
    setState({
      studentName: '',
      className: '',
      schoolYear: '2025/2026',
      halfYear: '1. Halbjahr',
      schoolTitle: schoolName || '',
      stateCode: 'BW',
      weightMode: 'mainDouble',
      averageSource: 'exact',
      splitOralWritten: true,
      writtenShare: 60,
      includeCareersBackPage: true,
      rows: DEFAULT_SUBJECTS,
    });
  };

  const handlePrint = () => {
    const modeLabel =
      state.weightMode === 'equal'
        ? 'Alle Fächer ×1'
        : state.weightMode === 'mainDouble'
          ? 'Hauptfächer ×2'
          : 'Eigene Gewichtung';

    const tableRowsHtml = computedRows
      .filter((r) => r.name.trim() !== '')
      .map((r) => {
        const detailText = r.usesDetails
          ? r.validItems
              .map(
                (i) =>
                  `${escapeHtml(i.title || KIND_SHORT[i.kind])}: <strong>${escapeHtml(
                    i.gradeInput
                  )}</strong> (${i.area === 'written' ? 'S' : 'M'}, ×${String(i.weight).replace(
                    '.',
                    ','
                  )})`
              )
              .join(' · ')
          : r.gradesInput || r.oralInput
            ? `${r.gradesInput ? escapeHtml(r.gradesInput) : ''}${
                r.oralInput ? ` · Mdl.: ${escapeHtml(r.oralInput)}` : ''
              }`
            : '—';

        const ratioText = state.splitOralWritten
          ? `${r.effectiveWrittenShare}/${100 - r.effectiveWrittenShare}`
          : '—';

        return `<tr>
          <td><strong>${escapeHtml(r.name)}</strong>${
            r.isMain ? ' <span class="zr-pill">HF</span>' : ''
          }</td>
          <td class="zr-center">×${String(r.weight).replace('.', ',')}</td>
          <td class="zr-detail-list">${detailText}</td>
          <td class="zr-center">${r.writtenAvg !== null ? formatDe(r.writtenAvg, 2) : '—'}</td>
          <td class="zr-center">${r.oralAvg !== null ? formatDe(r.oralAvg, 2) : '—'}</td>
          <td class="zr-center">${ratioText}</td>
          <td class="zr-center">${r.exactAvg !== null ? formatDe(r.exactAvg, 2) : '—'}</td>
          <td class="zr-center">${
            r.rounded !== null ? `<span class="zr-final-grade">${r.rounded}</span>` : '—'
          }</td>
        </tr>`;
      })
      .join('');

    const distHtml = summary.distribution
      .map(
        (cnt, idx) => `
      <div class="zr-dist-cell">
        <div class="zr-dist-num">${cnt}</div>
        <div class="zr-dist-lbl">Note ${idx + 1}</div>
      </div>`
      )
      .join('');

    const evalClass =
      trackEval.status === 'good' ? 'zr-good' : trackEval.status === 'borderline' ? 'zr-border' : '';

    const today = new Date().toLocaleDateString('de-DE');

    const frontPageHtml = `
      <section class="zr-page ${inkSaver ? 'zr-bw' : ''}">
        <div class="zr-head">
          <div>
            <h1 class="zr-title">Gesamtergebnis &amp; Zeugnisübersicht</h1>
            <div class="zr-sub">${escapeHtml(modeLabel)} · ${escapeHtml(
              activeStateRule.name
            )} · ${
              state.averageSource === 'exact'
                ? 'aus exakten Fachschnitten'
                : 'aus gerundeten Zeugnisnoten'
            }</div>
          </div>
          <div class="zr-school">
            <div><strong>${escapeHtml(state.schoolTitle || schoolName || 'Schule')}</strong></div>
            <div>Datum: ${today}</div>
          </div>
        </div>

        <div class="zr-info">
          <div><div class="zr-info-label">Schüler/in</div><div class="zr-info-val">${escapeHtml(
            state.studentName || '______________'
          )}</div></div>
          <div><div class="zr-info-label">Klasse</div><div class="zr-info-val">${escapeHtml(
            state.className || '______'
          )}</div></div>
          <div><div class="zr-info-label">Bundesland</div><div class="zr-info-val">${escapeHtml(
            activeStateRule.name
          )}</div></div>
          <div><div class="zr-info-label">Schuljahr</div><div class="zr-info-val">${escapeHtml(
            state.schoolYear
          )}</div></div>
          <div><div class="zr-info-label">Halbjahr</div><div class="zr-info-val">${escapeHtml(
            state.halfYear === '1. Halbjahr' ? '1. Halbjahr' : 'Jahreszeugnis'
          )}</div></div>
        </div>

        <div class="zr-summary">
          <div class="zr-hero">
            <div class="zr-hero-label">Zeugnisdurchschnitt</div>
            <div class="zr-hero-val">${
              summary.finalAvg !== null ? formatDe(summary.finalAvg, 2) : '—'
            }</div>
            <div class="zr-hero-word">${
              summary.finalAvg !== null ? escapeHtml(gradeWord(summary.finalAvg)) : 'Keine Noten'
            }</div>
          </div>
          <div class="zr-stat">
            <div class="zr-stat-label">Hauptfächer-Ø</div>
            <div class="zr-stat-val">${
              summary.mainAvg !== null ? formatDe(summary.mainAvg, 2) : '—'
            }</div>
            <div class="zr-stat-sub">${summary.mainSubjectsFound.length} Hauptfächer gewertet</div>
          </div>
          <div class="zr-stat">
            <div class="zr-stat-label">Zeugnisnoten-Ø</div>
            <div class="zr-stat-val">${
              summary.roundedFinal !== null ? formatDe(summary.roundedFinal, 2) : '—'
            }</div>
            <div class="zr-stat-sub">Exakt: ${
              summary.exactFinal !== null ? formatDe(summary.exactFinal, 2) : '—'
            }</div>
          </div>
          <div class="zr-stat">
            <div class="zr-stat-label">Fächer / Warnungen</div>
            <div class="zr-stat-val">${summary.count} Fächer</div>
            <div class="zr-stat-sub">${
              summary.fives === 0 && summary.sixes === 0
                ? 'Keine 5 oder 6'
                : `${summary.fives}× Note 5 · ${summary.sixes}× Note 6`
            }</div>
          </div>
        </div>

        <div class="zr-school-box ${evalClass}">
          <div class="zr-school-title">Realschul-Einschätzung (${escapeHtml(
            activeStateRule.name
          )}): ${escapeHtml(trackEval.headline)}</div>
          <div class="zr-school-text">${escapeHtml(trackEval.explanation)}</div>
        </div>

        <table class="zr-table">
          <thead>
            <tr>
              <th style="width:19%;">Fach</th>
              <th class="zr-center" style="width:6%;">Fakt.</th>
              <th style="width:36%;">Klassenarbeiten, Tests &amp; Einzelnoten</th>
              <th class="zr-center" style="width:8%;">Schr.</th>
              <th class="zr-center" style="width:8%;">Mdl.</th>
              <th class="zr-center" style="width:7%;">S/M</th>
              <th class="zr-center" style="width:8%;">Ø</th>
              <th class="zr-center" style="width:8%;">Zeugn.</th>
            </tr>
          </thead>
          <tbody>${tableRowsHtml}</tbody>
        </table>

        <div class="zr-dist">
          <div class="zr-dist-title">Notenverteilung (gerundete Zeugnisnoten 1 bis 6)</div>
          <div class="zr-dist-grid">${distHtml}</div>
        </div>

        <div class="zr-sign">
          <div class="zr-sign-line">Ort, Datum</div>
          <div class="zr-sign-line">Lehrkraft (${escapeHtml(teacherName || 'Unterschrift')})</div>
          <div class="zr-sign-line">Erziehungsberechtigte / Schüler/in</div>
        </div>

        <div class="zr-foot">
          <span>Seite 1${state.includeCareersBackPage ? ' von 2 · Rückseite: Passende offizielle Berufe ab Klasse 9' : ''}</span>
          <span>Hinweis: Richtwert-Einschätzung — verbindlich entscheidet die Schule / Konferenz.</span>
        </div>
      </section>
    `;

    // Show max 16 best-fitting careers so back page stays super readable on 1 single A4 sheet
    const prioritizedCareers = [...eligibleCareers].sort((a, b) => {
      const aService = a.category === 'Öffentlicher Dienst & Sicherheit' ? 0 : 1;
      const bService = b.category === 'Öffentlicher Dienst & Sicherheit' ? 0 : 1;
      if (aService !== bService) return aService - bService;
      return a.maxOverallAvg - b.maxOverallAvg;
    });
    const printedCareers = prioritizedCareers.slice(0, 16);

    const careersCardsHtml =
      printedCareers.length > 0
        ? `<div class="cb-grid">${printedCareers
            .map(
              (c) => `
          <div class="cb-card">
            <div class="cb-card-top">
              <div class="cb-job-title">${escapeHtml(c.title)}</div>
              <span class="cb-badge">${escapeHtml(c.authorityType)}</span>
            </div>
            <div class="cb-meta">${escapeHtml(c.category)} · Dauer: ${escapeHtml(
              c.duration
            )} · ${
              c.minTrack === 'hauptschule' ? 'ab Klasse 9 / Hauptschulabschluss' : 'ab Realschulabschluss'
            }</div>
            <div class="cb-desc">${escapeHtml(c.shortDesc)}</div>
          </div>`
            )
            .join('')}</div>`
        : `<div class="cb-empty">Mit dem aktuellen Notenstand (oder fehlenden Noten / Note 6) können wir noch keine direkten offiziellen Ausbildungen empfehlen.<br/>Sobald du Noten verbesserst oder eine 6 ausgleichst, erscheinen hier passende staatlich anerkannte Berufe!</div>`;

    const backPageHtml = state.includeCareersBackPage
      ? `
      <section class="zr-page ${inkSaver ? 'zr-bw' : ''}">
        <div class="zr-head">
          <div>
            <h1 class="zr-title">Passende offizielle Berufe (ab Klasse 9)</h1>
            <div class="zr-sub">Nur anerkannte Berufe, die mit deinem aktuellen Stand in ${escapeHtml(
              activeStateRule.name
            )} passen (${printedCareers.length} von ${eligibleCareers.length} passenden Beispielen)</div>
          </div>
          <div class="zr-school">
            <div><strong>Rückseite · Seite 2 von 2</strong></div>
            <div>Ø ${summary.finalAvg !== null ? formatDe(summary.finalAvg, 2) : '—'} · ${escapeHtml(
              trackEval.realschulePossible ? 'Realschul-Bereich' : 'Hauptschul-Bereich'
            )}</div>
          </div>
        </div>

        <div class="cb-banner">
          <strong>Auswahl für ${escapeHtml(state.studentName || 'dich')} (${escapeHtml(
            activeStateRule.name
          )}):</strong>
          Auf dieser Rückseite stehen <strong>ausschließlich offizielle, staatlich anerkannte Berufe</strong> (Beamtenlaufbahn, IHK, HWK, Bundesbehörden), die zu deinem aktuellen Notendurchschnitt passen.
          ${
            policeEligible
              ? `<strong>Hinweis Polizei:</strong> ${escapeHtml(activeStateRule.policeNote)}`
              : `<strong>Hinweis öffentlicher Dienst:</strong> Beamtenberufe wie Polizist/in, Zoll oder Verwaltung erscheinen hier erst, wenn Realschul-Eignung und Notendurchschnitt (z. B. ≤ 3,1 ohne 5) erreicht sind.`
          }
        </div>

        ${careersCardsHtml}

        <div class="cb-note">
          <strong>Wichtiger Hinweis:</strong> Alle Berufe sind echte, offizielle Ausbildungen bzw. Laufbahnen in Deutschland. Entscheidend für eine Einstellung sind neben dem Abschlusszeugnis immer auch das <strong>Abschlussjahr (ab Klasse 9 / 10)</strong>, ein <strong>Praktikum</strong>, ggf. ein <strong>Sport- oder Einstellungstest</strong> (z. B. Polizei/Feuerwehr/Zoll) sowie Kopfnoten &amp; Zuverlässigkeit. Duplexdruck: <em>Beidseitig / Lange Kante</em>.
        </div>
      </section>`
      : '';

    openPrintReport(
      `Zeugnis-Gesamtergebnis ${state.studentName || activeStateRule.name}`,
      frontPageHtml + backPageHtml
    );
  };

  const avgTone =
    summary.finalAvg === null
      ? 'text-slate-400'
      : summary.finalAvg < 2.0
        ? 'text-emerald-600 dark:text-emerald-400'
        : summary.finalAvg < 3.5
          ? 'text-sky-600 dark:text-sky-400'
          : summary.finalAvg < 4.5
            ? 'text-amber-600 dark:text-amber-400'
            : 'text-rose-600 dark:text-rose-400';

  const evalBadgeStyle =
    trackEval.status === 'good'
      ? 'border-emerald-300 bg-emerald-50 text-emerald-950 dark:border-emerald-700/60 dark:bg-emerald-950/40 dark:text-emerald-100'
      : trackEval.status === 'borderline'
        ? 'border-amber-300 bg-amber-50 text-amber-950 dark:border-amber-700/60 dark:bg-amber-950/40 dark:text-amber-100'
        : 'border-slate-300 bg-slate-50 text-slate-900 dark:border-slate-700 dark:bg-slate-900/60 dark:text-slate-100';

  return (
    <div className="mx-auto max-w-7xl space-y-6 p-6 lg:p-8">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 pb-4 dark:border-slate-800">
        <div className="flex items-start gap-3">
          <span className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[var(--accent)] text-white">
            <Calculator className="h-5 w-5" />
          </span>
          <div>
            <h1 className="font-display text-2xl font-semibold text-slate-900 dark:text-white">
              Zeugnisrechner &amp; Berufscheck
            </h1>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Trage Klassenarbeiten, Tests, mündliche Noten &amp; genaue Einzelnoten pro Fach ein
              — inkl. <strong>Bundesland-Check (Realschule)</strong> und druckbarer{' '}
              <strong>Rückseite mit offiziellen Berufen ab Klasse 9</strong>.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={onToggleInkSaver}
            className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-semibold transition-colors ${
              inkSaver
                ? 'border-slate-900 bg-slate-900 text-white dark:border-white dark:bg-white dark:text-slate-900'
                : 'border-slate-200 bg-white text-slate-700 hover:border-slate-300 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200'
            }`}
          >
            <Droplets className="h-3.5 w-3.5" />
            {inkSaver ? 'Tinte sparen: AN' : 'Tinte sparen'}
          </button>

          <button
            type="button"
            onClick={clearGrades}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
          >
            Noten leeren
          </button>

          <button
            type="button"
            onClick={resetAll}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Standard
          </button>

          <button
            type="button"
            onClick={handlePrint}
            className="inline-flex items-center gap-1.5 rounded-xl bg-[var(--accent)] px-4 py-2 text-xs font-semibold text-white hover:opacity-95"
          >
            <Printer className="h-3.5 w-3.5" />
            {state.includeCareersBackPage
              ? 'Drucken (2 Seiten Duplex)'
              : 'Übersicht drucken (1 Seite)'}
          </button>
        </div>
      </div>

      {/* Live Result Cards */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-2xl border-2 border-slate-900 bg-white p-5 dark:border-slate-700 dark:bg-[#141720]">
          <div className="flex items-center justify-between text-[11px] font-bold uppercase tracking-wider text-slate-500">
            <span>Zeugnisdurchschnitt</span>
            <Award className="h-4 w-4 text-[var(--accent)]" />
          </div>
          <div className={`font-display mt-2 text-4xl font-bold tabular-nums ${avgTone}`}>
            {summary.finalAvg !== null ? formatDe(summary.finalAvg, 2) : '—'}
          </div>
          <div className="mt-1 text-xs font-semibold text-slate-600 dark:text-slate-300">
            {summary.finalAvg !== null
              ? `${gradeWord(summary.finalAvg)} · Hauptfächer-Ø: ${
                  summary.mainAvg !== null ? formatDe(summary.mainAvg, 2) : '—'
                }`
              : 'Bitte Noten eintragen'}
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-[#141720]">
          <div className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
            Vergleich beider Rechenarten
          </div>
          <div className="mt-2 space-y-1 text-sm">
            <div className="flex justify-between">
              <span className="text-slate-500">Aus Zeugnisnoten:</span>
              <strong className="tabular-nums">
                {summary.roundedFinal !== null ? formatDe(summary.roundedFinal, 2) : '—'}
              </strong>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">Aus exakten Schnitten:</span>
              <strong className="tabular-nums">
                {summary.exactFinal !== null ? formatDe(summary.exactFinal, 2) : '—'}
              </strong>
            </div>
          </div>
          <div className="mt-2 text-[11px] text-slate-500">
            {summary.count} gewertete Fächer · Gewicht: {String(summary.totalWeight).replace('.', ',')}
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-[#141720]">
          <div className="flex items-center justify-between text-[11px] font-bold uppercase tracking-wider text-slate-500">
            <span>Bestes / schwächstes Fach</span>
            <TrendingUp className="h-4 w-4 text-emerald-500" />
          </div>
          <div className="mt-2 space-y-1.5 text-xs">
            <div>
              <span className="font-semibold text-emerald-600 dark:text-emerald-400">Beste: </span>
              {summary.best.length > 0
                ? `${summary.best.map((b) => b.name).join(', ')} (${formatDe(
                    summary.best[0].exactAvg as number,
                    2
                  )})`
                : '—'}
            </div>
            <div>
              <span className="font-semibold text-rose-600 dark:text-rose-400">Schwächste: </span>
              {summary.worst.length > 0
                ? `${summary.worst.map((w) => w.name).join(', ')} (${formatDe(
                    summary.worst[0].exactAvg as number,
                    2
                  )})`
                : '—'}
            </div>
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-[#141720]">
          <div className="flex items-center justify-between text-[11px] font-bold uppercase tracking-wider text-slate-500">
            <span>Notenverteilung (1–6)</span>
            {(summary.fives > 0 || summary.sixes > 0) && (
              <AlertCircle className="h-4 w-4 text-amber-500" />
            )}
          </div>
          <div className="mt-2.5 grid grid-cols-6 gap-1 text-center">
            {summary.distribution.map((cnt, i) => (
              <div key={i} className="rounded-lg bg-slate-100 py-1.5 dark:bg-slate-800">
                <div className="text-sm font-bold tabular-nums">{cnt}</div>
                <div className="text-[10px] text-slate-500">{i + 1}</div>
              </div>
            ))}
          </div>
          <div className="mt-1.5 text-[11px] text-slate-500">
            {summary.count === 0
              ? 'Noch keine Noten'
              : summary.fives === 0 && summary.sixes === 0
                ? 'Keine 5 oder 6 eingetragen.'
                : `${summary.fives}× Note 5 · ${summary.sixes}× Note 6`}
          </div>
        </div>
      </div>

      {/* Realschule Check + Passende offizielle Berufe */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <div className={`rounded-2xl border p-5 ${evalBadgeStyle}`}>
          <div className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider opacity-80">
            <GraduationCap className="h-4 w-4" />
            Realschul-Check · {activeStateRule.name}
          </div>
          <div className="font-display mt-1.5 text-lg font-bold">{trackEval.headline}</div>
          <p className="mt-1 text-xs leading-relaxed opacity-90">{trackEval.explanation}</p>
          <div className="mt-3 flex flex-wrap gap-2 text-[11px] font-semibold opacity-85">
            <span>
              Richtwert Hauptfächer: ≤ {formatDe(activeStateRule.realschuleMainMaxAvg, 2)}
            </span>
            <span>·</span>
            <span>Gesamt: ≤ {formatDe(activeStateRule.realschuleOverallMaxAvg, 2)}</span>
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-[#141720]">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-slate-600 dark:text-slate-300">
              <Briefcase className="h-4 w-4 text-[var(--accent)]" />
              Rückseite: {eligibleCareers.length} passende offizielle Berufe
            </div>
            <span
              className={`inline-flex items-center gap-1 rounded-md px-2 py-0.5 text-[10px] font-bold ${
                policeEligible
                  ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300'
                  : 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300'
              }`}
            >
              <ShieldCheck className="h-3 w-3" />
              {policeEligible ? 'Polizist/in: PASST' : 'Polizist/in: noch nicht'}
            </span>
          </div>

          <div className="mt-2.5 flex flex-wrap gap-1.5">
            {eligibleCareers.slice(0, 8).map((c) => (
              <span
                key={c.id}
                className="rounded-lg border border-slate-200 bg-slate-50 px-2 py-1 text-[11px] font-medium text-slate-800 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
              >
                {c.title.split(' (')[0]}
              </span>
            ))}
            {eligibleCareers.length > 8 && (
              <span className="rounded-lg bg-slate-100 px-2 py-1 text-[11px] font-semibold text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                +{eligibleCareers.length - 8} weitere auf Rückseite
              </span>
            )}
            {eligibleCareers.length === 0 && (
              <span className="text-xs text-slate-500">
                Trage Noten ohne 6 ein, um passende Berufe für die Rückseite zu sehen.
              </span>
            )}
          </div>

          <p className="mt-2.5 text-[11px] text-slate-500">
            {policeEligible
              ? activeStateRule.policeNote
              : `Auf die gedruckte Rückseite kommen nur Berufe, die aktuell wirklich gehen. Für Polizist/in (mittlerer Dienst) braucht es i. d. R. Realschul-Eignung und Ø ≤ 3,1 ohne 5.`}
          </p>
        </div>
      </div>

      {/* Student Metadata, Bundesland & Calculation Options */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-[#141720]">
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-6">
          <label className="text-xs">
            <span className="mb-1 flex items-center gap-1 font-semibold text-slate-600 dark:text-slate-300">
              <MapPin className="h-3.5 w-3.5 text-[var(--accent)]" />
              Bundesland
            </span>
            <select
              value={state.stateCode}
              onChange={(e) =>
                setState((p) => ({ ...p, stateCode: e.target.value as GermanStateCode }))
              }
              className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-2 text-xs font-semibold outline-none focus:border-[var(--accent)] dark:border-slate-700 dark:bg-slate-900"
            >
              {GERMAN_STATE_RULES.map((s) => (
                <option key={s.code} value={s.code}>
                  {s.name}
                </option>
              ))}
            </select>
          </label>
          <label className="text-xs">
            <span className="mb-1 block font-semibold text-slate-600 dark:text-slate-300">
              Name
            </span>
            <input
              value={state.studentName}
              onChange={(e) => setState((p) => ({ ...p, studentName: e.target.value }))}
              placeholder="z. B. Lukas M."
              className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs outline-none focus:border-[var(--accent)] dark:border-slate-700 dark:bg-slate-900"
            />
          </label>
          <label className="text-xs">
            <span className="mb-1 block font-semibold text-slate-600 dark:text-slate-300">
              Klasse
            </span>
            <input
              value={state.className}
              onChange={(e) => setState((p) => ({ ...p, className: e.target.value }))}
              placeholder="z. B. 7a"
              className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs outline-none focus:border-[var(--accent)] dark:border-slate-700 dark:bg-slate-900"
            />
          </label>
          <label className="text-xs">
            <span className="mb-1 block font-semibold text-slate-600 dark:text-slate-300">
              Schuljahr
            </span>
            <input
              value={state.schoolYear}
              onChange={(e) => setState((p) => ({ ...p, schoolYear: e.target.value }))}
              className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs outline-none focus:border-[var(--accent)] dark:border-slate-700 dark:bg-slate-900"
            />
          </label>
          <label className="text-xs">
            <span className="mb-1 block font-semibold text-slate-600 dark:text-slate-300">
              Halbjahr
            </span>
            <select
              value={state.halfYear}
              onChange={(e) =>
                setState((p) => ({ ...p, halfYear: e.target.value as StoredState['halfYear'] }))
              }
              className="w-full rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-2 text-xs outline-none focus:border-[var(--accent)] dark:border-slate-700 dark:bg-slate-900"
            >
              <option value="1. Halbjahr">1. Halbjahr</option>
              <option value="2. Halbjahr (Jahreszeugnis)">2. Halbjahr (Jahreszeugnis)</option>
            </select>
          </label>
          <label className="text-xs">
            <span className="mb-1 block font-semibold text-slate-600 dark:text-slate-300">
              Schule
            </span>
            <input
              value={state.schoolTitle}
              onChange={(e) => setState((p) => ({ ...p, schoolTitle: e.target.value }))}
              placeholder="Schulname"
              className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs outline-none focus:border-[var(--accent)] dark:border-slate-700 dark:bg-slate-900"
            />
          </label>
        </div>

        <div className="mt-4 flex flex-wrap items-center gap-4 border-t border-slate-100 pt-3 text-xs dark:border-slate-800">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="font-semibold text-slate-500">Fächer:</span>
            {(
              [
                ['equal', 'Alle ×1'],
                ['mainDouble', 'Hauptfächer ×2'],
                ['custom', 'Eigene'],
              ] as const
            ).map(([val, lbl]) => (
              <button
                key={val}
                type="button"
                onClick={() => setState((p) => ({ ...p, weightMode: val }))}
                className={`rounded-lg px-2.5 py-1 font-medium transition-colors ${
                  state.weightMode === val
                    ? 'bg-slate-900 text-white dark:bg-white dark:text-slate-900'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300'
                }`}
              >
                {lbl}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            <span className="font-semibold text-slate-500">Schnitt aus:</span>
            {(
              [
                ['exact', 'Exakten Schnitten'],
                ['rounded', 'Zeugnisnoten'],
              ] as const
            ).map(([val, lbl]) => (
              <button
                key={val}
                type="button"
                onClick={() => setState((p) => ({ ...p, averageSource: val }))}
                className={`rounded-lg px-2.5 py-1 font-medium transition-colors ${
                  state.averageSource === val
                    ? 'bg-[var(--accent)] text-white'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300'
                }`}
              >
                {lbl}
              </button>
            ))}
          </div>

          <label className="inline-flex cursor-pointer items-center gap-2 font-medium text-slate-700 dark:text-slate-300">
            <input
              type="checkbox"
              checked={state.splitOralWritten}
              onChange={(e) => setState((p) => ({ ...p, splitOralWritten: e.target.checked }))}
              className="rounded border-slate-300"
            />
            Schriftlich/Mündlich getrennt
          </label>

          {state.splitOralWritten && (
            <label className="inline-flex items-center gap-1.5 text-slate-600 dark:text-slate-300">
              <span>Standard Schr.:</span>
              <input
                type="number"
                min={10}
                max={90}
                step={5}
                value={state.writtenShare}
                onChange={(e) =>
                  setState((p) => ({
                    ...p,
                    writtenShare: Math.max(10, Math.min(90, Number(e.target.value) || 50)),
                  }))
                }
                className="w-14 rounded-md border border-slate-200 bg-slate-50 px-2 py-1 text-xs dark:border-slate-700 dark:bg-slate-900"
              />
              <span>%</span>
            </label>
          )}

          <label className="inline-flex cursor-pointer items-center gap-2 font-medium text-slate-700 dark:text-slate-300">
            <input
              type="checkbox"
              checked={state.includeCareersBackPage}
              onChange={(e) =>
                setState((p) => ({ ...p, includeCareersBackPage: e.target.checked }))
              }
              className="rounded border-slate-300"
            />
            Rückseite mit passenden Berufen drucken
          </label>
        </div>
      </div>

      {/* Subjects & Detailed Exams Table */}
      <div className="space-y-2.5">
        {computedRows.map((r) => {
          const isOpen = expandedRowIds.includes(r.id);
          const draft = getDraft(r.id);

          return (
            <div
              key={r.id}
              className="overflow-hidden rounded-2xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-[#141720]"
            >
              {/* Main Subject Row */}
              <div className="flex flex-wrap items-center gap-3 px-4 py-3">
                <input
                  value={r.name}
                  onChange={(e) => updateRow(r.id, { name: e.target.value })}
                  className="w-40 flex-1 min-w-[140px] rounded-md border border-transparent bg-transparent px-1.5 py-1 text-sm font-bold text-slate-900 outline-none focus:border-slate-300 focus:bg-slate-50 dark:text-white dark:focus:bg-slate-900"
                />

                <button
                  type="button"
                  onClick={() => updateRow(r.id, { isMain: !r.isMain })}
                  className={`rounded-md px-2 py-1 text-[10px] font-bold transition-colors ${
                    r.isMain
                      ? 'bg-[var(--accent)] text-white'
                      : 'bg-slate-100 text-slate-500 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-400'
                  }`}
                >
                  {r.isMain ? 'HF ×2' : 'NF'}
                </button>

                {state.weightMode === 'custom' && (
                  <select
                    value={r.customWeight}
                    onChange={(e) =>
                      updateRow(r.id, { customWeight: Number(e.target.value) || 1 })
                    }
                    className="rounded-md border border-slate-200 bg-slate-50 px-2 py-1 text-xs dark:border-slate-700 dark:bg-slate-900"
                  >
                    <option value={0.5}>×0,5</option>
                    <option value={1}>×1</option>
                    <option value={1.5}>×1,5</option>
                    <option value={2}>×2</option>
                    <option value={3}>×3</option>
                  </select>
                )}

                {!r.usesDetails ? (
                  <div className="flex flex-wrap items-center gap-2">
                    <input
                      value={r.gradesInput}
                      onChange={(e) => updateRow(r.id, { gradesInput: e.target.value })}
                      placeholder={state.splitOralWritten ? 'Schr. (z. B. 2, 1+)' : 'Note(n)'}
                      className="w-36 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs outline-none focus:border-[var(--accent)] dark:border-slate-700 dark:bg-slate-900"
                    />
                    {state.splitOralWritten && (
                      <input
                        value={r.oralInput}
                        onChange={(e) => updateRow(r.id, { oralInput: e.target.value })}
                        placeholder="Mdl. (z. B. 2-)"
                        className="w-28 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs outline-none focus:border-[var(--accent)] dark:border-slate-700 dark:bg-slate-900"
                      />
                    )}
                  </div>
                ) : (
                  <div className="flex flex-wrap items-center gap-2 text-xs text-slate-600 dark:text-slate-300">
                    <span className="rounded-md bg-slate-100 px-2 py-1 font-medium dark:bg-slate-800">
                      Schr.: <strong>{r.writtenAvg !== null ? formatDe(r.writtenAvg, 2) : '—'}</strong>
                    </span>
                    <span className="rounded-md bg-slate-100 px-2 py-1 font-medium dark:bg-slate-800">
                      Mdl.: <strong>{r.oralAvg !== null ? formatDe(r.oralAvg, 2) : '—'}</strong>
                    </span>
                  </div>
                )}

                <div className="flex items-center gap-2.5 ml-auto">
                  <div className="text-right text-xs">
                    <div className="font-bold tabular-nums text-slate-900 dark:text-white">
                      {r.exactAvg !== null ? formatDe(r.exactAvg, 2) : '—'}
                    </div>
                    <div className="text-[10px] text-slate-500">
                      S/M {r.effectiveWrittenShare}/{100 - r.effectiveWrittenShare}
                    </div>
                  </div>

                  {r.rounded !== null ? (
                    <span
                      className={`inline-flex h-8 w-8 items-center justify-center rounded-lg text-sm font-extrabold tabular-nums ${
                        r.rounded <= 2
                          ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300'
                          : r.rounded <= 4
                            ? 'bg-slate-100 text-slate-800 dark:bg-slate-800 dark:text-slate-200'
                            : 'bg-rose-100 text-rose-800 dark:bg-rose-950/60 dark:text-rose-300'
                      }`}
                    >
                      {r.rounded}
                    </span>
                  ) : (
                    <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-slate-100 text-xs text-slate-400 dark:bg-slate-800">
                      —
                    </span>
                  )}

                  <button
                    type="button"
                    onClick={() => toggleExpand(r.id)}
                    className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
                  >
                    {isOpen ? <ChevronUp className="h-3.5 w-3.5" /> : <ChevronDown className="h-3.5 w-3.5" />}
                    {r.items.length > 0 ? `Noten (${r.items.length})` : '+ KA / Noten'}
                  </button>

                  <button
                    type="button"
                    onClick={() => removeRow(r.id)}
                    title="Fach entfernen"
                    className="rounded-lg p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-600 dark:hover:bg-rose-950/40"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>

              {/* Expanded Detailed Grade Entries (Klassenarbeiten, Tests, Mündlich/Schriftlich) */}
              {isOpen && (
                <div className="border-t border-slate-100 bg-slate-50/70 px-4 py-3 space-y-3 dark:border-slate-800 dark:bg-slate-900/40">
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                    <span className="font-bold text-slate-700 dark:text-slate-200">
                      Einzelnoten für {r.name} (Klassenarbeiten, Tests, Mündlich &amp; mehr)
                    </span>
                    <label className="inline-flex items-center gap-1.5 text-slate-600 dark:text-slate-300">
                      <span>Gewichtung Schr./Mdl.:</span>
                      <select
                        value={r.writtenShareOverride === null ? 'default' : String(r.writtenShareOverride)}
                        onChange={(e) =>
                          updateRow(r.id, {
                            writtenShareOverride:
                              e.target.value === 'default' ? null : Number(e.target.value),
                          })
                        }
                        className="rounded-md border border-slate-200 bg-white px-2 py-1 text-xs dark:border-slate-700 dark:bg-slate-900"
                      >
                        <option value="default">Standard ({state.writtenShare}/{100 - state.writtenShare})</option>
                        <option value="50">50% Schr. / 50% Mdl.</option>
                        <option value="60">60% Schr. / 40% Mdl.</option>
                        <option value="70">70% Schr. / 30% Mdl.</option>
                        <option value="40">40% Schr. / 60% Mdl.</option>
                        <option value="30">30% Schr. / 70% Mdl.</option>
                      </select>
                    </label>
                  </div>

                  {r.items.length > 0 && (
                    <div className="flex flex-wrap gap-2">
                      {r.items.map((it) => (
                        <div
                          key={it.id}
                          className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-2.5 py-1.5 text-xs dark:border-slate-700 dark:bg-slate-900"
                        >
                          <span
                            className={`rounded px-1.5 py-0.5 text-[10px] font-bold ${
                              it.area === 'written'
                                ? 'bg-blue-50 text-blue-700 dark:bg-blue-950/60 dark:text-blue-300'
                                : 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300'
                            }`}
                          >
                            {it.area === 'written' ? 'Schr.' : 'Mdl.'}
                          </span>
                          <span className="font-semibold text-slate-800 dark:text-slate-100">
                            {it.title || it.kind}
                          </span>
                          <span className="text-[11px] text-slate-500">({it.kind})</span>
                          <strong className="rounded bg-slate-100 px-1.5 py-0.5 text-slate-900 dark:bg-slate-800 dark:text-white">
                            {it.gradeInput}
                          </strong>
                          <span className="text-[10px] text-slate-500">
                            ×{String(it.weight).replace('.', ',')}
                          </span>
                          <button
                            type="button"
                            onClick={() => removeDetailItem(r.id, it.id)}
                            className="text-slate-400 hover:text-rose-600"
                            title="Eintrag löschen"
                          >
                            <Trash2 className="h-3 w-3" />
                          </button>
                        </div>
                      ))}
                    </div>
                  )}

                  {/* Add New Grade Entry Form */}
                  <div className="flex flex-wrap items-center gap-2">
                    <select
                      value={draft.kind}
                      onChange={(e) => {
                        const kind = e.target.value as GradeKind;
                        const meta = GRADE_KINDS.find((k) => k.label === kind)!;
                        setDraft(r.id, {
                          kind,
                          area: meta.defaultArea,
                          weight: meta.defaultWeight,
                        });
                      }}
                      className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs dark:border-slate-700 dark:bg-slate-900"
                    >
                      {GRADE_KINDS.map((k) => (
                        <option key={k.label} value={k.label}>
                          {k.label}
                        </option>
                      ))}
                    </select>

                    <select
                      value={draft.area}
                      onChange={(e) => setDraft(r.id, { area: e.target.value as GradeArea })}
                      className="rounded-lg border border-slate-200 bg-white px-2 py-1.5 text-xs dark:border-slate-700 dark:bg-slate-900"
                    >
                      <option value="written">Schriftlich</option>
                      <option value="oral">Mündlich</option>
                    </select>

                    <input
                      value={draft.title}
                      onChange={(e) => setDraft(r.id, { title: e.target.value })}
                      placeholder="Was genau? (z. B. KA 1 Brüche)"
                      className="w-44 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs outline-none focus:border-[var(--accent)] dark:border-slate-700 dark:bg-slate-900"
                    />

                    <input
                      value={draft.gradeInput}
                      onChange={(e) => setDraft(r.id, { gradeInput: e.target.value })}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') {
                          e.preventDefault();
                          addDetailItem(r.id);
                        }
                      }}
                      placeholder="Note (z. B. 2,3)"
                      className="w-28 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold outline-none focus:border-[var(--accent)] dark:border-slate-700 dark:bg-slate-900"
                    />

                    <select
                      value={draft.weight}
                      onChange={(e) => setDraft(r.id, { weight: Number(e.target.value) || 1 })}
                      className="rounded-lg border border-slate-200 bg-white px-2 py-1.5 text-xs dark:border-slate-700 dark:bg-slate-900"
                    >
                      <option value={0.5}>×0,5</option>
                      <option value={1}>×1</option>
                      <option value={2}>×2</option>
                      <option value={3}>×3</option>
                    </select>

                    <button
                      type="button"
                      onClick={() => addDetailItem(r.id)}
                      className="inline-flex items-center gap-1 rounded-lg bg-[var(--accent)] px-3 py-1.5 text-xs font-semibold text-white hover:opacity-95"
                    >
                      <Plus className="h-3.5 w-3.5" />
                      Hinzufügen
                    </button>
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
        <button
          type="button"
          onClick={addRow}
          className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
        >
          <Plus className="h-3.5 w-3.5" />
          Fach hinzufügen
        </button>

        <span className="text-[11px] text-slate-500">
          Genaue Noten (z. B. <code>1,7</code>, <code>2,3</code>, <code>2+</code>, <code>3-</code>)
          werden automatisch berechnet und lokal gespeichert.
        </span>
      </div>
    </div>
  );
};
