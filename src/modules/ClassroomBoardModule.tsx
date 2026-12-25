import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowRight,
  BookMarked,
  BookOpen,
  Check,
  Circle,
  ClipboardCheck,
  Copy,
  Eraser,
  FileText,
  Hand,
  Highlighter,
  ImagePlus,
  LayoutGrid,
  Minus,
  MonitorPlay,
  MoveUpRight,
  NotebookPen,
  PanelLeftClose,
  PanelLeftOpen,
  PenTool,
  Pencil,
  Plus,
  Printer,
  Redo2,
  Square,
  Trash2,
  Type,
  Undo2,
  X,
  ZoomIn,
  ZoomOut,
  Sparkles,
} from 'lucide-react';
import { DocumentProject, ExamProject, WorksheetProject } from '../types/studio';
import {
  BOARD_CHANNEL_NAME,
  BOARD_PRESENTER_SNAPSHOT_KEY,
  BOARD_STORAGE_KEY,
  BoardPage,
  BoardPaperStyle,
  BoardStroke,
  BoardSyncMessage,
  BoardTextNote,
  BoardTool,
  getBoardVirtualSize,
  LaserPoint,
} from '../types/classroomBoard';
import {
  ALL_CLASSROOM_BOOKS,
  resolveBoardBackgroundHtml,
} from '../services/classroomBoardRenderer';
import { ALL_WORKBOOKS } from '../data/workbooks';
import { ClassroomInkCanvas } from '../components/ClassroomInkCanvas';

interface ClassroomBoardModuleProps {
  worksheets: WorksheetProject[];
  documents: DocumentProject[];
  exams: ExamProject[];
  schoolName?: string;
  onPresenterModeChange?: (active: boolean) => void;
}

type LibraryTab = 'paper' | 'worksheets' | 'documents' | 'exams' | 'books' | 'workbooks';

const PEN_COLORS = ['#0f172a', '#1d4ed8', '#dc2626', '#15803d', '#ea580c', '#7c3aed', '#ffffff'];
const HIGHLIGHTER_COLORS = ['#fde047', '#86efac', '#f9a8d4', '#7dd3fc', '#fdba74'];
const PAPER_OPTIONS: { id: BoardPaperStyle; label: string; swatch: string }[] = [
  { id: 'blank', label: 'Blanko', swatch: '#ffffff' },
  { id: 'lined', label: 'Liniert', swatch: '#fffdf7' },
  { id: 'grid', label: 'Kariert', swatch: '#f8fafc' },
  { id: 'dots', label: 'Punkte', swatch: '#fcfcfd' },
  { id: 'chalkGreen', label: 'Tafelgrün', swatch: '#1f4e3d' },
  { id: 'darkSlate', label: 'Dunkel', swatch: '#0f172a' },
];

