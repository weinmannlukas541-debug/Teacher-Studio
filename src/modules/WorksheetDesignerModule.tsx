import React, { useEffect, useRef, useState } from 'react';
import {
  Plus,
  Trash2,
  Download,
  Printer,
  Copy,
  Sigma,
  Type,
  CheckSquare,
  ListChecks,
  Table2,
  BarChart3,
  PenTool,
  Grid,
  AlignJustify,
  Award,
  Image as ImageIcon,
  ArrowLeftRight,
} from 'lucide-react';
import { MediaItem, WorksheetElement, WorksheetElementType, WorksheetProject } from '../types/studio';
import { uid } from '../services/storage';
import { MathFormula } from '../components/MathFormula';
import { exportElementsToPdf, exportElementToPng, exportStructuredDocx } from '../services/exportService';

interface WorksheetDesignerModuleProps {
  worksheets: WorksheetProject[];
  media: MediaItem[];
  selectedId?: string;
  onSelectId: (id: string) => void;
  onChangeWorksheets: (list: WorksheetProject[]) => void;
  pendingInsert?: { kind: string; content: string; latex?: string; nonce: number } | null;
}

const ELEMENT_PALETTE: { type: WorksheetElementType; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
  { type: 'title', label: 'Titel', icon: Type },
  { type: 'subtitle', label: 'Untertitel', icon: Type },
  { type: 'nameDate', label: 'Name & Datum', icon: AlignJustify },
  { type: 'taskBox', label: 'Aufgabenfeld', icon: ListChecks },
  { type: 'text', label: 'Textfeld', icon: Type },
  { type: 'writingLines', label: 'Schreiblinien', icon: AlignJustify },
  { type: 'gridBox', label: 'Rechenkästchen', icon: Grid },
  { type: 'calcBox', label: 'Rechenfeld', icon: Sigma },
  { type: 'formula', label: 'Mathe-Formel', icon: Sigma },
  { type: 'multipleChoice', label: 'Multiple-Choice', icon: CheckSquare },
  { type: 'fillBlank', label: 'Lückentext', icon: AlignJustify },
  { type: 'matching', label: 'Zuordnung', icon: ArrowLeftRight },
  { type: 'trueFalse', label: 'Wahr / Falsch', icon: CheckSquare },
  { type: 'freeAnswer', label: 'Freie Antwort', icon: AlignJustify },
  { type: 'drawingArea', label: 'Zeichnungsfläche', icon: PenTool },
  { type: 'table', label: 'Tabelle', icon: Table2 },
  { type: 'chart', label: 'Diagramm', icon: BarChart3 },
  { type: 'pointsBox', label: 'Punkteverteilung', icon: Award },
  { type: 'rubric', label: 'Bewertungsfeld', icon: Award },
  { type: 'image', label: 'Bild einfügen', icon: ImageIcon },
];

