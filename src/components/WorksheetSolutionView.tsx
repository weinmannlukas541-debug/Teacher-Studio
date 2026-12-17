import React, { useMemo, useRef, useState } from 'react';
import { CheckCircle2, Download, Sparkles, Wand2, Eye } from 'lucide-react';
import { WorksheetElement, WorksheetProject } from '../types/studio';
import { exportElementsToPdf } from '../services/exportService';
import { getAutoSolutionSummary, WorksheetElementRenderer } from './WorksheetElementRenderer';

interface WorksheetSolutionViewProps {
  worksheet: WorksheetProject;
  totalPoints: number;
  onUpdateWorksheet: (updater: (ws: WorksheetProject) => WorksheetProject) => void;
  onOpenAiSolutions: () => void;
  onOpenPrintPreview: () => void;
}

const SOLVABLE_TYPES = new Set([
  'taskBox',
  'multipleChoice',
  'fillBlank',
  'trueFalse',
  'matching',
  'calcBox',
  'wordProblem',
  'freeAnswer',
  'writingLines',
  'gridBox',
  'drawingArea',
  'formula',
  'table',
  'chart',
  'ordering',
  'sentenceBuilder',
  'labeling',
  'vocabList',
  'clockFace',
  'coordinateSystem',
  'numberLine',
  'fractionBar',
  'wordSearch',
  'anagram',
  'mindmap',
  'vennDiagram',
  'proContra',
  'profileCard',
]);

