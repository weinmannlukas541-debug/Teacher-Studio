import React, { useMemo, useState } from 'react';
import {
  Award,
  CheckSquare,
  ClipboardCheck,
  ClipboardList,
  Download,
  FileText,
  Image as ImageIcon,
  Layers,
  Loader2,
  Presentation,
  Printer,
  Square,
  X,
} from 'lucide-react';
import { TopicPackSpec } from '../data/subjectTopicPacks';
import {
  downloadSingleDiagramPdf,
  downloadSingleExamPdf,
  downloadSingleWorksheetPdf,
  downloadTopicPackPdf,
  estimateTopicPackPages,
  printSingleDiagramFromPack,
  printSingleExamFromPack,
  printSingleWorksheetFromPack,
  printTopicPack,
  TopicPackContent,
  TopicPackPrintOptions,
} from '../services/topicPackPrint';

interface TopicPackPrintModalProps {
  open: boolean;
  onClose: () => void;
  pack: TopicPackSpec;
  content: TopicPackContent;
  teacherName: string;
  schoolName: string;
  initialPreset?: 'worksheets' | 'full' | 'exams';
}

export const TopicPackPrintModal: React.FC<TopicPackPrintModalProps> = ({
  open,
  onClose,
  pack,
  content,
  teacherName,
  schoolName,
  initialPreset = 'full',
}) => {
  const allWsIndices = useMemo(
    () => content.worksheets.map((_, idx) => idx),
    [content.worksheets]
  );
  const allKtIndices = useMemo(
    () => content.kurztests.map((_, idx) => idx),
    [content.kurztests]
  );
  const packDiagrams = useMemo(() => pack.diagrams || [], [pack.diagrams]);
  const allDiagIndices = useMemo(
    () => packDiagrams.map((_, idx) => idx),
    [packDiagrams]
  );

  const [wsSelected, setWsSelected] = useState<number[]>(() =>
    initialPreset === 'exams' ? [] : allWsIndices
  );
  const [diagSelected, setDiagSelected] = useState<number[]>(() =>
    initialPreset === 'exams' ? [] : allDiagIndices
  );
  const [includeDiagramWordBank, setIncludeDiagramWordBank] = useState<boolean>(true);
  const [ktSelected, setKtSelected] = useState<number[]>(() =>
    initialPreset === 'worksheets' ? [] : allKtIndices
  );
  const [includeKlassenarbeit, setIncludeKlassenarbeit] = useState<boolean>(
    () => initialPreset !== 'worksheets'
  );
  const [includeBoardNote, setIncludeBoardNote] = useState<boolean>(
    () => initialPreset === 'full'
  );
  const [includeExamTopics, setIncludeExamTopics] = useState<boolean>(
    () => initialPreset !== 'worksheets'
  );
  const [includeCoverSheet, setIncludeCoverSheet] = useState<boolean>(
    () => initialPreset === 'full'
  );
  const [includeSolutions, setIncludeSolutions] = useState<boolean>(true);
  const [grayscale, setGrayscale] = useState<boolean>(false);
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

  const options: TopicPackPrintOptions = {
    includeCoverSheet,
    includeBoardNote,
    includeExamTopics,
    worksheetIndices: wsSelected,
    diagramIndices: diagSelected,
    includeDiagramWordBank,
    kurztestIndices: ktSelected,
    includeKlassenarbeit,
    includeSolutions,
    grayscale,
  };

  const pageCount = estimateTopicPackPages(content, options);
  const itemCount =
    wsSelected.length +
    diagSelected.length +
    ktSelected.length +
    (includeKlassenarbeit ? 1 : 0) +
    (includeBoardNote ? 1 : 0) +
    (includeExamTopics ? 1 : 0);

  if (!open) return null;

  const toggleIndex = (list: number[], idx: number, setter: (next: number[]) => void) => {
    if (list.includes(idx)) {
      setter(list.filter((i) => i !== idx));
    } else {
      setter([...list, idx].sort((a, b) => a - b));
    }
  };

  const applyPreset = (preset: 'worksheets' | 'bundle' | 'full' | 'none') => {
    if (preset === 'worksheets') {
      setWsSelected(allWsIndices);
      setDiagSelected(allDiagIndices);
      setKtSelected([]);
      setIncludeKlassenarbeit(false);
      setIncludeBoardNote(false);
      setIncludeExamTopics(false);
      setIncludeCoverSheet(false);
    } else if (preset === 'bundle') {
      setWsSelected(allWsIndices);
      setDiagSelected(allDiagIndices);
      setKtSelected(allKtIndices);
      setIncludeKlassenarbeit(true);
      setIncludeBoardNote(false);
      setIncludeExamTopics(false);
      setIncludeCoverSheet(false);
    } else if (preset === 'full') {
      setWsSelected(allWsIndices);
      setDiagSelected(allDiagIndices);
      setKtSelected(allKtIndices);
      setIncludeKlassenarbeit(true);
      setIncludeBoardNote(true);
      setIncludeExamTopics(true);
      setIncludeCoverSheet(true);
    } else {
      setWsSelected([]);
      setDiagSelected([]);
      setKtSelected([]);
      setIncludeKlassenarbeit(false);
      setIncludeBoardNote(false);
      setIncludeExamTopics(false);
      setIncludeCoverSheet(false);
    }
  };

  const handlePrintSelection = () => {
    if (pageCount === 0) return;
    printTopicPack(pack, content, options, teacherName, schoolName);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-xs"
      onClick={onClose}
    >
      <div
        className="flex max-h-[90vh] w-full max-w-3xl flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl dark:border-slate-800 dark:bg-[#141720]"
        style={{ borderTopWidth: 4, borderTopColor: pack.accentHex }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-start justify-between gap-4 border-b border-slate-200 px-6 py-4 dark:border-slate-800">
          <div>
            <div className="flex flex-wrap items-center gap-2 text-[11px] font-semibold">
              <span
                className="rounded px-2 py-0.5 text-white"
                style={{ backgroundColor: pack.accentHex }}
              >
                {pack.subject}
              </span>
              <span className="rounded bg-slate-100 px-2 py-0.5 text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                {pack.gradeLevel}
              </span>
              <span className="text-slate-400">· DIN A4 Druckcenter</span>
            </div>
            <h2 className="font-display mt-1.5 text-lg font-semibold text-slate-900 dark:text-white">
              {pack.title} — Einzeln oder Komplettpaket drucken
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-800 dark:hover:text-slate-200"
            aria-label="Schließen"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 space-y-5 overflow-y-auto px-6 py-5">
          {/* Quick Presets */}
          <div className="space-y-2">
            <div className="text-[11px] font-semibold uppercase tracking-wide text-slate-400">
              Schnellauswahl
            </div>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => applyPreset('worksheets')}
                className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-700 transition-colors hover:border-[var(--accent)] hover:text-[var(--accent)] dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
              >
                <FileText className="h-3.5 w-3.5" />
                Nur Arbeitsblätter ({content.worksheets.length})
              </button>
              <button
                type="button"
                onClick={() => applyPreset('bundle')}
                className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-700 transition-colors hover:border-[var(--accent)] hover:text-[var(--accent)] dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
              >
                <ClipboardCheck className="h-3.5 w-3.5" />
                AB + Kurztests + KA
              </button>
              <button
                type="button"
                onClick={() => applyPreset('full')}
                className="inline-flex items-center gap-1.5 rounded-xl bg-[var(--accent-soft)] px-3 py-1.5 text-xs font-semibold text-[var(--accent)] transition-colors hover:bg-[var(--accent)] hover:text-white"
              >
                <Layers className="h-3.5 w-3.5" />
                Komplettpaket (Alles inkl. Deckblatt)
              </button>
              <button
                type="button"
                onClick={() => applyPreset('none')}
                className="rounded-xl border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-500 transition-colors hover:text-slate-800 dark:border-slate-700 dark:text-slate-400"
              >
                Auswahl leeren
              </button>
            </div>
          </div>

          {/* Section 1: Arbeitsblätter */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-800 dark:text-slate-100">
                <FileText className="h-4 w-4 text-[var(--accent)]" />
                Arbeitsblätter ({wsSelected.length} / {content.worksheets.length})
              </div>
              <button
                type="button"
                onClick={() =>
                  setWsSelected(wsSelected.length === allWsIndices.length ? [] : allWsIndices)
                }
                className="text-[11px] font-semibold text-[var(--accent)] hover:underline"
              >
                {wsSelected.length === allWsIndices.length ? 'Keine' : 'Alle auswählen'}
              </button>
            </div>
            <div className="divide-y divide-slate-100 overflow-hidden rounded-xl border border-slate-200 dark:divide-slate-800 dark:border-slate-800">
              {content.worksheets.map((ws, idx) => {
                const checked = wsSelected.includes(idx);
                const pts = ws.elements.reduce(
                  (sum, e) => sum + (typeof e.points === 'number' ? e.points : 0),
                  0
                );
                return (
                  <div
                    key={ws.id}
                    className={`flex items-center justify-between gap-3 px-3.5 py-2.5 text-xs transition-colors ${
                      checked
                        ? 'bg-slate-50/90 dark:bg-slate-900/60'
                        : 'bg-white dark:bg-[#141720]'
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => toggleIndex(wsSelected, idx, setWsSelected)}
                      className="flex min-w-0 flex-1 items-center gap-2.5 text-left"
                    >
                      {checked ? (
                        <CheckSquare className="h-4 w-4 shrink-0 text-[var(--accent)]" />
                      ) : (
                        <Square className="h-4 w-4 shrink-0 text-slate-400" />
                      )}
                      <span className="truncate font-medium text-slate-800 dark:text-slate-100">
                        {ws.title}
                      </span>
                      {pts > 0 && (
                        <span className="shrink-0 text-[11px] text-slate-400">{pts} P.</span>
                      )}
                    </button>
                    <div className="flex shrink-0 items-center gap-1.5">
                      <button
                        type="button"
                        disabled={pdfBusyKey !== null}
                        onClick={() =>
                          runPdfTask(`ws-${idx}`, () =>
                            downloadSingleWorksheetPdf(
                              pack,
                              ws,
                              includeSolutions,
                              grayscale,
                              teacherName,
                              schoolName
                            )
                          )
                        }
                        className="inline-flex shrink-0 items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-[11px] font-semibold text-slate-700 transition-colors hover:border-emerald-600 hover:text-emerald-700 disabled:opacity-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
                      >
                        {pdfBusyKey === `ws-${idx}` ? (
                          <Loader2 className="h-3 w-3 animate-spin" />
                        ) : (
                          <Download className="h-3 w-3" />
                        )}
                        PDF
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          printSingleWorksheetFromPack(
                            pack,
                            ws,
                            includeSolutions,
                            grayscale,
                            teacherName,
                            schoolName
                          )
                        }
                        className="inline-flex shrink-0 items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-[11px] font-semibold text-slate-700 transition-colors hover:border-[var(--accent)] hover:text-[var(--accent)] dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
                      >
                        <Printer className="h-3 w-3" />
                        Einzeln
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Section 1b: Schaubilder zum Beschriften */}
          {packDiagrams.length > 0 && (
            <div className="space-y-2">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-800 dark:text-slate-100">
                  <ImageIcon className="h-4 w-4 text-[var(--accent)]" />
                  Schaubilder zum Beschriften ({diagSelected.length} / {packDiagrams.length})
                </div>
                <div className="flex items-center gap-3">
                  <label className="flex cursor-pointer items-center gap-1.5 text-[11px] text-slate-600 dark:text-slate-300">
                    <input
                      type="checkbox"
                      checked={includeDiagramWordBank}
                      onChange={(e) => setIncludeDiagramWordBank(e.target.checked)}
                      className="h-3.5 w-3.5 rounded accent-[var(--accent)]"
                    />
                    mit Wortspeicher
                  </label>
                  <button
                    type="button"
                    onClick={() =>
                      setDiagSelected(
                        diagSelected.length === allDiagIndices.length ? [] : allDiagIndices
                      )
                    }
                    className="text-[11px] font-semibold text-[var(--accent)] hover:underline"
                  >
                    {diagSelected.length === allDiagIndices.length ? 'Keine' : 'Alle auswählen'}
                  </button>
                </div>
              </div>
              <div className="divide-y divide-slate-100 overflow-hidden rounded-xl border border-slate-200 dark:divide-slate-800 dark:border-slate-800">
                {packDiagrams.map((diag, idx) => {
                  const checked = diagSelected.includes(idx);
                  return (
                    <div
                      key={diag.id}
                      className={`flex items-center justify-between gap-3 px-3.5 py-2.5 text-xs transition-colors ${
                        checked
                          ? 'bg-slate-50/90 dark:bg-slate-900/60'
                          : 'bg-white dark:bg-[#141720]'
                      }`}
                    >
                      <button
                        type="button"
                        onClick={() => toggleIndex(diagSelected, idx, setDiagSelected)}
                        className="flex min-w-0 flex-1 items-center gap-2.5 text-left"
                      >
                        {checked ? (
                          <CheckSquare className="h-4 w-4 shrink-0 text-[var(--accent)]" />
                        ) : (
                          <Square className="h-4 w-4 shrink-0 text-slate-400" />
                        )}
                        <span className="truncate font-medium text-slate-800 dark:text-slate-100">
                          {diag.title}
                        </span>
                        <span className="shrink-0 text-[11px] text-slate-400">
                          {diag.labels.length} Begriffe
                        </span>
                      </button>
                      <div className="flex shrink-0 items-center gap-1.5">
                        <button
                          type="button"
                          disabled={pdfBusyKey !== null}
                          onClick={() =>
                            runPdfTask(`diag-${idx}`, () =>
                              downloadSingleDiagramPdf(
                                pack,
                                diag,
                                includeDiagramWordBank,
                                includeSolutions,
                                grayscale,
                                teacherName,
                                schoolName
                              )
                            )
                          }
                          className="inline-flex shrink-0 items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-[11px] font-semibold text-slate-700 transition-colors hover:border-emerald-600 hover:text-emerald-700 disabled:opacity-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
                        >
                          {pdfBusyKey === `diag-${idx}` ? (
                            <Loader2 className="h-3 w-3 animate-spin" />
                          ) : (
                            <Download className="h-3 w-3" />
                          )}
                          PDF
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            printSingleDiagramFromPack(
                              pack,
                              diag,
                              includeDiagramWordBank,
                              includeSolutions,
                              grayscale,
                              teacherName,
                              schoolName
                            )
                          }
                          className="inline-flex shrink-0 items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-[11px] font-semibold text-slate-700 transition-colors hover:border-[var(--accent)] hover:text-[var(--accent)] dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
                        >
                          <Printer className="h-3 w-3" />
                          Einzeln
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* Section 2: Prüfungen */}
          <div className="space-y-2">
            <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-800 dark:text-slate-100">
              <Award className="h-4 w-4 text-[var(--accent)]" />
              Kurztests &amp; Klassenarbeit
            </div>
            <div className="divide-y divide-slate-100 overflow-hidden rounded-xl border border-slate-200 dark:divide-slate-800 dark:border-slate-800">
              {content.kurztests.map((kt, idx) => {
                const checked = ktSelected.includes(idx);
                return (
                  <div
                    key={kt.id}
                    className={`flex items-center justify-between gap-3 px-3.5 py-2.5 text-xs ${
                      checked
                        ? 'bg-slate-50/90 dark:bg-slate-900/60'
                        : 'bg-white dark:bg-[#141720]'
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => toggleIndex(ktSelected, idx, setKtSelected)}
                      className="flex min-w-0 flex-1 items-center gap-2.5 text-left"
                    >
                      {checked ? (
                        <CheckSquare className="h-4 w-4 shrink-0 text-[var(--accent)]" />
                      ) : (
                        <Square className="h-4 w-4 shrink-0 text-slate-400" />
                      )}
                      <span className="truncate font-medium text-slate-800 dark:text-slate-100">
                        {kt.title}
                      </span>
                      <span className="shrink-0 text-[11px] text-slate-400">
                        {kt.durationMinutes} Min.
                      </span>
                    </button>
                    <div className="flex shrink-0 items-center gap-1.5">
                      <button
                        type="button"
                        disabled={pdfBusyKey !== null}
                        onClick={() =>
                          runPdfTask(`kt-${idx}`, () =>
                            downloadSingleExamPdf(
                              pack,
                              kt,
                              includeSolutions,
                              grayscale,
                              teacherName,
                              schoolName
                            )
                          )
                        }
                        className="inline-flex shrink-0 items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-[11px] font-semibold text-slate-700 transition-colors hover:border-emerald-600 hover:text-emerald-700 disabled:opacity-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
                      >
                        {pdfBusyKey === `kt-${idx}` ? (
                          <Loader2 className="h-3 w-3 animate-spin" />
                        ) : (
                          <Download className="h-3 w-3" />
                        )}
                        PDF
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          printSingleExamFromPack(
                            pack,
                            kt,
                            includeSolutions,
                            grayscale,
                            teacherName,
                            schoolName
                          )
                        }
                        className="inline-flex shrink-0 items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-[11px] font-semibold text-slate-700 transition-colors hover:border-[var(--accent)] hover:text-[var(--accent)] dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
                      >
                        <Printer className="h-3 w-3" />
                        Einzeln
                      </button>
                    </div>
                  </div>
                );
              })}

              <div
                className={`flex items-center justify-between gap-3 px-3.5 py-2.5 text-xs ${
                  includeKlassenarbeit
                    ? 'bg-slate-50/90 dark:bg-slate-900/60'
                    : 'bg-white dark:bg-[#141720]'
                }`}
              >
                <button
                  type="button"
                  onClick={() => setIncludeKlassenarbeit((v) => !v)}
                  className="flex min-w-0 flex-1 items-center gap-2.5 text-left"
                >
                  {includeKlassenarbeit ? (
                    <CheckSquare className="h-4 w-4 shrink-0 text-[var(--accent)]" />
                  ) : (
                    <Square className="h-4 w-4 shrink-0 text-slate-400" />
                  )}
                  <span className="truncate font-semibold text-slate-900 dark:text-white">
                    {content.klassenarbeit.title}
                  </span>
                  <span className="shrink-0 text-[11px] text-slate-400">
                    {content.klassenarbeit.durationMinutes} Min.
                  </span>
                </button>
                <div className="flex shrink-0 items-center gap-1.5">
                  <button
                    type="button"
                    disabled={pdfBusyKey !== null}
                    onClick={() =>
                      runPdfTask('ka', () =>
                        downloadSingleExamPdf(
                          pack,
                          content.klassenarbeit,
                          includeSolutions,
                          grayscale,
                          teacherName,
                          schoolName
                        )
                      )
                    }
                    className="inline-flex shrink-0 items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-[11px] font-semibold text-slate-700 transition-colors hover:border-emerald-600 hover:text-emerald-700 disabled:opacity-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
                  >
                    {pdfBusyKey === 'ka' ? (
                      <Loader2 className="h-3 w-3 animate-spin" />
                    ) : (
                      <Download className="h-3 w-3" />
                    )}
                    PDF
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      printSingleExamFromPack(
                        pack,
                        content.klassenarbeit,
                        includeSolutions,
                        grayscale,
                        teacherName,
                        schoolName
                      )
                    }
                    className="inline-flex shrink-0 items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-[11px] font-semibold text-slate-700 transition-colors hover:border-[var(--accent)] hover:text-[var(--accent)] dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
                  >
                    <Printer className="h-3 w-3" />
                    Einzeln
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* Section 3: Begleitmaterial */}
          <div className="space-y-2">
            <div className="text-xs font-semibold text-slate-800 dark:text-slate-100">
              Begleitmaterial &amp; Deckblatt
            </div>
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
              <button
                type="button"
                onClick={() => setIncludeCoverSheet((v) => !v)}
                className={`flex items-center gap-2 rounded-xl border px-3 py-2.5 text-left text-xs font-medium transition-colors ${
                  includeCoverSheet
                    ? 'border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent)]'
                    : 'border-slate-200 text-slate-700 dark:border-slate-700 dark:text-slate-300'
                }`}
              >
                {includeCoverSheet ? (
                  <CheckSquare className="h-4 w-4 shrink-0" />
                ) : (
                  <Square className="h-4 w-4 shrink-0 text-slate-400" />
                )}
                <span>Deckblatt (Inhalt)</span>
              </button>

              <button
                type="button"
                onClick={() => setIncludeBoardNote((v) => !v)}
                className={`flex items-center gap-2 rounded-xl border px-3 py-2.5 text-left text-xs font-medium transition-colors ${
                  includeBoardNote
                    ? 'border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent)]'
                    : 'border-slate-200 text-slate-700 dark:border-slate-700 dark:text-slate-300'
                }`}
              >
                <Presentation className="h-4 w-4 shrink-0" />
                <span>Tafelaufschrieb</span>
              </button>

              <button
                type="button"
                onClick={() => setIncludeExamTopics((v) => !v)}
                className={`flex items-center gap-2 rounded-xl border px-3 py-2.5 text-left text-xs font-medium transition-colors ${
                  includeExamTopics
                    ? 'border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent)]'
                    : 'border-slate-200 text-slate-700 dark:border-slate-700 dark:text-slate-300'
                }`}
              >
                <ClipboardList className="h-4 w-4 shrink-0" />
                <span>Themenliste (KA)</span>
              </button>
            </div>
          </div>

          {/* Options */}
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-xs dark:border-slate-800 dark:bg-slate-900/60">
            <label className="flex cursor-pointer items-center gap-2 font-medium text-slate-700 dark:text-slate-200">
              <input
                type="checkbox"
                checked={includeSolutions}
                onChange={(e) => setIncludeSolutions(e.target.checked)}
                className="h-4 w-4 rounded accent-[var(--accent)]"
              />
              Lösungsblätter hinten mitdrucken
            </label>

            <div className="inline-flex rounded-lg border border-slate-200 bg-white p-0.5 dark:border-slate-700 dark:bg-slate-800">
              <button
                type="button"
                onClick={() => setGrayscale(false)}
                className={`rounded-md px-2.5 py-1 text-[11px] font-semibold transition-colors ${
                  !grayscale
                    ? 'bg-[var(--accent)] text-white'
                    : 'text-slate-600 dark:text-slate-300'
                }`}
              >
                Farbe
              </button>
              <button
                type="button"
                onClick={() => setGrayscale(true)}
                className={`rounded-md px-2.5 py-1 text-[11px] font-semibold transition-colors ${
                  grayscale
                    ? 'bg-slate-900 text-white dark:bg-white dark:text-slate-900'
                    : 'text-slate-600 dark:text-slate-300'
                }`}
              >
                Tinte sparen (S/W)
              </button>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-200 bg-slate-50/70 px-6 py-3.5 dark:border-slate-800 dark:bg-slate-900/40">
          <div className="text-xs text-slate-600 dark:text-slate-300">
            {pageCount > 0 ? (
              <>
                <strong className="text-slate-900 dark:text-white">{itemCount} Materialien</strong>
                {' · '}
                ca. <strong className="text-slate-900 dark:text-white">{pageCount} DIN-A4-Seiten</strong>
                {includeSolutions ? ' (inkl. Lösungen)' : ''}
              </>
            ) : (
              <span className="text-amber-600 dark:text-amber-400">
                Bitte mindestens ein Blatt auswählen.
              </span>
            )}
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
            >
              Abbrechen
            </button>
            <button
              type="button"
              disabled={pageCount === 0 || pdfBusyKey !== null}
              onClick={() =>
                runPdfTask('bundle', () =>
                  downloadTopicPackPdf(pack, content, options, teacherName, schoolName)
                )
              }
              className="inline-flex items-center gap-2 rounded-xl border border-emerald-600 bg-emerald-600 px-4 py-2 text-xs font-semibold text-white transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-40"
            >
              {pdfBusyKey === 'bundle' ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Download className="h-4 w-4" />
              )}
              {pdfBusyKey === 'bundle' ? 'PDF wird erstellt…' : `Als PDF (${pageCount} S.)`}
            </button>
            <button
              type="button"
              disabled={pageCount === 0}
              onClick={handlePrintSelection}
              className="inline-flex items-center gap-2 rounded-xl bg-[var(--accent)] px-4 py-2 text-xs font-semibold text-white transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-40"
            >
              <Printer className="h-4 w-4" />
              Auswahl drucken ({pageCount} S.)
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
