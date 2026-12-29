import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Plus,
  Trash2,
  Download,
  Printer,
  Copy,
  ClipboardPaste,
  Scissors,
  Undo2,
  Redo2,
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
  Info,
  Minus,
  GitCommitHorizontal,
  BookA,
  ArrowUpToLine,
  ArrowDownToLine,
  LayoutGrid,
  Sparkles,
  Wand2,
  Eye,
  Lock,
  Unlock,
  Group,
  Ungroup,
  Star,
  Search,
  ListOrdered,
  Tags,
  Shapes,
  BookmarkPlus,
  FileCheck2,
  AlignLeft,
  AlignCenter,
  AlignRight,
  Hash,
  FolderOpen,
  X,
  MessageSquare,
  Clock,
  Crosshair,
  MoveHorizontal,
  Percent,
  CircleDot,
  Grid3x3,
  Shuffle,
  Network,
  GitCompare,
  Scale,
  CreditCard,
  QrCode,
  Palette,
  Columns2,
  CopyPlus,
  ArrowDownWideNarrow,
  ArrowLeft,
  ClipboardList,
  Wrench,
  ArrowUp,
  ArrowDown,
  ImagePlus,
} from 'lucide-react';
import {
  MediaItem,
  TeacherSettings,
  WorksheetElement,
  WorksheetElementType,
  WorksheetProject,
} from '../types/studio';
import { uid } from '../services/storage';
import { ClozeTextBuilder } from '../components/ClozeTextBuilder';
import { exportElementsToPdf, exportElementToPng, exportStructuredDocx } from '../services/exportService';
import { WorksheetElementRenderer } from '../components/WorksheetElementRenderer';
import { WorksheetTaskGeneratorModal } from '../components/WorksheetTaskGeneratorModal';
import { WorksheetSolutionView } from '../components/WorksheetSolutionView';
import { WorksheetAiModal } from '../components/WorksheetAiModal';
import { WorksheetPrintPreviewModal } from '../components/WorksheetPrintPreviewModal';
import { WorksheetPrintSetupModal } from '../components/WorksheetPrintSetupModal';
import { WorksheetImagePickerModal } from '../components/WorksheetImagePickerModal';
import { PaperTemplateGeneratorModal } from '../components/PaperTemplateGeneratorModal';
import { RubricChecklistModal } from '../components/RubricChecklistModal';
import { WorksheetPowerToolsModal } from '../components/WorksheetPowerToolsModal';
import {
  formatSheetVariables,
  getPagePatternStyle,
  WorksheetSheetDecorations,
} from '../components/WorksheetSheetDecorations';
import { SUBJECT_WORKSHEET_TEMPLATES } from '../data/worksheetTemplates';
import { SHEET_DESIGN_PRESETS, SheetDesignPreset } from '../data/worksheetDesigns';
import { EXTRA_BAUSTEINE } from '../data/extraWorksheetBausteine';
import { WorksheetDesignStudioModal } from '../components/WorksheetDesignStudioModal';
import { WorksheetSmartToolsModal } from '../components/WorksheetSmartToolsModal';
import {
  beautifyWorksheet,
  computeSnapGuides,
  SnapGuide,
  swapWorksheetPages,
} from '../services/worksheetSmartTools';

interface WorksheetDesignerModuleProps {
  worksheets: WorksheetProject[];
  customTemplates?: WorksheetProject[];
  settings?: TeacherSettings;
  media: MediaItem[];
  selectedId?: string;
  onSelectId: (id: string) => void;
  onChangeWorksheets: (list: WorksheetProject[]) => void;
  onSaveCustomTemplate?: (tpl: WorksheetProject) => void;
  onDeleteCustomTemplate?: (id: string) => void;
  pendingInsert?: { kind: string; content: string; latex?: string; nonce: number } | null;
}

const AUTOSAVE_KEY = 'teacher-studio-ws-autosave-v1';

const ELEMENT_PALETTE: {
  type: WorksheetElementType;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}[] = [
  { type: 'title', label: 'Titel', icon: Type },
  { type: 'subtitle', label: 'Untertitel', icon: Type },
  { type: 'headerBanner', label: 'Kopfbanner', icon: LayoutGrid },
  { type: 'nameDate', label: 'Name & Datum', icon: AlignJustify },
  { type: 'taskBox', label: 'Aufgabenfeld', icon: ListChecks },
  { type: 'wordProblem', label: 'Textaufgabe', icon: AlignJustify },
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
  { type: 'ordering', label: 'Reihenfolge', icon: ListOrdered },
  { type: 'sentenceBuilder', label: 'Satzbau', icon: Type },
  { type: 'labeling', label: 'Beschriftung', icon: Tags },
  { type: 'checklist', label: 'Checkliste', icon: ListChecks },
  { type: 'timeline', label: 'Zeitstrahl', icon: GitCommitHorizontal },
  { type: 'vocabList', label: 'Vokabelliste', icon: BookA },
  { type: 'drawingArea', label: 'Zeichnungsfläche', icon: PenTool },
  { type: 'table', label: 'Tabelle', icon: Table2 },
  { type: 'chart', label: 'Diagramm', icon: BarChart3 },
  { type: 'shape', label: 'Form / Pfeil', icon: Shapes },
  { type: 'speechBubble', label: 'Sprechblase', icon: MessageSquare },
  { type: 'clockFace', label: 'Uhrzeit', icon: Clock },
  { type: 'coordinateSystem', label: 'Koordinaten', icon: Crosshair },
  { type: 'numberLine', label: 'Zahlenstrahl', icon: MoveHorizontal },
  { type: 'fractionBar', label: 'Bruchstreifen', icon: Percent },
  { type: 'trafficLight', label: 'Ampel', icon: CircleDot },
  { type: 'ratingScale', label: 'Bewertung', icon: Star },
  { type: 'wordSearch', label: 'Suchsel', icon: Grid3x3 },
  { type: 'anagram', label: 'Wörtersalat', icon: Shuffle },
  { type: 'mindmap', label: 'Mindmap', icon: Network },
  { type: 'vennDiagram', label: 'Venn-Kreise', icon: GitCompare },
  { type: 'proContra', label: 'Pro & Contra', icon: Scale },
  { type: 'profileCard', label: 'Steckbrief', icon: CreditCard },
  { type: 'qrLinkBox', label: 'QR-Code Link', icon: QrCode },
  { type: 'divider', label: 'Trennlinie', icon: Minus },
  { type: 'pointsBox', label: 'Punktebox', icon: Award },
  { type: 'rubric', label: 'Bewertungsraster', icon: Award },
  { type: 'image', label: 'Bild einfügen', icon: ImageIcon },
];

const TASK_EL_TYPES: WorksheetElementType[] = [
  'taskBox',
  'wordProblem',
  'multipleChoice',
  'fillBlank',
  'matching',
  'trueFalse',
  'ordering',
  'sentenceBuilder',
  'labeling',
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
];

function cloneElements(els: WorksheetElement[]): WorksheetElement[] {
  return JSON.parse(JSON.stringify(els));
}