export const WorksheetDesignerModule: React.FC<WorksheetDesignerModuleProps> = ({
  worksheets,
  media,
  selectedId,
  onSelectId,
  onChangeWorksheets,
  pendingInsert,
}) => {
  const activeWs = worksheets.find((w) => w.id === selectedId) || worksheets[0];
  const [selectedElId, setSelectedElId] = useState<string | null>(null);
  const [activePage, setActivePage] = useState(1);
  const [exporting, setExporting] = useState(false);

  const canvasRef = useRef<HTMLDivElement | null>(null);
  const imageUploadRef = useRef<HTMLInputElement | null>(null);

  const updateWs = (updater: (ws: WorksheetProject) => WorksheetProject) => {
    if (!activeWs) return;
    const updated = updater({ ...activeWs, updatedAt: new Date().toISOString() });
    onChangeWorksheets(worksheets.map((w) => (w.id === activeWs.id ? updated : w)));
  };

  useEffect(() => {
    if (!pendingInsert || !activeWs) return;
    const newEl: WorksheetElement = {
      id: uid('wse'),
      type: pendingInsert.kind === 'latex' ? 'formula' : pendingInsert.kind === 'svgImage' ? 'image' : 'taskBox',
      page: activePage,
      x: 50,
      y: 120,
      width: 340,
      height: pendingInsert.kind === 'svgImage' ? 240 : 110,
      title: pendingInsert.kind === 'latex' ? 'Formel' : 'Aufgabe',
      content: pendingInsert.kind === 'exerciseText' ? pendingInsert.content : '',
      latex: pendingInsert.latex,
      imageUrl: pendingInsert.kind === 'svgImage' ? pendingInsert.content : undefined,
    };
    updateWs((ws) => ({ ...ws, elements: [...ws.elements, newEl] }));
    setSelectedElId(newEl.id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pendingInsert?.nonce]);

  const createNewWorksheet = () => {
    const ws: WorksheetProject = {
      id: uid('ws'),
      title: 'Neues Arbeitsblatt',
      subject: 'Allgemein',
      gradeLevel: 'Klasse 7',
      pageCount: 1,
      elements: [
        {
          id: uid('wse'),
          type: 'title',
          page: 1,
          x: 40,
          y: 36,
          width: 714,
          height: 52,
          content: 'Arbeitsblatt: Titel hier eingeben',
          fontSize: 22,
        },
        {
          id: uid('wse'),
          type: 'nameDate',
          page: 1,
          x: 40,
          y: 96,
          width: 714,
          height: 42,
          content: 'Name: __________________________   Klasse: ________   Datum: ____________',
        },
      ],
      updatedAt: new Date().toISOString(),
    };
    onChangeWorksheets([ws, ...worksheets]);
    onSelectId(ws.id);
    setActivePage(1);
  };

  const addElement = (type: WorksheetElementType) => {
    if (!activeWs) return;
    if (type === 'image') {
      imageUploadRef.current?.click();
      return;
    }
    const base: WorksheetElement = {
      id: uid('wse'),
      type,
      page: activePage,
      x: 48,
      y: 140 + (activeWs.elements.filter((e) => e.page === activePage).length % 5) * 32,
      width: type === 'title' || type === 'subtitle' || type === 'nameDate' ? 700 : 340,
      height:
        type === 'title'
          ? 50
          : type === 'subtitle' || type === 'nameDate'
          ? 42
          : type === 'gridBox' || type === 'drawingArea'
          ? 180
          : type === 'multipleChoice' || type === 'matching' || type === 'trueFalse'
          ? 150
          : 110,
      title:
        type === 'taskBox'
          ? 'Aufgabe'
          : type === 'calcBox'
          ? 'Rechenweg'
          : type === 'drawingArea'
          ? 'Zeichnungsfläche'
          : type === 'pointsBox'
          ? 'Punkteverteilung'
          : type === 'rubric'
          ? 'Bewertung'
          : undefined,
      taskNumber:
        ['taskBox', 'multipleChoice', 'fillBlank', 'matching', 'trueFalse', 'freeAnswer'].includes(type)
          ? activeWs.elements.filter((e) => e.taskNumber).length + 1
          : undefined,
      points: ['taskBox', 'multipleChoice', 'fillBlank', 'matching', 'trueFalse', 'freeAnswer'].includes(type) ? 4 : undefined,
      content:
        type === 'title'
          ? 'Überschrift des Arbeitsblatts'
          : type === 'subtitle'
          ? 'Untertitel / Themenbereich'
          : type === 'nameDate'
          ? 'Name: __________________________   Klasse: ________   Datum: ____________'
          : type === 'fillBlank'
          ? 'Ein Beispiel für einen Lückentext: Die Hauptstadt von Deutschland ist ____ und liegt an der ____.'
          : type === 'pointsBox'
          ? 'Erreichte Punkte: ____ / 20   Note: ______'
          : type === 'rubric'
          ? 'Kriterien: Vollständigkeit (5 P.) · Sauberkeit (3 P.) · Fachsprache (4 P.)'
          : 'Aufgabenstellung hier bearbeiten…',
      lineCount: type === 'writingLines' || type === 'freeAnswer' ? 5 : undefined,
      latex: type === 'formula' ? 'a^2 + b^2 = c^2' : undefined,
      options: type === 'multipleChoice' ? ['Antwort A', 'Antwort B', 'Antwort C', 'Antwort D'] : undefined,
      correctIndex: type === 'multipleChoice' ? 0 : undefined,
      matchingPairs:
        type === 'matching'
          ? [
              { left: 'Begriff 1', right: 'Erklärung B' },
              { left: 'Begriff 2', right: 'Erklärung A' },
            ]
          : undefined,
      trueFalseItems:
        type === 'trueFalse'
          ? [
              { statement: 'Aussage 1 trifft vollständig zu.', isTrue: true },
              { statement: 'Aussage 2 ist fachlich falsch.', isTrue: false },
            ]
          : undefined,
      tableData:
        type === 'table'
          ? [
              ['Spalte A', 'Spalte B', 'Spalte C'],
              ['Wert 1', '', ''],
              ['Wert 2', '', ''],
            ]
          : undefined,
      chartData:
        type === 'chart'
          ? [
              { label: 'Mo', value: 12 },
              { label: 'Di', value: 19 },
              { label: 'Mi', value: 15 },
              { label: 'Do', value: 24 },
            ]
          : undefined,
      fontSize: type === 'title' ? 22 : type === 'subtitle' ? 16 : 13,
    };

    updateWs((ws) => ({ ...ws, elements: [...ws.elements, base] }));
    setSelectedElId(base.id);
  };

  const handleImageFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !activeWs) return;
    const reader = new FileReader();
    reader.onload = () => {
      const el: WorksheetElement = {
        id: uid('wse'),
        type: 'image',
        page: activePage,
        x: 60,
        y: 160,
        width: 280,
        height: 200,
        content: file.name,
        imageUrl: reader.result as string,
      };
      updateWs((ws) => ({ ...ws, elements: [...ws.elements, el] }));
      setSelectedElId(el.id);
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  const selectedEl = activeWs?.elements.find((e) => e.id === selectedElId) || null;

  const updateSelected = (patch: Partial<WorksheetElement>) => {
    if (!selectedEl) return;
    updateWs((ws) => ({
      ...ws,
      elements: ws.elements.map((el) => (el.id === selectedEl.id ? { ...el, ...patch } : el)),
    }));
  };

  const startDrag = (el: WorksheetElement, mode: 'move' | 'resize', ev: React.MouseEvent) => {
    ev.stopPropagation();
    setSelectedElId(el.id);
    const startX = ev.clientX;
    const startY = ev.clientY;
    const origX = el.x;
    const origY = el.y;
    const origW = el.width;
    const origH = el.height;

    const onMove = (m: MouseEvent) => {
      const dx = m.clientX - startX;
      const dy = m.clientY - startY;
      updateWs((ws) => ({
        ...ws,
        elements: ws.elements.map((item) => {
          if (item.id !== el.id) return item;
          if (mode === 'move') {
            return {
              ...item,
              x: Math.max(8, Math.min(794 - item.width - 8, Math.round((origX + dx) / 4) * 4)),
              y: Math.max(8, Math.min(1123 - item.height - 8, Math.round((origY + dy) / 4) * 4)),
            };
          }
          return {
            ...item,
            width: Math.max(90, Math.min(794 - item.x - 8, Math.round((origW + dx) / 4) * 4)),
            height: Math.max(34, Math.min(1123 - item.y - 8, Math.round((origH + dy) / 4) * 4)),
          };
        }),
      }));
    };

    const onUp = () => {
      window.removeEventListener('mousemove', onMove);
      window.removeEventListener('mouseup', onUp);
    };
    window.addEventListener('mousemove', onMove);
    window.addEventListener('mouseup', onUp);
  };

  const pageElements = activeWs ? activeWs.elements.filter((e) => e.page === activePage) : [];

  return (
    <div className="flex h-full overflow-hidden">
      {/* Left Palette & Worksheet List */}
      <div className="no-print flex w-64 shrink-0 flex-col border-r border-slate-200 bg-white dark:border-slate-800 dark:bg-[#141720]">
        <div className="flex items-center justify-between border-b border-slate-200 px-4 py-3 dark:border-slate-800">
          <span className="font-display text-xs font-semibold text-slate-700 dark:text-slate-300">
            Arbeitsblätter
          </span>
          <button
            onClick={createNewWorksheet}
            className="flex items-center gap-1 rounded-lg bg-[var(--accent)] px-2.5 py-1.5 text-xs font-medium text-white hover:bg-[var(--accent-hover)]"
          >
            <Plus className="h-3.5 w-3.5" /> Neu
          </button>
        </div>

        <div className="max-h-40 space-y-1 overflow-y-auto border-b border-slate-200 p-2 dark:border-slate-800">
          {worksheets.map((ws) => (
            <div
              key={ws.id}
              onClick={() => {
                onSelectId(ws.id);
                setActivePage(1);
                setSelectedElId(null);
              }}
              className={`group flex cursor-pointer items-center justify-between rounded-lg px-2.5 py-1.5 text-xs ${
                ws.id === activeWs?.id
                  ? 'bg-[var(--accent-soft)] font-semibold text-[var(--accent)]'
                  : 'text-slate-700 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800'
              }`}
            >
              <span className="truncate">{ws.title}</span>
              {worksheets.length > 1 && (
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    const rem = worksheets.filter((x) => x.id !== ws.id);
                    onChangeWorksheets(rem);
                    if (rem[0]) onSelectId(rem[0].id);
                  }}
                  className="hidden text-slate-400 hover:text-red-600 group-hover:block"
                >
                  <Trash2 className="h-3 w-3" />
                </button>
              )}
            </div>
          ))}
        </div>

        <div className="flex-1 overflow-y-auto p-3">
          <div className="mb-2 text-xs font-semibold text-slate-600 dark:text-slate-400">
            Bausteine hinzufügen
          </div>
          <div className="grid grid-cols-2 gap-1.5">
            {ELEMENT_PALETTE.map((item) => {
              const Icon = item.icon;
              return (
                <button
                  key={item.type}
                  onClick={() => addElement(item.type)}
                  className="flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-2 py-2 text-left text-[11px] font-medium text-slate-700 hover:border-[var(--accent)] hover:text-[var(--accent)] dark:border-slate-700 dark:bg-slate-800/70 dark:text-slate-200"
                >
                  <Icon className="h-3.5 w-3.5 shrink-0" />
                  <span className="truncate">{item.label}</span>
                </button>
              );
            })}
          </div>
          {media.length > 0 && (
            <div className="mt-4">
              <div className="mb-1.5 text-xs font-medium text-slate-500">Aus Mediathek</div>
              <div className="grid grid-cols-3 gap-1.5">
                {media.slice(0, 6).map((m) => (
                  <button
                    key={m.id}
                    onClick={() => {
                      if (!activeWs) return;
                      const el: WorksheetElement = {
                        id: uid('wse'),
                        type: 'image',
                        page: activePage,
                        x: 60,
                        y: 160,
                        width: 240,
                        height: 180,
                        content: m.name,
                        imageUrl: m.dataUrl,
                      };
                      updateWs((ws) => ({ ...ws, elements: [...ws.elements, el] }));
                    }}
                    className="overflow-hidden rounded border border-slate-200 p-0.5 hover:border-[var(--accent)]"
                  >
                    <img src={m.dataUrl} alt={m.name} className="h-12 w-full object-cover" />
                  </button>
                ))}
              </div>
            </div>
          )}
          <input ref={imageUploadRef} type="file" accept="image/*" onChange={handleImageFile} className="hidden" />
        </div>
      </div>

      {/* Center Interactive Canvas */}
      {activeWs && (
        <div className="flex flex-1 flex-col overflow-hidden">
          <div className="no-print flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 bg-white px-4 py-2 dark:border-slate-800 dark:bg-[#141720]">
            <div className="flex items-center gap-2">
              <input
                value={activeWs.title}
                onChange={(e) => updateWs((ws) => ({ ...ws, title: e.target.value }))}
                className="w-56 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs font-semibold text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-white"
              />
              <input
                value={activeWs.subject}
                onChange={(e) => updateWs((ws) => ({ ...ws, subject: e.target.value }))}
                className="w-28 rounded-lg border border-slate-200 bg-white px-2 py-1 text-xs dark:border-slate-700 dark:bg-slate-900 dark:text-white"
                placeholder="Fach"
              />
              <input
                value={activeWs.gradeLevel}
                onChange={(e) => updateWs((ws) => ({ ...ws, gradeLevel: e.target.value }))}
                className="w-24 rounded-lg border border-slate-200 bg-white px-2 py-1 text-xs dark:border-slate-700 dark:bg-slate-900 dark:text-white"
                placeholder="Klasse"
              />
            </div>

            <div className="flex items-center gap-2">
              <div className="flex items-center gap-1 rounded-lg bg-slate-100 p-0.5 dark:bg-slate-800">
                {Array.from({ length: activeWs.pageCount }).map((_, idx) => (
                  <button
                    key={idx}
                    onClick={() => setActivePage(idx + 1)}
                    className={`rounded-md px-2.5 py-1 text-xs font-medium ${
                      activePage === idx + 1 ? 'bg-white text-slate-900 shadow-xs dark:bg-slate-700 dark:text-white' : 'text-slate-600 dark:text-slate-300'
                    }`}
                  >
                    Seite {idx + 1}
                  </button>
                ))}
                <button
                  onClick={() => {
                    const next = activeWs.pageCount + 1;
                    updateWs((ws) => ({ ...ws, pageCount: next }));
                    setActivePage(next);
                  }}
                  className="rounded-md px-2 py-1 text-xs text-[var(--accent)] hover:bg-white/60"
                >
                  + Seite
                </button>
              </div>

              <button
                onClick={async () => {
                  if (!canvasRef.current) return;
                  setExporting(true);
                  try {
                    await exportElementsToPdf([canvasRef.current], activeWs.title, 'portrait', 'a4');
                  } finally {
                    setExporting(false);
                  }
                }}
                disabled={exporting}
                className="flex items-center gap-1 rounded-lg bg-[var(--accent)] px-3 py-1.5 text-xs font-medium text-white hover:bg-[var(--accent-hover)]"
              >
                <Download className="h-3.5 w-3.5" />
                {exporting ? 'Export…' : 'PDF'}
              </button>
              <button
                onClick={() =>
                  exportStructuredDocx(
                    activeWs.title,
                    activeWs.elements.map((el) => ({
                      heading: el.title || (el.taskNumber ? `Aufgabe ${el.taskNumber}` : undefined),
                      paragraphs: [el.content, el.latex || ''].filter(Boolean),
                    })),
                    activeWs.title
                  )
                }
                className="rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200"
              >
                DOCX
              </button>
              <button
                onClick={() => {
                  if (canvasRef.current) exportElementToPng(canvasRef.current, activeWs.title);
                }}
                className="rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200"
              >
                PNG
              </button>
              <button
                onClick={() => window.print()}
                className="rounded-lg border border-slate-200 p-1.5 text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200"
              >
                <Printer className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>

          <div className="flex flex-1 overflow-hidden">
            {/* A4 Visual Designer Canvas */}
            <div
              onClick={() => setSelectedElId(null)}
              className="flex-1 overflow-auto bg-[#e9ecf2] p-8 dark:bg-[#0b0d12]"
            >
              <div
                ref={canvasRef}
                style={{ width: '794px', height: '1123px' }}
                className="print-only-page relative mx-auto bg-white text-slate-900 shadow-lg"
              >
                {pageElements.map((el) => {
                  const isSel = selectedElId === el.id;
                  return (
                    <div
                      key={el.id}
                      onMouseDown={(e) => startDrag(el, 'move', e)}
                      style={{
                        left: `${el.x}px`,
                        top: `${el.y}px`,
                        width: `${el.width}px`,
                        height: `${el.height}px`,
                        backgroundColor: el.bgColor || 'transparent',
                        borderColor: el.borderColor || '#cbd5e1',
                        color: el.textColor || '#0f172a',
                        fontSize: el.fontSize ? `${el.fontSize}px` : '13px',
                      }}
                      className={`group absolute cursor-move select-none overflow-hidden rounded-lg p-2.5 transition-shadow ${
                        isSel
                          ? 'ring-2 ring-[var(--accent)] shadow-md'
                          : 'hover:ring-1 hover:ring-slate-300'
                      } ${
                        ['taskBox', 'calcBox', 'drawingArea', 'pointsBox', 'rubric', 'formula'].includes(el.type)
                          ? 'border border-slate-300'
                          : ''
                      }`}
                    >
                      {/* Render Element by Type */}
                      {el.type === 'title' && (
                        <div className="font-display text-center font-bold tracking-tight" style={{ fontSize: `${el.fontSize || 22}px` }}>
                          {el.content}
                        </div>
                      )}
                      {el.type === 'subtitle' && (
                        <div className="font-display font-semibold text-slate-600" style={{ fontSize: `${el.fontSize || 16}px` }}>
                          {el.content}
                        </div>
                      )}
                      {el.type === 'nameDate' && (
                        <div className="rounded border border-slate-300 bg-slate-50 px-3 py-2 text-xs font-medium">
                          {el.content}
                        </div>
                      )}
                      {(el.type === 'taskBox' || el.type === 'calcBox' || el.type === 'text' || el.type === 'fillBlank' || el.type === 'pointsBox' || el.type === 'rubric') && (
                        <div className="h-full">
                          {(el.taskNumber || el.title || el.points) && (
                            <div className="mb-1 flex items-center justify-between text-xs font-semibold">
                              <span>
                                {el.taskNumber ? `Aufgabe ${el.taskNumber}` : ''} {el.title ? `· ${el.title}` : ''}
                              </span>
                              {el.points ? <span className="font-mono-tabular text-slate-500">({el.points} P.)</span> : null}
                            </div>
                          )}
                          <div className="whitespace-pre-wrap text-xs leading-relaxed">
                            {el.type === 'fillBlank'
                              ? el.content.replace(/____/g, '____________')
                              : el.content}
                          </div>
                        </div>
                      )}
                      {(el.type === 'writingLines' || el.type === 'freeAnswer') && (
                        <div className="flex h-full flex-col">
                          {el.title && <div className="mb-1 text-xs font-semibold">{el.title}</div>}
                          {el.content && <div className="mb-1.5 text-xs">{el.content}</div>}
                          <div className="flex flex-1 flex-col justify-evenly">
                            {Array.from({ length: el.lineCount || 5 }).map((_, i) => (
                              <div key={i} className="border-b border-slate-300" />
                            ))}
                          </div>
                        </div>
                      )}
                      {el.type === 'gridBox' && (
                        <div className="flex h-full flex-col">
                          {el.title && (
                            <div className="mb-1 flex justify-between text-xs font-semibold">
                              <span>{el.title}</span>
                              {el.points ? <span className="font-mono-tabular">({el.points} P.)</span> : null}
                            </div>
                          )}
                          <div
                            className="flex-1 rounded border border-slate-300"
                            style={{
                              backgroundImage:
                                'linear-gradient(to right, #e2e8f0 1px, transparent 1px), linear-gradient(to bottom, #e2e8f0 1px, transparent 1px)',
                              backgroundSize: '18px 18px',
                            }}
                          />
                        </div>
                      )}
                      {el.type === 'drawingArea' && (
                        <div className="flex h-full flex-col">
                          <div className="mb-1 text-xs font-semibold">{el.title || 'Zeichnungsfläche'}</div>
                          <div className="flex-1 rounded border border-dashed border-slate-400 bg-slate-50/40" />
                        </div>
                      )}
                      {el.type === 'formula' && (
                        <div className="flex h-full flex-col justify-center">
                          {el.title && <div className="mb-1 text-xs font-semibold">{el.title}</div>}
                          {el.content && <div className="mb-1 text-xs">{el.content}</div>}
                          <div className="text-center text-base">
                            <MathFormula latex={el.latex || 'f(x)=x'} displayMode />
                          </div>
                        </div>
                      )}
                      {el.type === 'multipleChoice' && (
                        <div>
                          <div className="mb-1.5 flex justify-between text-xs font-semibold">
                            <span>{el.taskNumber ? `Aufgabe ${el.taskNumber}: ` : ''}{el.content}</span>
                            {el.points ? <span className="font-mono-tabular">({el.points} P.)</span> : null}
                          </div>
                          <div className="space-y-1 text-xs">
                            {(el.options || []).map((opt, idx) => (
                              <div key={idx} className="flex items-center gap-2">
                                <span className="inline-block h-3.5 w-3.5 rounded-xs border border-slate-500" />
                                <span>{opt}</span>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}
                      {el.type === 'trueFalse' && (
                        <div>
                          <div className="mb-1.5 flex justify-between text-xs font-semibold">
                            <span>{el.taskNumber ? `Aufgabe ${el.taskNumber}: Wahr oder Falsch?` : 'Wahr oder Falsch?'}</span>
                            {el.points ? <span className="font-mono-tabular">({el.points} P.)</span> : null}
                          </div>
                          <div className="space-y-1 text-xs">
                            {(el.trueFalseItems || []).map((tf, idx) => (
                              <div key={idx} className="flex items-center justify-between gap-2 border-b border-slate-100 pb-0.5">
                                <span className="truncate">{tf.statement}</span>
                                <span className="shrink-0 text-[11px] text-slate-600">[ ] Wahr  [ ] Falsch</span>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}
                      {el.type === 'matching' && (
                        <div>
                          <div className="mb-1.5 flex justify-between text-xs font-semibold">
                            <span>{el.taskNumber ? `Aufgabe ${el.taskNumber}: Ordne zu` : 'Zuordnungsaufgabe'}</span>
                            {el.points ? <span className="font-mono-tabular">({el.points} P.)</span> : null}
                          </div>
                          <div className="space-y-1.5 text-xs">
                            {(el.matchingPairs || []).map((pair, idx) => (
                              <div key={idx} className="flex items-center justify-between gap-3">
                                <span className="rounded border border-slate-300 px-2 py-0.5">{pair.left}</span>
                                <span className="flex-1 border-b border-dotted border-slate-400" />
                                <span className="rounded border border-slate-300 px-2 py-0.5">{pair.right}</span>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}
                      {el.type === 'table' && el.tableData && (
                        <table className="h-full w-full border-collapse text-xs">
                          <tbody>
                            {el.tableData.map((row, rIdx) => (
                              <tr key={rIdx}>
                                {row.map((cell, cIdx) => (
                                  <td key={cIdx} className={`border border-slate-400 px-2 py-1 ${rIdx === 0 ? 'bg-slate-100 font-semibold' : ''}`}>
                                    {cell}
                                  </td>
                                ))}
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      )}
                      {el.type === 'chart' && el.chartData && (
                        <div className="flex h-full flex-col">
                          <div className="mb-1 text-xs font-semibold">{el.title || 'Diagramm'}</div>
                          <div className="flex flex-1 items-end gap-3 border-b border-l border-slate-400 px-3 pt-3">
                            {(() => {
                              const maxV = Math.max(1, ...el.chartData.map((d) => d.value));
                              return el.chartData.map((d, idx) => (
                                <div key={idx} className="flex flex-1 flex-col items-center gap-1 h-full justify-end">
                                  <div
                                    style={{ height: `${Math.round((d.value / maxV) * 80)}%` }}
                                    className="w-full rounded-t bg-[var(--accent)]"
                                  />
                                  <span className="text-[10px] text-slate-600">{d.label}</span>
                                </div>
                              ));
                            })()}
                          </div>
                        </div>
                      )}
                      {el.type === 'image' && el.imageUrl && (
                        <img src={el.imageUrl} alt={el.content} className="h-full w-full object-contain" />
                      )}

                      {/* Resize Handle */}
                      {isSel && (
                        <div
                          onMouseDown={(e) => startDrag(el, 'resize', e)}
                          className="no-print absolute bottom-0 right-0 h-3.5 w-3.5 cursor-nwse-resize rounded-tl bg-[var(--accent)]"
                        />
                      )}
                    </div>
                  );
                })}
                <div className="absolute bottom-3 right-6 text-[11px] font-mono-tabular text-slate-400">
                  {activeWs.subject} · {activeWs.gradeLevel} · Seite {activePage} / {activeWs.pageCount}
                </div>
              </div>
            </div>

            {/* Right Element Properties Inspector */}
            <div className="no-print w-72 shrink-0 overflow-y-auto border-l border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-[#141720]">
              {selectedEl ? (
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <h3 className="font-display text-xs font-semibold text-slate-900 dark:text-slate-100">
                      Element bearbeiten
                    </h3>
                    <div className="flex items-center gap-1">
                      <button
                        onClick={() => {
                          const clone = { ...JSON.parse(JSON.stringify(selectedEl)), id: uid('wse'), x: selectedEl.x + 16, y: selectedEl.y + 16 };
                          updateWs((ws) => ({ ...ws, elements: [...ws.elements, clone] }));
                          setSelectedElId(clone.id);
                        }}
                        className="rounded p-1 text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800"
                        title="Duplizieren"
                      >
                        <Copy className="h-3.5 w-3.5" />
                      </button>
                      <button
                        onClick={() => {
                          updateWs((ws) => ({ ...ws, elements: ws.elements.filter((e) => e.id !== selectedEl.id) }));
                          setSelectedElId(null);
                        }}
                        className="rounded p-1 text-red-500 hover:bg-red-50 dark:hover:bg-red-950/30"
                        title="Löschen"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>

                  {selectedEl.title !== undefined && (
                    <div>
                      <label className="mb-1 block text-xs text-slate-500">Titel / Überschrift</label>
                      <input
                        value={selectedEl.title || ''}
                        onChange={(e) => updateSelected({ title: e.target.value })}
                        className="w-full rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs dark:border-slate-700 dark:bg-slate-900 dark:text-white"
                      />
                    </div>
                  )}

                  {selectedEl.type !== 'image' && (
                    <div>
                      <label className="mb-1 block text-xs text-slate-500">Inhalt / Text</label>
                      <textarea
                        rows={4}
                        value={selectedEl.content}
                        onChange={(e) => updateSelected({ content: e.target.value })}
                        className="w-full rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs dark:border-slate-700 dark:bg-slate-900 dark:text-white"
                      />
                    </div>
                  )}

                  {selectedEl.type === 'formula' && (
                    <div>
                      <label className="mb-1 block text-xs text-slate-500">LaTeX-Formel</label>
                      <input
                        value={selectedEl.latex || ''}
                        onChange={(e) => updateSelected({ latex: e.target.value })}
                        className="font-mono-tabular w-full rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs dark:border-slate-700 dark:bg-slate-900 dark:text-white"
                      />
                    </div>
                  )}

                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className="mb-1 block text-xs text-slate-500">Aufgaben-Nr.</label>
                      <input
                        type="number"
                        value={selectedEl.taskNumber || ''}
                        onChange={(e) => updateSelected({ taskNumber: e.target.value ? Number(e.target.value) : undefined })}
                        className="w-full rounded-lg border border-slate-200 px-2 py-1 text-xs dark:border-slate-700 dark:bg-slate-900 dark:text-white"
                      />
                    </div>
                    <div>
                      <label className="mb-1 block text-xs text-slate-500">Punkte</label>
                      <input
                        type="number"
                        value={selectedEl.points || ''}
                        onChange={(e) => updateSelected({ points: e.target.value ? Number(e.target.value) : undefined })}
                        className="w-full rounded-lg border border-slate-200 px-2 py-1 text-xs dark:border-slate-700 dark:bg-slate-900 dark:text-white"
                      />
                    </div>
                  </div>

                  {(selectedEl.type === 'writingLines' || selectedEl.type === 'freeAnswer') && (
                    <div>
                      <label className="mb-1 block text-xs text-slate-500">Anzahl Linien</label>
                      <input
                        type="number"
                        min={1}
                        max={20}
                        value={selectedEl.lineCount || 5}
                        onChange={(e) => updateSelected({ lineCount: Number(e.target.value) || 5 })}
                        className="w-full rounded-lg border border-slate-200 px-2 py-1 text-xs dark:border-slate-700 dark:bg-slate-900 dark:text-white"
                      />
                    </div>
                  )}

                  {selectedEl.type === 'multipleChoice' && (
                    <div>
                      <label className="mb-1 block text-xs text-slate-500">Antwortoptionen (eine pro Zeile)</label>
                      <textarea
                        rows={4}
                        value={(selectedEl.options || []).join('\n')}
                        onChange={(e) => updateSelected({ options: e.target.value.split('\n') })}
                        className="w-full rounded-lg border border-slate-200 px-2 py-1.5 text-xs dark:border-slate-700 dark:bg-slate-900 dark:text-white"
                      />
                    </div>
                  )}

                  {selectedEl.type === 'table' && selectedEl.tableData && (
                    <div>
                      <label className="mb-1 block text-xs text-slate-500">Tabellenzellen (CSV mit ;)</label>
                      <textarea
                        rows={4}
                        value={selectedEl.tableData.map((r) => r.join(';')).join('\n')}
                        onChange={(e) =>
                          updateSelected({
                            tableData: e.target.value.split('\n').map((row) => row.split(';')),
                          })
                        }
                        className="font-mono-tabular w-full rounded-lg border border-slate-200 px-2 py-1.5 text-xs dark:border-slate-700 dark:bg-slate-900 dark:text-white"
                      />
                    </div>
                  )}

                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className="mb-1 block text-xs text-slate-500">Breite (px)</label>
                      <input
                        type="number"
                        value={selectedEl.width}
                        onChange={(e) => updateSelected({ width: Number(e.target.value) || 100 })}
                        className="w-full rounded-lg border border-slate-200 px-2 py-1 text-xs dark:border-slate-700 dark:bg-slate-900 dark:text-white"
                      />
                    </div>
                    <div>
                      <label className="mb-1 block text-xs text-slate-500">Höhe (px)</label>
                      <input
                        type="number"
                        value={selectedEl.height}
                        onChange={(e) => updateSelected({ height: Number(e.target.value) || 60 })}
                        className="w-full rounded-lg border border-slate-200 px-2 py-1 text-xs dark:border-slate-700 dark:bg-slate-900 dark:text-white"
                      />
                    </div>
                  </div>
                </div>
              ) : (
                <div className="text-xs text-slate-500">
                  Klicken Sie ein Element auf dem Arbeitsblatt an, um Inhalt, Punkte, Größe oder Optionen zu bearbeiten. Ziehen Sie Elemente frei per Maus und skalieren Sie sie an der rechten unteren Ecke.
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
