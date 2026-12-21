import React, { useEffect, useRef, useState } from 'react';
import {
  Plus,
  Trash2,
  Download,
  Printer,
  Eye,
  GraduationCap,
  CheckCircle2,
  FileText,
  ArrowUp,
  ArrowDown,
  Copy,
  Shuffle,
  SlidersHorizontal,
  ClipboardCheck,
  ArrowLeft,
  Wrench,
} from 'lucide-react';
import { ExamProject, ExamTask, ExamType, TeacherSettings } from '../types/studio';
import { uid } from '../services/storage';
import { MathFormula } from '../components/MathFormula';
import { ClozeRenderer, ClozeTextBuilder } from '../components/ClozeTextBuilder';
import { ExamPowerToolsModal } from '../components/ExamPowerToolsModal';
import { exportElementsToPdf, exportStructuredDocx } from '../services/exportService';

interface ExamStudioModuleProps {
  exams: ExamProject[];
  settings: TeacherSettings;
  selectedId?: string;
  onSelectId: (id: string) => void;
  onChangeExams: (list: ExamProject[]) => void;
  pendingInsert?: { kind: string; content: string; latex?: string; nonce: number } | null;
}

const SUBJECTS = [
  'Mathematik',
  'Deutsch',
  'Englisch',
  'Chemie',
  'Physik',
  'Biologie',
  'Geografie',
  'Geschichte',
  'Sachunterricht',
  'Informatik',
  'Französisch',
  'Politik / Wirtschaft',
];

const EXAM_TYPES: ExamType[] = [
  'Klassenarbeit',
  'Kurztest',
  'Vokabeltest',
  'Lernzielkontrolle',
  'Multiple-Choice-Test',
];

const TASK_FORMAT_LABELS: Record<ExamTask['taskFormat'], string> = {
  offen: 'Offene Aufgabe',
  rechnen: 'Rechenaufgabe',
  multipleChoice: 'Multiple Choice',
  lueckentext: 'Lückentext',
  zuordnung: 'Zuordnung',
  wahrFalsch: 'Wahr / Falsch',
  vokabeln: 'Vokabeltabelle',
  zeichnung: 'Zeichnung / Skizze',
  quellentext: 'Quellentext',
};

const SCALE_PRESETS: Record<string, { gradeLabel: string; minPercent: number }[]> = {
  sek1: [
    { gradeLabel: 'Note 1 (Sehr gut)', minPercent: 87 },
    { gradeLabel: 'Note 2 (Gut)', minPercent: 75 },
    { gradeLabel: 'Note 3 (Befriedigend)', minPercent: 60 },
    { gradeLabel: 'Note 4 (Ausreichend)', minPercent: 45 },
    { gradeLabel: 'Note 5 (Mangelhaft)', minPercent: 25 },
    { gradeLabel: 'Note 6 (Ungenügend)', minPercent: 0 },
  ],
  sek1Strict: [
    { gradeLabel: 'Note 1 (Sehr gut)', minPercent: 92 },
    { gradeLabel: 'Note 2 (Gut)', minPercent: 81 },
    { gradeLabel: 'Note 3 (Befriedigend)', minPercent: 67 },
    { gradeLabel: 'Note 4 (Ausreichend)', minPercent: 50 },
    { gradeLabel: 'Note 5 (Mangelhaft)', minPercent: 30 },
    { gradeLabel: 'Note 6 (Ungenügend)', minPercent: 0 },
  ],
  oberstufe: [
    { gradeLabel: '15–13 Pkt (Sehr gut)', minPercent: 85 },
    { gradeLabel: '12–10 Pkt (Gut)', minPercent: 70 },
    { gradeLabel: '9–7 Pkt (Befriedigend)', minPercent: 55 },
    { gradeLabel: '6–4 Pkt (Ausreichend)', minPercent: 40 },
    { gradeLabel: '3–1 Pkt (Mangelhaft)', minPercent: 20 },
    { gradeLabel: '0 Pkt (Ungenügend)', minPercent: 0 },
  ],
};

