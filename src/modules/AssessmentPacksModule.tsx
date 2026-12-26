import React, { useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Award,
  CheckCircle2,
  ClipboardCheck,
  Clock,
  Download,
  Droplets,
  Eye,
  EyeOff,
  FileText,
  Layers,
  Loader2,
  Printer,
  Search,
} from 'lucide-react';
import { ExamProject, ExamTask, TeacherSettings } from '../types/studio';
import { uid } from '../services/storage';
import {
  buildTopicBoardNote,
  buildTopicExamTopics,
  buildTopicKlassenarbeit,
  buildTopicKurztests,
  buildTopicWorksheets,
  SUBJECT_CATEGORIES,
  SUBJECT_TOPIC_PACKS,
  SubjectCategoryName,
  TopicPackSpec,
} from '../data/subjectTopicPacks';
import {
  downloadSingleExamPdf,
  downloadTopicPackPdf,
  printSingleExamFromPack,
  printTopicPack,
} from '../services/topicPackPrint';

export type AssessmentPackMode = 'kurztests' | 'klassenarbeiten';

interface AssessmentPacksModuleProps {
  mode: AssessmentPackMode;
  settings: TeacherSettings;
  inkSaver: boolean;
  onInstantiateExam: (exam: ExamProject) => void;
}

function cloneExamFresh(ex: ExamProject): ExamProject {
  const now = new Date().toISOString();
  return {
    ...ex,
    id: uid('ex'),
    updatedAt: now,
    tasks: ex.tasks.map((t) => ({ ...t, id: uid('ext') })),
  };
}

function formatClozePreview(text: string): string {
  return text.replace(/\[\[(?:\d+:)?([^\]]+)\]\]/g, '__________');
}

function renderTaskPreview(task: ExamTask) {
  const letters = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
  switch (task.taskFormat) {
    case 'lueckentext':
      return (
        <div className="space-y-2 text-xs text-slate-700 dark:text-slate-300">
          <p className="leading-relaxed whitespace-pre-line">{formatClozePreview(task.prompt)}</p>
          {task.clozeWords && task.clozeWords.length > 0 && (
            <div className="rounded-lg border border-dashed border-slate-300 bg-white px-2.5 py-1.5 text-[11px] dark:border-slate-700 dark:bg-slate-900">
              <span className="font-semibold text-slate-500">Wortspeicher: </span>
              <span>{task.clozeWords.join(' · ')}</span>
            </div>
          )}
        </div>
      );

    case 'multipleChoice':
      return (
        <div className="space-y-1.5 text-xs text-slate-700 dark:text-slate-300">
          <p className="font-medium">{task.prompt}</p>
          <ul className="space-y-1">
            {(task.mcOptions || []).map((opt, idx) => (
              <li key={idx} className="flex items-start gap-2">
                <span className="mt-0.5 inline-block h-3.5 w-3.5 shrink-0 rounded border border-slate-400 bg-white dark:border-slate-600 dark:bg-slate-800" />
                <span>
                  <span className="font-semibold">{letters[idx] || idx + 1})</span> {opt}
                </span>
              </li>
            ))}
          </ul>
        </div>
      );

    case 'wahrFalsch':
      return (
        <div className="space-y-1.5 text-xs text-slate-700 dark:text-slate-300">
          <p className="text-slate-500 dark:text-slate-400">{task.prompt}</p>
          <div className="space-y-1">
            {(task.trueFalseItems || []).map((item, idx) => (
              <div
                key={idx}
                className="flex items-center justify-between gap-2 rounded-md border border-slate-200 bg-white px-2.5 py-1 dark:border-slate-700 dark:bg-slate-900"
              >
                <span>
                  <span className="font-semibold">{idx + 1}.</span> {item.statement}
                </span>
                <span className="shrink-0 text-[10px] font-medium text-slate-400">
                  W [ ] / F [ ]
                </span>
              </div>
            ))}
          </div>
        </div>
      );

    case 'zuordnung':
      return (
        <div className="space-y-1.5 text-xs text-slate-700 dark:text-slate-300">
          <p className="text-slate-500 dark:text-slate-400">{task.prompt}</p>
          <div className="grid grid-cols-1 gap-1 sm:grid-cols-2">
            {(task.matchingPairs || []).map((pair, idx) => (
              <div
                key={idx}
                className="rounded-md border border-slate-200 bg-white px-2.5 py-1 text-[11px] dark:border-slate-700 dark:bg-slate-900"
              >
                <span className="font-semibold">
                  {idx + 1}. {pair.left}
                </span>{' '}
                <span className="text-slate-400">→</span> <span>{pair.right}</span>
              </div>
            ))}
          </div>
        </div>
      );

    default:
      return (
        <p className="text-xs leading-relaxed whitespace-pre-line text-slate-700 dark:text-slate-300">
          {task.prompt}
        </p>
      );
  }
}

