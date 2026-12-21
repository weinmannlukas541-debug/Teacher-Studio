import React, { useMemo, useState } from 'react';
import {
  X,
  Printer,
  Plus,
  Trash2,
  ClipboardCheck,
  Award,
  RotateCcw,
} from 'lucide-react';
import { uid } from '../services/storage';

export interface RubricCriterion {
  id: string;
  label: string;
  maxPoints: number;
  levels: [string, string, string, string];
  awarded: number | null; // null = not scored
}

export interface ChecklistItem {
  id: string;
  text: string;
  category: string;
  done: boolean;
}

interface RubricPreset {
  id: string;
  name: string;
  mode: 'rubric' | 'checklist';
  title: string;
  subject: string;
  criteria?: Omit<RubricCriterion, 'id' | 'awarded'>[];
  items?: Omit<ChecklistItem, 'id' | 'done'>[];
}

const PRESETS: RubricPreset[] = [
  {
    id: 'referat',
    name: 'Referat / Präsentation',
    mode: 'rubric',
    title: 'Bewertungsbogen: Referat & Präsentation',
    subject: 'Allgemein',
    criteria: [
      {
        label: 'Inhalt & Fachwissen',
        maxPoints: 8,
        levels: ['Sehr fundiert, fehlerfrei', 'Fachlich richtig, gut erklärt', 'Grundlagen vorhanden', 'Lückenhaft oder ungenau'],
      },
      {
        label: 'Aufbau & roter Faden',
        maxPoints: 4,
        levels: ['Klare Struktur & Überleitungen', 'Logische Gliederung', 'Teilweise sprunghaft', 'Keine klare Struktur'],
      },
      {
        label: 'Vortragsweise & Auftreten',
        maxPoints: 6,
        levels: ['Frei, Blickkontakt, deutlich', 'Weitgehend frei & verständlich', 'Oft abgelesen', 'Kaum verständlich'],
      },
      {
        label: 'Medien / Plakat / Folien',
        maxPoints: 4,
        levels: ['Übersichtlich & anschaulich', 'Gut lesbar & passend', 'Teilweise überladen', 'Kaum unterstützt'],
      },
      {
        label: 'Zeitrahmen & Quellen',
        maxPoints: 4,
        levels: ['Exakt eingehalten + Quellen', 'Passend, Quellen genannt', 'Leicht über-/unterschritten', 'Keine Quellen / falsche Zeit'],
      },
    ],
  },
  {
    id: 'projekt',
    name: 'Gruppen- & Projektarbeit',
    mode: 'rubric',
    title: 'Bewertungsbogen: Gruppen- & Projektarbeit',
    subject: 'Projekt',
    criteria: [
      {
        label: 'Teamarbeit & Rollenverteilung',
        maxPoints: 6,
        levels: ['Alle tragen aktiv bei', 'Gute Zusammenarbeit', 'Ungleiche Beteiligung', 'Kaum abgestimmt'],
      },
      {
        label: 'Planung & Zeitmanagement',
        maxPoints: 4,
        levels: ['Zielgerichtet & pünktlich', 'Gut organisiert', 'Teilweise Verzögerungen', 'Ungeplant'],
      },
      {
        label: 'Qualität des Ergebnisses',
        maxPoints: 8,
        levels: ['Sorgfältig & vollständig', 'Durchdacht & sauber', 'Standard erfüllt', 'Unvollständig'],
      },
      {
        label: 'Reflexion & Auswertung',
        maxPoints: 4,
        levels: ['Differenzierte Rückschau', 'Nachvollziehbare Bewertung', 'Knappe Reflexion', 'Fehlt'],
      },
    ],
  },
  {
    id: 'aufsatz',
    name: 'Deutsch: Aufsatz / Bericht',
    mode: 'rubric',
    title: 'Bewertungsbogen: Aufsatz / Bericht',
    subject: 'Deutsch',
    criteria: [
      {
        label: 'Inhalt & Aufgabenstellung',
        maxPoints: 8,
        levels: ['Alle Leitfragen erfüllt', 'Wesentliche Punkte enthalten', 'Einzelne Aspekte fehlen', 'Thema verfehlt / unvollständig'],
      },
      {
        label: 'Aufbau & Absätze',
        maxPoints: 4,
        levels: ['Einleitung, Hauptteil, Schluss klar', 'Gut gegliedert', 'Ansätze erkennbar', 'Ungegliedert'],
      },
      {
        label: 'Ausdruck & Satzbau',
        maxPoints: 6,
        levels: ['Abwechslungsreich & treffend', 'Überwiegend passend', 'Wiederholungen / einfach', 'Unklar / fehlerhaft'],
      },
      {
        label: 'Rechtschreibung & Zeichensetzung',
        maxPoints: 6,
        levels: ['Fast fehlerfrei', 'Wenige Fehler', 'Mehrere Fehler', 'Sehr fehlerreich'],
      },
    ],
  },
  {
    id: 'praxis',
    name: 'Labor / Technik-Praxis',
    mode: 'rubric',
    title: 'Bewertungsbogen: Versuch & Werkstück',
    subject: 'MINT / Technik',
    criteria: [
      {
        label: 'Sicherheit & Ordnung',
        maxPoints: 4,
        levels: ['Alle Regeln vorbildlich', 'Regeln eingehalten', 'Gelegentlich unachtsam', 'Sicherheitsmängel'],
      },
      {
        label: 'Durchführung / Handhabung',
        maxPoints: 8,
        levels: ['Präzise & selbstständig', 'Sicher umgesetzt', 'Mit Hilfestellung', 'Fehlerhaft'],
      },
      {
        label: 'Beobachtung & Messung',
        maxPoints: 6,
        levels: ['Exakt & sauber notiert', 'Korrekt erfasst', 'Teilweise ungenau', 'Fehlt / unbrauchbar'],
      },
      {
        label: 'Protokoll & Auswertung',
        maxPoints: 6,
        levels: ['Vollständig & schlüssig', 'Gut nachvollziehbar', 'Knapp ausgefüllt', 'Unvollständig'],
      },
    ],
  },
  {
    id: 'checkliste_projekt',
    name: 'Schüler-Checkliste (Projekt)',
    mode: 'checklist',
    title: 'Checkliste für mein Projekt / Referat',
    subject: 'Allgemein',
    items: [
      { category: 'Vorbereitung', text: 'Ich habe alle Aufgabenstellungen genau gelesen.' },
      { category: 'Vorbereitung', text: 'Ich habe verlässliche Informationen und Quellen gesammelt.' },
      { category: 'Inhalt', text: 'Mein Einstieg weckt Interesse und nennt das Thema.' },
      { category: 'Inhalt', text: 'Alle wichtigen Begriffe erkläre ich in eigenen Worten.' },
      { category: 'Darstellung', text: 'Schrift, Bilder und Überschriften sind gut lesbar.' },
      { category: 'Darstellung', text: 'Ich habe Rechtschreibung und Grammatik kontrolliert.' },
      { category: 'Abschluss', text: 'Ich habe den Vortrag einmal laut geübt und die Zeit gestoppt.' },
      { category: 'Abschluss', text: 'Alle verwendeten Quellen stehen am Ende.' },
    ],
  },
];

