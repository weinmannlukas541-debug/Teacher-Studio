import React, { useEffect, useMemo, useState } from 'react';
import { createPortal } from 'react-dom';
import { jsPDF } from 'jspdf';
import {
  Check,
  Download,
  Grid2x2,
  Maximize2,
  Printer,
  RotateCw,
  Scissors,
  X,
} from 'lucide-react';
import { captureCleanPng } from '../services/exportService';

export interface MultiUpPrintModalProps {
  open: boolean;
  onClose: () => void;
  title: string;
  itemWidthMm: number;
  itemHeightMm: number;
  getSourceElement: () => HTMLElement | null;
}

type TargetSheetId =
  | 'A4_P'
  | 'A4_L'
  | 'A3_P'
  | 'A3_L'
  | 'A5_P'
  | 'A5_L';

const TARGET_SHEETS: Record<
  TargetSheetId,
  { label: string; widthMm: number; heightMm: number; format: 'a4' | 'a3' | 'a5'; orientation: 'portrait' | 'landscape' }
> = {
  A4_P: { label: 'DIN A4 Hochformat (210 × 297 mm)', widthMm: 210, heightMm: 297, format: 'a4', orientation: 'portrait' },
  A4_L: { label: 'DIN A4 Querformat (297 × 210 mm)', widthMm: 297, heightMm: 210, format: 'a4', orientation: 'landscape' },
  A3_P: { label: 'DIN A3 Hochformat (297 × 420 mm)', widthMm: 297, heightMm: 420, format: 'a3', orientation: 'portrait' },
  A3_L: { label: 'DIN A3 Querformat (420 × 297 mm)', widthMm: 420, heightMm: 297, format: 'a3', orientation: 'landscape' },
  A5_P: { label: 'DIN A5 Hochformat (148 × 210 mm)', widthMm: 148, heightMm: 210, format: 'a5', orientation: 'portrait' },
  A5_L: { label: 'DIN A5 Querformat (210 × 148 mm)', widthMm: 210, heightMm: 148, format: 'a5', orientation: 'landscape' },
};

const QUICK_LAYOUTS: { label: string; cols: number; rows: number; count: number }[] = [
  { label: '1× (1×1)', cols: 1, rows: 1, count: 1 },
  { label: '2× (1×2)', cols: 1, rows: 2, count: 2 },
  { label: '4× (2×2)', cols: 2, rows: 2, count: 4 },
  { label: '6× (2×3)', cols: 2, rows: 3, count: 6 },
  { label: '6× (3×2)', cols: 3, rows: 2, count: 6 },
  { label: '8× (2×4)', cols: 2, rows: 4, count: 8 },
  { label: '9× (3×3)', cols: 3, rows: 3, count: 9 },
  { label: '12× (3×4)', cols: 3, rows: 4, count: 12 },
];

function rotateImageDataUrl90(dataUrl: string): Promise<string> {
  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => {
      const canvas = document.createElement('canvas');
      canvas.width = img.height;
      canvas.height = img.width;
      const ctx = canvas.getContext('2d');
      if (!ctx) {
        resolve(dataUrl);
        return;
      }
      ctx.translate(canvas.width / 2, canvas.height / 2);
      ctx.rotate(Math.PI / 2);
      ctx.drawImage(img, -img.width / 2, -img.height / 2);
      resolve(canvas.toDataURL('image/png'));
    };
    img.onerror = () => resolve(dataUrl);
    img.src = dataUrl;
  });
}

function grayscaleImageDataUrl(dataUrl: string): Promise<string> {
  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => {
      const canvas = document.createElement('canvas');
      canvas.width = img.width;
      canvas.height = img.height;
      const ctx = canvas.getContext('2d');
      if (!ctx) {
        resolve(dataUrl);
        return;
      }
      ctx.drawImage(img, 0, 0);
      const imgData = ctx.getImageData(0, 0, canvas.width, canvas.height);
      const d = imgData.data;
      for (let i = 0; i < d.length; i += 4) {
        const lum = Math.round(0.299 * d[i] + 0.587 * d[i + 1] + 0.114 * d[i + 2]);
        d[i] = lum;
        d[i + 1] = lum;
        d[i + 2] = lum;
      }
      ctx.putImageData(imgData, 0, 0);
      resolve(canvas.toDataURL('image/png'));
    };
    img.onerror = () => resolve(dataUrl);
    img.src = dataUrl;
  });
}

