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
  SlidersHorizontal,
  Info,
  Minus,
  GitCommitHorizontal,
  BookA,
  ArrowUpToLine,
  ArrowDownToLine,
  LayoutGrid,
  Check,
} from 'lucide-react';
import { MediaItem, WorksheetElement, WorksheetElementType, WorksheetProject } from '../types/studio';
import { uid } from '../services/storage';
import { MathFormula } from '../components/MathFormula';
import { ClozeRenderer, ClozeTextBuilder } from '../components/ClozeTextBuilder';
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
  { type: 'headerBanner', label: 'Kopfbanner', icon: LayoutGrid },
  { type: 'nameDate', label: 'Name & Datum', icon: AlignJustify },
  { type: 'taskBox', label: 'Aufgabenfeld', icon: ListChecks },
  { type: 'infoBox', label: 'Merksatz-Box', icon: Info },
  { type: 'text', label: 'Textfeld', icon: Type },
  { type: 'writingLines', label: 'Schreiblinien', icon: AlignJustify },
  { type: 'freeAnswer', label: 'Freie Antwort', icon: AlignJustify },
  { type: 'gridBox', label: 'Rechenkästchen', icon: Grid },
  { type: 'calcBox', label: 'Rechenfeld', icon: Sigma },
  { type: 'formula', label: 'Mathe-Formel', icon: Sigma },
  { type: 'multipleChoice', label: 'Multiple-Choice', icon: CheckSquare },
  { type: 'fillBlank', label: 'Lückentext', icon: AlignJustify },
  { type: 'matching', label: 'Zuordnung', icon: ArrowLeftRight },
  { type: 'trueFalse', label: 'Wahr / Falsch', icon: CheckSquare },
  { type: 'checklist', label: 'Checkliste', icon: ListChecks },
  { type: 'timeline', label: 'Zeitstrahl', icon: GitCommitHorizontal },
  { type: 'vocabList', label: 'Vokabelliste', icon: BookA },
  { type: 'drawingArea', label: 'Zeichnungsfläche', icon: PenTool },
  { type: 'table', label: 'Tabelle', icon: Table2 },
  { type: 'chart', label: 'Diagramm', icon: BarChart3 },
  { type: 'divider', label: 'Trennlinie', icon: Minus },
  { type: 'pointsBox', label: 'Punktebox', icon: Award },
  { type: 'rubric', label: 'Bewertungsraster', icon: Award },
  { type: 'image', label: 'Bild einfügen', icon: ImageIcon },
];

const TASK_EL_TYPES: WorksheetElementType[] = [
  'taskBox',
  'multipleChoice',
  'fillBlank',
  'matching',
  'trueFalse',
  'freeAnswer',
  'writingLines',
  'gridBox',
  'calcBox',
  'drawingArea',
  'formula',
  'table',
  'chart',
  'vocabList',
  'checklist',
  'timeline',
];

