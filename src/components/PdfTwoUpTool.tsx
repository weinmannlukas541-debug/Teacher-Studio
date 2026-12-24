import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import * as pdfjsLib from 'pdfjs-dist';
import pdfWorkerUrl from 'pdfjs-dist/build/pdf.worker.min.mjs?url';
import { PDFDocument, rgb, StandardFonts } from 'pdf-lib';
import {
  FileUp,
  ImagePlus,
  Download,
  Printer,
  Trash2,
  ArrowLeft,
  ArrowRight,
  Columns2,
  FileText,
  Copy,
  RotateCcw,
  Loader2,
  CheckCircle2,
  AlertCircle,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';

pdfjsLib.GlobalWorkerOptions.workerSrc = pdfWorkerUrl;

// Exact ISO sizes in PDF points (1 pt = 1/72 inch, 1 mm = 2.83464567 pt)
const MM_TO_PT = 72 / 25.4;
const A4_W = 210 * MM_TO_PT; // 595.28
const A4_H = 297 * MM_TO_PT; // 841.89
const A5_W = 148.5 * MM_TO_PT; // 420.94
const A5_H = 210 * MM_TO_PT; // 595.28
const SHEETS_PER_VIEW = 10;

type OutputMode = 'twoUpA4' | 'singleA4' | 'singleA5';

interface SourceItem {
  id: string;
  kind: 'pdf' | 'image';
  fileName: string;
  pageIndex: number; // 0-based for pdf, 0 for image
  totalPdfPages?: number;
  pdfDocId?: string;
  imageMime?: 'image/png' | 'image/jpeg';
  thumbUrl: string;
  aspectRatio: number; // width / height
}

interface PdfTwoUpToolProps {
  onBack?: () => void;
  backLabel?: string;
  inkSaver?: boolean;
  embedded?: boolean;
}

async function normalizeImageToEmbeddable(file: File): Promise<{
  bytes: Uint8Array;
  dataUrl: string;
  mime: 'image/png' | 'image/jpeg';
  width: number;
  height: number;
}> {
  const rawUrl = await new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result || ''));
    reader.onerror = () => reject(new Error('Bild konnte nicht gelesen werden.'));
    reader.readAsDataURL(file);
  });

  const img = await new Promise<HTMLImageElement>((resolve, reject) => {
    const el = new Image();
    el.onload = () => resolve(el);
    el.onerror = () => reject(new Error('Bild konnte nicht geladen werden.'));
    el.src = rawUrl;
  });

  const maxDim = 2000;
  const scale = Math.max(img.width, img.height) > maxDim ? maxDim / Math.max(img.width, img.height) : 1;
  const w = Math.max(1, Math.round(img.width * scale));
  const h = Math.max(1, Math.round(img.height * scale));
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Canvas nicht verfügbar.');

  const isPng = file.type === 'image/png';
  if (!isPng) {
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, w, h);
  }
  ctx.drawImage(img, 0, 0, w, h);

  const mime: 'image/png' | 'image/jpeg' = isPng ? 'image/png' : 'image/jpeg';
  const dataUrl = canvas.toDataURL(mime, 0.86);
  const blob = await new Promise<Blob>((resolve, reject) =>
    canvas.toBlob((b) => (b ? resolve(b) : reject(new Error('Bild-Konvertierung fehlgeschlagen.'))), mime, 0.88)
  );
  const buf = await blob.arrayBuffer();
  return { bytes: new Uint8Array(buf), dataUrl, mime, width: w, height: h };
}

async function renderPdfPageToJpegBytes(
  pdfDoc: pdfjsLib.PDFDocumentProxy,
  pageNumber1Based: number,
  targetScale = 1.65,
  quality = 0.84
): Promise<{ bytes: Uint8Array; width: number; height: number }> {
  const page = await pdfDoc.getPage(pageNumber1Based);
  const vpBase = page.getViewport({ scale: 1 });
  // Keep very large pages under ~2200px to stay memory-safe on 300-page PDFs
  const maxSide = Math.max(vpBase.width, vpBase.height, 1);
  const clampedScale = Math.min(targetScale, 2000 / maxSide);
  const viewport = page.getViewport({ scale: Math.max(0.5, clampedScale) });

  const canvas = document.createElement('canvas');
  canvas.width = Math.max(1, Math.round(viewport.width));
  canvas.height = Math.max(1, Math.round(viewport.height));
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Canvas nicht verfügbar.');

  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  await page.render({ canvasContext: ctx, canvas, viewport }).promise;

  const blob = await new Promise<Blob>((resolve, reject) =>
    canvas.toBlob((b) => (b ? resolve(b) : reject(new Error('Canvas-Export fehlgeschlagen.'))), 'image/jpeg', quality)
  );
  const buf = await blob.arrayBuffer();
  // Explicitly release canvas GPU/RAM buffer for huge PDFs
  canvas.width = 0;
  canvas.height = 0;
  return { bytes: new Uint8Array(buf), width: vpBase.width, height: vpBase.height };
}

function drawDashedVerticalLine(
  page: ReturnType<PDFDocument['addPage']>,
  x: number,
  yStart: number,
  yEnd: number
) {
  const dash = 5;
  const gap = 4;
  for (let y = yStart; y < yEnd; y += dash + gap) {
    page.drawLine({
      start: { x, y },
      end: { x, y: Math.min(y + dash, yEnd) },
      thickness: 0.6,
      color: rgb(0.58, 0.64, 0.72),
    });
  }
}