function computeGermanGrade(percent: number): string {
  if (percent >= 92) return '1';
  if (percent >= 87) return '1-';
  if (percent >= 81) return '2+';
  if (percent >= 75) return '2';
  if (percent >= 70) return '2-';
  if (percent >= 65) return '3+';
  if (percent >= 60) return '3';
  if (percent >= 55) return '3-';
  if (percent >= 50) return '4+';
  if (percent >= 45) return '4';
  if (percent >= 38) return '4-';
  if (percent >= 30) return '5+';
  if (percent >= 25) return '5';
  if (percent >= 18) return '5-';
  return '6';
}

function escapeHtml(s: string): string {
  return s
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

interface RubricChecklistModalProps {
  open: boolean;
  onClose: () => void;
  defaultTeacher?: string;
  onInsertIntoWorksheet?: (payload: {
    mode: 'rubric' | 'checklist';
    title: string;
    rows: string[][];
    checklistItems?: string[];
  }) => void;
}

export const RubricChecklistModal: React.FC<RubricChecklistModalProps> = ({
  open,
  onClose,
  defaultTeacher = '',
  onInsertIntoWorksheet,
}) => {
  const [mode, setMode] = useState<'rubric' | 'checklist'>('rubric');
  const [title, setTitle] = useState(PRESETS[0].title);
  const [subject, setSubject] = useState(PRESETS[0].subject);
  const [className, setClassName] = useState('Klasse 7a');
  const [studentName, setStudentName] = useState('');
  const [blankForPrint, setBlankForPrint] = useState(true);
  const [teacherComment, setTeacherComment] = useState('');

  const [criteria, setCriteria] = useState<RubricCriterion[]>(() =>
    (PRESETS[0].criteria || []).map((c) => ({ ...c, id: uid('rc'), awarded: null }))
  );
  const [items, setItems] = useState<ChecklistItem[]>(() =>
    (PRESETS[4].items || []).map((it) => ({ ...it, id: uid('ci'), done: false }))
  );

  const stats = useMemo(() => {
    const maxTotal = criteria.reduce((s, c) => s + (Number(c.maxPoints) || 0), 0);
    const anyScored = criteria.some((c) => c.awarded !== null);
    const achieved = criteria.reduce((s, c) => s + (c.awarded ?? 0), 0);
    const pct = maxTotal > 0 ? (achieved / maxTotal) * 100 : 0;
    return {
      maxTotal,
      achieved,
      anyScored,
      pct,
      grade: computeGermanGrade(pct),
    };
  }, [criteria]);

  if (!open) return null;

  const applyPreset = (p: RubricPreset) => {
    setMode(p.mode);
    setTitle(p.title);
    setSubject(p.subject);
    if (p.mode === 'rubric' && p.criteria) {
      setCriteria(p.criteria.map((c) => ({ ...c, id: uid('rc'), awarded: null })));
    } else if (p.mode === 'checklist' && p.items) {
      setItems(p.items.map((it) => ({ ...it, id: uid('ci'), done: false })));
    }
  };

  const printSheet = () => {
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

    const bodyHtml =
      mode === 'rubric'
        ? `
          <table>
            <thead>
              <tr>
                <th style="width:22%">Kriterium</th>
                <th style="width:16%">Sehr gut (volle P.)</th>
                <th style="width:16%">Gut</th>
                <th style="width:16%">Befriedigend</th>
                <th style="width:16%">Ausbaufähig</th>
                <th style="width:14%;text-align:center">Punkte</th>
              </tr>
            </thead>
            <tbody>
              ${criteria
                .map((c) => {
                  const pts = blankForPrint || c.awarded === null ? '____' : String(c.awarded);
                  return `<tr>
                    <td><strong>${escapeHtml(c.label)}</strong></td>
                    ${c.levels
                      .map((lv, idx) => {
                        const lvTarget =
                          idx === 0
                            ? c.maxPoints
                            : idx === 1
                            ? Math.round(c.maxPoints * 0.75)
                            : idx === 2
                            ? Math.round(c.maxPoints * 0.5)
                            : Math.round(c.maxPoints * 0.25);
                        const isPicked = !blankForPrint && c.awarded === lvTarget;
                        return `<td class="${isPicked ? 'picked' : ''}">${escapeHtml(lv)}</td>`;
                      })
                      .join('')}
                    <td style="text-align:center;font-weight:700">${pts} / ${c.maxPoints}</td>
                  </tr>`;
                })
                .join('')}
            </tbody>
          </table>
          <div class="summary">
            <div><strong>Gesamtpunktzahl:</strong> ${blankForPrint || !stats.anyScored ? '_____' : stats.achieved} / ${stats.maxTotal} Punkte</div>
            <div><strong>Note:</strong> ${blankForPrint || !stats.anyScored ? '________' : `${stats.grade} (${stats.pct.toFixed(0)}%)`}</div>
          </div>
        `
        : `
          <table>
            <thead>
              <tr>
                <th style="width:22%">Bereich</th>
                <th style="width:60%">Kriterium zur Selbstkontrolle</th>
                <th style="width:9%;text-align:center">Ja</th>
                <th style="width:9%;text-align:center">Offen</th>
              </tr>
            </thead>
            <tbody>
              ${items
                .map(
                  (it) => `<tr>
                    <td>${escapeHtml(it.category)}</td>
                    <td>${escapeHtml(it.text)}</td>
                    <td style="text-align:center;font-size:16px">${!blankForPrint && it.done ? '☑' : '☐'}</td>
                    <td style="text-align:center;font-size:16px">${!blankForPrint && !it.done ? '☑' : '☐'}</td>
                  </tr>`
                )
                .join('')}
            </tbody>
          </table>
        `;

    doc.open();
    doc.write(`<!doctype html>
<html lang="de"><head><meta charset="utf-8" /><title>${escapeHtml(title)}</title>
<style>
  @page { size: A4 portrait; margin: 16mm; }
  body { font-family: "Plus Jakarta Sans", Arial, sans-serif; color: #0f172a; font-size: 11px; }
  h1 { margin: 0 0 6px; font-size: 20px; }
  .meta { display: flex; flex-wrap: wrap; gap: 18px; border-top: 2px solid #0f172a; border-bottom: 1px solid #cbd5e1; padding: 8px 0; margin: 10px 0 16px; font-size: 11px; }
  table { width: 100%; border-collapse: collapse; margin-top: 8px; }
  th, td { border: 1px solid #cbd5e1; padding: 8px; text-align: left; vertical-align: top; line-height: 1.35; }
  th { background: #f1f5f9; font-weight: 700; }
  td.picked { background: #e0f2fe; font-weight: 600; }
  .summary { display: flex; justify-content: space-between; margin-top: 16px; padding: 10px 14px; border: 1.5px solid #0f172a; font-size: 13px; }
  .notes { margin-top: 18px; border: 1px solid #cbd5e1; min-height: 70px; padding: 10px; }
  .sig { display: flex; justify-content: space-between; margin-top: 32px; font-size: 11px; }
</style></head>
<body>
  <h1>${escapeHtml(title)}</h1>
  <div class="meta">
    <span><strong>Fach:</strong> ${escapeHtml(subject)}</span>
    <span><strong>Klasse:</strong> ${escapeHtml(className)}</span>
    <span><strong>Name:</strong> ${blankForPrint || !studentName ? '__________________________' : escapeHtml(studentName)}</span>
    <span><strong>Datum:</strong> ____________</span>
  </div>
  ${bodyHtml}
  <div class="notes"><strong>Rückmeldung / Kommentar:</strong><br/>${escapeHtml(teacherComment || '')}</div>
  <div class="sig">
    <span>Lehrkraft: ${escapeHtml(defaultTeacher || '______________________')}</span>
    <span>Unterschrift Erziehungsberechtigte: ______________________</span>
  </div>
</body></html>`);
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
  };

  const handleInsert = () => {
    if (!onInsertIntoWorksheet) return;
    if (mode === 'rubric') {
      const header = ['Kriterium', 'Sehr gut', 'Gut', 'Befriedigend', 'Ausbaufähig', 'Punkte'];
      const rows = criteria.map((c) => [
        c.label,
        c.levels[0],
        c.levels[1],
        c.levels[2],
        c.levels[3],
        `___ / ${c.maxPoints}`,
      ]);
      onInsertIntoWorksheet({ mode: 'rubric', title, rows: [header, ...rows] });
    } else {
      onInsertIntoWorksheet({
        mode: 'checklist',
        title,
        rows: [],
        checklistItems: items.map((it) => `${it.category ? `${it.category}: ` : ''}${it.text}`),
      });
    }
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4 backdrop-blur-xs">
      <div className="flex h-[90vh] w-full max-w-6xl flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl dark:border-slate-800 dark:bg-[#141720]">
        {/* Header */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 px-5 py-3.5 dark:border-slate-800">
          <div>
            <h2 className="font-display text-base font-semibold text-slate-900 dark:text-white">
              Bewertungsbögen &amp; Checklisten
            </h2>
            <p className="text-xs text-slate-500">
              Punkteraster für Referate, Projekte, Aufsätze und Praxis — mit Live-Note und druckfertiger Kopiervorlage.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <div className="flex rounded-lg bg-slate-100 p-1 text-xs dark:bg-slate-800">
              <button
                onClick={() => setMode('rubric')}
                className={`inline-flex items-center gap-1 rounded-md px-3 py-1 font-medium ${
                  mode === 'rubric' ? 'bg-white text-slate-900 shadow-xs dark:bg-slate-700 dark:text-white' : 'text-slate-600 dark:text-slate-300'
                }`}
              >
                <Award className="h-3.5 w-3.5" /> Bewertungsbogen
              </button>
              <button
                onClick={() => setMode('checklist')}
                className={`inline-flex items-center gap-1 rounded-md px-3 py-1 font-medium ${
                  mode === 'checklist' ? 'bg-white text-slate-900 shadow-xs dark:bg-slate-700 dark:text-white' : 'text-slate-600 dark:text-slate-300'
                }`}
              >
                <ClipboardCheck className="h-3.5 w-3.5" /> Checkliste
              </button>
            </div>
            <button
              onClick={onClose}
              className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800"
              aria-label="Schließen"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Presets Bar */}
        <div className="flex flex-wrap items-center gap-1.5 border-b border-slate-200 bg-slate-50/70 px-5 py-2 dark:border-slate-800 dark:bg-slate-900/40">
          <span className="mr-1 text-[11px] font-semibold text-slate-500">Vorlagen:</span>
          {PRESETS.map((p) => (
            <button
              key={p.id}
              onClick={() => applyPreset(p)}
              className="rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-xs font-medium text-slate-700 hover:border-[var(--accent)] hover:text-[var(--accent)] dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
            >
              {p.name}
            </button>
          ))}
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-5">
          {/* Metadata row */}
          <div className="mb-5 grid grid-cols-1 gap-3 sm:grid-cols-4">
            <div className="sm:col-span-2">
              <label className="mb-1 block text-[11px] font-medium text-slate-500">Titel</label>
              <input
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="w-full rounded-lg border border-slate-200 px-3 py-1.5 text-xs dark:border-slate-700 dark:bg-slate-900 dark:text-white"
              />
            </div>
            <div>
              <label className="mb-1 block text-[11px] font-medium text-slate-500">Fach</label>
              <input
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                className="w-full rounded-lg border border-slate-200 px-3 py-1.5 text-xs dark:border-slate-700 dark:bg-slate-900 dark:text-white"
              />
            </div>
            <div>
              <label className="mb-1 block text-[11px] font-medium text-slate-500">Klasse</label>
              <input
                value={className}
                onChange={(e) => setClassName(e.target.value)}
                className="w-full rounded-lg border border-slate-200 px-3 py-1.5 text-xs dark:border-slate-700 dark:bg-slate-900 dark:text-white"
              />
            </div>
          </div>

          {mode === 'rubric' ? (
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                <span className="text-slate-600 dark:text-slate-300">
                  Klicke auf eine Stufe, um Punkte live zu testen — oder drucke eine leere Kopiervorlage.
                </span>
                <div className="flex items-center gap-3">
                  <span className="font-mono-tabular font-semibold text-slate-900 dark:text-white">
                    {stats.anyScored ? `${stats.achieved} / ${stats.maxTotal} P. (${stats.pct.toFixed(0)}%) · Note ${stats.grade}` : `Gesamt: ${stats.maxTotal} Punkte`}
                  </span>
                  {stats.anyScored && (
                    <button
                      onClick={() => setCriteria((prev) => prev.map((c) => ({ ...c, awarded: null })))}
                      className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2 py-1 text-[11px] hover:bg-slate-50 dark:border-slate-700"
                    >
                      <RotateCcw className="h-3 w-3" /> Zurücksetzen
                    </button>
                  )}
                </div>
              </div>

              <div className="overflow-x-auto rounded-xl border border-slate-200 dark:border-slate-800">
                <table className="w-full min-w-[780px] border-collapse text-left text-xs">
                  <thead>
                    <tr className="bg-slate-50 text-slate-600 dark:bg-slate-900 dark:text-slate-300">
                      <th className="w-48 border-b border-slate-200 p-2.5 font-semibold dark:border-slate-800">Kriterium</th>
                      <th className="border-b border-slate-200 p-2.5 font-semibold dark:border-slate-800">Sehr gut (100%)</th>
                      <th className="border-b border-slate-200 p-2.5 font-semibold dark:border-slate-800">Gut (75%)</th>
                      <th className="border-b border-slate-200 p-2.5 font-semibold dark:border-slate-800">Befriedigend (50%)</th>
                      <th className="border-b border-slate-200 p-2.5 font-semibold dark:border-slate-800">Ausbaufähig (25%)</th>
                      <th className="w-24 border-b border-slate-200 p-2.5 text-center font-semibold dark:border-slate-800">Max. P.</th>
                      <th className="w-10 border-b border-slate-200 p-2.5 dark:border-slate-800" />
                    </tr>
                  </thead>
                  <tbody>
                    {criteria.map((c) => (
                      <tr key={c.id} className="border-b border-slate-100 dark:border-slate-800">
                        <td className="p-2 align-top">
                          <input
                            value={c.label}
                            onChange={(e) =>
                              setCriteria((prev) =>
                                prev.map((x) => (x.id === c.id ? { ...x, label: e.target.value } : x))
                              )
                            }
                            className="w-full rounded border border-transparent px-1.5 py-1 font-semibold hover:border-slate-200 focus:border-[var(--accent)] focus:outline-none dark:bg-transparent dark:text-white"
                          />
                        </td>
                        {c.levels.map((lv, idx) => {
                          const targetPts =
                            idx === 0
                              ? c.maxPoints
                              : idx === 1
                              ? Math.round(c.maxPoints * 0.75)
                              : idx === 2
                              ? Math.round(c.maxPoints * 0.5)
                              : Math.round(c.maxPoints * 0.25);
                          const selected = c.awarded === targetPts;
                          return (
                            <td
                              key={idx}
                              onClick={() => {
                                setBlankForPrint(false);
                                setCriteria((prev) =>
                                  prev.map((x) =>
                                    x.id === c.id
                                      ? { ...x, awarded: x.awarded === targetPts ? null : targetPts }
                                      : x
                                  )
                                );
                              }}
                              className={`cursor-pointer p-2 align-top transition-colors ${
                                selected
                                  ? 'bg-[var(--accent-soft)] text-slate-900 dark:text-white'
                                  : 'hover:bg-slate-50 dark:hover:bg-slate-800/50'
                              }`}
                            >
                              <textarea
                                rows={2}
                                value={lv}
                                onClick={(e) => e.stopPropagation()}
                                onChange={(e) => {
                                  const val = e.target.value;
                                  setCriteria((prev) =>
                                    prev.map((x) => {
                                      if (x.id !== c.id) return x;
                                      const nextLv = [...x.levels] as [string, string, string, string];
                                      nextLv[idx] = val;
                                      return { ...x, levels: nextLv };
                                    })
                                  );
                                }}
                                className="w-full resize-none rounded border border-transparent bg-transparent p-1 text-[11px] leading-snug hover:border-slate-200 focus:border-[var(--accent)] focus:outline-none"
                              />
                              <div className="mt-1 text-[10px] font-medium text-slate-500">
                                {selected ? `Gewählt: ${targetPts} P.` : `${targetPts} P.`}
                              </div>
                            </td>
                          );
                        })}
                        <td className="p-2 text-center align-top">
                          <input
                            type="number"
                            min={1}
                            max={50}
                            value={c.maxPoints}
                            onChange={(e) =>
                              setCriteria((prev) =>
                                prev.map((x) =>
                                  x.id === c.id
                                    ? { ...x, maxPoints: Math.max(1, Number(e.target.value) || 1), awarded: null }
                                    : x
                                )
                              )
                            }
                            className="font-mono-tabular w-14 rounded border border-slate-200 px-1.5 py-1 text-center dark:border-slate-700 dark:bg-slate-900"
                          />
                        </td>
                        <td className="p-2 text-center align-top">
                          <button
                            onClick={() => setCriteria((prev) => prev.filter((x) => x.id !== c.id))}
                            className="rounded p-1 text-slate-400 hover:text-red-600"
                            title="Kriterium entfernen"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <button
                onClick={() =>
                  setCriteria((prev) => [
                    ...prev,
                    {
                      id: uid('rc'),
                      label: 'Neues Kriterium',
                      maxPoints: 4,
                      levels: ['Sehr überzeugend', 'Gut erfüllt', 'Teilweise erfüllt', 'Noch ausbaufähig'],
                      awarded: null,
                    },
                  ])
                }
                className="inline-flex items-center gap-1.5 rounded-lg border border-dashed border-slate-300 px-3 py-1.5 text-xs font-medium text-slate-700 hover:border-[var(--accent)] hover:text-[var(--accent)] dark:border-slate-700 dark:text-slate-300"
              >
                <Plus className="h-3.5 w-3.5" /> Kriterium hinzufügen
              </button>
            </div>
          ) : (
            <div className="space-y-2">
              {items.map((it) => (
                <div
                  key={it.id}
                  className="flex flex-wrap items-center gap-2 rounded-xl border border-slate-200 p-2.5 dark:border-slate-800"
                >
                  <input
                    type="checkbox"
                    checked={it.done}
                    onChange={(e) => {
                      setBlankForPrint(false);
                      setItems((prev) =>
                        prev.map((x) => (x.id === it.id ? { ...x, done: e.target.checked } : x))
                      );
                    }}
                    className="h-4 w-4 accent-[var(--accent)]"
                  />
                  <input
                    value={it.category}
                    onChange={(e) =>
                      setItems((prev) =>
                        prev.map((x) => (x.id === it.id ? { ...x, category: e.target.value } : x))
                      )
                    }
                    placeholder="Bereich"
                    className="w-32 rounded-lg border border-slate-200 px-2 py-1 text-xs font-medium dark:border-slate-700 dark:bg-slate-900"
                  />
                  <input
                    value={it.text}
                    onChange={(e) =>
                      setItems((prev) =>
                        prev.map((x) => (x.id === it.id ? { ...x, text: e.target.value } : x))
                      )
                    }
                    placeholder="Checklisten-Punkt…"
                    className="min-w-[240px] flex-1 rounded-lg border border-slate-200 px-2.5 py-1 text-xs dark:border-slate-700 dark:bg-slate-900"
                  />
                  <button
                    onClick={() => setItems((prev) => prev.filter((x) => x.id !== it.id))}
                    className="rounded p-1 text-slate-400 hover:text-red-600"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              ))}
              <button
                onClick={() =>
                  setItems((prev) => [
                    ...prev,
                    { id: uid('ci'), category: 'Allgemein', text: 'Neuer Kontrollpunkt', done: false },
                  ])
                }
                className="inline-flex items-center gap-1.5 rounded-lg border border-dashed border-slate-300 px-3 py-1.5 text-xs font-medium text-slate-700 hover:border-[var(--accent)] hover:text-[var(--accent)] dark:border-slate-700 dark:text-slate-300"
              >
                <Plus className="h-3.5 w-3.5" /> Punkt hinzufügen
              </button>
            </div>
          )}

          {/* Optional student name & teacher comment */}
          <div className="mt-5 grid grid-cols-1 gap-3 border-t border-slate-200 pt-4 sm:grid-cols-2 dark:border-slate-800">
            <div>
              <label className="mb-1 block text-[11px] font-medium text-slate-500">
                Schülername (optional für Einzelausdruck)
              </label>
              <input
                value={studentName}
                onChange={(e) => setStudentName(e.target.value)}
                placeholder="leer lassen für leere Kopiervorlage"
                className="w-full rounded-lg border border-slate-200 px-3 py-1.5 text-xs dark:border-slate-700 dark:bg-slate-900"
              />
            </div>
            <div>
              <label className="mb-1 block text-[11px] font-medium text-slate-500">
                Rückmeldung / Hinweis (optional)
              </label>
              <input
                value={teacherComment}
                onChange={(e) => setTeacherComment(e.target.value)}
                placeholder="Kurzer Kommentar für den Ausdruck…"
                className="w-full rounded-lg border border-slate-200 px-3 py-1.5 text-xs dark:border-slate-700 dark:bg-slate-900"
              />
            </div>
          </div>
        </div>

        {/* Footer Actions */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-200 bg-slate-50/70 px-5 py-3 dark:border-slate-800 dark:bg-slate-900/40">
          <label className="inline-flex items-center gap-2 text-xs text-slate-700 dark:text-slate-300">
            <input
              type="checkbox"
              checked={blankForPrint}
              onChange={(e) => setBlankForPrint(e.target.checked)}
              className="h-4 w-4 accent-[var(--accent)]"
            />
            Leere Kopiervorlage drucken (ohne eingetragene Punkte/Häkchen)
          </label>
          <div className="flex items-center gap-2">
            {onInsertIntoWorksheet && (
              <button
                onClick={handleInsert}
                className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-4 py-2 text-xs font-semibold text-white hover:bg-emerald-700"
              >
                <Plus className="h-3.5 w-3.5" /> Ins Arbeitsblatt einfügen
              </button>
            )}
            <button
              onClick={printSheet}
              className="inline-flex items-center gap-1.5 rounded-xl bg-[var(--accent)] px-4 py-2 text-xs font-semibold text-white hover:bg-[var(--accent-hover)]"
            >
              <Printer className="h-3.5 w-3.5" /> Bogen drucken (A4)
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
