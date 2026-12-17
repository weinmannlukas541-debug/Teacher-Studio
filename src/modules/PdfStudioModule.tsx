import React, { useEffect, useRef, useState } from 'react';
import * as pdfjsLib from 'pdfjs-dist';
import pdfWorkerUrl from 'pdfjs-dist/build/pdf.worker.min.mjs?url';
import { PDFDocument, rgb, degrees, StandardFonts } from 'pdf-lib';
import { createWorker } from 'tesseract.js';
import {
  Upload,
  Plus,
  Trash2,
  RotateCw,
  Copy,
  ArrowUp,
  ArrowDown,
  Highlighter,
  Underline,
  Type,
  MessageSquare,
  PenTool,
  Image as ImageIcon,
  FormInput,
  MousePointer,
  ScanText,
  Download,
  Scissors,
  Layers,
  FileText,
  Loader2,
  ArrowLeft,
} from 'lucide-react';
import { DocumentProject, PdfAnnotation, PdfPageItem, PdfProject } from '../types/studio';
import { uid } from '../services/storage';
import { downloadBlob } from '../services/exportService';

pdfjsLib.GlobalWorkerOptions.workerSrc = pdfWorkerUrl;

interface PdfStudioModuleProps {
  pdfs: PdfProject[];
  selectedId?: string;
  onSelectId: (id: string) => void;
  onChangePdfs: (list: PdfProject[]) => void;
  onCreateDocumentFromOcr: (doc: DocumentProject) => void;
}

type PdfTool = 'select' | 'text' | 'highlight' | 'underline' | 'comment' | 'draw' | 'formField' | 'image';

function arrayBufferToBase64(buffer: ArrayBuffer): string {
  const bytes = new Uint8Array(buffer);
  let binary = '';
  const chunkSize = 0x8000;
  for (let i = 0; i < bytes.length; i += chunkSize) {
    binary += String.fromCharCode(...bytes.subarray(i, i + chunkSize));
  }
  return btoa(binary);
}