export const ExamStudioModule: React.FC<ExamStudioModuleProps> = ({
  exams,
  settings,
  selectedId,
  onSelectId,
  onChangeExams,
  pendingInsert,
}) => {
  const activeExam = selectedId ? exams.find((e) => e.id === selectedId) : undefined;
  const [viewMode, setViewMode] = useState<'editor' | 'student' | 'teacher' | 'solutions' | 'overview'>('editor');
  const [selectedTaskId, setSelectedTaskId] = useState<string | null>(null);
  const [showExamSettings, setShowExamSettings] = useState(true);
  const [exporting, setExporting] = useState(false);
  const [powerToolsOpen, setPowerToolsOpen] = useState(false);

  const previewRef = useRef<HTMLDivElement | null>(null);

  const updateExam = (updater: (ex: ExamProject) => ExamProject) => {
    if (!activeExam) return;
    const updated = updater({ ...activeExam, updatedAt: new Date().toISOString() });
    onChangeExams(exams.map((e) => (e.id === activeExam.id ? updated : e)));
  };

  useEffect(() => {
    if (!pendingInsert || !activeExam) return;
    const nextNum = activeExam.tasks.length + 1;
    const newTask: ExamTask = {
      id: uid('ext'),
      number: nextNum,
      title: pendingInsert.kind === 'latex' ? 'Berechnung / Formelaufgabe' : 'Eingefügte Aufgabe',
      prompt: pendingInsert.content || 'Löse die folgende Aufgabe:',
      taskFormat: pendingInsert.kind === 'latex' ? 'rechnen' : 'offen',
      points: 4,
      showPoints: true,
      difficulty: 'Mittel',
      afbLevel: 'AFB II',
      sampleSolution: 'Musterlösung hier ergänzen.',
      expectation: 'Vollständiger Rechenweg bzw. nachvollziehbare Begründung.',
      answerLines: 4,
      useGridLines: pendingInsert.kind === 'latex',
      gridHeightPx: 140,
      latex: pendingInsert.latex,
    };
    updateExam((ex) => ({ ...ex, tasks: [...ex.tasks, newTask] }));
    setSelectedTaskId(newTask.id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pendingInsert?.nonce]);

  const createExam = (presetType: ExamType = 'Klassenarbeit') => {
    const defaultFormat: ExamTask['taskFormat'] =
      presetType === 'Multiple-Choice-Test'
        ? 'multipleChoice'
        : presetType === 'Vokabeltest'
        ? 'vokabeln'
        : 'offen';

    const newEx: ExamProject = {
      id: uid('ex'),
      title: `Neue ${presetType === 'Kurztest' ? 'Kurzprüfung' : presetType}`,
      examType: presetType,
      subject: settings.defaultSubject || 'Mathematik',
      gradeLevel: 'Klasse 8',
      teacherName: settings.teacherName,
      examDate: new Date().toISOString().slice(0, 10),
      durationMinutes: presetType === 'Kurztest' || presetType === 'Vokabeltest' ? 20 : 45,
      difficulty: 'Mittel',
      showStudentHeader: true,
      showPageNumbers: true,
      showPointsOnTasks: true,
      showDifficultyOnTasks: false,
      showAfbOnTasks: false,
      showGradeBox: true,
      allowedTools: 'Dokumentenechter Stift',
      fontSizePt: 11,
      lineSpacing: 'normal',
      variantLabel: '',
      introText: 'Lies jede Aufgabe aufmerksam durch und achte auf eine saubere Darstellung.',
      tasks: [
        {
          id: uid('ext'),
          number: 1,
          title: 'Aufgabe 1',
          prompt:
            defaultFormat === 'vokabeln'
              ? 'Übersetze die folgenden Vokabeln:'
              : defaultFormat === 'multipleChoice'
              ? 'Kreuze die richtige Antwort an:'
              : 'Aufgabenstellung formulieren…',
          taskFormat: defaultFormat,
          points: 5,
          showPoints: true,
          difficulty: 'Leicht',
          afbLevel: 'AFB I',
          mcOptions: ['Antwortmöglichkeit A', 'Antwortmöglichkeit B', 'Antwortmöglichkeit C'],
          mcCorrectIndex: 0,
          vocabPairs: [
            { term: 'Begriff 1', translation: 'Übersetzung 1' },
            { term: 'Begriff 2', translation: 'Übersetzung 2' },
          ],
          sampleSolution: 'Musterlösung zu Aufgabe 1',
          expectation: 'Erwartungshorizont zu Aufgabe 1',
          answerLines: 4,
        },
      ],
      gradingScale: SCALE_PRESETS.sek1,
      updatedAt: new Date().toISOString(),
    };
    onChangeExams([newEx, ...exams]);
    onSelectId(newEx.id);
    setSelectedTaskId(newEx.tasks[0].id);
    setViewMode('editor');
  };

  const duplicateExamAsVariantB = () => {
    if (!activeExam) return;
    const shuffledTasks = [...activeExam.tasks]
      .reverse()
      .map((t, i) => ({ ...JSON.parse(JSON.stringify(t)), id: uid('ext'), number: i + 1 }));
    const variantB: ExamProject = {
      ...JSON.parse(JSON.stringify(activeExam)),
      id: uid('ex'),
      title: `${activeExam.title} (Gruppe B)`,
      variantLabel: 'B',
      tasks: shuffledTasks,
      updatedAt: new Date().toISOString(),
    };
    onChangeExams([variantB, ...exams]);
    onSelectId(variantB.id);
  };

  const totalPoints = activeExam ? activeExam.tasks.reduce((acc, t) => acc + (Number(t.points) || 0), 0) : 0;

  const createDefaultTask = (format: ExamTask['taskFormat'], nextNum: number): ExamTask => ({
    id: uid('ext'),
    number: nextNum,
    title: `${TASK_FORMAT_LABELS[format]}`,
    prompt:
      format === 'lueckentext'
        ? 'Füge unten vorgegebene Wörter hinzu und setze mit „+ Lücke“ passende Lücken in deinen Text.'
        : format === 'zuordnung'
        ? 'Ordne die passenden Begriffe einander zu:'
        : format === 'wahrFalsch'
        ? 'Entscheide, ob die folgenden Aussagen wahr oder falsch sind:'
        : format === 'vokabeln'
        ? 'Übersetze die folgenden Begriffe:'
        : format === 'quellentext'
        ? 'Lies die Quelle aufmerksam und beantworte die Leitfrage:'
        : format === 'zeichnung'
        ? 'Erstelle eine beschriftete Skizze / Zeichnung:'
        : 'Neue Aufgabenstellung…',
    taskFormat: format,
    points: 4,
    showPoints: true,
    difficulty: 'Mittel',
    afbLevel: 'AFB II',
    mcOptions: ['Option A', 'Option B', 'Option C', 'Option D'],
    mcCorrectIndex: 0,
    mcMultiCorrect: [0],
    clozeWords: ['Beispielwort', 'Begriff'],
    showWordBank: true,
    shuffleWordBank: true,
    showGapNumbers: true,
    matchingPairs: [
      { left: 'Begriff 1', right: 'Erklärung A' },
      { left: 'Begriff 2', right: 'Erklärung B' },
    ],
    trueFalseItems: [
      { statement: 'Aussage 1 formulieren…', isTrue: true },
      { statement: 'Aussage 2 formulieren…', isTrue: false },
    ],
    vocabPairs: [
      { term: 'Vokabel 1', translation: 'Bedeutung 1' },
      { term: 'Vokabel 2', translation: 'Bedeutung 2' },
    ],
    useGridLines: format === 'rechnen',
    gridHeightPx: 140,
    drawingHeightPx: 180,
    sourceAuthor: 'Quelle / Autor, Jahr',
    sampleSolution: 'Musterlösung…',
    expectation: 'Bewertungskriterien…',
    answerLines: format === 'offen' || format === 'quellentext' ? 4 : 0,
  });

  const addTask = (format?: ExamTask['taskFormat']) => {
    if (!activeExam) return;
    const chosenFormat: ExamTask['taskFormat'] =
      format || (activeExam.examType === 'Multiple-Choice-Test' ? 'multipleChoice' : 'offen');
    const t = createDefaultTask(chosenFormat, activeExam.tasks.length + 1);
    updateExam((ex) => ({ ...ex, tasks: [...ex.tasks, t] }));
    setSelectedTaskId(t.id);
  };

  const moveTask = (index: number, dir: -1 | 1) => {
    if (!activeExam) return;
    const target = index + dir;
    if (target < 0 || target >= activeExam.tasks.length) return;
    const copy = [...activeExam.tasks];
    const [removed] = copy.splice(index, 1);
    copy.splice(target, 0, removed);
    const renumbered = copy.map((t, i) => ({ ...t, number: i + 1 }));
    updateExam((ex) => ({ ...ex, tasks: renumbered }));
  };

  const handleExportPdf = async () => {
    if (!activeExam) return;
    if (viewMode === 'editor' || viewMode === 'overview') {
      setViewMode('student');
      setTimeout(async () => {
        if (previewRef.current) {
          setExporting(true);
          try {
            await exportElementsToPdf([previewRef.current], `${activeExam.title} - Schülerversion`);
          } finally {
            setExporting(false);
          }
        }
      }, 150);
      return;
    }
    if (!previewRef.current) return;
    setExporting(true);
    try {
      const suffix =
        viewMode === 'teacher' ? 'Lehrerversion' : viewMode === 'solutions' ? 'Lösungsblatt' : 'Schülerversion';
      await exportElementsToPdf([previewRef.current], `${activeExam.title} - ${suffix}`);
    } finally {
      setExporting(false);
    }
  };

  const handleExportDocx = () => {
    if (!activeExam) return;
    const includeSolutions = viewMode === 'teacher' || viewMode === 'solutions';
    exportStructuredDocx(
      activeExam.title,
      [
        {
          paragraphs: [
            `${activeExam.examType} · Fach: ${activeExam.subject} · ${activeExam.gradeLevel} · Zeit: ${activeExam.durationMinutes} Min. · Gesamtpunkte: ${totalPoints}`,
            activeExam.introText,
          ],
        },
        ...activeExam.tasks.map((t) => ({
          heading: `Aufgabe ${t.number}: ${t.title} (${t.points} Punkte)`,
          paragraphs: [
            t.prompt,
            ...(t.mcOptions && t.taskFormat === 'multipleChoice'
              ? t.mcOptions.map((o, i) => `  [ ] ${String.fromCharCode(65 + i)}) ${o}`)
              : []),
            ...(t.vocabPairs && t.taskFormat === 'vokabeln'
              ? t.vocabPairs.map((vp) => `  ${vp.term} — ${includeSolutions ? vp.translation : '________________'}`)
              : []),
            ...(includeSolutions ? [`Musterlösung: ${t.sampleSolution}`, `Erwartungshorizont: ${t.expectation}`] : []),
          ],
        })),
      ],
      `${activeExam.title}${includeSolutions ? ' - Lehrerversion' : ''}`
    );
  };

  const selectedTask = activeExam?.tasks.find((t) => t.id === selectedTaskId) || activeExam?.tasks[0] || null;

  const updateSelectedTask = (patch: Partial<ExamTask>) => {
    if (!selectedTask) return;
    updateExam((ex) => ({
      ...ex,
      tasks: ex.tasks.map((t) => (t.id === selectedTask.id ? { ...t, ...patch } : t)),
    }));
  };

  const shouldShowTaskPoints = (task: ExamTask) =>
    activeExam?.showPointsOnTasks !== false && task.showPoints !== false;

  return (
    <div className="print-shell flex h-full overflow-hidden">
      {/* Left Exam List */}
      {activeExam && (
        <div className="no-print flex w-64 shrink-0 flex-col border-r border-slate-200 bg-white dark:border-slate-800 dark:bg-[#141720]">
        <div className="flex items-center justify-between border-b border-slate-200 px-4 py-3 dark:border-slate-800">
          <span className="font-display text-xs font-semibold text-slate-700 dark:text-slate-300">
            Prüfungen ({exams.length})
          </span>
          <button
            onClick={() => createExam('Klassenarbeit')}
            className="flex items-center gap-1 rounded-lg bg-[var(--accent)] px-2.5 py-1.5 text-xs font-medium text-white hover:bg-[var(--accent-hover)]"
          >
            <Plus className="h-3.5 w-3.5" /> Neu
          </button>
        </div>
        <div className="flex-1 space-y-1 overflow-y-auto p-2">
          {exams.length === 0 && (
            <p className="p-3 text-center text-[11px] text-slate-500">
              Noch keine Prüfung erstellt.
            </p>
          )}
          {exams.map((ex) => (
            <div
              key={ex.id}
              onClick={() => {
                onSelectId(ex.id);
                setSelectedTaskId(ex.tasks[0]?.id || null);
              }}
              className={`group flex cursor-pointer items-center justify-between rounded-xl px-3 py-2.5 text-xs ${
                ex.id === activeExam?.id
                  ? 'bg-[var(--accent-soft)] font-semibold text-[var(--accent)]'
                  : 'text-slate-700 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800/70'
              }`}
            >
              <div className="min-w-0 pr-2">
                <div className="truncate">{ex.title}</div>
                <div className="text-[11px] font-normal text-slate-500">
                  {ex.examType} · {ex.subject} · {ex.tasks.reduce((s, t) => s + t.points, 0)} P.
                </div>
              </div>
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  const rem = exams.filter((x) => x.id !== ex.id);
                  onChangeExams(rem);
                  if (activeExam?.id === ex.id) onSelectId('');
                }}
                className="hidden text-slate-400 hover:text-red-600 group-hover:block"
                title="Prüfung löschen"
              >
                <Trash2 className="h-3.5 w-3.5" />
              </button>
            </div>
          ))}
        </div>
        </div>
      )}

      {/* Main Exam Area */}
      {activeExam ? (
        <div className="print-shell flex flex-1 flex-col overflow-hidden">
          {/* Top Controls */}
          <div className="no-print flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 bg-white px-4 py-2.5 dark:border-slate-800 dark:bg-[#141720]">
            <div className="flex flex-wrap items-center gap-2">
              <button
                onClick={() => onSelectId('')}
                className="flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
                title="Zur Prüfungs-Auswahl"
              >
                <ArrowLeft className="h-3.5 w-3.5" /> Alle
              </button>
              <div className="flex flex-wrap items-center gap-1 rounded-xl bg-slate-100 p-1 dark:bg-slate-800">
              {[
                { id: 'editor', label: 'Aufgaben-Editor', icon: FileText },
                { id: 'student', label: 'Schülerversion', icon: Eye },
                { id: 'teacher', label: 'Lehrerversion', icon: GraduationCap },
                { id: 'solutions', label: 'Lösungsblatt', icon: CheckCircle2 },
                { id: 'overview', label: 'Prüfungsübersicht', icon: FileText },
              ].map((tab) => {
                const Icon = tab.icon;
                return (
                  <button
                    key={tab.id}
                    onClick={() => setViewMode(tab.id as typeof viewMode)}
                    className={`flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium whitespace-nowrap transition-colors ${
                      viewMode === tab.id
                        ? 'bg-white text-slate-900 shadow-xs dark:bg-slate-700 dark:text-white'
                        : 'text-slate-600 hover:text-slate-900 dark:text-slate-300'
                    }`}
                  >
                    <Icon className="h-3.5 w-3.5" />
                    {tab.label}
                  </button>
                );
              })}
              </div>
            </div>

            <div className="flex items-center gap-2">
              <span className="font-mono-tabular text-xs font-semibold text-slate-600 dark:text-slate-300">
                Gesamt: {totalPoints} Punkte · {activeExam.durationMinutes} Min.
              </span>
              <button
                onClick={() => setPowerToolsOpen(true)}
                className="flex items-center gap-1 rounded-lg bg-[var(--accent-soft)] px-2.5 py-1.5 text-xs font-semibold text-[var(--accent)] hover:bg-[var(--accent)] hover:text-white transition-colors"
                title="Klassenarbeits-Werkzeuge: A/B/C-Mischer, AFB-Balance, Notenspiegel, Rückgabezettel & mehr"
              >
                <Wrench className="h-3.5 w-3.5" /> KA-Werkzeuge
              </button>
              <button
                onClick={duplicateExamAsVariantB}
                className="flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200"
                title="Kopie als Gruppe B mit gemischter Aufgabenreihenfolge erstellen"
              >
                <Shuffle className="h-3.5 w-3.5" /> Gruppe B
              </button>
              <button
                onClick={handleExportPdf}
                disabled={exporting}
                className="flex items-center gap-1.5 rounded-lg bg-[var(--accent)] px-3 py-1.5 text-xs font-medium text-white hover:bg-[var(--accent-hover)]"
              >
                <Download className="h-3.5 w-3.5" />
                {exporting ? 'Export…' : 'PDF Export'}
              </button>
              <button
                onClick={handleExportDocx}
                className="rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200"
              >
                DOCX
              </button>
              <button
                onClick={() => {
                  if (viewMode === 'editor' || viewMode === 'overview') {
                    setViewMode('student');
                    setTimeout(() => window.print(), 150);
                  } else {
                    window.print();
                  }
                }}
                className="rounded-lg border border-slate-200 p-1.5 text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200"
                title="Drucken"
              >
                <Printer className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>

          {viewMode === 'editor' && (
            <div className="no-print flex flex-1 overflow-hidden">
              {/* Tasks & Metadata Editor */}
              <div className="flex-1 space-y-6 overflow-y-auto p-6">
                <div className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-[#141720]">
                  <div className="mb-3 flex items-center justify-between">
                    <h3 className="font-display text-sm font-semibold text-slate-900 dark:text-white">
                      Prüfungsrahmen & Einstellungen
                    </h3>
                    <button
                      onClick={() => setShowExamSettings((v) => !v)}
                      className="flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1 text-xs text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300"
                    >
                      <SlidersHorizontal className="h-3.5 w-3.5" />
                      {showExamSettings ? 'Einklappen' : 'Aufklappen'}
                    </button>
                  </div>

                  {showExamSettings && (
                    <>
                      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                        <div className="sm:col-span-2">
                          <label className="mb-1 block text-xs text-slate-500">Titel</label>
                          <input
                            value={activeExam.title}
                            onChange={(e) => updateExam((ex) => ({ ...ex, title: e.target.value }))}
                            className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-900 dark:text-white"
                          />
                        </div>
                        <div>
                          <label className="mb-1 block text-xs text-slate-500">Prüfungsart</label>
                          <select
                            value={activeExam.examType}
                            onChange={(e) => updateExam((ex) => ({ ...ex, examType: e.target.value as ExamType }))}
                            className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-900 dark:text-white"
                          >
                            {EXAM_TYPES.map((t) => (
                              <option key={t} value={t}>{t}</option>
                            ))}
                          </select>
                        </div>
                        <div>
                          <label className="mb-1 block text-xs text-slate-500">Fach</label>
                          <select
                            value={activeExam.subject}
                            onChange={(e) => updateExam((ex) => ({ ...ex, subject: e.target.value }))}
                            className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-900 dark:text-white"
                          >
                            {SUBJECTS.map((s) => (
                              <option key={s} value={s}>{s}</option>
                            ))}
                          </select>
                        </div>
                        <div>
                          <label className="mb-1 block text-xs text-slate-500">Klasse / Kurs</label>
                          <input
                            value={activeExam.gradeLevel}
                            onChange={(e) => updateExam((ex) => ({ ...ex, gradeLevel: e.target.value }))}
                            className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-900 dark:text-white"
                          />
                        </div>
                        <div className="grid grid-cols-2 gap-2">
                          <div>
                            <label className="mb-1 block text-xs text-slate-500">Zeit (Min.)</label>
                            <input
                              type="number"
                              value={activeExam.durationMinutes}
                              onChange={(e) => updateExam((ex) => ({ ...ex, durationMinutes: Number(e.target.value) || 45 }))}
                              className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-900 dark:text-white"
                            />
                          </div>
                          <div>
                            <label className="mb-1 block text-xs text-slate-500">Niveau</label>
                            <select
                              value={activeExam.difficulty}
                              onChange={(e) => updateExam((ex) => ({ ...ex, difficulty: e.target.value as ExamProject['difficulty'] }))}
                              className="w-full rounded-xl border border-slate-200 bg-white px-2 py-2 text-sm dark:border-slate-700 dark:bg-slate-900 dark:text-white"
                            >
                              <option value="Leicht">Leicht</option>
                              <option value="Mittel">Mittel</option>
                              <option value="Anspruchsvoll">Anspruchsvoll</option>
                            </select>
                          </div>
                        </div>

                        <div>
                          <label className="mb-1 block text-xs text-slate-500">Lehrkraft</label>
                          <input
                            value={activeExam.teacherName ?? settings.teacherName}
                            onChange={(e) => updateExam((ex) => ({ ...ex, teacherName: e.target.value }))}
                            className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-900 dark:text-white"
                          />
                        </div>
                        <div>
                          <label className="mb-1 block text-xs text-slate-500">Prüfungsdatum</label>
                          <input
                            type="date"
                            value={activeExam.examDate || ''}
                            onChange={(e) => updateExam((ex) => ({ ...ex, examDate: e.target.value }))}
                            className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-900 dark:text-white"
                          />
                        </div>
                        <div className="grid grid-cols-2 gap-2">
                          <div>
                            <label className="mb-1 block text-xs text-slate-500">Variante</label>
                            <select
                              value={activeExam.variantLabel || ''}
                              onChange={(e) => updateExam((ex) => ({ ...ex, variantLabel: e.target.value as ExamProject['variantLabel'] }))}
                              className="w-full rounded-xl border border-slate-200 bg-white px-2 py-2 text-sm dark:border-slate-700 dark:bg-slate-900 dark:text-white"
                            >
                              <option value="">Standard</option>
                              <option value="A">Gruppe A</option>
                              <option value="B">Gruppe B</option>
                            </select>
                          </div>
                          <div>
                            <label className="mb-1 block text-xs text-slate-500">Schriftgröße</label>
                            <select
                              value={activeExam.fontSizePt || 11}
                              onChange={(e) => updateExam((ex) => ({ ...ex, fontSizePt: Number(e.target.value) }))}
                              className="w-full rounded-xl border border-slate-200 bg-white px-2 py-2 text-sm dark:border-slate-700 dark:bg-slate-900 dark:text-white"
                            >
                              <option value={10}>10 pt</option>
                              <option value={11}>11 pt</option>
                              <option value={12}>12 pt</option>
                              <option value={13}>13 pt</option>
                              <option value={14}>14 pt</option>
                            </select>
                          </div>
                        </div>
                      </div>

                      <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2">
                        <div>
                          <label className="mb-1 block text-xs text-slate-500">Einleitung / Bearbeitungshinweise</label>
                          <textarea
                            rows={2}
                            value={activeExam.introText}
                            onChange={(e) => updateExam((ex) => ({ ...ex, introText: e.target.value }))}
                            className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-900 dark:text-white"
                          />
                        </div>
                        <div>
                          <label className="mb-1 block text-xs text-slate-500">Zugelassene Hilfsmittel</label>
                          <textarea
                            rows={2}
                            value={activeExam.allowedTools || ''}
                            onChange={(e) => updateExam((ex) => ({ ...ex, allowedTools: e.target.value }))}
                            placeholder="z.B. Taschenrechner, Formelsammlung, Wörterbuch"
                            className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-900 dark:text-white"
                          />
                        </div>
                      </div>

                      <div className="mt-3 flex flex-wrap gap-x-5 gap-y-2 text-xs">
                        <label className="flex items-center gap-2 text-slate-700 dark:text-slate-300">
                          <input
                            type="checkbox"
                            checked={activeExam.showStudentHeader}
                            onChange={(e) => updateExam((ex) => ({ ...ex, showStudentHeader: e.target.checked }))}
                            className="rounded accent-[var(--accent)]"
                          />
                          Name, Klasse &amp; Datum Kopfzeile
                        </label>
                        <label className="flex items-center gap-2 text-slate-700 dark:text-slate-300">
                          <input
                            type="checkbox"
                            checked={activeExam.showPointsOnTasks !== false}
                            onChange={(e) => updateExam((ex) => ({ ...ex, showPointsOnTasks: e.target.checked }))}
                            className="rounded accent-[var(--accent)]"
                          />
                          Punktzahl bei allen Aufgaben anzeigen
                        </label>
                        <label className="flex items-center gap-2 text-slate-700 dark:text-slate-300">
                          <input
                            type="checkbox"
                            checked={Boolean(activeExam.showDifficultyOnTasks)}
                            onChange={(e) => updateExam((ex) => ({ ...ex, showDifficultyOnTasks: e.target.checked }))}
                            className="rounded accent-[var(--accent)]"
                          />
                          Schwierigkeit anzeigen
                        </label>
                        <label className="flex items-center gap-2 text-slate-700 dark:text-slate-300">
                          <input
                            type="checkbox"
                            checked={Boolean(activeExam.showAfbOnTasks)}
                            onChange={(e) => updateExam((ex) => ({ ...ex, showAfbOnTasks: e.target.checked }))}
                            className="rounded accent-[var(--accent)]"
                          />
                          Anforderungsbereich (AFB) anzeigen
                        </label>
                        <label className="flex items-center gap-2 text-slate-700 dark:text-slate-300">
                          <input
                            type="checkbox"
                            checked={activeExam.showGradeBox !== false}
                            onChange={(e) => updateExam((ex) => ({ ...ex, showGradeBox: e.target.checked }))}
                            className="rounded accent-[var(--accent)]"
                          />
                          Bewertungsfeld am Ende
                        </label>
                        <label className="flex items-center gap-2 text-slate-700 dark:text-slate-300">
                          <input
                            type="checkbox"
                            checked={activeExam.showPageNumbers}
                            onChange={(e) => updateExam((ex) => ({ ...ex, showPageNumbers: e.target.checked }))}
                            className="rounded accent-[var(--accent)]"
                          />
                          Seitenzahlen
                        </label>
                      </div>
                    </>
                  )}
                </div>

                {/* Task Quick-Add Bar & List */}
                <div className="space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h3 className="font-display text-sm font-semibold text-slate-900 dark:text-white">
                      Aufgaben ({activeExam.tasks.length})
                    </h3>
                    <div className="flex flex-wrap gap-1.5">
                      {(
                        [
                          ['offen', 'Offen'],
                          ['rechnen', 'Rechnen'],
                          ['multipleChoice', 'MC'],
                          ['lueckentext', 'Lückentext'],
                          ['zuordnung', 'Zuordnung'],
                          ['wahrFalsch', 'Wahr/Falsch'],
                          ['vokabeln', 'Vokabeln'],
                          ['zeichnung', 'Zeichnung'],
                          ['quellentext', 'Quellentext'],
                        ] as [ExamTask['taskFormat'], string][]
                      ).map(([fmt, lbl]) => (
                        <button
                          key={fmt}
                          onClick={() => addTask(fmt)}
                          className="flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-[11px] font-medium text-slate-700 hover:border-[var(--accent)] hover:text-[var(--accent)] dark:border-slate-700 dark:bg-[#141720] dark:text-slate-200"
                        >
                          <Plus className="h-3 w-3" /> {lbl}
                        </button>
                      ))}
                    </div>
                  </div>

                  {activeExam.tasks.map((task, idx) => (
                    <div
                      key={task.id}
                      onClick={() => setSelectedTaskId(task.id)}
                      className={`cursor-pointer rounded-2xl border p-4 transition-colors ${
                        selectedTask?.id === task.id
                          ? 'border-[var(--accent)] bg-white ring-2 ring-[var(--accent)]/15 dark:bg-[#141720]'
                          : 'border-slate-200 bg-white hover:border-slate-300 dark:border-slate-800 dark:bg-[#141720]'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="font-mono-tabular text-xs font-semibold text-[var(--accent)]">
                            Aufgabe {task.number}
                          </span>
                          <span className="text-sm font-semibold text-slate-900 dark:text-white">
                            {task.title}
                          </span>
                          <span className="text-[11px] text-slate-500">
                            · {TASK_FORMAT_LABELS[task.taskFormat]}
                          </span>
                        </div>
                        <div className="flex items-center gap-1.5 text-xs text-slate-500">
                          {shouldShowTaskPoints(task) && (
                            <span className="font-mono-tabular font-semibold text-slate-700 dark:text-slate-200">
                              {task.points} P.
                            </span>
                          )}
                          <span>· {task.difficulty}</span>
                          {task.afbLevel && <span>· {task.afbLevel}</span>}
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              const copy: ExamTask = {
                                ...JSON.parse(JSON.stringify(task)),
                                id: uid('ext'),
                                number: activeExam.tasks.length + 1,
                                title: `${task.title} (Kopie)`,
                              };
                              updateExam((ex) => ({ ...ex, tasks: [...ex.tasks, copy] }));
                              setSelectedTaskId(copy.id);
                            }}
                            className="rounded p-1 hover:bg-slate-100 dark:hover:bg-slate-800"
                            title="Aufgabe duplizieren"
                          >
                            <Copy className="h-3.5 w-3.5" />
                          </button>
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              moveTask(idx, -1);
                            }}
                            className="rounded p-1 hover:bg-slate-100 dark:hover:bg-slate-800"
                          >
                            <ArrowUp className="h-3.5 w-3.5" />
                          </button>
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              moveTask(idx, 1);
                            }}
                            className="rounded p-1 hover:bg-slate-100 dark:hover:bg-slate-800"
                          >
                            <ArrowDown className="h-3.5 w-3.5" />
                          </button>
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              updateExam((ex) => ({
                                ...ex,
                                tasks: ex.tasks
                                  .filter((t) => t.id !== task.id)
                                  .map((t, i) => ({ ...t, number: i + 1 })),
                              }));
                            }}
                            className="rounded p-1 text-red-500 hover:bg-red-50 dark:hover:bg-red-950/30"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </div>
                      <p className="mt-1.5 whitespace-pre-wrap text-xs text-slate-600 dark:text-slate-300">
                        {task.prompt}
                      </p>
                    </div>
                  ))}
                </div>
              </div>

              {/* Right Task & Grading Scale Inspector */}
              <div className="no-print w-96 shrink-0 space-y-5 overflow-y-auto border-l border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-[#141720]">
                {selectedTask && (
                  <div className="space-y-3 border-b border-slate-200 pb-5 dark:border-slate-800">
                    <h4 className="font-display text-xs font-semibold text-slate-900 dark:text-white">
                      Aufgabe {selectedTask.number} bearbeiten
                    </h4>
                    <div>
                      <label className="mb-1 block text-[11px] text-slate-500">Aufgabentitel</label>
                      <input
                        value={selectedTask.title}
                        onChange={(e) => updateSelectedTask({ title: e.target.value })}
                        className="w-full rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs dark:border-slate-700 dark:bg-slate-900 dark:text-white"
                      />
                    </div>

                    <div className="grid grid-cols-2 gap-2">
                      <div>
                        <label className="mb-1 block text-[11px] text-slate-500">Format</label>
                        <select
                          value={selectedTask.taskFormat}
                          onChange={(e) =>
                            updateSelectedTask({ taskFormat: e.target.value as ExamTask['taskFormat'] })
                          }
                          className="w-full rounded-lg border border-slate-200 bg-white px-2 py-1.5 text-xs dark:border-slate-700 dark:bg-slate-900 dark:text-white"
                        >
                          {Object.entries(TASK_FORMAT_LABELS).map(([k, v]) => (
                            <option key={k} value={k}>{v}</option>
                          ))}
                        </select>
                      </div>
                      <div>
                        <label className="mb-1 block text-[11px] text-slate-500">Punkte</label>
                        <input
                          type="number"
                          min={0}
                          step={0.5}
                          value={selectedTask.points}
                          onChange={(e) => updateSelectedTask({ points: Number(e.target.value) || 0 })}
                          className="w-full rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs dark:border-slate-700 dark:bg-slate-900 dark:text-white"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-3 gap-2">
                      <div>
                        <label className="mb-1 block text-[11px] text-slate-500">Schwierigkeit</label>
                        <select
                          value={selectedTask.difficulty}
                          onChange={(e) =>
                            updateSelectedTask({ difficulty: e.target.value as ExamTask['difficulty'] })
                          }
                          className="w-full rounded-lg border border-slate-200 bg-white px-1.5 py-1 text-xs dark:border-slate-700 dark:bg-slate-900 dark:text-white"
                        >
                          <option value="Leicht">Leicht</option>
                          <option value="Mittel">Mittel</option>
                          <option value="Anspruchsvoll">Anspruchsvoll</option>
                        </select>
                      </div>
                      <div>
                        <label className="mb-1 block text-[11px] text-slate-500">AFB</label>
                        <select
                          value={selectedTask.afbLevel || 'AFB II'}
                          onChange={(e) =>
                            updateSelectedTask({ afbLevel: e.target.value as ExamTask['afbLevel'] })
                          }
                          className="w-full rounded-lg border border-slate-200 bg-white px-1.5 py-1 text-xs dark:border-slate-700 dark:bg-slate-900 dark:text-white"
                        >
                          <option value="AFB I">AFB I</option>
                          <option value="AFB II">AFB II</option>
                          <option value="AFB III">AFB III</option>
                        </select>
                      </div>
                      <div>
                        <label className="mb-1 block text-[11px] text-slate-500">Linien</label>
                        <input
                          type="number"
                          min={0}
                          max={20}
                          value={selectedTask.answerLines}
                          onChange={(e) => updateSelectedTask({ answerLines: Number(e.target.value) || 0 })}
                          className="w-full rounded-lg border border-slate-200 px-2 py-1 text-xs dark:border-slate-700 dark:bg-slate-900 dark:text-white"
                        />
                      </div>
                    </div>

                    <div className="flex flex-wrap gap-3 text-[11px]">
                      <label className="flex items-center gap-1.5 text-slate-700 dark:text-slate-300">
                        <input
                          type="checkbox"
                          checked={selectedTask.showPoints !== false}
                          onChange={(e) => updateSelectedTask({ showPoints: e.target.checked })}
                          className="rounded accent-[var(--accent)]"
                        />
                        Punkte anzeigen
                      </label>
                      <label className="flex items-center gap-1.5 text-slate-700 dark:text-slate-300">
                        <input
                          type="checkbox"
                          checked={Boolean(selectedTask.pageBreakAfter)}
                          onChange={(e) => updateSelectedTask({ pageBreakAfter: e.target.checked })}
                          className="rounded accent-[var(--accent)]"
                        />
                        Danach Seitenumbruch
                      </label>
                    </div>

                    {selectedTask.taskFormat === 'lueckentext' ? (
                      <ClozeTextBuilder
                        text={selectedTask.prompt}
                        words={selectedTask.clozeWords || []}
                        showWordBank={selectedTask.showWordBank !== false}
                        shuffleWordBank={Boolean(selectedTask.shuffleWordBank)}
                        showGapNumbers={selectedTask.showGapNumbers !== false}
                        onChange={(patch) => {
                          const mapped: Partial<ExamTask> = {};
                          if (patch.text !== undefined) mapped.prompt = patch.text;
                          if (patch.words !== undefined) mapped.clozeWords = patch.words;
                          if (patch.showWordBank !== undefined) mapped.showWordBank = patch.showWordBank;
                          if (patch.shuffleWordBank !== undefined) mapped.shuffleWordBank = patch.shuffleWordBank;
                          if (patch.showGapNumbers !== undefined) mapped.showGapNumbers = patch.showGapNumbers;
                          updateSelectedTask(mapped);
                        }}
                      />
                    ) : (
                      <div>
                        <label className="mb-1 block text-[11px] text-slate-500">
                          {selectedTask.taskFormat === 'quellentext' ? 'Quellentext & Leitfrage' : 'Aufgabenstellung'}
                        </label>
                        <textarea
                          rows={4}
                          value={selectedTask.prompt}
                          onChange={(e) => updateSelectedTask({ prompt: e.target.value })}
                          className="w-full rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs dark:border-slate-700 dark:bg-slate-900 dark:text-white"
                        />
                      </div>
                    )}

                    {selectedTask.taskFormat === 'quellentext' && (
                      <div>
                        <label className="mb-1 block text-[11px] text-slate-500">Quellenangabe / Autor</label>
                        <input
                          value={selectedTask.sourceAuthor || ''}
                          onChange={(e) => updateSelectedTask({ sourceAuthor: e.target.value })}
                          className="w-full rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs dark:border-slate-700 dark:bg-slate-900 dark:text-white"
                        />
                      </div>
                    )}

                    {(selectedTask.taskFormat === 'rechnen' || selectedTask.taskFormat === 'offen') && (
                      <div>
                        <label className="mb-1 block text-[11px] text-slate-500">LaTeX-Formel (optional)</label>
                        <input
                          value={selectedTask.latex || ''}
                          onChange={(e) => updateSelectedTask({ latex: e.target.value })}
                          placeholder="z.B. x^2 + px + q = 0"
                          className="font-mono-tabular w-full rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs dark:border-slate-700 dark:bg-slate-900 dark:text-white"
                        />
                      </div>
                    )}

                    {selectedTask.taskFormat === 'rechnen' && (
                      <div className="grid grid-cols-2 gap-2 rounded-lg border border-slate-200 p-2.5 dark:border-slate-700">
                        <label className="flex items-center gap-1.5 text-[11px]">
                          <input
                            type="checkbox"
                            checked={selectedTask.useGridLines !== false}
                            onChange={(e) => updateSelectedTask({ useGridLines: e.target.checked })}
                            className="rounded accent-[var(--accent)]"
                          />
                          Rechenkästchen (5 mm)
                        </label>
                        <div>
                          <input
                            type="number"
                            min={60}
                            max={400}
                            step={20}
                            value={selectedTask.gridHeightPx || 140}
                            onChange={(e) => updateSelectedTask({ gridHeightPx: Number(e.target.value) || 140 })}
                            className="w-full rounded border border-slate-200 px-2 py-1 text-xs dark:border-slate-700 dark:bg-slate-900"
                            title="Höhe des Kästchenfelds in px"
                          />
                        </div>
                      </div>
                    )}

                    {selectedTask.taskFormat === 'zeichnung' && (
                      <div>
                        <label className="mb-1 block text-[11px] text-slate-500">Höhe Zeichenfeld (px)</label>
                        <input
                          type="number"
                          min={80}
                          max={450}
                          step={20}
                          value={selectedTask.drawingHeightPx || 180}
                          onChange={(e) => updateSelectedTask({ drawingHeightPx: Number(e.target.value) || 180 })}
                          className="w-full rounded-lg border border-slate-200 px-2.5 py-1 text-xs dark:border-slate-700 dark:bg-slate-900"
                        />
                      </div>
                    )}

                    {selectedTask.taskFormat === 'multipleChoice' && (
                      <div className="space-y-2 rounded-lg border border-slate-200 p-2.5 dark:border-slate-700">
                        <div className="flex items-center justify-between text-[11px] font-semibold text-slate-600 dark:text-slate-300">
                          <span>Antwortmöglichkeiten</span>
                          <button
                            type="button"
                            onClick={() =>
                              updateSelectedTask({
                                mcOptions: [...(selectedTask.mcOptions || []), `Option ${(selectedTask.mcOptions?.length || 0) + 1}`],
                              })
                            }
                            className="text-[var(--accent)] hover:underline"
                          >
                            + Option
                          </button>
                        </div>
                        {(selectedTask.mcOptions || []).map((opt, oi) => {
                          const isMulti = Boolean(selectedTask.mcMultiCorrect && selectedTask.mcMultiCorrect.length > 0);
                          const isChecked = isMulti
                            ? selectedTask.mcMultiCorrect!.includes(oi)
                            : selectedTask.mcCorrectIndex === oi;
                          return (
                            <div key={oi} className="flex items-center gap-1.5">
                              <input
                                type="checkbox"
                                checked={isChecked}
                                title="Als richtige Antwort markieren"
                                onChange={() => {
                                  const prevMulti = selectedTask.mcMultiCorrect || [selectedTask.mcCorrectIndex ?? 0];
                                  const nextMulti = prevMulti.includes(oi)
                                    ? prevMulti.filter((x) => x !== oi)
                                    : [...prevMulti, oi];
                                  updateSelectedTask({
                                    mcCorrectIndex: nextMulti[0] ?? 0,
                                    mcMultiCorrect: nextMulti,
                                  });
                                }}
                                className="rounded accent-emerald-600"
                              />
                              <input
                                value={opt}
                                onChange={(e) =>
                                  updateSelectedTask({
                                    mcOptions: (selectedTask.mcOptions || []).map((x, idx) =>
                                      idx === oi ? e.target.value : x
                                    ),
                                  })
                                }
                                className="flex-1 rounded border border-slate-200 px-2 py-1 text-xs dark:border-slate-700 dark:bg-slate-900"
                              />
                              <button
                                type="button"
                                onClick={() =>
                                  updateSelectedTask({
                                    mcOptions: (selectedTask.mcOptions || []).filter((_, idx) => idx !== oi),
                                  })
                                }
                                className="text-slate-400 hover:text-red-500"
                              >
                                <Trash2 className="h-3 w-3" />
                              </button>
                            </div>
                          );
                        })}
                      </div>
                    )}

                    {selectedTask.taskFormat === 'zuordnung' && (
                      <div className="space-y-2 rounded-lg border border-slate-200 p-2.5 dark:border-slate-700">
                        <div className="flex items-center justify-between text-[11px] font-semibold text-slate-600 dark:text-slate-300">
                          <span>Zuordnungspaare</span>
                          <button
                            type="button"
                            onClick={() =>
                              updateSelectedTask({
                                matchingPairs: [...(selectedTask.matchingPairs || []), { left: 'Begriff', right: 'Zuordnung' }],
                              })
                            }
                            className="text-[var(--accent)] hover:underline"
                          >
                            + Paar
                          </button>
                        </div>
                        {(selectedTask.matchingPairs || []).map((pair, pi) => (
                          <div key={pi} className="flex items-center gap-1">
                            <input
                              value={pair.left}
                              onChange={(e) =>
                                updateSelectedTask({
                                  matchingPairs: (selectedTask.matchingPairs || []).map((p, i) =>
                                    i === pi ? { ...p, left: e.target.value } : p
                                  ),
                                })
                              }
                              className="w-1/2 rounded border border-slate-200 px-2 py-1 text-xs dark:border-slate-700 dark:bg-slate-900"
                            />
                            <input
                              value={pair.right}
                              onChange={(e) =>
                                updateSelectedTask({
                                  matchingPairs: (selectedTask.matchingPairs || []).map((p, i) =>
                                    i === pi ? { ...p, right: e.target.value } : p
                                  ),
                                })
                              }
                              className="w-1/2 rounded border border-slate-200 px-2 py-1 text-xs dark:border-slate-700 dark:bg-slate-900"
                            />
                            <button
                              type="button"
                              onClick={() =>
                                updateSelectedTask({
                                  matchingPairs: (selectedTask.matchingPairs || []).filter((_, i) => i !== pi),
                                })
                              }
                              className="text-slate-400 hover:text-red-500"
                            >
                              <Trash2 className="h-3 w-3" />
                            </button>
                          </div>
                        ))}
                      </div>
                    )}

                    {selectedTask.taskFormat === 'wahrFalsch' && (
                      <div className="space-y-2 rounded-lg border border-slate-200 p-2.5 dark:border-slate-700">
                        <div className="flex items-center justify-between text-[11px] font-semibold text-slate-600 dark:text-slate-300">
                          <span>Aussagen (Wahr / Falsch)</span>
                          <button
                            type="button"
                            onClick={() =>
                              updateSelectedTask({
                                trueFalseItems: [...(selectedTask.trueFalseItems || []), { statement: 'Neue Aussage', isTrue: true }],
                              })
                            }
                            className="text-[var(--accent)] hover:underline"
                          >
                            + Aussage
                          </button>
                        </div>
                        {(selectedTask.trueFalseItems || []).map((item, ti) => (
                          <div key={ti} className="flex items-center gap-1.5">
                            <input
                              value={item.statement}
                              onChange={(e) =>
                                updateSelectedTask({
                                  trueFalseItems: (selectedTask.trueFalseItems || []).map((x, i) =>
                                    i === ti ? { ...x, statement: e.target.value } : x
                                  ),
                                })
                              }
                              className="flex-1 rounded border border-slate-200 px-2 py-1 text-xs dark:border-slate-700 dark:bg-slate-900"
                            />
                            <button
                              type="button"
                              onClick={() =>
                                updateSelectedTask({
                                  trueFalseItems: (selectedTask.trueFalseItems || []).map((x, i) =>
                                    i === ti ? { ...x, isTrue: !x.isTrue } : x
                                  ),
                                })
                              }
                              className={`rounded px-2 py-1 text-[10px] font-semibold ${
                                item.isTrue ? 'bg-emerald-100 text-emerald-800' : 'bg-red-100 text-red-800'
                              }`}
                            >
                              {item.isTrue ? 'Wahr' : 'Falsch'}
                            </button>
                          </div>
                        ))}
                      </div>
                    )}

                    {selectedTask.taskFormat === 'vokabeln' && (
                      <div className="space-y-2 rounded-lg border border-slate-200 p-2.5 dark:border-slate-700">
                        <div className="flex items-center justify-between text-[11px] font-semibold text-slate-600 dark:text-slate-300">
                          <span>Vokabelpaare</span>
                          <button
                            type="button"
                            onClick={() =>
                              updateSelectedTask({
                                vocabPairs: [...(selectedTask.vocabPairs || []), { term: 'Wort', translation: 'Übersetzung' }],
                              })
                            }
                            className="text-[var(--accent)] hover:underline"
                          >
                            + Vokabel
                          </button>
                        </div>
                        {(selectedTask.vocabPairs || []).map((vp, vi) => (
                          <div key={vi} className="flex items-center gap-1">
                            <input
                              value={vp.term}
                              onChange={(e) =>
                                updateSelectedTask({
                                  vocabPairs: (selectedTask.vocabPairs || []).map((x, i) =>
                                    i === vi ? { ...x, term: e.target.value } : x
                                  ),
                                })
                              }
                              className="w-1/2 rounded border border-slate-200 px-2 py-1 text-xs dark:border-slate-700 dark:bg-slate-900"
                            />
                            <input
                              value={vp.translation}
                              onChange={(e) =>
                                updateSelectedTask({
                                  vocabPairs: (selectedTask.vocabPairs || []).map((x, i) =>
                                    i === vi ? { ...x, translation: e.target.value } : x
                                  ),
                                })
                              }
                              className="w-1/2 rounded border border-slate-200 px-2 py-1 text-xs dark:border-slate-700 dark:bg-slate-900"
                            />
                            <button
                              type="button"
                              onClick={() =>
                                updateSelectedTask({
                                  vocabPairs: (selectedTask.vocabPairs || []).filter((_, i) => i !== vi),
                                })
                              }
                              className="text-slate-400 hover:text-red-500"
                            >
                              <Trash2 className="h-3 w-3" />
                            </button>
                          </div>
                        ))}
                      </div>
                    )}

                    <div>
                      <label className="mb-1 block text-[11px] text-slate-500">Musterlösung</label>
                      <textarea
                        rows={2}
                        value={selectedTask.sampleSolution}
                        onChange={(e) => updateSelectedTask({ sampleSolution: e.target.value })}
                        className="w-full rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs dark:border-slate-700 dark:bg-slate-900 dark:text-white"
                      />
                    </div>

                    <div>
                      <label className="mb-1 block text-[11px] text-slate-500">Erwartungshorizont</label>
                      <textarea
                        rows={2}
                        value={selectedTask.expectation}
                        onChange={(e) => updateSelectedTask({ expectation: e.target.value })}
                        className="w-full rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs dark:border-slate-700 dark:bg-slate-900 dark:text-white"
                      />
                    </div>
                  </div>
                )}

                {/* Notenschlüssel */}
                <div>
                  <div className="mb-2 flex items-center justify-between">
                    <h4 className="font-display text-xs font-semibold text-slate-900 dark:text-white">
                      Notenschlüssel ({totalPoints} P.)
                    </h4>
                    <select
                      onChange={(e) => {
                        const preset = SCALE_PRESETS[e.target.value];
                        if (preset) updateExam((ex) => ({ ...ex, gradingScale: preset }));
                      }}
                      defaultValue=""
                      className="rounded border border-slate-200 bg-white px-1.5 py-0.5 text-[11px] dark:border-slate-700 dark:bg-slate-900"
                    >
                      <option value="" disabled>Vorlage…</option>
                      <option value="sek1">Sek I (Standard 87%)</option>
                      <option value="sek1Strict">Sek I (Streng 92%)</option>
                      <option value="oberstufe">Oberstufe (0–15 Pkt.)</option>
                    </select>
                  </div>
                  <div className="space-y-1.5">
                    {activeExam.gradingScale.map((g, i) => {
                      const minPts = ((g.minPercent / 100) * totalPoints).toFixed(1).replace('.', ',');
                      return (
                        <div key={i} className="flex items-center justify-between gap-2 text-xs">
                          <span className="truncate text-slate-700 dark:text-slate-300">{g.gradeLabel}</span>
                          <div className="flex items-center gap-1.5">
                            <input
                              type="number"
                              min={0}
                              max={100}
                              value={g.minPercent}
                              onChange={(e) =>
                                updateExam((ex) => ({
                                  ...ex,
                                  gradingScale: ex.gradingScale.map((row, idx) =>
                                    idx === i ? { ...row, minPercent: Number(e.target.value) || 0 } : row
                                  ),
                                }))
                              }
                              className="font-mono-tabular w-14 rounded border border-slate-200 px-1.5 py-0.5 text-right text-xs dark:border-slate-700 dark:bg-slate-900 dark:text-white"
                            />
                            <span className="font-mono-tabular w-14 text-right text-[11px] text-slate-500">
                              ≥ {minPts} P.
                            </span>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            </div>
          )}

          {(viewMode === 'student' || viewMode === 'teacher' || viewMode === 'solutions') && (
            <div className="print-scroll-area flex-1 overflow-auto bg-[#e9ecf2] p-8 dark:bg-[#0b0d12]">
              <div
                ref={previewRef}
                style={{ width: '794px', minHeight: '1123px', fontSize: `${activeExam.fontSizePt || 11}pt` }}
                className="print-only-page print-clean mx-auto flex flex-col bg-white p-12 text-slate-900 shadow-lg"
              >
                <div className="border-b-2 border-slate-900 pb-4">
                  <div className="flex items-center justify-between text-xs text-slate-500">
                    <span>
                      {settings.schoolName} · {activeExam.subject}
                      {(activeExam.teacherName || settings.teacherName) && ` · ${activeExam.teacherName || settings.teacherName}`}
                    </span>
                    <span>
                      {activeExam.examType}
                      {activeExam.variantLabel ? ` (Gruppe ${activeExam.variantLabel})` : ''}
                      {' · '}{activeExam.gradeLevel}
                      {' · '}{activeExam.durationMinutes} Min.
                      {activeExam.examDate ? ` · ${new Date(activeExam.examDate).toLocaleDateString('de-DE')}` : ''}
                      {viewMode === 'teacher' && ' · LEHRERVERSION'}
                      {viewMode === 'solutions' && ' · LÖSUNGSBLATT'}
                    </span>
                  </div>
                  <h1 className="font-display mt-2 text-2xl font-bold text-slate-900">{activeExam.title}</h1>
                  {activeExam.showStudentHeader && viewMode === 'student' && (
                    <div className="mt-4 grid grid-cols-3 gap-4 rounded-lg border border-slate-300 bg-slate-50 px-4 py-2.5 text-xs">
                      <div>Name: _______________________</div>
                      <div>Klasse: __________</div>
                      <div>Datum: ____________</div>
                    </div>
                  )}
                  {viewMode !== 'solutions' && (activeExam.introText || activeExam.allowedTools) && (
                    <div className="mt-3 space-y-1 text-xs leading-relaxed text-slate-700">
                      {activeExam.introText && <p>{activeExam.introText}</p>}
                      {activeExam.allowedTools && (
                        <p className="text-[11px] text-slate-500">
                          <strong>Hilfsmittel:</strong> {activeExam.allowedTools}
                        </p>
                      )}
                    </div>
                  )}
                </div>

                <div className="mt-6 flex-1 space-y-6">
                  {activeExam.tasks.map((task) => {
                    const showSolutions = viewMode === 'teacher' || viewMode === 'solutions';
                    const isMcMulti = Boolean(task.mcMultiCorrect && task.mcMultiCorrect.length > 0);
                    return (
                      <div
                        key={task.id}
                        style={task.pageBreakAfter ? { pageBreakAfter: 'always' } : undefined}
                        className="space-y-2"
                      >
                        <div className="flex items-baseline justify-between border-b border-slate-200 pb-1">
                          <h2 className="font-display text-sm font-bold text-slate-900">
                            Aufgabe {task.number}: {task.title}
                          </h2>
                          <div className="flex items-center gap-2 text-xs text-slate-600">
                            {activeExam.showDifficultyOnTasks && <span>{task.difficulty}</span>}
                            {activeExam.showAfbOnTasks && task.afbLevel && <span>· {task.afbLevel}</span>}
                            {shouldShowTaskPoints(task) && (
                              <span className="font-mono-tabular font-semibold text-slate-800">
                                ({task.points} {task.points === 1 ? 'Punkt' : 'Punkte'})
                              </span>
                            )}
                          </div>
                        </div>

                        {viewMode !== 'solutions' && (
                          <>
                            {task.taskFormat === 'lueckentext' ? (
                              <ClozeRenderer
                                text={task.prompt}
                                words={task.clozeWords}
                                showWordBank={task.showWordBank !== false}
                                shuffleWordBank={Boolean(task.shuffleWordBank)}
                                showGapNumbers={task.showGapNumbers !== false}
                                showAnswers={showSolutions}
                              />
                            ) : task.taskFormat === 'quellentext' ? (
                              <div className="rounded-lg border-l-2 border-slate-400 bg-slate-50 px-4 py-2.5 text-xs italic leading-relaxed text-slate-800">
                                <p className="whitespace-pre-wrap">{task.prompt}</p>
                                {task.sourceAuthor && (
                                  <div className="mt-1.5 text-right text-[11px] not-italic text-slate-500">
                                    — {task.sourceAuthor}
                                  </div>
                                )}
                              </div>
                            ) : (
                              <p className="whitespace-pre-wrap text-xs leading-relaxed text-slate-800">{task.prompt}</p>
                            )}

                            {task.latex && (
                              <div className="py-1 text-base">
                                <MathFormula latex={task.latex} displayMode />
                              </div>
                            )}

                            {task.taskFormat === 'multipleChoice' && task.mcOptions && (
                              <div className="space-y-1.5 pl-2 pt-1 text-xs">
                                {task.mcOptions.map((opt, idx) => {
                                  const correct = isMcMulti
                                    ? task.mcMultiCorrect!.includes(idx)
                                    : task.mcCorrectIndex === idx;
                                  return (
                                    <div key={idx} className="flex items-center gap-2">
                                      <span
                                        className={`inline-flex h-4 w-4 items-center justify-center rounded-xs border border-slate-600 text-[10px] ${
                                          showSolutions && correct ? 'bg-emerald-600 font-bold text-white' : ''
                                        }`}
                                      >
                                        {showSolutions && correct ? '✓' : ''}
                                      </span>
                                      <span>{opt}</span>
                                    </div>
                                  );
                                })}
                              </div>
                            )}

                            {task.taskFormat === 'zuordnung' && task.matchingPairs && (
                              <div className="grid grid-cols-2 gap-3 pt-1 text-xs">
                                {task.matchingPairs.map((pair, idx) => (
                                  <React.Fragment key={idx}>
                                    <div className="rounded border border-slate-300 px-2.5 py-1.5">
                                      {idx + 1}. {pair.left}
                                    </div>
                                    <div className="rounded border border-dashed border-slate-300 px-2.5 py-1.5">
                                      {showSolutions ? `→ ${pair.right}` : `${String.fromCharCode(65 + idx)}) ${pair.right}`}
                                    </div>
                                  </React.Fragment>
                                ))}
                              </div>
                            )}

                            {task.taskFormat === 'wahrFalsch' && task.trueFalseItems && (
                              <table className="w-full border-collapse text-xs">
                                <tbody>
                                  {task.trueFalseItems.map((it, idx) => (
                                    <tr key={idx} className="border-b border-slate-200">
                                      <td className="py-1.5 pr-3">{it.statement}</td>
                                      <td className="w-20 py-1.5 text-center">
                                        {showSolutions && it.isTrue ? '[✓] Wahr' : '[ ] Wahr'}
                                      </td>
                                      <td className="w-20 py-1.5 text-center">
                                        {showSolutions && !it.isTrue ? '[✓] Falsch' : '[ ] Falsch'}
                                      </td>
                                    </tr>
                                  ))}
                                </tbody>
                              </table>
                            )}

                            {task.taskFormat === 'vokabeln' && task.vocabPairs && (
                              <table className="w-full border-collapse text-xs">
                                <tbody>
                                  {task.vocabPairs.map((vp, idx) => (
                                    <tr key={idx} className="border-b border-slate-200">
                                      <td className="w-1/2 py-2 pr-4 font-medium">{vp.term}</td>
                                      <td className="w-1/2 py-2 pl-4 text-slate-700">
                                        {showSolutions ? (
                                          <span className="font-semibold text-emerald-800">{vp.translation}</span>
                                        ) : (
                                          <div className="h-4 border-b border-slate-400" />
                                        )}
                                      </td>
                                    </tr>
                                  ))}
                                </tbody>
                              </table>
                            )}

                            {task.taskFormat === 'rechnen' && task.useGridLines && viewMode === 'student' && (
                              <div
                                style={{
                                  height: `${task.gridHeightPx || 140}px`,
                                  backgroundImage:
                                    'linear-gradient(to right, #cbd5e1 1px, transparent 1px), linear-gradient(to bottom, #cbd5e1 1px, transparent 1px)',
                                  backgroundSize: '19px 19px',
                                }}
                                className="mt-2 rounded border border-slate-300"
                              />
                            )}

                            {task.taskFormat === 'zeichnung' && viewMode === 'student' && (
                              <div
                                style={{ height: `${task.drawingHeightPx || 180}px` }}
                                className="mt-2 rounded-lg border border-dashed border-slate-400"
                              />
                            )}

                            {viewMode === 'student' &&
                              task.answerLines > 0 &&
                              !['multipleChoice', 'lueckentext', 'vokabeln', 'wahrFalsch', 'zeichnung'].includes(task.taskFormat) && (
                                <div className="space-y-5 pt-2">
                                  {Array.from({ length: task.answerLines }).map((_, i) => (
                                    <div key={i} className="border-b border-slate-300" />
                                  ))}
                                </div>
                              )}
                          </>
                        )}

                        {showSolutions && (
                          <div className="rounded-lg border border-emerald-200 bg-emerald-50/70 p-3 text-xs text-slate-800">
                            {viewMode === 'solutions' && task.taskFormat === 'lueckentext' && (
                              <div className="mb-2">
                                <ClozeRenderer
                                  text={task.prompt}
                                  words={task.clozeWords}
                                  showWordBank={false}
                                  showGapNumbers={task.showGapNumbers !== false}
                                  showAnswers
                                />
                              </div>
                            )}
                            <div className="font-semibold text-emerald-900">Musterlösung:</div>
                            <div className="mt-1 whitespace-pre-wrap">{task.sampleSolution}</div>
                            {task.expectation && (
                              <div className="mt-2 border-t border-emerald-200 pt-1.5 text-[11px] text-slate-700">
                                <strong>Erwartungshorizont:</strong> {task.expectation}
                              </div>
                            )}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>

                {viewMode === 'teacher' && (
                  <div className="mt-8 rounded-lg border border-slate-300 p-4">
                    <h3 className="mb-2 text-xs font-bold">Notenschlüssel (Gesamt: {totalPoints} Punkte)</h3>
                    <div className="grid grid-cols-3 gap-2 text-xs">
                      {activeExam.gradingScale.map((g, i) => (
                        <div key={i} className="flex justify-between border-b border-slate-100 py-1">
                          <span>{g.gradeLabel}</span>
                          <span className="font-mono-tabular">
                            ab {((g.minPercent / 100) * totalPoints).toFixed(1).replace('.', ',')} P. ({g.minPercent}%)
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                <div className="mt-8 flex items-center justify-between border-t border-slate-200 pt-3 text-[11px] text-slate-500">
                  {activeExam.showGradeBox !== false ? (
                    <span>Gesamtpunktzahl: ____ / {totalPoints} Punkte · Note: ________</span>
                  ) : (
                    <span>{settings.schoolName}</span>
                  )}
                  {activeExam.showPageNumbers && <span className="font-mono-tabular">Seite 1 von 1</span>}
                </div>
              </div>
            </div>
          )}

          {viewMode === 'overview' && (
            <div className="print-scroll-area flex-1 overflow-y-auto p-6">
              <div className="print-flow-page mx-auto max-w-4xl space-y-6 rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-[#141720]">
                <div className="flex items-center justify-between">
                  <div>
                    <h2 className="font-display text-lg font-semibold text-slate-900 dark:text-white">
                      Prüfungsübersicht: {activeExam.title}
                    </h2>
                    <p className="text-xs text-slate-500">
                      {activeExam.examType} · {activeExam.subject} · {activeExam.gradeLevel} · {totalPoints} Punkte gesamt
                    </p>
                  </div>
                </div>
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="border-b border-slate-200 text-slate-500 dark:border-slate-800">
                      <th className="py-2">Nr.</th>
                      <th className="py-2">Aufgabe</th>
                      <th className="py-2">Format</th>
                      <th className="py-2">AFB</th>
                      <th className="py-2">Schwierigkeit</th>
                      <th className="py-2 text-right">Punkte</th>
                      <th className="py-2 text-right">Anteil</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                    {activeExam.tasks.map((t) => (
                      <tr key={t.id}>
                        <td className="font-mono-tabular py-2.5">{t.number}</td>
                        <td className="py-2.5 font-medium text-slate-900 dark:text-white">{t.title}</td>
                        <td className="py-2.5 text-slate-600 dark:text-slate-300">{TASK_FORMAT_LABELS[t.taskFormat]}</td>
                        <td className="py-2.5 text-slate-600 dark:text-slate-300">{t.afbLevel || 'AFB II'}</td>
                        <td className="py-2.5 text-slate-600 dark:text-slate-300">{t.difficulty}</td>
                        <td className="font-mono-tabular py-2.5 text-right">{t.points}</td>
                        <td className="font-mono-tabular py-2.5 text-right">
                          {totalPoints > 0 ? Math.round((t.points / totalPoints) * 100) : 0}%
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      ) : exams.length === 0 ? (
        <div className="flex flex-1 items-center justify-center p-8">
          <div className="max-w-lg rounded-2xl border border-dashed border-slate-300 bg-white p-8 text-center dark:border-slate-700 dark:bg-[#141720]">
            <ClipboardCheck className="mx-auto mb-3 h-9 w-9 text-[var(--accent)]" />
            <h3 className="font-display text-base font-semibold text-slate-900 dark:text-white">
              Noch keine Prüfung oder Klassenarbeit erstellt
            </h3>
            <p className="mt-1.5 text-xs text-slate-500">
              Erstellen Sie Klassenarbeiten, Kurztests, Vokabeltests oder Lernzielkontrollen mit automatischem Notenschlüssel, Lückentext-Builder und separatem Lösungsblatt.
            </p>
            <div className="mt-5 flex flex-wrap justify-center gap-2">
              {EXAM_TYPES.map((t) => (
                <button
                  key={t}
                  onClick={() => createExam(t)}
                  className="rounded-xl bg-[var(--accent)] px-3.5 py-2 text-xs font-medium text-white hover:bg-[var(--accent-hover)]"
                >
                  + {t}
                </button>
              ))}
            </div>
          </div>
        </div>
      ) : (
        <div className="flex-1 overflow-y-auto bg-[var(--surface-canvas)] p-8">
          <div className="mx-auto max-w-6xl">
            <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
              <div>
                <h2 className="font-display text-xl font-bold tracking-tight text-slate-900 dark:text-white">
                  Prüfung auswählen
                </h2>
                <p className="mt-1 text-xs text-slate-500">
                  Wählen Sie eine Klassenarbeit oder einen Test zum Bearbeiten aus oder legen Sie eine neue Prüfung an. ({exams.length} gespeichert)
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-1.5">
                {EXAM_TYPES.slice(0, 3).map((t) => (
                  <button
                    key={t}
                    onClick={() => createExam(t)}
                    className="inline-flex items-center gap-1 rounded-xl bg-[var(--accent)] px-3 py-2 text-xs font-semibold text-white hover:bg-[var(--accent-hover)]"
                  >
                    <Plus className="h-3.5 w-3.5" /> {t}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {exams.map((ex) => {
                const pts = ex.tasks.reduce((s, t) => s + t.points, 0);
                return (
                  <div
                    key={ex.id}
                    onClick={() => {
                      onSelectId(ex.id);
                      setSelectedTaskId(ex.tasks[0]?.id || null);
                    }}
                    className="group flex cursor-pointer flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 shadow-xs transition-all hover:-translate-y-0.5 hover:border-[var(--accent)] hover:shadow-md dark:border-slate-800 dark:bg-[#141720]"
                  >
                    <div>
                      <div className="mb-2 flex items-center justify-between text-[11px] text-slate-500">
                        <span className="rounded-md bg-[var(--accent-soft)] px-2 py-0.5 font-semibold text-[var(--accent)]">
                          {ex.examType}
                        </span>
                        <span>{ex.examDate}</span>
                      </div>
                      <h3 className="font-display line-clamp-1 text-sm font-semibold text-slate-900 group-hover:text-[var(--accent)] dark:text-white">
                        {ex.title}
                      </h3>
                      <p className="mt-1 text-xs text-slate-500">
                        {ex.subject} · {ex.gradeLevel}
                      </p>
                      <div className="mt-2.5 flex items-center gap-2 text-[11px] text-slate-500">
                        <span>{ex.tasks.length} Aufgaben</span>
                        <span>·</span>
                        <span>{pts} Punkte</span>
                        <span>·</span>
                        <span>{ex.durationMinutes} Min.</span>
                      </div>
                    </div>
                    <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3 dark:border-slate-800">
                      <span className="text-xs font-semibold text-[var(--accent)]">Öffnen &amp; bearbeiten →</span>
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          onChangeExams(exams.filter((x) => x.id !== ex.id));
                        }}
                        className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-red-600 dark:hover:bg-slate-800"
                        title="Löschen"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {activeExam && (
        <ExamPowerToolsModal
          open={powerToolsOpen}
          onClose={() => setPowerToolsOpen(false)}
          exam={activeExam}
          schoolName={settings.schoolName}
          teacherName={activeExam.teacherName || settings.teacherName}
          onCreateVariant={(variant) => {
            onChangeExams([variant, ...exams]);
            onSelectId(variant.id);
            setSelectedTaskId(variant.tasks[0]?.id || null);
          }}
          onUpdateExam={updateExam}
        />
      )}
    </div>
  );
};