export const WorksheetDesignerModule: React.FC<WorksheetDesignerModuleProps> = ({
  worksheets,
  media,
  selectedId,
  onSelectId,
  onChangeWorksheets,
  pendingInsert,
}) => {
  const activeWs = worksheets.find((w) => w.id === selectedId) || worksheets[0] || null;
  const [selectedElId, setSelectedElId] = useState<string | null>(null);
  const [inspectorTab, setInspectorTab] = useState<'content' | 'style' | 'sheet'>('content');
  const [activePage, setActivePage] = useState(1);
  const [zoom, setZoom] = useState(1);
  const [exporting, setExporting] = useState(false);

  const pageRefs = useRef<(HTMLDivElement | null)[]>([]);
  const imageUploadRef = useRef<HTMLInputElement | null>(null);
  const titleInputRef = useRef<HTMLInputElement | HTMLTextAreaElement | null>(null);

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
      showPoints: true,
      points: pendingInsert.kind === 'svgImage' ? 0 : 4,
    };
    updateWs((ws) => ({ ...ws, elements: [...ws.elements, newEl] }));
    setSelectedElId(newEl.id);
    setInspectorTab('content');
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pendingInsert?.nonce]);

  const createNewWorksheet = () => {
    const ws: WorksheetProject = {
      id: uid('ws'),
      title: 'Neues Arbeitsblatt',
      subject: 'Allgemein',
      gradeLevel: 'Klasse 7',
      pageCount: 1,
      showPointsGlobal: true,
      showHeaderFooter: true,
      headerText: '',
      footerText: '',
      pageBgColor: '#ffffff',
      snapToGrid: true,
      elements: [],
      updatedAt: new Date().toISOString(),
    };
    onChangeWorksheets([ws, ...worksheets]);
    onSelectId(ws.id);
    setActivePage(1);
    setSelectedElId(null);
  };

  const addElement = (type: WorksheetElementType) => {
    if (!activeWs) return;
    if (type === 'image') {
      imageUploadRef.current?.click();
      return;
    }
    const isTask = TASK_EL_TYPES.includes(type);
    const nextTaskNum = activeWs.elements.filter((e) => e.taskNumber || e.showTaskNumber).length + 1;

    const base: WorksheetElement = {
      id: uid('wse'),
      type,
      page: activePage,
      x: 44,
      y: 60 + (activeWs.elements.filter((e) => e.page === activePage).length % 6) * 44,
      width:
        type === 'title' || type === 'subtitle' || type === 'nameDate' || type === 'headerBanner' || type === 'divider'
          ? 706
          : 360,
      height:
        type === 'title'
          ? 52
          : type === 'divider'
          ? 24
          : type === 'subtitle' || type === 'nameDate'
          ? 44
          : type === 'headerBanner'
          ? 84
          : type === 'gridBox' || type === 'drawingArea'
          ? 180
          : type === 'multipleChoice' || type === 'matching' || type === 'trueFalse' || type === 'fillBlank'
          ? 165
          : 120,
      title:
        type === 'taskBox'
          ? 'Aufgabe'
          : type === 'infoBox'
          ? 'Merke'
          : type === 'calcBox'
          ? 'Rechenweg'
          : type === 'drawingArea'
          ? 'Zeichnungsfläche'
          : type === 'pointsBox'
          ? 'Punkteübersicht'
          : type === 'rubric'
          ? 'Bewertungsraster'
          : type === 'checklist'
          ? 'Checkliste'
          : type === 'timeline'
          ? 'Zeitstrahl'
          : type === 'vocabList'
          ? 'Vokabeln'
          : undefined,
      taskNumber: isTask ? nextTaskNum : undefined,
      showTaskNumber: ['taskBox', 'multipleChoice', 'fillBlank', 'matching', 'trueFalse', 'freeAnswer'].includes(type),
      points: ['taskBox', 'multipleChoice', 'fillBlank', 'matching', 'trueFalse', 'freeAnswer'].includes(type) ? 4 : 0,
      showPoints: ['taskBox', 'multipleChoice', 'fillBlank', 'matching', 'trueFalse', 'freeAnswer'].includes(type),
      content:
        type === 'title'
          ? 'Überschrift des Arbeitsblatts'
          : type === 'subtitle'
          ? 'Untertitel / Themenbereich'
          : type === 'headerBanner'
          ? 'Fach · Klasse · Datum'
          : type === 'nameDate'
          ? 'Name: __________________________   Klasse: ________   Datum: ____________'
          : type === 'infoBox'
          ? 'Wichtiger Merksatz oder Regel für die Schülerinnen und Schüler.'
          : type === 'fillBlank'
          ? 'Berlin ist die [[1:Hauptstadt]] von Deutschland und liegt an der [[2:Spree]].'
          : type === 'pointsBox'
          ? 'Erreichte Punkte: ____ / {{TOTAL}}   Note: ______'
          : type === 'rubric'
          ? 'Kriterien: Vollständigkeit · Fachsprache · Darstellung'
          : type === 'divider'
          ? ''
          : 'Aufgabenstellung hier bearbeiten…',
      lineCount: type === 'writingLines' || type === 'freeAnswer' ? 5 : undefined,
      lineSpacingPx: 24,
      gridSizePx: 18,
      bgColor: type === 'infoBox' ? '#eff6ff' : type === 'headerBanner' ? '#0f172a' : 'transparent',
      textColor: type === 'headerBanner' ? '#ffffff' : '#0f172a',
      borderColor: type === 'infoBox' ? '#3b82f6' : '#cbd5e1',
      borderWidth: 1,
      borderStyle:
        ['taskBox', 'infoBox', 'calcBox', 'drawingArea', 'pointsBox', 'rubric', 'formula', 'fillBlank', 'multipleChoice', 'matching', 'trueFalse', 'checklist', 'timeline'].includes(type)
          ? 'solid'
          : 'none',
      borderRadius: 8,
      paddingPx: 10,
      fontSize: type === 'title' ? 22 : type === 'subtitle' ? 16 : 13,
      fontFamily: 'DM Sans',
      fontWeight: type === 'title' ? 'bold' : 'normal',
      textAlign: type === 'title' ? 'center' : 'left',
      latex: type === 'formula' ? 'a^2 + b^2 = c^2' : undefined,
      options: type === 'multipleChoice' ? ['Antwort A', 'Antwort B', 'Antwort C', 'Antwort D'] : undefined,
      correctIndex: type === 'multipleChoice' ? 0 : undefined,
      multiSelect: false,
      clozeWords: type === 'fillBlank' ? ['Hauptstadt', 'Spree'] : undefined,
      showWordBank: true,
      shuffleWordBank: false,
      showGapNumbers: true,
      gapStyle: 'line',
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
      checklistItems: type === 'checklist' ? ['Material bereitgelegt', 'Aufgaben gelöst', 'Ergebnisse kontrolliert'] : undefined,
      timelineSteps:
        type === 'timeline'
          ? [
              { label: 'Schritt 1', detail: 'Start / Ereignis' },
              { label: 'Schritt 2', detail: 'Entwicklung' },
              { label: 'Schritt 3', detail: 'Ergebnis' },
            ]
          : undefined,
      vocabPairs:
        type === 'vocabList'
          ? [
              { term: 'environment', translation: 'Umwelt' },
              { term: 'discover', translation: 'entdecken' },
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
    };

    updateWs((ws) => ({ ...ws, elements: [...ws.elements, base] }));
    setSelectedElId(base.id);
    setInspectorTab('content');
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
        borderWidth: 0,
        borderStyle: 'none',
        borderRadius: 8,
        paddingPx: 4,
      };
      updateWs((ws) => ({ ...ws, elements: [...ws.elements, el] }));
      setSelectedElId(el.id);
      setInspectorTab('content');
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

  const moveLayer = (dir: 'front' | 'back') => {
    if (!activeWs || !selectedEl) return;
    const others = activeWs.elements.filter((e) => e.id !== selectedEl.id);
    const next = dir === 'front' ? [...others, selectedEl] : [selectedEl, ...others];
    updateWs((ws) => ({ ...ws, elements: next }));
  };

  const startDrag = (el: WorksheetElement, mode: 'move' | 'resize', ev: React.MouseEvent) => {
    ev.stopPropagation();
    setSelectedElId(el.id);
    if (inspectorTab === 'sheet') setInspectorTab('content');

    const startX = ev.clientX;
    const startY = ev.clientY;
    const origX = el.x;
    const origY = el.y;
    const origW = el.width;
    const origH = el.height;
    const snap = activeWs?.snapToGrid !== false ? 4 : 1;

    const onMove = (m: MouseEvent) => {
      const dx = (m.clientX - startX) / zoom;
      const dy = (m.clientY - startY) / zoom;
      updateWs((ws) => ({
        ...ws,
        elements: ws.elements.map((item) => {
          if (item.id !== el.id) return item;
          if (mode === 'move') {
            return {
              ...item,
              x: Math.max(4, Math.min(794 - item.width - 4, Math.round((origX + dx) / snap) * snap)),
              y: Math.max(4, Math.min(1123 - item.height - 4, Math.round((origY + dy) / snap) * snap)),
            };
          }
          return {
            ...item,
            width: Math.max(60, Math.min(794 - item.x - 4, Math.round((origW + dx) / snap) * snap)),
            height: Math.max(20, Math.min(1123 - item.y - 4, Math.round((origH + dy) / snap) * snap)),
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

  const totalWorksheetPoints = activeWs
    ? activeWs.elements.reduce((sum, el) => {
        const activePts = activeWs.showPointsGlobal !== false && el.showPoints !== false;
        return sum + (activePts ? Number(el.points) || 0 : 0);
      }, 0)
    : 0;

  const shouldShowElementHeader = (el: WorksheetElement) => {
    const showPts = Boolean(
      activeWs?.showPointsGlobal !== false &&
        el.showPoints !== false &&
        ((el.points !== undefined && el.points > 0) || el.showPoints === true)
    );
    const showNum = Boolean(el.showTaskNumber && el.taskNumber);
    return showPts || showNum || Boolean(el.title);
  };

  const renderElementHeader = (el: WorksheetElement) => {
    if (!shouldShowElementHeader(el)) return null;
    const showPts = Boolean(
      activeWs?.showPointsGlobal !== false &&
        el.showPoints !== false &&
        ((el.points !== undefined && el.points > 0) || el.showPoints === true)
    );
    const showNum = Boolean(el.showTaskNumber && el.taskNumber);

    return (
      <div className="mb-1.5 flex items-center justify-between gap-2 text-xs font-semibold">
        <span className="truncate">
          {showNum ? `Aufgabe ${el.taskNumber}` : ''}
          {showNum && el.title ? ' · ' : ''}
          {el.title || ''}
        </span>
        {showPts && (
          <span className="font-mono-tabular shrink-0 rounded bg-slate-100 px-1.5 py-0.5 text-[11px] font-semibold text-slate-700">
            {el.points ?? 0} {el.points === 1 ? 'Punkt' : 'Punkte'}
          </span>
        )}
      </div>
    );
  };

  return (
    <div className="print-shell flex h-full overflow-hidden">
      {/* Left Palette & Worksheet List */}
      <div className="no-print flex w-64 shrink-0 flex-col border-r border-slate-200 bg-white dark:border-slate-800 dark:bg-[#141720]">
        <div className="flex items-center justify-between border-b border-slate-200 px-4 py-3 dark:border-slate-800">
          <span className="font-display text-xs font-semibold text-slate-700 dark:text-slate-300">
            Arbeitsblätter ({worksheets.length})
          </span>
          <button
            onClick={createNewWorksheet}
            className="flex items-center gap-1 rounded-lg bg-[var(--accent)] px-2.5 py-1.5 text-xs font-medium text-white hover:bg-[var(--accent-hover)]"
          >
            <Plus className="h-3.5 w-3.5" /> Neu
          </button>
        </div>

        <div className="max-h-36 space-y-1 overflow-y-auto border-b border-slate-200 p-2 dark:border-slate-800">
          {worksheets.length === 0 && (
            <div className="px-2 py-3 text-center text-[11px] text-slate-400">
              Noch keine Arbeitsblätter.
            </div>
          )}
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
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  const rem = worksheets.filter((x) => x.id !== ws.id);
                  onChangeWorksheets(rem);
                  if (rem[0]) onSelectId(rem[0].id);
                  setSelectedElId(null);
                }}
                className="hidden text-slate-400 hover:text-red-600 group-hover:block"
              >
                <Trash2 className="h-3 w-3" />
              </button>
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
                  disabled={!activeWs}
                  onClick={() => addElement(item.type)}
                  className="flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-2 py-2 text-left text-[11px] font-medium text-slate-700 hover:border-[var(--accent)] hover:text-[var(--accent)] disabled:opacity-40 dark:border-slate-700 dark:bg-slate-800/70 dark:text-slate-200"
                >
                  <Icon className="h-3.5 w-3.5 shrink-0" />
                  <span className="truncate">{item.label}</span>
                </button>
              );
            })}
          </div>
          {media.length > 0 && activeWs && (
            <div className="mt-4">
              <div className="mb-1.5 text-xs font-medium text-slate-500">Aus Mediathek</div>
              <div className="grid grid-cols-3 gap-1.5">
                {media.slice(0, 6).map((m) => (
                  <button
                    key={m.id}
                    onClick={() => {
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
                      setSelectedElId(el.id);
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

      {/* Center Interactive Canvas OR Empty State */}
      {!activeWs ? (
        <div className="flex flex-1 flex-col items-center justify-center p-8 text-center">
          <div className="max-w-md rounded-2xl border border-dashed border-slate-300 bg-white p-10 dark:border-slate-700 dark:bg-[#141720]">
            <LayoutGrid className="mx-auto mb-3 h-9 w-9 text-[var(--accent)]" />
            <h2 className="font-display text-lg font-semibold">Noch kein Arbeitsblatt vorhanden</h2>
            <p className="mt-1.5 text-xs text-slate-500">
              Erstellen Sie ein leeres Arbeitsblatt und gestalten Sie es frei mit Aufgaben, Lückentexten, Kästchen, Formeln, Tabellen und Diagrammen.
            </p>
            <button
              onClick={createNewWorksheet}
              className="mt-5 inline-flex items-center gap-2 rounded-xl bg-[var(--accent)] px-5 py-2.5 text-xs font-semibold text-white hover:bg-[var(--accent-hover)]"
            >
              <Plus className="h-4 w-4" /> Neues Arbeitsblatt erstellen
            </button>
          </div>
        </div>
      ) : (
        <div className="print-shell flex flex-1 flex-col overflow-hidden">
          <div className="no-print flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 bg-white px-4 py-2 dark:border-slate-800 dark:bg-[#141720]">
            <div className="flex flex-wrap items-center gap-2">
              <input
                value={activeWs.title}
                onChange={(e) => updateWs((ws) => ({ ...ws, title: e.target.value }))}
                className="w-52 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs font-semibold text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-white"
              />
              <input
                value={activeWs.subject}
                onChange={(e) => updateWs((ws) => ({ ...ws, subject: e.target.value }))}
                className="w-24 rounded-lg border border-slate-200 bg-white px-2 py-1 text-xs dark:border-slate-700 dark:bg-slate-900 dark:text-white"
                placeholder="Fach"
              />
              <input
                value={activeWs.gradeLevel}
                onChange={(e) => updateWs((ws) => ({ ...ws, gradeLevel: e.target.value }))}
                className="w-24 rounded-lg border border-slate-200 bg-white px-2 py-1 text-xs dark:border-slate-700 dark:bg-slate-900 dark:text-white"
                placeholder="Klasse"
              />
              <span className="font-mono-tabular text-xs font-medium text-slate-500">
                Gesamt: {totalWorksheetPoints} P.
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <select
                value={zoom}
                onChange={(e) => setZoom(Number(e.target.value))}
                className="rounded-lg border border-slate-200 bg-white px-2 py-1 text-xs dark:border-slate-700 dark:bg-slate-900"
              >
                <option value={0.75}>75%</option>
                <option value={1}>100%</option>
                <option value={1.2}>120%</option>
              </select>

              <div className="flex items-center gap-1 rounded-lg bg-slate-100 p-0.5 dark:bg-slate-800">
                {Array.from({ length: activeWs.pageCount }).map((_, idx) => (
                  <button
                    key={idx}
                    onClick={() => {
                      setActivePage(idx + 1);
                      pageRefs.current[idx]?.scrollIntoView({ behavior: 'smooth', block: 'start' });
                    }}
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
                onClick={() => {
                  setSelectedElId(null);
                  setInspectorTab('sheet');
                }}
                className="flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-medium hover:bg-slate-50 dark:border-slate-700"
              >
                <SlidersHorizontal className="h-3.5 w-3.5" /> Blatt
              </button>

              <button
                onClick={async () => {
                  const validPages = pageRefs.current
                    .slice(0, activeWs.pageCount)
                    .filter((el): el is HTMLDivElement => Boolean(el));
                  if (validPages.length === 0) return;
                  setSelectedElId(null);
                  setExporting(true);
                  try {
                    await exportElementsToPdf(validPages, activeWs.title, 'portrait', 'a4');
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
                  const targetPage = pageRefs.current[activePage - 1] || pageRefs.current[0];
                  if (targetPage) {
                    setSelectedElId(null);
                    exportElementToPng(targetPage, activeWs.title);
                  }
                }}
                className="rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200"
              >
                PNG
              </button>
              <button
                onClick={() => {
                  setSelectedElId(null);
                  requestAnimationFrame(() => window.print());
                }}
                className="rounded-lg border border-slate-200 p-1.5 text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200"
                title="Drucken"
              >
                <Printer className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>

          <div className="print-shell flex flex-1 overflow-hidden">
            {/* A4 Visual Designer Canvas (all pages stacked cleanly) */}
            <div
              onClick={(e) => {
                if (e.target === e.currentTarget) setSelectedElId(null);
              }}
              className="print-scroll-area flex-1 overflow-auto bg-[#e9ecf2] p-8 dark:bg-[#0b0d12]"
            >
              <div className="print-page-stack mx-auto flex flex-col items-center gap-8">
                {Array.from({ length: activeWs.pageCount }).map((_, pageIdx) => {
                  const pageNum = pageIdx + 1;
                  const elsOnPage = activeWs.elements.filter((e) => e.page === pageNum);
                  return (
                    <div
                      key={pageNum}
                      className="print-scale-box shrink-0"
                      style={{
                        width: `${Math.round(794 * zoom)}px`,
                        height: `${Math.round(1123 * zoom)}px`,
                      }}
                    >
                      <div
                        ref={(el) => {
                          pageRefs.current[pageIdx] = el;
                        }}
                        onClick={(e) => {
                          setActivePage(pageNum);
                          if (e.target === e.currentTarget) setSelectedElId(null);
                        }}
                        style={{
                          width: '794px',
                          height: '1123px',
                          transform: zoom === 1 ? undefined : `scale(${zoom})`,
                          transformOrigin: 'top left',
                          backgroundColor: activeWs.pageBgColor || '#ffffff',
                        }}
                        className={`print-only-page print-clean relative text-slate-900 shadow-lg ${
                          activeWs.pageCount > 1 && activePage === pageNum ? 'ring-2 ring-[var(--accent)]/40' : ''
                        }`}
                      >
                        {activeWs.showHeaderFooter !== false && activeWs.headerText && (
                          <div className="pointer-events-none absolute left-10 right-10 top-3 border-b border-slate-200 pb-1 text-[11px] text-slate-400">
                            {activeWs.headerText}
                          </div>
                        )}

                        {elsOnPage.length === 0 && (
                          <div className="no-print pointer-events-none flex h-full flex-col items-center justify-center text-center text-slate-400">
                            <p className="text-sm font-medium">Leere Arbeitsblatt-Seite {pageNum}</p>
                            <p className="mt-1 text-xs">Wählen Sie links einen Baustein aus, um Elemente hinzuzufügen.</p>
                          </div>
                        )}

                        {elsOnPage.map((el) => {
                          const isSel = selectedElId === el.id;
                          const borderStyleCss =
                            el.borderStyle && el.borderStyle !== 'none'
                              ? `${el.borderWidth ?? 1}px ${el.borderStyle} ${el.borderColor || '#cbd5e1'}`
                              : el.borderWidth && el.borderWidth > 0
                              ? `${el.borderWidth}px solid ${el.borderColor || '#cbd5e1'}`
                              : undefined;

                          return (
                            <div
                              key={el.id}
                              onMouseDown={(e) => {
                                setActivePage(pageNum);
                                startDrag(el, 'move', e);
                              }}
                              onClick={(e) => {
                                e.stopPropagation();
                                setActivePage(pageNum);
                                setSelectedElId(el.id);
                                if (inspectorTab === 'sheet') setInspectorTab('content');
                              }}
                      onDoubleClick={(e) => {
                        e.stopPropagation();
                        setSelectedElId(el.id);
                        setInspectorTab('content');
                        setTimeout(() => titleInputRef.current?.focus(), 40);
                      }}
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
                      }}
                      className={`print-clean group absolute cursor-move select-none overflow-hidden transition-shadow ${
                        isSel ? 'ring-2 ring-[var(--accent)] shadow-md' : 'hover:ring-1 hover:ring-slate-300'
                      }`}
                    >
                      {el.type === 'title' && (
                        <div className="font-display font-bold tracking-tight" style={{ fontSize: `${el.fontSize || 22}px` }}>
                          {el.content}
                        </div>
                      )}

                      {el.type === 'subtitle' && (
                        <div className="font-display font-semibold text-slate-600" style={{ fontSize: `${el.fontSize || 16}px` }}>
                          {el.content}
                        </div>
                      )}

                      {el.type === 'headerBanner' && (
                        <div className="flex h-full flex-col justify-center">
                          <div className="text-[11px] opacity-80">{el.content}</div>
                          <div className="font-display text-lg font-bold">{el.title || activeWs.title}</div>
                        </div>
                      )}

                      {el.type === 'nameDate' && (
                        <div className="flex h-full items-center rounded border border-slate-300 bg-slate-50 px-3 text-xs font-medium">
                          {el.content}
                        </div>
                      )}

                      {el.type === 'divider' && (
                        <div className="flex h-full items-center">
                          <div className="w-full" style={{ borderTop: `${el.borderWidth || 2}px ${el.borderStyle === 'dashed' ? 'dashed' : 'solid'} ${el.borderColor || '#94a3b8'}` }} />
                        </div>
                      )}

                      {(el.type === 'taskBox' ||
                        el.type === 'infoBox' ||
                        el.type === 'calcBox' ||
                        el.type === 'text' ||
                        el.type === 'pointsBox' ||
                        el.type === 'rubric') && (
                        <div className="h-full">
                          {renderElementHeader(el)}
                          <div className="whitespace-pre-wrap leading-relaxed" style={{ fontSize: `${el.fontSize || 12}px` }}>
                            {el.type === 'pointsBox'
                              ? el.content.replace('{{TOTAL}}', String(totalWorksheetPoints))
                              : el.content}
                          </div>
                        </div>
                      )}

                      {el.type === 'fillBlank' && (
                        <div className="h-full overflow-hidden">
                          {renderElementHeader(el)}
                          <ClozeRenderer
                            text={el.content}
                            words={el.clozeWords || []}
                            showWordBank={el.showWordBank !== false}
                            shuffleWordBank={Boolean(el.shuffleWordBank)}
                            showGapNumbers={el.showGapNumbers !== false}
                            gapStyle={el.gapStyle || 'line'}
                            fontSize={el.fontSize || 12}
                          />
                        </div>
                      )}

                      {(el.type === 'writingLines' || el.type === 'freeAnswer') && (
                        <div className="flex h-full flex-col">
                          {renderElementHeader(el)}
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
                          {renderElementHeader(el)}
                          {el.content && <div className="mb-1 text-xs">{el.content}</div>}
                          <div
                            className="flex-1 rounded border border-slate-300"
                            style={{
                              backgroundImage:
                                'linear-gradient(to right, #e2e8f0 1px, transparent 1px), linear-gradient(to bottom, #e2e8f0 1px, transparent 1px)',
                              backgroundSize: `${el.gridSizePx || 18}px ${el.gridSizePx || 18}px`,
                            }}
                          />
                        </div>
                      )}

                      {el.type === 'drawingArea' && (
                        <div className="flex h-full flex-col">
                          {renderElementHeader(el)}
                          {el.content && <div className="mb-1 text-xs">{el.content}</div>}
                          <div className="flex-1 rounded border border-dashed border-slate-400 bg-slate-50/40" />
                        </div>
                      )}

                      {el.type === 'formula' && (
                        <div className="flex h-full flex-col justify-center">
                          {renderElementHeader(el)}
                          {el.content && <div className="mb-1 text-xs">{el.content}</div>}
                          <div className="text-center text-base">
                            <MathFormula latex={el.latex || 'f(x)=x'} displayMode />
                          </div>
                        </div>
                      )}

                      {el.type === 'multipleChoice' && (
                        <div>
                          {renderElementHeader(el)}
                          {el.content && <div className="mb-1.5 text-xs font-medium">{el.content}</div>}
                          <div className="space-y-1 text-xs">
                            {(el.options || []).map((opt, idx) => (
                              <div key={idx} className="flex items-center gap-2">
                                <span
                                  className={`inline-block h-3.5 w-3.5 border border-slate-500 ${
                                    el.multiSelect ? 'rounded-xs' : 'rounded-full'
                                  }`}
                                />
                                <span>{opt}</span>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}

                      {el.type === 'trueFalse' && (
                        <div>
                          {renderElementHeader(el)}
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
                          {renderElementHeader(el)}
                          {el.content && <div className="mb-1.5 text-xs">{el.content}</div>}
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

                      {el.type === 'checklist' && (
                        <div>
                          {renderElementHeader(el)}
                          <div className="space-y-1 text-xs">
                            {(el.checklistItems || []).map((item, idx) => (
                              <div key={idx} className="flex items-center gap-2">
                                <span className="inline-flex h-3.5 w-3.5 items-center justify-center rounded-xs border border-slate-500">
                                  <Check className="h-2.5 w-2.5 opacity-0" />
                                </span>
                                <span>{item}</span>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}

                      {el.type === 'timeline' && (
                        <div className="flex h-full flex-col justify-center">
                          {renderElementHeader(el)}
                          <div className="mt-1 flex items-start justify-between gap-2 border-t-2 border-slate-700 pt-2">
                            {(el.timelineSteps || []).map((st, idx) => (
                              <div key={idx} className="flex-1 text-center text-[11px]">
                                <div className="font-semibold">{st.label}</div>
                                <div className="text-slate-600">{st.detail}</div>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}

                      {el.type === 'vocabList' && (
                        <div>
                          {renderElementHeader(el)}
                          <table className="w-full border-collapse text-xs">
                            <thead>
                              <tr className="bg-slate-100">
                                <th className="border border-slate-300 px-2 py-1 text-left">Begriff / Vokabel</th>
                                <th className="border border-slate-300 px-2 py-1 text-left">Bedeutung</th>
                              </tr>
                            </thead>
                            <tbody>
                              {(el.vocabPairs || []).map((vp, idx) => (
                                <tr key={idx}>
                                  <td className="border border-slate-300 px-2 py-1">{vp.term}</td>
                                  <td className="border border-slate-300 px-2 py-1">{vp.translation}</td>
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        </div>
                      )}

                      {el.type === 'table' && el.tableData && (
                        <div className="flex h-full flex-col">
                          {renderElementHeader(el)}
                          <table className="flex-1 w-full border-collapse text-xs">
                            <tbody>
                              {el.tableData.map((row, rIdx) => (
                                <tr key={rIdx}>
                                  {row.map((cell, cIdx) => (
                                    <td
                                      key={cIdx}
                                      className={`border border-slate-400 px-2 py-1 ${rIdx === 0 ? 'bg-slate-100 font-semibold' : ''}`}
                                    >
                                      {cell}
                                    </td>
                                  ))}
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        </div>
                      )}

                      {el.type === 'chart' && el.chartData && (
                        <div className="flex h-full flex-col">
                          {renderElementHeader(el)}
                          <div className="flex flex-1 items-end gap-3 border-b border-l border-slate-400 px-3 pt-3">
                            {(() => {
                              const maxV = Math.max(1, ...el.chartData.map((d) => d.value));
                              return el.chartData.map((d, idx) => (
                                <div key={idx} className="flex h-full flex-1 flex-col items-center justify-end gap-1">
                                  <span className="font-mono-tabular text-[10px] text-slate-600">{d.value}</span>
                                  <div
                                    style={{ height: `${Math.round((d.value / maxV) * 75)}%` }}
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

                      {isSel && (
                        <div
                          onMouseDown={(e) => startDrag(el, 'resize', e)}
                          onClick={(e) => e.stopPropagation()}
                          className="no-print absolute bottom-0 right-0 h-3.5 w-3.5 cursor-nwse-resize rounded-tl bg-[var(--accent)]"
                        />
                      )}
                    </div>
                  );
                })}

                <div className="pointer-events-none absolute bottom-3 left-10 right-10 flex items-center justify-between text-[11px] font-mono-tabular text-slate-400">
                  <span>{activeWs.showHeaderFooter !== false ? activeWs.footerText || '' : ''}</span>
                  <span>
                    {activeWs.subject} · {activeWs.gradeLevel} · Seite {pageNum} / {activeWs.pageCount}
                  </span>
                </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Right Element & Sheet Settings Inspector */}
            <div className="no-print flex w-84 shrink-0 flex-col border-l border-slate-200 bg-white dark:border-slate-800 dark:bg-[#141720]">
              <div className="flex border-b border-slate-200 bg-slate-50 p-1.5 dark:border-slate-800 dark:bg-slate-900">
                <button
                  onClick={() => setInspectorTab('content')}
                  disabled={!selectedEl}
                  className={`flex-1 rounded-lg py-1.5 text-xs font-medium disabled:opacity-40 ${
                    inspectorTab === 'content' && selectedEl ? 'bg-white text-slate-900 shadow-xs dark:bg-slate-800 dark:text-white' : 'text-slate-500'
                  }`}
                >
                  Inhalt
                </button>
                <button
                  onClick={() => setInspectorTab('style')}
                  disabled={!selectedEl}
                  className={`flex-1 rounded-lg py-1.5 text-xs font-medium disabled:opacity-40 ${
                    inspectorTab === 'style' && selectedEl ? 'bg-white text-slate-900 shadow-xs dark:bg-slate-800 dark:text-white' : 'text-slate-500'
                  }`}
                >
                  Design
                </button>
                <button
                  onClick={() => setInspectorTab('sheet')}
                  className={`flex-1 rounded-lg py-1.5 text-xs font-medium ${
                    inspectorTab === 'sheet' || !selectedEl ? 'bg-white text-slate-900 shadow-xs dark:bg-slate-800 dark:text-white' : 'text-slate-500'
                  }`}
                >
                  Blatt
                </button>
              </div>

              <div className="flex-1 space-y-4 overflow-y-auto p-4">
                {selectedEl && inspectorTab === 'content' && (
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

                    {selectedEl.type !== 'image' && selectedEl.type !== 'divider' && (
                      <div>
                        <label className="mb-1 block text-xs text-slate-500">Titel / Überschrift</label>
                        <input
                          ref={(r) => {
                            titleInputRef.current = r;
                          }}
                          value={selectedEl.title || ''}
                          onChange={(e) => updateSelected({ title: e.target.value })}
                          placeholder="Optionaler Titel…"
                          className="w-full rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs dark:border-slate-700 dark:bg-slate-900 dark:text-white"
                        />
                      </div>
                    )}

                    {/* Points & Task Number Controls (available on ALL task elements!) */}
                    {TASK_EL_TYPES.includes(selectedEl.type) && (
                      <div className="space-y-2 rounded-xl border border-slate-200 bg-slate-50 p-3 dark:border-slate-800 dark:bg-slate-900/50">
                        <div className="grid grid-cols-2 gap-2">
                          <label className="flex items-center gap-1.5 text-xs">
                            <input
                              type="checkbox"
                              checked={Boolean(selectedEl.showTaskNumber)}
                              onChange={(e) =>
                                updateSelected({
                                  showTaskNumber: e.target.checked,
                                  taskNumber: selectedEl.taskNumber || 1,
                                })
                              }
                              className="rounded accent-[var(--accent)]"
                            />
                            Aufgaben-Nr.
                          </label>
                          <label className="flex items-center gap-1.5 text-xs">
                            <input
                              type="checkbox"
                              checked={selectedEl.showPoints !== false && ((selectedEl.points ?? 0) > 0 || selectedEl.showPoints === true)}
                              onChange={(e) =>
                                updateSelected({
                                  showPoints: e.target.checked,
                                  points: e.target.checked ? selectedEl.points || 4 : 0,
                                })
                              }
                              className="rounded accent-[var(--accent)]"
                            />
                            Punktzahl anzeigen
                          </label>
                        </div>
                        <div className="grid grid-cols-2 gap-2">
                          <div>
                            <label className="mb-0.5 block text-[11px] text-slate-500">Nummer</label>
                            <input
                              type="number"
                              min={1}
                              value={selectedEl.taskNumber || ''}
                              onChange={(e) =>
                                updateSelected({
                                  taskNumber: e.target.value ? Number(e.target.value) : undefined,
                                  showTaskNumber: Boolean(e.target.value),
                                })
                              }
                              className="w-full rounded-lg border border-slate-200 bg-white px-2 py-1 text-xs dark:border-slate-700 dark:bg-slate-900 dark:text-white"
                            />
                          </div>
                          <div>
                            <label className="mb-0.5 block text-[11px] text-slate-500">Punkte</label>
                            <input
                              type="number"
                              min={0}
                              step={0.5}
                              value={selectedEl.points ?? ''}
                              onChange={(e) => {
                                const v = e.target.value === '' ? 0 : Number(e.target.value);
                                updateSelected({
                                  points: v,
                                  showPoints: v > 0 || selectedEl.showPoints,
                                });
                              }}
                              className="w-full rounded-lg border border-slate-200 bg-white px-2 py-1 text-xs dark:border-slate-700 dark:bg-slate-900 dark:text-white"
                            />
                          </div>
                        </div>
                      </div>
                    )}

                    {/* Cloze Builder for Lückentext */}
                    {selectedEl.type === 'fillBlank' ? (
                      <ClozeTextBuilder
                        text={selectedEl.content}
                        words={selectedEl.clozeWords || []}
                        showWordBank={selectedEl.showWordBank !== false}
                        shuffleWordBank={Boolean(selectedEl.shuffleWordBank)}
                        showGapNumbers={selectedEl.showGapNumbers !== false}
                        gapStyle={selectedEl.gapStyle || 'line'}
                        onChange={(patch) =>
                          updateSelected({
                            ...(patch.text !== undefined ? { content: patch.text } : {}),
                            ...(patch.words !== undefined ? { clozeWords: patch.words } : {}),
                            ...(patch.showWordBank !== undefined ? { showWordBank: patch.showWordBank } : {}),
                            ...(patch.shuffleWordBank !== undefined ? { shuffleWordBank: patch.shuffleWordBank } : {}),
                            ...(patch.showGapNumbers !== undefined ? { showGapNumbers: patch.showGapNumbers } : {}),
                            ...(patch.gapStyle !== undefined ? { gapStyle: patch.gapStyle } : {}),
                          })
                        }
                      />
                    ) : (
                      selectedEl.type !== 'image' &&
                      selectedEl.type !== 'divider' &&
                      selectedEl.type !== 'trueFalse' &&
                      selectedEl.type !== 'checklist' &&
                      selectedEl.type !== 'timeline' &&
                      selectedEl.type !== 'vocabList' && (
                        <div>
                          <label className="mb-1 block text-xs text-slate-500">Inhalt / Aufgabenstellung</label>
                          <textarea
                            rows={4}
                            value={selectedEl.content}
                            onChange={(e) => updateSelected({ content: e.target.value })}
                            className="w-full rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs dark:border-slate-700 dark:bg-slate-900 dark:text-white"
                          />
                        </div>
                      )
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

                    {(selectedEl.type === 'writingLines' || selectedEl.type === 'freeAnswer') && (
                      <div>
                        <label className="mb-1 block text-xs text-slate-500">Anzahl Schreiblinien</label>
                        <input
                          type="number"
                          min={1}
                          max={25}
                          value={selectedEl.lineCount || 5}
                          onChange={(e) => updateSelected({ lineCount: Number(e.target.value) || 5 })}
                          className="w-full rounded-lg border border-slate-200 px-2 py-1 text-xs dark:border-slate-700 dark:bg-slate-900 dark:text-white"
                        />
                      </div>
                    )}

                    {selectedEl.type === 'gridBox' && (
                      <div>
                        <label className="mb-1 block text-xs text-slate-500">Kästchengröße (px)</label>
                        <select
                          value={selectedEl.gridSizePx || 18}
                          onChange={(e) => updateSelected({ gridSizePx: Number(e.target.value) })}
                          className="w-full rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs dark:border-slate-700 dark:bg-slate-900"
                        >
                          <option value={14}>Klein (4 mm)</option>
                          <option value={18}>Standard (5 mm)</option>
                          <option value={24}>Groß (7 mm)</option>
                          <option value={32}>Sehr groß (10 mm)</option>
                        </select>
                      </div>
                    )}

                    {selectedEl.type === 'multipleChoice' && (
                      <div className="space-y-2">
                        <label className="flex items-center gap-2 text-xs">
                          <input
                            type="checkbox"
                            checked={Boolean(selectedEl.multiSelect)}
                            onChange={(e) => updateSelected({ multiSelect: e.target.checked })}
                            className="rounded accent-[var(--accent)]"
                          />
                          Mehrfachauswahl erlauben (Kästchen)
                        </label>
                        <label className="mb-1 block text-xs text-slate-500">Antwortoptionen (eine pro Zeile)</label>
                        <textarea
                          rows={4}
                          value={(selectedEl.options || []).join('\n')}
                          onChange={(e) => updateSelected({ options: e.target.value.split('\n') })}
                          className="w-full rounded-lg border border-slate-200 px-2 py-1.5 text-xs dark:border-slate-700 dark:bg-slate-900 dark:text-white"
                        />
                      </div>
                    )}

                    {selectedEl.type === 'trueFalse' && (
                      <div className="space-y-2">
                        <div className="flex items-center justify-between">
                          <span className="text-xs text-slate-500">Aussagen</span>
                          <button
                            onClick={() =>
                              updateSelected({
                                trueFalseItems: [...(selectedEl.trueFalseItems || []), { statement: 'Neue Aussage', isTrue: true }],
                              })
                            }
                            className="text-xs font-medium text-[var(--accent)]"
                          >
                            + Aussage
                          </button>
                        </div>
                        {(selectedEl.trueFalseItems || []).map((item, idx) => (
                          <div key={idx} className="flex items-center gap-1.5">
                            <input
                              value={item.statement}
                              onChange={(e) =>
                                updateSelected({
                                  trueFalseItems: (selectedEl.trueFalseItems || []).map((x, i) =>
                                    i === idx ? { ...x, statement: e.target.value } : x
                                  ),
                                })
                              }
                              className="flex-1 rounded border border-slate-200 px-2 py-1 text-xs dark:border-slate-700 dark:bg-slate-900"
                            />
                            <button
                              onClick={() =>
                                updateSelected({
                                  trueFalseItems: (selectedEl.trueFalseItems || []).filter((_, i) => i !== idx),
                                })
                              }
                              className="text-slate-400 hover:text-red-500"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        ))}
                      </div>
                    )}

                    {selectedEl.type === 'matching' && (
                      <div className="space-y-2">
                        <div className="flex items-center justify-between">
                          <span className="text-xs text-slate-500">Zuordnungspaare</span>
                          <button
                            onClick={() =>
                              updateSelected({
                                matchingPairs: [...(selectedEl.matchingPairs || []), { left: 'Links', right: 'Rechts' }],
                              })
                            }
                            className="text-xs font-medium text-[var(--accent)]"
                          >
                            + Paar
                          </button>
                        </div>
                        {(selectedEl.matchingPairs || []).map((pair, idx) => (
                          <div key={idx} className="flex items-center gap-1">
                            <input
                              value={pair.left}
                              onChange={(e) =>
                                updateSelected({
                                  matchingPairs: (selectedEl.matchingPairs || []).map((x, i) =>
                                    i === idx ? { ...x, left: e.target.value } : x
                                  ),
                                })
                              }
                              className="w-1/2 rounded border border-slate-200 px-2 py-1 text-xs dark:border-slate-700 dark:bg-slate-900"
                            />
                            <input
                              value={pair.right}
                              onChange={(e) =>
                                updateSelected({
                                  matchingPairs: (selectedEl.matchingPairs || []).map((x, i) =>
                                    i === idx ? { ...x, right: e.target.value } : x
                                  ),
                                })
                              }
                              className="w-1/2 rounded border border-slate-200 px-2 py-1 text-xs dark:border-slate-700 dark:bg-slate-900"
                            />
                            <button
                              onClick={() =>
                                updateSelected({
                                  matchingPairs: (selectedEl.matchingPairs || []).filter((_, i) => i !== idx),
                                })
                              }
                              className="text-slate-400 hover:text-red-500"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        ))}
                      </div>
                    )}

                    {selectedEl.type === 'checklist' && (
                      <div>
                        <label className="mb-1 block text-xs text-slate-500">Checklisten-Punkte (pro Zeile)</label>
                        <textarea
                          rows={4}
                          value={(selectedEl.checklistItems || []).join('\n')}
                          onChange={(e) => updateSelected({ checklistItems: e.target.value.split('\n') })}
                          className="w-full rounded-lg border border-slate-200 px-2 py-1.5 text-xs dark:border-slate-700 dark:bg-slate-900"
                        />
                      </div>
                    )}

                    {selectedEl.type === 'timeline' && (
                      <div className="space-y-2">
                        <div className="flex items-center justify-between">
                          <span className="text-xs text-slate-500">Stationen</span>
                          <button
                            onClick={() =>
                              updateSelected({
                                timelineSteps: [...(selectedEl.timelineSteps || []), { label: 'Neu', detail: 'Beschreibung' }],
                              })
                            }
                            className="text-xs font-medium text-[var(--accent)]"
                          >
                            + Station
                          </button>
                        </div>
                        {(selectedEl.timelineSteps || []).map((st, idx) => (
                          <div key={idx} className="flex items-center gap-1">
                            <input
                              value={st.label}
                              onChange={(e) =>
                                updateSelected({
                                  timelineSteps: (selectedEl.timelineSteps || []).map((x, i) =>
                                    i === idx ? { ...x, label: e.target.value } : x
                                  ),
                                })
                              }
                              className="w-1/3 rounded border border-slate-200 px-2 py-1 text-xs dark:border-slate-700 dark:bg-slate-900"
                            />
                            <input
                              value={st.detail}
                              onChange={(e) =>
                                updateSelected({
                                  timelineSteps: (selectedEl.timelineSteps || []).map((x, i) =>
                                    i === idx ? { ...x, detail: e.target.value } : x
                                  ),
                                })
                              }
                              className="w-2/3 rounded border border-slate-200 px-2 py-1 text-xs dark:border-slate-700 dark:bg-slate-900"
                            />
                          </div>
                        ))}
                      </div>
                    )}

                    {selectedEl.type === 'vocabList' && (
                      <div className="space-y-2">
                        <div className="flex items-center justify-between">
                          <span className="text-xs text-slate-500">Vokabelpaare</span>
                          <button
                            onClick={() =>
                              updateSelected({
                                vocabPairs: [...(selectedEl.vocabPairs || []), { term: 'word', translation: 'Wort' }],
                              })
                            }
                            className="text-xs font-medium text-[var(--accent)]"
                          >
                            + Vokabel
                          </button>
                        </div>
                        {(selectedEl.vocabPairs || []).map((vp, idx) => (
                          <div key={idx} className="flex items-center gap-1">
                            <input
                              value={vp.term}
                              onChange={(e) =>
                                updateSelected({
                                  vocabPairs: (selectedEl.vocabPairs || []).map((x, i) =>
                                    i === idx ? { ...x, term: e.target.value } : x
                                  ),
                                })
                              }
                              className="w-1/2 rounded border border-slate-200 px-2 py-1 text-xs dark:border-slate-700 dark:bg-slate-900"
                            />
                            <input
                              value={vp.translation}
                              onChange={(e) =>
                                updateSelected({
                                  vocabPairs: (selectedEl.vocabPairs || []).map((x, i) =>
                                    i === idx ? { ...x, translation: e.target.value } : x
                                  ),
                                })
                              }
                              className="w-1/2 rounded border border-slate-200 px-2 py-1 text-xs dark:border-slate-700 dark:bg-slate-900"
                            />
                          </div>
                        ))}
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

                    {selectedEl.type === 'chart' && selectedEl.chartData && (
                      <div>
                        <label className="mb-1 block text-xs text-slate-500">Diagrammdaten (Label;Wert pro Zeile)</label>
                        <textarea
                          rows={4}
                          value={selectedEl.chartData.map((d) => `${d.label};${d.value}`).join('\n')}
                          onChange={(e) =>
                            updateSelected({
                              chartData: e.target.value
                                .split('\n')
                                .map((line) => {
                                  const [label, val] = line.split(';');
                                  return { label: label || '', value: Number(val) || 0 };
                                }),
                            })
                          }
                          className="font-mono-tabular w-full rounded-lg border border-slate-200 px-2 py-1.5 text-xs dark:border-slate-700 dark:bg-slate-900 dark:text-white"
                        />
                      </div>
                    )}
                  </div>
                )}

                {selectedEl && inspectorTab === 'style' && (
                  <div className="space-y-4">
                    <h3 className="font-display text-xs font-semibold">Design & Position</h3>

                    <div className="grid grid-cols-2 gap-2">
                      <div>
                        <label className="mb-1 block text-[11px] text-slate-500">Schriftart</label>
                        <select
                          value={selectedEl.fontFamily || 'DM Sans'}
                          onChange={(e) => updateSelected({ fontFamily: e.target.value })}
                          className="w-full rounded-lg border border-slate-200 bg-white px-2 py-1.5 text-xs dark:border-slate-700 dark:bg-slate-900"
                        >
                          <option value="DM Sans">DM Sans</option>
                          <option value="Plus Jakarta Sans">Jakarta Sans</option>
                          <option value="Georgia">Georgia</option>
                          <option value="JetBrains Mono">Monospace</option>
                        </select>
                      </div>
                      <div>
                        <label className="mb-1 block text-[11px] text-slate-500">Schriftgröße (px)</label>
                        <input
                          type="number"
                          min={9}
                          max={48}
                          value={selectedEl.fontSize || 13}
                          onChange={(e) => updateSelected({ fontSize: Number(e.target.value) || 13 })}
                          className="w-full rounded-lg border border-slate-200 px-2 py-1.5 text-xs dark:border-slate-700 dark:bg-slate-900"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-2">
                      <div>
                        <label className="mb-1 block text-[11px] text-slate-500">Ausrichtung</label>
                        <select
                          value={selectedEl.textAlign || 'left'}
                          onChange={(e) => updateSelected({ textAlign: e.target.value as WorksheetElement['textAlign'] })}
                          className="w-full rounded-lg border border-slate-200 bg-white px-2 py-1.5 text-xs dark:border-slate-700 dark:bg-slate-900"
                        >
                          <option value="left">Links</option>
                          <option value="center">Zentriert</option>
                          <option value="right">Rechts</option>
                        </select>
                      </div>
                      <div className="flex items-end">
                        <button
                          onClick={() =>
                            updateSelected({ fontWeight: selectedEl.fontWeight === 'bold' ? 'normal' : 'bold' })
                          }
                          className={`w-full rounded-lg border py-1.5 text-xs font-semibold ${
                            selectedEl.fontWeight === 'bold'
                              ? 'border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent)]'
                              : 'border-slate-200 dark:border-slate-700'
                          }`}
                        >
                          Fett
                        </button>
                      </div>
                    </div>

                    <div className="grid grid-cols-3 gap-2">
                      <div>
                        <label className="mb-1 block text-[11px] text-slate-500">Text</label>
                        <input
                          type="color"
                          value={selectedEl.textColor || '#0f172a'}
                          onChange={(e) => updateSelected({ textColor: e.target.value })}
                          className="h-8 w-full cursor-pointer rounded border border-slate-200"
                        />
                      </div>
                      <div>
                        <label className="mb-1 block text-[11px] text-slate-500">Hintergrund</label>
                        <input
                          type="color"
                          value={selectedEl.bgColor && selectedEl.bgColor !== 'transparent' ? selectedEl.bgColor : '#ffffff'}
                          onChange={(e) => updateSelected({ bgColor: e.target.value })}
                          className="h-8 w-full cursor-pointer rounded border border-slate-200"
                        />
                      </div>
                      <div>
                        <label className="mb-1 block text-[11px] text-slate-500">Rahmen</label>
                        <input
                          type="color"
                          value={selectedEl.borderColor || '#cbd5e1'}
                          onChange={(e) => updateSelected({ borderColor: e.target.value })}
                          className="h-8 w-full cursor-pointer rounded border border-slate-200"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-3 gap-2">
                      <div>
                        <label className="mb-1 block text-[11px] text-slate-500">Rahmenstil</label>
                        <select
                          value={selectedEl.borderStyle || 'solid'}
                          onChange={(e) => updateSelected({ borderStyle: e.target.value as WorksheetElement['borderStyle'] })}
                          className="w-full rounded-lg border border-slate-200 bg-white px-1.5 py-1 text-xs dark:border-slate-700 dark:bg-slate-900"
                        >
                          <option value="none">Keiner</option>
                          <option value="solid">Durchgezogen</option>
                          <option value="dashed">Gestrichelt</option>
                          <option value="double">Doppelt</option>
                        </select>
                      </div>
                      <div>
                        <label className="mb-1 block text-[11px] text-slate-500">Dicke (px)</label>
                        <input
                          type="number"
                          min={0}
                          max={6}
                          value={selectedEl.borderWidth ?? 1}
                          onChange={(e) => updateSelected({ borderWidth: Number(e.target.value) })}
                          className="w-full rounded-lg border border-slate-200 px-2 py-1 text-xs dark:border-slate-700 dark:bg-slate-900"
                        />
                      </div>
                      <div>
                        <label className="mb-1 block text-[11px] text-slate-500">Radius</label>
                        <input
                          type="number"
                          min={0}
                          max={24}
                          value={selectedEl.borderRadius ?? 8}
                          onChange={(e) => updateSelected({ borderRadius: Number(e.target.value) })}
                          className="w-full rounded-lg border border-slate-200 px-2 py-1 text-xs dark:border-slate-700 dark:bg-slate-900"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-2">
                      <div>
                        <label className="mb-1 block text-[11px] text-slate-500">X (px)</label>
                        <input
                          type="number"
                          value={selectedEl.x}
                          onChange={(e) => updateSelected({ x: Number(e.target.value) || 0 })}
                          className="w-full rounded-lg border border-slate-200 px-2 py-1 text-xs dark:border-slate-700 dark:bg-slate-900"
                        />
                      </div>
                      <div>
                        <label className="mb-1 block text-[11px] text-slate-500">Y (px)</label>
                        <input
                          type="number"
                          value={selectedEl.y}
                          onChange={(e) => updateSelected({ y: Number(e.target.value) || 0 })}
                          className="w-full rounded-lg border border-slate-200 px-2 py-1 text-xs dark:border-slate-700 dark:bg-slate-900"
                        />
                      </div>
                      <div>
                        <label className="mb-1 block text-[11px] text-slate-500">Breite (px)</label>
                        <input
                          type="number"
                          value={selectedEl.width}
                          onChange={(e) => updateSelected({ width: Number(e.target.value) || 100 })}
                          className="w-full rounded-lg border border-slate-200 px-2 py-1 text-xs dark:border-slate-700 dark:bg-slate-900"
                        />
                      </div>
                      <div>
                        <label className="mb-1 block text-[11px] text-slate-500">Höhe (px)</label>
                        <input
                          type="number"
                          value={selectedEl.height}
                          onChange={(e) => updateSelected({ height: Number(e.target.value) || 40 })}
                          className="w-full rounded-lg border border-slate-200 px-2 py-1 text-xs dark:border-slate-700 dark:bg-slate-900"
                        />
                      </div>
                    </div>

                    <div className="flex gap-2">
                      <button
                        onClick={() => moveLayer('front')}
                        className="flex flex-1 items-center justify-center gap-1 rounded-lg border border-slate-200 py-1.5 text-xs hover:bg-slate-50 dark:border-slate-700"
                      >
                        <ArrowUpToLine className="h-3.5 w-3.5" /> Nach vorne
                      </button>
                      <button
                        onClick={() => moveLayer('back')}
                        className="flex flex-1 items-center justify-center gap-1 rounded-lg border border-slate-200 py-1.5 text-xs hover:bg-slate-50 dark:border-slate-700"
                      >
                        <ArrowDownToLine className="h-3.5 w-3.5" /> Nach hinten
                      </button>
                    </div>
                  </div>
                )}

                {(!selectedEl || inspectorTab === 'sheet') && (
                  <div className="space-y-4">
                    <h3 className="font-display text-xs font-semibold">Arbeitsblatt-Einstellungen</h3>
                    <label className="flex items-center gap-2 text-xs">
                      <input
                        type="checkbox"
                        checked={activeWs.showPointsGlobal !== false}
                        onChange={(e) => updateWs((ws) => ({ ...ws, showPointsGlobal: e.target.checked }))}
                        className="rounded accent-[var(--accent)]"
                      />
                      Punktzahlen bei Aufgaben anzeigen
                    </label>
                    <label className="flex items-center gap-2 text-xs">
                      <input
                        type="checkbox"
                        checked={activeWs.snapToGrid !== false}
                        onChange={(e) => updateWs((ws) => ({ ...ws, snapToGrid: e.target.checked }))}
                        className="rounded accent-[var(--accent)]"
                      />
                      Am 4px-Raster ausrichten
                    </label>
                    <label className="flex items-center gap-2 text-xs">
                      <input
                        type="checkbox"
                        checked={activeWs.showHeaderFooter !== false}
                        onChange={(e) => updateWs((ws) => ({ ...ws, showHeaderFooter: e.target.checked }))}
                        className="rounded accent-[var(--accent)]"
                      />
                      Kopf- &amp; Fußzeile anzeigen
                    </label>
                    <div>
                      <label className="mb-1 block text-[11px] text-slate-500">Kopfzeile</label>
                      <input
                        value={activeWs.headerText || ''}
                        onChange={(e) => updateWs((ws) => ({ ...ws, headerText: e.target.value }))}
                        placeholder="z.B. Schule · Fach"
                        className="w-full rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs dark:border-slate-700 dark:bg-slate-900"
                      />
                    </div>
                    <div>
                      <label className="mb-1 block text-[11px] text-slate-500">Fußzeile</label>
                      <input
                        value={activeWs.footerText || ''}
                        onChange={(e) => updateWs((ws) => ({ ...ws, footerText: e.target.value }))}
                        placeholder="Hinweis / Quelle…"
                        className="w-full rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs dark:border-slate-700 dark:bg-slate-900"
                      />
                    </div>
                    <div>
                      <label className="mb-1 block text-[11px] text-slate-500">Seitenhintergrund</label>
                      <input
                        type="color"
                        value={activeWs.pageBgColor || '#ffffff'}
                        onChange={(e) => updateWs((ws) => ({ ...ws, pageBgColor: e.target.value }))}
                        className="h-8 w-full cursor-pointer rounded border border-slate-200"
                      />
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
