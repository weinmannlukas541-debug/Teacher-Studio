import React, { useMemo, useState } from 'react';
import {
  X,
  Shuffle,
  BarChart3,
  Printer,
  FileText,
  Scale,
  PenLine,
  Copy,
  Check,
  Table2,
} from 'lucide-react';
import { ExamProject, ExamTask } from '../types/studio';
import { uid } from '../services/storage';

type ExamToolTab = 'mixer' | 'balance' | 'mirror' | 'slips' | 'announcement' | 'scaleTable';

interface ExamPowerToolsModalProps {
  open: boolean;
  onClose: () => void;
  exam: ExamProject;
  schoolName?: string;
  teacherName?: string;
  onCreateVariant: (variant: ExamProject) => void;
  onUpdateExam: (updater: (ex: ExamProject) => ExamProject) => void;
}

function escapeHtml(s: string): string {
  return s
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function shuffleArray<T>(arr: T[]): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function openPrintHtml(html: string, title: string, landscape = false) {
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
  @page { size: A4 ${landscape ? 'landscape' : 'portrait'}; margin: 12mm; }
  body { font-family: "Plus Jakarta Sans", Arial, sans-serif; color: #0f172a; margin: 0; font-size: 11px; }
</style></head><body>${html}</body></html>`);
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

export const ExamPowerToolsModal: React.FC<ExamPowerToolsModalProps> = ({
  open,
  onClose,
  exam,
  schoolName = 'Meine Schule',
  teacherName = '',
  onCreateVariant,
  onUpdateExam,
}) => {
  const [tab, setTab] = useState<ExamToolTab>('mixer');

  // 1. Mixer state
  const [variantLabel, setVariantLabel] = useState<'B' | 'C'>('B');
  const [shuffleTasks, setShuffleTasks] = useState(true);
  const [keepFirstTask, setKeepFirstTask] = useState(false);
  const [shuffleMcOptions, setShuffleMcOptions] = useState(true);
  const [shuffleMatching, setShuffleMatching] = useState(true);
  const [shuffleVocab, setShuffleVocab] = useState(true);
  const [shuffleTrueFalse, setShuffleTrueFalse] = useState(true);
  const [mixerCreatedMsg, setMixerCreatedMsg] = useState<string | null>(null);

  // 2. Scale state
  const [targetPoints, setTargetPoints] = useState<number>(40);

  // 3. Notenspiegel state
  const [gradeCounts, setGradeCounts] = useState<[number, number, number, number, number, number]>([
    2, 6, 8, 5, 2, 1,
  ]);
  const [quickPointsInput, setQuickPointsInput] = useState('');

  // 4. Slips state
  const [slipsPerPage, setSlipsPerPage] = useState<4 | 6>(4);
  const [showMirrorOnSlip, setShowMirrorOnSlip] = useState(true);
  const [returnDate, setReturnDate] = useState(
    new Date(Date.now() + 7 * 86400000).toISOString().slice(0, 10)
  );

  // 5. Announcement state
  const [studyTips, setStudyTips] = useState(
    'Wiederhole den Tafelaufschrieb, rechne alle Übungsaufgaben noch einmal durch und packe alle Hilfsmittel am Vorabend ein.'
  );
  const [copiedAnnouncement, setCopiedAnnouncement] = useState(false);

  // 6. Scale table state
  const [stepHalf, setStepHalf] = useState(true);

  const totalPoints = useMemo(
    () => exam.tasks.reduce((sum, t) => sum + (Number(t.points) || 0), 0),
    [exam.tasks]
  );

  const balance = useMemo(() => {
    const afb = { 'AFB I': 0, 'AFB II': 0, 'AFB III': 0 };
    const diff = { Leicht: 0, Mittel: 0, Anspruchsvoll: 0 };
    const formats: Record<string, number> = {};

    exam.tasks.forEach((t) => {
      const p = Number(t.points) || 0;
      const a = t.afbLevel || 'AFB II';
      afb[a] = (afb[a] || 0) + p;
      diff[t.difficulty] = (diff[t.difficulty] || 0) + p;
      formats[t.taskFormat] = (formats[t.taskFormat] || 0) + 1;
    });

    const pct = (val: number) => (totalPoints > 0 ? Math.round((val / totalPoints) * 100) : 0);
    const minPerPoint = totalPoints > 0 ? exam.durationMinutes / totalPoints : 0;
    const recommendedMin = Math.round(totalPoints * 1.35);

    return {
      afb,
      diff,
      formats,
      pct,
      minPerPoint,
      recommendedMin,
    };
  }, [exam.tasks, exam.durationMinutes, totalPoints]);

  const mirrorStats = useMemo(() => {
    const totalStudents = gradeCounts.reduce((a, b) => a + b, 0);
    const weightedSum = gradeCounts.reduce((sum, cnt, idx) => sum + cnt * (idx + 1), 0);
    const avg = totalStudents > 0 ? weightedSum / totalStudents : 0;
    const passed = gradeCounts[0] + gradeCounts[1] + gradeCounts[2] + gradeCounts[3];
    const passPct = totalStudents > 0 ? Math.round((passed / totalStudents) * 100) : 0;
    const maxCount = Math.max(1, ...gradeCounts);
    return { totalStudents, avg, passPct, maxCount };
  }, [gradeCounts]);

  const scaleRows = useMemo(() => {
    const sorted = [...exam.gradingScale].sort((a, b) => b.minPercent - a.minPercent);
    const step = stepHalf ? 0.5 : 1;
    const rows: { pts: number; pct: number; grade: string }[] = [];
    for (let p = totalPoints; p >= 0; p = Math.round((p - step) * 10) / 10) {
      const pct = totalPoints > 0 ? (p / totalPoints) * 100 : 0;
      const match = sorted.find((g) => pct + 0.0001 >= g.minPercent) || sorted[sorted.length - 1];
      rows.push({
        pts: p,
        pct,
        grade: match?.gradeLabel || '—',
      });
      if (rows.length > 260) break;
    }
    return rows;
  }, [exam.gradingScale, totalPoints, stepHalf]);

  if (!open) return null;

  const generateShuffledVariant = () => {
    const clonedTasks: ExamTask[] = exam.tasks.map((t) => JSON.parse(JSON.stringify(t)));

    let reordered = clonedTasks;
    if (shuffleTasks && clonedTasks.length > 1) {
      if (keepFirstTask) {
        reordered = [clonedTasks[0], ...shuffleArray(clonedTasks.slice(1))];
      } else {
        reordered = shuffleArray(clonedTasks);
      }
    }

    const finalTasks = reordered.map((task, idx) => {
      const next: ExamTask = { ...task, id: uid('ext'), number: idx + 1 };

      if (shuffleMcOptions && task.taskFormat === 'multipleChoice' && task.mcOptions && task.mcOptions.length > 1) {
        const indexed = task.mcOptions.map((opt, origIdx) => ({ opt, origIdx }));
        const shuffled = shuffleArray(indexed);
        next.mcOptions = shuffled.map((x) => x.opt);

        if (task.mcMultiCorrect && task.mcMultiCorrect.length > 0) {
          next.mcMultiCorrect = shuffled
            .map((x, newIdx) => (task.mcMultiCorrect!.includes(x.origIdx) ? newIdx : -1))
            .filter((i) => i >= 0);
        } else if (typeof task.mcCorrectIndex === 'number') {
          const found = shuffled.findIndex((x) => x.origIdx === task.mcCorrectIndex);
          next.mcCorrectIndex = found >= 0 ? found : 0;
        }
      }

      if (shuffleMatching && task.taskFormat === 'zuordnung' && task.matchingPairs && task.matchingPairs.length > 1) {
        next.matchingPairs = shuffleArray(task.matchingPairs);
      }

      if (shuffleVocab && task.taskFormat === 'vokabeln' && task.vocabPairs && task.vocabPairs.length > 1) {
        next.vocabPairs = shuffleArray(task.vocabPairs);
      }

      if (shuffleTrueFalse && task.taskFormat === 'wahrFalsch' && task.trueFalseItems && task.trueFalseItems.length > 1) {
        next.trueFalseItems = shuffleArray(task.trueFalseItems);
      }

      return next;
    });

    const baseTitle = exam.title.replace(/\s*\(Gruppe [ABC]\)\s*$/i, '');
    const newExam: ExamProject = {
      ...JSON.parse(JSON.stringify(exam)),
      id: uid('ex'),
      title: `${baseTitle} (Gruppe ${variantLabel})`,
      variantLabel,
      tasks: finalTasks,
      updatedAt: new Date().toISOString(),
    };

    onCreateVariant(newExam);
    setMixerCreatedMsg(`Gruppe ${variantLabel} wurde erstellt und geöffnet.`);
    window.setTimeout(() => setMixerCreatedMsg(null), 4000);
  };

  const applyPointScaling = () => {
    if (totalPoints <= 0 || targetPoints <= 0) return;
    const factor = targetPoints / totalPoints;
    onUpdateExam((ex) => {
      const scaled = ex.tasks.map((t) => ({
        ...t,
        points: Math.max(0.5, Math.round(t.points * factor * 2) / 2),
      }));
      const currentSum = scaled.reduce((s, t) => s + t.points, 0);
      const diff = Math.round((targetPoints - currentSum) * 2) / 2;
      if (diff !== 0 && scaled.length > 0) {
        const lastIdx = scaled.length - 1;
        scaled[lastIdx] = {
          ...scaled[lastIdx],
          points: Math.max(0.5, Math.round((scaled[lastIdx].points + diff) * 2) / 2),
        };
      }
      return { ...ex, tasks: scaled };
    });
  };

  const parseQuickPointsToMirror = () => {
    const nums = quickPointsInput
      .split(/[\s,;]+/)
      .map((s) => parseFloat(s.replace(',', '.')))
      .filter((n) => Number.isFinite(n) && n >= 0);
    if (nums.length === 0 || totalPoints <= 0) return;

    const sortedScale = [...exam.gradingScale].sort((a, b) => b.minPercent - a.minPercent);
    const nextCounts: [number, number, number, number, number, number] = [0, 0, 0, 0, 0, 0];

    nums.forEach((p) => {
      const pct = (p / totalPoints) * 100;
      const idx = sortedScale.findIndex((g) => pct + 0.0001 >= g.minPercent);
      const gradeIdx = idx >= 0 && idx < 6 ? idx : 5;
      nextCounts[gradeIdx] += 1;
    });
    setGradeCounts(nextCounts);
  };

  const printSlips = () => {
    const cols = 2;
    const rows = slipsPerPage / 2;
    const mirrorHtml = showMirrorOnSlip
      ? `<table class="mirror">
          <tr><th>Note</th><th>1</th><th>2</th><th>3</th><th>4</th><th>5</th><th>6</th><th>Ø</th></tr>
          <tr><td><strong>Anzahl</strong></td>${gradeCounts.map((c) => `<td>${c}</td>`).join('')}<td><strong>${mirrorStats.avg.toFixed(2).replace('.', ',')}</strong></td></tr>
        </table>`
      : '';

    const slipCard = `
      <div class="slip">
        <div class="slip-head">
          <span><strong>${escapeHtml(exam.examType)}</strong> · ${escapeHtml(exam.subject)} (${escapeHtml(exam.gradeLevel)})</span>
          <span>${exam.examDate ? new Date(exam.examDate).toLocaleDateString('de-DE') : ''}</span>
        </div>
        <h3>${escapeHtml(exam.title)}</h3>
        <div class="fields">
          <div>Name: _________________________</div>
          <div>Punkte: _____ / ${totalPoints} &nbsp;&nbsp; Note: _______</div>
        </div>
        ${mirrorHtml}
        <div class="sig">
          <span>Kenntnisnahme bis: ${returnDate ? new Date(returnDate).toLocaleDateString('de-DE') : '__________'}</span>
          <span>Unterschrift Eltern: ______________________</span>
        </div>
      </div>`;

    openPrintHtml(
      `<style>
        .grid { display: grid; grid-template-columns: repeat(${cols}, 1fr); gap: 8mm; }
        .slip { border: 1.5px dashed #64748b; padding: 6mm; border-radius: 3mm; page-break-inside: avoid; height: ${rows === 2 ? '122mm' : '79mm'}; box-sizing: border-box; display: flex; flex-direction: column; justify-content: space-between; }
        .slip-head { display: flex; justify-content: space-between; font-size: 9.5px; color: #475569; }
        .slip h3 { margin: 4px 0 6px; font-size: 13px; }
        .fields { display: flex; flex-direction: column; gap: 5px; font-size: 11px; margin-bottom: 6px; }
        .mirror { width: 100%; border-collapse: collapse; font-size: 9.5px; margin: 4px 0; }
        .mirror th, .mirror td { border: 1px solid #cbd5e1; text-align: center; padding: 3px; }
        .mirror th { background: #f1f5f9; }
        .sig { display: flex; justify-content: space-between; font-size: 9.5px; border-top: 1px solid #e2e8f0; padding-top: 6px; }
      </style>
      <div class="grid">${Array.from({ length: slipsPerPage }).map(() => slipCard).join('')}</div>`,
      `Rückgabezettel – ${exam.title}`
    );
  };

  const printAnnouncement = () => {
    const topicLines = exam.tasks
      .map((t, i) => `<li><strong>${escapeHtml(t.title)}</strong> (${t.points} P. · ${escapeHtml(t.difficulty)})</li>`)
      .join('');
    const card = `
      <div class="card">
        <div class="meta">${escapeHtml(schoolName)} · ${escapeHtml(exam.subject)} · ${escapeHtml(exam.gradeLevel)}${teacherName ? ` · ${escapeHtml(teacherName)}` : ''}</div>
        <h2>Was kommt in der ${escapeHtml(exam.examType)} dran?</h2>
        <h3>${escapeHtml(exam.title)}</h3>
        <div class="facts">
          <span><strong>Termin:</strong> ${exam.examDate ? new Date(exam.examDate).toLocaleDateString('de-DE') : '____________'}</span>
          <span><strong>Dauer:</strong> ${exam.durationMinutes} Minuten</span>
          <span><strong>Hilfsmittel:</strong> ${escapeHtml(exam.allowedTools || 'Dokumentenechter Stift')}</span>
        </div>
        <div class="label">Prüfungsthemen &amp; Schwerpunkte:</div>
        <ul>${topicLines}</ul>
        <div class="tips"><strong>Lerntipp:</strong> ${escapeHtml(studyTips)}</div>
      </div>`;

    openPrintHtml(
      `<style>
        .sheet { display: flex; flex-direction: column; gap: 10mm; }
        .card { border: 1.5px dashed #64748b; border-radius: 4mm; padding: 8mm; height: 125mm; box-sizing: border-box; display: flex; flex-direction: column; justify-content: space-between; }
        .meta { font-size: 10px; color: #475569; }
        .card h2 { margin: 4px 0 2px; font-size: 17px; }
        .card h3 { margin: 0 0 8px; font-size: 12px; color: #334155; font-weight: 600; }
        .facts { display: flex; flex-wrap: wrap; gap: 14px; background: #f8fafc; border: 1px solid #e2e8f0; padding: 6px 10px; border-radius: 2mm; font-size: 10.5px; }
        .label { font-size: 11px; font-weight: 700; margin-top: 8px; }
        ul { margin: 4px 0 8px; padding-left: 18px; font-size: 11px; line-height: 1.45; }
        .tips { border-top: 1px solid #cbd5e1; padding-top: 6px; font-size: 10.5px; color: #334155; }
      </style>
      <div class="sheet">${card}${card}</div>`,
      `Themenzettel – ${exam.title}`
    );
  };

  const printScaleTable = () => {
    const rowsHtml = scaleRows
      .map(
        (r) => `<tr><td>${r.pts.toFixed(stepHalf ? 1 : 0).replace('.', ',')}</td><td>${r.pct.toFixed(1).replace('.', ',')}%</td><td><strong>${escapeHtml(r.grade)}</strong></td></tr>`
      )
      .join('');
    openPrintHtml(
      `<style>
        h1 { font-size: 17px; margin: 0 0 4px; }
        p { font-size: 11px; color: #475569; margin: 0 0 12px; }
        .cols { column-count: 2; column-gap: 12mm; }
        table { width: 100%; border-collapse: collapse; font-size: 10.5px; }
        th, td { border: 1px solid #cbd5e1; padding: 3px 8px; text-align: left; }
        th { background: #f1f5f9; }
      </style>
      <h1>Notentabelle: ${escapeHtml(exam.title)}</h1>
      <p>${escapeHtml(exam.subject)} · ${escapeHtml(exam.gradeLevel)} · Maximalpunktzahl: ${totalPoints} P.</p>
      <div class="cols"><table><thead><tr><th>Punkte</th><th>Prozent</th><th>Note</th></tr></thead><tbody>${rowsHtml}</tbody></table></div>`,
      `Notentabelle – ${exam.title}`
    );
  };

  const copyAnnouncementText = () => {
    const text = [
      `Info zur ${exam.examType}: ${exam.title}`,
      `Fach: ${exam.subject} (${exam.gradeLevel}) · Termin: ${exam.examDate ? new Date(exam.examDate).toLocaleDateString('de-DE') : '—'} · Dauer: ${exam.durationMinutes} Min.`,
      `Hilfsmittel: ${exam.allowedTools || 'Dokumentenechter Stift'}`,
      '',
      'Themen:',
      ...exam.tasks.map((t, i) => `${i + 1}. ${t.title} (${t.points} P.)`),
      '',
      `Lerntipp: ${studyTips}`,
    ].join('\n');
    navigator.clipboard?.writeText(text).catch(() => {});
    setCopiedAnnouncement(true);
    window.setTimeout(() => setCopiedAnnouncement(false), 1800);
  };

  const tabs: { id: ExamToolTab; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
    { id: 'mixer', label: 'A/B/C-Mischer', icon: Shuffle },
    { id: 'balance', label: 'Balance & Skalieren', icon: Scale },
    { id: 'mirror', label: 'Notenspiegel', icon: BarChart3 },
    { id: 'slips', label: 'Rückgabezettel', icon: PenLine },
    { id: 'announcement', label: 'Themen-Info', icon: FileText },
    { id: 'scaleTable', label: 'Punktetabelle', icon: Table2 },
  ];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4 backdrop-blur-xs">
      <div className="flex max-h-[90vh] w-full max-w-5xl flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl dark:border-slate-800 dark:bg-[#141720]">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-200 px-5 py-3.5 dark:border-slate-800">
          <div>
            <h2 className="font-display text-base font-semibold text-slate-900 dark:text-white">
              Klassenarbeits-Werkzeuge
            </h2>
            <p className="text-xs text-slate-500">
              {exam.title} · {exam.tasks.length} Aufgaben · {totalPoints} Punkte · {exam.durationMinutes} Min.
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

        {/* Tabs */}
        <div className="flex flex-wrap gap-1.5 border-b border-slate-200 bg-slate-50/70 px-5 py-2.5 dark:border-slate-800 dark:bg-slate-900/40">
          {tabs.map((t) => {
            const Icon = t.icon;
            return (
              <button
                key={t.id}
                onClick={() => setTab(t.id)}
                className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium whitespace-nowrap transition-colors ${
                  tab === t.id
                    ? 'bg-[var(--accent)] text-white'
                    : 'bg-white text-slate-700 hover:bg-slate-100 dark:bg-slate-800 dark:text-slate-200'
                }`}
              >
                <Icon className="h-3.5 w-3.5" />
                {t.label}
              </button>
            );
          })}
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-5">
          {tab === 'mixer' && (
            <div className="space-y-4 text-xs">
              <p className="text-slate-600 dark:text-slate-300">
                Erstellt eine echte Zufallsvariante gegen Abschreiben — inklusive automatisch angepasstem Lösungsblatt für Multiple-Choice, Zuordnungen, Wahr/Falsch und Vokabeln.
              </p>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="space-y-2.5 rounded-xl border border-slate-200 p-4 dark:border-slate-800">
                  <div className="font-semibold text-slate-900 dark:text-white">Ziel-Gruppe</div>
                  <div className="flex gap-2">
                    {(['B', 'C'] as const).map((grp) => (
                      <button
                        key={grp}
                        onClick={() => setVariantLabel(grp)}
                        className={`flex-1 rounded-lg py-2 font-semibold ${
                          variantLabel === grp
                            ? 'bg-[var(--accent)] text-white'
                            : 'border border-slate-200 dark:border-slate-700'
                        }`}
                      >
                        Gruppe {grp}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="space-y-2 rounded-xl border border-slate-200 p-4 dark:border-slate-800">
                  <div className="font-semibold text-slate-900 dark:text-white">Was soll gemischt werden?</div>
                  {[
                    { checked: shuffleTasks, set: setShuffleTasks, label: 'Aufgaben-Reihenfolge zufällig mischen' },
                    { checked: keepFirstTask, set: setKeepFirstTask, label: 'Aufgabe 1 als Einstieg vorne lassen', disabled: !shuffleTasks },
                    { checked: shuffleMcOptions, set: setShuffleMcOptions, label: 'Multiple-Choice-Antworten mischen (Lösung bleibt korrekt!)' },
                    { checked: shuffleTrueFalse, set: setShuffleTrueFalse, label: 'Wahr/Falsch-Aussagen mischen' },
                    { checked: shuffleMatching, set: setShuffleMatching, label: 'Zuordnungs-Paare mischen' },
                    { checked: shuffleVocab, set: setShuffleVocab, label: 'Vokabel-Reihenfolge mischen' },
                  ].map((opt, idx) => (
                    <label
                      key={idx}
                      className={`flex items-center gap-2 ${opt.disabled ? 'opacity-40' : ''}`}
                    >
                      <input
                        type="checkbox"
                        checked={opt.checked}
                        disabled={opt.disabled}
                        onChange={(e) => opt.set(e.target.checked)}
                        className="h-4 w-4 accent-[var(--accent)]"
                      />
                      <span>{opt.label}</span>
                    </label>
                  ))}
                </div>
              </div>

              {mixerCreatedMsg && (
                <div className="rounded-xl bg-emerald-50 px-4 py-2.5 font-medium text-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-300">
                  {mixerCreatedMsg}
                </div>
              )}

              <button
                onClick={generateShuffledVariant}
                className="inline-flex items-center gap-2 rounded-xl bg-[var(--accent)] px-5 py-2.5 text-xs font-semibold text-white hover:bg-[var(--accent-hover)]"
              >
                <Shuffle className="h-4 w-4" /> Gruppe {variantLabel} jetzt gemischt erstellen
              </button>
            </div>
          )}

          {tab === 'balance' && (
            <div className="space-y-6 text-xs">
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                <div className="space-y-3 rounded-xl border border-slate-200 p-4 dark:border-slate-800">
                  <h3 className="font-semibold text-slate-900 dark:text-white">
                    Anforderungsbereiche (AFB-Verteilung)
                  </h3>
                  {(['AFB I', 'AFB II', 'AFB III'] as const).map((level) => {
                    const val = balance.afb[level];
                    const p = balance.pct(val);
                    const hint =
                      level === 'AFB I'
                        ? 'Reproduktion (Richtwert ~30%)'
                        : level === 'AFB II'
                        ? 'Anwendung (Richtwert ~50%)'
                        : 'Transfer / Urteil (Richtwert ~20%)';
                    const color =
                      level === 'AFB I' ? '#059669' : level === 'AFB II' ? '#0284c7' : '#d97706';
                    return (
                      <div key={level} className="space-y-1">
                        <div className="flex justify-between">
                          <span className="font-medium">
                            {level} <span className="text-slate-500">· {hint}</span>
                          </span>
                          <span className="font-mono-tabular font-semibold">
                            {val} P. ({p}%)
                          </span>
                        </div>
                        <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
                          <div className="h-full rounded-full" style={{ width: `${p}%`, backgroundColor: color }} />
                        </div>
                      </div>
                    );
                  })}
                </div>

                <div className="space-y-3 rounded-xl border border-slate-200 p-4 dark:border-slate-800">
                  <h3 className="font-semibold text-slate-900 dark:text-white">
                    Schwierigkeit &amp; Zeit-Check
                  </h3>
                  {(['Leicht', 'Mittel', 'Anspruchsvoll'] as const).map((d) => {
                    const val = balance.diff[d];
                    const p = balance.pct(val);
                    return (
                      <div key={d} className="space-y-1">
                        <div className="flex justify-between">
                          <span className="font-medium">{d}</span>
                          <span className="font-mono-tabular font-semibold">
                            {val} P. ({p}%)
                          </span>
                        </div>
                        <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
                          <div
                            className="h-full rounded-full bg-[var(--accent)]"
                            style={{ width: `${p}%` }}
                          />
                        </div>
                      </div>
                    );
                  })}
                  <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-3 dark:border-slate-800">
                    <span className="text-slate-600 dark:text-slate-300">
                      Aktuell: <strong>{balance.minPerPoint.toFixed(2).replace('.', ',')} Min./Punkt</strong> · Empfohlen: ca. <strong>{balance.recommendedMin} Min.</strong>
                    </span>
                    <button
                      onClick={() =>
                        onUpdateExam((ex) => ({ ...ex, durationMinutes: Math.max(10, balance.recommendedMin) }))
                      }
                      className="rounded-lg border border-slate-200 px-2.5 py-1 font-medium hover:border-[var(--accent)] hover:text-[var(--accent)] dark:border-slate-700"
                    >
                      Zeit übernehmen
                    </button>
                  </div>
                </div>
              </div>

              <div className="rounded-xl border border-slate-200 p-4 dark:border-slate-800">
                <h3 className="mb-2 font-semibold text-slate-900 dark:text-white">
                  Aufgabenpunkte automatisch auf Wunsch-Gesamtpunktzahl skalieren
                </h3>
                <p className="mb-3 text-slate-500">
                  Aktuell: <strong>{totalPoints} Punkte</strong>. Alle Aufgaben werden proportional auf halbe oder ganze Punkte umgerechnet.
                </p>
                <div className="flex flex-wrap items-center gap-2">
                  {[20, 30, 40, 50, 60, 100].map((preset) => (
                    <button
                      key={preset}
                      onClick={() => setTargetPoints(preset)}
                      className={`rounded-lg px-3 py-1.5 font-medium ${
                        targetPoints === preset
                          ? 'bg-[var(--accent)] text-white'
                          : 'border border-slate-200 dark:border-slate-700'
                      }`}
                    >
                      {preset} P.
                    </button>
                  ))}
                  <input
                    type="number"
                    min={5}
                    max={200}
                    value={targetPoints}
                    onChange={(e) => setTargetPoints(Number(e.target.value) || 40)}
                    className="font-mono-tabular w-20 rounded-lg border border-slate-200 px-2.5 py-1.5 dark:border-slate-700 dark:bg-slate-900"
                  />
                  <button
                    onClick={applyPointScaling}
                    className="rounded-lg bg-emerald-600 px-4 py-1.5 font-semibold text-white hover:bg-emerald-700"
                  >
                    Jetzt skalieren
                  </button>
                </div>
              </div>
            </div>
          )}

          {tab === 'mirror' && (
            <div className="space-y-5 text-xs">
              <div className="rounded-xl border border-slate-200 p-4 dark:border-slate-800">
                <label className="mb-1.5 block font-semibold text-slate-900 dark:text-white">
                  Schnell-Auswertung aus Punkteliste (optional)
                </label>
                <p className="mb-2 text-slate-500">
                  Gib die erreichten Punkte der Schüler durch Leerzeichen oder Komma getrennt ein (z. B. <code>38 32,5 28 22 15</code>) — der Notenspiegel füllt sich automatisch.
                </p>
                <div className="flex flex-wrap gap-2">
                  <input
                    value={quickPointsInput}
                    onChange={(e) => setQuickPointsInput(e.target.value)}
                    placeholder={`Punkte (max. ${totalPoints}) eingeben…`}
                    className="min-w-[240px] flex-1 rounded-lg border border-slate-200 px-3 py-1.5 dark:border-slate-700 dark:bg-slate-900"
                  />
                  <button
                    onClick={parseQuickPointsToMirror}
                    className="rounded-lg bg-[var(--accent)] px-4 py-1.5 font-semibold text-white hover:bg-[var(--accent-hover)]"
                  >
                    Auswerten
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-6 gap-2 sm:gap-3">
                {[1, 2, 3, 4, 5, 6].map((grade, idx) => (
                  <div
                    key={grade}
                    className="flex flex-col items-center rounded-xl border border-slate-200 p-3 dark:border-slate-800"
                  >
                    <div className="mb-2 flex h-28 w-full items-end justify-center">
                      <div
                        className="w-8 rounded-t-md bg-[var(--accent)] transition-all"
                        style={{
                          height: `${Math.max(4, (gradeCounts[idx] / mirrorStats.maxCount) * 100)}%`,
                        }}
                      />
                    </div>
                    <div className="text-xs font-semibold text-slate-900 dark:text-white">
                      Note {grade}
                    </div>
                    <input
                      type="number"
                      min={0}
                      max={50}
                      value={gradeCounts[idx]}
                      onChange={(e) => {
                        const val = Math.max(0, Number(e.target.value) || 0);
                        setGradeCounts((prev) => {
                          const next = [...prev] as [number, number, number, number, number, number];
                          next[idx] = val;
                          return next;
                        });
                      }}
                      className="font-mono-tabular mt-1.5 w-14 rounded-lg border border-slate-200 px-1.5 py-1 text-center dark:border-slate-700 dark:bg-slate-900"
                    />
                  </div>
                ))}
              </div>

              <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl bg-slate-50 px-4 py-3 dark:bg-slate-900">
                <span className="font-mono-tabular">
                  Schüler gesamt: <strong>{mirrorStats.totalStudents}</strong>
                </span>
                <span className="font-mono-tabular text-sm">
                  Klassendurchschnitt: <strong>Ø {mirrorStats.avg.toFixed(2).replace('.', ',')}</strong>
                </span>
                <span className="font-mono-tabular">
                  Bestanden (1–4): <strong>{mirrorStats.passPct}%</strong>
                </span>
                <button
                  onClick={() => setTab('slips')}
                  className="font-semibold text-[var(--accent)] hover:underline"
                >
                  In Rückgabezettel übernehmen →
                </button>
              </div>
            </div>
          )}

          {tab === 'slips' && (
            <div className="space-y-4 text-xs">
              <p className="text-slate-600 dark:text-slate-300">
                Druckt sauber ausschneidbare Eltern-Rückgabezettel mit gestrichelter Schnittlinie, Unterschriftsfeld und optional dem aktuellen Notenspiegel (Ø {mirrorStats.avg.toFixed(2).replace('.', ',')}).
              </p>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                <div>
                  <label className="mb-1 block font-medium">Zettel pro A4-Seite</label>
                  <div className="grid grid-cols-2 gap-2">
                    {([4, 6] as const).map((n) => (
                      <button
                        key={n}
                        onClick={() => setSlipsPerPage(n)}
                        className={`rounded-lg py-2 font-semibold ${
                          slipsPerPage === n
                            ? 'bg-[var(--accent)] text-white'
                            : 'border border-slate-200 dark:border-slate-700'
                        }`}
                      >
                        {n} Stück
                      </button>
                    ))}
                  </div>
                </div>
                <div>
                  <label className="mb-1 block font-medium">Rückgabedatum (Unterschrift)</label>
                  <input
                    type="date"
                    value={returnDate}
                    onChange={(e) => setReturnDate(e.target.value)}
                    className="w-full rounded-lg border border-slate-200 px-3 py-1.5 dark:border-slate-700 dark:bg-slate-900"
                  />
                </div>
                <label className="flex items-center gap-2 pt-5">
                  <input
                    type="checkbox"
                    checked={showMirrorOnSlip}
                    onChange={(e) => setShowMirrorOnSlip(e.target.checked)}
                    className="h-4 w-4 accent-[var(--accent)]"
                  />
                  <span>Notenspiegel auf jeden Zettel drucken</span>
                </label>
              </div>
              <button
                onClick={printSlips}
                className="inline-flex items-center gap-2 rounded-xl bg-[var(--accent)] px-5 py-2.5 text-xs font-semibold text-white hover:bg-[var(--accent-hover)]"
              >
                <Printer className="h-4 w-4" /> Rückgabezettel drucken ({slipsPerPage}× auf A4)
              </button>
            </div>
          )}

          {tab === 'announcement' && (
            <div className="space-y-4 text-xs">
              <p className="text-slate-600 dark:text-slate-300">
                Erstellt automatisch aus deinen Prüfungsaufgaben eine druckfertige „Was kommt dran?“-Info für die Klasse (2× pro A4 zum Halbieren) oder zum Kopieren für Elternbrief/Messenger.
              </p>
              <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4 dark:border-slate-800 dark:bg-slate-900/50">
                <div className="font-semibold text-slate-900 dark:text-white">
                  {exam.examType}: {exam.title}
                </div>
                <div className="mt-1 text-slate-500">
                  {exam.subject} · {exam.gradeLevel} · Dauer: {exam.durationMinutes} Min. · Hilfsmittel: {exam.allowedTools || 'Dokumentenechter Stift'}
                </div>
                <ul className="mt-3 list-disc space-y-1 pl-5 text-slate-700 dark:text-slate-200">
                  {exam.tasks.map((t) => (
                    <li key={t.id}>
                      <strong>{t.title}</strong> ({t.points} P. · {t.difficulty})
                    </li>
                  ))}
                </ul>
              </div>
              <div>
                <label className="mb-1 block font-medium">Lerntipp für die Schüler</label>
                <textarea
                  rows={2}
                  value={studyTips}
                  onChange={(e) => setStudyTips(e.target.value)}
                  className="w-full rounded-lg border border-slate-200 px-3 py-2 dark:border-slate-700 dark:bg-slate-900"
                />
              </div>
              <div className="flex flex-wrap gap-2">
                <button
                  onClick={printAnnouncement}
                  className="inline-flex items-center gap-2 rounded-xl bg-[var(--accent)] px-5 py-2.5 text-xs font-semibold text-white hover:bg-[var(--accent-hover)]"
                >
                  <Printer className="h-4 w-4" /> Themen-Info drucken (2× auf A4)
                </button>
                <button
                  onClick={copyAnnouncementText}
                  className="inline-flex items-center gap-2 rounded-xl border border-slate-200 px-4 py-2.5 text-xs font-medium hover:bg-slate-50 dark:border-slate-700 dark:hover:bg-slate-800"
                >
                  {copiedAnnouncement ? <Check className="h-4 w-4 text-emerald-600" /> : <Copy className="h-4 w-4" />}
                  {copiedAnnouncement ? 'Text kopiert' : 'Als Text kopieren'}
                </button>
              </div>
            </div>
          )}

          {tab === 'scaleTable' && (
            <div className="space-y-4 text-xs">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <label className="inline-flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={stepHalf}
                    onChange={(e) => setStepHalf(e.target.checked)}
                    className="h-4 w-4 accent-[var(--accent)]"
                  />
                  <span>Halbe Punkte (0,5-Schritte) anzeigen</span>
                </label>
                <button
                  onClick={printScaleTable}
                  className="inline-flex items-center gap-2 rounded-xl bg-[var(--accent)] px-4 py-2 text-xs font-semibold text-white hover:bg-[var(--accent-hover)]"
                >
                  <Printer className="h-3.5 w-3.5" /> Punktetabelle drucken
                </button>
              </div>
              <div className="max-h-[420px] overflow-y-auto rounded-xl border border-slate-200 dark:border-slate-800">
                <table className="w-full border-collapse text-left">
                  <thead className="sticky top-0 bg-slate-50 text-slate-600 dark:bg-slate-900 dark:text-slate-300">
                    <tr>
                      <th className="border-b border-slate-200 px-4 py-2 dark:border-slate-800">Punkte</th>
                      <th className="border-b border-slate-200 px-4 py-2 dark:border-slate-800">Prozent</th>
                      <th className="border-b border-slate-200 px-4 py-2 dark:border-slate-800">Note</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                    {scaleRows.map((r) => (
                      <tr key={r.pts}>
                        <td className="font-mono-tabular px-4 py-1.5 font-medium">
                          {r.pts.toFixed(stepHalf ? 1 : 0).replace('.', ',')} / {totalPoints}
                        </td>
                        <td className="font-mono-tabular px-4 py-1.5 text-slate-500">
                          {r.pct.toFixed(1).replace('.', ',')}%
                        </td>
                        <td className="px-4 py-1.5 font-semibold">{r.grade}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
