import React, { useState } from 'react';
import { Download, Eye, EyeOff, Image as ImageIcon, Loader2, Printer } from 'lucide-react';
import { TopicDiagramSpec, TopicPackSpec } from '../data/subjectTopicPacks';
import {
  downloadSingleDiagramPdf,
  downloadTopicPackPdf,
  printSingleDiagramFromPack,
  printTopicPack,
  TopicPackContent,
} from '../services/topicPackPrint';

interface TopicDiagramsSectionProps {
  pack: TopicPackSpec;
  content: TopicPackContent;
  teacherName: string;
  schoolName: string;
}

function svgToDataUrl(svg: string): string {
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
}

export const TopicDiagramsSection: React.FC<TopicDiagramsSectionProps> = ({
  pack,
  content,
  teacherName,
  schoolName,
}) => {
  const diagrams: TopicDiagramSpec[] = pack.diagrams || [];
  const [showSolution, setShowSolution] = useState(false);
  const [showWordBank, setShowWordBank] = useState(true);
  const [grayscale, setGrayscale] = useState(false);
  const [includeSolPrint, setIncludeSolPrint] = useState(true);
  const [pdfBusyKey, setPdfBusyKey] = useState<string | null>(null);

  if (diagrams.length === 0) return null;

  const runPdfTask = async (key: string, fn: () => Promise<void>) => {
    if (pdfBusyKey) return;
    setPdfBusyKey(key);
    try {
      await fn();
    } finally {
      setPdfBusyKey(null);
    }
  };

  const handlePrintAll = () => {
    printTopicPack(
      pack,
      content,
      {
        diagramIndices: diagrams.map((_, idx) => idx),
        includeDiagramWordBank: showWordBank,
        includeSolutions: includeSolPrint,
        grayscale,
      },
      teacherName,
      schoolName
    );
  };

  const handleDownloadAllPdf = () =>
    runPdfTask('all', () =>
      downloadTopicPackPdf(
        pack,
        content,
        {
          diagramIndices: diagrams.map((_, idx) => idx),
          includeDiagramWordBank: showWordBank,
          includeSolutions: includeSolPrint,
          grayscale,
        },
        teacherName,
        schoolName
      )
    );

  return (
    <section className="space-y-4">
      {/* Header & Controls */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <ImageIcon className="h-5 w-5 text-emerald-600 dark:text-emerald-400" />
          <div>
            <h2 className="font-display text-lg font-semibold leading-tight text-slate-900 dark:text-white">
              Schaubilder zum Beschriften ({diagrams.length})
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Schematische Schulbuch-Darstellungen mit Nummerierung, Blanko-Schülerblatt &amp; Lösungsblatt
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {/* Student / Solution Toggle */}
          <div className="inline-flex rounded-xl border border-slate-200 bg-white p-0.5 text-xs dark:border-slate-700 dark:bg-slate-900">
            <button
              type="button"
              onClick={() => setShowSolution(false)}
              className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1 font-medium transition-colors ${
                !showSolution
                  ? 'bg-[var(--accent)] text-white'
                  : 'text-slate-600 hover:text-slate-900 dark:text-slate-400'
              }`}
            >
              <EyeOff className="h-3.5 w-3.5" />
              Schülerblatt (leer)
            </button>
            <button
              type="button"
              onClick={() => setShowSolution(true)}
              className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1 font-medium transition-colors ${
                showSolution
                  ? 'bg-emerald-600 text-white'
                  : 'text-slate-600 hover:text-slate-900 dark:text-slate-400'
              }`}
            >
              <Eye className="h-3.5 w-3.5" />
              Lösung (beschriftet)
            </button>
          </div>

          <button
            type="button"
            onClick={() => setGrayscale((v) => !v)}
            className={`rounded-xl border px-3 py-1.5 text-xs font-medium transition-colors ${
              grayscale
                ? 'border-slate-900 bg-slate-900 text-white dark:border-white dark:bg-white dark:text-slate-900'
                : 'border-slate-200 bg-white text-slate-700 hover:border-[var(--accent)] dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200'
            }`}
          >
            {grayscale ? 'S/W aktiv' : 'Farbe'}
          </button>

          <button
            type="button"
            disabled={pdfBusyKey !== null}
            onClick={handleDownloadAllPdf}
            className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-3.5 py-1.5 text-xs font-semibold text-white transition-opacity hover:opacity-90 disabled:opacity-50"
          >
            {pdfBusyKey === 'all' ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
            ) : (
              <Download className="h-3.5 w-3.5" />
            )}
            Alle als PDF
          </button>

          <button
            type="button"
            onClick={handlePrintAll}
            className="inline-flex items-center gap-1.5 rounded-xl bg-[var(--accent)] px-3.5 py-1.5 text-xs font-semibold text-white transition-opacity hover:opacity-90"
          >
            <Printer className="h-3.5 w-3.5" />
            Alle {diagrams.length} drucken
          </button>
        </div>
      </div>

      {/* Sub-options row */}
      <div className="flex flex-wrap items-center gap-4 text-xs text-slate-600 dark:text-slate-300">
        <label className="flex cursor-pointer items-center gap-1.5">
          <input
            type="checkbox"
            checked={showWordBank}
            onChange={(e) => setShowWordBank(e.target.checked)}
            className="h-3.5 w-3.5 rounded accent-[var(--accent)]"
          />
          Wortspeicher auf Schülerblatt anzeigen
        </label>
        <label className="flex cursor-pointer items-center gap-1.5">
          <input
            type="checkbox"
            checked={includeSolPrint}
            onChange={(e) => setIncludeSolPrint(e.target.checked)}
            className="h-3.5 w-3.5 rounded accent-[var(--accent)]"
          />
          Lösungsblatt beim Drucken anhängen
        </label>
      </div>

      {/* Diagram Cards */}
      <div className="grid grid-cols-1 gap-5">
        {diagrams.map((diag) => {
          const imgSrc = svgToDataUrl(diag.renderSvg(showSolution, grayscale));
          return (
            <div
              key={diag.id}
              className="overflow-hidden rounded-2xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-[#141720]"
            >
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 bg-slate-50/70 px-5 py-3.5 dark:border-slate-800 dark:bg-slate-900/50">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span
                      className="rounded px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-white"
                      style={{ backgroundColor: grayscale ? '#0f172a' : pack.accentHex }}
                    >
                      {showSolution ? 'Lösung' : 'Zum Beschriften'}
                    </span>
                    <span className="text-[11px] font-medium text-slate-500">
                      {diag.labels.length} Begriffe · DIN A4
                    </span>
                  </div>
                  <h3 className="mt-1 text-sm font-semibold text-slate-900 dark:text-white">
                    {diag.title}
                  </h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    {showSolution
                      ? 'Alle Fachbegriffe sind direkt im Schaubild und in der Übersicht darunter eingetragen.'
                      : diag.taskPrompt}
                  </p>
                </div>

                <div className="flex shrink-0 items-center gap-2">
                  <button
                    type="button"
                    disabled={pdfBusyKey !== null}
                    onClick={() =>
                      runPdfTask(diag.id, () =>
                        downloadSingleDiagramPdf(
                          pack,
                          diag,
                          showWordBank,
                          includeSolPrint,
                          grayscale,
                          teacherName,
                          schoolName
                        )
                      )
                    }
                    className="inline-flex shrink-0 items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 transition-colors hover:border-emerald-600 hover:text-emerald-700 disabled:opacity-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
                  >
                    {pdfBusyKey === diag.id ? (
                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    ) : (
                      <Download className="h-3.5 w-3.5" />
                    )}
                    PDF
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      printSingleDiagramFromPack(
                        pack,
                        diag,
                        showWordBank,
                        includeSolPrint,
                        grayscale,
                        teacherName,
                        schoolName
                      )
                    }
                    className="inline-flex shrink-0 items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 transition-colors hover:border-[var(--accent)] hover:text-[var(--accent)] dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
                  >
                    <Printer className="h-3.5 w-3.5" />
                    Einzeln drucken
                  </button>
                </div>
              </div>

              <div className="space-y-4 p-5">
                {/* Schematic SVG Preview */}
                <div className="overflow-hidden rounded-xl border border-slate-200 bg-white p-2 dark:border-slate-700">
                  <img
                    src={imgSrc}
                    alt={diag.title}
                    className="mx-auto block h-auto w-full max-w-3xl select-none"
                    draggable={false}
                  />
                  <div className="mt-1 text-center text-[11px] text-slate-500">
                    {diag.caption}
                  </div>
                </div>

                {/* Word Bank (Student mode only) */}
                {!showSolution && showWordBank && (
                  <div className="flex flex-wrap items-center gap-2 rounded-xl border border-dashed border-slate-300 bg-slate-50 px-3.5 py-2.5 text-xs dark:border-slate-700 dark:bg-slate-900/50">
                    <span className="font-semibold text-slate-700 dark:text-slate-200">
                      Wortspeicher:
                    </span>
                    {diag.wordBank.map((word) => (
                      <span
                        key={word}
                        className="rounded-md border border-slate-200 bg-white px-2 py-0.5 font-medium text-slate-800 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
                      >
                        {word}
                      </span>
                    ))}
                  </div>
                )}

                {/* Label grid below diagram */}
                <div className="grid grid-cols-1 gap-x-6 gap-y-2.5 sm:grid-cols-2">
                  {diag.labels.map((lbl) => (
                    <div key={lbl.num} className="flex items-start gap-2.5 text-xs">
                      <span
                        className="mt-0.5 inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-[11px] font-bold text-white"
                        style={{ backgroundColor: grayscale ? '#0f172a' : pack.accentHex }}
                      >
                        {lbl.num}
                      </span>
                      {showSolution ? (
                        <div>
                          <div className="font-semibold text-slate-900 dark:text-white">
                            {lbl.term}
                          </div>
                          {lbl.hint && (
                            <div className="text-[11px] text-slate-500 dark:text-slate-400">
                              {lbl.hint}
                            </div>
                          )}
                        </div>
                      ) : (
                        <div className="flex-1 pt-0.5">
                          <div className="h-5 border-b border-slate-400 dark:border-slate-600" />
                          {lbl.hint && (
                            <div className="mt-0.5 text-[11px] text-slate-500 dark:text-slate-400">
                              Hinweis: {lbl.hint}
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
};