export const PdfTwoUpTool: React.FC<PdfTwoUpToolProps> = ({
  onBack,
  backLabel = 'Zurück',
  inkSaver = false,
  embedded = false,
}) => {
  const [items, setItems] = useState<SourceItem[]>([]);
  const [mode, setMode] = useState<OutputMode>('twoUpA4');
  const [marginMm, setMarginMm] = useState<number>(4);
  const [showCutLine, setShowCutLine] = useState(true);
  const [showPageFrame, setShowPageFrame] = useState(false);
  const [showSheetNumber, setShowSheetNumber] = useState(false);
  const [sheetViewPage, setSheetViewPage] = useState(0);
  const [sidebarShowAll, setSidebarShowAll] = useState(false);
  const [progress, setProgress] = useState<{ label: string; current: number; total: number } | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isExporting, setIsExporting] = useState(false);
  const [isPrinting, setIsPrinting] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const [statusMessage, setStatusMessage] = useState<{ kind: 'ok' | 'err'; text: string } | null>(null);

  // Keep pristine raw bytes in refs (never detached by pdf.js when we always pass .slice())
  const pdfBytesRef = useRef<Record<string, Uint8Array>>({});
  const imageBytesRef = useRef<Record<string, Uint8Array>>({});
  const pdfInputRef = useRef<HTMLInputElement | null>(null);
  const imgInputRef = useRef<HTMLInputElement | null>(null);

  const showToast = useCallback((kind: 'ok' | 'err', text: string) => {
    setStatusMessage({ kind, text });
    window.setTimeout(() => {
      setStatusMessage((prev) => (prev?.text === text ? null : prev));
    }, 6000);
  }, []);

  // Build clean sheets array for preview
  const sheets = useMemo(() => {
    if (mode === 'twoUpA4') {
      const pairs: (SourceItem | null)[][] = [];
      for (let i = 0; i < items.length; i += 2) {
        pairs.push([items[i], items[i + 1] || null]);
      }
      return pairs;
    }
    return items.map((item) => [item]);
  }, [items, mode]);

  const totalViewPages = Math.max(1, Math.ceil(sheets.length / SHEETS_PER_VIEW));
  const safeViewPage = Math.min(sheetViewPage, totalViewPages - 1);
  const visibleSheets = useMemo(() => {
    const start = safeViewPage * SHEETS_PER_VIEW;
    return sheets.slice(start, start + SHEETS_PER_VIEW).map((pair, localIdx) => ({
      pair,
      sheetIdx: start + localIdx,
    }));
  }, [sheets, safeViewPage]);

  // Process dropped/selected files with compact thumbnails & live progress
  const ingestFiles = useCallback(
    async (fileList: File[]) => {
      if (!fileList.length) return;
      setIsLoading(true);
      setStatusMessage(null);
      const added: SourceItem[] = [];
      let failedCount = 0;

      for (const file of fileList) {
        const lower = file.name.toLowerCase();
        const isPdf = file.type === 'application/pdf' || lower.endsWith('.pdf');
        const isImg =
          file.type.startsWith('image/') ||
          /\.(png|jpe?g|webp|gif|bmp)$/i.test(lower);

        try {
          if (isPdf) {
            const raw = new Uint8Array(await file.arrayBuffer());
            const pdfDocId = `pdf-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
            pdfBytesRef.current[pdfDocId] = raw.slice(0);

            const loadingTask = pdfjsLib.getDocument({ data: raw.slice(0) });
            const pdfDoc = await loadingTask.promise;
            const total = pdfDoc.numPages;

            // Keep thumbnail resolution compact for large PDFs (200–400 pages) so browser RAM stays low
            const thumbMaxWidth = total > 80 ? 360 : 540;

            for (let p = 1; p <= total; p++) {
              if (p === 1 || p % 4 === 0 || p === total) {
                setProgress({
                  label: `Lese „${file.name}“`,
                  current: p,
                  total,
                });
              }
              const page = await pdfDoc.getPage(p);
              const vpBase = page.getViewport({ scale: 1 });
              const scale = Math.min(1.0, thumbMaxWidth / Math.max(vpBase.width, 1));
              const viewport = page.getViewport({ scale });
              const canvas = document.createElement('canvas');
              canvas.width = Math.max(1, Math.round(viewport.width));
              canvas.height = Math.max(1, Math.round(viewport.height));
              const ctx = canvas.getContext('2d');
              if (ctx) {
                ctx.fillStyle = '#ffffff';
                ctx.fillRect(0, 0, canvas.width, canvas.height);
                await page.render({ canvasContext: ctx, canvas, viewport }).promise;
              }
              added.push({
                id: `${pdfDocId}-p${p}-${Math.random().toString(36).slice(2, 6)}`,
                kind: 'pdf',
                fileName: file.name,
                pageIndex: p - 1,
                totalPdfPages: total,
                pdfDocId,
                thumbUrl: canvas.toDataURL('image/jpeg', total > 80 ? 0.68 : 0.8),
                aspectRatio: vpBase.width / Math.max(vpBase.height, 1),
              });
              canvas.width = 0;
              canvas.height = 0;
              // Yield briefly every 15 pages so UI stays responsive on 300+ page PDFs
              if (p % 15 === 0) {
                await new Promise((r) => window.setTimeout(r, 0));
              }
            }
            await loadingTask.destroy();
          } else if (isImg) {
            setProgress({ label: `Lade Bild „${file.name}“`, current: 1, total: 1 });
            const norm = await normalizeImageToEmbeddable(file);
            const id = `img-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
            imageBytesRef.current[id] = norm.bytes;
            added.push({
              id,
              kind: 'image',
              fileName: file.name,
              pageIndex: 0,
              imageMime: norm.mime,
              thumbUrl: norm.dataUrl,
              aspectRatio: norm.width / Math.max(norm.height, 1),
            });
          } else {
            failedCount++;
          }
        } catch (err) {
          console.error('Fehler beim Laden:', err);
          failedCount++;
        }
      }

      if (added.length) {
        setItems((prev) => [...prev, ...added]);
        setSheetViewPage(0);
        const totalPagesNow = items.length + added.length;
        const sheetCount = mode === 'twoUpA4' ? Math.ceil(totalPagesNow / 2) : totalPagesNow;
        showToast(
          'ok',
          `${added.length} Seite${added.length === 1 ? '' : 'n'} geladen → automatisch auf ${sheetCount} Blatt (einseitig) verteilt.`
        );
      } else if (failedCount > 0) {
        showToast('err', 'Datei konnte nicht gelesen werden. Bitte eine gültige PDF- oder Bilddatei wählen.');
      }
      setProgress(null);
      setIsLoading(false);
    },
    [items.length, mode, showToast]
  );

  /**
   * Bulletproof PDF builder:
   * 1. Tries fast lossless vector embedding via pdf-lib (`embedPage`).
   * 2. If a source PDF fails to parse in pdf-lib (encryption, XRef/object stream quirks,
   *    missing /Contents on blank pages, DB InfraGO Signalbuch etc.) OR if any individual
   *    page fails `embedPage`, seamlessly falls back to rendering via pdfjs-dist (which
   *    already succeeded on upload!) and embeds a crisp JPEG page into the output PDF.
   */
  const buildOutputPdfBytes = useCallback(async (): Promise<{
    bytes: Uint8Array;
    usedRasterFallback: boolean;
    rasterPagesCount: number;
  }> => {
    const outDoc = await PDFDocument.create();
    const font = showSheetNumber ? await outDoc.embedFont(StandardFonts.Helvetica) : null;
    const marginPt = marginMm * MM_TO_PT;

    const srcPdfLibDocs: Record<string, PDFDocument | null> = {};
    const srcPdfJsDocs: Record<string, { task: ReturnType<typeof pdfjsLib.getDocument>; doc: pdfjsLib.PDFDocumentProxy }> = {};

    let usedRasterFallback = false;
    let rasterPagesCount = 0;

    const getPdfJsDoc = async (pdfDocId: string) => {
      if (!srcPdfJsDocs[pdfDocId]) {
        const raw = pdfBytesRef.current[pdfDocId];
        if (!raw) throw new Error('PDF-Quelldaten fehlen.');
        const task = pdfjsLib.getDocument({ data: raw.slice(0) });
        const doc = await task.promise;
        srcPdfJsDocs[pdfDocId] = { task, doc };
      }
      return srcPdfJsDocs[pdfDocId].doc;
    };

    const getPdfLibDoc = async (pdfDocId: string): Promise<PDFDocument | null> => {
      if (pdfDocId in srcPdfLibDocs) return srcPdfLibDocs[pdfDocId];
      const raw = pdfBytesRef.current[pdfDocId];
      if (!raw) return null;
      try {
        const doc = await PDFDocument.load(raw.slice(0), {
          ignoreEncryption: true,
          updateMetadata: false,
        });
        srcPdfLibDocs[pdfDocId] = doc;
        return doc;
      } catch (err) {
        console.warn('pdf-lib konnte Quelldatei nicht direkt parsen, wechsle auf sicheren Raster-Modus:', err);
        srcPdfLibDocs[pdfDocId] = null;
        return null;
      }
    };

    type Drawable =
      | { kind: 'page'; embedded: Awaited<ReturnType<PDFDocument['embedPage']>>; width: number; height: number }
      | { kind: 'image'; embedded: Awaited<ReturnType<PDFDocument['embedJpg']>>; width: number; height: number }
      | { kind: 'blank'; width: number; height: number };

    const getDrawable = async (item: SourceItem): Promise<Drawable> => {
      if (item.kind === 'image') {
        const rawImg = imageBytesRef.current[item.id];
        if (!rawImg) throw new Error(`Bilddaten fehlen für ${item.fileName}.`);
        const embedded =
          item.imageMime === 'image/png'
            ? await outDoc.embedPng(rawImg.slice(0))
            : await outDoc.embedJpg(rawImg.slice(0));
        return { kind: 'image', embedded, width: embedded.width, height: embedded.height };
      }

      if (!item.pdfDocId) return { kind: 'blank', width: A4_W, height: A4_H };

      // Step 1: Try lossless vector embed via pdf-lib
      const srcDoc = await getPdfLibDoc(item.pdfDocId);
      if (srcDoc) {
        try {
          const srcPage = srcDoc.getPage(item.pageIndex);
          if (srcPage.node.Contents()) {
            const embedded = await outDoc.embedPage(srcPage);
            if (embedded.width > 0 && embedded.height > 0) {
              return { kind: 'page', embedded, width: embedded.width, height: embedded.height };
            }
          }
        } catch (err) {
          console.warn(`Seite ${item.pageIndex + 1} wird über sicheren Raster-Modus eingebettet:`, err);
        }
      }

      // Step 2: Bulletproof fallback via pdfjs-dist (works on encrypted, malformed & 300+ page PDFs!)
      usedRasterFallback = true;
      rasterPagesCount++;
      const jsDoc = await getPdfJsDoc(item.pdfDocId);
      const rendered = await renderPdfPageToJpegBytes(
        jsDoc,
        item.pageIndex + 1,
        items.length > 150 ? 1.45 : 1.75,
        items.length > 150 ? 0.8 : 0.86
      );
      const embedded = await outDoc.embedJpg(rendered.bytes);
      return { kind: 'image', embedded, width: rendered.width, height: rendered.height };
    };

    const drawInSlot = (
      outPage: ReturnType<PDFDocument['addPage']>,
      drawable: Drawable,
      slotX: number,
      slotY: number,
      slotW: number,
      slotH: number
    ) => {
      if (drawable.kind === 'blank') {
        if (showPageFrame) {
          outPage.drawRectangle({
            x: slotX + marginPt,
            y: slotY + marginPt,
            width: Math.max(1, slotW - 2 * marginPt),
            height: Math.max(1, slotH - 2 * marginPt),
            borderColor: rgb(0.75, 0.78, 0.82),
            borderWidth: 0.4,
          });
        }
        return;
      }

      const innerW = Math.max(1, slotW - 2 * marginPt);
      const innerH = Math.max(1, slotH - 2 * marginPt);
      const scale = Math.min(innerW / Math.max(drawable.width, 1), innerH / Math.max(drawable.height, 1));
      const drawW = drawable.width * scale;
      const drawH = drawable.height * scale;
      const x = slotX + (slotW - drawW) / 2;
      const y = slotY + (slotH - drawH) / 2;

      if (drawable.kind === 'page') {
        outPage.drawPage(drawable.embedded, { x, y, width: drawW, height: drawH });
      } else {
        outPage.drawImage(drawable.embedded, { x, y, width: drawW, height: drawH });
      }

      if (showPageFrame) {
        outPage.drawRectangle({
          x: x - 0.5,
          y: y - 0.5,
          width: drawW + 1,
          height: drawH + 1,
          borderColor: rgb(0.55, 0.6, 0.68),
          borderWidth: 0.6,
        });
      }
    };

    try {
      if (mode === 'twoUpA4') {
        const sheetW = A4_H; // 297 mm (A4 landscape)
        const sheetH = A4_W; // 210 mm
        const halfW = sheetW / 2; // 148.5 mm = exact A5 portrait width
        const totalSheets = Math.ceil(items.length / 2);

        for (let i = 0; i < items.length; i += 2) {
          const sheetNum = Math.floor(i / 2) + 1;
          if (sheetNum === 1 || sheetNum % 3 === 0 || sheetNum === totalSheets) {
            setProgress({
              label: usedRasterFallback ? 'Erstelle PDF (Sicherer Modus)' : 'Erstelle PDF (2× A5 auf A4)',
              current: sheetNum,
              total: totalSheets,
            });
            await new Promise((r) => window.setTimeout(r, 0));
          }

          const outPage = outDoc.addPage([sheetW, sheetH]);
          const leftDrawable = await getDrawable(items[i]);
          drawInSlot(outPage, leftDrawable, 0, 0, halfW, sheetH);

          if (items[i + 1]) {
            const rightDrawable = await getDrawable(items[i + 1]);
            drawInSlot(outPage, rightDrawable, halfW, 0, halfW, sheetH);
          }

          if (showCutLine) {
            drawDashedVerticalLine(outPage, halfW, 10, sheetH - 10);
          }

          if (font) {
            outPage.drawText(`Blatt ${sheetNum}`, {
              x: sheetW - 44,
              y: 6,
              size: 7,
              font,
              color: rgb(0.45, 0.5, 0.58),
            });
          }
        }
      } else {
        const pageW = mode === 'singleA5' ? A5_W : A4_W;
        const pageH = mode === 'singleA5' ? A5_H : A4_H;

        for (let i = 0; i < items.length; i++) {
          if (i === 0 || (i + 1) % 5 === 0 || i + 1 === items.length) {
            setProgress({
              label: usedRasterFallback ? 'Erstelle PDF (Sicherer Modus)' : 'Erstelle PDF',
              current: i + 1,
              total: items.length,
            });
            await new Promise((r) => window.setTimeout(r, 0));
          }

          const outPage = outDoc.addPage([pageW, pageH]);
          const drawable = await getDrawable(items[i]);
          drawInSlot(outPage, drawable, 0, 0, pageW, pageH);
          if (font) {
            outPage.drawText(`${i + 1} / ${items.length}`, {
              x: pageW / 2 - 12,
              y: 6,
              size: 7,
              font,
              color: rgb(0.45, 0.5, 0.58),
            });
          }
        }
      }

      setProgress({ label: 'Speichere fertiges PDF …', current: 1, total: 1 });
      await new Promise((r) => window.setTimeout(r, 0));

      let savedBytes: Uint8Array;
      try {
        savedBytes = await outDoc.save({ useObjectStreams: true });
      } catch {
        savedBytes = await outDoc.save({ useObjectStreams: false });
      }
      return { bytes: savedBytes, usedRasterFallback, rasterPagesCount };
    } finally {
      for (const entry of Object.values(srcPdfJsDocs)) {
        try {
          await entry.task.destroy();
        } catch {
          // ignore cleanup error
        }
      }
    }
  }, [items, marginMm, mode, showCutLine, showPageFrame, showSheetNumber]);

  const handleDownloadPdf = async () => {
    if (!items.length) return;
    setIsExporting(true);
    setStatusMessage(null);
    try {
      const { bytes, usedRasterFallback, rasterPagesCount } = await buildOutputPdfBytes();
      const blob = new Blob(
        [bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength) as ArrayBuffer],
        { type: 'application/pdf' }
      );
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      const suffix = mode === 'twoUpA4' ? '2xA5-auf-A4-quer' : mode === 'singleA5' ? 'A5' : 'A4';
      const baseName = items[0].fileName.replace(/\.[^.]+$/, '') || 'dokument';
      a.href = url;
      a.download = `${baseName}_${suffix}.pdf`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      window.setTimeout(() => URL.revokeObjectURL(url), 10000);
      showToast(
        'ok',
        usedRasterFallback
          ? `Fertiges PDF heruntergeladen (${sheets.length} Blatt, einseitig – ${rasterPagesCount} Seite${rasterPagesCount === 1 ? '' : 'n'} automatisch kompatibel eingebettet).`
          : `Fertiges PDF heruntergeladen (${sheets.length} Blatt, verlustfrei & kein Duplex).`
      );
    } catch (err) {
      console.error('PDF-Export fehlgeschlagen:', err);
      const detail = err instanceof Error ? err.message : String(err);
      showToast('err', `PDF-Erstellung fehlgeschlagen: ${detail}`);
    } finally {
      setProgress(null);
      setIsExporting(false);
    }
  };

  // Memory-safe JPEG direct printing via hidden iframe
  const handlePrintDirect = async () => {
    if (!items.length) return;
    setIsPrinting(true);
    setStatusMessage(null);
    try {
      const { bytes } = await buildOutputPdfBytes();
      const loadingTask = pdfjsLib.getDocument({ data: bytes.slice(0) });
      const pdfDoc = await loadingTask.promise;
      const sheetUrls: string[] = [];
      const total = pdfDoc.numPages;

      // Use compressed JPEG at balanced resolution so even 100+ sheets stay within browser RAM
      const printScale = total > 60 ? 1.5 : 1.9;
      for (let p = 1; p <= total; p++) {
        if (p === 1 || p % 3 === 0 || p === total) {
          setProgress({ label: 'Bereite Druckseiten vor', current: p, total });
          await new Promise((r) => window.setTimeout(r, 0));
        }
        const rendered = await renderPdfPageToJpegBytes(pdfDoc, p, printScale, total > 60 ? 0.8 : 0.88);
        const b64 = URL.createObjectURL(
          new Blob(
            [rendered.bytes.buffer.slice(rendered.bytes.byteOffset, rendered.bytes.byteOffset + rendered.bytes.byteLength) as ArrayBuffer],
            { type: 'image/jpeg' }
          )
        );
        sheetUrls.push(b64);
      }
      await loadingTask.destroy();

      const pageSizeCss =
        mode === 'twoUpA4' ? 'A4 landscape' : mode === 'singleA5' ? 'A5 portrait' : 'A4 portrait';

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
      doc.write(`<!doctype html><html lang="de"><head><meta charset="utf-8"/><title>Drucken – ${mode === 'twoUpA4' ? '2× A5 auf A4 quer' : mode}</title>
<style>
  @page { size: ${pageSizeCss}; margin: 0; }
  * { box-sizing: border-box; }
  html, body { margin: 0; padding: 0; background: #fff; }
  .sheet { width: ${mode === 'twoUpA4' ? '297mm' : mode === 'singleA5' ? '148.5mm' : '210mm'}; height: ${mode === 'twoUpA4' ? '210mm' : mode === 'singleA5' ? '210mm' : '297mm'}; page-break-after: always; overflow: hidden; display: flex; align-items: center; justify-content: center; }
  .sheet:last-child { page-break-after: auto; }
  .sheet img { width: 100%; height: 100%; object-fit: contain; display: block; ${inkSaver ? 'filter: grayscale(100%) contrast(1.1);' : ''} }
</style></head><body>${sheetUrls.map((u) => `<div class="sheet"><img src="${u}" /></div>`).join('')}</body></html>`);
      doc.close();
      window.setTimeout(() => {
        try {
          iframe.contentWindow?.focus();
          iframe.contentWindow?.print();
        } finally {
          window.setTimeout(() => {
            sheetUrls.forEach((u) => URL.revokeObjectURL(u));
            if (document.body.contains(iframe)) document.body.removeChild(iframe);
          }, 15000);
        }
      }, total > 50 ? 600 : 300);
    } catch (err) {
      console.error('Direktdruck fehlgeschlagen:', err);
      showToast('err', 'Direktdruck war zu groß – bitte „PDF herunterladen“ nutzen und direkt aus dem PDF-Viewer drucken.');
    } finally {
      setProgress(null);
      setIsPrinting(false);
    }
  };

  useEffect(() => {
    const prevent = (e: DragEvent) => e.preventDefault();
    window.addEventListener('dragover', prevent);
    window.addEventListener('drop', prevent);
    return () => {
      window.removeEventListener('dragover', prevent);
      window.removeEventListener('drop', prevent);
    };
  }, []);

  const moveItem = (index: number, delta: -1 | 1) => {
    setItems((prev) => {
      const target = index + delta;
      if (target < 0 || target >= prev.length) return prev;
      const copy = [...prev];
      [copy[index], copy[target]] = [copy[target], copy[index]];
      return copy;
    });
  };

  const duplicateItem = (index: number) => {
    setItems((prev) => {
      const src = prev[index];
      const newId = `${src.id}-copy-${Date.now()}`;
      if (src.kind === 'image' && imageBytesRef.current[src.id]) {
        imageBytesRef.current[newId] = imageBytesRef.current[src.id].slice(0);
      }
      const copy = [...prev];
      copy.splice(index + 1, 0, { ...src, id: newId });
      return copy;
    });
  };

  const removeItem = (index: number) => {
    setItems((prev) => prev.filter((_, i) => i !== index));
  };

  const clearAll = () => {
    setItems([]);
    setSheetViewPage(0);
    setSidebarShowAll(false);
    pdfBytesRef.current = {};
    imageBytesRef.current = {};
    setStatusMessage(null);
    setProgress(null);
  };

  const sidebarItems = sidebarShowAll || items.length <= 40 ? items : items.slice(0, 40);
  const progressPct = progress ? Math.round((progress.current / Math.max(1, progress.total)) * 100) : 0;

  return (
    <div className={embedded ? 'flex h-full flex-col overflow-hidden' : 'mx-auto max-w-6xl px-6 py-6'}>
      {/* Hidden inputs */}
      <input
        ref={pdfInputRef}
        type="file"
        accept="application/pdf,.pdf"
        multiple
        onChange={(e) => {
          const list = Array.from(e.target.files || []);
          e.target.value = '';
          void ingestFiles(list);
        }}
        className="hidden"
      />
      <input
        ref={imgInputRef}
        type="file"
        accept="image/*"
        multiple
        onChange={(e) => {
          const list = Array.from(e.target.files || []);
          e.target.value = '';
          void ingestFiles(list);
        }}
        className="hidden"
      />

      {/* Header */}
      <div className={`flex flex-wrap items-center justify-between gap-3 ${embedded ? 'border-b border-slate-200 bg-white px-5 py-3 dark:border-slate-800 dark:bg-[#141720]' : 'mb-5'}`}>
        <div className="flex items-center gap-3">
          {onBack && (
            <button
              type="button"
              onClick={onBack}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
            >
              <ArrowLeft className="h-3.5 w-3.5" /> {backLabel}
            </button>
          )}
          <div>
            <h1 className="font-display flex items-center gap-2 text-lg font-bold tracking-tight text-slate-900 sm:text-xl dark:text-white">
              <Columns2 className="h-5 w-5 text-[var(--accent)]" />
              PDF → 2× A5 auf A4 (kein Duplex)
            </h1>
            <p className="text-xs text-slate-500">
              Auch für große PDFs (200–400+ Seiten): automatisch paarweise nebeneinander auf A4-Querformat (einseitig, A5-Größe).
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => pdfInputRef.current?.click()}
            disabled={isLoading || isExporting || isPrinting}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-800 hover:bg-slate-50 disabled:opacity-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
          >
            <FileUp className="h-3.5 w-3.5 text-[var(--accent)]" /> PDF wählen
          </button>
          <button
            type="button"
            onClick={() => imgInputRef.current?.click()}
            disabled={isLoading || isExporting || isPrinting}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-800 hover:bg-slate-50 disabled:opacity-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
          >
            <ImagePlus className="h-3.5 w-3.5 text-[var(--accent)]" /> Fotos dazu
          </button>
          {items.length > 0 && (
            <>
              <button
                type="button"
                onClick={handleDownloadPdf}
                disabled={isExporting || isPrinting || isLoading}
                className="inline-flex items-center gap-1.5 rounded-xl bg-[var(--accent)] px-3.5 py-2 text-xs font-semibold text-white hover:bg-[var(--accent-hover)] disabled:opacity-50"
              >
                {isExporting ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Download className="h-3.5 w-3.5" />}
                PDF herunterladen
              </button>
              <button
                type="button"
                onClick={handlePrintDirect}
                disabled={isPrinting || isExporting || isLoading}
                className="inline-flex items-center gap-1.5 rounded-xl bg-slate-900 px-3.5 py-2 text-xs font-semibold text-white hover:bg-slate-800 disabled:opacity-50 dark:bg-white dark:text-slate-900"
              >
                {isPrinting ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Printer className="h-3.5 w-3.5" />}
                Drucken
              </button>
            </>
          )}
        </div>
      </div>

      {/* Progress Bar */}
      {progress && (
        <div className="border-b border-slate-200 bg-slate-50 px-5 py-2.5 dark:border-slate-800 dark:bg-slate-900">
          <div className="mb-1 flex items-center justify-between text-xs font-medium text-slate-700 dark:text-slate-200">
            <span className="inline-flex items-center gap-2">
              <Loader2 className="h-3.5 w-3.5 animate-spin text-[var(--accent)]" />
              {progress.label}
            </span>
            <span className="font-mono-tabular">
              {progress.current} / {progress.total} ({progressPct}%)
            </span>
          </div>
          <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800">
            <div
              className="h-full rounded-full bg-[var(--accent)] transition-all duration-150"
              style={{ width: `${progressPct}%` }}
            />
          </div>
        </div>
      )}

      {/* Main Content */}
      <div className={embedded ? 'flex min-h-0 flex-1 flex-col overflow-hidden lg:flex-row' : 'space-y-5'}>
        {/* Controls Sidebar */}
        <div
          className={
            embedded
              ? 'w-full shrink-0 space-y-4 overflow-y-auto border-b border-slate-200 bg-white p-4 lg:w-72 lg:border-b-0 lg:border-r dark:border-slate-800 dark:bg-[#141720]'
              : 'rounded-2xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-[#141720]'
          }
        >
          <div className={embedded ? 'space-y-4' : 'flex flex-wrap items-center justify-between gap-4'}>
            <div>
              <label className="mb-1.5 block text-[11px] font-bold uppercase tracking-wider text-slate-500">
                Ausgabe-Format
              </label>
              <div className="inline-flex flex-wrap gap-1 rounded-xl border border-slate-200 p-0.5 text-xs font-semibold dark:border-slate-700">
                {([
                  { id: 'twoUpA4', label: '2× A5 auf A4 (Quer)' },
                  { id: 'singleA4', label: '1× A4' },
                  { id: 'singleA5', label: '1× A5' },
                ] as const).map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => {
                      setMode(opt.id);
                      setSheetViewPage(0);
                    }}
                    className={`rounded-lg px-2.5 py-1.5 transition-colors whitespace-nowrap ${
                      mode === opt.id
                        ? 'bg-[var(--accent)] text-white'
                        : 'text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>

            <div className={`flex flex-wrap items-center gap-3 text-xs text-slate-700 dark:text-slate-300 ${embedded ? 'flex-col items-start gap-2' : ''}`}>
              <label className="flex items-center gap-2 font-medium">
                <span>Rand:</span>
                <select
                  value={marginMm}
                  onChange={(e) => setMarginMm(Number(e.target.value))}
                  className="rounded-lg border border-slate-200 bg-white px-2 py-1 text-xs dark:border-slate-700 dark:bg-slate-900"
                >
                  <option value={0}>0 mm (randlos)</option>
                  <option value={4}>4 mm (empfohlen)</option>
                  <option value={8}>8 mm (breiter)</option>
                </select>
              </label>
              {mode === 'twoUpA4' && (
                <label className="inline-flex items-center gap-1.5 font-medium">
                  <input
                    type="checkbox"
                    checked={showCutLine}
                    onChange={(e) => setShowCutLine(e.target.checked)}
                    className="h-3.5 w-3.5 accent-[var(--accent)]"
                  />
                  Schnitt-/Trennlinie in der Mitte
                </label>
              )}
              <label className="inline-flex items-center gap-1.5 font-medium">
                <input
                  type="checkbox"
                  checked={showPageFrame}
                  onChange={(e) => setShowPageFrame(e.target.checked)}
                  className="h-3.5 w-3.5 accent-[var(--accent)]"
                />
                Feiner Rahmen je Seite
              </label>
              <label className="inline-flex items-center gap-1.5 font-medium">
                <input
                  type="checkbox"
                  checked={showSheetNumber}
                  onChange={(e) => setShowSheetNumber(e.target.checked)}
                  className="h-3.5 w-3.5 accent-[var(--accent)]"
                />
                Blatt-Nummer unten
              </label>
            </div>
          </div>

          {items.length > 0 && (
            <div className="space-y-2">
              <div className="flex items-center justify-between gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs dark:border-slate-700 dark:bg-slate-900">
                <div>
                  <span className="font-bold text-slate-900 dark:text-white">{items.length}</span>{' '}
                  <span className="text-slate-500">Seiten →</span>{' '}
                  <span className="font-bold text-[var(--accent)]">{sheets.length}</span>{' '}
                  <span className="text-slate-500">
                    Blatt ({mode === 'twoUpA4' ? 'A4 quer, einseitig' : mode === 'singleA5' ? 'A5' : 'A4'})
                  </span>
                </div>
                <button
                  type="button"
                  onClick={clearAll}
                  className="inline-flex items-center gap-1 rounded-lg px-2 py-1 text-[11px] font-medium text-slate-500 hover:bg-red-50 hover:text-red-600"
                >
                  <RotateCcw className="h-3 w-3" /> Leeren
                </button>
              </div>
              {items.length >= 60 && (
                <p className="rounded-lg bg-amber-50 px-2.5 py-1.5 text-[11px] leading-snug text-amber-900 dark:bg-amber-950/40 dark:text-amber-200">
                  Großes Dokument ({items.length} Seiten): Am schnellsten und schärfsten ist <strong>PDF herunterladen</strong> und dann direkt aus dem PDF-Viewer drucken.
                </p>
              )}
            </div>
          )}

          {/* Compact paginated sidebar list */}
          {embedded && items.length > 0 && (
            <div className="space-y-1.5">
              <div className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                Seitenreihenfolge ({items.length})
              </div>
              <div className="max-h-72 space-y-1 overflow-y-auto pr-1">
                {sidebarItems.map((item, idx) => (
                  <div
                    key={item.id}
                    className="flex items-center gap-2 rounded-lg border border-slate-200 bg-slate-50 p-1.5 text-[11px] dark:border-slate-700 dark:bg-slate-900"
                  >
                    <img
                      src={item.thumbUrl}
                      alt=""
                      className="h-9 w-7 shrink-0 rounded border border-slate-200 bg-white object-contain"
                    />
                    <div className="min-w-0 flex-1">
                      <div className="truncate font-semibold text-slate-800 dark:text-slate-100">
                        S. {idx + 1} · {item.fileName}
                      </div>
                      <div className="text-[10px] text-slate-400">
                        {item.kind === 'pdf' ? `PDF-Seite ${item.pageIndex + 1}` : 'Foto'}
                      </div>
                    </div>
                    <div className="flex shrink-0 items-center gap-0.5">
                      <button
                        type="button"
                        disabled={idx === 0}
                        onClick={() => moveItem(idx, -1)}
                        className="rounded p-1 text-slate-400 hover:bg-white hover:text-slate-700 disabled:opacity-25"
                        title="Nach vorne"
                      >
                        <ArrowLeft className="h-3 w-3" />
                      </button>
                      <button
                        type="button"
                        disabled={idx === items.length - 1}
                        onClick={() => moveItem(idx, 1)}
                        className="rounded p-1 text-slate-400 hover:bg-white hover:text-slate-700 disabled:opacity-25"
                        title="Nach hinten"
                      >
                        <ArrowRight className="h-3 w-3" />
                      </button>
                      <button
                        type="button"
                        onClick={() => duplicateItem(idx)}
                        className="rounded p-1 text-slate-400 hover:bg-white hover:text-slate-700"
                        title="Duplizieren"
                      >
                        <Copy className="h-3 w-3" />
                      </button>
                      <button
                        type="button"
                        onClick={() => removeItem(idx)}
                        className="rounded p-1 text-slate-400 hover:bg-red-50 hover:text-red-600"
                        title="Entfernen"
                      >
                        <Trash2 className="h-3 w-3" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
              {items.length > 40 && (
                <button
                  type="button"
                  onClick={() => setSidebarShowAll((v) => !v)}
                  className="w-full rounded-lg border border-slate-200 py-1.5 text-[11px] font-medium text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300"
                >
                  {sidebarShowAll ? 'Nur erste 40 anzeigen' : `Alle ${items.length} Seiten anzeigen`}
                </button>
              )}
            </div>
          )}
        </div>

        {/* Workspace: Dropzone + Paginated Live Sheet Preview */}
        <div
          onDragOver={(e) => {
            e.preventDefault();
            setIsDragging(true);
          }}
          onDragLeave={() => setIsDragging(false)}
          onDrop={(e) => {
            e.preventDefault();
            setIsDragging(false);
            void ingestFiles(Array.from(e.dataTransfer.files || []));
          }}
          className={`flex-1 overflow-y-auto ${embedded ? 'bg-[#e9ecf2] p-5 dark:bg-[#0b0d12]' : ''}`}
        >
          {statusMessage && (
            <div
              className={`mb-4 flex items-center gap-2 rounded-xl border px-3.5 py-2.5 text-xs font-medium ${
                statusMessage.kind === 'ok'
                  ? 'border-emerald-200 bg-emerald-50 text-emerald-800 dark:border-emerald-800 dark:bg-emerald-950/50 dark:text-emerald-200'
                  : 'border-red-200 bg-red-50 text-red-800 dark:border-red-800 dark:bg-red-950/50 dark:text-red-200'
              }`}
            >
              {statusMessage.kind === 'ok' ? (
                <CheckCircle2 className="h-4 w-4 shrink-0" />
              ) : (
                <AlertCircle className="h-4 w-4 shrink-0" />
              )}
              <span>{statusMessage.text}</span>
            </div>
          )}

          {items.length === 0 ? (
            <div
              onClick={() => pdfInputRef.current?.click()}
              className={`flex min-h-[380px] cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed bg-white p-10 text-center transition-colors dark:bg-[#141720] ${
                isDragging
                  ? 'border-[var(--accent)] bg-[var(--accent-soft)]'
                  : 'border-slate-300 hover:border-[var(--accent)] dark:border-slate-700'
              }`}
            >
              {isLoading ? (
                <>
                  <Loader2 className="mb-3 h-10 w-10 animate-spin text-[var(--accent)]" />
                  <p className="text-sm font-semibold text-slate-800 dark:text-white">
                    Seiten werden eingelesen …
                  </p>
                </>
              ) : (
                <>
                  <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-[var(--accent-soft)] text-[var(--accent)]">
                    <FileUp className="h-7 w-7" />
                  </div>
                  <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white">
                    PDF hier ablegen oder auswählen
                  </h2>
                  <p className="mt-1.5 max-w-md text-xs leading-relaxed text-slate-500">
                    Ziehe dein mehrseitiges PDF (auch 200–400+ Seiten oder mehrere PDFs &amp; Fotos) hier hinein. Alle Seiten werden automatisch paarweise nebeneinander auf <strong>A4-Querformat (2× A5, kein Duplex)</strong> gesetzt.
                  </p>
                  <div className="mt-5 flex flex-wrap justify-center gap-2">
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        pdfInputRef.current?.click();
                      }}
                      className="inline-flex items-center gap-1.5 rounded-xl bg-[var(--accent)] px-4 py-2 text-xs font-semibold text-white hover:bg-[var(--accent-hover)]"
                    >
                      <FileUp className="h-3.5 w-3.5" /> PDF hochladen
                    </button>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        imgInputRef.current?.click();
                      }}
                      className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
                    >
                      <ImagePlus className="h-3.5 w-3.5" /> Fotos hinzufügen
                    </button>
                  </div>
                  <p className="mt-4 text-[11px] text-slate-400">
                    Alles bleibt lokal in deinem Browser – es wird nichts auf einen Server hochgeladen.
                  </p>
                </>
              )}
            </div>
          ) : (
            <div className="space-y-6">
              {/* Sheet pagination bar when > 10 sheets */}
              {totalViewPages > 1 && (
                <div className="mx-auto flex max-w-[920px] flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs dark:border-slate-800 dark:bg-[#141720]">
                  <span className="font-medium text-slate-600 dark:text-slate-300">
                    Vorschau: <strong>Blatt {safeViewPage * SHEETS_PER_VIEW + 1}–{Math.min(sheets.length, (safeViewPage + 1) * SHEETS_PER_VIEW)}</strong> von {sheets.length}
                  </span>
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      disabled={safeViewPage === 0}
                      onClick={() => setSheetViewPage((p) => Math.max(0, p - 1))}
                      className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1 font-medium hover:bg-slate-50 disabled:opacity-35 dark:border-slate-700"
                    >
                      <ChevronLeft className="h-3.5 w-3.5" /> Zurück
                    </button>
                    <span className="font-mono-tabular px-2 text-[11px] font-semibold text-slate-500">
                      {safeViewPage + 1} / {totalViewPages}
                    </span>
                    <button
                      type="button"
                      disabled={safeViewPage >= totalViewPages - 1}
                      onClick={() => setSheetViewPage((p) => Math.min(totalViewPages - 1, p + 1))}
                      className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1 font-medium hover:bg-slate-50 disabled:opacity-35 dark:border-slate-700"
                    >
                      Weiter <ChevronRight className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              )}

              {visibleSheets.map(({ pair, sheetIdx }) => (
                <div key={sheetIdx} className="mx-auto max-w-[920px]">
                  <div className="mb-1.5 flex items-center justify-between text-[11px] font-semibold text-slate-500">
                    <span>
                      Blatt {sheetIdx + 1} von {sheets.length} ·{' '}
                      {mode === 'twoUpA4'
                        ? `A4 Querformat (einseitig) — Seite ${sheetIdx * 2 + 1}${pair[1] ? ` | Seite ${sheetIdx * 2 + 2}` : ' | leer'}`
                        : mode === 'singleA5'
                          ? `A5 Hochformat — Seite ${sheetIdx + 1}`
                          : `A4 Hochformat — Seite ${sheetIdx + 1}`}
                    </span>
                    <span className="font-normal text-slate-400">Kein Duplex</span>
                  </div>

                  <div
                    className={`relative mx-auto overflow-hidden rounded-lg bg-white shadow-lg ${
                      mode === 'twoUpA4'
                        ? 'grid aspect-[297/210] w-full grid-cols-2'
                        : mode === 'singleA5'
                          ? 'aspect-[148.5/210] max-w-[380px]'
                          : 'aspect-[210/297] max-w-[520px]'
                    } ${inkSaver ? 'border-2 border-slate-900' : 'border border-slate-200'}`}
                  >
                    {pair.map((item, slotIdx) => {
                      const globalIndex = mode === 'twoUpA4' ? sheetIdx * 2 + slotIdx : sheetIdx;
                      return (
                        <div
                          key={slotIdx}
                          className="group relative flex h-full w-full items-center justify-center overflow-hidden bg-white"
                          style={{ padding: `${marginMm * 1.4}px` }}
                        >
                          {item ? (
                            <>
                              <img
                                src={item.thumbUrl}
                                alt={`Seite ${globalIndex + 1}`}
                                className={`h-full w-full object-contain ${
                                  showPageFrame ? 'border border-slate-400' : ''
                                } ${inkSaver ? 'grayscale contrast-110' : ''}`}
                              />
                              <div className="no-print absolute top-2 right-2 flex items-center gap-0.5 rounded-lg border border-slate-200 bg-white/95 p-0.5 opacity-0 shadow-sm transition-opacity group-hover:opacity-100">
                                <button
                                  type="button"
                                  disabled={globalIndex === 0}
                                  onClick={() => moveItem(globalIndex, -1)}
                                  className="rounded p-1 text-slate-600 hover:bg-slate-100 disabled:opacity-25"
                                  title="Nach links / vorne"
                                >
                                  <ArrowLeft className="h-3 w-3" />
                                </button>
                                <button
                                  type="button"
                                  disabled={globalIndex === items.length - 1}
                                  onClick={() => moveItem(globalIndex, 1)}
                                  className="rounded p-1 text-slate-600 hover:bg-slate-100 disabled:opacity-25"
                                  title="Nach rechts / hinten"
                                >
                                  <ArrowRight className="h-3 w-3" />
                                </button>
                                <button
                                  type="button"
                                  onClick={() => duplicateItem(globalIndex)}
                                  className="rounded p-1 text-slate-600 hover:bg-slate-100"
                                  title="Seite duplizieren"
                                >
                                  <Copy className="h-3 w-3" />
                                </button>
                                <button
                                  type="button"
                                  onClick={() => removeItem(globalIndex)}
                                  className="rounded p-1 text-red-500 hover:bg-red-50"
                                  title="Seite entfernen"
                                >
                                  <Trash2 className="h-3 w-3" />
                                </button>
                              </div>
                            </>
                          ) : (
                            <div className="flex flex-col items-center justify-center text-center text-slate-300">
                              <FileText className="mb-1.5 h-8 w-8 opacity-40" />
                              <span className="text-[11px] font-medium">Leere rechte Hälfte</span>
                            </div>
                          )}
                        </div>
                      );
                    })}

                    {mode === 'twoUpA4' && showCutLine && (
                      <div className="pointer-events-none absolute inset-y-2 left-1/2 -translate-x-1/2 border-l border-dashed border-slate-400" />
                    )}

                    {showSheetNumber && (
                      <div className="pointer-events-none absolute bottom-1.5 right-3 text-[9px] font-semibold text-slate-400">
                        Blatt {sheetIdx + 1}
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