export const WorksheetDesignerModule: React.FC<WorksheetDesignerModuleProps> = ({
  worksheets,
  customTemplates = [],
  settings,
  media,
  selectedId,
  onSelectId,
  onChangeWorksheets,
  onSaveCustomTemplate,
  onDeleteCustomTemplate,
  pendingInsert,
}) => {
  const activeWs = selectedId ? worksheets.find((w) => w.id === selectedId) || null : null;

  const [selectedElIds, setSelectedElIds] = useState<string[]>([]);
  const [inspectorTab, setInspectorTab] = useState<'content' | 'style' | 'sheet'>('content');
  const [viewMode, setViewMode] = useState<'editor' | 'solutions'>('editor');
  const [activePage, setActivePage] = useState(1);
  const [zoom, setZoom] = useState(1);
  const [exporting, setExporting] = useState(false);

  // Library / filter states
  const [libQuery, setLibQuery] = useState('');
  const [libFavOnly, setLibFavOnly] = useState(false);
  const [libSubjectFilter, setLibSubjectFilter] = useState('Alle');
  const [libraryModalOpen, setLibraryModalOpen] = useState(false);

  // Modals
  const [taskGenOpen, setTaskGenOpen] = useState(false);
  const [aiModalOpen, setAiModalOpen] = useState(false);
  const [aiInitialAction, setAiInitialAction] = useState<string>('generate_worksheet');
  const [printPreviewOpen, setPrintPreviewOpen] = useState(false);
  const [printSetupOpen, setPrintSetupOpen] = useState(false);
  const [imagePickerOpen, setImagePickerOpen] = useState(false);
  const [paperGenOpen, setPaperGenOpen] = useState(false);
  const [rubricOpen, setRubricOpen] = useState(false);
  const [wsPowerToolsOpen, setWsPowerToolsOpen] = useState(false);
  const [designStudioOpen, setDesignStudioOpen] = useState(false);
  const [smartToolsOpen, setSmartToolsOpen] = useState(false);
  const [snapGuides, setSnapGuides] = useState<{ pageNum: number; guides: SnapGuide[] } | null>(null);

  // Undo / Redo & Clipboard
  const [undoStack, setUndoStack] = useState<WorksheetElement[][]>([]);
  const [redoStack, setRedoStack] = useState<WorksheetElement[][]>([]);
  const [clipboard, setClipboard] = useState<WorksheetElement[]>([]);

  // Marquee Selection State
  const [marquee, setMarquee] = useState<{
    pageNum: number;
    startX: number;
    startY: number;
    curX: number;
    curY: number;
  } | null>(null);

  // Autosave Recovery Banner
  const [recoveryCandidate, setRecoveryCandidate] = useState<WorksheetProject | null>(null);

  const pageRefs = useRef<(HTMLDivElement | null)[]>([]);
  const imageUploadRef = useRef<HTMLInputElement | null>(null);
  const labelImgUploadRef = useRef<HTMLInputElement | null>(null);
  const titleInputRef = useRef<HTMLInputElement | HTMLTextAreaElement | null>(null);

  const activeWsId = activeWs?.id;

  // Reset selection & undo stacks when switching worksheets
  useEffect(() => {
    setSelectedElIds([]);
    setUndoStack([]);
    setRedoStack([]);
    setActivePage(1);
  }, [activeWsId]);

  // Check crash-recovery localStorage draft on mount
  useEffect(() => {
    try {
      const raw = localStorage.getItem(AUTOSAVE_KEY);
      if (!raw) return;
      const snap = JSON.parse(raw) as WorksheetProject;
      if (!snap || !snap.id) return;
      const existing = worksheets.find((w) => w.id === snap.id);
      if (existing && snap.updatedAt > existing.updatedAt) {
        setRecoveryCandidate(snap);
      } else if (!existing && worksheets.length === 0 && snap.elements?.length > 0) {
        setRecoveryCandidate(snap);
      }
    } catch {
      // ignore corrupted draft
    }
    // run only once when initial worksheets arrive
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [worksheets.length > 0]);

  const updateWs = useCallback(
    (updater: (ws: WorksheetProject) => WorksheetProject, recordHistory = true) => {
      if (!activeWs) return;
      if (recordHistory) {
        setUndoStack((prev) => [...prev.slice(-39), cloneElements(activeWs.elements)]);
        setRedoStack([]);
      }
      const updated = updater({ ...activeWs, updatedAt: new Date().toISOString() });
      try {
        localStorage.setItem(AUTOSAVE_KEY, JSON.stringify(updated));
      } catch {
        // ignore quota error
      }
      onChangeWorksheets(worksheets.map((w) => (w.id === activeWs.id ? updated : w)));
    },
    [activeWs, onChangeWorksheets, worksheets]
  );

  const handleUndo = useCallback(() => {
    if (!activeWs || undoStack.length === 0) return;
    const prevElements = undoStack[undoStack.length - 1];
    setUndoStack((s) => s.slice(0, -1));
    setRedoStack((r) => [...r, cloneElements(activeWs.elements)]);
    updateWs((ws) => ({ ...ws, elements: prevElements }), false);
    setSelectedElIds([]);
  }, [activeWs, undoStack, updateWs]);

  const handleRedo = useCallback(() => {
    if (!activeWs || redoStack.length === 0) return;
    const nextElements = redoStack[redoStack.length - 1];
    setRedoStack((r) => r.slice(0, -1));
    setUndoStack((s) => [...s, cloneElements(activeWs.elements)]);
    updateWs((ws) => ({ ...ws, elements: nextElements }), false);
    setSelectedElIds([]);
  }, [activeWs, redoStack, updateWs]);

  const selectedElements = useMemo(
    () => (activeWs ? activeWs.elements.filter((e) => selectedElIds.includes(e.id)) : []),
    [activeWs, selectedElIds]
  );
  const selectedEl = selectedElements.length === 1 ? selectedElements[0] : selectedElements[0] || null;

  const handleCopy = useCallback(() => {
    if (selectedElements.length === 0) return;
    setClipboard(cloneElements(selectedElements));
  }, [selectedElements]);

  const handleDeleteSelected = useCallback(() => {
    if (!activeWs || selectedElIds.length === 0) return;
    const idsToDelete = new Set(
      activeWs.elements.filter((e) => selectedElIds.includes(e.id) && !e.locked).map((e) => e.id)
    );
    if (idsToDelete.size === 0) return;
    updateWs((ws) => ({
      ...ws,
      elements: ws.elements.filter((e) => !idsToDelete.has(e.id)),
    }));
    setSelectedElIds([]);
  }, [activeWs, selectedElIds, updateWs]);

  const handleCut = useCallback(() => {
    if (selectedElements.length === 0) return;
    setClipboard(cloneElements(selectedElements));
    handleDeleteSelected();
  }, [handleDeleteSelected, selectedElements]);

  const handlePaste = useCallback(() => {
    if (!activeWs || clipboard.length === 0) return;
    const pasted = clipboard.map((item) => ({
      ...cloneElements([item])[0],
      id: uid('wse'),
      page: activePage,
      x: item.x + 20,
      y: item.y + 20,
      locked: false,
      groupId: undefined,
    }));
    updateWs((ws) => ({ ...ws, elements: [...ws.elements, ...pasted] }));
    setSelectedElIds(pasted.map((p) => p.id));
  }, [activePage, activeWs, clipboard, updateWs]);

  // Global keyboard shortcuts inside editor
  useEffect(() => {
    const onKeyDown = (ev: KeyboardEvent) => {
      if (viewMode !== 'editor' || !activeWs) return;
      const target = ev.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'SELECT' ||
          target.isContentEditable)
      ) {
        return;
      }

      const meta = ev.ctrlKey || ev.metaKey;
      if (meta && ev.key.toLowerCase() === 'z' && !ev.shiftKey) {
        ev.preventDefault();
        handleUndo();
      } else if ((meta && ev.key.toLowerCase() === 'y') || (meta && ev.shiftKey && ev.key.toLowerCase() === 'z')) {
        ev.preventDefault();
        handleRedo();
      } else if (meta && ev.key.toLowerCase() === 'c') {
        ev.preventDefault();
        handleCopy();
      } else if (meta && ev.key.toLowerCase() === 'x') {
        ev.preventDefault();
        handleCut();
      } else if (meta && ev.key.toLowerCase() === 'v') {
        ev.preventDefault();
        handlePaste();
      } else if (meta && ev.key.toLowerCase() === 'a') {
        ev.preventDefault();
        setSelectedElIds(activeWs.elements.filter((e) => e.page === activePage).map((e) => e.id));
      } else if (ev.key === 'Delete' || ev.key === 'Backspace') {
        if (selectedElIds.length > 0) {
          ev.preventDefault();
          handleDeleteSelected();
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [activePage, activeWs, handleCopy, handleCut, handleDeleteSelected, handlePaste, handleRedo, handleUndo, selectedElIds.length, viewMode]);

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
    setSelectedElIds([newEl.id]);
    setInspectorTab('content');
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pendingInsert?.nonce]);

  const pageWidth = activeWs?.orientation === 'landscape' ? 1123 : 794;
  const pageHeight = activeWs?.orientation === 'landscape' ? 794 : 1123;

  const suggestedNextY = useMemo(() => {
    if (!activeWs) return 60;
    const onPage = activeWs.elements.filter((e) => e.page === activePage);
    if (onPage.length === 0) return 44;
    const maxBottom = Math.max(...onPage.map((e) => e.y + e.height));
    return Math.min(pageHeight - 170, maxBottom + 16);
  }, [activePage, activeWs, pageHeight]);

  const createNewWorksheet = () => {
    const ws: WorksheetProject = {
      id: uid('ws'),
      title: 'Neues Arbeitsblatt',
      subject: settings?.defaultSubject || 'Allgemein',
      gradeLevel: 'Klasse 7',
      pageCount: 1,
      orientation: 'portrait',
      marginsMm: { top: 12, right: 12, bottom: 12, left: 12 },
      showPageNumbers: true,
      grayscaleMode: false,
      designStyle: 'schlicht',
      showPointsGlobal: true,
      showHeaderFooter: true,
      headerText: settings ? `${settings.schoolName} · ${settings.teacherName}` : '',
      footerText: '',
      pageBgColor: '#ffffff',
      snapToGrid: true,
      tags: [],
      elements: [],
      updatedAt: new Date().toISOString(),
    };
    onChangeWorksheets([ws, ...worksheets]);
    onSelectId(ws.id);
    setActivePage(1);
    setSelectedElIds([]);
  };

  const addElement = (type: WorksheetElementType, dropPos?: { page: number; x: number; y: number }) => {
    if (!activeWs) return;
    if (type === 'image' && !dropPos) {
      setImagePickerOpen(true);
      return;
    }
    const isTask = TASK_EL_TYPES.includes(type);
    const nextTaskNum = activeWs.elements.filter((e) => e.taskNumber || e.showTaskNumber).length + 1;
    const fullW = pageWidth - 88;
    const targetPage = dropPos?.page ?? activePage;
    const targetX = dropPos ? Math.max(8, Math.min(pageWidth - 180, Math.round(dropPos.x))) : 44;
    const targetY = dropPos ? Math.max(8, Math.min(pageHeight - 60, Math.round(dropPos.y))) : suggestedNextY;

    const base: WorksheetElement = {
      id: uid('wse'),
      type,
      page: targetPage,
      x: targetX,
      y: targetY,
      width:
        type === 'title' ||
        type === 'subtitle' ||
        type === 'nameDate' ||
        type === 'headerBanner' ||
        type === 'divider' ||
        type === 'numberLine' ||
        type === 'proContra' ||
        type === 'profileCard' ||
        type === 'mindmap'
          ? fullW
          : type === 'shape' || type === 'clockFace' || type === 'trafficLight'
          ? 210
          : type === 'coordinateSystem'
          ? 260
          : Math.min(480, fullW),
      height:
        type === 'title'
          ? 52
          : type === 'divider'
          ? 24
          : type === 'subtitle' || type === 'nameDate'
          ? 44
          : type === 'headerBanner' || type === 'ratingScale' || type === 'fractionBar'
          ? 92
          : type === 'shape' || type === 'qrLinkBox' || type === 'trafficLight' || type === 'numberLine'
          ? 110
          : type === 'speechBubble'
          ? 125
          : type === 'gridBox' ||
            type === 'drawingArea' ||
            type === 'labeling' ||
            type === 'coordinateSystem' ||
            type === 'clockFace' ||
            type === 'wordSearch' ||
            type === 'mindmap' ||
            type === 'vennDiagram' ||
            type === 'proContra' ||
            type === 'profileCard'
          ? 220
          : type === 'multipleChoice' ||
            type === 'matching' ||
            type === 'trueFalse' ||
            type === 'fillBlank' ||
            type === 'ordering' ||
            type === 'wordProblem' ||
            type === 'anagram'
          ? 175
          : 130,
      title:
        type === 'taskBox'
          ? 'Aufgabe'
          : type === 'wordProblem'
          ? 'Textaufgabe'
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
          : type === 'ordering'
          ? 'Reihenfolge bestimmen'
          : type === 'sentenceBuilder'
          ? 'Satzbauaufgabe'
          : type === 'labeling'
          ? 'Abbildung beschriften'
          : type === 'clockFace'
          ? 'Uhrzeit ablesen / einzeichnen'
          : type === 'coordinateSystem'
          ? 'Koordinatensystem'
          : type === 'numberLine'
          ? 'Zahlenstrahl ergänzen'
          : type === 'fractionBar'
          ? 'Brüche darstellen'
          : type === 'trafficLight'
          ? 'Selbsteinschätzung'
          : type === 'ratingScale'
          ? 'Bewertung'
          : type === 'wordSearch'
          ? 'Wörtersuchsel'
          : type === 'anagram'
          ? 'Wörtersalat lösen'
          : type === 'mindmap'
          ? 'Mindmap'
          : type === 'vennDiagram'
          ? 'Vergleich (Venn-Diagramm)'
          : type === 'proContra'
          ? 'Pro- & Contra-Abwägung'
          : type === 'profileCard'
          ? 'Steckbrief'
          : type === 'qrLinkBox'
          ? 'Digitaler Zusatzmaterial-Link'
          : undefined,
      taskNumber: isTask ? nextTaskNum : undefined,
      showTaskNumber: [
        'taskBox',
        'wordProblem',
        'multipleChoice',
        'fillBlank',
        'matching',
        'trueFalse',
        'freeAnswer',
        'ordering',
        'sentenceBuilder',
        'labeling',
        'clockFace',
        'coordinateSystem',
        'numberLine',
        'fractionBar',
        'wordSearch',
        'anagram',
      ].includes(type),
      points: [
        'taskBox',
        'wordProblem',
        'multipleChoice',
        'fillBlank',
        'matching',
        'trueFalse',
        'freeAnswer',
        'ordering',
        'sentenceBuilder',
        'labeling',
        'clockFace',
        'numberLine',
        'fractionBar',
        'wordSearch',
        'anagram',
      ].includes(type)
        ? 4
        : 0,
      showPoints: [
        'taskBox',
        'wordProblem',
        'multipleChoice',
        'fillBlank',
        'matching',
        'trueFalse',
        'freeAnswer',
        'ordering',
        'sentenceBuilder',
        'labeling',
        'clockFace',
        'numberLine',
        'fractionBar',
        'wordSearch',
        'anagram',
      ].includes(type),
      content:
        type === 'title'
          ? 'Überschrift des Arbeitsblatts'
          : type === 'subtitle'
          ? 'Untertitel / Themenbereich'
          : type === 'headerBanner'
          ? `${activeWs.subject} · ${activeWs.gradeLevel}`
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
          : type === 'shape'
          ? 'Hinweis / Box'
          : type === 'speechBubble'
          ? 'Denkt daran, alle Rechenschritte sauber aufzuschreiben!'
          : type === 'clockFace'
          ? 'Lies die genaue Uhrzeit ab:'
          : type === 'coordinateSystem'
          ? 'Trage folgende Punkte ein: A(2|3), B(-3|1), C(4|-2).'
          : type === 'numberLine'
          ? 'Trage die fehlenden Zahlen in die Kästchen ein:'
          : type === 'fractionBar'
          ? 'Bestimme den dargestellten Bruch:'
          : type === 'trafficLight'
          ? 'Wie sicher fühlst du dich bei diesem Thema?'
          : type === 'ratingScale'
          ? 'Bewerte deinen eigenen Lernfortschritt:'
          : type === 'wordSearch'
          ? 'Finde alle versteckten Fachbegriffe (waagerecht und senkrecht):'
          : type === 'anagram'
          ? 'Bringe die Buchstaben in die richtige Reihenfolge:'
          : type === 'vennDiagram'
          ? 'Trage Unterschiede außen und Gemeinsamkeiten in der Mitte ein:'
          : type === 'proContra'
          ? 'Sammle Argumente für beide Seiten:'
          : type === 'qrLinkBox'
          ? 'Scanne den QR-Code für die interaktive Übung oder Video-Erklärung.'
          : type === 'ordering'
          ? 'Bringe die Schritte in die richtige Reihenfolge:'
          : type === 'sentenceBuilder'
          ? 'Bilde aus den Wortbausteinen einen sinnvollen Satz:'
          : type === 'labeling'
          ? 'Beschrifte die markierten Stellen der Abbildung:'
          : type === 'divider'
          ? ''
          : 'Aufgabenstellung hier bearbeiten…',
      shapeKind: type === 'shape' ? 'rounded' : undefined,
      bubbleTail: type === 'speechBubble' ? 'left' : undefined,
      speakerName: type === 'speechBubble' ? 'Tipp' : undefined,
      clockHour: type === 'clockFace' ? 9 : undefined,
      clockMinute: type === 'clockFace' ? 15 : undefined,
      clockEmpty: type === 'clockFace' ? false : undefined,
      coordMinX: type === 'coordinateSystem' ? -5 : undefined,
      coordMaxX: type === 'coordinateSystem' ? 5 : undefined,
      coordMinY: type === 'coordinateSystem' ? -5 : undefined,
      coordMaxY: type === 'coordinateSystem' ? 5 : undefined,
      numberLineMin: type === 'numberLine' ? 0 : undefined,
      numberLineMax: type === 'numberLine' ? 10 : undefined,
      numberLineStep: type === 'numberLine' ? 1 : undefined,
      numberLineHideValues: type === 'numberLine' ? true : undefined,
      fractionNum: type === 'fractionBar' ? 3 : undefined,
      fractionDen: type === 'fractionBar' ? 4 : undefined,
      fractionEmpty: type === 'fractionBar' ? false : undefined,
      ratingMax: type === 'ratingScale' ? 5 : undefined,
      ratingStyle: type === 'ratingScale' ? 'stars' : undefined,
      wordSearchWords: type === 'wordSearch' ? ['ATMOSPHAERE', 'OZEAN', 'KLIMA', 'SONNE'] : undefined,
      wordSearchSize: type === 'wordSearch' ? 11 : undefined,
      anagramWords: type === 'anagram' ? ['PHOTOSYNTHESE', 'ATMOSPHAERE', 'CHLOROPHYLL'] : undefined,
      mindmapCenter: type === 'mindmap' ? 'Hauptthema' : undefined,
      mindmapBranches: type === 'mindmap' ? ['Ursachen', 'Merkmale', 'Beispiele', 'Folgen'] : undefined,
      vennLeftTitle: type === 'vennDiagram' ? 'Thema A' : undefined,
      vennRightTitle: type === 'vennDiagram' ? 'Thema B' : undefined,
      vennCenterTitle: type === 'vennDiagram' ? 'Gemeinsamkeiten' : undefined,
      proItems: type === 'proContra' ? ['', '', ''] : undefined,
      contraItems: type === 'proContra' ? ['', '', ''] : undefined,
      profileFields:
        type === 'profileCard'
          ? [
              { label: 'Name / Begriff', value: '' },
              { label: 'Zeitraum / Herkunft', value: '' },
              { label: 'Merkmale', value: '' },
              { label: 'Besonderheit', value: '' },
            ]
          : undefined,
      qrUrl: type === 'qrLinkBox' ? 'https://www.schule.de' : undefined,
      lineCount: type === 'writingLines' || type === 'freeAnswer' ? 5 : type === 'wordProblem' || type === 'sentenceBuilder' ? 3 : undefined,
      lineSpacingPx: 24,
      gridSizePx: 18,
      bgColor: type === 'infoBox' ? '#eff6ff' : type === 'headerBanner' ? '#0f172a' : 'transparent',
      textColor: type === 'headerBanner' ? '#ffffff' : '#0f172a',
      borderColor: type === 'infoBox' ? '#3b82f6' : '#cbd5e1',
      borderWidth: 1,
      borderStyle:
        [
          'taskBox',
          'wordProblem',
          'infoBox',
          'calcBox',
          'drawingArea',
          'pointsBox',
          'rubric',
          'formula',
          'fillBlank',
          'multipleChoice',
          'matching',
          'trueFalse',
          'ordering',
          'sentenceBuilder',
          'labeling',
          'checklist',
          'timeline',
          'clockFace',
          'coordinateSystem',
          'numberLine',
          'fractionBar',
          'trafficLight',
          'ratingScale',
          'wordSearch',
          'anagram',
          'mindmap',
          'vennDiagram',
          'proContra',
          'profileCard',
          'qrLinkBox',
        ].includes(type)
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
              { left: 'Begriff 1', right: 'Erklärung A' },
              { left: 'Begriff 2', right: 'Erklärung B' },
            ]
          : undefined,
      trueFalseItems:
        type === 'trueFalse'
          ? [
              { statement: 'Aussage 1 trifft vollständig zu.', isTrue: true },
              { statement: 'Aussage 2 ist fachlich falsch.', isTrue: false },
            ]
          : undefined,
      orderingItems:
        type === 'ordering'
          ? ['Erster Schritt', 'Zweiter Schritt', 'Dritter Schritt']
          : undefined,
      sentenceWords:
        type === 'sentenceBuilder'
          ? ['lernt', 'Heute', 'die Klasse', 'neue Begriffe.']
          : undefined,
      sentenceSolution:
        type === 'sentenceBuilder' ? 'Heute lernt die Klasse neue Begriffe.' : undefined,
      labelingPoints:
        type === 'labeling'
          ? [
              { id: uid('lp'), num: 1, xPct: 30, yPct: 40, answer: 'Teil A' },
              { id: uid('lp'), num: 2, xPct: 68, yPct: 55, answer: 'Teil B' },
            ]
          : undefined,
      checklistItems:
        type === 'checklist'
          ? ['Material bereitgelegt', 'Aufgaben gelöst', 'Ergebnisse kontrolliert']
          : undefined,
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
    setSelectedElIds([base.id]);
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
        y: suggestedNextY,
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
      setSelectedElIds([el.id]);
      setInspectorTab('content');
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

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

  const autoRenumberTasks = () => {
    if (!activeWs) return;
    const sortedTaskIds = activeWs.elements
      .filter((e) => e.showTaskNumber || Boolean(e.taskNumber))
      .slice()
      .sort((a, b) => a.page - b.page || a.y - b.y || a.x - b.x)
      .map((e) => e.id);
    const numMap = new Map<string, number>();
    sortedTaskIds.forEach((id, idx) => numMap.set(id, idx + 1));
    updateWs((ws) => ({
      ...ws,
      elements: ws.elements.map((e) => (numMap.has(e.id) ? { ...e, taskNumber: numMap.get(e.id), showTaskNumber: true } : e)),
    }));
  };

  const toggleGroupSelected = () => {
    if (!activeWs || selectedElements.length < 2) return;
    const allSameGroup =
      selectedElements[0]?.groupId &&
      selectedElements.every((e) => e.groupId === selectedElements[0].groupId);
    const nextGroupId = allSameGroup ? undefined : uid('grp');
    const idSet = new Set(selectedElIds);
    updateWs((ws) => ({
      ...ws,
      elements: ws.elements.map((e) => (idSet.has(e.id) ? { ...e, groupId: nextGroupId } : e)),
    }));
  };

  const toggleLockSelected = () => {
    if (!activeWs || selectedElements.length === 0) return;
    const shouldLock = !selectedElements.every((e) => Boolean(e.locked));
    const idSet = new Set(selectedElIds);
    updateWs((ws) => ({
      ...ws,
      elements: ws.elements.map((e) => (idSet.has(e.id) ? { ...e, locked: shouldLock } : e)),
    }));
  };

  const duplicateSelected = () => {
    if (!activeWs || selectedElements.length === 0) return;
    const clones: WorksheetElement[] = selectedElements.map((el) => ({
      ...JSON.parse(JSON.stringify(el)),
      id: uid('wse'),
      x: Math.min(pageWidth - el.width - 8, el.x + 18),
      y: Math.min(pageHeight - el.height - 8, el.y + 18),
      groupId: undefined,
    }));
    updateWs((ws) => ({ ...ws, elements: [...ws.elements, ...clones] }));
    setSelectedElIds(clones.map((c) => c.id));
  };

  const alignSelected = (align: 'left' | 'center' | 'right') => {
    if (!activeWs || selectedElements.length === 0) return;
    const idSet = new Set(selectedElIds);
    updateWs((ws) => ({
      ...ws,
      elements: ws.elements.map((e) => {
        if (!idSet.has(e.id) || e.locked) return e;
        if (align === 'left') return { ...e, x: 40 };
        if (align === 'center') return { ...e, x: Math.round((pageWidth - e.width) / 2) };
        return { ...e, x: Math.max(40, pageWidth - 40 - e.width) };
      }),
    }));
  };

  const applyDesignPreset = (preset: SheetDesignPreset) => {
    if (!activeWs) return;
    updateWs((ws) => ({
      ...ws,
      designStyle: preset.id,
      pageBgColor: preset.pageBgColor,
      pagePattern: preset.pagePattern,
      pageBorderStyle: preset.pageBorderStyle,
      elements: ws.elements.map((el) => {
        if (el.type === 'headerBanner') {
          return {
            ...el,
            bgColor: preset.bannerBg,
            textColor: preset.bannerText,
            fontFamily: preset.elementFont,
            borderRadius: preset.cardRadius,
          };
        }
        if (el.type === 'title' || el.type === 'subtitle' || el.type === 'divider') {
          return { ...el, fontFamily: preset.elementFont };
        }
        if (el.type === 'image') return el;
        return {
          ...el,
          fontFamily: preset.elementFont,
          bgColor: el.bgColor && el.bgColor !== 'transparent' ? preset.cardBg : preset.cardBg,
          borderColor: preset.cardBorder,
          borderRadius: preset.cardRadius,
          borderStyle: el.borderStyle === 'none' ? 'none' : preset.cardBorderStyle,
        };
      }),
    }));
  };

  const autoArrangePage = (cols: 1 | 2) => {
    if (!activeWs) return;
    const onPage = activeWs.elements
      .filter((e) => e.page === activePage && !e.locked)
      .slice()
      .sort((a, b) => a.y - b.y || a.x - b.x);
    if (onPage.length === 0) return;

    const marginX = 44;
    const usableW = pageWidth - marginX * 2;
    const gap = 14;
    const nextPositions = new Map<string, { x: number; y: number; width: number }>();

    if (cols === 1) {
      let curY = 44;
      onPage.forEach((el) => {
        nextPositions.set(el.id, { x: marginX, y: curY, width: Math.min(el.width, usableW) });
        curY += el.height + gap;
      });
    } else {
      const colW = Math.floor((usableW - gap) / 2);
      let colY0 = 44;
      let colY1 = 44;
      onPage.forEach((el) => {
        const isFull = ['title', 'subtitle', 'headerBanner', 'nameDate', 'divider', 'pointsBox'].includes(el.type);
        if (isFull) {
          const topY = Math.max(colY0, colY1);
          nextPositions.set(el.id, { x: marginX, y: topY, width: usableW });
          colY0 = topY + el.height + gap;
          colY1 = colY0;
        } else if (colY0 <= colY1) {
          nextPositions.set(el.id, { x: marginX, y: colY0, width: colW });
          colY0 += el.height + gap;
        } else {
          nextPositions.set(el.id, { x: marginX + colW + gap, y: colY1, width: colW });
          colY1 += el.height + gap;
        }
      });
    }

    updateWs((ws) => ({
      ...ws,
      elements: ws.elements.map((e) => {
        const p = nextPositions.get(e.id);
        return p ? { ...e, x: p.x, y: p.y, width: p.width } : e;
      }),
    }));
  };

  const scrambleElementsList = (els: WorksheetElement[]): WorksheetElement[] =>
    els.map((el) => {
      if (el.type === 'multipleChoice' && el.options && el.options.length > 1) {
        const paired = el.options.map((opt, idx) => ({
          opt,
          wasSingle: el.correctIndex === idx,
          wasMulti: Boolean(el.correctIndices?.includes(idx)),
        }));
        for (let i = paired.length - 1; i > 0; i--) {
          const j = Math.floor(Math.random() * (i + 1));
          const tmp = paired[i];
          paired[i] = paired[j];
          paired[j] = tmp;
        }
        return {
          ...el,
          options: paired.map((p) => p.opt),
          correctIndex: paired.findIndex((p) => p.wasSingle),
          correctIndices: paired
            .map((p, idx) => (p.wasMulti ? idx : -1))
            .filter((idx) => idx >= 0),
        };
      }
      if (el.type === 'ordering' && el.orderingItems && el.orderingItems.length > 1) {
        const order = el.orderingItems.map((_, i) => i);
        for (let i = order.length - 1; i > 0; i--) {
          const j = Math.floor(Math.random() * (i + 1));
          const tmp = order[i];
          order[i] = order[j];
          order[j] = tmp;
        }
        return { ...el, orderingDisplayOrder: order };
      }
      return el;
    });

  const shuffleTasksAndOptions = () => {
    if (!activeWs) return;
    updateWs((ws) => ({ ...ws, elements: scrambleElementsList(ws.elements) }));
  };

  const createVariantB = () => {
    if (!activeWs) return;
    const baseTitle = activeWs.title.replace(/\s*\(Gruppe [AB]\)$/i, '');
    const variantB: WorksheetProject = {
      ...JSON.parse(JSON.stringify(activeWs)),
      id: uid('ws'),
      title: `${baseTitle} (Gruppe B)`,
      watermarkText: 'GRUPPE B',
      elements: scrambleElementsList(cloneElements(activeWs.elements)),
      updatedAt: new Date().toISOString(),
    };
    onChangeWorksheets([variantB, ...worksheets]);
    onSelectId(variantB.id);
    setActivePage(1);
    setSelectedElIds([]);
  };

  const startDrag = (el: WorksheetElement, mode: 'move' | 'resize', ev: React.MouseEvent) => {
    ev.stopPropagation();
    if (!activeWs) return;

    let activeIds: string[];
    if (ev.shiftKey) {
      activeIds = selectedElIds.includes(el.id)
        ? selectedElIds
        : [...selectedElIds, el.id];
    } else if (selectedElIds.includes(el.id)) {
      activeIds = selectedElIds;
    } else if (el.groupId) {
      activeIds = activeWs.elements.filter((e) => e.groupId === el.groupId).map((e) => e.id);
    } else {
      activeIds = [el.id];
    }

    setSelectedElIds(activeIds);
    if (inspectorTab === 'sheet') setInspectorTab('content');

    if (el.locked) return;

    const startX = ev.clientX;
    const startY = ev.clientY;
    const snap = activeWs.snapToGrid !== false ? 4 : 1;
    const initialSnapshot = cloneElements(activeWs.elements);
    const origPositions = new Map(
      activeWs.elements
        .filter((item) => activeIds.includes(item.id) && !item.locked)
        .map((item) => [item.id, { x: item.x, y: item.y, w: item.width, h: item.height }])
    );

    let moved = false;

    const onMove = (m: MouseEvent) => {
      const dx = (m.clientX - startX) / zoom;
      const dy = (m.clientY - startY) / zoom;
      if (Math.abs(dx) > 2 || Math.abs(dy) > 2) moved = true;

      let guideSnappedX: number | null = null;
      let guideSnappedY: number | null = null;
      if (mode === 'move' && activeIds.length === 1 && activeWs) {
        const origPrimary = origPositions.get(el.id);
        if (origPrimary) {
          const siblings = activeWs.elements.filter(
            (s) => s.page === el.page && !activeIds.includes(s.id)
          );
          const snapRes = computeSnapGuides(
            { x: origPrimary.x + dx, y: origPrimary.y + dy, width: origPrimary.w, height: origPrimary.h },
            siblings,
            pageWidth,
            pageHeight,
            6
          );
          if (snapRes.guides.length > 0) {
            setSnapGuides({ pageNum: el.page, guides: snapRes.guides });
            if (snapRes.guides.some((g) => g.axis === 'x')) guideSnappedX = snapRes.snappedX;
            if (snapRes.guides.some((g) => g.axis === 'y')) guideSnappedY = snapRes.snappedY;
          } else {
            setSnapGuides(null);
          }
        }
      }

      updateWs(
        (ws) => ({
          ...ws,
          elements: ws.elements.map((item) => {
            const orig = origPositions.get(item.id);
            if (!orig) return item;
            if (mode === 'move') {
              const rawX =
                guideSnappedX !== null && item.id === el.id
                  ? guideSnappedX
                  : Math.round((orig.x + dx) / snap) * snap;
              const rawY =
                guideSnappedY !== null && item.id === el.id
                  ? guideSnappedY
                  : Math.round((orig.y + dy) / snap) * snap;
              return {
                ...item,
                x: Math.max(4, Math.min(pageWidth - item.width - 4, rawX)),
                y: Math.max(4, Math.min(pageHeight - item.height - 4, rawY)),
              };
            }
            if (item.id !== el.id) return item;
            return {
              ...item,
              width: Math.max(60, Math.min(pageWidth - item.x - 4, Math.round((orig.w + dx) / snap) * snap)),
              height: Math.max(20, Math.min(pageHeight - item.y - 4, Math.round((orig.h + dy) / snap) * snap)),
            };
          }),
        }),
        false
      );
    };

    const onUp = () => {
      window.removeEventListener('mousemove', onMove);
      window.removeEventListener('mouseup', onUp);
      setSnapGuides(null);
      if (moved) {
        setUndoStack((prev) => [...prev.slice(-39), initialSnapshot]);
        setRedoStack([]);
      }
    };
    window.addEventListener('mousemove', onMove);
    window.addEventListener('mouseup', onUp);
  };

  const startMarquee = (pageNum: number, ev: React.MouseEvent<HTMLDivElement>) => {
    if (ev.target !== ev.currentTarget) return;
    setActivePage(pageNum);
    const rect = ev.currentTarget.getBoundingClientRect();
    const x = (ev.clientX - rect.left) / zoom;
    const y = (ev.clientY - rect.top) / zoom;
    setMarquee({ pageNum, startX: x, startY: y, curX: x, curY: y });

    const onMove = (m: MouseEvent) => {
      const cx = (m.clientX - rect.left) / zoom;
      const cy = (m.clientY - rect.top) / zoom;
      setMarquee((prev) => (prev ? { ...prev, curX: cx, curY: cy } : null));
    };

    const onUp = (m: MouseEvent) => {
      window.removeEventListener('mousemove', onMove);
      window.removeEventListener('mouseup', onUp);
      const endX = (m.clientX - rect.left) / zoom;
      const endY = (m.clientY - rect.top) / zoom;
      const minX = Math.min(x, endX);
      const maxX = Math.max(x, endX);
      const minY = Math.min(y, endY);
      const maxY = Math.max(y, endY);

      if (maxX - minX > 6 || maxY - minY > 6) {
        const hits = (activeWs?.elements || [])
          .filter(
            (e) =>
              e.page === pageNum &&
              e.x + e.width >= minX &&
              e.x <= maxX &&
              e.y + e.height >= minY &&
              e.y <= maxY
          )
          .map((e) => e.id);
        setSelectedElIds(hits);
      } else {
        setSelectedElIds([]);
      }
      setMarquee(null);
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

  const availableSubjects = useMemo(() => {
    const s = new Set<string>(['Alle']);
    worksheets.forEach((w) => {
      if (w.subject) s.add(w.subject);
    });
    return Array.from(s);
  }, [worksheets]);

  const filteredWorksheets = useMemo(() => {
    return worksheets
      .filter((ws) => {
        if (libFavOnly && !ws.isFavorite) return false;
        if (libSubjectFilter !== 'Alle' && ws.subject !== libSubjectFilter) return false;
        if (libQuery.trim()) {
          const q = libQuery.toLowerCase();
          const matchTitle = ws.title.toLowerCase().includes(q);
          const matchSub = ws.subject.toLowerCase().includes(q);
          const matchGrade = ws.gradeLevel.toLowerCase().includes(q);
          const matchTags = (ws.tags || []).some((t) => t.toLowerCase().includes(q));
          if (!matchTitle && !matchSub && !matchGrade && !matchTags) return false;
        }
        return true;
      })
      .slice()
      .sort((a, b) => Number(Boolean(b.isFavorite)) - Number(Boolean(a.isFavorite)) || b.updatedAt.localeCompare(a.updatedAt));
  }, [libFavOnly, libQuery, libSubjectFilter, worksheets]);

  return (
    <div className="print-shell flex h-full overflow-hidden">
      {/* Left Palette & Library (shown while editing a worksheet) */}
      {activeWs && (
        <div className="no-print flex w-64 shrink-0 flex-col border-r border-slate-200 bg-white dark:border-slate-800 dark:bg-[#141720]">
        <div className="flex items-center justify-between border-b border-slate-200 px-3 py-2.5 dark:border-slate-800">
          <span className="font-display text-xs font-semibold text-slate-700 dark:text-slate-300">
            Arbeitsblätter ({worksheets.length})
          </span>
          <div className="flex items-center gap-1">
            <button
              onClick={() => setLibraryModalOpen(true)}
              className="rounded-lg border border-slate-200 p-1.5 text-slate-600 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
              title="Bibliothek & Fachvorlagen"
            >
              <FolderOpen className="h-3.5 w-3.5" />
            </button>
            <button
              onClick={createNewWorksheet}
              className="flex items-center gap-1 rounded-lg bg-[var(--accent)] px-2.5 py-1.5 text-xs font-medium text-white hover:bg-[var(--accent-hover)]"
            >
              <Plus className="h-3.5 w-3.5" /> Neu
            </button>
          </div>
        </div>

        {/* Search & Filter */}
        <div className="space-y-1.5 border-b border-slate-200 p-2 dark:border-slate-800">
          <div className="flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-2 py-1 dark:border-slate-700 dark:bg-slate-900">
            <Search className="h-3 w-3 text-slate-400" />
            <input
              value={libQuery}
              onChange={(e) => setLibQuery(e.target.value)}
              placeholder="Suchen / Tag…"
              className="w-full bg-transparent text-[11px] outline-none"
            />
            <button
              onClick={() => setLibFavOnly((v) => !v)}
              title="Nur Favoriten"
              className={`rounded p-0.5 ${libFavOnly ? 'text-amber-500' : 'text-slate-400 hover:text-slate-600'}`}
            >
              <Star className={`h-3 w-3 ${libFavOnly ? 'fill-amber-400' : ''}`} />
            </button>
          </div>
          {availableSubjects.length > 2 && (
            <select
              value={libSubjectFilter}
              onChange={(e) => setLibSubjectFilter(e.target.value)}
              className="w-full rounded-lg border border-slate-200 bg-white px-2 py-1 text-[11px] dark:border-slate-700 dark:bg-slate-900"
            >
              {availableSubjects.map((s) => (
                <option key={s} value={s}>
                  Fach: {s}
                </option>
              ))}
            </select>
          )}
        </div>

        <div className="max-h-36 space-y-1 overflow-y-auto border-b border-slate-200 p-2 dark:border-slate-800">
          {filteredWorksheets.length === 0 && (
            <div className="px-2 py-3 text-center text-[11px] text-slate-400">
              Keine passenden Arbeitsblätter.
            </div>
          )}
          {filteredWorksheets.map((ws) => (
            <div
              key={ws.id}
              onClick={() => {
                onSelectId(ws.id);
                setActivePage(1);
                setSelectedElIds([]);
              }}
              className={`group flex cursor-pointer items-center justify-between gap-1 rounded-lg px-2 py-1.5 text-xs ${
                ws.id === activeWs?.id
                  ? 'bg-[var(--accent-soft)] font-semibold text-[var(--accent)]'
                  : 'text-slate-700 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800'
              }`}
            >
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  onChangeWorksheets(
                    worksheets.map((x) => (x.id === ws.id ? { ...x, isFavorite: !x.isFavorite } : x))
                  );
                }}
                className={`shrink-0 ${ws.isFavorite ? 'text-amber-500' : 'text-slate-300 group-hover:text-slate-400'}`}
                title="Favorit"
              >
                <Star className={`h-3 w-3 ${ws.isFavorite ? 'fill-amber-400' : ''}`} />
              </button>
              <span className="flex-1 truncate">{ws.title}</span>
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  const rem = worksheets.filter((x) => x.id !== ws.id);
                  onChangeWorksheets(rem);
                  if (activeWs?.id === ws.id) onSelectId('');
                  setSelectedElIds([]);
                }}
                className="hidden text-slate-400 hover:text-red-600 group-hover:block"
              >
                <Trash2 className="h-3 w-3" />
              </button>
            </div>
          ))}
        </div>

        <div className="flex-1 overflow-y-auto p-3">
          <div className="mb-2 flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-600 dark:text-slate-400">
              Bausteine (Klick oder Ziehen)
            </span>
          </div>
          <div className="grid grid-cols-2 gap-1.5">
            {ELEMENT_PALETTE.map((item) => {
              const Icon = item.icon;
              return (
                <button
                  key={item.type}
                  draggable={Boolean(activeWs && viewMode === 'editor')}
                  onDragStart={(ev) => {
                    ev.dataTransfer.setData('application/x-ws-element', item.type);
                    ev.dataTransfer.effectAllowed = 'copy';
                  }}
                  disabled={!activeWs || viewMode !== 'editor'}
                  onClick={() => addElement(item.type)}
                  className="flex cursor-grab items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-2 py-2 text-left text-[11px] font-medium text-slate-700 hover:border-[var(--accent)] hover:text-[var(--accent)] active:cursor-grabbing disabled:opacity-40 dark:border-slate-700 dark:bg-slate-800/70 dark:text-slate-200"
                >
                  <Icon className="h-3.5 w-3.5 shrink-0" />
                  <span className="truncate">{item.label}</span>
                </button>
              );
            })}
            <button
              draggable={Boolean(activeWs && viewMode === 'editor')}
              onDragStart={(ev) => {
                ev.dataTransfer.setData('application/x-ws-placeholder', 'image');
                ev.dataTransfer.effectAllowed = 'copy';
              }}
              disabled={!activeWs || viewMode !== 'editor'}
              onClick={() => {
                if (!activeWs) return;
                const el: WorksheetElement = {
                  id: uid('wse'),
                  type: 'image',
                  page: activePage,
                  x: 44,
                  y: suggestedNextY,
                  width: 300,
                  height: 180,
                  title: 'Platzhalter für Bild / Skizze',
                  content: 'Hier Bild einfügen oder einkleben',
                  imageUrl: '',
                  bgColor: '#f8fafc',
                  borderColor: '#94a3b8',
                  borderWidth: 1.5,
                  borderStyle: 'dashed',
                  borderRadius: 8,
                  paddingPx: 10,
                };
                updateWs((ws) => ({ ...ws, elements: [...ws.elements, el] }));
                setSelectedElIds([el.id]);
              }}
              className="flex cursor-grab items-center gap-1.5 rounded-lg border border-dashed border-slate-300 bg-slate-50 px-2 py-2 text-left text-[11px] font-medium text-slate-700 hover:border-[var(--accent)] hover:text-[var(--accent)] disabled:opacity-40 dark:border-slate-600 dark:bg-slate-800/70 dark:text-slate-200"
            >
              <ImagePlus className="h-3.5 w-3.5 shrink-0" />
              <span className="truncate">Bild-Platzhalter</span>
            </button>
          </div>
          <div className="mt-4">
            <div className="mb-1.5 flex items-center justify-between text-xs font-semibold text-slate-600 dark:text-slate-400">
              <span>Neue Bausteine (15)</span>
            </div>
            <div className="grid grid-cols-2 gap-1.5">
              {EXTRA_BAUSTEINE.map((item) => {
                const Icon = item.icon;
                return (
                  <button
                    key={item.id}
                    draggable={Boolean(activeWs && viewMode === 'editor')}
                    onDragStart={(ev) => {
                      ev.dataTransfer.setData('application/x-ws-extra', item.id);
                      ev.dataTransfer.effectAllowed = 'copy';
                    }}
                    disabled={!activeWs || viewMode !== 'editor'}
                    onClick={() => {
                      if (!activeWs) return;
                      const nextTaskNum =
                        activeWs.elements.filter((e) => e.taskNumber || e.showTaskNumber).length + 1;
                      const el = item.build({
                        page: activePage,
                        x: 44,
                        y: suggestedNextY,
                        fullW: pageWidth - 88,
                        nextTaskNum,
                      });
                      updateWs((ws) => ({ ...ws, elements: [...ws.elements, el] }));
                      setSelectedElIds([el.id]);
                    }}
                    className="flex cursor-grab items-center gap-1.5 rounded-lg border border-[var(--accent)]/35 bg-[var(--accent)]/5 px-2 py-2 text-left text-[11px] font-medium text-slate-700 hover:border-[var(--accent)] hover:bg-[var(--accent)]/10 hover:text-[var(--accent)] active:cursor-grabbing disabled:opacity-40 dark:border-slate-700 dark:bg-slate-800/70 dark:text-slate-200"
                  >
                    <Icon className="h-3.5 w-3.5 shrink-0 text-[var(--accent)]" />
                    <span className="truncate">{item.label}</span>
                  </button>
                );
              })}
            </div>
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
                        y: suggestedNextY,
                        width: 240,
                        height: 180,
                        content: m.name,
                        imageUrl: m.dataUrl,
                      };
                      updateWs((ws) => ({ ...ws, elements: [...ws.elements, el] }));
                      setSelectedElIds([el.id]);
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
      )}

      {/* Center Interactive Canvas OR Selection / Empty State */}
      {!activeWs ? (
        <div className="flex flex-1 flex-col overflow-y-auto bg-[var(--surface-canvas)]">
          {recoveryCandidate && (
            <div className="no-print flex items-center justify-between border-b border-amber-200 bg-amber-50 px-6 py-2.5 text-xs text-amber-900 dark:border-amber-900/40 dark:bg-amber-950/30 dark:text-amber-200">
              <span>
                Lokale Zwischensicherung für &bdquo;{recoveryCandidate.title}&ldquo; gefunden.
              </span>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => {
                    const exists = worksheets.some((w) => w.id === recoveryCandidate.id);
                    onChangeWorksheets(
                      exists
                        ? worksheets.map((w) => (w.id === recoveryCandidate.id ? recoveryCandidate : w))
                        : [recoveryCandidate, ...worksheets]
                    );
                    onSelectId(recoveryCandidate.id);
                    setRecoveryCandidate(null);
                  }}
                  className="rounded-lg bg-amber-600 px-2.5 py-1 font-semibold text-white hover:bg-amber-700"
                >
                  Wiederherstellen
                </button>
                <button
                  onClick={() => {
                    localStorage.removeItem(AUTOSAVE_KEY);
                    setRecoveryCandidate(null);
                  }}
                  className="rounded-lg border border-amber-300 px-2.5 py-1 hover:bg-amber-100"
                >
                  Verwerfen
                </button>
              </div>
            </div>
          )}

          {worksheets.length === 0 ? (
            <div className="flex flex-1 flex-col items-center justify-center p-8 text-center">
              <div className="max-w-lg rounded-2xl border border-dashed border-slate-300 bg-white p-10 dark:border-slate-700 dark:bg-[#141720]">
                <LayoutGrid className="mx-auto mb-3 h-9 w-9 text-[var(--accent)]" />
                <h2 className="font-display text-lg font-semibold">Noch kein Arbeitsblatt vorhanden</h2>
                <p className="mt-1.5 text-xs text-slate-500">
                  Erstellen Sie ein leeres Arbeitsblatt oder starten Sie direkt mit einer unserer 9 Fachvorlagen.
                </p>
                <div className="mt-5 flex flex-wrap justify-center gap-2">
                  <button
                    onClick={createNewWorksheet}
                    className="inline-flex items-center gap-2 rounded-xl bg-[var(--accent)] px-5 py-2.5 text-xs font-semibold text-white hover:bg-[var(--accent-hover)]"
                  >
                    <Plus className="h-4 w-4" /> Leeres Arbeitsblatt
                  </button>
                  <button
                    onClick={() => setLibraryModalOpen(true)}
                    className="inline-flex items-center gap-2 rounded-xl border border-slate-200 px-4 py-2.5 text-xs font-semibold hover:bg-slate-50 dark:border-slate-700"
                  >
                    <FolderOpen className="h-4 w-4" /> Fachvorlagen öffnen
                  </button>
                </div>
              </div>
            </div>
          ) : (
            <div className="mx-auto w-full max-w-6xl px-6 py-8">
              <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
                <div>
                  <h2 className="font-display text-xl font-bold tracking-tight text-slate-900 dark:text-white">
                    Arbeitsblatt auswählen
                  </h2>
                  <p className="mt-1 text-xs text-slate-500">
                    Wählen Sie ein gespeichertes Arbeitsblatt zum Bearbeiten aus oder erstellen Sie ein neues. ({worksheets.length} gespeichert)
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    onClick={() => setPaperGenOpen(true)}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 hover:border-[var(--accent)] hover:text-[var(--accent)] dark:border-slate-700 dark:bg-[#141720] dark:text-slate-200"
                  >
                    <Grid className="h-4 w-4" /> Druckpapier
                  </button>
                  <button
                    onClick={() => setRubricOpen(true)}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 hover:border-[var(--accent)] hover:text-[var(--accent)] dark:border-slate-700 dark:bg-[#141720] dark:text-slate-200"
                  >
                    <ClipboardList className="h-4 w-4" /> Bewertungsbögen
                  </button>
                  <button
                    onClick={() => setLibraryModalOpen(true)}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-[#141720] dark:text-slate-200"
                  >
                    <FolderOpen className="h-4 w-4" /> Fachvorlagen
                  </button>
                  <button
                    onClick={createNewWorksheet}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-[var(--accent)] px-4 py-2 text-xs font-semibold text-white hover:bg-[var(--accent-hover)]"
                  >
                    <Plus className="h-4 w-4" /> Neues Arbeitsblatt
                  </button>
                </div>
              </div>

              {/* Filter Bar */}
              <div className="mb-6 flex flex-wrap items-center gap-3 rounded-2xl border border-slate-200 bg-white p-3 dark:border-slate-800 dark:bg-[#141720]">
                <div className="flex min-w-[200px] flex-1 items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 dark:border-slate-700 dark:bg-slate-900">
                  <Search className="h-3.5 w-3.5 text-slate-400" />
                  <input
                    value={libQuery}
                    onChange={(e) => setLibQuery(e.target.value)}
                    placeholder="Arbeitsblatt, Fach, Klasse oder Tag suchen…"
                    className="w-full bg-transparent text-xs outline-none"
                  />
                </div>
                {availableSubjects.length > 2 && (
                  <select
                    value={libSubjectFilter}
                    onChange={(e) => setLibSubjectFilter(e.target.value)}
                    className="rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs dark:border-slate-700 dark:bg-slate-900"
                  >
                    {availableSubjects.map((s) => (
                      <option key={s} value={s}>
                        Fach: {s}
                      </option>
                    ))}
                  </select>
                )}
                <button
                  onClick={() => setLibFavOnly((v) => !v)}
                  className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-medium transition-colors ${
                    libFavOnly
                      ? 'border-amber-400 bg-amber-50 text-amber-700 dark:bg-amber-950/30 dark:text-amber-300'
                      : 'border-slate-200 text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300'
                  }`}
                >
                  <Star className={`h-3.5 w-3.5 ${libFavOnly ? 'fill-amber-400 text-amber-500' : ''}`} />
                  Nur Favoriten
                </button>
              </div>

              {filteredWorksheets.length === 0 ? (
                <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center text-xs text-slate-500 dark:border-slate-700 dark:bg-[#141720]">
                  Keine passenden Arbeitsblätter gefunden. Passen Sie Suche oder Filter an.
                </div>
              ) : (
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                  {filteredWorksheets.map((ws) => {
                    const wsPts = ws.elements.reduce((sum, el) => {
                      const activePts = ws.showPointsGlobal !== false && el.showPoints !== false;
                      return sum + (activePts ? Number(el.points) || 0 : 0);
                    }, 0);
                    const matchedDesign = SHEET_DESIGN_PRESETS.find((d) => d.id === ws.designStyle);
                    const designName = matchedDesign?.name || ws.designStyle || 'Schlicht';
                    const cardAccent = matchedDesign?.previewAccent || '#0071e3';

                    return (
                      <div
                        key={ws.id}
                        onClick={() => {
                          onSelectId(ws.id);
                          setActivePage(1);
                          setSelectedElIds([]);
                          setViewMode('editor');
                        }}
                        className="group flex cursor-pointer flex-col justify-between overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs transition-all hover:-translate-y-0.5 hover:border-[var(--accent)] hover:shadow-md dark:border-slate-800 dark:bg-[#141720]"
                      >
                        <div>
                          <div
                            className="flex items-center justify-between border-b border-slate-100 px-4 py-2.5 dark:border-slate-800"
                            style={{
                              backgroundColor: ws.pageBgColor || '#ffffff',
                              borderTop: `4px solid ${cardAccent}`,
                            }}
                          >
                            <span className="text-[11px] font-medium text-slate-600">
                              {ws.subject || 'Allgemein'} · {ws.gradeLevel || '—'}
                            </span>
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                onChangeWorksheets(
                                  worksheets.map((x) =>
                                    x.id === ws.id ? { ...x, isFavorite: !x.isFavorite } : x
                                  )
                                );
                              }}
                              className={`rounded p-1 transition-colors ${
                                ws.isFavorite
                                  ? 'text-amber-500'
                                  : 'text-slate-300 hover:text-amber-500'
                              }`}
                              title="Als Favorit markieren"
                            >
                              <Star className={`h-3.5 w-3.5 ${ws.isFavorite ? 'fill-amber-400' : ''}`} />
                            </button>
                          </div>

                          <div className="p-4">
                            <h3 className="font-display line-clamp-1 text-sm font-semibold text-slate-900 group-hover:text-[var(--accent)] dark:text-white">
                              {ws.title}
                            </h3>
                            <div className="mt-2 flex flex-wrap items-center gap-2 text-[11px] text-slate-500">
                              <span>{ws.elements.length} Bausteine</span>
                              <span>·</span>
                              <span>
                                {ws.pageCount} {ws.pageCount === 1 ? 'Seite' : 'Seiten'}
                              </span>
                              {wsPts > 0 && (
                                <>
                                  <span>·</span>
                                  <span>{wsPts} P.</span>
                                </>
                              )}
                            </div>
                            <div className="mt-1.5 text-[11px] text-slate-400">
                              Design: {designName} · Bearbeitet am{' '}
                              {new Date(ws.updatedAt).toLocaleDateString('de-DE')}
                            </div>
                          </div>
                        </div>

                        <div className="flex items-center justify-between border-t border-slate-100 bg-slate-50/70 px-4 py-2.5 dark:border-slate-800 dark:bg-slate-900/40">
                          <span className="text-xs font-semibold text-[var(--accent)]">
                            Öffnen &amp; bearbeiten →
                          </span>
                          <div className="flex items-center gap-1">
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                const copy: WorksheetProject = {
                                  ...JSON.parse(JSON.stringify(ws)),
                                  id: uid('ws'),
                                  title: `${ws.title} (Kopie)`,
                                  updatedAt: new Date().toISOString(),
                                };
                                onChangeWorksheets([copy, ...worksheets]);
                              }}
                              className="rounded-lg p-1.5 text-slate-400 hover:bg-white hover:text-slate-700 dark:hover:bg-slate-800"
                              title="Duplizieren"
                            >
                              <Copy className="h-3.5 w-3.5" />
                            </button>
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                onChangeWorksheets(worksheets.filter((x) => x.id !== ws.id));
                              }}
                              className="rounded-lg p-1.5 text-slate-400 hover:bg-white hover:text-red-600 dark:hover:bg-slate-800"
                              title="Löschen"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}
        </div>
      ) : (
        <div className="print-shell flex flex-1 flex-col overflow-hidden">
          {recoveryCandidate && (
            <div className="no-print flex items-center justify-between border-b border-amber-200 bg-amber-50 px-4 py-2 text-xs text-amber-900 dark:border-amber-900/40 dark:bg-amber-950/30 dark:text-amber-200">
              <span>
                Lokale Zwischensicherung für &bdquo;{recoveryCandidate.title}&ldquo; gefunden.
              </span>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => {
                    const exists = worksheets.some((w) => w.id === recoveryCandidate.id);
                    onChangeWorksheets(
                      exists
                        ? worksheets.map((w) => (w.id === recoveryCandidate.id ? recoveryCandidate : w))
                        : [recoveryCandidate, ...worksheets]
                    );
                    onSelectId(recoveryCandidate.id);
                    setRecoveryCandidate(null);
                  }}
                  className="rounded-lg bg-amber-600 px-2.5 py-1 font-semibold text-white hover:bg-amber-700"
                >
                  Wiederherstellen
                </button>
                <button
                  onClick={() => {
                    localStorage.removeItem(AUTOSAVE_KEY);
                    setRecoveryCandidate(null);
                  }}
                  className="rounded-lg border border-amber-300 px-2.5 py-1 hover:bg-amber-100"
                >
                  Verwerfen
                </button>
              </div>
            </div>
          )}

          {/* Primary Top Bar */}
          <div className="no-print flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 bg-white px-4 py-2 dark:border-slate-800 dark:bg-[#141720]">
            <div className="flex flex-wrap items-center gap-2">
              <button
                onClick={() => {
                  onSelectId('');
                  setSelectedElIds([]);
                }}
                className="flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
                title="Zurück zur Arbeitsblatt-Auswahl"
              >
                <ArrowLeft className="h-3.5 w-3.5" /> Alle
              </button>
              <div className="flex items-center rounded-lg bg-slate-100 p-0.5 dark:bg-slate-800">
                <button
                  onClick={() => setViewMode('editor')}
                  className={`rounded-md px-2.5 py-1 text-xs font-semibold ${
                    viewMode === 'editor' ? 'bg-white text-slate-900 shadow-xs dark:bg-slate-700 dark:text-white' : 'text-slate-600 dark:text-slate-300'
                  }`}
                >
                  Arbeitsblatt
                </button>
                <button
                  onClick={() => setViewMode('solutions')}
                  className={`flex items-center gap-1 rounded-md px-2.5 py-1 text-xs font-semibold ${
                    viewMode === 'solutions'
                      ? 'bg-emerald-600 text-white shadow-xs'
                      : 'text-slate-600 dark:text-slate-300'
                  }`}
                >
                  <FileCheck2 className="h-3.5 w-3.5" />
                  Lösungsblatt
                </button>
              </div>

              <input
                value={activeWs.title}
                onChange={(e) => updateWs((ws) => ({ ...ws, title: e.target.value }))}
                className="w-44 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs font-semibold text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-white"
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
                className="w-20 rounded-lg border border-slate-200 bg-white px-2 py-1 text-xs dark:border-slate-700 dark:bg-slate-900 dark:text-white"
                placeholder="Klasse"
              />
              <span className="font-mono-tabular text-xs font-medium text-slate-500">
                Gesamt: {totalWorksheetPoints} P.
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-1.5">
              <button
                onClick={() => setDesignStudioOpen(true)}
                className="flex items-center gap-1 rounded-lg border border-[var(--accent)]/40 bg-[var(--accent-soft)] px-2.5 py-1.5 text-xs font-semibold text-[var(--accent)] hover:bg-[var(--accent)] hover:text-white transition-colors"
                title="Design & Gestaltung: Vorlagen, Schriftarten, Farben, Boxen & Symbole"
              >
                <Palette className="h-3.5 w-3.5" /> Design &amp; Gestaltung
              </button>

              <button
                onClick={() => setSmartToolsOpen(true)}
                className="flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:border-[var(--accent)] hover:text-[var(--accent)] dark:border-slate-700 dark:text-slate-200"
                title="Aufgaben-Generator, Differenzierung, Lösungsgenerator, Punkte & Verschönern"
              >
                <Sparkles className="h-3.5 w-3.5 text-amber-500" /> Smart-Tools
              </button>

              <button
                onClick={() => setTaskGenOpen(true)}
                className="flex items-center gap-1 rounded-lg bg-[var(--accent-soft)] px-2.5 py-1.5 text-xs font-semibold text-[var(--accent)] hover:bg-[var(--accent)] hover:text-white transition-colors"
              >
                <Sparkles className="h-3.5 w-3.5" /> Aufgabengenerator
              </button>

              <button
                onClick={() => setWsPowerToolsOpen(true)}
                className="flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:border-[var(--accent)] hover:text-[var(--accent)] dark:border-slate-700 dark:text-slate-200"
                title="Suchsel, Schüttelwörter, Fehlertext, Vokabel-Check, Tipp-Box & Selbsteinschätzung"
              >
                <Wrench className="h-3.5 w-3.5" /> Extra-Tools
              </button>

              <button
                onClick={() => setPaperGenOpen(true)}
                className="flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:border-[var(--accent)] hover:text-[var(--accent)] dark:border-slate-700 dark:text-slate-200"
                title="Druckpapier & Fachvorlagen (Kariert, Liniert, Zahlenstrahl, Brüche, Uhren, Noten)"
              >
                <Grid className="h-3.5 w-3.5" /> Papier
              </button>

              <button
                onClick={() => setRubricOpen(true)}
                className="flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:border-[var(--accent)] hover:text-[var(--accent)] dark:border-slate-700 dark:text-slate-200"
                title="Bewertungsbogen oder Schüler-Checkliste einfügen / drucken"
              >
                <ClipboardList className="h-3.5 w-3.5" /> Bewertung
              </button>

              <button
                onClick={() => {
                  setAiInitialAction('generate_worksheet');
                  setAiModalOpen(true);
                }}
                className="flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:border-[var(--accent)] hover:text-[var(--accent)] dark:border-slate-700 dark:text-slate-200"
              >
                <Wand2 className="h-3.5 w-3.5" /> KI-Assistent
              </button>

              <button
                onClick={() => setPrintPreviewOpen(true)}
                className="flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200"
              >
                <Eye className="h-3.5 w-3.5" /> Vorschau
              </button>

              <button
                onClick={async () => {
                  const validPages = pageRefs.current
                    .slice(0, activeWs.pageCount)
                    .filter((el): el is HTMLDivElement => Boolean(el));
                  if (validPages.length === 0) return;
                  setSelectedElIds([]);
                  setExporting(true);
                  try {
                    await exportElementsToPdf(
                      validPages,
                      activeWs.title,
                      activeWs.orientation || 'portrait',
                      'a4',
                      { grayscale: Boolean(activeWs.grayscaleMode) }
                    );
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
                className="rounded-lg border border-slate-200 px-2 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200"
              >
                DOCX
              </button>
              <button
                onClick={() => {
                  const targetPage = pageRefs.current[activePage - 1] || pageRefs.current[0];
                  if (targetPage) {
                    setSelectedElIds([]);
                    exportElementToPng(targetPage, activeWs.title);
                  }
                }}
                className="rounded-lg border border-slate-200 px-2 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200"
              >
                PNG
              </button>
              <button
                onClick={() => {
                  setSelectedElIds([]);
                  setPrintSetupOpen(true);
                }}
                className="flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200"
                title="Druck-Einstellungen (Duplex, Umfang, Schwarz-Weiß)"
              >
                <Printer className="h-3.5 w-3.5" /> Drucken
              </button>
            </div>
          </div>

          {/* Secondary Editor Tools Bar */}
          {viewMode === 'editor' && (
            <div className="no-print flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 bg-slate-50/80 px-4 py-1.5 text-xs dark:border-slate-800 dark:bg-slate-900/60">
              <div className="flex flex-wrap items-center gap-1">
                <button
                  onClick={handleUndo}
                  disabled={undoStack.length === 0}
                  title="Rückgängig (Strg+Z)"
                  className="rounded-md p-1.5 text-slate-600 hover:bg-white disabled:opacity-35 dark:text-slate-300 dark:hover:bg-slate-800"
                >
                  <Undo2 className="h-3.5 w-3.5" />
                </button>
                <button
                  onClick={handleRedo}
                  disabled={redoStack.length === 0}
                  title="Wiederholen (Strg+Y)"
                  className="rounded-md p-1.5 text-slate-600 hover:bg-white disabled:opacity-35 dark:text-slate-300 dark:hover:bg-slate-800"
                >
                  <Redo2 className="h-3.5 w-3.5" />
                </button>
                <div className="mx-1 h-4 w-px bg-slate-300 dark:bg-slate-700" />
                <button
                  onClick={handleCopy}
                  disabled={selectedElIds.length === 0}
                  title="Kopieren (Strg+C)"
                  className="rounded-md p-1.5 text-slate-600 hover:bg-white disabled:opacity-35 dark:text-slate-300 dark:hover:bg-slate-800"
                >
                  <Copy className="h-3.5 w-3.5" />
                </button>
                <button
                  onClick={handleCut}
                  disabled={selectedElIds.length === 0}
                  title="Ausschneiden (Strg+X)"
                  className="rounded-md p-1.5 text-slate-600 hover:bg-white disabled:opacity-35 dark:text-slate-300 dark:hover:bg-slate-800"
                >
                  <Scissors className="h-3.5 w-3.5" />
                </button>
                <button
                  onClick={handlePaste}
                  disabled={clipboard.length === 0}
                  title="Einfügen (Strg+V)"
                  className="rounded-md p-1.5 text-slate-600 hover:bg-white disabled:opacity-35 dark:text-slate-300 dark:hover:bg-slate-800"
                >
                  <ClipboardPaste className="h-3.5 w-3.5" />
                </button>
                <button
                  onClick={duplicateSelected}
                  disabled={selectedElIds.length === 0}
                  title="Auswahl duplizieren"
                  className="rounded-md p-1.5 text-slate-600 hover:bg-white disabled:opacity-35 dark:text-slate-300 dark:hover:bg-slate-800"
                >
                  <CopyPlus className="h-3.5 w-3.5" />
                </button>

                {selectedElIds.length > 0 && (
                  <>
                    <div className="mx-1 h-4 w-px bg-slate-300 dark:bg-slate-700" />
                    <button
                      onClick={() => alignSelected('left')}
                      title="Links ausrichten"
                      className="rounded-md p-1.5 text-slate-600 hover:bg-white dark:text-slate-300 dark:hover:bg-slate-800"
                    >
                      <AlignLeft className="h-3.5 w-3.5" />
                    </button>
                    <button
                      onClick={() => alignSelected('center')}
                      title="Zentrieren"
                      className="rounded-md p-1.5 text-slate-600 hover:bg-white dark:text-slate-300 dark:hover:bg-slate-800"
                    >
                      <AlignCenter className="h-3.5 w-3.5" />
                    </button>
                    <button
                      onClick={() => alignSelected('right')}
                      title="Rechts ausrichten"
                      className="rounded-md p-1.5 text-slate-600 hover:bg-white dark:text-slate-300 dark:hover:bg-slate-800"
                    >
                      <AlignRight className="h-3.5 w-3.5" />
                    </button>
                    {selectedElIds.length >= 2 && (
                      <button
                        onClick={toggleGroupSelected}
                        className="flex items-center gap-1 rounded-md border border-slate-200 bg-white px-2 py-1 text-[11px] font-medium dark:border-slate-700 dark:bg-slate-800"
                      >
                        {selectedElements.every((e) => e.groupId && e.groupId === selectedElements[0]?.groupId) ? (
                          <>
                            <Ungroup className="h-3 w-3" /> Gruppe lösen
                          </>
                        ) : (
                          <>
                            <Group className="h-3 w-3" /> Gruppieren
                          </>
                        )}
                      </button>
                    )}
                    <button
                      onClick={toggleLockSelected}
                      className="flex items-center gap-1 rounded-md border border-slate-200 bg-white px-2 py-1 text-[11px] font-medium dark:border-slate-700 dark:bg-slate-800"
                    >
                      {selectedElements.every((e) => Boolean(e.locked)) ? (
                        <>
                          <Unlock className="h-3 w-3" /> Entsperren
                        </>
                      ) : (
                        <>
                          <Lock className="h-3 w-3" /> Sperren
                        </>
                      )}
                    </button>
                    <span className="ml-1 text-[11px] text-slate-500">
                      {selectedElIds.length} markiert
                    </span>
                  </>
                )}
              </div>

              <div className="flex flex-wrap items-center gap-1.5">
                <button
                  onClick={autoRenumberTasks}
                  className="flex items-center gap-1 rounded-md border border-slate-200 bg-white px-2 py-1 text-[11px] font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
                  title="Alle Aufgaben automatisch neu nummerieren"
                >
                  <Hash className="h-3 w-3" /> Nummerieren
                </button>
                <button
                  onClick={() => autoArrangePage(1)}
                  className="flex items-center gap-1 rounded-md border border-slate-200 bg-white px-2 py-1 text-[11px] font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
                  title="Seite sauber untereinander anordnen"
                >
                  <ArrowDownWideNarrow className="h-3 w-3" /> 1-Spaltig
                </button>
                <button
                  onClick={() => autoArrangePage(2)}
                  className="flex items-center gap-1 rounded-md border border-slate-200 bg-white px-2 py-1 text-[11px] font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
                  title="Aufgaben im 2-Spalten-Raster anordnen"
                >
                  <Columns2 className="h-3 w-3" /> 2-Spaltig
                </button>
                <button
                  onClick={shuffleTasksAndOptions}
                  className="flex items-center gap-1 rounded-md border border-slate-200 bg-white px-2 py-1 text-[11px] font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
                  title="MC-Antworten & Reihenfolgen zufällig mischen"
                >
                  <Shuffle className="h-3 w-3" /> Mischen
                </button>
                <button
                  onClick={createVariantB}
                  className="flex items-center gap-1 rounded-md border border-slate-200 bg-white px-2 py-1 text-[11px] font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
                  title="Dupliziert das Arbeitsblatt als Gruppe B mit gemischten Antworten"
                >
                  <CopyPlus className="h-3 w-3" /> Gruppe B
                </button>

                <select
                  value={zoom}
                  onChange={(e) => setZoom(Number(e.target.value))}
                  className="rounded-md border border-slate-200 bg-white px-2 py-1 text-[11px] dark:border-slate-700 dark:bg-slate-900"
                >
                  <option value={0.75}>75%</option>
                  <option value={1}>100%</option>
                  <option value={1.2}>120%</option>
                </select>

                <div className="flex items-center gap-1 rounded-lg bg-slate-200/70 p-0.5 dark:bg-slate-800">
                  {Array.from({ length: activeWs.pageCount }).map((_, idx) => (
                    <button
                      key={idx}
                      onClick={() => {
                        setActivePage(idx + 1);
                        pageRefs.current[idx]?.scrollIntoView({ behavior: 'smooth', block: 'start' });
                      }}
                      className={`rounded-md px-2 py-0.5 text-[11px] font-medium ${
                        activePage === idx + 1
                          ? 'bg-white text-slate-900 shadow-xs dark:bg-slate-700 dark:text-white'
                          : 'text-slate-600 dark:text-slate-300'
                      }`}
                    >
                      S. {idx + 1}
                    </button>
                  ))}
                  <button
                    onClick={() => {
                      const next = activeWs.pageCount + 1;
                      updateWs((ws) => ({ ...ws, pageCount: next }));
                      setActivePage(next);
                    }}
                    className="rounded-md px-2 py-0.5 text-[11px] font-medium text-[var(--accent)] hover:bg-white/60"
                  >
                    + Seite
                  </button>
                  {activeWs.pageCount > 1 && (
                    <>
                      <button
                        onClick={() => {
                          if (activePage <= 1) return;
                          updateWs((ws) => swapWorksheetPages(ws, activePage, activePage - 1));
                          setActivePage((p) => p - 1);
                        }}
                        disabled={activePage <= 1}
                        className="rounded-md p-0.5 text-slate-600 hover:bg-white/60 disabled:opacity-30 dark:text-slate-300"
                        title="Seite nach vorne verschieben"
                      >
                        <ArrowUp className="h-3 w-3" />
                      </button>
                      <button
                        onClick={() => {
                          if (activePage >= activeWs.pageCount) return;
                          updateWs((ws) => swapWorksheetPages(ws, activePage, activePage + 1));
                          setActivePage((p) => p + 1);
                        }}
                        disabled={activePage >= activeWs.pageCount}
                        className="rounded-md p-0.5 text-slate-600 hover:bg-white/60 disabled:opacity-30 dark:text-slate-300"
                        title="Seite nach hinten verschieben"
                      >
                        <ArrowDown className="h-3 w-3" />
                      </button>
                      <button
                        onClick={() => {
                          const target = activePage;
                          updateWs((ws) => ({
                            ...ws,
                            pageCount: Math.max(1, ws.pageCount - 1),
                            elements: ws.elements
                              .filter((e) => e.page !== target)
                              .map((e) => (e.page > target ? { ...e, page: e.page - 1 } : e)),
                          }));
                          setActivePage((p) => Math.max(1, p - 1));
                        }}
                        className="rounded-md px-1.5 py-0.5 text-[11px] text-red-500 hover:bg-white/60"
                        title="Aktuelle Seite löschen"
                      >
                        - S.
                      </button>
                    </>
                  )}
                </div>

                <button
                  onClick={() => setDesignStudioOpen(true)}
                  className="flex items-center gap-1 rounded-md border border-slate-200 bg-white px-2 py-1 text-[11px] font-medium hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800"
                >
                  <Palette className="h-3 w-3 text-[var(--accent)]" /> Designs ({SHEET_DESIGN_PRESETS.length})
                </button>
              </div>
            </div>
          )}

          {viewMode === 'solutions' ? (
            <WorksheetSolutionView
              worksheet={activeWs}
              totalPoints={totalWorksheetPoints}
              onUpdateWorksheet={updateWs}
              onOpenAiSolutions={() => {
                setAiInitialAction('generate_solutions');
                setAiModalOpen(true);
              }}
              onOpenPrintPreview={() => setPrintPreviewOpen(true)}
            />
          ) : (
            <div className="print-shell flex flex-1 overflow-hidden">
              {/* A4 Visual Designer Canvas */}
              <div
                onClick={(e) => {
                  if (e.target === e.currentTarget) setSelectedElIds([]);
                }}
                className="print-scroll-area print-shell-source flex-1 overflow-auto bg-[#e9ecf2] p-8 dark:bg-[#0b0d12]"
              >
                <div className="print-page-stack mx-auto flex flex-col items-center gap-8">
                  {Array.from({ length: activeWs.pageCount }).map((_, pageIdx) => {
                    const pageNum = pageIdx + 1;
                    const elsOnPage = activeWs.elements.filter((e) => e.page === pageNum);
                    const margins = activeWs.marginsMm || { top: 12, right: 12, bottom: 12, left: 12 };
                    const marginPx = Math.round(margins.left * 3.78);

                    return (
                      <div
                        key={pageNum}
                        className="print-scale-box shrink-0"
                        style={{
                          width: `${Math.round(pageWidth * zoom)}px`,
                          height: `${Math.round(pageHeight * zoom)}px`,
                        }}
                      >
                        <div
                          ref={(el) => {
                            pageRefs.current[pageIdx] = el;
                          }}
                          onMouseDown={(e) => startMarquee(pageNum, e)}
                          onDragOver={(ev) => {
                            if (
                              ev.dataTransfer.types.includes('application/x-ws-element') ||
                              ev.dataTransfer.types.includes('application/x-ws-extra') ||
                              ev.dataTransfer.types.includes('application/x-ws-placeholder')
                            ) {
                              ev.preventDefault();
                              ev.dataTransfer.dropEffect = 'copy';
                            }
                          }}
                          onDrop={(ev) => {
                            ev.preventDefault();
                            if (!activeWs) return;
                            const rect = ev.currentTarget.getBoundingClientRect();
                            const dropX = Math.max(8, Math.round((ev.clientX - rect.left) / zoom));
                            const dropY = Math.max(8, Math.round((ev.clientY - rect.top) / zoom));
                            setActivePage(pageNum);

                            const elType = ev.dataTransfer.getData('application/x-ws-element') as WorksheetElementType;
                            const extraId = ev.dataTransfer.getData('application/x-ws-extra');
                            const placeholder = ev.dataTransfer.getData('application/x-ws-placeholder');

                            if (elType) {
                              addElement(elType, { page: pageNum, x: dropX, y: dropY });
                            } else if (extraId) {
                              const preset = EXTRA_BAUSTEINE.find((b) => b.id === extraId);
                              if (preset) {
                                const nextTaskNum =
                                  activeWs.elements.filter((e) => e.taskNumber || e.showTaskNumber).length + 1;
                                const created = preset.build({
                                  page: pageNum,
                                  x: Math.min(pageWidth - 220, dropX),
                                  y: Math.min(pageHeight - 80, dropY),
                                  fullW: Math.min(pageWidth - dropX - 40, pageWidth - 88),
                                  nextTaskNum,
                                });
                                updateWs((ws) => ({ ...ws, elements: [...ws.elements, created] }));
                                setSelectedElIds([created.id]);
                              }
                            } else if (placeholder === 'image') {
                              const created: WorksheetElement = {
                                id: uid('wse'),
                                type: 'image',
                                page: pageNum,
                                x: Math.min(pageWidth - 280, dropX),
                                y: Math.min(pageHeight - 160, dropY),
                                width: 280,
                                height: 170,
                                title: 'Platzhalter für Bild / Skizze',
                                content: 'Hier Bild einfügen oder einkleben',
                                imageUrl: '',
                                bgColor: '#f8fafc',
                                borderColor: '#94a3b8',
                                borderWidth: 1.5,
                                borderStyle: 'dashed',
                                borderRadius: 8,
                                paddingPx: 10,
                              };
                              updateWs((ws) => ({ ...ws, elements: [...ws.elements, created] }));
                              setSelectedElIds([created.id]);
                            }
                          }}
                          style={{
                            width: `${pageWidth}px`,
                            height: `${pageHeight}px`,
                            transform: zoom === 1 ? undefined : `scale(${zoom})`,
                            transformOrigin: 'top left',
                            backgroundColor: activeWs.pageBgColor || '#ffffff',
                            ...getPagePatternStyle(activeWs.pagePattern),
                          }}
                          className={`print-only-page print-clean relative select-none text-slate-900 shadow-lg ${
                            activeWs.grayscaleMode ? 'ws-grayscale' : ''
                          } ${activeWs.pageCount > 1 && activePage === pageNum ? 'ring-2 ring-[var(--accent)]/40' : ''}`}
                        >
                          <WorksheetSheetDecorations worksheet={activeWs} />

                          {/* Printable margin guide */}
                          <div
                            className="no-print pointer-events-none absolute border border-dashed border-slate-200/70"
                            style={{
                              top: `${marginPx}px`,
                              left: `${marginPx}px`,
                              right: `${marginPx}px`,
                              bottom: `${marginPx}px`,
                            }}
                          />

                          {activeWs.showHeaderFooter !== false && activeWs.headerText && (
                            <div className="pointer-events-none absolute left-10 right-10 top-3 border-b border-slate-200 pb-1 text-[11px] text-slate-400">
                              {formatSheetVariables(activeWs.headerText, activeWs, pageNum, totalWorksheetPoints)}
                            </div>
                          )}

                          {elsOnPage.length === 0 && (
                            <div className="no-print pointer-events-none flex h-full flex-col items-center justify-center text-center text-slate-400">
                              <p className="text-sm font-medium">Leere Arbeitsblatt-Seite {pageNum}</p>
                              <p className="mt-1 text-xs">
                                Bausteine links wählen, den Aufgabengenerator nutzen oder mit der Maus Elemente markieren.
                              </p>
                            </div>
                          )}

                          {elsOnPage.map((el) => {
                            const isSel = selectedElIds.includes(el.id);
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
                                  if (e.shiftKey) {
                                    setSelectedElIds((prev) =>
                                      prev.includes(el.id) ? prev.filter((x) => x !== el.id) : [...prev, el.id]
                                    );
                                  } else if (el.groupId) {
                                    setSelectedElIds(
                                      activeWs.elements.filter((x) => x.groupId === el.groupId).map((x) => x.id)
                                    );
                                  } else {
                                    setSelectedElIds([el.id]);
                                  }
                                  if (inspectorTab === 'sheet') setInspectorTab('content');
                                }}
                                onDoubleClick={(e) => {
                                  e.stopPropagation();
                                  setSelectedElIds([el.id]);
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
                                  opacity: el.opacity ?? 1,
                                  transform: el.rotationDeg ? `rotate(${el.rotationDeg}deg)` : undefined,
                                }}
                                className={`print-clean group absolute select-none overflow-hidden transition-shadow ${
                                  el.locked ? 'cursor-default' : 'cursor-move'
                                } ${el.boxShadow ? 'shadow-md' : ''} ${
                                  isSel
                                    ? 'ring-2 ring-[var(--accent)] shadow-md'
                                    : 'hover:ring-1 hover:ring-slate-300'
                                }`}
                              >
                                <WorksheetElementRenderer
                                  el={el}
                                  worksheet={activeWs}
                                  totalPoints={totalWorksheetPoints}
                                  showSolutions={false}
                                />

                                {isSel && !el.locked && (
                                  <div
                                    onMouseDown={(e) => startDrag(el, 'resize', e)}
                                    onClick={(e) => e.stopPropagation()}
                                    className="no-print absolute bottom-0 right-0 h-3.5 w-3.5 cursor-nwse-resize rounded-tl bg-[var(--accent)]"
                                  />
                                )}
                              </div>
                            );
                          })}

                          {/* Live Alignment Snap Guides (Hilfslinien) */}
                          {snapGuides &&
                            snapGuides.pageNum === pageNum &&
                            snapGuides.guides.map((g, gIdx) =>
                              g.axis === 'x' ? (
                                <div
                                  key={`gx-${gIdx}`}
                                  className={`no-print pointer-events-none absolute bottom-0 top-0 z-30 border-l border-dashed ${
                                    g.kind === 'center' ? 'border-rose-500' : 'border-sky-500'
                                  }`}
                                  style={{ left: `${g.position}px` }}
                                />
                              ) : (
                                <div
                                  key={`gy-${gIdx}`}
                                  className={`no-print pointer-events-none absolute left-0 right-0 z-30 border-t border-dashed ${
                                    g.kind === 'center' ? 'border-rose-500' : 'border-sky-500'
                                  }`}
                                  style={{ top: `${g.position}px` }}
                                />
                              )
                            )}

                          {/* Marquee Selection Rectangle */}
                          {marquee && marquee.pageNum === pageNum && (
                            <div
                              className="no-print pointer-events-none absolute border border-[var(--accent)] bg-[var(--accent-soft)]"
                              style={{
                                left: `${Math.min(marquee.startX, marquee.curX)}px`,
                                top: `${Math.min(marquee.startY, marquee.curY)}px`,
                                width: `${Math.abs(marquee.curX - marquee.startX)}px`,
                                height: `${Math.abs(marquee.curY - marquee.startY)}px`,
                              }}
                            />
                          )}

                          <div className="pointer-events-none absolute bottom-3 left-10 right-10 flex items-center justify-between text-[11px] font-mono-tabular text-slate-400">
                            <span>
                              {activeWs.showHeaderFooter !== false
                                ? formatSheetVariables(activeWs.footerText, activeWs, pageNum, totalWorksheetPoints)
                                : ''}
                            </span>
                            <span>
                              {activeWs.subject} · {activeWs.gradeLevel}
                              {activeWs.showPageNumbers !== false
                                ? ` · Seite ${pageNum} / ${activeWs.pageCount}`
                                : ''}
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
                      inspectorTab === 'content' && selectedEl
                        ? 'bg-white text-slate-900 shadow-xs dark:bg-slate-800 dark:text-white'
                        : 'text-slate-500'
                    }`}
                  >
                    Inhalt
                  </button>
                  <button
                    onClick={() => setInspectorTab('style')}
                    disabled={!selectedEl}
                    className={`flex-1 rounded-lg py-1.5 text-xs font-medium disabled:opacity-40 ${
                      inspectorTab === 'style' && selectedEl
                        ? 'bg-white text-slate-900 shadow-xs dark:bg-slate-800 dark:text-white'
                        : 'text-slate-500'
                    }`}
                  >
                    Design
                  </button>
                  <button
                    onClick={() => setInspectorTab('sheet')}
                    className={`flex-1 rounded-lg py-1.5 text-xs font-medium ${
                      inspectorTab === 'sheet' || !selectedEl
                        ? 'bg-white text-slate-900 shadow-xs dark:bg-slate-800 dark:text-white'
                        : 'text-slate-500'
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
                              setAiInitialAction('rephrase_task');
                              setAiModalOpen(true);
                            }}
                            className="rounded p-1 text-[var(--accent)] hover:bg-[var(--accent-soft)]"
                            title="Mit KI verbessern / vereinfachen / korrigieren"
                          >
                            <Wand2 className="h-3.5 w-3.5" />
                          </button>
                          <button
                            onClick={() => {
                              const clone = {
                                ...cloneElements([selectedEl])[0],
                                id: uid('wse'),
                                x: selectedEl.x + 16,
                                y: selectedEl.y + 16,
                                locked: false,
                                groupId: undefined,
                              };
                              updateWs((ws) => ({ ...ws, elements: [...ws.elements, clone] }));
                              setSelectedElIds([clone.id]);
                            }}
                            className="rounded p-1 text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800"
                            title="Duplizieren"
                          >
                            <Copy className="h-3.5 w-3.5" />
                          </button>
                          <button
                            onClick={() => {
                              if (selectedEl.locked) return;
                              updateWs((ws) => ({
                                ...ws,
                                elements: ws.elements.filter((e) => e.id !== selectedEl.id),
                              }));
                              setSelectedElIds([]);
                            }}
                            disabled={Boolean(selectedEl.locked)}
                            className="rounded p-1 text-red-500 hover:bg-red-50 disabled:opacity-30 dark:hover:bg-red-950/30"
                            title={selectedEl.locked ? 'Gesperrt' : 'Löschen'}
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </div>

                      {selectedEl.type !== 'divider' && (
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
                                checked={
                                  selectedEl.showPoints !== false &&
                                  ((selectedEl.points ?? 0) > 0 || selectedEl.showPoints === true)
                                }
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
                          <div className="grid grid-cols-3 gap-2">
                            <div>
                              <label className="mb-0.5 block text-[11px] text-slate-500">Nr.</label>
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
                            <div>
                              <label className="mb-0.5 block text-[11px] text-slate-500">Niveau</label>
                              <select
                                value={selectedEl.difficulty || ''}
                                onChange={(e) =>
                                  updateSelected({
                                    difficulty: (e.target.value || undefined) as WorksheetElement['difficulty'],
                                  })
                                }
                                className="w-full rounded-lg border border-slate-200 bg-white px-1 py-1 text-[11px] dark:border-slate-700 dark:bg-slate-900 dark:text-white"
                              >
                                <option value="">—</option>
                                <option value="Leicht">Leicht</option>
                                <option value="Mittel">Mittel</option>
                                <option value="Anspruchsvoll">Anspruchsvoll</option>
                              </select>
                            </div>
                          </div>
                        </div>
                      )}

                      {selectedEl.type === 'shape' && (
                        <div>
                          <label className="mb-1 block text-xs text-slate-500">Formtyp</label>
                          <select
                            value={selectedEl.shapeKind || 'rounded'}
                            onChange={(e) =>
                              updateSelected({ shapeKind: e.target.value as WorksheetElement['shapeKind'] })
                            }
                            className="w-full rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs dark:border-slate-700 dark:bg-slate-900"
                          >
                            <option value="rounded">Abgerundetes Rechteck</option>
                            <option value="rect">Rechteck</option>
                            <option value="circle">Kreis / Oval</option>
                            <option value="callout">Hinweisbox / Sprechblase</option>
                            <option value="arrow">Pfeil rechts</option>
                            <option value="line">Linie</option>
                          </select>
                        </div>
                      )}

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
                        selectedEl.type !== 'divider' &&
                        selectedEl.type !== 'trueFalse' &&
                        selectedEl.type !== 'checklist' &&
                        selectedEl.type !== 'timeline' &&
                        selectedEl.type !== 'vocabList' && (
                          <div>
                            <label className="mb-1 block text-xs text-slate-500">
                              {selectedEl.type === 'image' ? 'Bildunterschrift / Arbeitsauftrag' : 'Inhalt / Aufgabenstellung'}
                            </label>
                            <textarea
                              rows={3}
                              value={selectedEl.content}
                              onChange={(e) => updateSelected({ content: e.target.value })}
                              className="w-full rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs dark:border-slate-700 dark:bg-slate-900 dark:text-white"
                            />
                          </div>
                        )
                      )}

                      {(selectedEl.type === 'formula' || selectedEl.type === 'wordProblem' || selectedEl.type === 'calcBox') && (
                        <div>
                          <label className="mb-1 block text-xs text-slate-500">LaTeX-Formel (optional)</label>
                          <input
                            value={selectedEl.latex || ''}
                            onChange={(e) => updateSelected({ latex: e.target.value })}
                            className="font-mono-tabular w-full rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs dark:border-slate-700 dark:bg-slate-900 dark:text-white"
                          />
                        </div>
                      )}

                      {(selectedEl.type === 'writingLines' ||
                        selectedEl.type === 'freeAnswer' ||
                        selectedEl.type === 'wordProblem' ||
                        selectedEl.type === 'sentenceBuilder') && (
                        <div>
                          <label className="mb-1 block text-xs text-slate-500">Anzahl Schreiblinien</label>
                          <input
                            type="number"
                            min={0}
                            max={25}
                            value={selectedEl.lineCount ?? 5}
                            onChange={(e) => updateSelected({ lineCount: Number(e.target.value) })}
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
                          <div>
                            <label className="mb-1 block text-[11px] text-slate-500">Richtige Option (Lösungsblatt)</label>
                            <select
                              value={selectedEl.correctIndex ?? 0}
                              onChange={(e) => updateSelected({ correctIndex: Number(e.target.value) })}
                              className="w-full rounded-lg border border-slate-200 bg-white px-2 py-1 text-xs dark:border-slate-700 dark:bg-slate-900"
                            >
                              {(selectedEl.options || []).map((opt, idx) => (
                                <option key={idx} value={idx}>
                                  {idx + 1}. {opt}
                                </option>
                              ))}
                            </select>
                          </div>
                        </div>
                      )}

                      {selectedEl.type === 'trueFalse' && (
                        <div className="space-y-2">
                          <div className="flex items-center justify-between">
                            <span className="text-xs text-slate-500">Aussagen &amp; Lösung</span>
                            <button
                              onClick={() =>
                                updateSelected({
                                  trueFalseItems: [
                                    ...(selectedEl.trueFalseItems || []),
                                    { statement: 'Neue Aussage', isTrue: true },
                                  ],
                                })
                              }
                              className="text-xs font-medium text-[var(--accent)]"
                            >
                              + Aussage
                            </button>
                          </div>
                          {(selectedEl.trueFalseItems || []).map((item, idx) => (
                            <div key={idx} className="flex items-center gap-1">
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
                              <select
                                value={item.isTrue ? 'true' : 'false'}
                                onChange={(e) =>
                                  updateSelected({
                                    trueFalseItems: (selectedEl.trueFalseItems || []).map((x, i) =>
                                      i === idx ? { ...x, isTrue: e.target.value === 'true' } : x
                                    ),
                                  })
                                }
                                className="rounded border border-slate-200 bg-white px-1 py-1 text-[11px] dark:border-slate-700 dark:bg-slate-900"
                              >
                                <option value="true">Wahr</option>
                                <option value="false">Falsch</option>
                              </select>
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

                      {selectedEl.type === 'ordering' && (
                        <div>
                          <label className="mb-1 block text-xs text-slate-500">
                            Schritte in korrekter Ziel-Reihenfolge (Schülerblatt mischt automatisch)
                          </label>
                          <textarea
                            rows={4}
                            value={(selectedEl.orderingItems || []).join('\n')}
                            onChange={(e) => updateSelected({ orderingItems: e.target.value.split('\n') })}
                            className="w-full rounded-lg border border-slate-200 px-2 py-1.5 text-xs dark:border-slate-700 dark:bg-slate-900"
                          />
                        </div>
                      )}

                      {selectedEl.type === 'sentenceBuilder' && (
                        <div className="space-y-2">
                          <div>
                            <label className="mb-1 block text-xs text-slate-500">Lösungssatz</label>
                            <input
                              value={selectedEl.sentenceSolution || ''}
                              onChange={(e) => {
                                const val = e.target.value;
                                const words = val.trim().split(/\s+/).filter(Boolean).sort((a, b) => a.localeCompare(b));
                                updateSelected({ sentenceSolution: val, sentenceWords: words });
                              }}
                              className="w-full rounded-lg border border-slate-200 px-2 py-1.5 text-xs dark:border-slate-700 dark:bg-slate-900"
                            />
                          </div>
                          <div>
                            <label className="mb-1 block text-xs text-slate-500">Wortbausteine (mit Komma trennen)</label>
                            <input
                              value={(selectedEl.sentenceWords || []).join(', ')}
                              onChange={(e) =>
                                updateSelected({
                                  sentenceWords: e.target.value.split(',').map((w) => w.trim()).filter(Boolean),
                                })
                              }
                              className="w-full rounded-lg border border-slate-200 px-2 py-1.5 text-xs dark:border-slate-700 dark:bg-slate-900"
                            />
                          </div>
                        </div>
                      )}

                      {selectedEl.type === 'labeling' && (
                        <div className="space-y-2">
                          <div className="flex items-center justify-between">
                            <span className="text-xs text-slate-500">Beschriftungspunkte</span>
                            <div className="flex items-center gap-2">
                              <button
                                onClick={() => labelImgUploadRef.current?.click()}
                                className="text-xs font-medium text-slate-600 underline"
                              >
                                Bild wählen
                              </button>
                              <button
                                onClick={() =>
                                  updateSelected({
                                    labelingPoints: [
                                      ...(selectedEl.labelingPoints || []),
                                      {
                                        id: uid('lp'),
                                        num: (selectedEl.labelingPoints?.length || 0) + 1,
                                        xPct: 50,
                                        yPct: 50,
                                        answer: '',
                                      },
                                    ],
                                  })
                                }
                                className="text-xs font-medium text-[var(--accent)]"
                              >
                                + Punkt
                              </button>
                            </div>
                            <input
                              ref={labelImgUploadRef}
                              type="file"
                              accept="image/*"
                              className="hidden"
                              onChange={(e) => {
                                const f = e.target.files?.[0];
                                if (!f) return;
                                const r = new FileReader();
                                r.onload = () => updateSelected({ imageUrl: r.result as string });
                                r.readAsDataURL(f);
                              }}
                            />
                          </div>
                          {(selectedEl.labelingPoints || []).map((pt, idx) => (
                            <div key={pt.id} className="grid grid-cols-12 items-center gap-1">
                              <span className="col-span-1 text-center text-xs font-semibold">{pt.num}.</span>
                              <input
                                value={pt.answer}
                                onChange={(e) =>
                                  updateSelected({
                                    labelingPoints: (selectedEl.labelingPoints || []).map((x, i) =>
                                      i === idx ? { ...x, answer: e.target.value } : x
                                    ),
                                  })
                                }
                                placeholder="Antwort"
                                className="col-span-5 rounded border border-slate-200 px-1.5 py-1 text-xs dark:border-slate-700 dark:bg-slate-900"
                              />
                              <input
                                type="number"
                                min={0}
                                max={100}
                                value={pt.xPct}
                                title="X %"
                                onChange={(e) =>
                                  updateSelected({
                                    labelingPoints: (selectedEl.labelingPoints || []).map((x, i) =>
                                      i === idx ? { ...x, xPct: Number(e.target.value) } : x
                                    ),
                                  })
                                }
                                className="col-span-2 rounded border border-slate-200 px-1 py-1 text-[11px] dark:border-slate-700 dark:bg-slate-900"
                              />
                              <input
                                type="number"
                                min={0}
                                max={100}
                                value={pt.yPct}
                                title="Y %"
                                onChange={(e) =>
                                  updateSelected({
                                    labelingPoints: (selectedEl.labelingPoints || []).map((x, i) =>
                                      i === idx ? { ...x, yPct: Number(e.target.value) } : x
                                    ),
                                  })
                                }
                                className="col-span-2 rounded border border-slate-200 px-1 py-1 text-[11px] dark:border-slate-700 dark:bg-slate-900"
                              />
                              <button
                                onClick={() =>
                                  updateSelected({
                                    labelingPoints: (selectedEl.labelingPoints || [])
                                      .filter((_, i) => i !== idx)
                                      .map((x, k) => ({ ...x, num: k + 1 })),
                                  })
                                }
                                className="col-span-2 flex justify-center text-slate-400 hover:text-red-500"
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
                                  timelineSteps: [
                                    ...(selectedEl.timelineSteps || []),
                                    { label: 'Neu', detail: 'Beschreibung' },
                                  ],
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
                                chartData: e.target.value.split('\n').map((line) => {
                                  const [label, val] = line.split(';');
                                  return { label: label || '', value: Number(val) || 0 };
                                }),
                              })
                            }
                            className="font-mono-tabular w-full rounded-lg border border-slate-200 px-2 py-1.5 text-xs dark:border-slate-700 dark:bg-slate-900 dark:text-white"
                          />
                        </div>
                      )}

                      {selectedEl.type === 'image' && (
                        <div className="space-y-2">
                          <label className="mb-1 block text-xs text-slate-500">Bilddarstellung</label>
                          <select
                            value={selectedEl.imageFit || 'contain'}
                            onChange={(e) => updateSelected({ imageFit: e.target.value as 'contain' | 'cover' })}
                            className="w-full rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs dark:border-slate-700 dark:bg-slate-900"
                          >
                            <option value="contain">Proportional einpassen</option>
                            <option value="cover">Ausfüllend zuschneiden</option>
                          </select>
                          <button
                            onClick={() => setImagePickerOpen(true)}
                            className="w-full rounded-lg border border-slate-200 bg-slate-50 py-1.5 text-xs font-medium text-slate-700 hover:border-[var(--accent)] dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
                          >
                            Anderes Bild / Clipart wählen…
                          </button>
                        </div>
                      )}

                      {selectedEl.type === 'speechBubble' && (
                        <div className="grid grid-cols-2 gap-2">
                          <div>
                            <label className="mb-1 block text-[11px] text-slate-500">Sprecher / Label</label>
                            <input
                              value={selectedEl.speakerName || ''}
                              onChange={(e) => updateSelected({ speakerName: e.target.value })}
                              className="w-full rounded-lg border border-slate-200 px-2 py-1 text-xs dark:border-slate-700 dark:bg-slate-900"
                            />
                          </div>
                          <div>
                            <label className="mb-1 block text-[11px] text-slate-500">Spitze</label>
                            <select
                              value={selectedEl.bubbleTail || 'left'}
                              onChange={(e) => updateSelected({ bubbleTail: e.target.value as 'left' | 'right' })}
                              className="w-full rounded-lg border border-slate-200 bg-white px-2 py-1 text-xs dark:border-slate-700 dark:bg-slate-900"
                            >
                              <option value="left">Unten links</option>
                              <option value="right">Unten rechts</option>
                            </select>
                          </div>
                        </div>
                      )}

                      {selectedEl.type === 'clockFace' && (
                        <div className="space-y-2">
                          <div className="grid grid-cols-2 gap-2">
                            <div>
                              <label className="mb-1 block text-[11px] text-slate-500">Stunde (1–12)</label>
                              <input
                                type="number"
                                min={1}
                                max={12}
                                value={selectedEl.clockHour ?? 9}
                                onChange={(e) => updateSelected({ clockHour: Number(e.target.value) })}
                                className="w-full rounded-lg border border-slate-200 px-2 py-1 text-xs dark:border-slate-700 dark:bg-slate-900"
                              />
                            </div>
                            <div>
                              <label className="mb-1 block text-[11px] text-slate-500">Minute (0–59)</label>
                              <input
                                type="number"
                                min={0}
                                max={59}
                                value={selectedEl.clockMinute ?? 15}
                                onChange={(e) => updateSelected({ clockMinute: Number(e.target.value) })}
                                className="w-full rounded-lg border border-slate-200 px-2 py-1 text-xs dark:border-slate-700 dark:bg-slate-900"
                              />
                            </div>
                          </div>
                          <label className="flex items-center gap-2 text-xs">
                            <input
                              type="checkbox"
                              checked={Boolean(selectedEl.clockEmpty)}
                              onChange={(e) => updateSelected({ clockEmpty: e.target.checked })}
                              className="rounded accent-[var(--accent)]"
                            />
                            Zeiger ausblenden (Schüler zeichnen ein)
                          </label>
                        </div>
                      )}

                      {selectedEl.type === 'coordinateSystem' && (
                        <div className="grid grid-cols-2 gap-2">
                          <div>
                            <label className="mb-1 block text-[11px] text-slate-500">X min / max</label>
                            <div className="flex gap-1">
                              <input
                                type="number"
                                value={selectedEl.coordMinX ?? -5}
                                onChange={(e) => updateSelected({ coordMinX: Number(e.target.value) })}
                                className="w-1/2 rounded border border-slate-200 px-1.5 py-1 text-xs dark:border-slate-700 dark:bg-slate-900"
                              />
                              <input
                                type="number"
                                value={selectedEl.coordMaxX ?? 5}
                                onChange={(e) => updateSelected({ coordMaxX: Number(e.target.value) })}
                                className="w-1/2 rounded border border-slate-200 px-1.5 py-1 text-xs dark:border-slate-700 dark:bg-slate-900"
                              />
                            </div>
                          </div>
                          <div>
                            <label className="mb-1 block text-[11px] text-slate-500">Y min / max</label>
                            <div className="flex gap-1">
                              <input
                                type="number"
                                value={selectedEl.coordMinY ?? -5}
                                onChange={(e) => updateSelected({ coordMinY: Number(e.target.value) })}
                                className="w-1/2 rounded border border-slate-200 px-1.5 py-1 text-xs dark:border-slate-700 dark:bg-slate-900"
                              />
                              <input
                                type="number"
                                value={selectedEl.coordMaxY ?? 5}
                                onChange={(e) => updateSelected({ coordMaxY: Number(e.target.value) })}
                                className="w-1/2 rounded border border-slate-200 px-1.5 py-1 text-xs dark:border-slate-700 dark:bg-slate-900"
                              />
                            </div>
                          </div>
                        </div>
                      )}

                      {selectedEl.type === 'numberLine' && (
                        <div className="space-y-2">
                          <div className="grid grid-cols-3 gap-1.5">
                            <div>
                              <label className="mb-1 block text-[11px] text-slate-500">Start</label>
                              <input
                                type="number"
                                value={selectedEl.numberLineMin ?? 0}
                                onChange={(e) => updateSelected({ numberLineMin: Number(e.target.value) })}
                                className="w-full rounded border border-slate-200 px-1.5 py-1 text-xs dark:border-slate-700 dark:bg-slate-900"
                              />
                            </div>
                            <div>
                              <label className="mb-1 block text-[11px] text-slate-500">Ende</label>
                              <input
                                type="number"
                                value={selectedEl.numberLineMax ?? 10}
                                onChange={(e) => updateSelected({ numberLineMax: Number(e.target.value) })}
                                className="w-full rounded border border-slate-200 px-1.5 py-1 text-xs dark:border-slate-700 dark:bg-slate-900"
                              />
                            </div>
                            <div>
                              <label className="mb-1 block text-[11px] text-slate-500">Schritt</label>
                              <input
                                type="number"
                                min={1}
                                value={selectedEl.numberLineStep ?? 1}
                                onChange={(e) => updateSelected({ numberLineStep: Number(e.target.value) || 1 })}
                                className="w-full rounded border border-slate-200 px-1.5 py-1 text-xs dark:border-slate-700 dark:bg-slate-900"
                              />
                            </div>
                          </div>
                          <label className="flex items-center gap-2 text-xs">
                            <input
                              type="checkbox"
                              checked={Boolean(selectedEl.numberLineHideValues)}
                              onChange={(e) => updateSelected({ numberLineHideValues: e.target.checked })}
                              className="rounded accent-[var(--accent)]"
                            />
                            Zwischenwerte ausblenden (Lücken)
                          </label>
                        </div>
                      )}

                      {selectedEl.type === 'fractionBar' && (
                        <div className="space-y-2">
                          <div className="grid grid-cols-2 gap-2">
                            <div>
                              <label className="mb-1 block text-[11px] text-slate-500">Zähler (oben)</label>
                              <input
                                type="number"
                                min={0}
                                value={selectedEl.fractionNum ?? 3}
                                onChange={(e) => updateSelected({ fractionNum: Number(e.target.value) })}
                                className="w-full rounded border border-slate-200 px-2 py-1 text-xs dark:border-slate-700 dark:bg-slate-900"
                              />
                            </div>
                            <div>
                              <label className="mb-1 block text-[11px] text-slate-500">Nenner (Teile)</label>
                              <input
                                type="number"
                                min={1}
                                max={16}
                                value={selectedEl.fractionDen ?? 4}
                                onChange={(e) => updateSelected({ fractionDen: Number(e.target.value) || 4 })}
                                className="w-full rounded border border-slate-200 px-2 py-1 text-xs dark:border-slate-700 dark:bg-slate-900"
                              />
                            </div>
                          </div>
                          <label className="flex items-center gap-2 text-xs">
                            <input
                              type="checkbox"
                              checked={Boolean(selectedEl.fractionEmpty)}
                              onChange={(e) => updateSelected({ fractionEmpty: e.target.checked })}
                              className="rounded accent-[var(--accent)]"
                            />
                            Ungefärbt (Schüler malen aus)
                          </label>
                        </div>
                      )}

                      {selectedEl.type === 'ratingScale' && (
                        <div className="grid grid-cols-2 gap-2">
                          <div>
                            <label className="mb-1 block text-[11px] text-slate-500">Stufen (3–6)</label>
                            <input
                              type="number"
                              min={3}
                              max={6}
                              value={selectedEl.ratingMax ?? 5}
                              onChange={(e) => updateSelected({ ratingMax: Number(e.target.value) })}
                              className="w-full rounded border border-slate-200 px-2 py-1 text-xs dark:border-slate-700 dark:bg-slate-900"
                            />
                          </div>
                          <div>
                            <label className="mb-1 block text-[11px] text-slate-500">Symbole</label>
                            <select
                              value={selectedEl.ratingStyle || 'stars'}
                              onChange={(e) => updateSelected({ ratingStyle: e.target.value as 'stars' | 'smileys' })}
                              className="w-full rounded border border-slate-200 bg-white px-2 py-1 text-xs dark:border-slate-700 dark:bg-slate-900"
                            >
                              <option value="stars">Sterne</option>
                              <option value="smileys">Smileys</option>
                            </select>
                          </div>
                        </div>
                      )}

                      {selectedEl.type === 'wordSearch' && (
                        <div className="space-y-2">
                          <div>
                            <label className="mb-1 block text-[11px] text-slate-500">Gittergröße (6–14)</label>
                            <input
                              type="number"
                              min={6}
                              max={14}
                              value={selectedEl.wordSearchSize ?? 11}
                              onChange={(e) => updateSelected({ wordSearchSize: Number(e.target.value) })}
                              className="w-full rounded border border-slate-200 px-2 py-1 text-xs dark:border-slate-700 dark:bg-slate-900"
                            />
                          </div>
                          <div>
                            <label className="mb-1 block text-[11px] text-slate-500">Suchwörter (eins pro Zeile)</label>
                            <textarea
                              rows={4}
                              value={(selectedEl.wordSearchWords || []).join('\n')}
                              onChange={(e) =>
                                updateSelected({
                                  wordSearchWords: e.target.value.split('\n').map((w) => w.trim()).filter(Boolean),
                                })
                              }
                              className="w-full rounded-lg border border-slate-200 px-2 py-1.5 text-xs dark:border-slate-700 dark:bg-slate-900"
                            />
                          </div>
                        </div>
                      )}

                      {selectedEl.type === 'anagram' && (
                        <div>
                          <label className="mb-1 block text-xs text-slate-500">Zielwörter (eins pro Zeile, wird automatisch gemischt)</label>
                          <textarea
                            rows={4}
                            value={(selectedEl.anagramWords || []).join('\n')}
                            onChange={(e) =>
                              updateSelected({
                                anagramWords: e.target.value.split('\n').map((w) => w.trim()).filter(Boolean),
                              })
                            }
                            className="w-full rounded-lg border border-slate-200 px-2 py-1.5 text-xs dark:border-slate-700 dark:bg-slate-900"
                          />
                        </div>
                      )}

                      {selectedEl.type === 'mindmap' && (
                        <div className="space-y-2">
                          <div>
                            <label className="mb-1 block text-[11px] text-slate-500">Zentraler Begriff</label>
                            <input
                              value={selectedEl.mindmapCenter || ''}
                              onChange={(e) => updateSelected({ mindmapCenter: e.target.value })}
                              className="w-full rounded-lg border border-slate-200 px-2 py-1 text-xs dark:border-slate-700 dark:bg-slate-900"
                            />
                          </div>
                          <div>
                            <label className="mb-1 block text-[11px] text-slate-500">Zweige (eins pro Zeile, leer für Lücken)</label>
                            <textarea
                              rows={4}
                              value={(selectedEl.mindmapBranches || []).join('\n')}
                              onChange={(e) => updateSelected({ mindmapBranches: e.target.value.split('\n') })}
                              className="w-full rounded-lg border border-slate-200 px-2 py-1.5 text-xs dark:border-slate-700 dark:bg-slate-900"
                            />
                          </div>
                        </div>
                      )}

                      {selectedEl.type === 'vennDiagram' && (
                        <div className="space-y-1.5">
                          <label className="block text-[11px] text-slate-500">Kreis-Beschriftungen</label>
                          <input
                            value={selectedEl.vennLeftTitle || ''}
                            onChange={(e) => updateSelected({ vennLeftTitle: e.target.value })}
                            placeholder="Links"
                            className="w-full rounded border border-slate-200 px-2 py-1 text-xs dark:border-slate-700 dark:bg-slate-900"
                          />
                          <input
                            value={selectedEl.vennCenterTitle || ''}
                            onChange={(e) => updateSelected({ vennCenterTitle: e.target.value })}
                            placeholder="Schnittmenge"
                            className="w-full rounded border border-slate-200 px-2 py-1 text-xs dark:border-slate-700 dark:bg-slate-900"
                          />
                          <input
                            value={selectedEl.vennRightTitle || ''}
                            onChange={(e) => updateSelected({ vennRightTitle: e.target.value })}
                            placeholder="Rechts"
                            className="w-full rounded border border-slate-200 px-2 py-1 text-xs dark:border-slate-700 dark:bg-slate-900"
                          />
                        </div>
                      )}

                      {selectedEl.type === 'proContra' && (
                        <div className="grid grid-cols-2 gap-2">
                          <div>
                            <label className="mb-1 block text-[11px] text-emerald-700">Pro-Zeilen</label>
                            <textarea
                              rows={3}
                              value={(selectedEl.proItems || []).join('\n')}
                              onChange={(e) => updateSelected({ proItems: e.target.value.split('\n') })}
                              className="w-full rounded border border-slate-200 px-2 py-1 text-xs dark:border-slate-700 dark:bg-slate-900"
                            />
                          </div>
                          <div>
                            <label className="mb-1 block text-[11px] text-rose-700">Contra-Zeilen</label>
                            <textarea
                              rows={3}
                              value={(selectedEl.contraItems || []).join('\n')}
                              onChange={(e) => updateSelected({ contraItems: e.target.value.split('\n') })}
                              className="w-full rounded border border-slate-200 px-2 py-1 text-xs dark:border-slate-700 dark:bg-slate-900"
                            />
                          </div>
                        </div>
                      )}

                      {selectedEl.type === 'profileCard' && (
                        <div className="space-y-1.5">
                          <div className="flex items-center justify-between">
                            <span className="text-xs text-slate-500">Steckbrief-Felder</span>
                            <button
                              onClick={() =>
                                updateSelected({
                                  profileFields: [
                                    ...(selectedEl.profileFields || []),
                                    { label: 'Neues Feld', value: '' },
                                  ],
                                })
                              }
                              className="text-xs font-medium text-[var(--accent)]"
                            >
                              + Feld
                            </button>
                          </div>
                          {(selectedEl.profileFields || []).map((pf, idx) => (
                            <div key={idx} className="flex items-center gap-1">
                              <input
                                value={pf.label}
                                onChange={(e) =>
                                  updateSelected({
                                    profileFields: (selectedEl.profileFields || []).map((x, i) =>
                                      i === idx ? { ...x, label: e.target.value } : x
                                    ),
                                  })
                                }
                                placeholder="Feld"
                                className="w-1/2 rounded border border-slate-200 px-1.5 py-1 text-xs dark:border-slate-700 dark:bg-slate-900"
                              />
                              <input
                                value={pf.value}
                                onChange={(e) =>
                                  updateSelected({
                                    profileFields: (selectedEl.profileFields || []).map((x, i) =>
                                      i === idx ? { ...x, value: e.target.value } : x
                                    ),
                                  })
                                }
                                placeholder="Vorgabe (leer=Linie)"
                                className="w-1/2 rounded border border-slate-200 px-1.5 py-1 text-xs dark:border-slate-700 dark:bg-slate-900"
                              />
                            </div>
                          ))}
                        </div>
                      )}

                      {selectedEl.type === 'qrLinkBox' && (
                        <div>
                          <label className="mb-1 block text-xs text-slate-500">Ziel-URL für scannbaren QR-Code</label>
                          <input
                            value={selectedEl.qrUrl || ''}
                            onChange={(e) => updateSelected({ qrUrl: e.target.value })}
                            placeholder="https://..."
                            className="w-full rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs dark:border-slate-700 dark:bg-slate-900"
                          />
                        </div>
                      )}

                      {TASK_EL_TYPES.includes(selectedEl.type) && (
                        <div>
                          <label className="mb-1 block text-xs text-emerald-700 dark:text-emerald-400">
                            Musterlösung (erscheint nur auf Lösungsblatt)
                          </label>
                          <textarea
                            rows={2}
                            value={selectedEl.solutionText || ''}
                            onChange={(e) => updateSelected({ solutionText: e.target.value })}
                            placeholder="Lösung oder Erwartungshorizont…"
                            className="w-full rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs dark:border-slate-700 dark:bg-slate-900 dark:text-white"
                          />
                        </div>
                      )}
                    </div>
                  )}

                  {selectedEl && inspectorTab === 'style' && (
                    <div className="space-y-4">
                      <h3 className="font-display text-xs font-semibold">Design &amp; Position</h3>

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

                      <div className="grid grid-cols-4 gap-1.5">
                        <select
                          value={selectedEl.textAlign || 'left'}
                          onChange={(e) => updateSelected({ textAlign: e.target.value as WorksheetElement['textAlign'] })}
                          className="col-span-2 rounded-lg border border-slate-200 bg-white px-2 py-1.5 text-xs dark:border-slate-700 dark:bg-slate-900"
                        >
                          <option value="left">Links</option>
                          <option value="center">Zentriert</option>
                          <option value="right">Rechts</option>
                        </select>
                        <button
                          onClick={() =>
                            updateSelected({ fontWeight: selectedEl.fontWeight === 'bold' ? 'normal' : 'bold' })
                          }
                          className={`rounded-lg border py-1.5 text-xs font-bold ${
                            selectedEl.fontWeight === 'bold'
                              ? 'border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent)]'
                              : 'border-slate-200 dark:border-slate-700'
                          }`}
                        >
                          B
                        </button>
                        <button
                          onClick={() =>
                            updateSelected({ fontStyle: selectedEl.fontStyle === 'italic' ? 'normal' : 'italic' })
                          }
                          className={`rounded-lg border py-1.5 text-xs italic ${
                            selectedEl.fontStyle === 'italic'
                              ? 'border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent)]'
                              : 'border-slate-200 dark:border-slate-700'
                          }`}
                        >
                          I
                        </button>
                      </div>

                      <div className="grid grid-cols-2 gap-2">
                        <div>
                          <label className="mb-1 block text-[11px] text-slate-500">Zeilenabstand</label>
                          <input
                            type="number"
                            min={1}
                            max={2.5}
                            step={0.1}
                            value={selectedEl.lineHeight ?? 1.5}
                            onChange={(e) => updateSelected({ lineHeight: Number(e.target.value) || 1.5 })}
                            className="w-full rounded-lg border border-slate-200 px-2 py-1 text-xs dark:border-slate-700 dark:bg-slate-900"
                          />
                        </div>
                        <div>
                          <label className="mb-1 block text-[11px] text-slate-500">Innenabstand (px)</label>
                          <input
                            type="number"
                            min={0}
                            max={32}
                            value={selectedEl.paddingPx ?? 10}
                            onChange={(e) => updateSelected({ paddingPx: Number(e.target.value) })}
                            className="w-full rounded-lg border border-slate-200 px-2 py-1 text-xs dark:border-slate-700 dark:bg-slate-900"
                          />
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
                          <label className="mb-1 flex items-center justify-between text-[11px] text-slate-500">
                            <span>Fläche</span>
                            <button
                              onClick={() => updateSelected({ bgColor: 'transparent' })}
                              className="text-[10px] underline"
                            >
                              Keine
                            </button>
                          </label>
                          <input
                            type="color"
                            value={
                              selectedEl.bgColor && selectedEl.bgColor !== 'transparent'
                                ? selectedEl.bgColor
                                : '#ffffff'
                            }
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
                            onChange={(e) =>
                              updateSelected({ borderStyle: e.target.value as WorksheetElement['borderStyle'] })
                            }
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

                      {activeWs.pageCount > 1 && (
                        <div>
                          <label className="mb-1 block text-[11px] text-slate-500">Auf Seite verschieben</label>
                          <select
                            value={selectedEl.page}
                            onChange={(e) => {
                              const targetP = Number(e.target.value);
                              updateSelected({ page: targetP });
                              setActivePage(targetP);
                            }}
                            className="w-full rounded-lg border border-slate-200 bg-white px-2 py-1.5 text-xs dark:border-slate-700 dark:bg-slate-900"
                          >
                            {Array.from({ length: activeWs.pageCount }).map((_, idx) => (
                              <option key={idx} value={idx + 1}>
                                Seite {idx + 1}
                              </option>
                            ))}
                          </select>
                        </div>
                      )}

                      <div className="space-y-2 rounded-xl border border-slate-200 bg-slate-50 p-3 dark:border-slate-800 dark:bg-slate-900/50">
                        <div className="grid grid-cols-2 gap-2">
                          <div>
                            <label className="mb-1 block text-[11px] text-slate-500">
                              Deckkraft ({Math.round((selectedEl.opacity ?? 1) * 100)}%)
                            </label>
                            <input
                              type="range"
                              min={20}
                              max={100}
                              value={Math.round((selectedEl.opacity ?? 1) * 100)}
                              onChange={(e) => updateSelected({ opacity: Number(e.target.value) / 100 })}
                              className="w-full accent-[var(--accent)]"
                            />
                          </div>
                          <div>
                            <label className="mb-1 block text-[11px] text-slate-500">
                              Drehung ({selectedEl.rotationDeg ?? 0}°)
                            </label>
                            <input
                              type="range"
                              min={-45}
                              max={45}
                              value={selectedEl.rotationDeg ?? 0}
                              onChange={(e) => updateSelected({ rotationDeg: Number(e.target.value) })}
                              className="w-full accent-[var(--accent)]"
                            />
                          </div>
                        </div>
                        <label className="flex items-center gap-2 text-xs">
                          <input
                            type="checkbox"
                            checked={Boolean(selectedEl.boxShadow)}
                            onChange={(e) => updateSelected({ boxShadow: e.target.checked })}
                            className="rounded accent-[var(--accent)]"
                          />
                          Schatten unter Box anzeigen
                        </label>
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
                      <div className="flex items-center justify-between gap-2">
                        <h3 className="font-display text-xs font-semibold">
                          Arbeitsblatt-Design ({SHEET_DESIGN_PRESETS.length} Stile)
                        </h3>
                        <button
                          type="button"
                          onClick={() => setDesignStudioOpen(true)}
                          className="text-[11px] font-semibold text-[var(--accent)] hover:underline"
                        >
                          Große Vorschau
                        </button>
                      </div>

                      <div className="grid grid-cols-2 gap-1.5">
                        {SHEET_DESIGN_PRESETS.map((preset) => {
                          const isActive = activeWs.designStyle === preset.id;
                          return (
                            <button
                              key={preset.id}
                              onClick={() => applyDesignPreset(preset)}
                              title={preset.subtitle}
                              className={`flex flex-col rounded-xl border p-2 text-left transition-colors ${
                                isActive
                                  ? 'border-[var(--accent)] bg-[var(--accent-soft)]'
                                  : 'border-slate-200 hover:border-slate-300 dark:border-slate-700'
                              }`}
                            >
                              <div className="mb-1.5 flex h-4 w-full overflow-hidden rounded border border-slate-200">
                                <div className="h-full w-2.5" style={{ backgroundColor: preset.previewAccent }} />
                                <div className="h-full flex-1" style={{ backgroundColor: preset.previewBg }} />
                              </div>
                              <div className="truncate text-[11px] font-semibold text-slate-800 dark:text-slate-100">
                                {preset.name}
                              </div>
                            </button>
                          );
                        })}
                      </div>

                      <div className="grid grid-cols-2 gap-2">
                        <div>
                          <label className="mb-1 block text-[11px] text-slate-500">Seitenmuster</label>
                          <select
                            value={activeWs.pagePattern || 'blank'}
                            onChange={(e) =>
                              updateWs((ws) => ({
                                ...ws,
                                pagePattern: e.target.value as WorksheetProject['pagePattern'],
                              }))
                            }
                            className="w-full rounded-lg border border-slate-200 bg-white px-2 py-1.5 text-xs dark:border-slate-700 dark:bg-slate-900"
                          >
                            <option value="blank">Blanko</option>
                            <option value="grid5">Kariert (5 mm)</option>
                            <option value="grid4">Kariert (4 mm)</option>
                            <option value="millimeter">Millimeterpapier</option>
                            <option value="lined">Liniert</option>
                            <option value="dots">Punktraster</option>
                          </select>
                        </div>
                        <div>
                          <label className="mb-1 block text-[11px] text-slate-500">Seitenrahmen</label>
                          <select
                            value={activeWs.pageBorderStyle || 'none'}
                            onChange={(e) =>
                              updateWs((ws) => ({
                                ...ws,
                                pageBorderStyle: e.target.value as WorksheetProject['pageBorderStyle'],
                              }))
                            }
                            className="w-full rounded-lg border border-slate-200 bg-white px-2 py-1.5 text-xs dark:border-slate-700 dark:bg-slate-900"
                          >
                            <option value="none">Ohne Rahmen</option>
                            <option value="thin">Schlichte Linie</option>
                            <option value="double">Doppelrahmen</option>
                            <option value="dashed">Schnittkante</option>
                            <option value="corners">Eckwinkel</option>
                          </select>
                        </div>
                      </div>

                      <div>
                        <label className="mb-1 block text-[11px] text-slate-500">Wasserzeichen (optional)</label>
                        <input
                          value={activeWs.watermarkText || ''}
                          onChange={(e) => updateWs((ws) => ({ ...ws, watermarkText: e.target.value }))}
                          placeholder="z.B. GRUPPE A, ENTWURF, KOPIE"
                          className="w-full rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs dark:border-slate-700 dark:bg-slate-900"
                        />
                        <div className="mt-1 flex flex-wrap gap-1">
                          {['', 'GRUPPE A', 'GRUPPE B', 'ENTWURF', 'MUSTER'].map((w) => (
                            <button
                              key={w || 'none'}
                              onClick={() => updateWs((ws) => ({ ...ws, watermarkText: w }))}
                              className="rounded border border-slate-200 px-1.5 py-0.5 text-[10px] text-slate-500 hover:border-[var(--accent)] dark:border-slate-700"
                            >
                              {w || 'Aus'}
                            </button>
                          ))}
                        </div>
                      </div>

                      <div className="grid grid-cols-2 gap-2">
                        <div>
                          <label className="mb-1 block text-[11px] text-slate-500">Ausrichtung</label>
                          <select
                            value={activeWs.orientation || 'portrait'}
                            onChange={(e) =>
                              updateWs((ws) => ({
                                ...ws,
                                orientation: e.target.value as 'portrait' | 'landscape',
                              }))
                            }
                            className="w-full rounded-lg border border-slate-200 bg-white px-2 py-1.5 text-xs dark:border-slate-700 dark:bg-slate-900"
                          >
                            <option value="portrait">Hochformat (A4)</option>
                            <option value="landscape">Querformat (A4)</option>
                          </select>
                        </div>
                        <div>
                          <label className="mb-1 block text-[11px] text-slate-500">Seitenränder</label>
                          <select
                            value={activeWs.marginsMm?.top ?? 12}
                            onChange={(e) => {
                              const m = Number(e.target.value);
                              updateWs((ws) => ({
                                ...ws,
                                marginsMm: { top: m, right: m, bottom: m, left: m },
                              }));
                            }}
                            className="w-full rounded-lg border border-slate-200 bg-white px-2 py-1.5 text-xs dark:border-slate-700 dark:bg-slate-900"
                          >
                            <option value={8}>Kompakt (8 mm)</option>
                            <option value={12}>Standard (12 mm)</option>
                            <option value={18}>Breit (18 mm)</option>
                          </select>
                        </div>
                      </div>

                      <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-2.5 dark:border-slate-800 dark:bg-slate-900/50">
                        <div className="mb-1.5 text-[11px] font-semibold text-slate-600 dark:text-slate-300">
                          Gestalten &amp; Schnell-Aktionen
                        </div>
                        <div className="grid grid-cols-2 gap-1.5 text-[11px]">
                          <button
                            onClick={() =>
                              updateWs((ws) => ({
                                ...ws,
                                pageBgColor: '#ffffff',
                                elements: ws.elements.map((el) =>
                                  el.type === 'headerBanner'
                                    ? { ...el, bgColor: '#ffffff', textColor: '#0f172a', borderColor: '#0f172a', borderWidth: 2, borderStyle: 'solid' }
                                    : { ...el, bgColor: '#ffffff', borderColor: '#0f172a', borderWidth: el.borderWidth ? Math.min(el.borderWidth, 1.5) : 1 }
                                ),
                              }))
                            }
                            className="rounded-lg border border-slate-200 bg-white px-2 py-1.5 font-medium text-slate-700 hover:border-[var(--accent)] hover:text-[var(--accent)] dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
                          >
                            Alle Boxen S/W
                          </button>
                          <button
                            onClick={() =>
                              updateWs((ws) => ({
                                ...ws,
                                elements: ws.elements.map((el) => ({
                                  ...el,
                                  borderRadius: 12,
                                  borderWidth: el.type === 'headerBanner' ? 0 : 1,
                                  borderColor: el.type === 'headerBanner' ? el.borderColor : '#cbd5e1',
                                  bgColor: el.type === 'headerBanner' ? el.bgColor : '#f8fafc',
                                })),
                              }))
                            }
                            className="rounded-lg border border-slate-200 bg-white px-2 py-1.5 font-medium text-slate-700 hover:border-[var(--accent)] hover:text-[var(--accent)] dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
                          >
                            Soft &amp; Rund
                          </button>
                          <button
                            onClick={() =>
                              updateWs((ws) => ({
                                ...ws,
                                elements: ws.elements.map((el) => ({
                                  ...el,
                                  borderRadius: 2,
                                  borderColor: '#0f172a',
                                  borderWidth: el.type === 'headerBanner' ? 2 : 1,
                                  borderStyle: 'solid',
                                })),
                              }))
                            }
                            className="rounded-lg border border-slate-200 bg-white px-2 py-1.5 font-medium text-slate-700 hover:border-[var(--accent)] hover:text-[var(--accent)] dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
                          >
                            Kantig &amp; Klassisch
                          </button>
                          <button
                            onClick={() =>
                              updateWs((ws) => {
                                const onPage = ws.elements
                                  .filter((e) => e.page === activePage)
                                  .sort((a, b) => a.y - b.y);
                                const isLandscape = ws.orientation === 'landscape';
                                const targetW = isLandscape ? 1042 : 714;
                                let curY = 34;
                                const updated = new Map<string, WorksheetElement>();
                                onPage.forEach((el) => {
                                  updated.set(el.id, { ...el, x: 40, y: curY, width: targetW });
                                  curY += el.height + 14;
                                });
                                return {
                                  ...ws,
                                  elements: ws.elements.map((e) => updated.get(e.id) || e),
                                };
                              })
                            }
                            className="rounded-lg border border-slate-200 bg-white px-2 py-1.5 font-medium text-slate-700 hover:border-[var(--accent)] hover:text-[var(--accent)] dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
                          >
                            Sauber stapeln
                          </button>
                          <button
                            onClick={() =>
                              updateWs((ws) => {
                                let num = 1;
                                const orderedIds = [...ws.elements]
                                  .filter((e) => e.showTaskNumber || e.taskNumber)
                                  .sort((a, b) => (a.page !== b.page ? a.page - b.page : a.y - b.y))
                                  .map((e) => e.id);
                                const mapNum = new Map<string, number>();
                                orderedIds.forEach((id) => mapNum.set(id, num++));
                                return {
                                  ...ws,
                                  elements: ws.elements.map((el) =>
                                    mapNum.has(el.id) ? { ...el, showTaskNumber: true, taskNumber: mapNum.get(el.id) } : el
                                  ),
                                };
                              })
                            }
                            className="rounded-lg border border-slate-200 bg-white px-2 py-1.5 font-medium text-slate-700 hover:border-[var(--accent)] hover:text-[var(--accent)] dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
                          >
                            Aufgaben 1, 2, 3…
                          </button>
                          <button
                            onClick={() =>
                              updateWs((ws) => {
                                const anyOn = ws.elements.some((e) => e.showPoints);
                                return {
                                  ...ws,
                                  elements: ws.elements.map((el) =>
                                    el.points && el.points > 0 ? { ...el, showPoints: !anyOn } : el
                                  ),
                                };
                              })
                            }
                            className="rounded-lg border border-slate-200 bg-white px-2 py-1.5 font-medium text-slate-700 hover:border-[var(--accent)] hover:text-[var(--accent)] dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
                          >
                            Punkte an/aus
                          </button>
                        </div>
                      </div>

                      <div className="space-y-2">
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
                        <label className="flex items-center gap-2 text-xs">
                          <input
                            type="checkbox"
                            checked={activeWs.showPageNumbers !== false}
                            onChange={(e) => updateWs((ws) => ({ ...ws, showPageNumbers: e.target.checked }))}
                            className="rounded accent-[var(--accent)]"
                          />
                          Seitennummerierung anzeigen
                        </label>
                        <label className="flex items-center gap-2 text-xs">
                          <input
                            type="checkbox"
                            checked={Boolean(activeWs.grayscaleMode)}
                            onChange={(e) => updateWs((ws) => ({ ...ws, grayscaleMode: e.target.checked }))}
                            className="rounded accent-[var(--accent)]"
                          />
                          Schwarz-Weiß-Druckmodus
                        </label>
                      </div>

                      <div>
                        <label className="mb-1 block text-[11px] text-slate-500">
                          Kopfzeile (Variablen: {'{{DATUM}}'}, {'{{FACH}}'}, {'{{KLASSE}}'}, {'{{PUNKTE}}'})
                        </label>
                        <input
                          value={activeWs.headerText || ''}
                          onChange={(e) => updateWs((ws) => ({ ...ws, headerText: e.target.value }))}
                          placeholder="z.B. {{FACH}} · {{KLASSE}} · {{DATUM}}"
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
                        <label className="mb-1 block text-[11px] text-slate-500">Tags (kommagetrennt)</label>
                        <input
                          value={(activeWs.tags || []).join(', ')}
                          onChange={(e) =>
                            updateWs((ws) => ({
                              ...ws,
                              tags: e.target.value.split(',').map((t) => t.trim()).filter(Boolean),
                            }))
                          }
                          placeholder="z.B. Übung, Stationen, Test"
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

                      {onSaveCustomTemplate && (
                        <button
                          onClick={() => {
                            const tpl: WorksheetProject = {
                              ...JSON.parse(JSON.stringify(activeWs)),
                              id: uid('wstpl'),
                              updatedAt: new Date().toISOString(),
                            };
                            onSaveCustomTemplate(tpl);
                            setLibraryModalOpen(true);
                          }}
                          className="flex w-full items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 py-2 text-xs font-semibold text-slate-700 hover:border-[var(--accent)] hover:text-[var(--accent)] dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
                        >
                          <BookmarkPlus className="h-3.5 w-3.5" /> Als eigene Vorlage speichern
                        </button>
                      )}
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Task Generator Modal */}
      {activeWs && (
        <WorksheetTaskGeneratorModal
          open={taskGenOpen}
          onClose={() => setTaskGenOpen(false)}
          nextTaskNumber={activeWs.elements.filter((e) => e.taskNumber || e.showTaskNumber).length + 1}
          activePage={activePage}
          suggestedY={suggestedNextY}
          pageWidth={pageWidth}
          media={media}
          onInsertElement={(el) => {
            updateWs((ws) => ({ ...ws, elements: [...ws.elements, el] }));
            setSelectedElIds([el.id]);
            setInspectorTab('content');
          }}
        />
      )}

      {/* AI Worksheet Assistant Modal (with Preview & Confirm) */}
      {activeWs && (
        <WorksheetAiModal
          open={aiModalOpen}
          onClose={() => setAiModalOpen(false)}
          worksheet={activeWs}
          selectedElement={selectedEl}
          initialAction={aiInitialAction}
          activePage={activePage}
          settings={settings}
          onAppendTasks={(newEls, suggestedTitle, objectives) => {
            updateWs((ws) => ({
              ...ws,
              title: suggestedTitle && ws.elements.length === 0 ? suggestedTitle : ws.title,
              learningObjectives: objectives || ws.learningObjectives,
              elements: [...ws.elements, ...newEls],
            }));
            if (newEls[0]) setSelectedElIds([newEls[0].id]);
          }}
          onReplaceElement={(targetId, patch) => {
            updateWs((ws) => ({
              ...ws,
              elements: ws.elements.map((e) => (e.id === targetId ? { ...e, ...patch } : e)),
            }));
          }}
          onApplySolutions={(patches) => {
            const map = new Map(patches.map((p) => [p.targetElementId, p.solutionText]));
            updateWs((ws) => ({
              ...ws,
              elements: ws.elements.map((e) =>
                map.has(e.id) ? { ...e, solutionText: map.get(e.id) } : e
              ),
            }));
          }}
          onCreateNewWorksheet={(newWs) => {
            onChangeWorksheets([newWs, ...worksheets]);
            onSelectId(newWs.id);
            setActivePage(1);
            setSelectedElIds([]);
          }}
        />
      )}

      {/* 1:1 Print & PDF Preview Modal */}
      {activeWs && (
        <WorksheetPrintPreviewModal
          open={printPreviewOpen}
          onClose={() => setPrintPreviewOpen(false)}
          worksheet={activeWs}
          totalPoints={totalWorksheetPoints}
          onUpdateWorksheet={updateWs}
          onOpenPrintSetup={() => setPrintSetupOpen(true)}
        />
      )}

      {/* Pre-Print Duplex & Print Options Modal */}
      {activeWs && (
        <WorksheetPrintSetupModal
          open={printSetupOpen}
          onClose={() => setPrintSetupOpen(false)}
          worksheet={activeWs}
          activePage={activePage}
          totalPoints={totalWorksheetPoints}
          onUpdateWorksheet={updateWs}
          onOpenFullPreview={() => setPrintPreviewOpen(true)}
        />
      )}

      {/* Enhanced Image & School Clipart Picker Modal */}
      {activeWs && (
        <WorksheetImagePickerModal
          open={imagePickerOpen}
          onClose={() => setImagePickerOpen(false)}
          media={media}
          onInsertImage={({ imageUrl, title, caption, imageFit }) => {
            if (selectedEl && selectedEl.type === 'image') {
              updateSelected({ imageUrl, imageFit: imageFit || 'contain', ...(caption ? { content: caption } : {}) });
              return;
            }
            const el: WorksheetElement = {
              id: uid('wse'),
              type: 'image',
              page: activePage,
              x: 60,
              y: suggestedNextY,
              width: 280,
              height: 200,
              title,
              content: caption || '',
              imageUrl,
              imageFit: imageFit || 'contain',
              borderWidth: 0,
              borderStyle: 'none',
              borderRadius: 8,
              paddingPx: 4,
            };
            updateWs((ws) => ({ ...ws, elements: [...ws.elements, el] }));
            setSelectedElIds([el.id]);
            setInspectorTab('content');
          }}
        />
      )}

      {/* Subject Templates & Custom Templates Library Modal */}
      {libraryModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-xs">
          <div className="flex max-h-[88vh] w-full max-w-5xl flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl dark:border-slate-800 dark:bg-[#141720]">
            <div className="flex items-center justify-between border-b border-slate-200 px-6 py-4 dark:border-slate-800">
              <div>
                <h2 className="font-display text-base font-semibold">Fachvorlagen &amp; Eigene Vorlagen</h2>
                <p className="text-xs text-slate-500">
                  9 vollständige Fachvorlagen mit Lernzielen, Schwierigkeitsstufen und verknüpften Lösungen
                </p>
              </div>
              <button
                onClick={() => setLibraryModalOpen(false)}
                className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="flex-1 space-y-6 overflow-y-auto p-6">
              {customTemplates.length > 0 && (
                <div>
                  <h3 className="mb-3 text-xs font-semibold uppercase tracking-wide text-slate-500">
                    Meine gespeicherten Vorlagen ({customTemplates.length})
                  </h3>
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
                    {customTemplates.map((tpl) => (
                      <div
                        key={tpl.id}
                        className="flex flex-col justify-between rounded-xl border border-slate-200 p-4 dark:border-slate-800"
                      >
                        <div>
                          <div className="text-[11px] text-slate-500">
                            {tpl.subject} · {tpl.gradeLevel}
                          </div>
                          <div className="mt-1 text-sm font-semibold">{tpl.title}</div>
                        </div>
                        <div className="mt-3 flex items-center gap-2">
                          <button
                            onClick={() => {
                              const inst: WorksheetProject = {
                                ...JSON.parse(JSON.stringify(tpl)),
                                id: uid('ws'),
                                updatedAt: new Date().toISOString(),
                              };
                              onChangeWorksheets([inst, ...worksheets]);
                              onSelectId(inst.id);
                              setLibraryModalOpen(false);
                            }}
                            className="flex-1 rounded-lg bg-[var(--accent)] py-1.5 text-xs font-semibold text-white hover:bg-[var(--accent-hover)]"
                          >
                            Verwenden
                          </button>
                          {onDeleteCustomTemplate && (
                            <button
                              onClick={() => onDeleteCustomTemplate(tpl.id)}
                              className="rounded-lg border border-slate-200 p-1.5 text-slate-400 hover:text-red-500 dark:border-slate-700"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              <div>
                <h3 className="mb-3 text-xs font-semibold uppercase tracking-wide text-slate-500">
                  Unterrichtsfächer (Editierbare Vorlagen)
                </h3>
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
                  {SUBJECT_WORKSHEET_TEMPLATES.map((tpl) => (
                    <div
                      key={tpl.id}
                      className="flex flex-col justify-between rounded-xl border border-slate-200 p-4 transition-colors hover:border-[var(--accent)] dark:border-slate-800"
                    >
                      <div>
                        <div className="flex items-center justify-between text-[11px] font-medium text-slate-500">
                          <span>
                            {tpl.subject} · {tpl.gradeLevel}
                          </span>
                          <span className="capitalize">{tpl.designStyle}</span>
                        </div>
                        <h4 className="mt-1 text-sm font-semibold text-slate-900 dark:text-white">
                          {tpl.title}
                        </h4>
                        <p className="mt-1 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                          {tpl.description}
                        </p>
                      </div>
                      <button
                        onClick={() => {
                          const built = tpl.build(
                            settings?.teacherName || 'Lehrkraft',
                            settings?.schoolName || 'Meine Schule'
                          );
                          onChangeWorksheets([built, ...worksheets]);
                          onSelectId(built.id);
                          setActivePage(1);
                          setSelectedElIds([]);
                          setLibraryModalOpen(false);
                        }}
                        className="mt-4 rounded-lg bg-[var(--accent-soft)] py-2 text-xs font-semibold text-[var(--accent)] hover:bg-[var(--accent)] hover:text-white transition-colors"
                      >
                        Vorlage öffnen &amp; anpassen
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Printable School Paper Templates Generator */}
      <PaperTemplateGeneratorModal
        open={paperGenOpen}
        onClose={() => setPaperGenOpen(false)}
        onInsertSvg={
          activeWs
            ? ({ dataUrl, title, width, height }) => {
                const el: WorksheetElement = {
                  id: uid('wse'),
                  type: 'image',
                  page: activePage,
                  x: 56,
                  y: suggestedNextY,
                  width: Math.min(pageWidth - 112, width),
                  height: Math.min(pageHeight - 120, height),
                  title,
                  content: title,
                  imageUrl: dataUrl,
                  imageFit: 'contain',
                  borderWidth: 1,
                  borderStyle: 'solid',
                  borderColor: '#cbd5e1',
                  borderRadius: 6,
                  paddingPx: 4,
                };
                updateWs((ws) => ({ ...ws, elements: [...ws.elements, el] }));
                setSelectedElIds([el.id]);
              }
            : undefined
        }
      />

      {/* Rubric & Checklist Generator */}
      <RubricChecklistModal
        open={rubricOpen}
        onClose={() => setRubricOpen(false)}
        defaultTeacher={settings?.teacherName}
        onInsertIntoWorksheet={
          activeWs
            ? ({ mode, title, rows, checklistItems }) => {
                const el: WorksheetElement =
                  mode === 'rubric'
                    ? {
                        id: uid('wse'),
                        type: 'table',
                        page: activePage,
                        x: 50,
                        y: suggestedNextY,
                        width: 690,
                        height: Math.max(180, 54 + rows.length * 44),
                        title,
                        content: '',
                        tableData: rows,
                        bgColor: '#ffffff',
                        borderColor: '#cbd5e1',
                        borderWidth: 1,
                        borderStyle: 'solid',
                        borderRadius: 8,
                        paddingPx: 10,
                      }
                    : {
                        id: uid('wse'),
                        type: 'checklist',
                        page: activePage,
                        x: 50,
                        y: suggestedNextY,
                        width: 690,
                        height: Math.max(140, 56 + (checklistItems?.length || 4) * 30),
                        title,
                        content: 'Kreuze alle Punkte an, die du bereits erledigt hast.',
                        checklistItems: checklistItems || [],
                        bgColor: '#f8fafc',
                        borderColor: '#cbd5e1',
                        borderWidth: 1,
                        borderStyle: 'solid',
                        borderRadius: 8,
                        paddingPx: 12,
                      };
                updateWs((ws) => ({ ...ws, elements: [...ws.elements, el] }));
                setSelectedElIds([el.id]);
              }
            : undefined
        }
      />

      {/* Worksheet Power Tools (Suchsel, Schüttelwörter, Fehlertext, Vokabel-Check, Tipp-Box, Selbsteinschätzung, Unterschrift) */}
      {activeWs && (
        <WorksheetPowerToolsModal
          open={wsPowerToolsOpen}
          onClose={() => setWsPowerToolsOpen(false)}
          activePage={activePage}
          suggestedY={suggestedNextY}
          onInsertElements={(newEls) => {
            if (newEls.length === 0) return;
            updateWs((ws) => ({ ...ws, elements: [...ws.elements, ...newEls] }));
            setSelectedElIds(newEls.map((e) => e.id));
            setInspectorTab('content');
          }}
        />
      )}

      {/* Design & Gestaltung Studio Modal */}
      {activeWs && (
        <WorksheetDesignStudioModal
          open={designStudioOpen}
          onClose={() => setDesignStudioOpen(false)}
          worksheet={activeWs}
          activePage={activePage}
          suggestedY={suggestedNextY}
          pageWidth={pageWidth}
          onApplyPreset={applyDesignPreset}
          onUpdateWorksheet={updateWs}
          onInsertElement={(el) => {
            updateWs((ws) => ({ ...ws, elements: [...ws.elements, el] }));
            setSelectedElIds([el.id]);
            setInspectorTab('content');
          }}
          onBeautify={() => {
            updateWs((ws) => beautifyWorksheet(ws, pageWidth));
          }}
        />
      )}

      {/* Intelligent Smart Tools Modal */}
      {activeWs && (
        <WorksheetSmartToolsModal
          open={smartToolsOpen}
          onClose={() => setSmartToolsOpen(false)}
          worksheet={activeWs}
          activePage={activePage}
          suggestedY={suggestedNextY}
          pageWidth={pageWidth}
          onUpdateWorksheet={updateWs}
          onInsertElements={(newEls) => {
            if (newEls.length === 0) return;
            updateWs((ws) => ({ ...ws, elements: [...ws.elements, ...newEls] }));
            setSelectedElIds(newEls.map((e) => e.id));
            setInspectorTab('content');
          }}
          onBeautify={() => {
            updateWs((ws) => beautifyWorksheet(ws, pageWidth));
          }}
          onCreateVariantB={createVariantB}
        />
      )}
    </div>
  );
};