function base64ToUint8Array(base64: string): Uint8Array {
  const binary = atob(base64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes;
}

function hexToRgbTuple(hex: string): [number, number, number] {
  const clean = hex.replace('#', '');
  if (clean.length !== 6) return [0.1, 0.1, 0.1];
  const r = parseInt(clean.slice(0, 2), 16) / 255;
  const g = parseInt(clean.slice(2, 4), 16) / 255;
  const b = parseInt(clean.slice(4, 6), 16) / 255;
  return [r, g, b];
}

export const PdfStudioModule: React.FC<PdfStudioModuleProps> = ({
  pdfs,
  selectedId,
  onSelectId,
  onChangePdfs,
  onCreateDocumentFromOcr,
}) => {
  const activePdf = selectedId ? pdfs.find((p) => p.id === selectedId) : undefined;
  const [activePageIdx, setActivePageIdx] = useState(0);
  const [tool, setTool] = useState<PdfTool>('select');
  const [drawColor, setDrawColor] = useState('#ef4444');
  const [selectedAnnId, setSelectedAnnId] = useState<string | null>(null);
  const [renderedPages, setRenderedPages] = useState<Record<string, string>>({});
  const [ocrRunning, setOcrRunning] = useState(false);
  const [ocrProgress, setOcrProgress] = useState('');
  const [exporting, setExporting] = useState(false);

  const importPdfRef = useRef<HTMLInputElement | null>(null);
  const mergePdfRef = useRef<HTMLInputElement | null>(null);
  const imageAnnRef = useRef<HTMLInputElement | null>(null);
  const pageContainerRef = useRef<HTMLDivElement | null>(null);
  const activeDrawId = useRef<string | null>(null);

  const updatePdf = (updater: (p: PdfProject) => PdfProject) => {
    if (!activePdf) return;
    const updated = updater({ ...activePdf, updatedAt: new Date().toISOString() });
    onChangePdfs(pdfs.map((p) => (p.id === activePdf.id ? updated : p)));
  };

  // Render PDF pages via pdfjs-dist whenever activePdf pages change
  useEffect(() => {
    if (!activePdf) return;
    let cancelled = false;

    const renderAll = async () => {
      const loadedDocs: Record<string, pdfjsLib.PDFDocumentProxy> = {};
      for (const [fileId, fileObj] of Object.entries(activePdf.originalFiles)) {
        try {
          const bytes = base64ToUint8Array(fileObj.base64);
          const task = pdfjsLib.getDocument({ data: bytes });
          loadedDocs[fileId] = await task.promise;
        } catch (err) {
          console.error('PDF load error:', err);
        }
      }

      const nextRendered: Record<string, string> = {};
      for (const pageItem of activePdf.pages) {
        if (pageItem.sourcePageIndex < 0) {
          nextRendered[pageItem.id] = 'BLANK';
          continue;
        }
        const doc = loadedDocs[pageItem.sourceFileId];
        if (!doc) continue;
        try {
          const page = await doc.getPage(pageItem.sourcePageIndex + 1);
          const viewport = page.getViewport({ scale: 1.5, rotation: pageItem.rotation });
          const canvas = document.createElement('canvas');
          canvas.width = viewport.width;
          canvas.height = viewport.height;
          const ctx = canvas.getContext('2d');
          if (ctx) {
            await page.render({ canvasContext: ctx, viewport, canvas }).promise;
            nextRendered[pageItem.id] = canvas.toDataURL('image/png');
          }
        } catch (err) {
          console.error('Page render error:', err);
        }
      }

      if (!cancelled) setRenderedPages(nextRendered);
    };

    renderAll();
    return () => {
      cancelled = true;
    };
  }, [activePdf?.id, activePdf?.pages]);

  const handleImportPdf = async (e: React.ChangeEvent<HTMLInputElement>, mergeIntoCurrent = false) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const buffer = await file.arrayBuffer();
    const base64 = arrayBufferToBase64(buffer);
    const fileId = uid('file');

    const pdfDoc = await PDFDocument.load(buffer);
    const pageCount = pdfDoc.getPageCount();
    const newPages: PdfPageItem[] = Array.from({ length: pageCount }).map((_, idx) => ({
      id: uid('ppg'),
      sourceFileId: fileId,
      sourcePageIndex: idx,
      rotation: 0,
    }));

    if (mergeIntoCurrent && activePdf) {
      updatePdf((p) => ({
        ...p,
        originalFiles: { ...p.originalFiles, [fileId]: { name: file.name, base64 } },
        pages: [...p.pages, ...newPages],
      }));
    } else {
      const proj: PdfProject = {
        id: uid('pdf'),
        title: file.name.replace(/\.pdf$/i, ''),
        originalFiles: { [fileId]: { name: file.name, base64 } },
        pages: newPages,
        annotations: [],
        ocrTextByPageId: {},
        updatedAt: new Date().toISOString(),
      };
      onChangePdfs([proj, ...pdfs]);
      onSelectId(proj.id);
      setActivePageIdx(0);
    }
    e.target.value = '';
  };

  const createBlankPdfProject = () => {
    const proj: PdfProject = {
      id: uid('pdf'),
      title: 'Neues PDF-Dokument',
      originalFiles: {},
      pages: [{ id: uid('ppg'), sourceFileId: '', sourcePageIndex: -1, rotation: 0, customBg: '#ffffff' }],
      annotations: [],
      ocrTextByPageId: {},
      updatedAt: new Date().toISOString(),
    };
    onChangePdfs([proj, ...pdfs]);
    onSelectId(proj.id);
    setActivePageIdx(0);
  };

  const activePage = activePdf?.pages[activePageIdx];

  const handleCanvasMouseDown = (e: React.MouseEvent) => {
    if (!activePdf || !activePage || !pageContainerRef.current) return;
    if (tool === 'select') {
      setSelectedAnnId(null);
      return;
    }
    const rect = pageContainerRef.current.getBoundingClientRect();
    const xPct = Math.max(0, Math.min(95, ((e.clientX - rect.left) / rect.width) * 100));
    const yPct = Math.max(0, Math.min(95, ((e.clientY - rect.top) / rect.height) * 100));

    if (tool === 'draw') {
      const id = uid('ann');
      const ann: PdfAnnotation = {
        id,
        pageId: activePage.id,
        type: 'draw',
        x: 0,
        y: 0,
        width: 100,
        height: 100,
        content: '',
        color: drawColor,
        points: [{ x: xPct, y: yPct }],
      };
      activeDrawId.current = id;
      updatePdf((p) => ({ ...p, annotations: [...p.annotations, ann] }));

      const onMove = (m: MouseEvent) => {
        if (!pageContainerRef.current || !activeDrawId.current) return;
        const r = pageContainerRef.current.getBoundingClientRect();
        const nx = Math.max(0, Math.min(100, ((m.clientX - r.left) / r.width) * 100));
        const ny = Math.max(0, Math.min(100, ((m.clientY - r.top) / r.height) * 100));
        updatePdf((p) => ({
          ...p,
          annotations: p.annotations.map((a) =>
            a.id === activeDrawId.current ? { ...a, points: [...(a.points || []), { x: nx, y: ny }] } : a
          ),
        }));
      };
      const onUp = () => {
        activeDrawId.current = null;
        window.removeEventListener('mousemove', onMove);
        window.removeEventListener('mouseup', onUp);
      };
      window.addEventListener('mousemove', onMove);
      window.addEventListener('mouseup', onUp);
      return;
    }

    if (tool === 'image') {
      imageAnnRef.current?.click();
      return;
    }

    const ann: PdfAnnotation = {
      id: uid('ann'),
      pageId: activePage.id,
      type: tool,
      x: xPct,
      y: yPct,
      width: tool === 'comment' ? 4 : tool === 'highlight' || tool === 'underline' ? 28 : 26,
      height: tool === 'comment' ? 4 : tool === 'underline' ? 2 : tool === 'highlight' ? 4 : 7,
      content:
        tool === 'text'
          ? 'Text eingeben…'
          : tool === 'comment'
          ? 'Notiz / Korrekturhinweis…'
          : tool === 'formField'
          ? 'Formulareintrag'
          : '',
      color: tool === 'highlight' ? '#fde047' : drawColor,
      fontSize: 13,
    };
    updatePdf((p) => ({ ...p, annotations: [...p.annotations, ann] }));
    setSelectedAnnId(ann.id);
    setTool('select');
  };

  const runOcrOnCurrentPage = async () => {
    if (!activePdf || !activePage) return;
    const imgUrl = renderedPages[activePage.id];
    if (!imgUrl || imgUrl === 'BLANK') {
      updatePdf((p) => ({
        ...p,
        ocrTextByPageId: { ...p.ocrTextByPageId, [activePage.id]: 'Leere Seite — kein Text zum Erkennen.' },
      }));
      return;
    }
    setOcrRunning(true);
    setOcrProgress('OCR-Engine wird gestartet…');
    try {
      const worker = await createWorker('deu', undefined, {
        logger: (m) => {
          if (m.status === 'recognizing text') {
            setOcrProgress(`Texterkennung: ${Math.round((m.progress || 0) * 100)}%`);
          }
        },
      });
      const ret = await worker.recognize(imgUrl);
      await worker.terminate();
      updatePdf((p) => ({
        ...p,
        ocrTextByPageId: { ...p.ocrTextByPageId, [activePage.id]: ret.data.text || '(Kein Text erkannt)' },
      }));
    } catch (err) {
      updatePdf((p) => ({
        ...p,
        ocrTextByPageId: {
          ...p.ocrTextByPageId,
          [activePage.id]: `OCR-Hinweis: ${err instanceof Error ? err.message : 'Fehler bei der Texterkennung.'}`,
        },
      }));
    } finally {
      setOcrRunning(false);
      setOcrProgress('');
    }
  };

  const exportEditedPdf = async (onlyPageIndices?: number[]) => {
    if (!activePdf) return;
    setExporting(true);
    try {
      const outDoc = await PDFDocument.create();
      const font = await outDoc.embedFont(StandardFonts.Helvetica);

      const loadedSourceDocs: Record<string, PDFDocument> = {};
      for (const [fid, fObj] of Object.entries(activePdf.originalFiles)) {
        loadedSourceDocs[fid] = await PDFDocument.load(base64ToUint8Array(fObj.base64));
      }

      const pagesToExport = onlyPageIndices
        ? activePdf.pages.filter((_, i) => onlyPageIndices.includes(i))
        : activePdf.pages;

      for (const pageItem of pagesToExport) {
        let outPage;
        if (pageItem.sourcePageIndex < 0 || !loadedSourceDocs[pageItem.sourceFileId]) {
          outPage = outDoc.addPage([595.28, 841.89]);
        } else {
          const [copied] = await outDoc.copyPages(loadedSourceDocs[pageItem.sourceFileId], [pageItem.sourcePageIndex]);
          if (pageItem.rotation) {
            copied.setRotation(degrees(pageItem.rotation));
          }
          outPage = outDoc.addPage(copied);
        }

        const { width, height } = outPage.getSize();
        const anns = activePdf.annotations.filter((a) => a.pageId === pageItem.id);

        for (const ann of anns) {
          const px = (ann.x / 100) * width;
          const pyTop = (ann.y / 100) * height;
          const pw = (ann.width / 100) * width;
          const ph = (ann.height / 100) * height;
          const py = height - pyTop - ph;
          const [r, g, b] = hexToRgbTuple(ann.color || '#000000');

          if (ann.type === 'highlight') {
            outPage.drawRectangle({ x: px, y: py, width: pw, height: ph, color: rgb(r, g, b), opacity: 0.38 });
          } else if (ann.type === 'underline') {
            outPage.drawLine({
              start: { x: px, y: py + ph / 2 },
              end: { x: px + pw, y: py + ph / 2 },
              thickness: 2,
              color: rgb(r, g, b),
            });
          } else if (ann.type === 'text' || ann.type === 'formField' || ann.type === 'comment') {
            if (ann.type === 'formField') {
              outPage.drawRectangle({
                x: px,
                y: py,
                width: pw,
                height: ph,
                borderColor: rgb(0.4, 0.5, 0.7),
                borderWidth: 1,
                color: rgb(0.96, 0.98, 1),
              });
            }
            outPage.drawText(ann.content || '', {
              x: px + 4,
              y: height - pyTop - 14,
              size: ann.fontSize || 11,
              font,
              color: rgb(r, g, b),
              maxWidth: Math.max(60, pw - 8),
            });
          } else if (ann.type === 'draw' && ann.points && ann.points.length > 1) {
            for (let i = 1; i < ann.points.length; i++) {
              const p1 = ann.points[i - 1];
              const p2 = ann.points[i];
              outPage.drawLine({
                start: { x: (p1.x / 100) * width, y: height - (p1.y / 100) * height },
                end: { x: (p2.x / 100) * width, y: height - (p2.y / 100) * height },
                thickness: 2,
                color: rgb(r, g, b),
              });
            }
          } else if (ann.type === 'image' && ann.imageDataUrl) {
            try {
              const imgBytes = await fetch(ann.imageDataUrl).then((res) => res.arrayBuffer());
              const embedded = ann.imageDataUrl.includes('image/png')
                ? await outDoc.embedPng(imgBytes)
                : await outDoc.embedJpg(imgBytes);
              outPage.drawImage(embedded, { x: px, y: py, width: pw, height: ph });
            } catch {
              // ignore unsupported image bytes
            }
          }
        }
      }

      const pdfBytes = await outDoc.save();
      downloadBlob(
        new Blob([new Uint8Array(pdfBytes)], { type: 'application/pdf' }),
        `${activePdf.title}${onlyPageIndices ? `_Seite_${onlyPageIndices[0] + 1}` : '_bearbeitet'}.pdf`
      );
    } finally {
      setExporting(false);
    }
  };

  const pageAnns = activePdf && activePage ? activePdf.annotations.filter((a) => a.pageId === activePage.id) : [];
  const selectedAnn = pageAnns.find((a) => a.id === selectedAnnId) || null;
  const currentOcrText = activePdf && activePage ? activePdf.ocrTextByPageId[activePage.id] || '' : '';

  return (
    <div className="flex h-full overflow-hidden">
      <input ref={importPdfRef} type="file" accept=".pdf,application/pdf" onChange={(e) => handleImportPdf(e, false)} className="hidden" />
      <input ref={mergePdfRef} type="file" accept=".pdf,application/pdf" onChange={(e) => handleImportPdf(e, true)} className="hidden" />
      {/* Left: PDF Projects & Page Thumbnails */}
      {activePdf && (
        <div className="flex w-64 shrink-0 flex-col border-r border-slate-200 bg-white dark:border-slate-800 dark:bg-[#141720]">
        <div className="border-b border-slate-200 p-3 space-y-2 dark:border-slate-800">
          <div className="flex items-center justify-between">
            <span className="font-display text-xs font-semibold">PDF-Studio</span>
            <button
              onClick={createBlankPdfProject}
              className="rounded-lg border border-slate-200 px-2 py-1 text-[11px] font-medium hover:bg-slate-50 dark:border-slate-700"
            >
              + Leer
            </button>
          </div>
          <button
            onClick={() => importPdfRef.current?.click()}
            className="flex w-full items-center justify-center gap-1.5 rounded-xl bg-[var(--accent)] px-3 py-2 text-xs font-medium text-white hover:bg-[var(--accent-hover)]"
          >
            <Upload className="h-3.5 w-3.5" /> PDF öffnen / importieren
          </button>
        </div>

        <div className="max-h-32 space-y-1 overflow-y-auto border-b border-slate-200 p-2 dark:border-slate-800">
          {pdfs.length === 0 && (
            <p className="p-2 text-[11px] text-slate-500">Noch kein PDF geöffnet. Importieren Sie eine Datei oder erstellen Sie ein leeres PDF.</p>
          )}
          {pdfs.map((p) => (
            <div
              key={p.id}
              onClick={() => {
                onSelectId(p.id);
                setActivePageIdx(0);
              }}
              className={`group flex cursor-pointer items-center justify-between rounded-lg px-2.5 py-1.5 text-xs ${
                p.id === activePdf?.id
                  ? 'bg-[var(--accent-soft)] font-semibold text-[var(--accent)]'
                  : 'text-slate-700 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800'
              }`}
            >
              <span className="truncate">{p.title}</span>
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  const rem = pdfs.filter((x) => x.id !== p.id);
                  onChangePdfs(rem);
                  if (activePdf?.id === p.id) onSelectId('');
                }}
                className="hidden text-red-500 group-hover:block"
              >
                <Trash2 className="h-3 w-3" />
              </button>
            </div>
          ))}
        </div>

        {/* Page Thumbnails & Page Management */}
        {activePdf && (
          <div className="flex flex-1 flex-col overflow-hidden">
            <div className="flex items-center justify-between px-3 py-2 text-[11px] font-semibold text-slate-500">
              <span>Seiten ({activePdf.pages.length})</span>
              <div className="flex gap-1">
                <button
                  onClick={() =>
                    updatePdf((p) => ({
                      ...p,
                      pages: [...p.pages, { id: uid('ppg'), sourceFileId: '', sourcePageIndex: -1, rotation: 0, customBg: '#ffffff' }],
                    }))
                  }
                  className="text-[var(--accent)] hover:underline"
                >
                  + Seite
                </button>
                <button
                  onClick={() => mergePdfRef.current?.click()}
                  className="text-[var(--accent)] hover:underline"
                  title="Weiteres PDF anhängen"
                >
                  + PDF
                </button>
              </div>
            </div>
            <div className="flex-1 space-y-2 overflow-y-auto px-3 pb-3">
              {activePdf.pages.map((pg, idx) => (
                <div
                  key={pg.id}
                  onClick={() => setActivePageIdx(idx)}
                  className={`cursor-pointer rounded-xl border p-2 ${
                    idx === activePageIdx
                      ? 'border-[var(--accent)] ring-2 ring-[var(--accent)]/20'
                      : 'border-slate-200 dark:border-slate-800'
                  }`}
                >
                  <div className="mb-1 flex items-center justify-between text-[11px]">
                    <span className="font-mono-tabular font-medium">Seite {idx + 1}</span>
                    <div className="flex items-center gap-0.5">
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          if (idx === 0) return;
                          const copy = [...activePdf.pages];
                          const [m] = copy.splice(idx, 1);
                          copy.splice(idx - 1, 0, m);
                          updatePdf((p) => ({ ...p, pages: copy }));
                          setActivePageIdx(idx - 1);
                        }}
                        className="p-0.5 text-slate-400 hover:text-slate-900"
                        title="Nach oben"
                      >
                        <ArrowUp className="h-3 w-3" />
                      </button>
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          if (idx === activePdf.pages.length - 1) return;
                          const copy = [...activePdf.pages];
                          const [m] = copy.splice(idx, 1);
                          copy.splice(idx + 1, 0, m);
                          updatePdf((p) => ({ ...p, pages: copy }));
                          setActivePageIdx(idx + 1);
                        }}
                        className="p-0.5 text-slate-400 hover:text-slate-900"
                        title="Nach unten"
                      >
                        <ArrowDown className="h-3 w-3" />
                      </button>
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          updatePdf((p) => ({
                            ...p,
                            pages: p.pages.map((x) =>
                              x.id === pg.id ? { ...x, rotation: (((x.rotation + 90) % 360) as 0 | 90 | 180 | 270) } : x
                            ),
                          }));
                        }}
                        className="p-0.5 text-slate-400 hover:text-slate-900"
                        title="Drehen 90°"
                      >
                        <RotateCw className="h-3 w-3" />
                      </button>
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          const dup = { ...pg, id: uid('ppg') };
                          const copy = [...activePdf.pages];
                          copy.splice(idx + 1, 0, dup);
                          updatePdf((p) => ({ ...p, pages: copy }));
                        }}
                        className="p-0.5 text-slate-400 hover:text-slate-900"
                        title="Duplizieren"
                      >
                        <Copy className="h-3 w-3" />
                      </button>
                      {activePdf.pages.length > 1 && (
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            updatePdf((p) => ({ ...p, pages: p.pages.filter((x) => x.id !== pg.id) }));
                            setActivePageIdx(Math.max(0, activePageIdx - 1));
                          }}
                          className="p-0.5 text-slate-400 hover:text-red-600"
                          title="Seite entfernen"
                        >
                          <Trash2 className="h-3 w-3" />
                        </button>
                      )}
                    </div>
                  </div>
                  <div className="h-24 overflow-hidden rounded border border-slate-200 bg-white">
                    {renderedPages[pg.id] && renderedPages[pg.id] !== 'BLANK' ? (
                      <img src={renderedPages[pg.id]} alt={`Seite ${idx + 1}`} className="h-full w-full object-contain" />
                    ) : (
                      <div className="flex h-full items-center justify-center text-[10px] text-slate-400">Leere Seite</div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
        </div>
      )}

      {/* Main PDF Canvas & Tools */}
      {activePdf && activePage ? (
        <div className="flex flex-1 flex-col overflow-hidden">
          <div className="flex flex-wrap items-center gap-1.5 border-b border-slate-200 bg-white px-4 py-2 dark:border-slate-800 dark:bg-[#141720]">
            <button
              onClick={() => onSelectId('')}
              className="mr-1 flex items-center gap-1 rounded-lg border border-slate-200 px-2 py-1 text-xs font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
              title="Zur PDF-Auswahl"
            >
              <ArrowLeft className="h-3.5 w-3.5" /> Alle
            </button>
            {[
              { id: 'select', label: 'Auswahl', icon: MousePointer },
              { id: 'text', label: 'Textfeld', icon: Type },
              { id: 'highlight', label: 'Markieren', icon: Highlighter },
              { id: 'underline', label: 'Unterstreichen', icon: Underline },
              { id: 'draw', label: 'Freihand', icon: PenTool },
              { id: 'comment', label: 'Notiz', icon: MessageSquare },
              { id: 'formField', label: 'Formularfeld', icon: FormInput },
              { id: 'image', label: 'Bild', icon: ImageIcon },
            ].map((item) => {
              const Icon = item.icon;
              return (
                <button
                  key={item.id}
                  onClick={() => {
                    if (item.id === 'image') imageAnnRef.current?.click();
                    else setTool(item.id as PdfTool);
                  }}
                  className={`flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-medium ${
                    tool === item.id
                      ? 'bg-[var(--accent)] text-white'
                      : 'border border-slate-200 text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200'
                  }`}
                >
                  <Icon className="h-3.5 w-3.5" />
                  {item.label}
                </button>
              );
            })}

            <input
              type="color"
              value={drawColor}
              onChange={(e) => setDrawColor(e.target.value)}
              className="h-7 w-7 cursor-pointer rounded border border-slate-200"
              title="Werkzeugfarbe"
            />
            <input
              ref={imageAnnRef}
              type="file"
              accept="image/*"
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (!file || !activePage) return;
                const reader = new FileReader();
                reader.onload = () => {
                  const ann: PdfAnnotation = {
                    id: uid('ann'),
                    pageId: activePage.id,
                    type: 'image',
                    x: 15,
                    y: 20,
                    width: 30,
                    height: 22,
                    content: file.name,
                    color: '#000000',
                    imageDataUrl: reader.result as string,
                  };
                  updatePdf((p) => ({ ...p, annotations: [...p.annotations, ann] }));
                  setSelectedAnnId(ann.id);
                };
                reader.readAsDataURL(file);
                e.target.value = '';
              }}
              className="hidden"
            />

            <div className="ml-auto flex items-center gap-1.5">
              <button
                onClick={runOcrOnCurrentPage}
                disabled={ocrRunning}
                className="flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium hover:bg-slate-50 dark:border-slate-700"
              >
                {ocrRunning ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <ScanText className="h-3.5 w-3.5" />}
                {ocrRunning ? ocrProgress || 'OCR…' : 'OCR-Texterkennung'}
              </button>
              <button
                onClick={() => mergePdfRef.current?.click()}
                className="flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-medium hover:bg-slate-50 dark:border-slate-700"
                title="Weiteres PDF zusammenführen"
              >
                <Layers className="h-3.5 w-3.5" /> Zusammenführen
              </button>
              <button
                onClick={() => exportEditedPdf([activePageIdx])}
                className="flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-medium hover:bg-slate-50 dark:border-slate-700"
                title="Aktuelle Seite als separates PDF speichern"
              >
                <Scissors className="h-3.5 w-3.5" /> Seite aufteilen
              </button>
              <button
                onClick={() => exportEditedPdf()}
                disabled={exporting}
                className="flex items-center gap-1 rounded-lg bg-[var(--accent)] px-3 py-1.5 text-xs font-medium text-white hover:bg-[var(--accent-hover)]"
              >
                <Download className="h-3.5 w-3.5" />
                {exporting ? 'Export…' : 'PDF exportieren'}
              </button>
            </div>
          </div>

          <div className="flex flex-1 overflow-hidden">
            {/* Interactive PDF Page Surface */}
            <div className="flex-1 overflow-auto bg-[#e9ecf2] p-8 dark:bg-[#0b0d12]">
              <div
                ref={pageContainerRef}
                onMouseDown={handleCanvasMouseDown}
                style={{ width: '720px', minHeight: '1018px', backgroundColor: activePage.customBg || '#ffffff' }}
                className="relative mx-auto select-none shadow-xl"
              >
                {renderedPages[activePage.id] && renderedPages[activePage.id] !== 'BLANK' ? (
                  <img
                    src={renderedPages[activePage.id]}
                    alt="PDF Seite"
                    draggable={false}
                    className="block w-full h-auto"
                  />
                ) : (
                  <div className="flex h-[1018px] items-center justify-center text-xs text-slate-400">
                    Leere gestaltbare PDF-Seite — wählen Sie oben Werkzeuge zum Beschriften oder Zeichnen.
                  </div>
                )}

                {/* Freehand SVG Overlay */}
                <svg className="pointer-events-none absolute inset-0 h-full w-full" viewBox="0 0 100 100" preserveAspectRatio="none">
                  {pageAnns
                    .filter((a) => a.type === 'draw' && a.points && a.points.length > 1)
                    .map((a) => (
                      <polyline
                        key={a.id}
                        fill="none"
                        stroke={a.color}
                        strokeWidth="0.4"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        points={a.points!.map((pt) => `${pt.x},${pt.y}`).join(' ')}
                      />
                    ))}
                </svg>

                {/* Interactive Annotations */}
                {pageAnns
                  .filter((a) => a.type !== 'draw')
                  .map((ann) => {
                    const isSel = selectedAnnId === ann.id;
                    return (
                      <div
                        key={ann.id}
                        onMouseDown={(e) => {
                          e.stopPropagation();
                          setSelectedAnnId(ann.id);
                          const rect = pageContainerRef.current?.getBoundingClientRect();
                          if (!rect) return;
                          const sx = e.clientX;
                          const sy = e.clientY;
                          const ox = ann.x;
                          const oy = ann.y;
                          const onMove = (m: MouseEvent) => {
                            const dx = ((m.clientX - sx) / rect.width) * 100;
                            const dy = ((m.clientY - sy) / rect.height) * 100;
                            updatePdf((p) => ({
                              ...p,
                              annotations: p.annotations.map((a) =>
                                a.id === ann.id ? { ...a, x: Math.max(0, Math.min(95, ox + dx)), y: Math.max(0, Math.min(95, oy + dy)) } : a
                              ),
                            }));
                          };
                          const onUp = () => {
                            window.removeEventListener('mousemove', onMove);
                            window.removeEventListener('mouseup', onUp);
                          };
                          window.addEventListener('mousemove', onMove);
                          window.addEventListener('mouseup', onUp);
                        }}
                        style={{
                          left: `${ann.x}%`,
                          top: `${ann.y}%`,
                          width: `${ann.width}%`,
                          height: `${ann.height}%`,
                          backgroundColor:
                            ann.type === 'highlight'
                              ? `${ann.color}55`
                              : ann.type === 'formField'
                              ? 'rgba(239, 246, 255, 0.9)'
                              : 'transparent',
                          borderBottom: ann.type === 'underline' ? `3px solid ${ann.color}` : undefined,
                        }}
                        className={`absolute cursor-move ${isSel ? 'ring-2 ring-[var(--accent)]' : ''}`}
                      >
                        {(ann.type === 'text' || ann.type === 'formField') && (
                          <textarea
                            value={ann.content}
                            onMouseDown={(e) => e.stopPropagation()}
                            onChange={(e) =>
                              updatePdf((p) => ({
                                ...p,
                                annotations: p.annotations.map((a) =>
                                  a.id === ann.id ? { ...a, content: e.target.value } : a
                                ),
                              }))
                            }
                            style={{ color: ann.color, fontSize: `${ann.fontSize || 13}px` }}
                            className={`h-full w-full resize-none bg-transparent p-1 outline-none ${
                              ann.type === 'formField' ? 'rounded border border-blue-400' : ''
                            }`}
                          />
                        )}
                        {ann.type === 'comment' && (
                          <div
                            title={ann.content}
                            className="flex h-7 w-7 items-center justify-center rounded-full bg-amber-400 text-slate-900 shadow"
                          >
                            <MessageSquare className="h-3.5 w-3.5" />
                          </div>
                        )}
                        {ann.type === 'image' && ann.imageDataUrl && (
                          <img src={ann.imageDataUrl} alt={ann.content} className="h-full w-full object-contain" />
                        )}
                      </div>
                    );
                  })}
              </div>
            </div>

            {/* Right Inspector: Annotation & OCR */}
            <div className="w-76 shrink-0 space-y-5 overflow-y-auto border-l border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-[#141720]">
              {selectedAnn && (
                <div className="space-y-3 border-b border-slate-200 pb-4 dark:border-slate-800">
                  <div className="flex items-center justify-between">
                    <h4 className="font-display text-xs font-semibold">Markierung bearbeiten</h4>
                    <button
                      onClick={() => {
                        updatePdf((p) => ({ ...p, annotations: p.annotations.filter((a) => a.id !== selectedAnn.id) }));
                        setSelectedAnnId(null);
                      }}
                      className="text-red-500 hover:text-red-600"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                  {(selectedAnn.type === 'text' || selectedAnn.type === 'comment' || selectedAnn.type === 'formField') && (
                    <textarea
                      rows={3}
                      value={selectedAnn.content}
                      onChange={(e) =>
                        updatePdf((p) => ({
                          ...p,
                          annotations: p.annotations.map((a) =>
                            a.id === selectedAnn.id ? { ...a, content: e.target.value } : a
                          ),
                        }))
                      }
                      className="w-full rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs dark:border-slate-700 dark:bg-slate-900"
                    />
                  )}
                  <div className="grid grid-cols-2 gap-2 text-xs">
                    <div>
                      <label className="mb-1 block text-[11px] text-slate-500">Breite (%)</label>
                      <input
                        type="number"
                        value={Math.round(selectedAnn.width)}
                        onChange={(e) =>
                          updatePdf((p) => ({
                            ...p,
                            annotations: p.annotations.map((a) =>
                              a.id === selectedAnn.id ? { ...a, width: Number(e.target.value) || 10 } : a
                            ),
                          }))
                        }
                        className="w-full rounded border border-slate-200 px-2 py-1 dark:border-slate-700 dark:bg-slate-900"
                      />
                    </div>
                    <div>
                      <label className="mb-1 block text-[11px] text-slate-500">Höhe (%)</label>
                      <input
                        type="number"
                        value={Math.round(selectedAnn.height)}
                        onChange={(e) =>
                          updatePdf((p) => ({
                            ...p,
                            annotations: p.annotations.map((a) =>
                              a.id === selectedAnn.id ? { ...a, height: Number(e.target.value) || 4 } : a
                            ),
                          }))
                        }
                        className="w-full rounded border border-slate-200 px-2 py-1 dark:border-slate-700 dark:bg-slate-900"
                      />
                    </div>
                  </div>
                </div>
              )}

              <div className="space-y-3">
                <h4 className="font-display text-xs font-semibold">OCR-Texterkennung (Seite {activePageIdx + 1})</h4>
                <p className="text-[11px] text-slate-500">
                  Originaldateien bleiben unverändert gespeichert. Eingescannte PDFs lassen sich per OCR in bearbeitbaren Text umwandeln.
                </p>
                {currentOcrText ? (
                  <>
                    <textarea
                      rows={10}
                      value={currentOcrText}
                      onChange={(e) =>
                        updatePdf((p) => ({
                          ...p,
                          ocrTextByPageId: { ...p.ocrTextByPageId, [activePage.id]: e.target.value },
                        }))
                      }
                      className="w-full rounded-xl border border-slate-200 bg-slate-50 p-2.5 text-xs dark:border-slate-700 dark:bg-slate-900"
                    />
                    <button
                      onClick={() =>
                        onCreateDocumentFromOcr({
                          id: uid('doc'),
                          title: `${activePdf.title} (OCR-Text)`,
                          paperFormat: 'A4',
                          customWidthMm: 210,
                          customHeightMm: 297,
                          marginsMm: { top: 20, right: 20, bottom: 20, left: 20 },
                          headerText: '',
                          footerText: '',
                          showPageNumbers: true,
                          pageBgColor: '#ffffff',
                          borderStyle: 'none',
                          pages: [{ id: uid('pg'), html: `<p>${currentOcrText.replace(/\n/g, '</p><p>')}</p>` }],
                          floatingItems: [],
                          updatedAt: new Date().toISOString(),
                        })
                      }
                      className="flex w-full items-center justify-center gap-1.5 rounded-xl bg-[var(--accent)] px-3 py-2 text-xs font-medium text-white"
                    >
                      <FileText className="h-3.5 w-3.5" /> Als bearbeitbares Dokument öffnen
                    </button>
                  </>
                ) : (
                  <button
                    onClick={runOcrOnCurrentPage}
                    disabled={ocrRunning}
                    className="flex w-full items-center justify-center gap-1.5 rounded-xl border border-slate-200 py-2 text-xs font-medium hover:bg-slate-50 dark:border-slate-700"
                  >
                    <ScanText className="h-4 w-4" /> Text dieser Seite erkennen
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      ) : pdfs.length === 0 ? (
        <div className="flex flex-1 flex-col items-center justify-center gap-4 p-8 text-center">
          <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-10 dark:border-slate-700 dark:bg-[#141720]">
            <Upload className="mx-auto mb-3 h-8 w-8 text-[var(--accent)]" />
            <h3 className="font-display text-base font-semibold">PDF-Datei öffnen oder neu erstellen</h3>
            <p className="mt-1 max-w-md text-xs text-slate-500">
              Importieren Sie Arbeitsblätter, Scans oder Formulare. Markieren, kommentieren, drehen, zusammenführen, aufteilen und OCR-Texterkennung nutzen — Originaldateien bleiben immer erhalten.
            </p>
            <div className="mt-5 flex justify-center gap-3">
              <button
                onClick={() => importPdfRef.current?.click()}
                className="rounded-xl bg-[var(--accent)] px-4 py-2 text-xs font-medium text-white"
              >
                PDF importieren
              </button>
              <button
                onClick={createBlankPdfProject}
                className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-medium dark:border-slate-700"
              >
                Leeres PDF anlegen
              </button>
            </div>
          </div>
        </div>
      ) : (
        <div className="flex-1 overflow-y-auto bg-[var(--surface-canvas)] p-8">
          <div className="mx-auto max-w-6xl">
            <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
              <div>
                <h2 className="font-display text-xl font-bold tracking-tight text-slate-900 dark:text-white">
                  PDF-Projekt auswählen
                </h2>
                <p className="mt-1 text-xs text-slate-500">
                  Wählen Sie ein gespeichertes PDF-Projekt zum Bearbeiten aus oder importieren Sie eine neue Datei. ({pdfs.length} gespeichert)
                </p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={createBlankPdfProject}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-[#141720] dark:text-slate-200"
                >
                  <Plus className="h-4 w-4" /> Leeres PDF
                </button>
                <button
                  onClick={() => importPdfRef.current?.click()}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-[var(--accent)] px-4 py-2 text-xs font-semibold text-white hover:bg-[var(--accent-hover)]"
                >
                  <Upload className="h-4 w-4" /> PDF importieren
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {pdfs.map((p) => (
                <div
                  key={p.id}
                  onClick={() => {
                    onSelectId(p.id);
                    setActivePageIdx(0);
                  }}
                  className="group flex cursor-pointer flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 shadow-xs transition-all hover:-translate-y-0.5 hover:border-[var(--accent)] hover:shadow-md dark:border-slate-800 dark:bg-[#141720]"
                >
                  <div>
                    <div className="mb-3 flex items-center justify-between text-[11px] text-slate-500">
                      <span className="rounded-md bg-slate-100 px-2 py-0.5 font-medium dark:bg-slate-800">
                        {p.pages.length} {p.pages.length === 1 ? 'Seite' : 'Seiten'} · {p.annotations.length} Anmerkungen
                      </span>
                      <span>{new Date(p.updatedAt).toLocaleDateString('de-DE')}</span>
                    </div>
                    <h3 className="font-display line-clamp-1 text-sm font-semibold text-slate-900 group-hover:text-[var(--accent)] dark:text-white">
                      {p.title}
                    </h3>
                  </div>
                  <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3 dark:border-slate-800">
                    <span className="text-xs font-semibold text-[var(--accent)]">Öffnen &amp; bearbeiten →</span>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        onChangePdfs(pdfs.filter((x) => x.id !== p.id));
                      }}
                      className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-red-600 dark:hover:bg-slate-800"
                      title="Löschen"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