export const MultiUpPrintModal: React.FC<MultiUpPrintModalProps> = ({
  open,
  onClose,
  title,
  itemWidthMm,
  itemHeightMm,
  getSourceElement,
}) => {
  const [targetSheet, setTargetSheet] = useState<TargetSheetId>('A4_P');
  const [cols, setCols] = useState(2);
  const [rows, setRows] = useState(3);
  const [maxItemsOnSheet, setMaxItemsOnSheet] = useState<number>(6);
  const [sheetPages, setSheetPages] = useState<number>(1);
  const [sizeMode, setSizeMode] = useState<'autoFit' | 'exactMm'>('autoFit');
  const [customTileWidthMm, setCustomTileWidthMm] = useState<number>(Math.round(itemWidthMm));
  const [customTileHeightMm, setCustomTileHeightMm] = useState<number>(Math.round(itemHeightMm));
  const [lockAspect, setLockAspect] = useState(true);
  const [marginMm, setMarginMm] = useState(8);
  const [gapMm, setGapMm] = useState(4);
  const [showCutLines, setShowCutLines] = useState(true);
  const [rotateTiles, setRotateTiles] = useState(false);
  const [grayscale, setGrayscale] = useState(false);

  const [rawImageUrl, setRawImageUrl] = useState<string | null>(null);
  const [displayImageUrl, setDisplayImageUrl] = useState<string | null>(null);
  const [capturing, setCapturing] = useState(false);
  const [exporting, setExporting] = useState(false);
  const [printingNow, setPrintingNow] = useState(false);

  // Capture source node cleanly when modal opens
  useEffect(() => {
    if (!open) {
      setRawImageUrl(null);
      setDisplayImageUrl(null);
      return;
    }

    setCustomTileWidthMm(Math.max(20, Math.round(itemWidthMm)));
    setCustomTileHeightMm(Math.max(20, Math.round(itemHeightMm)));

    let cancelled = false;
    const capture = async () => {
      const node = getSourceElement();
      if (!node) return;
      setCapturing(true);
      document.documentElement.classList.add('exporting-pdf');
      try {
        await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
        const png = await captureCleanPng(node, 3);
        if (!cancelled) {
          setRawImageUrl(png);
        }
      } finally {
        document.documentElement.classList.remove('exporting-pdf');
        if (!cancelled) setCapturing(false);
      }
    };
    capture();

    return () => {
      cancelled = true;
    };
  }, [open, itemWidthMm, itemHeightMm, getSourceElement]);

  // Apply rotation / grayscale transformation whenever toggles change
  useEffect(() => {
    let cancelled = false;
    if (!rawImageUrl) {
      setDisplayImageUrl(null);
      return;
    }
    const transform = async () => {
      let url = rawImageUrl;
      if (rotateTiles) {
        url = await rotateImageDataUrl90(url);
      }
      if (grayscale) {
        url = await grayscaleImageDataUrl(url);
      }
      if (!cancelled) setDisplayImageUrl(url);
    };
    transform();
    return () => {
      cancelled = true;
    };
  }, [rawImageUrl, rotateTiles, grayscale]);

  const sheet = TARGET_SHEETS[targetSheet];
  const effectiveItemW = rotateTiles ? itemHeightMm : itemWidthMm;
  const effectiveItemH = rotateTiles ? itemWidthMm : itemHeightMm;
  const aspectRatio = Math.max(0.1, effectiveItemW / Math.max(1, effectiveItemH));

  const geometry = useMemo(() => {
    const availW = Math.max(20, sheet.widthMm - marginMm * 2);
    const availH = Math.max(20, sheet.heightMm - marginMm * 2);
    const cellMaxW = Math.max(10, (availW - gapMm * Math.max(0, cols - 1)) / Math.max(1, cols));
    const cellMaxH = Math.max(10, (availH - gapMm * Math.max(0, rows - 1)) / Math.max(1, rows));

    let tileW = cellMaxW;
    let tileH = cellMaxH;
    let overflows = false;

    if (sizeMode === 'autoFit') {
      if (cellMaxW / cellMaxH > aspectRatio) {
        tileH = cellMaxH;
        tileW = tileH * aspectRatio;
      } else {
        tileW = cellMaxW;
        tileH = tileW / aspectRatio;
      }
    } else {
      tileW = Math.max(15, rotateTiles ? customTileHeightMm : customTileWidthMm);
      tileH = Math.max(15, rotateTiles ? customTileWidthMm : customTileHeightMm);
      const totalGridW = cols * tileW + Math.max(0, cols - 1) * gapMm;
      const totalGridH = rows * tileH + Math.max(0, rows - 1) * gapMm;
      overflows = totalGridW > availW + 0.5 || totalGridH > availH + 0.5;
    }

    const totalGridW = cols * tileW + Math.max(0, cols - 1) * gapMm;
    const totalGridH = rows * tileH + Math.max(0, rows - 1) * gapMm;
    const startX = Math.max(2, (sheet.widthMm - totalGridW) / 2);
    const startY = Math.max(2, (sheet.heightMm - totalGridH) / 2);

    const activeCount = Math.min(cols * rows, Math.max(1, maxItemsOnSheet));
    const placements: { index: number; xMm: number; yMm: number; wMm: number; hMm: number }[] = [];
    for (let i = 0; i < activeCount; i++) {
      const r = Math.floor(i / cols);
      const c = i % cols;
      placements.push({
        index: i,
        xMm: startX + c * (tileW + gapMm),
        yMm: startY + r * (tileH + gapMm),
        wMm: tileW,
        hMm: tileH,
      });
    }

    return {
      tileW,
      tileH,
      overflows,
      placements,
      activeCount,
    };
  }, [
    sheet.widthMm,
    sheet.heightMm,
    marginMm,
    gapMm,
    cols,
    rows,
    sizeMode,
    aspectRatio,
    rotateTiles,
    customTileWidthMm,
    customTileHeightMm,
    maxItemsOnSheet,
  ]);

  if (!open) return null;

  const applyQuickCount = (nextCols: number, nextRows: number, count: number) => {
    setCols(nextCols);
    setRows(nextRows);
    setMaxItemsOnSheet(count);
  };

  const applyAutoGridForCount = (desiredCount: number) => {
    const count = Math.max(1, Math.min(24, desiredCount));
    setMaxItemsOnSheet(count);
    let bestCols = 1;
    let bestRows = count;
    let bestArea = -1;
    const availW = Math.max(20, sheet.widthMm - marginMm * 2);
    const availH = Math.max(20, sheet.heightMm - marginMm * 2);

    for (let c = 1; c <= count; c++) {
      const r = Math.ceil(count / c);
      const cw = (availW - gapMm * (c - 1)) / c;
      const ch = (availH - gapMm * (r - 1)) / r;
      if (cw <= 0 || ch <= 0) continue;
      const fitW = cw / ch > aspectRatio ? ch * aspectRatio : cw;
      const fitH = fitW / aspectRatio;
      const area = fitW * fitH;
      if (area > bestArea) {
        bestArea = area;
        bestCols = c;
        bestRows = r;
      }
    }
    setCols(bestCols);
    setRows(bestRows);
  };

  const handleExportPdf = () => {
    if (!displayImageUrl) return;
    setExporting(true);
    try {
      const pdf = new jsPDF({
        orientation: sheet.orientation,
        unit: 'mm',
        format: sheet.format,
      });

      for (let pageIdx = 0; pageIdx < sheetPages; pageIdx++) {
        if (pageIdx > 0) pdf.addPage(sheet.format, sheet.orientation);

        for (const p of geometry.placements) {
          pdf.addImage(displayImageUrl, 'PNG', p.xMm, p.yMm, p.wMm, p.hMm);

          if (showCutLines) {
            pdf.setDrawColor(148, 163, 184);
            pdf.setLineWidth(0.2);
            pdf.setLineDashPattern([2, 1.5], 0);
            pdf.rect(p.xMm, p.yMm, p.wMm, p.hMm);
            pdf.setLineDashPattern([], 0);
          }
        }
      }

      pdf.save(`${title} (${geometry.activeCount}x auf ${sheet.format.toUpperCase()}).pdf`);
    } finally {
      setExporting(false);
    }
  };

  const handleBrowserPrint = () => {
    if (!displayImageUrl) return;
    setPrintingNow(true);
    const styleEl = document.createElement('style');
    styleEl.setAttribute('data-ts-print-page', '1');
    styleEl.textContent = `@page { size: ${sheet.widthMm}mm ${sheet.heightMm}mm; margin: 0; }`;
    document.head.appendChild(styleEl);
    document.documentElement.classList.add('printing-multiup');

    const cleanup = () => {
      document.documentElement.classList.remove('printing-multiup');
      styleEl.remove();
      setPrintingNow(false);
      window.removeEventListener('afterprint', cleanup);
    };
    window.addEventListener('afterprint', cleanup);

    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        window.print();
        setTimeout(() => {
          if (document.documentElement.classList.contains('printing-multiup')) {
            cleanup();
          }
        }, 1200);
      });
    });
  };

  // Preview scale so the target sheet fits nicely in the modal viewport
  const previewScale = Math.min(440 / sheet.widthMm, 560 / sheet.heightMm);

  return (
    <>
      <div className="no-print fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-xs">
        <div className="flex max-h-[94vh] w-full max-w-6xl flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl dark:border-slate-800 dark:bg-[#141720]">
          {/* Header */}
          <div className="flex items-center justify-between border-b border-slate-200 px-6 py-4 dark:border-slate-800">
            <div className="flex items-center gap-2.5">
              <Grid2x2 className="h-5 w-5 text-[var(--accent)]" />
              <div>
                <h2 className="font-display text-base font-semibold text-slate-900 dark:text-white">
                  Mehrfach auf ein Blatt verteilen (Sammeldruck)
                </h2>
                <p className="text-xs text-slate-500">
                  Verteilen Sie z. B. 6 Exemplare punktgenau auf ein DIN-A4-Blatt zum Ausdrucken und Ausschneiden
                </p>
              </div>
            </div>
            <button
              onClick={onClose}
              className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          {/* Body: Left Controls, Right Live Sheet Preview */}
          <div className="grid flex-1 grid-cols-1 overflow-hidden lg:grid-cols-[380px_1fr]">
            {/* Left Settings Panel */}
            <div className="space-y-4 overflow-y-auto border-r border-slate-200 p-5 text-xs dark:border-slate-800">
              {/* 1. Target Sheet */}
              <div>
                <label className="mb-1.5 block font-semibold text-slate-800 dark:text-slate-100">
                  1. Ziel-Druckblatt wählen
                </label>
                <select
                  value={targetSheet}
                  onChange={(e) => setTargetSheet(e.target.value as TargetSheetId)}
                  className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs dark:border-slate-700 dark:bg-slate-900 dark:text-white"
                >
                  {Object.entries(TARGET_SHEETS).map(([id, cfg]) => (
                    <option key={id} value={id}>
                      {cfg.label}
                    </option>
                  ))}
                </select>
              </div>

              {/* 2. Quick Grid Presets */}
              <div>
                <label className="mb-1.5 block font-semibold text-slate-800 dark:text-slate-100">
                  2. Stückzahl pro Blatt verteilen
                </label>
                <div className="grid grid-cols-4 gap-1.5">
                  {QUICK_LAYOUTS.map((preset) => {
                    const active =
                      cols === preset.cols &&
                      rows === preset.rows &&
                      maxItemsOnSheet === preset.count;
                    return (
                      <button
                        key={preset.label}
                        type="button"
                        onClick={() => applyQuickCount(preset.cols, preset.rows, preset.count)}
                        className={`rounded-lg border px-2 py-2 text-center text-[11px] font-medium transition-colors ${
                          active
                            ? 'border-[var(--accent)] bg-[var(--accent-soft)] font-semibold text-[var(--accent)]'
                            : 'border-slate-200 text-slate-700 hover:border-slate-300 dark:border-slate-700 dark:text-slate-300'
                        }`}
                      >
                        {preset.label}
                      </button>
                    );
                  })}
                </div>

                {/* Custom Count + Cols x Rows */}
                <div className="mt-2.5 grid grid-cols-3 gap-2">
                  <div>
                    <label className="mb-1 block text-[11px] text-slate-500">Wunsch-Anzahl</label>
                    <input
                      type="number"
                      min={1}
                      max={24}
                      value={maxItemsOnSheet}
                      onChange={(e) => applyAutoGridForCount(Number(e.target.value) || 1)}
                      className="w-full rounded-lg border border-slate-200 px-2 py-1.5 font-mono-tabular text-xs dark:border-slate-700 dark:bg-slate-900 dark:text-white"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-[11px] text-slate-500">Spalten</label>
                    <input
                      type="number"
                      min={1}
                      max={8}
                      value={cols}
                      onChange={(e) => {
                        const c = Math.max(1, Math.min(8, Number(e.target.value) || 1));
                        setCols(c);
                        setMaxItemsOnSheet(c * rows);
                      }}
                      className="w-full rounded-lg border border-slate-200 px-2 py-1.5 font-mono-tabular text-xs dark:border-slate-700 dark:bg-slate-900 dark:text-white"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-[11px] text-slate-500">Zeilen</label>
                    <input
                      type="number"
                      min={1}
                      max={8}
                      value={rows}
                      onChange={(e) => {
                        const r = Math.max(1, Math.min(8, Number(e.target.value) || 1));
                        setRows(r);
                        setMaxItemsOnSheet(cols * r);
                      }}
                      className="w-full rounded-lg border border-slate-200 px-2 py-1.5 font-mono-tabular text-xs dark:border-slate-700 dark:bg-slate-900 dark:text-white"
                    />
                  </div>
                </div>
              </div>

              {/* 3. Size Control */}
              <div className="space-y-2 rounded-xl border border-slate-200 bg-slate-50/70 p-3 dark:border-slate-800 dark:bg-slate-900/50">
                <label className="block font-semibold text-slate-800 dark:text-slate-100">
                  3. Größe pro Exemplar
                </label>
                <div className="grid grid-cols-2 gap-1.5">
                  <button
                    type="button"
                    onClick={() => setSizeMode('autoFit')}
                    className={`flex items-center justify-center gap-1 rounded-lg border px-2 py-1.5 text-[11px] font-medium ${
                      sizeMode === 'autoFit'
                        ? 'border-[var(--accent)] bg-white text-[var(--accent)] shadow-xs dark:bg-slate-800'
                        : 'border-slate-200 text-slate-600 dark:border-slate-700 dark:text-slate-300'
                    }`}
                  >
                    <Maximize2 className="h-3 w-3" /> Automatisch einpassen
                  </button>
                  <button
                    type="button"
                    onClick={() => setSizeMode('exactMm')}
                    className={`rounded-lg border px-2 py-1.5 text-[11px] font-medium ${
                      sizeMode === 'exactMm'
                        ? 'border-[var(--accent)] bg-white text-[var(--accent)] shadow-xs dark:bg-slate-800'
                        : 'border-slate-200 text-slate-600 dark:border-slate-700 dark:text-slate-300'
                    }`}
                  >
                    Exakte mm-Größe
                  </button>
                </div>

                {sizeMode === 'exactMm' && (
                  <div className="space-y-2 pt-1">
                    <div className="grid grid-cols-2 gap-2">
                      <div>
                        <label className="mb-0.5 block text-[11px] text-slate-500">Breite (mm)</label>
                        <input
                          type="number"
                          min={20}
                          max={400}
                          value={customTileWidthMm}
                          onChange={(e) => {
                            const w = Math.max(20, Number(e.target.value) || 20);
                            setCustomTileWidthMm(w);
                            if (lockAspect) {
                              const origRatio = itemWidthMm / Math.max(1, itemHeightMm);
                              setCustomTileHeightMm(Math.max(20, Math.round(w / origRatio)));
                            }
                          }}
                          className="w-full rounded-lg border border-slate-200 bg-white px-2 py-1 font-mono-tabular text-xs dark:border-slate-700 dark:bg-slate-900"
                        />
                      </div>
                      <div>
                        <label className="mb-0.5 block text-[11px] text-slate-500">Höhe (mm)</label>
                        <input
                          type="number"
                          min={20}
                          max={400}
                          value={customTileHeightMm}
                          onChange={(e) => {
                            const h = Math.max(20, Number(e.target.value) || 20);
                            setCustomTileHeightMm(h);
                            if (lockAspect) {
                              const origRatio = itemWidthMm / Math.max(1, itemHeightMm);
                              setCustomTileWidthMm(Math.max(20, Math.round(h * origRatio)));
                            }
                          }}
                          className="w-full rounded-lg border border-slate-200 bg-white px-2 py-1 font-mono-tabular text-xs dark:border-slate-700 dark:bg-slate-900"
                        />
                      </div>
                    </div>
                    <div className="flex flex-wrap items-center justify-between gap-2 text-[11px]">
                      <label className="flex items-center gap-1.5 text-slate-600 dark:text-slate-300">
                        <input
                          type="checkbox"
                          checked={lockAspect}
                          onChange={(e) => setLockAspect(e.target.checked)}
                          className="rounded accent-[var(--accent)]"
                        />
                        Proportionen sperren
                      </label>
                      <button
                        type="button"
                        onClick={() => {
                          setCustomTileWidthMm(Math.round(itemWidthMm));
                          setCustomTileHeightMm(Math.round(itemHeightMm));
                        }}
                        className="font-medium text-[var(--accent)] hover:underline"
                      >
                        Originalgröße ({Math.round(itemWidthMm)}×{Math.round(itemHeightMm)} mm)
                      </button>
                    </div>
                  </div>
                )}

                <div className="flex items-center justify-between border-t border-slate-200 pt-2 text-[11px] text-slate-600 dark:border-slate-800 dark:text-slate-300">
                  <span>Größe pro Stück:</span>
                  <span className="font-mono-tabular font-semibold text-slate-900 dark:text-white">
                    {geometry.tileW.toFixed(1)} × {geometry.tileH.toFixed(1)} mm (
                    {(geometry.tileW / 10).toFixed(1)} × {(geometry.tileH / 10).toFixed(1)} cm)
                  </span>
                </div>

                {geometry.overflows && (
                  <p className="rounded-lg bg-amber-50 px-2.5 py-1.5 text-[11px] font-medium text-amber-700 dark:bg-amber-950/40 dark:text-amber-300">
                    Hinweis: Die gewählte mm-Größe überschreitet das Zielblatt. Verringern Sie Spalten/Zeilen oder wählen Sie „Automatisch einpassen“.
                  </p>
                )}
              </div>

              {/* 4. Margins, Gap, Cut lines & Copies */}
              <div className="grid grid-cols-3 gap-2">
                <div>
                  <label className="mb-1 block text-[11px] text-slate-500">Seitenrand (mm)</label>
                  <input
                    type="number"
                    min={0}
                    max={30}
                    value={marginMm}
                    onChange={(e) => setMarginMm(Math.max(0, Math.min(30, Number(e.target.value) || 0)))}
                    className="w-full rounded-lg border border-slate-200 px-2 py-1 font-mono-tabular text-xs dark:border-slate-700 dark:bg-slate-900"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-[11px] text-slate-500">Abstand (mm)</label>
                  <input
                    type="number"
                    min={0}
                    max={25}
                    value={gapMm}
                    onChange={(e) => setGapMm(Math.max(0, Math.min(25, Number(e.target.value) || 0)))}
                    className="w-full rounded-lg border border-slate-200 px-2 py-1 font-mono-tabular text-xs dark:border-slate-700 dark:bg-slate-900"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-[11px] text-slate-500">Anzahl Bögen</label>
                  <input
                    type="number"
                    min={1}
                    max={20}
                    value={sheetPages}
                    onChange={(e) => setSheetPages(Math.max(1, Math.min(20, Number(e.target.value) || 1)))}
                    className="w-full rounded-lg border border-slate-200 px-2 py-1 font-mono-tabular text-xs dark:border-slate-700 dark:bg-slate-900"
                  />
                </div>
              </div>

              <div className="space-y-2 rounded-xl border border-slate-200 p-3 dark:border-slate-800">
                <label className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={showCutLines}
                    onChange={(e) => setShowCutLines(e.target.checked)}
                    className="rounded accent-[var(--accent)]"
                  />
                  <Scissors className="h-3.5 w-3.5 text-slate-500" />
                  <span>Gestrichelte Schnittlinien anzeigen</span>
                </label>

                <label className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={rotateTiles}
                    onChange={(e) => setRotateTiles(e.target.checked)}
                    className="rounded accent-[var(--accent)]"
                  />
                  <RotateCw className="h-3.5 w-3.5 text-slate-500" />
                  <span>Exemplare um 90° drehen</span>
                </label>

                <label className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={grayscale}
                    onChange={(e) => setGrayscale(e.target.checked)}
                    className="rounded accent-[var(--accent)]"
                  />
                  <span>Schwarz-Weiß / Graustufen drucken</span>
                </label>
              </div>

              <div className="flex items-center gap-2 rounded-xl bg-emerald-50 px-3 py-2 text-[11px] font-medium text-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-300">
                <Check className="h-3.5 w-3.5 shrink-0" />
                <span>
                  Gesamt: {geometry.activeCount * sheetPages} Exemplare auf {sheetPages}{' '}
                  {sheetPages === 1 ? 'Druckblatt' : 'Druckblättern'}
                </span>
              </div>
            </div>

            {/* Right Live Sheet Preview */}
            <div className="flex flex-col items-center justify-center overflow-auto bg-[#e9ecf2] p-6 dark:bg-[#0b0d12]">
              {capturing ? (
                <div className="text-xs font-medium text-slate-500">Bereite 1:1 Vorschau vor…</div>
              ) : !displayImageUrl ? (
                <div className="text-xs font-medium text-slate-500">Keine Vorschau verfügbar.</div>
              ) : (
                <div className="space-y-3 text-center">
                  <div className="text-xs font-medium text-slate-600 dark:text-slate-300">
                    Live-Vorschau: {sheet.label} · {geometry.activeCount} Stück verteilt
                  </div>
                  <div
                    style={{
                      width: `${Math.round(sheet.widthMm * previewScale)}px`,
                      height: `${Math.round(sheet.heightMm * previewScale)}px`,
                    }}
                    className="relative mx-auto overflow-hidden bg-white shadow-2xl ring-1 ring-slate-300"
                  >
                    {geometry.placements.map((p) => (
                      <div
                        key={p.index}
                        style={{
                          left: `${p.xMm * previewScale}px`,
                          top: `${p.yMm * previewScale}px`,
                          width: `${p.wMm * previewScale}px`,
                          height: `${p.hMm * previewScale}px`,
                        }}
                        className="absolute"
                      >
                        <img
                          src={displayImageUrl}
                          alt={`Exemplar ${p.index + 1}`}
                          className="h-full w-full object-contain"
                        />
                        {showCutLines && (
                          <div className="pointer-events-none absolute inset-0 border border-dashed border-slate-400" />
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Footer */}
          <div className="flex flex-wrap items-center justify-end gap-2 border-t border-slate-200 px-6 py-4 dark:border-slate-800">
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200"
            >
              Schließen
            </button>
            <button
              type="button"
              onClick={handleExportPdf}
              disabled={exporting || !displayImageUrl}
              className="flex items-center gap-1.5 rounded-xl border border-[var(--accent)] px-4 py-2 text-xs font-semibold text-[var(--accent)] hover:bg-[var(--accent-soft)] disabled:opacity-50"
            >
              <Download className="h-3.5 w-3.5" />
              {exporting
                ? 'Erzeuge PDF…'
                : `Als PDF (${geometry.activeCount}× pro Blatt)`}
            </button>
            <button
              type="button"
              onClick={handleBrowserPrint}
              disabled={printingNow || !displayImageUrl}
              className="flex items-center gap-1.5 rounded-xl bg-[var(--accent)] px-5 py-2 text-xs font-semibold text-white hover:bg-[var(--accent-hover)] disabled:opacity-50"
            >
              <Printer className="h-3.5 w-3.5" />
              {printingNow ? 'Druckdialog öffnet…' : 'Jetzt drucken'}
            </button>
          </div>
        </div>
      </div>

      {/* Print Portal for Browser Print */}
      {printingNow &&
        displayImageUrl &&
        createPortal(
          <div className="print-page-stack block">
            {Array.from({ length: sheetPages }).map((_, pageIdx) => (
              <div
                key={pageIdx}
                style={{
                  width: `${sheet.widthMm}mm`,
                  height: `${sheet.heightMm}mm`,
                }}
                className="print-only-page relative overflow-hidden bg-white"
              >
                {geometry.placements.map((p) => (
                  <div
                    key={p.index}
                    style={{
                      left: `${p.xMm}mm`,
                      top: `${p.yMm}mm`,
                      width: `${p.wMm}mm`,
                      height: `${p.hMm}mm`,
                    }}
                    className="absolute"
                  >
                    <img
                      src={displayImageUrl}
                      alt=""
                      className="h-full w-full object-contain"
                    />
                    {showCutLines && (
                      <div className="pointer-events-none absolute inset-0 border border-dashed border-slate-400" />
                    )}
                  </div>
                ))}
              </div>
            ))}
          </div>,
          document.body
        )}
    </>
  );
};