export const WorksheetSolutionView: React.FC<WorksheetSolutionViewProps> = ({
  worksheet,
  totalPoints,
  onUpdateWorksheet,
  onOpenAiSolutions,
  onOpenPrintPreview,
}) => {
  const [exporting, setExporting] = useState(false);
  const solutionPageRef = useRef<HTMLDivElement | null>(null);

  const solvableElements = useMemo(
    () =>
      worksheet.elements
        .filter((el) => SOLVABLE_TYPES.has(el.type) || Boolean(el.solutionText))
        .slice()
        .sort((a, b) => a.page - b.page || a.y - b.y || a.x - b.x),
    [worksheet.elements]
  );

  const handleAutoFillSolutions = () => {
    onUpdateWorksheet((ws) => ({
      ...ws,
      elements: ws.elements.map((el) => {
        if (el.solutionText && el.solutionText.trim()) return el;
        const derived = getAutoSolutionSummary(el);
        return derived ? { ...el, solutionText: derived } : el;
      }),
    }));
  };

  const handleExportSolutionsPdf = async () => {
    if (!solutionPageRef.current) return;
    setExporting(true);
    try {
      await exportElementsToPdf(
        [solutionPageRef.current],
        `${worksheet.title} - Lösungsblatt`,
        worksheet.orientation || 'portrait',
        'a4',
        { grayscale: Boolean(worksheet.grayscaleMode) }
      );
    } finally {
      setExporting(false);
    }
  };

  const updateElementSolution = (id: string, solutionText: string) => {
    onUpdateWorksheet((ws) => ({
      ...ws,
      elements: ws.elements.map((el) => (el.id === id ? { ...el, solutionText } : el)),
    }));
  };

  const pageWidth = worksheet.orientation === 'landscape' ? 1123 : 794;

  return (
    <div className="print-shell-source flex flex-1 flex-col overflow-hidden bg-[#eef1f6] dark:bg-[#0b0d12]">
      {/* Solution Studio Header */}
      <div className="no-print flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 bg-white px-5 py-3 dark:border-slate-800 dark:bg-[#141720]">
        <div>
          <h2 className="font-display text-sm font-semibold text-slate-900 dark:text-white">
            Lösungsblatt · {worksheet.title}
          </h2>
          <p className="text-xs text-slate-500">
            Getrennt vom Schülerblatt gespeichert · {solvableElements.length} Aufgaben verknüpft · Gesamt {totalPoints} Punkte
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={handleAutoFillSolutions}
            className="flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
          >
            <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" />
            Aus Aufgaben ableiten
          </button>
          <button
            onClick={onOpenAiSolutions}
            className="flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:border-[var(--accent)] hover:text-[var(--accent)] dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
          >
            <Wand2 className="h-3.5 w-3.5" />
            KI-Musterlösungen erstellen
          </button>
          <button
            onClick={onOpenPrintPreview}
            className="flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
          >
            <Eye className="h-3.5 w-3.5" />
            Druckvorschau
          </button>
          <button
            onClick={handleExportSolutionsPdf}
            disabled={exporting}
            className="flex items-center gap-1.5 rounded-xl bg-emerald-600 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-emerald-700 disabled:opacity-50"
          >
            <Download className="h-3.5 w-3.5" />
            {exporting ? 'Exportiere…' : 'Nur Lösungsblatt (PDF)'}
          </button>
        </div>
      </div>

      <div className="grid flex-1 grid-cols-1 overflow-hidden lg:grid-cols-12">
        {/* Left Editor Column */}
        <div className="no-print space-y-4 overflow-y-auto border-r border-slate-200 bg-white p-5 lg:col-span-5 dark:border-slate-800 dark:bg-[#141720]">
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
              Allgemeine Hinweise / Erwartungshorizont für die Lehrkraft
            </label>
            <textarea
              rows={2}
              value={worksheet.solutionHeaderNote || ''}
              onChange={(e) =>
                onUpdateWorksheet((ws) => ({ ...ws, solutionHeaderNote: e.target.value }))
              }
              placeholder="z.B. Folgefehler werden voll gewertet. Antwortsätze erforderlich."
              className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs dark:border-slate-700 dark:bg-slate-900 dark:text-white"
            />
          </div>

          {solvableElements.length === 0 ? (
            <div className="rounded-xl border border-dashed border-slate-300 p-6 text-center text-xs text-slate-500">
              Noch keine Aufgaben auf dem Arbeitsblatt vorhanden. Fügen Sie Aufgaben im Editor oder über den Aufgabengenerator hinzu.
            </div>
          ) : (
            <div className="space-y-3">
              {solvableElements.map((el: WorksheetElement, idx) => {
                const autoHint = getAutoSolutionSummary(el);
                return (
                  <div
                    key={el.id}
                    className="rounded-xl border border-slate-200 bg-slate-50/70 p-3.5 dark:border-slate-800 dark:bg-slate-900/50"
                  >
                    <div className="mb-1.5 flex items-center justify-between gap-2 text-xs font-semibold">
                      <span className="truncate text-slate-900 dark:text-white">
                        {el.taskNumber ? `Aufgabe ${el.taskNumber}` : `Element ${idx + 1}`}
                        {el.title ? ` · ${el.title}` : ''}
                      </span>
                      <span className="font-mono-tabular shrink-0 text-[11px] text-slate-500">
                        Seite {el.page} · {el.points ?? 0} P.
                      </span>
                    </div>
                    {el.content && (
                      <p className="mb-2 line-clamp-2 text-[11px] text-slate-500">
                        {el.content}
                      </p>
                    )}
                    <label className="mb-1 flex items-center justify-between text-[11px] font-medium text-emerald-700 dark:text-emerald-400">
                      <span>Musterlösung</span>
                      {!el.solutionText && autoHint && (
                        <button
                          type="button"
                          onClick={() => updateElementSolution(el.id, autoHint)}
                          className="flex items-center gap-1 text-[11px] underline"
                        >
                          <Sparkles className="h-3 w-3" /> Automatisch übernehmen
                        </button>
                      )}
                    </label>
                    <textarea
                      rows={3}
                      value={el.solutionText ?? autoHint}
                      onChange={(e) => updateElementSolution(el.id, e.target.value)}
                      placeholder="Musterlösung oder Erwartung eingeben…"
                      className="w-full rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs dark:border-slate-700 dark:bg-slate-900 dark:text-white"
                    />
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Right Live Solution Sheet Document Preview */}
        <div className="flex-1 overflow-auto p-6 lg:col-span-7">
          <div
            ref={solutionPageRef}
            style={{ width: `${pageWidth}px`, minHeight: worksheet.orientation === 'landscape' ? '794px' : '1123px' }}
            className={`print-only-page print-clean mx-auto bg-white p-10 text-slate-900 shadow-lg ${
              worksheet.grayscaleMode ? 'ws-grayscale' : ''
            }`}
          >
            <div className="mb-6 flex items-start justify-between border-b-2 border-emerald-700 pb-4">
              <div>
                <div className="text-xs font-semibold uppercase tracking-wide text-emerald-700">
                  Lösungsblatt für Lehrkräfte
                </div>
                <h1 className="font-display mt-0.5 text-2xl font-bold text-slate-900">
                  {worksheet.title}
                </h1>
                <div className="mt-1 text-xs text-slate-500">
                  {worksheet.subject} · {worksheet.gradeLevel} · Gesamtpunktzahl: {totalPoints} Punkte
                </div>
              </div>
              <div className="rounded-lg border border-emerald-300 bg-emerald-50 px-3 py-1.5 text-xs font-semibold text-emerald-900">
                Vertraulich · Nur für Lehrkräfte
              </div>
            </div>

            {worksheet.solutionHeaderNote && (
              <div className="mb-5 rounded-lg border border-slate-200 bg-slate-50 px-4 py-2.5 text-xs text-slate-700">
                <span className="font-semibold">Korrekturhinweis: </span>
                {worksheet.solutionHeaderNote}
              </div>
            )}

            <div className="space-y-4">
              {solvableElements.map((el) => (
                <div
                  key={el.id}
                  className="rounded-xl border border-slate-200 bg-white p-4"
                >
                  <WorksheetElementRenderer
                    el={el}
                    worksheet={worksheet}
                    totalPoints={totalPoints}
                    showSolutions={true}
                  />
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