function createDefaultPage(paper: BoardPaperStyle = 'grid', orientation: 'landscape' | 'portrait' = 'landscape', title = 'Tafelseite 1'): BoardPage {
  return {
    id: `bp-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    title,
    paper,
    orientation,
    sourceKind: 'paper',
    strokes: [],
    textNotes: [],
    updatedAt: Date.now(),
  };
}

function loadBoardPages(): BoardPage[] {
  try {
    const raw = localStorage.getItem(BOARD_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed) && parsed.length > 0) return parsed as BoardPage[];
    }
  } catch {
    // ignore storage errors
  }
  return [createDefaultPage('grid', 'landscape', 'Tafelseite 1')];
}

function saveBoardPages(pages: BoardPage[]) {
  try {
    localStorage.setItem(BOARD_STORAGE_KEY, JSON.stringify(pages));
  } catch {
    // ignore quota errors
  }
}

export const ClassroomBoardModule: React.FC<ClassroomBoardModuleProps> = ({
  worksheets,
  documents,
  exams,
  schoolName = 'Meine Schule',
  onPresenterModeChange,
}) => {
  const [pages, setPages] = useState<BoardPage[]>(loadBoardPages);
  const [activePageId, setActivePageId] = useState<string>(() => loadBoardPages()[0]?.id || '');
  const [libraryOpen, setLibraryOpen] = useState(true);
  const [libraryTab, setLibraryTab] = useState<LibraryTab>('paper');
  const [expandedBookId, setExpandedBookId] = useState<string | null>(null);
  const [expandedWorkbookId, setExpandedWorkbookId] = useState<string | null>(null);

  // GoodNotes tool state
  const [tool, setTool] = useState<BoardTool>('pen');
  const [color, setColor] = useState('#1d4ed8');
  const [strokeSize, setStrokeSize] = useState(3.2);
  const [penOnlyMode, setPenOnlyMode] = useState(false);
  const [presenterMode, setPresenterMode] = useState(false);
  const [manualZoom, setManualZoom] = useState<number | null>(null);
  const [fitScale, setFitScale] = useState(0.85);
  const [linkCopied, setLinkCopied] = useState(false);

  // Undo / Redo per page
  const [historyPast, setHistoryPast] = useState<Record<string, BoardStroke[][]>>({});
  const [historyFuture, setHistoryFuture] = useState<Record<string, BoardStroke[][]>>({});

  const viewportRef = useRef<HTMLDivElement | null>(null);
  const channelRef = useRef<BroadcastChannel | null>(null);
  const imageInputRef = useRef<HTMLInputElement | null>(null);

  const activePage = useMemo(
    () => pages.find((p) => p.id === activePageId) || pages[0],
    [pages, activePageId]
  );

  useEffect(() => {
    saveBoardPages(pages);
  }, [pages]);

  // Setup BroadcastChannel for pen-free live second-screen presenter mirror
  useEffect(() => {
    if (typeof BroadcastChannel === 'undefined') return;
    const ch = new BroadcastChannel(BOARD_CHANNEL_NAME);
    channelRef.current = ch;
    return () => {
      ch.close();
      channelRef.current = null;
    };
  }, []);

  const broadcastState = useCallback((page: BoardPage, laser?: LaserPoint[]) => {
    const msg: BoardSyncMessage = {
      type: 'BOARD_STATE',
      page,
      laser,
      updatedAt: Date.now(),
    };
    try {
      channelRef.current?.postMessage(msg);
      if (!laser) {
        localStorage.setItem(BOARD_PRESENTER_SNAPSHOT_KEY, JSON.stringify(msg));
      }
    } catch {
      // ignore broadcast/quota errors
    }
  }, []);

  useEffect(() => {
    if (activePage) broadcastState(activePage);
  }, [activePage, broadcastState]);

  // Sync presenterMode upward to hide app chrome (sidebar + top header)
  useEffect(() => {
    onPresenterModeChange?.(presenterMode);
    return () => onPresenterModeChange?.(false);
  }, [presenterMode, onPresenterModeChange]);

  // Esc exits presenter mode immediately
  useEffect(() => {
    if (!presenterMode) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setPresenterMode(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [presenterMode]);

  // Compute responsive fit-to-viewport scale
  useEffect(() => {
    const updateFit = () => {
      const el = viewportRef.current;
      if (!el || !activePage) return;
      const { w, h } = getBoardVirtualSize(activePage.orientation);
      const padX = presenterMode ? 12 : 40;
      const padY = presenterMode ? 12 : 40;
      const sx = (el.clientWidth - padX) / w;
      const sy = (el.clientHeight - padY) / h;
      setFitScale(Math.max(0.25, Math.min(1.6, Math.min(sx, sy))));
    };
    updateFit();
    const ro = new ResizeObserver(updateFit);
    if (viewportRef.current) ro.observe(viewportRef.current);
    window.addEventListener('resize', updateFit);
    return () => {
      ro.disconnect();
      window.removeEventListener('resize', updateFit);
    };
  }, [activePage, libraryOpen, presenterMode]);

  const effectiveZoom = manualZoom ?? fitScale;

  const updateActivePage = useCallback(
    (updater: (p: BoardPage) => BoardPage) => {
      setPages((prev) =>
        prev.map((p) => (p.id === activePage.id ? { ...updater(p), updatedAt: Date.now() } : p))
      );
    },
    [activePage?.id]
  );

  const handleCommitStrokes = useCallback(
    (nextStrokes: BoardStroke[]) => {
      if (!activePage) return;
      setHistoryPast((prev) => ({
        ...prev,
        [activePage.id]: [...(prev[activePage.id] || []).slice(-39), activePage.strokes],
      }));
      setHistoryFuture((prev) => ({ ...prev, [activePage.id]: [] }));
      updateActivePage((p) => ({ ...p, strokes: nextStrokes }));
    },
    [activePage, updateActivePage]
  );

  const handleUndo = () => {
    if (!activePage) return;
    const past = historyPast[activePage.id] || [];
    if (!past.length) return;
    const previous = past[past.length - 1];
    setHistoryPast((prev) => ({ ...prev, [activePage.id]: past.slice(0, -1) }));
    setHistoryFuture((prev) => ({
      ...prev,
      [activePage.id]: [activePage.strokes, ...(prev[activePage.id] || [])],
    }));
    updateActivePage((p) => ({ ...p, strokes: previous }));
  };

  const handleRedo = () => {
    if (!activePage) return;
    const future = historyFuture[activePage.id] || [];
    if (!future.length) return;
    const restored = future[0];
    setHistoryFuture((prev) => ({ ...prev, [activePage.id]: future.slice(1) }));
    setHistoryPast((prev) => ({
      ...prev,
      [activePage.id]: [...(prev[activePage.id] || []), activePage.strokes],
    }));
    updateActivePage((p) => ({ ...p, strokes: restored }));
  };

  const handleClearStrokes = () => {
    if (!activePage || (!activePage.strokes.length && !activePage.textNotes.length)) return;
    handleCommitStrokes([]);
    updateActivePage((p) => ({ ...p, textNotes: [] }));
  };

  const addPage = (page: BoardPage) => {
    setPages((prev) => [...prev, page]);
    setActivePageId(page.id);
    setManualZoom(null);
  };

  const deletePage = (id: string) => {
    if (pages.length <= 1) return;
    const next = pages.filter((p) => p.id !== id);
    setPages(next);
    if (activePageId === id) setActivePageId(next[0].id);
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const dataUrl = String(reader.result || '');
      addPage({
        id: `bp-${Date.now()}`,
        title: file.name.replace(/\.[^.]+$/, '').slice(0, 32) || 'Bildseite',
        paper: 'blank',
        orientation: 'landscape',
        sourceKind: 'image',
        imageDataUrl: dataUrl,
        strokes: [],
        textNotes: [],
        updatedAt: Date.now(),
      });
    };
    reader.readAsDataURL(file);
  };

  const handleCopyPresenterLink = async () => {
    const url = `${window.location.origin}${window.location.pathname}#presenter`;
    try {
      await navigator.clipboard.writeText(url);
      setLinkCopied(true);
      window.setTimeout(() => setLinkCopied(false), 2000);
    } catch {
      // ignore clipboard errors
    }
  };

  const handlePrintCurrentBoard = () => {
    if (!activePage) return;
    const { html: bgHtml } = resolveBoardBackgroundHtml(activePage, {
      worksheets,
      documents,
      exams,
      schoolName,
    });
    const { w, h } = getBoardVirtualSize(activePage.orientation);
    const svgStrokes = activePage.strokes
      .map((s) => {
        const pts = s.points;
        if (!pts.length) return '';
        const op = s.opacity < 1 ? `stroke-opacity="${s.opacity}" fill-opacity="${s.opacity}"` : '';
        if (s.tool === 'line' || s.tool === 'arrow') {
          const a = pts[0];
          const b = pts[pts.length - 1];
          return `<line x1="${a.x}" y1="${a.y}" x2="${b.x}" y2="${b.y}" stroke="${s.color}" stroke-width="${s.size}" stroke-linecap="round" ${op}/>`;
        }
        if (s.tool === 'rect') {
          const a = pts[0];
          const b = pts[pts.length - 1];
          return `<rect x="${Math.min(a.x, b.x)}" y="${Math.min(a.y, b.y)}" width="${Math.abs(b.x - a.x)}" height="${Math.abs(b.y - a.y)}" fill="none" stroke="${s.color}" stroke-width="${s.size}" ${op}/>`;
        }
        if (s.tool === 'circle') {
          const a = pts[0];
          const b = pts[pts.length - 1];
          return `<ellipse cx="${(a.x + b.x) / 2}" cy="${(a.y + b.y) / 2}" rx="${Math.abs(b.x - a.x) / 2}" ry="${Math.abs(b.y - a.y) / 2}" fill="none" stroke="${s.color}" stroke-width="${s.size}" ${op}/>`;
        }
        if (pts.length === 1) {
          return `<circle cx="${pts[0].x}" cy="${pts[0].y}" r="${s.size / 2}" fill="${s.color}" ${op}/>`;
        }
        const d = pts.map((pt, i) => `${i === 0 ? 'M' : 'L'} ${pt.x.toFixed(1)} ${pt.y.toFixed(1)}`).join(' ');
        return `<path d="${d}" fill="none" stroke="${s.color}" stroke-width="${s.size}" stroke-linecap="round" stroke-linejoin="round" ${op}/>`;
      })
      .join('');

    const textHtml = activePage.textNotes
      .map(
        (n) =>
          `<div style="position:absolute;left:${n.x}px;top:${n.y}px;color:${n.color};font-size:${n.fontSize}px;font-weight:700;white-space:pre-wrap">${n.text
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')}</div>`
      )
      .join('');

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
    const isDark = activePage.paper === 'chalkGreen' || activePage.paper === 'darkSlate';
    const bgColor = activePage.sourceKind === 'paper' && isDark
      ? activePage.paper === 'chalkGreen'
        ? '#1f4e3d'
        : '#0f172a'
      : '#ffffff';

    doc.open();
    doc.write(`<!doctype html><html lang="de"><head><meta charset="utf-8"/><title>${activePage.title}</title>
<style>
  @page { size: A4 ${activePage.orientation}; margin: 4mm; }
  * { box-sizing: border-box; -webkit-print-color-adjust: exact !important; print-color-adjust: exact !important; }
  body { margin: 0; display: flex; justify-content: center; align-items: center; min-height: 100vh; background: #fff; font-family: "Plus Jakarta Sans", Arial, sans-serif; }
  .board { position: relative; width: ${w}px; height: ${h}px; background: ${bgColor}; overflow: hidden; transform-origin: top left; }
</style></head><body>
<div class="board" style="transform:scale(${activePage.orientation === 'landscape' ? 0.84 : 0.78})">
  <div style="position:absolute;inset:0;overflow:hidden">${bgHtml}</div>
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" style="position:absolute;inset:0;width:100%;height:100%">${svgStrokes}</svg>
  ${textHtml}
</div>
</body></html>`);
    doc.close();
    window.setTimeout(() => {
      try {
        iframe.contentWindow?.focus();
        iframe.contentWindow?.print();
      } finally {
        window.setTimeout(() => {
          if (document.body.contains(iframe)) document.body.removeChild(iframe);
        }, 1200);
      }
    }, 30);
  };

  const background = useMemo(
    () =>
      resolveBoardBackgroundHtml(activePage, {
        worksheets,
        documents,
        exams,
        schoolName,
      }),
    [activePage, worksheets, documents, exams, schoolName]
  );

  const canUndo = (historyPast[activePage.id]?.length || 0) > 0;
  const canRedo = (historyFuture[activePage.id]?.length || 0) > 0;
  const paletteColors = tool === 'highlighter' ? HIGHLIGHTER_COLORS : PEN_COLORS;

  /* ---------------- FULL-SCREEN PRESENTER MODE (NO PEN, NO TOOLBAR, NO CURSOR) ---------------- */
  if (presenterMode) {
    return (
      <div
        ref={viewportRef}
        className="fixed inset-0 z-50 flex items-center justify-center overflow-hidden bg-slate-950"
      >
        <ClassroomInkCanvas
          page={activePage}
          backgroundHtml={background.html}
          tool="laser"
          color={color}
          strokeSize={strokeSize}
          penOnlyMode={penOnlyMode}
          readOnly
          hideCursor
          zoom={fitScale}
          onCommitStrokes={() => {}}
          onUpdateTextNotes={() => {}}
        />

        {/* Ultra-subtle corner exit trigger (invisible unless hovered/tapped) */}
        <button
          type="button"
          onClick={() => setPresenterMode(false)}
          className="fixed bottom-4 right-4 z-50 inline-flex items-center gap-1.5 rounded-xl bg-black/50 px-3.5 py-2 text-xs font-medium text-white opacity-15 backdrop-blur-sm transition-opacity hover:opacity-100 focus:opacity-100"
          title="Präsentationsmodus beenden (Esc)"
        >
          <X className="h-3.5 w-3.5" /> Beenden (Esc)
        </button>
      </div>
    );
  }

  return (
    <div className="flex h-full overflow-hidden bg-slate-100 dark:bg-[#0b0d12]">
      <input
        ref={imageInputRef}
        type="file"
        accept="image/*"
        onChange={handleImageUpload}
        className="hidden"
      />

      {/* Collapsible Left Material Library Drawer */}
      {libraryOpen && (
        <aside className="no-print flex w-72 shrink-0 flex-col border-r border-slate-200 bg-white dark:border-slate-800 dark:bg-[#141720]">
          <div className="flex items-center justify-between border-b border-slate-200 px-4 py-3 dark:border-slate-800">
            <div>
              <h2 className="font-display text-sm font-bold text-slate-900 dark:text-white">
                Für Lehrer im Unterricht
              </h2>
              <p className="text-[11px] text-slate-500">Alle Inhalte auf die Tafel öffnen</p>
            </div>
            <button
              type="button"
              onClick={() => setLibraryOpen(false)}
              className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800"
              title="Seitenleiste einklappen"
            >
              <PanelLeftClose className="h-4 w-4" />
            </button>
          </div>

          {/* Source Category Switcher */}
          <div className="grid grid-cols-3 gap-1 border-b border-slate-200 p-2 dark:border-slate-800">
            {(
              [
                { id: 'paper', label: 'Tafel', icon: Plus },
                { id: 'worksheets', label: 'Blätter', icon: LayoutGrid },
                { id: 'documents', label: 'Dok.', icon: FileText },
                { id: 'exams', label: 'Tests', icon: ClipboardCheck },
                { id: 'books', label: 'Bücher', icon: BookMarked },
                { id: 'workbooks', label: 'Hefte', icon: NotebookPen },
              ] as const
            ).map((t) => {
              const Icon = t.icon;
              const active = libraryTab === t.id;
              return (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setLibraryTab(t.id)}
                  className={`flex flex-col items-center gap-0.5 rounded-lg px-2 py-2 text-[11px] font-medium transition-colors ${
                    active
                      ? 'bg-[var(--accent-soft)] text-[var(--accent)]'
                      : 'text-slate-600 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-800'
                  }`}
                >
                  <Icon className="h-3.5 w-3.5" />
                  <span className="truncate">{t.label}</span>
                </button>
              );
            })}
          </div>

          {/* Library Content List */}
          <div className="flex-1 space-y-2 overflow-y-auto p-3 text-xs">
            {libraryTab === 'paper' && (
              <>
                <div className="text-[11px] font-semibold text-slate-500">Neue Tafelseite (16:9 Beamer)</div>
                <div className="grid grid-cols-2 gap-2">
                  {PAPER_OPTIONS.map((p) => (
                    <button
                      key={p.id}
                      type="button"
                      onClick={() => {
                        addPage(createDefaultPage(p.id, 'landscape', `${p.label} ${pages.length + 1}`));
                        if (p.id === 'chalkGreen' || p.id === 'darkSlate') setColor('#ffffff');
                        else if (color === '#ffffff') setColor('#1d4ed8');
                      }}
                      className="flex flex-col items-center gap-1.5 rounded-xl border border-slate-200 p-2.5 text-center transition-colors hover:border-[var(--accent)] dark:border-slate-700"
                    >
                      <span
                        className="h-9 w-full rounded-md border border-slate-300"
                        style={{ backgroundColor: p.swatch }}
                      />
                      <span className="font-medium text-slate-800 dark:text-slate-200">{p.label}</span>
                    </button>
                  ))}
                </div>

                <div className="pt-2 text-[11px] font-semibold text-slate-500">Hochformat (wie Heft/A4)</div>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => addPage(createDefaultPage('lined', 'portrait', `Liniert A4`))}
                    className="rounded-lg border border-slate-200 px-2.5 py-2 font-medium text-slate-700 hover:border-[var(--accent)] dark:border-slate-700 dark:text-slate-200"
                  >
                    + Liniert A4
                  </button>
                  <button
                    type="button"
                    onClick={() => addPage(createDefaultPage('grid', 'portrait', `Kariert A4`))}
                    className="rounded-lg border border-slate-200 px-2.5 py-2 font-medium text-slate-700 hover:border-[var(--accent)] dark:border-slate-700 dark:text-slate-200"
                  >
                    + Kariert A4
                  </button>
                </div>

                <button
                  type="button"
                  onClick={() => imageInputRef.current?.click()}
                  className="mt-2 flex w-full items-center justify-center gap-1.5 rounded-xl border border-dashed border-slate-300 py-2.5 font-medium text-slate-700 hover:border-[var(--accent)] hover:text-[var(--accent)] dark:border-slate-700 dark:text-slate-300"
                >
                  <ImagePlus className="h-4 w-4" /> Eigenes Foto / Bild öffnen
                </button>
              </>
            )}

            {libraryTab === 'worksheets' &&
              (worksheets.length === 0 ? (
                <div className="rounded-xl border border-dashed border-slate-300 p-4 text-center text-slate-500">
                  Noch keine Arbeitsblätter erstellt.
                </div>
              ) : (
                worksheets.map((ws) => (
                  <button
                    key={ws.id}
                    type="button"
                    onClick={() =>
                      addPage({
                        id: `bp-${Date.now()}`,
                        title: ws.title,
                        paper: 'blank',
                        orientation: 'portrait',
                        sourceKind: 'worksheet',
                        sourceRef: { itemId: ws.id, extraIndex: 1 },
                        strokes: [],
                        textNotes: [],
                        updatedAt: Date.now(),
                      })
                    }
                    className="flex w-full flex-col rounded-xl border border-slate-200 p-2.5 text-left transition-colors hover:border-[var(--accent)] hover:bg-slate-50 dark:border-slate-700 dark:hover:bg-slate-800/60"
                  >
                    <span className="truncate font-semibold text-slate-900 dark:text-white">{ws.title}</span>
                    <span className="text-[11px] text-slate-500">
                      {ws.subject} · {ws.gradeLevel}
                    </span>
                  </button>
                ))
              ))}

            {libraryTab === 'documents' &&
              (documents.length === 0 ? (
                <div className="rounded-xl border border-dashed border-slate-300 p-4 text-center text-slate-500">
                  Noch keine Dokumente vorhanden.
                </div>
              ) : (
                documents.map((d) => (
                  <button
                    key={d.id}
                    type="button"
                    onClick={() =>
                      addPage({
                        id: `bp-${Date.now()}`,
                        title: d.title,
                        paper: 'blank',
                        orientation: 'portrait',
                        sourceKind: 'document',
                        sourceRef: { itemId: d.id, extraIndex: 0 },
                        strokes: [],
                        textNotes: [],
                        updatedAt: Date.now(),
                      })
                    }
                    className="flex w-full flex-col rounded-xl border border-slate-200 p-2.5 text-left transition-colors hover:border-[var(--accent)] hover:bg-slate-50 dark:border-slate-700 dark:hover:bg-slate-800/60"
                  >
                    <span className="truncate font-semibold text-slate-900 dark:text-white">{d.title}</span>
                    <span className="text-[11px] text-slate-500">{d.pages.length} Seite(n)</span>
                  </button>
                ))
              ))}

            {libraryTab === 'exams' &&
              (exams.length === 0 ? (
                <div className="rounded-xl border border-dashed border-slate-300 p-4 text-center text-slate-500">
                  Noch keine Prüfungen erstellt.
                </div>
              ) : (
                exams.map((ex) => (
                  <button
                    key={ex.id}
                    type="button"
                    onClick={() =>
                      addPage({
                        id: `bp-${Date.now()}`,
                        title: ex.title,
                        paper: 'blank',
                        orientation: 'portrait',
                        sourceKind: 'exam',
                        sourceRef: { itemId: ex.id },
                        strokes: [],
                        textNotes: [],
                        updatedAt: Date.now(),
                      })
                    }
                    className="flex w-full flex-col rounded-xl border border-slate-200 p-2.5 text-left transition-colors hover:border-[var(--accent)] hover:bg-slate-50 dark:border-slate-700 dark:hover:bg-slate-800/60"
                  >
                    <span className="truncate font-semibold text-slate-900 dark:text-white">{ex.title}</span>
                    <span className="text-[11px] text-slate-500">
                      {ex.examType} · {ex.subject}
                    </span>
                  </button>
                ))
              ))}

            {libraryTab === 'books' &&
              ALL_CLASSROOM_BOOKS.map((book) => {
                const open = expandedBookId === book.id;
                return (
                  <div key={book.id} className="overflow-hidden rounded-xl border border-slate-200 dark:border-slate-700">
                    <button
                      type="button"
                      onClick={() => setExpandedBookId(open ? null : book.id)}
                      className="flex w-full items-center justify-between gap-2 p-2.5 text-left hover:bg-slate-50 dark:hover:bg-slate-800/60"
                    >
                      <div className="min-w-0">
                        <div className="truncate font-semibold text-slate-900 dark:text-white">
                          {book.title.replace(/^[^·]+·\s*/, '')}
                        </div>
                        <div className="text-[11px] text-slate-500">
                          {book.subject} · {book.gradeRange}
                        </div>
                      </div>
                      <BookOpen className="h-3.5 w-3.5 shrink-0 text-slate-400" />
                    </button>
                    {open && (
                      <div className="space-y-1 border-t border-slate-200 bg-slate-50/70 p-2 dark:border-slate-700 dark:bg-slate-900/40">
                        {book.chapters.map((ch) => (
                          <button
                            key={ch.id}
                            type="button"
                            onClick={() =>
                              addPage({
                                id: `bp-${Date.now()}`,
                                title: `${ch.number}. ${ch.title}`,
                                paper: 'blank',
                                orientation: 'portrait',
                                sourceKind: 'bookChapter',
                                sourceRef: { itemId: book.id, subId: ch.id },
                                strokes: [],
                                textNotes: [],
                                updatedAt: Date.now(),
                              })
                            }
                            className="block w-full truncate rounded-lg px-2 py-1.5 text-left text-[11px] font-medium text-slate-700 hover:bg-white hover:text-[var(--accent)] dark:text-slate-300 dark:hover:bg-slate-800"
                          >
                            {ch.number}. {ch.title}
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                );
              })}

            {libraryTab === 'workbooks' &&
              ALL_WORKBOOKS.map((wb) => {
                const open = expandedWorkbookId === wb.id;
                return (
                  <div key={wb.id} className="overflow-hidden rounded-xl border border-slate-200 dark:border-slate-700">
                    <button
                      type="button"
                      onClick={() => setExpandedWorkbookId(open ? null : wb.id)}
                      className="flex w-full items-center justify-between gap-2 p-2.5 text-left hover:bg-slate-50 dark:hover:bg-slate-800/60"
                    >
                      <div className="min-w-0">
                        <div className="truncate font-semibold text-slate-900 dark:text-white">{wb.title}</div>
                        <div className="text-[11px] text-slate-500">
                          {wb.subject} · {wb.gradeRange}
                        </div>
                      </div>
                      <span
                        className="h-3 w-3 shrink-0 rounded-full"
                        style={{ backgroundColor: wb.accentHex }}
                      />
                    </button>
                    {open && (
                      <div className="space-y-1 border-t border-slate-200 bg-slate-50/70 p-2 dark:border-slate-700 dark:bg-slate-900/40">
                        <button
                          type="button"
                          onClick={() =>
                            addPage({
                              id: `bp-${Date.now()}`,
                              title: `${wb.title} (Vorderbild)`,
                              paper: 'blank',
                              orientation: 'portrait',
                              sourceKind: 'workbookCover',
                              sourceRef: { itemId: wb.id },
                              strokes: [],
                              textNotes: [],
                              updatedAt: Date.now(),
                            })
                          }
                          className="block w-full truncate rounded-lg px-2 py-1.5 text-left text-[11px] font-semibold text-[var(--accent)] hover:bg-white dark:hover:bg-slate-800"
                        >
                          Vorderbild / Deckblatt öffnen
                        </button>
                        {wb.pages.map((wp) => (
                          <button
                            key={wp.id}
                            type="button"
                            onClick={() =>
                              addPage({
                                id: `bp-${Date.now()}`,
                                title: `${wb.title} S.${wp.pageNumber}: ${wp.title}`,
                                paper: 'blank',
                                orientation: 'portrait',
                                sourceKind: 'workbookPage',
                                sourceRef: { itemId: wb.id, subId: wp.id },
                                strokes: [],
                                textNotes: [],
                                updatedAt: Date.now(),
                              })
                            }
                            className="block w-full truncate rounded-lg px-2 py-1.5 text-left text-[11px] font-medium text-slate-700 hover:bg-white hover:text-[var(--accent)] dark:text-slate-300 dark:hover:bg-slate-800"
                          >
                            S. {wp.pageNumber} · {wp.title}
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                );
              })}
          </div>
        </aside>
      )}

      {/* Main GoodNotes-Style Studio Area */}
      <div className="flex min-w-0 flex-1 flex-col overflow-hidden">
        {/* Top GoodNotes Tool Bar */}
        <div className="no-print flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 bg-white px-3 py-2 dark:border-slate-800 dark:bg-[#141720]">
          <div className="flex flex-wrap items-center gap-1.5">
            {!libraryOpen && (
              <button
                type="button"
                onClick={() => setLibraryOpen(true)}
                className="inline-flex h-9 items-center gap-1 rounded-lg border border-slate-200 px-2.5 text-xs font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200"
                title="Materialien öffnen"
              >
                <PanelLeftOpen className="h-4 w-4" />
              </button>
            )}

            {/* Undo / Redo */}
            <div className="flex items-center rounded-lg border border-slate-200 p-0.5 dark:border-slate-700">
              <button
                type="button"
                onClick={handleUndo}
                disabled={!canUndo}
                className="rounded-md p-1.5 text-slate-700 hover:bg-slate-100 disabled:opacity-30 dark:text-slate-200 dark:hover:bg-slate-800"
                title="Rückgängig"
              >
                <Undo2 className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={handleRedo}
                disabled={!canRedo}
                className="rounded-md p-1.5 text-slate-700 hover:bg-slate-100 disabled:opacity-30 dark:text-slate-200 dark:hover:bg-slate-800"
                title="Wiederholen"
              >
                <Redo2 className="h-4 w-4" />
              </button>
            </div>

            {/* Pen & Shape Tools */}
            <div className="flex flex-wrap items-center rounded-lg border border-slate-200 p-0.5 dark:border-slate-700">
              {(
                [
                  { id: 'pen', label: 'Füller (mit Druck)', icon: PenTool },
                  { id: 'marker', label: 'Filzstift', icon: Pencil },
                  { id: 'highlighter', label: 'Textmarker', icon: Highlighter },
                  { id: 'eraser', label: 'Radiergummi (Strich)', icon: Eraser },
                  { id: 'laser', label: 'Laserpointer', icon: Sparkles },
                  { id: 'line', label: 'Linie', icon: Minus },
                  { id: 'arrow', label: 'Pfeil', icon: MoveUpRight },
                  { id: 'rect', label: 'Rechteck', icon: Square },
                  { id: 'circle', label: 'Kreis / Ellipse', icon: Circle },
                  { id: 'text', label: 'Textfeld', icon: Type },
                ] as { id: BoardTool; label: string; icon: React.ComponentType<{ className?: string }> }[]
              ).map((t) => {
                const Icon = t.icon;
                const active = tool === t.id;
                return (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => {
                      setTool(t.id);
                      if (t.id === 'highlighter' && !HIGHLIGHTER_COLORS.includes(color)) {
                        setColor('#fde047');
                      } else if (t.id !== 'highlighter' && HIGHLIGHTER_COLORS.includes(color)) {
                        setColor('#1d4ed8');
                      }
                    }}
                    title={t.label}
                    className={`rounded-md p-2 transition-colors ${
                      active
                        ? 'bg-[var(--accent)] text-white shadow-sm'
                        : 'text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800'
                    }`}
                  >
                    <Icon className="h-4 w-4" />
                  </button>
                );
              })}
            </div>

            {/* Color Swatches */}
            <div className="flex items-center gap-1 rounded-lg border border-slate-200 px-2 py-1.5 dark:border-slate-700">
              {paletteColors.map((c) => (
                <button
                  key={c}
                  type="button"
                  onClick={() => setColor(c)}
                  className={`h-5 w-5 rounded-full border transition-transform ${
                    color === c ? 'scale-125 border-[var(--accent)] ring-2 ring-[var(--accent-soft)]' : 'border-slate-300'
                  }`}
                  style={{ backgroundColor: c }}
                  title={`Farbe ${c}`}
                />
              ))}
              <input
                type="color"
                value={color}
                onChange={(e) => setColor(e.target.value)}
                className="ml-0.5 h-5 w-5 cursor-pointer rounded border-0 bg-transparent p-0"
                title="Eigene Farbe wählen"
              />
            </div>

            {/* Stroke Width Presets */}
            <div className="flex items-center gap-1 rounded-lg border border-slate-200 p-1 dark:border-slate-700">
              {[2, 4, 7].map((sz) => (
                <button
                  key={sz}
                  type="button"
                  onClick={() => setStrokeSize(sz)}
                  className={`flex h-7 w-7 items-center justify-center rounded-md ${
                    Math.abs(strokeSize - sz) < 0.8
                      ? 'bg-slate-900 text-white dark:bg-white dark:text-slate-900'
                      : 'hover:bg-slate-100 dark:hover:bg-slate-800'
                  }`}
                  title={`Strichstärke ${sz}`}
                >
                  <span
                    className="rounded-full bg-current"
                    style={{ width: `${Math.min(14, sz * 1.9 + 2)}px`, height: `${Math.min(14, sz * 1.9 + 2)}px` }}
                  />
                </button>
              ))}
            </div>

            {/* iPad Palm Rejection Toggle */}
            <button
              type="button"
              onClick={() => setPenOnlyMode((v) => !v)}
              className={`inline-flex h-9 items-center gap-1.5 rounded-lg border px-2.5 text-xs font-medium whitespace-nowrap transition-colors ${
                penOnlyMode
                  ? 'border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent)]'
                  : 'border-slate-200 text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300'
              }`}
              title="Nur Apple Pencil / Stift erlauben (Handballenerkennung für iPad)"
            >
              <Hand className="h-3.5 w-3.5" />
              {penOnlyMode ? 'Nur Stift' : 'Stift & Finger'}
            </button>
          </div>

          {/* Right Controls: Clear, Zoom, Print, Mirror Link, Beamer Mode */}
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={handleClearStrokes}
              className="inline-flex h-9 items-center gap-1 rounded-lg border border-slate-200 px-2.5 text-xs font-medium text-slate-600 hover:bg-red-50 hover:text-red-600 dark:border-slate-700 dark:text-slate-300"
              title="Alle Zeichnungen auf dieser Seite löschen"
            >
              <Trash2 className="h-3.5 w-3.5" />
            </button>

            <div className="hidden items-center rounded-lg border border-slate-200 p-0.5 sm:flex dark:border-slate-700">
              <button
                type="button"
                onClick={() => setManualZoom((z) => Math.max(0.3, (z ?? fitScale) - 0.15))}
                className="rounded p-1.5 text-slate-600 hover:bg-slate-100 dark:text-slate-300"
                title="Verkleinern"
              >
                <ZoomOut className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                onClick={() => setManualZoom(null)}
                className="font-mono-tabular px-1.5 text-[11px] font-semibold text-slate-700 dark:text-slate-200"
                title="Auf Bildschirmgröße einpassen"
              >
                {Math.round(effectiveZoom * 100)}%
              </button>
              <button
                type="button"
                onClick={() => setManualZoom((z) => Math.min(2.2, (z ?? fitScale) + 0.15))}
                className="rounded p-1.5 text-slate-600 hover:bg-slate-100 dark:text-slate-300"
                title="Vergrößern"
              >
                <ZoomIn className="h-3.5 w-3.5" />
              </button>
            </div>

            <button
              type="button"
              onClick={handlePrintCurrentBoard}
              className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-slate-200 px-2.5 text-xs font-medium text-slate-700 hover:bg-slate-50 whitespace-nowrap dark:border-slate-700 dark:text-slate-200"
              title="Tafelbild drucken / als PDF sichern"
            >
              <Printer className="h-3.5 w-3.5" />
              <span className="hidden xl:inline">Drucken</span>
            </button>

            <button
              type="button"
              onClick={handleCopyPresenterLink}
              className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-slate-200 px-2.5 text-xs font-medium text-slate-700 hover:bg-slate-50 whitespace-nowrap dark:border-slate-700 dark:text-slate-200"
              title="Link für reines Beamer-/Zweitfenster kopieren (zeigt nur das Geschriebene, ohne Stift & Menü)"
            >
              {linkCopied ? <Check className="h-3.5 w-3.5 text-emerald-600" /> : <Copy className="h-3.5 w-3.5" />}
              <span className="hidden xl:inline">{linkCopied ? 'Kopiert' : 'Beamer-Link'}</span>
            </button>

            <button
              type="button"
              onClick={() => setPresenterMode(true)}
              className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-[var(--accent)] px-3.5 text-xs font-semibold text-white whitespace-nowrap hover:bg-[var(--accent-hover)]"
              title="Vollbild ohne Werkzeugleiste & ohne sichtbaren Stift präsentieren"
            >
              <MonitorPlay className="h-3.5 w-3.5" />
              Präsentieren
            </button>
          </div>
        </div>

        {/* Main Interactive Canvas Viewport */}
        <div
          ref={viewportRef}
          className="relative flex flex-1 items-start justify-center overflow-auto bg-[#dce1ea] p-5 dark:bg-[#0b0d12]"
        >
          <ClassroomInkCanvas
            page={activePage}
            backgroundHtml={background.html}
            tool={tool}
            color={color}
            strokeSize={strokeSize}
            penOnlyMode={penOnlyMode}
            zoom={effectiveZoom}
            onCommitStrokes={handleCommitStrokes}
            onUpdateTextNotes={(nextNotes: BoardTextNote[]) =>
              updateActivePage((p) => ({ ...p, textNotes: nextNotes }))
            }
            onLaserUpdate={(pts) => broadcastState(activePage, pts)}
          />
        </div>

        {/* Bottom Page Strip (GoodNotes-style tabs) */}
        <div className="no-print flex items-center gap-2 overflow-x-auto border-t border-slate-200 bg-white px-3 py-2 dark:border-slate-800 dark:bg-[#141720]">
          {pages.map((p, idx) => {
            const active = p.id === activePage.id;
            return (
              <div
                key={p.id}
                className={`group flex shrink-0 items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs transition-colors ${
                  active
                    ? 'border-[var(--accent)] bg-[var(--accent-soft)] font-semibold text-[var(--accent)]'
                    : 'border-slate-200 bg-slate-50 text-slate-600 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800/50 dark:text-slate-300'
                }`}
              >
                <button
                  type="button"
                  onClick={() => {
                    setActivePageId(p.id);
                    setManualZoom(null);
                  }}
                  className="max-w-[160px] truncate"
                >
                  {idx + 1}. {p.title}
                </button>
                {pages.length > 1 && (
                  <button
                    type="button"
                    onClick={() => deletePage(p.id)}
                    className="rounded p-0.5 opacity-50 hover:bg-red-100 hover:text-red-600 hover:opacity-100"
                    title="Seite schließen"
                  >
                    <X className="h-3 w-3" />
                  </button>
                )}
              </div>
            );
          })}
          <button
            type="button"
            onClick={() => addPage(createDefaultPage('grid', 'landscape', `Tafel ${pages.length + 1}`))}
            className="inline-flex shrink-0 items-center gap-1 rounded-lg border border-dashed border-slate-300 px-3 py-1.5 text-xs font-medium text-slate-600 hover:border-[var(--accent)] hover:text-[var(--accent)] dark:border-slate-700 dark:text-slate-300"
          >
            <Plus className="h-3.5 w-3.5" /> Neue Seite
          </button>
          <span className="ml-auto hidden shrink-0 items-center gap-1 text-[11px] text-slate-400 lg:inline-flex">
            <ArrowRight className="h-3 w-3" /> Tipp: Über „Beamer-Link“ im Zweitfenster ohne Stift & Menü spiegeln
          </span>
        </div>
      </div>
    </div>
  );
};

/* ---------- Read-Only Pen-Free Mirror View (#presenter) ---------- */
export const ClassroomPresenterView: React.FC<{
  worksheets: WorksheetProject[];
  documents: DocumentProject[];
  exams: ExamProject[];
  schoolName?: string;
}> = ({ worksheets, documents, exams, schoolName }) => {
  const [page, setPage] = useState<BoardPage>(() => {
    try {
      const snap = localStorage.getItem(BOARD_PRESENTER_SNAPSHOT_KEY);
      if (snap) {
        const parsed = JSON.parse(snap) as BoardSyncMessage;
        if (parsed?.page) return parsed.page;
      }
    } catch {
      // ignore
    }
    return createDefaultPage('blank', 'landscape', 'Warte auf Übertragung');
  });
  const [laser, setLaser] = useState<LaserPoint[]>([]);
  const [fitScale, setFitScale] = useState(1);
  const containerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const handleMsg = (msg: BoardSyncMessage) => {
      if (msg?.type === 'BOARD_STATE' && msg.page) {
        setPage(msg.page);
        if (msg.laser) setLaser(msg.laser);
      }
    };

    const ch = typeof BroadcastChannel !== 'undefined' ? new BroadcastChannel(BOARD_CHANNEL_NAME) : null;
    if (ch) {
      ch.onmessage = (e) => handleMsg(e.data as BoardSyncMessage);
    }

    const onStorage = (e: StorageEvent) => {
      if (e.key === BOARD_PRESENTER_SNAPSHOT_KEY && e.newValue) {
        try {
          handleMsg(JSON.parse(e.newValue) as BoardSyncMessage);
        } catch {
          // ignore
        }
      }
    };
    window.addEventListener('storage', onStorage);
    return () => {
      ch?.close();
      window.removeEventListener('storage', onStorage);
    };
  }, []);

  useEffect(() => {
    const update = () => {
      const el = containerRef.current;
      if (!el) return;
      const { w, h } = getBoardVirtualSize(page.orientation);
      setFitScale(Math.max(0.25, Math.min(2, Math.min(el.clientWidth / w, el.clientHeight / h))));
    };
    update();
    window.addEventListener('resize', update);
    return () => window.removeEventListener('resize', update);
  }, [page.orientation]);

  const bg = useMemo(
    () => resolveBoardBackgroundHtml(page, { worksheets, documents, exams, schoolName }),
    [page, worksheets, documents, exams, schoolName]
  );

  return (
    <div
      ref={containerRef}
      className="fixed inset-0 flex items-center justify-center overflow-hidden bg-slate-950 cursor-none"
    >
      <ClassroomInkCanvas
        page={page}
        backgroundHtml={bg.html}
        tool="laser"
        color="#000000"
        strokeSize={3}
        penOnlyMode={false}
        readOnly
        hideCursor
        zoom={fitScale}
        externalLaser={laser}
        onCommitStrokes={() => {}}
        onUpdateTextNotes={() => {}}
      />
    </div>
  );
};