export const AssessmentPacksModule: React.FC<AssessmentPacksModuleProps> = ({
  mode,
  settings,
  inkSaver,
  onInstantiateExam,
}) => {
  const isKurztest = mode === 'kurztests';

  const [selectedPackId, setSelectedPackId] = useState<string | null>(null);
  const [subjectFilter, setSubjectFilter] = useState<'all' | SubjectCategoryName>('all');
  const [onlyGrade6, setOnlyGrade6] = useState(false);
  const [query, setQuery] = useState('');
  const [includeSolutions, setIncludeSolutions] = useState(false);
  const [grayscale, setGrayscale] = useState(inkSaver);
  const [openSolutions, setOpenSolutions] = useState<Record<string, boolean>>({});
  const [pdfBusyKey, setPdfBusyKey] = useState<string | null>(null);

  const runPdfTask = async (key: string, fn: () => Promise<void>) => {
    if (pdfBusyKey) return;
    setPdfBusyKey(key);
    try {
      await fn();
    } finally {
      setPdfBusyKey(null);
    }
  };

  const selectedPack: TopicPackSpec | null = useMemo(
    () => SUBJECT_TOPIC_PACKS.find((p) => p.id === selectedPackId) ?? null,
    [selectedPackId]
  );

  const kurztests = useMemo(() => {
    if (!selectedPack || !isKurztest) return [];
    return buildTopicKurztests(selectedPack, settings.teacherName);
  }, [selectedPack, isKurztest, settings.teacherName]);

  const klassenarbeit = useMemo(() => {
    if (!selectedPack || isKurztest) return null;
    return buildTopicKlassenarbeit(selectedPack, settings.teacherName);
  }, [selectedPack, isKurztest, settings.teacherName]);

  const normalizedQuery = query.trim().toLowerCase();

  const matchingPacks = useMemo(() => {
    return SUBJECT_TOPIC_PACKS.filter((p) => {
      if (subjectFilter !== 'all' && p.subject !== subjectFilter) return false;
      if (onlyGrade6 && !p.gradeLevel.includes('6')) return false;
      if (!normalizedQuery) return true;
      return (
        p.title.toLowerCase().includes(normalizedQuery) ||
        p.subtitle.toLowerCase().includes(normalizedQuery) ||
        p.description.toLowerCase().includes(normalizedQuery) ||
        p.subject.toLowerCase().includes(normalizedQuery) ||
        p.gradeLevel.toLowerCase().includes(normalizedQuery)
      );
    });
  }, [subjectFilter, onlyGrade6, normalizedQuery]);

  const buildPackContentForBatch = (pack: TopicPackSpec) => ({
    worksheets: buildTopicWorksheets(pack, settings.teacherName, settings.schoolName),
    kurztests: buildTopicKurztests(pack, settings.teacherName),
    klassenarbeit: buildTopicKlassenarbeit(pack, settings.teacherName),
    boardNote: buildTopicBoardNote(pack),
    examTopics: buildTopicExamTopics(pack),
  });

  const handlePrintAllKurztests = () => {
    if (!selectedPack) return;
    const content = buildPackContentForBatch(selectedPack);
    printTopicPack(
      selectedPack,
      content,
      {
        kurztestIndices: content.kurztests.map((_, idx) => idx),
        includeSolutions,
        grayscale,
      },
      settings.teacherName,
      settings.schoolName
    );
  };

  const handleDownloadAllKurztestsPdf = () => {
    if (!selectedPack) return;
    const content = buildPackContentForBatch(selectedPack);
    runPdfTask('all-kt', () =>
      downloadTopicPackPdf(
        selectedPack,
        content,
        {
          kurztestIndices: content.kurztests.map((_, idx) => idx),
          includeSolutions,
          grayscale,
        },
        settings.teacherName,
        settings.schoolName
      )
    );
  };

  const toggleSolution = (key: string) => {
    setOpenSolutions((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  // ==================== STEP 2: SELECTED PACKAGE VIEW ====================
  if (selectedPack) {
    return (
      <div className="mx-auto max-w-7xl space-y-6 p-6 lg:p-8">
        {/* Top Action Bar */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => {
              setSelectedPackId(null);
              setOpenSolutions({});
            }}
            className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 transition-colors hover:border-[var(--accent)] hover:text-[var(--accent)] dark:border-slate-700 dark:bg-[#141720] dark:text-slate-200"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Anderes Paket wählen
          </button>

          <div className="flex flex-wrap items-center gap-2">
            <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-700 select-none hover:border-[var(--accent)] dark:border-slate-700 dark:bg-[#141720] dark:text-slate-200">
              <input
                type="checkbox"
                checked={includeSolutions}
                onChange={(e) => setIncludeSolutions(e.target.checked)}
                className="h-3.5 w-3.5 rounded accent-[var(--accent)]"
              />
              <span>Mit Lösungen drucken / PDF</span>
            </label>

            <button
              type="button"
              onClick={() => setGrayscale((v) => !v)}
              className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-medium transition-colors ${
                grayscale
                  ? 'border-slate-900 bg-slate-900 text-white dark:border-white dark:bg-white dark:text-slate-900'
                  : 'border-slate-200 bg-white text-slate-700 hover:border-[var(--accent)] hover:text-[var(--accent)] dark:border-slate-700 dark:bg-[#141720] dark:text-slate-200'
              }`}
              title="Schwarz-Weiß-Druck zum Tintensparen"
            >
              <Droplets className="h-3.5 w-3.5" />
              S/W-Druck
            </button>

            {isKurztest && (
              <>
                <button
                  type="button"
                  disabled={pdfBusyKey !== null}
                  onClick={handleDownloadAllKurztestsPdf}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-800 transition-colors hover:border-emerald-600 hover:text-emerald-700 disabled:opacity-50 dark:border-slate-700 dark:bg-[#141720] dark:text-slate-100"
                >
                  {pdfBusyKey === 'all-kt' ? (
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  ) : (
                    <Download className="h-3.5 w-3.5" />
                  )}
                  Alle {kurztests.length} als PDF
                </button>
                <button
                  type="button"
                  onClick={handlePrintAllKurztests}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-[var(--accent)] px-4 py-2 text-xs font-semibold text-white transition-opacity hover:opacity-90"
                >
                  <Printer className="h-3.5 w-3.5" />
                  Alle {kurztests.length} drucken
                </button>
              </>
            )}
          </div>
        </div>

        {/* Package Summary Header */}
        <div
          className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-[#141720]"
          style={{ borderTopWidth: 4, borderTopColor: selectedPack.accentHex }}
        >
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div className="space-y-1.5">
              <div className="flex flex-wrap items-center gap-2 text-xs font-semibold">
                <span
                  className="rounded-md px-2.5 py-0.5 text-white"
                  style={{ backgroundColor: selectedPack.accentHex }}
                >
                  {selectedPack.subject}
                </span>
                <span className="rounded-md bg-slate-100 px-2.5 py-0.5 text-slate-700 dark:bg-slate-800 dark:text-slate-300">
                  {selectedPack.gradeLevel}
                </span>
                <span className="inline-flex items-center gap-1 rounded-md bg-[var(--accent-soft)] px-2.5 py-0.5 text-[var(--accent)]">
                  {isKurztest ? (
                    <>
                      <ClipboardCheck className="h-3 w-3" />
                      Nur Kurztests aus diesem Paket
                    </>
                  ) : (
                    <>
                      <Award className="h-3 w-3" />
                      Nur Klassenarbeit aus diesem Paket
                    </>
                  )}
                </span>
              </div>
              <h1 className="font-display text-2xl font-semibold text-slate-900 dark:text-white">
                {selectedPack.title}
              </h1>
              <p className="text-sm text-slate-600 dark:text-slate-300">{selectedPack.subtitle}</p>
            </div>
            <div className="rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-center dark:border-slate-800 dark:bg-slate-900/60">
              <div className="text-xl font-bold text-slate-900 dark:text-white">
                {isKurztest ? kurztests.length : 1}
              </div>
              <div className="text-[11px] font-medium text-slate-500">
                {isKurztest ? 'Kurztests' : 'Klassenarbeit'}
              </div>
            </div>
          </div>
        </div>

        {/* ONLY KURZTESTS */}
        {isKurztest && (
          <div className="space-y-4">
            {kurztests.map((kt, idx) => {
              const solKey = `kt_${idx}`;
              const showSol = Boolean(openSolutions[solKey]);
              const totalPoints = kt.tasks.reduce((sum, t) => sum + t.points, 0);

              return (
                <section
                  key={kt.id}
                  className="rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-[#141720]"
                >
                  <div className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-100 pb-4 dark:border-slate-800">
                    <div>
                      <div className="flex flex-wrap items-center gap-2 text-xs font-medium text-slate-500">
                        <span className="rounded-md bg-[var(--accent-soft)] px-2.5 py-0.5 font-semibold text-[var(--accent)]">
                          Kurztest {idx + 1}
                        </span>
                        <span className="inline-flex items-center gap-1">
                          <Clock className="h-3 w-3" />
                          {kt.durationMinutes} Minuten
                        </span>
                        <span>·</span>
                        <span>{kt.difficulty}</span>
                        <span>·</span>
                        <span className="font-semibold text-slate-700 dark:text-slate-200">
                          {totalPoints} Punkte
                        </span>
                      </div>
                      <h2 className="font-display mt-1.5 text-lg font-semibold text-slate-900 dark:text-white">
                        {kt.title}
                      </h2>
                      <p className="mt-1 text-xs text-slate-500">{kt.introText}</p>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        onClick={() => toggleSolution(solKey)}
                        className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 px-3 py-2 text-xs font-medium text-slate-700 transition-colors hover:border-emerald-500 hover:text-emerald-600 dark:border-slate-700 dark:text-slate-300"
                      >
                        {showSol ? (
                          <EyeOff className="h-3.5 w-3.5" />
                        ) : (
                          <Eye className="h-3.5 w-3.5" />
                        )}
                        {showSol ? 'Lösungen ausblenden' : 'Lösungen'}
                      </button>

                      <button
                        type="button"
                        disabled={pdfBusyKey !== null}
                        onClick={() =>
                          runPdfTask(`kt-${kt.id}`, () =>
                            downloadSingleExamPdf(
                              selectedPack,
                              kt,
                              includeSolutions,
                              grayscale,
                              settings.teacherName,
                              settings.schoolName
                            )
                          )
                        }
                        className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 transition-colors hover:border-emerald-600 hover:text-emerald-700 disabled:opacity-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
                      >
                        {pdfBusyKey === `kt-${kt.id}` ? (
                          <Loader2 className="h-3.5 w-3.5 animate-spin" />
                        ) : (
                          <Download className="h-3.5 w-3.5" />
                        )}
                        PDF
                      </button>

                      <button
                        type="button"
                        onClick={() =>
                          printSingleExamFromPack(
                            selectedPack,
                            kt,
                            includeSolutions,
                            grayscale,
                            settings.teacherName,
                            settings.schoolName
                          )
                        }
                        className="inline-flex items-center gap-1.5 rounded-xl bg-[var(--accent)] px-3.5 py-2 text-xs font-semibold text-white transition-opacity hover:opacity-90"
                      >
                        <Printer className="h-3.5 w-3.5" />
                        Drucken
                      </button>

                      <button
                        type="button"
                        onClick={() => onInstantiateExam(cloneExamFresh(kt))}
                        className="inline-flex items-center gap-1.5 rounded-xl bg-[var(--accent-soft)] px-3.5 py-2 text-xs font-semibold text-[var(--accent)] transition-colors hover:bg-[var(--accent)] hover:text-white"
                      >
                        Bearbeiten
                        <ArrowRight className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>

                  {/* Full task preview */}
                  <div className="mt-4 space-y-3">
                    {kt.tasks.map((task) => (
                      <div
                        key={task.id}
                        className="rounded-xl border border-slate-200 bg-slate-50/70 p-4 dark:border-slate-800 dark:bg-slate-900/50"
                      >
                        <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
                          <div className="flex flex-wrap items-center gap-2">
                            <span
                              className="inline-flex h-5 w-5 items-center justify-center rounded-md text-[11px] font-bold text-white"
                              style={{ backgroundColor: selectedPack.accentHex }}
                            >
                              {task.number}
                            </span>
                            <span className="text-sm font-semibold text-slate-900 dark:text-white">
                              {task.title}
                            </span>
                            {task.afbLevel && (
                              <span className="rounded bg-slate-200/80 px-1.5 py-0.5 text-[10px] font-semibold text-slate-700 dark:bg-slate-800 dark:text-slate-300">
                                {task.afbLevel}
                              </span>
                            )}
                          </div>
                          <span className="rounded-md border border-slate-200 bg-white px-2 py-0.5 text-[11px] font-semibold text-slate-700 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200">
                            {task.points} {task.points === 1 ? 'Punkt' : 'Punkte'}
                          </span>
                        </div>
                        {renderTaskPreview(task)}
                      </div>
                    ))}
                  </div>

                  {showSol && (
                    <div className="mt-4 space-y-2 rounded-xl border border-emerald-200 bg-emerald-50/70 p-4 text-xs dark:border-emerald-900/60 dark:bg-emerald-950/30">
                      <div className="flex items-center gap-1.5 font-semibold text-emerald-800 dark:text-emerald-300">
                        <CheckCircle2 className="h-4 w-4" />
                        Musterlösungen &amp; Erwartungshorizont (Kurztest {idx + 1})
                      </div>
                      <div className="grid grid-cols-1 gap-2.5 md:grid-cols-2">
                        {kt.tasks.map((t) => (
                          <div
                            key={t.id}
                            className="rounded-lg border border-emerald-200/70 bg-white/85 p-3 dark:border-emerald-900/40 dark:bg-slate-900/70"
                          >
                            <div className="font-semibold text-emerald-900 dark:text-emerald-200">
                              Aufgabe {t.number}: {t.title} ({t.points} P.)
                            </div>
                            <div className="mt-1 whitespace-pre-line text-slate-700 dark:text-slate-200">
                              {t.sampleSolution}
                            </div>
                            {t.expectation && (
                              <div className="mt-1 text-[11px] text-slate-500 dark:text-slate-400">
                                Erwartung: {t.expectation}
                              </div>
                            )}
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </section>
              );
            })}
          </div>
        )}

        {/* ONLY KLASSENARBEIT */}
        {!isKurztest &&
          klassenarbeit &&
          (() => {
            const ka = klassenarbeit;
            const totalPoints = ka.tasks.reduce((sum, t) => sum + t.points, 0);
            const showSol = Boolean(openSolutions['ka_main']);

            return (
              <section className="rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-[#141720]">
                <div className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-100 pb-4 dark:border-slate-800">
                  <div>
                    <div className="flex flex-wrap items-center gap-2 text-xs font-medium text-slate-500">
                      <span className="rounded-md bg-[var(--accent-soft)] px-2.5 py-0.5 font-semibold text-[var(--accent)]">
                        Klassenarbeit
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <Clock className="h-3 w-3" />
                        {ka.durationMinutes} Minuten
                      </span>
                      <span>·</span>
                      <span>{ka.tasks.length} Aufgaben (AFB I–III)</span>
                      <span>·</span>
                      <span className="font-semibold text-slate-700 dark:text-slate-200">
                        {totalPoints} Gesamtpunkte
                      </span>
                    </div>
                    <h2 className="font-display mt-1.5 text-xl font-semibold text-slate-900 dark:text-white">
                      {ka.title}
                    </h2>
                    <p className="mt-1 text-xs text-slate-500">{ka.introText}</p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() => toggleSolution('ka_main')}
                      className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 px-3.5 py-2 text-xs font-medium text-slate-700 transition-colors hover:border-emerald-500 hover:text-emerald-600 dark:border-slate-700 dark:text-slate-300"
                    >
                      {showSol ? (
                        <EyeOff className="h-3.5 w-3.5" />
                      ) : (
                        <Eye className="h-3.5 w-3.5" />
                      )}
                      {showSol ? 'Lösungen ausblenden' : 'Musterlösungen'}
                    </button>

                    <button
                      type="button"
                      disabled={pdfBusyKey !== null}
                      onClick={() =>
                        runPdfTask('ka', () =>
                          downloadSingleExamPdf(
                            selectedPack,
                            ka,
                            includeSolutions,
                            grayscale,
                            settings.teacherName,
                            settings.schoolName
                          )
                        )
                      }
                      className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 transition-colors hover:border-emerald-600 hover:text-emerald-700 disabled:opacity-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
                    >
                      {pdfBusyKey === 'ka' ? (
                        <Loader2 className="h-3.5 w-3.5 animate-spin" />
                      ) : (
                        <Download className="h-3.5 w-3.5" />
                      )}
                      PDF downloaden
                    </button>

                    <button
                      type="button"
                      onClick={() =>
                        printSingleExamFromPack(
                          selectedPack,
                          ka,
                          includeSolutions,
                          grayscale,
                          settings.teacherName,
                          settings.schoolName
                        )
                      }
                      className="inline-flex items-center gap-1.5 rounded-xl bg-[var(--accent)] px-4 py-2 text-xs font-semibold text-white transition-opacity hover:opacity-90"
                    >
                      <Printer className="h-3.5 w-3.5" />
                      Drucken
                    </button>

                    <button
                      type="button"
                      onClick={() => onInstantiateExam(cloneExamFresh(ka))}
                      className="inline-flex items-center gap-1.5 rounded-xl bg-[var(--accent-soft)] px-3.5 py-2 text-xs font-semibold text-[var(--accent)] transition-colors hover:bg-[var(--accent)] hover:text-white"
                    >
                      Im Editor bearbeiten
                      <ArrowRight className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>

                {/* All Klassenarbeit tasks in full */}
                <div className="mt-5 space-y-3">
                  {ka.tasks.map((task) => (
                    <div
                      key={task.id}
                      className="rounded-xl border border-slate-200 bg-slate-50/70 p-4 dark:border-slate-800 dark:bg-slate-900/50"
                    >
                      <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
                        <div className="flex flex-wrap items-center gap-2">
                          <span
                            className="inline-flex h-5 w-5 items-center justify-center rounded-md text-[11px] font-bold text-white"
                            style={{ backgroundColor: selectedPack.accentHex }}
                          >
                            {task.number}
                          </span>
                          <span className="text-sm font-semibold text-slate-900 dark:text-white">
                            {task.title}
                          </span>
                          {task.afbLevel && (
                            <span className="rounded bg-[var(--accent-soft)] px-1.5 py-0.5 text-[10px] font-semibold text-[var(--accent)]">
                              {task.afbLevel}
                            </span>
                          )}
                          <span className="rounded bg-slate-200/80 px-1.5 py-0.5 text-[10px] font-medium text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                            {task.difficulty}
                          </span>
                        </div>
                        <span className="rounded-md border border-slate-200 bg-white px-2.5 py-0.5 text-[11px] font-semibold text-slate-700 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200">
                          {task.points} {task.points === 1 ? 'Punkt' : 'Punkte'}
                        </span>
                      </div>
                      {renderTaskPreview(task)}
                    </div>
                  ))}
                </div>

                {/* Grading scale */}
                {ka.gradingScale.length > 0 && (
                  <div className="mt-5 rounded-xl border border-slate-200 bg-slate-50 p-4 dark:border-slate-800 dark:bg-slate-900/50">
                    <div className="mb-2 text-xs font-semibold text-slate-700 dark:text-slate-200">
                      Bewertungsschlüssel ({totalPoints} Punkte)
                    </div>
                    <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-6">
                      {ka.gradingScale.map((g) => {
                        const minPts = Math.ceil((g.minPercent / 100) * totalPoints);
                        return (
                          <div
                            key={g.gradeLabel}
                            className="rounded-lg border border-slate-200 bg-white px-2.5 py-2 text-center dark:border-slate-700 dark:bg-slate-900"
                          >
                            <div className="text-xs font-bold text-slate-900 dark:text-white">
                              {g.gradeLabel.replace(/\s*\([^)]*\)/, '')}
                            </div>
                            <div className="text-[11px] text-slate-500">
                              ab {g.minPercent}% ({minPts} P.)
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}

                {showSol && (
                  <div className="mt-5 space-y-2.5 rounded-xl border border-emerald-200 bg-emerald-50/70 p-4 text-xs dark:border-emerald-900/60 dark:bg-emerald-950/30">
                    <div className="flex items-center gap-1.5 font-semibold text-emerald-800 dark:text-emerald-300">
                      <CheckCircle2 className="h-4 w-4" />
                      Musterlösungen &amp; Erwartungshorizont
                    </div>
                    <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
                      {ka.tasks.map((t) => (
                        <div
                          key={t.id}
                          className="rounded-lg border border-emerald-200/70 bg-white/85 p-3 dark:border-emerald-900/40 dark:bg-slate-900/70"
                        >
                          <div className="flex items-center justify-between font-semibold text-emerald-900 dark:text-emerald-200">
                            <span>
                              Aufgabe {t.number}: {t.title}
                            </span>
                            <span>{t.points} P.</span>
                          </div>
                          <div className="mt-1 whitespace-pre-line text-slate-700 dark:text-slate-200">
                            {t.sampleSolution}
                          </div>
                          {t.expectation && (
                            <div className="mt-1.5 text-[11px] text-slate-500 dark:text-slate-400">
                              Erwartung: {t.expectation}
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </section>
            );
          })()}
      </div>
    );
  }

  // ==================== STEP 1: SELECT PACKAGE ====================
  return (
    <div className="mx-auto max-w-7xl space-y-6 p-6 lg:p-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="space-y-1">
          <div className="inline-flex items-center gap-2 text-xs font-semibold text-[var(--accent)]">
            {isKurztest ? (
              <>
                <ClipboardCheck className="h-4 w-4" />
                Schritt 1: Themenpaket wählen
              </>
            ) : (
              <>
                <Award className="h-4 w-4" />
                Schritt 1: Themenpaket wählen
              </>
            )}
          </div>
          <h1 className="font-display text-2xl font-semibold text-slate-900 dark:text-white">
            {isKurztest ? 'Kurztests aus der Vorlagen-Bibliothek' : 'Klassenarbeiten aus der Vorlagen-Bibliothek'}
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-400">
            {isKurztest
              ? 'Wähle zuerst ein Paket aus. Danach siehst du ausschließlich die 3 Kurztests dieses Pakets zum Drucken oder als PDF.'
              : 'Wähle zuerst ein Paket aus. Danach siehst du ausschließlich die Klassenarbeit dieses Pakets zum Drucken oder als PDF.'}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="relative">
            <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Paket suchen (z. B. Brüche, Einmaleins)…"
              className="w-64 rounded-xl border border-slate-200 bg-white py-2 pr-3 pl-9 text-xs text-slate-900 placeholder:text-slate-400 focus:border-[var(--accent)] focus:outline-none dark:border-slate-700 dark:bg-[#141720] dark:text-white"
            />
          </div>

          <button
            type="button"
            onClick={() => setOnlyGrade6((v) => !v)}
            className={`rounded-xl border px-3 py-2 text-xs font-semibold transition-colors ${
              onlyGrade6
                ? 'border-[var(--accent)] bg-[var(--accent)] text-white'
                : 'border-slate-200 bg-white text-slate-700 hover:border-[var(--accent)] hover:text-[var(--accent)] dark:border-slate-700 dark:bg-[#141720] dark:text-slate-200'
            }`}
          >
            Nur Klasse 6
          </button>
        </div>
      </div>

      {/* Subject filter bar */}
      <div className="flex flex-wrap gap-1.5">
        <button
          type="button"
          onClick={() => setSubjectFilter('all')}
          className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-semibold transition-colors ${
            subjectFilter === 'all'
              ? 'border-[var(--accent)] bg-[var(--accent)] text-white'
              : 'border-slate-200 bg-white text-slate-700 hover:border-[var(--accent)] dark:border-slate-700 dark:bg-[#141720] dark:text-slate-300'
          }`}
        >
          <Layers className="h-3.5 w-3.5" />
          Alle Fächer ({SUBJECT_TOPIC_PACKS.length})
        </button>
        {SUBJECT_CATEGORIES.map((cat) => {
          const count = SUBJECT_TOPIC_PACKS.filter((p) => p.subject === cat.id).length;
          if (count === 0) return null;
          const active = subjectFilter === cat.id;
          return (
            <button
              key={cat.id}
              type="button"
              onClick={() => setSubjectFilter(cat.id)}
              className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-medium transition-colors ${
                active
                  ? 'border-transparent text-white'
                  : 'border-slate-200 bg-white text-slate-700 hover:border-slate-300 dark:border-slate-700 dark:bg-[#141720] dark:text-slate-300'
              }`}
              style={active ? { backgroundColor: cat.accentHex } : undefined}
            >
              <span
                className="h-2 w-2 rounded-full"
                style={{ backgroundColor: active ? '#ffffff' : cat.accentHex }}
              />
              {cat.label}
              <span className={`text-[10px] ${active ? 'text-white/80' : 'text-slate-400'}`}>
                {count}
              </span>
            </button>
          );
        })}
      </div>

      {/* Package Grid */}
      {matchingPacks.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-12 text-center dark:border-slate-700 dark:bg-[#141720]">
          <FileText className="mx-auto h-8 w-8 text-slate-400" />
          <p className="mt-2 text-sm font-medium text-slate-700 dark:text-slate-300">
            Kein passendes Paket gefunden.
          </p>
          <p className="mt-1 text-xs text-slate-500">
            Probiere einen anderen Suchbegriff oder wähle „Alle Fächer“.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {matchingPacks.map((pack) => (
            <button
              key={pack.id}
              type="button"
              onClick={() => {
                setSelectedPackId(pack.id);
                setOpenSolutions({});
              }}
              className="group flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 text-left transition-all hover:border-[var(--accent)] hover:shadow-md dark:border-slate-800 dark:bg-[#141720] dark:hover:border-[var(--accent)]"
              style={{ borderTopWidth: 3, borderTopColor: pack.accentHex }}
            >
              <div>
                <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] font-semibold">
                  <span
                    className="rounded-md px-2 py-0.5 text-white"
                    style={{ backgroundColor: pack.accentHex }}
                  >
                    {pack.subject}
                  </span>
                  <span className="rounded-md bg-slate-100 px-2 py-0.5 text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                    {pack.gradeLevel}
                  </span>
                </div>
                <h2 className="font-display mt-3 text-base font-semibold text-slate-900 group-hover:text-[var(--accent)] dark:text-white">
                  {pack.title}
                </h2>
                <p className="mt-1 line-clamp-2 text-xs text-slate-500 dark:text-slate-400">
                  {pack.subtitle}
                </p>
              </div>

              <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3 text-xs font-semibold dark:border-slate-800">
                <span className="inline-flex items-center gap-1.5 text-slate-700 dark:text-slate-200">
                  {isKurztest ? (
                    <>
                      <ClipboardCheck className="h-3.5 w-3.5 text-[var(--accent)]" />
                      3 Kurztests (15–20 Min.)
                    </>
                  ) : (
                    <>
                      <Award className="h-3.5 w-3.5 text-[var(--accent)]" />
                      1 Klassenarbeit (45 Min.)
                    </>
                  )}
                </span>
                <span className="inline-flex items-center gap-1 text-[var(--accent)] transition-transform group-hover:translate-x-0.5">
                  Auswählen
                  <ArrowRight className="h-3.5 w-3.5" />
                </span>
              </div>
            </button>
          ))}
        </div>
      )}
    </div>
  );
};
