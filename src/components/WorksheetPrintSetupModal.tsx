import React, { useEffect, useMemo, useRef, useState } from 'react';
import { X, Printer, Download, Eye, Layers, CopyCheck, Sparkles, Grid2x2 } from 'lucide-react';
import { WorksheetProject } from '../types/studio';
import { exportElementsToPdf } from '../services/exportService';
import { WorksheetElementRenderer } from './WorksheetElementRenderer';
import { MultiUpPrintModal } from './MultiUpPrintModal';
import {
  formatSheetVariables,
  getPagePatternStyle,
  WorksheetSheetDecorations,
} from './WorksheetSheetDecorations';

interface WorksheetPrintSetupModalProps {
  open: boolean;
  onClose: () => void;
  worksheet: WorksheetProject;
  activePage: number;
  totalPoints: number;
  onUpdateWorksheet: (updater: (ws: WorksheetProject) => WorksheetProject) => void;
  onOpenFullPreview?: () => void;
}

export const WorksheetPrintSetupModal: React.FC<WorksheetPrintSetupModalProps> = ({
  open,
  onClose,
  worksheet,
  activePage,
  totalPoints,
  onUpdateWorksheet,
  onOpenFullPreview,
}) => {
  const [scope, setScope] = useState<'student' | 'currentPage' | 'solutions' | 'both'>('student');
  const [duplexMode, setDuplexMode] = useState<'simplex' | 'duplex-long' | 'duplex-short'>(
    worksheet.duplexMode || 'duplex-long'
  );
  const [duplexSeparateSheet, setDuplexSeparateSheet] = useState(true);
  const [colorMode, setColorMode] = useState<'color' | 'grayscale' | 'inkSaver'>(
    worksheet.grayscaleMode ? 'grayscale' : 'color'
  );
  const [pagesPerSheet, setPagesPerSheet] = useState<1 | 2>(1);
  const [includeWatermark, setIncludeWatermark] = useState(true);
  const [printingNow, setPrintingNow] = useState(false);
  const [exportingPdf, setExportingPdf] = useState(false);
  const [showMultiUpModal, setShowMultiUpModal] = useState(false);

  const printPortalRef = useRef<HTMLDivElement | null>(null);
  const orientation = worksheet.orientation || 'portrait';
  const pageWidth = orientation === 'landscape' ? 1123 : 794;
  const pageHeight = orientation === 'landscape' ? 794 : 1123;

  useEffect(() => {
    if (open) {
      setDuplexMode(worksheet.duplexMode || 'duplex-long');
      setColorMode(worksheet.grayscaleMode ? 'grayscale' : 'color');
    }
  }, [open, worksheet.duplexMode, worksheet.grayscaleMode]);

  const solvableElements = useMemo(
    () =>
      worksheet.elements
        .filter(
          (el) =>
            Boolean(el.taskNumber) ||
            Boolean(el.solutionText) ||
            [
              'multipleChoice',
              'fillBlank',
              'trueFalse',
              'matching',
              'ordering',
              'sentenceBuilder',
              'labeling',
              'vocabList',
              'calcBox',
              'wordProblem',
              'wordSearch',
              'anagram',
            ].includes(el.type)
        )
        .slice()
        .sort((a, b) => a.page - b.page || a.y - b.y || a.x - b.x),
    [worksheet.elements]
  );

  if (!open) return null;

  const studentPageNumbers =
    scope === 'currentPage'
      ? [activePage]
      : scope === 'solutions'
      ? []
      : Array.from({ length: worksheet.pageCount }, (_, i) => i + 1);

  const includeSolutions = scope === 'solutions' || scope === 'both';
  const needsDuplexSpacer =
    duplexMode !== 'simplex' &&
    duplexSeparateSheet &&
    scope === 'both' &&
    studentPageNumbers.length % 2 === 1;

  const filterClass =
    colorMode === 'grayscale' ? 'ws-grayscale' : colorMode === 'inkSaver' ? 'ws-ink-saver' : '';

  const triggerBrowserPrint = () => {
    onUpdateWorksheet((ws) => ({
      ...ws,
      duplexMode,
      grayscaleMode: colorMode !== 'color',
    }));

    setPrintingNow(true);
    const styleEl = document.createElement('style');
    styleEl.setAttribute('data-ts-print-page', '1');
    styleEl.textContent = `@page { size: A4 ${orientation}; margin: 0; }`;
    document.head.appendChild(styleEl);
    document.documentElement.classList.add('printing-custom-job');

    const cleanup = () => {
      document.documentElement.classList.remove('printing-custom-job');
      styleEl.remove();
      setPrintingNow(false);
      window.removeEventListener('afterprint', cleanup);
    };
    window.addEventListener('afterprint', cleanup);

    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        window.print();
        setTimeout(() => {
          if (document.documentElement.classList.contains('printing-custom-job')) {
            cleanup();
          }
        }, 1200);
      });
    });
  };

  const triggerPdfFromSetup = async () => {
    if (!printPortalRef.current) return;
    const nodes = Array.from(
      printPortalRef.current.querySelectorAll<HTMLElement>('.print-only-page')
    );
    if (nodes.length === 0) return;
    setExportingPdf(true);
    try {
      await exportElementsToPdf(
        nodes,
        `${worksheet.title}${scope === 'solutions' ? ' (Lösungen)' : scope === 'both' ? ' (Komplett)' : ''}`,
        orientation,
        'a4',
        { grayscale: colorMode !== 'color' }
      );
    } finally {
      setExportingPdf(false);
    }
  };

  const renderStudentPage = (pageNum: number) => {
    const elsOnPage = worksheet.elements.filter((e) => e.page === pageNum);
    return (
      <div
        key={`p-${pageNum}`}
        style={{
          width: `${pageWidth}px`,
          height: `${pageHeight}px`,
          backgroundColor: colorMode === 'inkSaver' ? '#ffffff' : worksheet.pageBgColor || '#ffffff',
          ...getPagePatternStyle(worksheet.pagePattern),
        }}
        className={`print-only-page print-clean relative overflow-hidden text-slate-900 ${filterClass}`}
      >
        <WorksheetSheetDecorations
          worksheet={includeWatermark ? worksheet : { ...worksheet, watermarkText: '' }}
        />

        {worksheet.showHeaderFooter !== false && worksheet.headerText && (
          <div className="pointer-events-none absolute left-10 right-10 top-3 border-b border-slate-200 pb-1 text-[11px] text-slate-500">
            {formatSheetVariables(worksheet.headerText, worksheet, pageNum, totalPoints)}
          </div>
        )}

        {elsOnPage.map((el) => {
          const borderStyleCss =
            el.borderStyle && el.borderStyle !== 'none'
              ? `${el.borderWidth ?? 1}px ${el.borderStyle} ${el.borderColor || '#cbd5e1'}`
              : el.borderWidth && el.borderWidth > 0
              ? `${el.borderWidth}px solid ${el.borderColor || '#cbd5e1'}`
              : undefined;
          return (
            <div
              key={el.id}
              style={{
                left: `${el.x}px`,
                top: `${el.y}px`,
                width: `${el.width}px`,
                height: `${el.height}px`,
                backgroundColor: colorMode === 'inkSaver' ? 'transparent' : el.bgColor || 'transparent',
                border: borderStyleCss,
                borderRadius: `${el.borderRadius ?? 8}px`,
                padding: `${el.paddingPx ?? 10}px`,
                color: el.textColor || '#0f172a',
                fontSize: el.fontSize ? `${el.fontSize}px` : '13px',
                fontFamily: el.fontFamily || 'DM Sans',
                fontWeight: el.fontWeight || 'normal',
                textAlign: el.textAlign || 'left',
                opacity: el.opacity ?? 1,
                transform: el.rotationDeg ? `rotate(${el.rotationDeg}deg)` : undefined,
              }}
              className="print-clean absolute overflow-hidden"
            >
              <WorksheetElementRenderer
                el={el}
                worksheet={worksheet}
                totalPoints={totalPoints}
                showSolutions={false}
              />
            </div>
          );
        })}

        <div className="pointer-events-none absolute bottom-3 left-10 right-10 flex items-center justify-between text-[11px] font-mono-tabular text-slate-400">
          <span>
            {worksheet.showHeaderFooter !== false
              ? formatSheetVariables(worksheet.footerText, worksheet, pageNum, totalPoints)
              : ''}
          </span>
          <span>
            {worksheet.subject} · {worksheet.gradeLevel}
            {worksheet.showPageNumbers !== false ? ` · Seite ${pageNum} / ${worksheet.pageCount}` : ''}
          </span>
        </div>
      </div>
    );
  };

  return (
    <>
      <div className="no-print fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4 backdrop-blur-xs">
        <div className="flex max-h-[92vh] w-full max-w-2xl flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl dark:border-slate-800 dark:bg-[#141720]">
          <div className="flex items-center justify-between border-b border-slate-200 px-6 py-4 dark:border-slate-800">
            <div className="flex items-center gap-2.5">
              <Printer className="h-4 w-4 text-[var(--accent)]" />
              <div>
                <h2 className="font-display text-base font-semibold">Druck-Einstellungen festlegen</h2>
                <p className="text-xs text-slate-500">
                  Duplex-Druck, Umfang und Farbmodus vor dem Drucken konfigurieren
                </p>
              </div>
            </div>
            <button onClick={onClose} className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800">
              <X className="h-4 w-4" />
            </button>
          </div>

          <div className="flex-1 space-y-5 overflow-y-auto p-6 text-xs">
            {/* 1. Duplex Option */}
            <div>
              <label className="mb-2 flex items-center gap-1.5 text-xs font-semibold text-slate-800 dark:text-slate-100">
                <CopyCheck className="h-3.5 w-3.5 text-[var(--accent)]" />
                1. Beidseitiger Druck (Duplex)
              </label>
              <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
                {[
                  {
                    id: 'simplex',
                    title: 'Einseitig',
                    desc: 'Jede Seite auf eigenes Blatt',
                  },
                  {
                    id: 'duplex-long',
                    title: 'Duplex · Lange Kante',
                    desc: 'Blättern wie ein Buch (Standard)',
                  },
                  {
                    id: 'duplex-short',
                    title: 'Duplex · Kurze Kante',
                    desc: 'Über Kopf wenden (Querformat)',
                  },
                ].map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setDuplexMode(opt.id as typeof duplexMode)}
                    className={`rounded-xl border p-3 text-left transition-colors ${
                      duplexMode === opt.id
                        ? 'border-[var(--accent)] bg-[var(--accent-soft)] text-slate-900 dark:text-white'
                        : 'border-slate-200 hover:border-slate-300 dark:border-slate-700'
                    }`}
                  >
                    <div className="font-semibold">{opt.title}</div>
                    <div className="mt-0.5 text-[11px] text-slate-500">{opt.desc}</div>
                  </button>
                ))}
              </div>
              {duplexMode !== 'simplex' && (
                <div className="mt-2.5 space-y-1.5 rounded-xl border border-slate-200 bg-slate-50 p-3 text-[11px] text-slate-600 dark:border-slate-800 dark:bg-slate-900/60 dark:text-slate-300">
                  <label className="flex items-center gap-2 font-medium">
                    <input
                      type="checkbox"
                      checked={duplexSeparateSheet}
                      onChange={(e) => setDuplexSeparateSheet(e.target.checked)}
                      className="rounded accent-[var(--accent)]"
                    />
                    Automatische Leerseite vor Lösungsblatt einfügen (damit Arbeitsblatt &amp; Lösung im Duplex-Druck getrennt bleiben)
                  </label>
                  <p className="text-slate-500">
                    Hinweis: Wählen Sie im gleich erscheinenden System-Druckdialog unter &bdquo;Weitere Einstellungen&ldquo; zusätzlich &bdquo;Beidseitig drucken ({duplexMode === 'duplex-long' ? 'Lange Kante' : 'Kurze Kante'})&ldquo; aus, damit Ihr Drucker automatisch wendet.
                  </p>
                </div>
              )}
            </div>

            {/* 2. Scope */}
            <div>
              <label className="mb-2 flex items-center gap-1.5 text-xs font-semibold text-slate-800 dark:text-slate-100">
                <Layers className="h-3.5 w-3.5 text-[var(--accent)]" />
                2. Druckbereich wählen
              </label>
              <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                {[
                  { id: 'student', label: `Arbeitsblatt (${worksheet.pageCount} S.)` },
                  { id: 'currentPage', label: `Nur Seite ${activePage}` },
                  { id: 'solutions', label: 'Nur Lösungsblatt' },
                  { id: 'both', label: 'Blatt + Lösungen' },
                ].map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setScope(opt.id as typeof scope)}
                    className={`rounded-xl border px-3 py-2 text-center font-medium transition-colors ${
                      scope === opt.id
                        ? 'border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent)]'
                        : 'border-slate-200 hover:border-slate-300 dark:border-slate-700'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>

            {/* 3. Format, Color, Economy */}
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
              <div>
                <label className="mb-1 block font-medium text-slate-600 dark:text-slate-400">Ausrichtung</label>
                <select
                  value={orientation}
                  onChange={(e) =>
                    onUpdateWorksheet((ws) => ({
                      ...ws,
                      orientation: e.target.value as 'portrait' | 'landscape',
                    }))
                  }
                  className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 dark:border-slate-700 dark:bg-slate-900"
                >
                  <option value="portrait">DIN A4 Hochformat</option>
                  <option value="landscape">DIN A4 Querformat</option>
                </select>
              </div>
              <div>
                <label className="mb-1 block font-medium text-slate-600 dark:text-slate-400">Farbe &amp; Tinte</label>
                <select
                  value={colorMode}
                  onChange={(e) => setColorMode(e.target.value as typeof colorMode)}
                  className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 dark:border-slate-700 dark:bg-slate-900"
                >
                  <option value="color">Originalfarben</option>
                  <option value="grayscale">Schwarz-Weiß</option>
                  <option value="inkSaver">Tintensparmodus (Ohne Flächen)</option>
                </select>
              </div>
              <div>
                <label className="mb-1 block font-medium text-slate-600 dark:text-slate-400">Seitenaufteilung</label>
                <select
                  value={pagesPerSheet}
                  onChange={(e) => setPagesPerSheet(Number(e.target.value) as 1 | 2)}
                  className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 dark:border-slate-700 dark:bg-slate-900"
                >
                  <option value={1}>Standard (1 Seite pro Blatt)</option>
                  <option value={2}>Spar-Druck (2 pro Blatt in PDF)</option>
                </select>
              </div>
            </div>

            <div className="flex flex-wrap gap-4 rounded-xl border border-slate-200 p-3 dark:border-slate-800">
              <label className="flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={worksheet.showHeaderFooter !== false}
                  onChange={(e) =>
                    onUpdateWorksheet((ws) => ({ ...ws, showHeaderFooter: e.target.checked }))
                  }
                  className="rounded accent-[var(--accent)]"
                />
                Kopf- &amp; Fußzeile drucken
              </label>
              <label className="flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={worksheet.showPageNumbers !== false}
                  onChange={(e) =>
                    onUpdateWorksheet((ws) => ({ ...ws, showPageNumbers: e.target.checked }))
                  }
                  className="rounded accent-[var(--accent)]"
                />
                Seitenzahlen drucken
              </label>
              <label className="flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={includeWatermark}
                  onChange={(e) => setIncludeWatermark(e.target.checked)}
                  className="rounded accent-[var(--accent)]"
                />
                Wasserzeichen drucken
              </label>
            </div>

            <div className="flex items-center justify-between rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-[11px] text-slate-600 dark:border-slate-800 dark:bg-slate-900/50 dark:text-slate-300">
              <span className="flex items-center gap-1.5">
                <Sparkles className="h-3.5 w-3.5 text-[var(--accent)]" />
                Druckbereit:{' '}
                <strong className="font-mono-tabular">
                  {studentPageNumbers.length + (needsDuplexSpacer ? 1 : 0) + (includeSolutions ? 1 : 0)} Druckseiten
                </strong>{' '}
                · {duplexMode === 'simplex' ? 'Einseitig' : duplexMode === 'duplex-long' ? 'Duplex (Lange Kante)' : 'Duplex (Kurze Kante)'}
              </span>
              {onOpenFullPreview && (
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onOpenFullPreview();
                  }}
                  className="flex items-center gap-1 font-semibold text-[var(--accent)] hover:underline"
                >
                  <Eye className="h-3.5 w-3.5" /> 1:1 Vorschau
                </button>
              )}
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-200 px-6 py-4 dark:border-slate-800">
            <button
              type="button"
              onClick={() => setShowMultiUpModal(true)}
              className="flex items-center gap-1.5 rounded-xl border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-700 hover:border-[var(--accent)] hover:text-[var(--accent)] dark:border-slate-700 dark:text-slate-200"
            >
              <Grid2x2 className="h-3.5 w-3.5" />
              Mehrfach (z. B. 6×) auf A4
            </button>
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={onClose}
                className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200"
              >
                Abbrechen
              </button>
              <button
                type="button"
                onClick={triggerPdfFromSetup}
                disabled={exportingPdf}
                className="flex items-center gap-1.5 rounded-xl border border-[var(--accent)] px-4 py-2 text-xs font-semibold text-[var(--accent)] hover:bg-[var(--accent-soft)] disabled:opacity-50"
              >
                <Download className="h-3.5 w-3.5" />
                {exportingPdf ? 'Erzeuge PDF…' : 'Mit diesen Einstellungen als PDF'}
              </button>
              <button
                type="button"
                onClick={triggerBrowserPrint}
                disabled={printingNow}
                className="flex items-center gap-1.5 rounded-xl bg-[var(--accent)] px-5 py-2 text-xs font-semibold text-white hover:bg-[var(--accent-hover)] disabled:opacity-50"
              >
                <Printer className="h-3.5 w-3.5" />
                {printingNow ? 'Druckdialog öffnet…' : 'Jetzt drucken'}
              </button>
            </div>
          </div>
        </div>
      </div>

      <MultiUpPrintModal
        open={showMultiUpModal}
        onClose={() => setShowMultiUpModal(false)}
        title={worksheet.title}
        itemWidthMm={orientation === 'landscape' ? 297 : 210}
        itemHeightMm={orientation === 'landscape' ? 210 : 297}
        getSourceElement={() =>
          printPortalRef.current?.querySelector<HTMLElement>('.print-only-page') || null
        }
      />

      {/* Print / PDF Portal Pages reflecting EXACTLY the selected Print Setup */}
      <div
        ref={printPortalRef}
        className={
          printingNow
            ? 'print-page-stack block'
            : 'pointer-events-none fixed -left-[9999px] top-0 opacity-0'
        }
      >
        {studentPageNumbers.map((p) => renderStudentPage(p))}

        {needsDuplexSpacer && (
          <div
            style={{ width: `${pageWidth}px`, height: `${pageHeight}px` }}
            className="print-only-page print-clean flex items-center justify-center bg-white text-xs text-slate-300"
          >
            {/* Blank Duplex back-side spacer */}
          </div>
        )}

        {includeSolutions && (
          <div
            style={{
              width: `${pageWidth}px`,
              minHeight: `${pageHeight}px`,
              padding: `${worksheet.marginsMm?.top ?? 12}mm ${worksheet.marginsMm?.right ?? 12}mm`,
            }}
            className={`print-only-page print-clean bg-white text-slate-900 ${filterClass}`}
          >
            <div className="mb-5 border-b-2 border-slate-800 pb-3">
              <div className="text-[11px] font-semibold uppercase tracking-wide text-emerald-700">
                Lösungsblatt
              </div>
              <h2 className="font-display text-xl font-bold">{worksheet.title}</h2>
              <div className="text-xs text-slate-500">
                {worksheet.subject} · {worksheet.gradeLevel} · Gesamt {totalPoints} Punkte
              </div>
            </div>
            {worksheet.solutionHeaderNote && (
              <div className="mb-4 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs">
                {worksheet.solutionHeaderNote}
              </div>
            )}
            <div className={pagesPerSheet === 2 ? 'grid grid-cols-2 gap-3' : 'space-y-3.5'}>
              {solvableElements.map((el) => (
                <div key={el.id} className="rounded-lg border border-slate-200 p-3">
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
        )}
      </div>
    </>
  );
};
