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
} from 'lucide-react';
import { ExamProject, ExamTask, ExamType, TeacherSettings } from '../types/studio';
import { uid } from '../services/storage';
import { MathFormula } from '../components/MathFormula';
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
];

const EXAM_TYPES: ExamType[] = [
  'Klassenarbeit',
  'Kurztest',
  'Vokabeltest',
  'Lernzielkontrolle',
  'Multiple-Choice-Test',
];

export const ExamStudioModule: React.FC<ExamStudioModuleProps> = ({
  exams,
  settings,
  selectedId,
  onSelectId,
  onChangeExams,
  pendingInsert,
}) => {
  const activeExam = exams.find((e) => e.id === selectedId) || exams[0];
  const [viewMode, setViewMode] = useState<'editor' | 'student' | 'teacher' | 'solutions' | 'overview'>('editor');
  const [selectedTaskId, setSelectedTaskId] = useState<string | null>(null);
  const [exporting, setExporting] = useState(false);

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
      difficulty: 'Mittel',
      sampleSolution: 'Musterlösung hier ergänzen.',
      expectation: 'Vollständiger Rechenweg bzw. nachvollziehbare Begründung.',
      answerLines: 4,
      latex: pendingInsert.latex,
    };
    updateExam((ex) => ({ ...ex, tasks: [...ex.tasks, newTask] }));
    setSelectedTaskId(newTask.id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pendingInsert?.nonce]);

  const createExam = () => {
    const newEx: ExamProject = {
      id: uid('ex'),
      title: 'Neue Klassenarbeit',
      examType: 'Klassenarbeit',
      subject: settings.defaultSubject || 'Mathematik',
      gradeLevel: 'Klasse 8',
      durationMinutes: 45,
      difficulty: 'Mittel',
      showStudentHeader: true,
      showPageNumbers: true,
      introText: 'Bearbeite alle Aufgaben sorgfältig. Viel Erfolg!',
      tasks: [
        {
          id: uid('ext'),
          number: 1,
          title: 'Aufgabe 1',
          prompt: 'Aufgabenstellung formulieren…',
          taskFormat: 'offen',
          points: 5,
          difficulty: 'Leicht',
          sampleSolution: 'Musterlösung zu Aufgabe 1',
          expectation: 'Erwartungshorizont zu Aufgabe 1',
          answerLines: 4,
        },
      ],
      gradingScale: [
        { gradeLabel: 'Note 1 (Sehr gut)', minPercent: 87 },
        { gradeLabel: 'Note 2 (Gut)', minPercent: 75 },
        { gradeLabel: 'Note 3 (Befriedigend)', minPercent: 60 },
        { gradeLabel: 'Note 4 (Ausreichend)', minPercent: 45 },
        { gradeLabel: 'Note 5 (Mangelhaft)', minPercent: 25 },
        { gradeLabel: 'Note 6 (Ungenügend)', minPercent: 0 },
      ],
      updatedAt: new Date().toISOString(),
    };
    onChangeExams([newEx, ...exams]);
    onSelectId(newEx.id);
    setViewMode('editor');
  };

  const totalPoints = activeExam ? activeExam.tasks.reduce((acc, t) => acc + (Number(t.points) || 0), 0) : 0;

  const addTask = () => {
    if (!activeExam) return;
    const t: ExamTask = {
      id: uid('ext'),
      number: activeExam.tasks.length + 1,
      title: `Aufgabe ${activeExam.tasks.length + 1}`,
      prompt: 'Neue Aufgabenstellung…',
      taskFormat: activeExam.examType === 'Multiple-Choice-Test' ? 'multipleChoice' : 'offen',
      points: 4,
      difficulty: 'Mittel',
      mcOptions: ['Option A', 'Option B', 'Option C', 'Option D'],
      mcCorrectIndex: 0,
      sampleSolution: 'Musterlösung…',
      expectation: 'Bewertungskriterien…',
      answerLines: 4,
    };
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
            ...(t.mcOptions && t.taskFormat === 'multipleChoice' ? t.mcOptions.map((o, i) => `  [ ] ${String.fromCharCode(65 + i)}) ${o}`) : []),
            ...(includeSolutions ? [`Musterlösung: ${t.sampleSolution}`, `Erwartungshorizont: ${t.expectation}`] : []),
          ],
        })),
      ],
      `${activeExam.title}${includeSolutions ? ' - Lehrerversion' : ''}`
    );
  };

  const selectedTask = activeExam?.tasks.find((t) => t.id === selectedTaskId) || activeExam?.tasks[0] || null;

  return (
    <div className="flex h-full overflow-hidden">
      {/* Left Exam List */}
      <div className="no-print flex w-64 shrink-0 flex-col border-r border-slate-200 bg-white dark:border-slate-800 dark:bg-[#141720]">
        <div className="flex items-center justify-between border-b border-slate-200 px-4 py-3 dark:border-slate-800">
          <span className="font-display text-xs font-semibold text-slate-700 dark:text-slate-300">
            Prüfungen ({exams.length})
          </span>
          <button
            onClick={createExam}
            className="flex items-center gap-1 rounded-lg bg-[var(--accent)] px-2.5 py-1.5 text-xs font-medium text-white hover:bg-[var(--accent-hover)]"
          >
            <Plus className="h-3.5 w-3.5" /> Neu
          </button>
        </div>
        <div className="flex-1 space-y-1 overflow-y-auto p-2">
          {exams.map((ex) => (
            <div
              key={ex.id}
              onClick={() => {
                onSelectId(ex.id);
                setSelectedTaskId(null);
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
              {exams.length > 1 && (
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    const rem = exams.filter((x) => x.id !== ex.id);
                    onChangeExams(rem);
                    if (rem[0]) onSelectId(rem[0].id);
                  }}
                  className="hidden text-slate-400 hover:text-red-600 group-hover:block"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Main Exam Area */}
      {activeExam && (
        <div className="flex flex-1 flex-col overflow-hidden">
          {/* Top Controls */}
          <div className="no-print flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 bg-white px-4 py-2.5 dark:border-slate-800 dark:bg-[#141720]">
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

            <div className="flex items-center gap-2">
              <span className="font-mono-tabular text-xs font-semibold text-slate-600 dark:text-slate-300">
                Gesamt: {totalPoints} Punkte · {activeExam.durationMinutes} Min.
              </span>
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
                onClick={() => window.print()}
                className="rounded-lg border border-slate-200 p-1.5 text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200"
                title="Drucken"
              >
                <Printer className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>

          {viewMode === 'editor' && (
            <div className="flex flex-1 overflow-hidden">
              {/* Tasks & Metadata Editor */}
              <div className="flex-1 overflow-y-auto p-6 space-y-6">
                <div className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-[#141720]">
                  <h3 className="font-display mb-4 text-sm font-semibold text-slate-900 dark:text-white">
                    Prüfungsrahmen
                  </h3>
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
                  </div>
                  <div className="mt-3">
                    <label className="mb-1 block text-xs text-slate-500">Einleitung / Bearbeitungshinweise</label>
                    <textarea
                      rows={2}
                      value={activeExam.introText}
                      onChange={(e) => updateExam((ex) => ({ ...ex, introText: e.target.value }))}
                      className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-900 dark:text-white"
                    />
                  </div>
                  <div className="mt-3 flex gap-5 text-xs">
                    <label className="flex items-center gap-2 text-slate-700 dark:text-slate-300">
                      <input
                        type="checkbox"
                        checked={activeExam.showStudentHeader}
                        onChange={(e) => updateExam((ex) => ({ ...ex, showStudentHeader: e.target.checked }))}
                        className="rounded accent-[var(--accent)]"
                      />
                      Name, Klasse & Datum Kopfzeile einfügen
                    </label>
                    <label className="flex items-center gap-2 text-slate-700 dark:text-slate-300">
                      <input
                        type="checkbox"
                        checked={activeExam.showPageNumbers}
                        onChange={(e) => updateExam((ex) => ({ ...ex, showPageNumbers: e.target.checked }))}
                        className="rounded accent-[var(--accent)]"
                      />
                      Seitenzahlen anzeigen
                    </label>
                  </div>
                </div>

                {/* Task List */}
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <h3 className="font-display text-sm font-semibold text-slate-900 dark:text-white">
                      Aufgaben ({activeExam.tasks.length})
                    </h3>
                    <button
                      onClick={addTask}
                      className="flex items-center gap-1.5 rounded-xl bg-[var(--accent)] px-3.5 py-2 text-xs font-medium text-white hover:bg-[var(--accent-hover)]"
                    >
                      <Plus className="h-4 w-4" /> Aufgabe hinzufügen
                    </button>
                  </div>

                  {activeExam.tasks.map((task, idx) => (
                    <div
                      key={task.id}
                      onClick={() => setSelectedTaskId(task.id)}
                      className={`cursor-pointer rounded-2xl border p-4 transition-colors ${
                        selectedTask?.id === task.id
                          ? 'border-[var(--accent)] bg-white dark:bg-[#141720]'
                          : 'border-slate-200 bg-white hover:border-slate-300 dark:border-slate-800 dark:bg-[#141720]'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-2">
                          <span className="font-mono-tabular text-xs font-semibold text-[var(--accent)]">
                            Aufgabe {task.number}
                          </span>
                          <span className="text-sm font-semibold text-slate-900 dark:text-white">
                            {task.title}
                          </span>
                        </div>
                        <div className="flex items-center gap-2 text-xs text-slate-500">
                          <span className="font-mono-tabular">{task.points} P.</span>
                          <span>· {task.difficulty}</span>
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
                                tasks: ex.tasks.filter((t) => t.id !== task.id).map((t, i) => ({ ...t, number: i + 1 })),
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
              <div className="w-84 shrink-0 space-y-5 overflow-y-auto border-l border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-[#141720]">
                {selectedTask && (
                  <div className="space-y-3 border-b border-slate-200 pb-5 dark:border-slate-800">
                    <h4 className="font-display text-xs font-semibold text-slate-900 dark:text-white">
                      Aufgabe {selectedTask.number} bearbeiten
                    </h4>
                    <div>
                      <label className="mb-1 block text-[11px] text-slate-500">Aufgabentitel</label>
                      <input
                        value={selectedTask.title}
                        onChange={(e) =>
                          updateExam((ex) => ({
                            ...ex,
                            tasks: ex.tasks.map((t) => (t.id === selectedTask.id ? { ...t, title: e.target.value } : t)),
                          }))
                        }
                        className="w-full rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs dark:border-slate-700 dark:bg-slate-900 dark:text-white"
                      />
                    </div>
                    <div className="grid grid-cols-3 gap-2">
                      <div>
                        <label className="mb-1 block text-[11px] text-slate-500">Punkte</label>
                        <input
                          type="number"
                          min={1}
                          value={selectedTask.points}
                          onChange={(e) =>
                            updateExam((ex) => ({
                              ...ex,
                              tasks: ex.tasks.map((t) =>
                                t.id === selectedTask.id ? { ...t, points: Number(e.target.value) || 0 } : t
                              ),
                            }))
                          }
                          className="w-full rounded-lg border border-slate-200 px-2 py-1 text-xs dark:border-slate-700 dark:bg-slate-900 dark:text-white"
                        />
                      </div>
                      <div>
                        <label className="mb-1 block text-[11px] text-slate-500">Format</label>
                        <select
                          value={selectedTask.taskFormat}
                          onChange={(e) =>
                            updateExam((ex) => ({
                              ...ex,
                              tasks: ex.tasks.map((t) =>
                                t.id === selectedTask.id
                                  ? { ...t, taskFormat: e.target.value as ExamTask['taskFormat'] }
                                  : t
                              ),
                            }))
                          }
                          className="w-full rounded-lg border border-slate-200 bg-white px-1.5 py-1 text-xs dark:border-slate-700 dark:bg-slate-900 dark:text-white"
                        >
                          <option value="offen">Offen</option>
                          <option value="rechnen">Rechnen</option>
                          <option value="multipleChoice">MC</option>
                          <option value="lueckentext">Lücke</option>
                          <option value="zuordnung">Zuordnung</option>
                        </select>
                      </div>
                      <div>
                        <label className="mb-1 block text-[11px] text-slate-500">Linien</label>
                        <input
                          type="number"
                          min={0}
                          max={15}
                          value={selectedTask.answerLines}
                          onChange={(e) =>
                            updateExam((ex) => ({
                              ...ex,
                              tasks: ex.tasks.map((t) =>
                                t.id === selectedTask.id ? { ...t, answerLines: Number(e.target.value) || 0 } : t
                              ),
                            }))
                          }
                          className="w-full rounded-lg border border-slate-200 px-2 py-1 text-xs dark:border-slate-700 dark:bg-slate-900 dark:text-white"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="mb-1 block text-[11px] text-slate-500">Aufgabenstellung</label>
                      <textarea
                        rows={4}
                        value={selectedTask.prompt}
                        onChange={(e) =>
                          updateExam((ex) => ({
                            ...ex,
                            tasks: ex.tasks.map((t) => (t.id === selectedTask.id ? { ...t, prompt: e.target.value } : t)),
                          }))
                        }
                        className="w-full rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs dark:border-slate-700 dark:bg-slate-900 dark:text-white"
                      />
                    </div>

                    <div>
                      <label className="mb-1 block text-[11px] text-slate-500">LaTeX-Formel (optional)</label>
                      <input
                        value={selectedTask.latex || ''}
                        onChange={(e) =>
                          updateExam((ex) => ({
                            ...ex,
                            tasks: ex.tasks.map((t) => (t.id === selectedTask.id ? { ...t, latex: e.target.value } : t)),
                          }))
                        }
                        placeholder="z.B. x^2 + px + q = 0"
                        className="font-mono-tabular w-full rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs dark:border-slate-700 dark:bg-slate-900 dark:text-white"
                      />
                    </div>

                    {selectedTask.taskFormat === 'multipleChoice' && (
                      <div>
                        <label className="mb-1 block text-[11px] text-slate-500">MC-Optionen (pro Zeile)</label>
                        <textarea
                          rows={3}
                          value={(selectedTask.mcOptions || []).join('\n')}
                          onChange={(e) =>
                            updateExam((ex) => ({
                              ...ex,
                              tasks: ex.tasks.map((t) =>
                                t.id === selectedTask.id ? { ...t, mcOptions: e.target.value.split('\n') } : t
                              ),
                            }))
                          }
                          className="w-full rounded-lg border border-slate-200 px-2 py-1 text-xs dark:border-slate-700 dark:bg-slate-900 dark:text-white"
                        />
                      </div>
                    )}

                    <div>
                      <label className="mb-1 block text-[11px] text-slate-500">Musterlösung</label>
                      <textarea
                        rows={3}
                        value={selectedTask.sampleSolution}
                        onChange={(e) =>
                          updateExam((ex) => ({
                            ...ex,
                            tasks: ex.tasks.map((t) =>
                              t.id === selectedTask.id ? { ...t, sampleSolution: e.target.value } : t
                            ),
                          }))
                        }
                        className="w-full rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs dark:border-slate-700 dark:bg-slate-900 dark:text-white"
                      />
                    </div>

                    <div>
                      <label className="mb-1 block text-[11px] text-slate-500">Erwartungshorizont</label>
                      <textarea
                        rows={2}
                        value={selectedTask.expectation}
                        onChange={(e) =>
                          updateExam((ex) => ({
                            ...ex,
                            tasks: ex.tasks.map((t) =>
                              t.id === selectedTask.id ? { ...t, expectation: e.target.value } : t
                            ),
                          }))
                        }
                        className="w-full rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs dark:border-slate-700 dark:bg-slate-900 dark:text-white"
                      />
                    </div>
                  </div>
                )}

                {/* Notenschlüssel */}
                <div>
                  <h4 className="font-display mb-2 text-xs font-semibold text-slate-900 dark:text-white">
                    Notenschlüssel ({totalPoints} P.)
                  </h4>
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
            <div className="flex-1 overflow-auto bg-[#e9ecf2] p-8 dark:bg-[#0b0d12]">
              <div
                ref={previewRef}
                style={{ width: '794px', minHeight: '1123px' }}
                className="print-only-page mx-auto flex flex-col bg-white p-12 text-slate-900 shadow-lg"
              >
                <div className="border-b-2 border-slate-900 pb-4">
                  <div className="flex items-center justify-between text-xs text-slate-500">
                    <span>{settings.schoolName} · {activeExam.subject}</span>
                    <span>
                      {activeExam.examType} · {activeExam.gradeLevel} · {activeExam.durationMinutes} Min.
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
                  {viewMode !== 'solutions' && activeExam.introText && (
                    <p className="mt-3 text-xs leading-relaxed text-slate-700">{activeExam.introText}</p>
                  )}
                </div>

                <div className="mt-6 flex-1 space-y-6">
                  {activeExam.tasks.map((task) => (
                    <div key={task.id} className="space-y-2">
                      <div className="flex items-baseline justify-between border-b border-slate-200 pb-1">
                        <h2 className="font-display text-sm font-bold text-slate-900">
                          Aufgabe {task.number}: {task.title}
                        </h2>
                        <span className="font-mono-tabular text-xs font-semibold text-slate-600">
                          ({task.points} {task.points === 1 ? 'Punkt' : 'Punkte'})
                        </span>
                      </div>

                      {viewMode !== 'solutions' && (
                        <>
                          <p className="whitespace-pre-wrap text-xs leading-relaxed text-slate-800">{task.prompt}</p>
                          {task.latex && (
                            <div className="py-1 text-base">
                              <MathFormula latex={task.latex} displayMode />
                            </div>
                          )}
                          {task.taskFormat === 'multipleChoice' && task.mcOptions && (
                            <div className="space-y-1.5 pl-2 pt-1 text-xs">
                              {task.mcOptions.map((opt, idx) => (
                                <div key={idx} className="flex items-center gap-2">
                                  <span
                                    className={`inline-flex h-4 w-4 items-center justify-center rounded-xs border border-slate-600 text-[10px] ${
                                      viewMode === 'teacher' && task.mcCorrectIndex === idx
                                        ? 'bg-emerald-600 font-bold text-white'
                                        : ''
                                    }`}
                                  >
                                    {viewMode === 'teacher' && task.mcCorrectIndex === idx ? '✓' : ''}
                                  </span>
                                  <span>{opt}</span>
                                </div>
                              ))}
                            </div>
                          )}
                          {viewMode === 'student' && task.answerLines > 0 && task.taskFormat !== 'multipleChoice' && (
                            <div className="space-y-5 pt-2">
                              {Array.from({ length: task.answerLines }).map((_, i) => (
                                <div key={i} className="border-b border-slate-300" />
                              ))}
                            </div>
                          )}
                        </>
                      )}

                      {(viewMode === 'teacher' || viewMode === 'solutions') && (
                        <div className="rounded-lg border border-emerald-200 bg-emerald-50/70 p-3 text-xs text-slate-800">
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
                  ))}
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
                  <span>Gesamtpunktzahl: ____ / {totalPoints} Punkte · Note: ________</span>
                  {activeExam.showPageNumbers && <span className="font-mono-tabular">Seite 1 von 1</span>}
                </div>
              </div>
            </div>
          )}

          {viewMode === 'overview' && (
            <div className="flex-1 overflow-y-auto p-6">
              <div className="mx-auto max-w-4xl space-y-6 rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-[#141720]">
                <h2 className="font-display text-lg font-semibold text-slate-900 dark:text-white">
                  Prüfungsübersicht: {activeExam.title}
                </h2>
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="border-b border-slate-200 text-slate-500 dark:border-slate-800">
                      <th className="py-2">Nr.</th>
                      <th className="py-2">Aufgabe</th>
                      <th className="py-2">Format</th>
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
                        <td className="py-2.5 text-slate-600 dark:text-slate-300">{t.taskFormat}</td>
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
      )}
    </div>
  );
};
