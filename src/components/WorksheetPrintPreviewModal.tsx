import React, { useMemo, useRef, useState } from 'react';
import { X, Download, Printer } from 'lucide-react';
import { WorksheetProject } from '../types/studio';
import { exportElementsToPdf } from '../services/exportService';
import { WorksheetElementRenderer } from './WorksheetElementRenderer';
import {
  formatSheetVariables,
  getPagePatternStyle,
  WorksheetSheetDecorations,
} from './WorksheetSheetDecorations';

interface WorksheetPrintPreviewModalProps {
  open: boolean;
  onClose: () => void;
  worksheet: WorksheetProject;
  totalPoints: number;
  onUpdateWorksheet: (updater: (ws: WorksheetProject) => WorksheetProject) => void;
  onOpenPrintSetup?: () => void;
}

export const WorksheetPrintPreviewModal: React.FC<WorksheetPrintPreviewModalProps> = ({
  open,
  onClose,
  worksheet,
  totalPoints,
  onUpdateWorksheet,
  onOpenPrintSetup,
}) => {
  const [scope, setScope] = useState<'student' | 'solutions' | 'both'>('student');
  const [inkSaver, setInkSaver] = useState(false);
  const [exporting, setExporting] = useState(false);
  const previewRefs = useRef<(HTMLDivElement | null)[]>([]);

  const orientation = worksheet.orientation || 'portrait';
  const pageWidth = orientation === 'landscape' ? 1123 : 794;
  const pageHeight = orientation === 'landscape' ? 794 : 1123;
  const grayscale = Boolean(worksheet.grayscaleMode);
  const colorPreviewClass = inkSaver ? 'ws-ink-saver' : grayscale ? 'ws-grayscale' : '';
  const margins = worksheet.marginsMm || { top: 12, right: 12, bottom: 12, left: 12 };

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
              'clockFace',
              'numberLine',
              'fractionBar',
            ].includes(el.type)
        )
        .slice()
        .sort((a, b) => a.page - b.page || a.y - b.y || a.x - b.x),
    [worksheet.elements]
  );

  if (!open) return null;

  const scale = orientation === 'landscape' ? 0.68 : 0.78;
  const includeStudent = scope === 'student' || scope === 'both';
  const includeSolutions = scope === 'solutions' || scope === 'both';

  const handleDownloadPdf = async () => {
    const nodes = previewRefs.current.filter((n): n is HTMLDivElement => Boolean(n));
    if (nodes.length === 0) return;
    setExporting(true);
    try {
      const suffix =
        scope === 'both' ? ' (Arbeitsblatt + Lösungen)' : scope === 'solutions' ? ' (Lösungsblatt)' : '';
      await exportElementsToPdf(
        nodes,
        `${worksheet.title}${suffix}`,
        orientation,
        'a4',
        { grayscale }
      );
    } finally {
      setExporting(false);
    }
  };

  let refCursor = 0;

  return (
    <div className="fixed inset-0 z-50 flex flex-col bg-slate-900/75 backdrop-blur-xs">
      {/* Top Preview Toolbar */}
      <div className="no-print flex flex-wrap items-center justify-between gap-3 border-b border-slate-800 bg-[#141720] px-5 py-3 text-slate-100">
        <div className="flex flex-wrap items-center gap-3">
          <h2 className="font-display text-sm font-semibold">Druck- &amp; PDF-Vorschau (1:1)</h2>
          <div className="flex items-center rounded-xl bg-slate-800 p-0.5 text-xs">
            {(
              [
                { id: 'student', label: 'Nur Arbeitsblatt' },
                { id: 'solutions', label: 'Nur Lösungsblatt' },
                { id: 'both', label: 'Beides zusammen' },
              ] as const
            ).map((opt) => (
              <button
                key={opt.id}
                onClick={() => setScope(opt.id)}
                className={`rounded-lg px-3 py-1 font-medium transition-colors ${
                  scope === opt.id ? 'bg-[var(--accent)] text-white' : 'text-slate-300 hover:text-white'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 text-xs">
          <select
            value={orientation}
            onChange={(e) =>
              onUpdateWorksheet((ws) => ({
                ...ws,
                orientation: e.target.value as 'portrait' | 'landscape',
              }))
            }
            className="rounded-lg border border-slate-700 bg-slate-800 px-2.5 py-1.5 text-xs text-white"
          >
            <option value="portrait">DIN A4 Hochformat</option>
            <option value="landscape">DIN A4 Querformat</option>
          </select>

          <select
            value={margins.top}
            onChange={(e) => {
              const m = Number(e.target.value);
              onUpdateWorksheet((ws) => ({ ...ws, marginsMm: { top: m, right: m, bottom: m, left: m } }));
            }}
            className="rounded-lg border border-slate-700 bg-slate-800 px-2.5 py-1.5 text-xs text-white"
          >
            <option value={8}>Rand: Kompakt (8 mm)</option>
            <option value={12}>Rand: Standard (12 mm)</option>
            <option value={18}>Rand: Breit (18 mm)</option>
          </select>

          <div className="flex items-center rounded-lg border border-slate-700 bg-slate-800 p-0.5 text-[11px]">
            <button
              type="button"
              onClick={() => {
                setInkSaver(false);
                onUpdateWorksheet((ws) => ({ ...ws, grayscaleMode: false }));
              }}
              className={`rounded-md px-2 py-1 font-medium ${
                !grayscale && !inkSaver ? 'bg-[var(--accent)] text-white' : 'text-slate-300 hover:text-white'
              }`}
            >
              Farbe
            </button>
            <button
              type="button"
              onClick={() => {
                setInkSaver(false);
                onUpdateWorksheet((ws) => ({ ...ws, grayscaleMode: true }));
              }}
              className={`rounded-md px-2 py-1 font-medium ${
                grayscale && !inkSaver ? 'bg-[var(--accent)] text-white' : 'text-slate-300 hover:text-white'
              }`}
            >
              Schwarz-Weiß
            </button>
            <button
              type="button"
              onClick={() => setInkSaver(true)}
              className={`rounded-md px-2 py-1 font-medium ${
                inkSaver ? 'bg-[var(--accent)] text-white' : 'text-slate-300 hover:text-white'
              }`}
            >
              Tintenspar
            </button>
          </div>

          <label className="flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-800 px-2.5 py-1.5">
            <input
              type="checkbox"
              checked={worksheet.showPageNumbers !== false}
              onChange={(e) => onUpdateWorksheet((ws) => ({ ...ws, showPageNumbers: e.target.checked }))}
              className="rounded accent-[var(--accent)]"
            />
            Seitenzahlen
          </label>

          <button
            onClick={handleDownloadPdf}
            disabled={exporting}
            className="flex items-center gap-1.5 rounded-xl bg-[var(--accent)] px-3.5 py-1.5 font-semibold text-white hover:bg-[var(--accent-hover)] disabled:opacity-50"
          >
            <Download className="h-3.5 w-3.5" />
            {exporting ? 'PDF wird erzeugt…' : 'Als PDF speichern'}
          </button>

          <button
            onClick={() => {
              if (onOpenPrintSetup) {
                onClose();
                onOpenPrintSetup();
              } else {
                requestAnimationFrame(() => window.print());
              }
            }}
            className="flex items-center gap-1.5 rounded-xl border border-slate-700 bg-slate-800 px-3 py-1.5 font-medium text-white hover:bg-slate-700"
          >
            <Printer className="h-3.5 w-3.5" /> Drucken…
          </button>

          <button
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-800 hover:text-white"
            aria-label="Vorschau schließen"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* Rendered Pages Scroll Viewport */}
      <div className="print-scroll-area flex-1 overflow-auto p-8">
        <div className="print-page-stack mx-auto flex flex-col items-center gap-8">
          {includeStudent &&
            Array.from({ length: worksheet.pageCount }).map((_, idx) => {
              const pageNum = idx + 1;
              const currentRefIdx = refCursor++;
              const elsOnPage = worksheet.elements.filter((e) => e.page === pageNum);
              return (
                <div
                  key={`student-${pageNum}`}
                  className="print-scale-box shrink-0"
                  style={{
                    width: `${Math.round(pageWidth * scale)}px`,
                    height: `${Math.round(pageHeight * scale)}px`,
                  }}
                >
                  <div
                    ref={(node) => {
                      previewRefs.current[currentRefIdx] = node;
                    }}
                    style={{
                      width: `${pageWidth}px`,
                      height: `${pageHeight}px`,
                      transform: `scale(${scale})`,
                      transformOrigin: 'top left',
                      backgroundColor: worksheet.pageBgColor || '#ffffff',
                      ...getPagePatternStyle(worksheet.pagePattern),
                    }}
                    className={`print-only-page print-clean relative overflow-hidden text-slate-900 shadow-2xl ${colorPreviewClass}`}
                  >
                    <WorksheetSheetDecorations worksheet={worksheet} />

                    {worksheet.showHeaderFooter !== false && worksheet.headerText && (
                      <div className="pointer-events-none absolute left-10 right-10 top-3 border-b border-slate-200 pb-1 text-[11px] text-slate-400">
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
                            backgroundColor: el.bgColor || 'transparent',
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
                          className={`print-clean absolute overflow-hidden ${el.boxShadow ? 'shadow-md' : ''}`}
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
                </div>
              );
            })}

          {includeSolutions && (() => {
            const solIdx = refCursor++;
            return (
              <div
                key="solutions-page"
                className="print-scale-box shrink-0"
                style={{
                  width: `${Math.round(pageWidth * scale)}px`,
                  minHeight: `${Math.round(pageHeight * scale)}px`,
                }}
              >
                <div
                  ref={(node) => {
                    previewRefs.current[solIdx] = node;
                  }}
                  style={{
                    width: `${pageWidth}px`,
                    minHeight: `${pageHeight}px`,
                    transform: `scale(${scale})`,
                    transformOrigin: 'top left',
                    padding: `${margins.top}mm ${margins.right}mm ${margins.bottom}mm ${margins.left}mm`,
                  }}
                  className={`print-only-page print-clean bg-white text-slate-900 shadow-2xl ${colorPreviewClass}`}
                >
                  <div className="mb-5 flex items-start justify-between border-b-2 border-slate-800 pb-3">
                    <div>
                      <div className="text-[11px] font-semibold uppercase tracking-wide text-emerald-700">
                        Lösungsblatt
                      </div>
                      <h2 className="font-display text-xl font-bold">{worksheet.title}</h2>
                      <div className="text-xs text-slate-500">
                        {worksheet.subject} · {worksheet.gradeLevel} · Gesamt {totalPoints} Punkte
                      </div>
                    </div>
                  </div>
                  {worksheet.solutionHeaderNote && (
                    <div className="mb-4 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs text-slate-700">
                      {worksheet.solutionHeaderNote}
                    </div>
                  )}
                  <div className="space-y-3.5">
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
              </div>
            );
          })()}
        </div>
      </div>
    </div>
  );
};
