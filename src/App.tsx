import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  LayoutDashboard,
  FileText,
  LayoutGrid,
  ClipboardCheck,
  Table2,
  Presentation,
  BookOpen,
  Users,
  GraduationCap,
  Award,
  CalendarDays,
  CheckSquare,
  Image as ImageIcon,
  FileUp,
  Layers,
  Settings,
  Sigma,
  Wand2,
  Sun,
  Moon,
  Save,
  Menu,
  X,
  ScrollText,
  Calculator,
  Timer,
  Grid,
  ClipboardList,
  BookMarked,
  Printer,
  Droplets,
  BookText,
  Banknote,
  Gauge,
  NotebookPen,
  MonitorPlay,
  FileCheck2,
  FileSignature,
} from 'lucide-react';
import {
  DocumentProject,
  ModuleId,
  TeacherWorkspace,
} from './types/studio';
import { createInitialWorkspace, loadWorkspace, saveWorkspace, uid } from './services/storage';
import { MathInsertPayload, MathToolsModal } from './components/MathToolsModal';
import { GradeCalculatorModal } from './components/GradeCalculatorModal';
import { LiveClassroomToolsModal } from './components/LiveClassroomToolsModal';
import { PaperTemplateGeneratorModal } from './components/PaperTemplateGeneratorModal';
import { RubricChecklistModal } from './components/RubricChecklistModal';
import { AiAssistantPanel } from './components/AiAssistantPanel';
import { DashboardModule } from './modules/DashboardModule';
import { DocumentEditorModule } from './modules/DocumentEditorModule';
import { WorksheetDesignerModule } from './modules/WorksheetDesignerModule';
import { ExamStudioModule } from './modules/ExamStudioModule';
import { SpreadsheetStudioModule } from './modules/SpreadsheetStudioModule';
import { PresentationStudioModule } from './modules/PresentationStudioModule';
import { LessonPlannerModule } from './modules/LessonPlannerModule';
import { ClassesAndStudentsModule } from './modules/ClassesAndStudentsModule';
import { GradebookModule } from './modules/GradebookModule';
import { CertificatesModule } from './modules/CertificatesModule';
import { CalendarAndTasksModule } from './modules/CalendarAndTasksModule';
import { MediaLibraryModule } from './modules/MediaLibraryModule';
import { PdfStudioModule } from './modules/PdfStudioModule';
import { TemplatesModule } from './modules/TemplatesModule';
import { AssessmentPacksModule } from './modules/AssessmentPacksModule';
import { BooksModule } from './modules/BooksModule';
import { WorkbooksModule } from './modules/WorkbooksModule';
import { ClassroomBoardModule, ClassroomPresenterView } from './modules/ClassroomBoardModule';
import { ClassbookModule } from './modules/ClassbookModule';
import { PrintShopModule } from './modules/PrintShopModule';
import { PrinterTesterModule } from './modules/PrinterTesterModule';
import { ReportAverageModule } from './modules/ReportAverageModule';
import { ExtrasModule } from './modules/ExtrasModule';
import { SettingsModule } from './modules/SettingsModule';

const NAV_ITEMS: { id: ModuleId; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'liveBoard', label: 'Für Lehrer im Unterricht', icon: MonitorPlay },
  { id: 'documents', label: 'Dokumente', icon: FileText },
  { id: 'worksheets', label: 'Arbeitsblätter', icon: LayoutGrid },
  { id: 'exams', label: 'Prüfungen', icon: ClipboardCheck },
  { id: 'spreadsheets', label: 'Tabellen', icon: Table2 },
  { id: 'presentations', label: 'Präsentationen', icon: Presentation },
  { id: 'lessons', label: 'Unterricht', icon: BookOpen },
  { id: 'classes', label: 'Klassen', icon: Users },
  { id: 'students', label: 'Schüler', icon: GraduationCap },
  { id: 'grades', label: 'Noten', icon: Award },
  { id: 'reportAverage', label: 'Zeugnisrechner', icon: Calculator },
  { id: 'certificates', label: 'Zeugnisse', icon: ScrollText },
  { id: 'calendar', label: 'Kalender', icon: CalendarDays },
  { id: 'tasks', label: 'Aufgaben', icon: CheckSquare },
  { id: 'media', label: 'Medien', icon: ImageIcon },
  { id: 'pdf', label: 'PDF-Werkzeuge', icon: FileUp },
  { id: 'templates', label: 'Vorlagen', icon: Layers },
  { id: 'kurztests', label: 'Kurztests', icon: FileCheck2 },
  { id: 'klassenarbeiten', label: 'Klassenarbeiten', icon: FileSignature },
  { id: 'books', label: 'Bücher', icon: BookMarked },
  { id: 'workbooks', label: 'Arbeitshefte', icon: NotebookPen },
  { id: 'classbook', label: 'Klassenbuch', icon: BookText },
  { id: 'printshop', label: 'Druckerei', icon: Printer },
  { id: 'printerTester', label: 'Drucker Tester', icon: Gauge },
  { id: 'extras', label: 'Extra zeugs (Nicht für schule)', icon: Banknote },
  { id: 'settings', label: 'Einstellungen', icon: Settings },
];

function hexToRgba(hex: string, alpha: number): string {
  const clean = hex.replace('#', '');
  if (clean.length !== 6) return `rgba(0, 113, 227, ${alpha})`;
  const r = parseInt(clean.slice(0, 2), 16);
  const g = parseInt(clean.slice(2, 4), 16);
  const b = parseInt(clean.slice(4, 6), 16);
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

export default function App() {
  const [workspace, setWorkspace] = useState<TeacherWorkspace | null>(null);
  const [activeModule, setActiveModule] = useState<ModuleId>('dashboard');
  const [mobileNavOpen, setMobileNavOpen] = useState(false);

  const [selectedIds, setSelectedIds] = useState<Partial<Record<ModuleId, string>>>({});
  const [boardPresenterActive, setBoardPresenterActive] = useState(false);
  const [isPresenterWindow, setIsPresenterWindow] = useState<boolean>(
    () => typeof window !== 'undefined' && window.location.hash === '#presenter'
  );
  const [mathOpen, setMathOpen] = useState(false);
  const [gradeCalcOpen, setGradeCalcOpen] = useState(false);
  const [liveToolsOpen, setLiveToolsOpen] = useState(false);
  const [paperGenOpen, setPaperGenOpen] = useState(false);
  const [rubricOpen, setRubricOpen] = useState(false);
  const [aiOpen, setAiOpen] = useState(false);
  const [lastSavedAt, setLastSavedAt] = useState<string>('');
  const [savingNow, setSavingNow] = useState(false);
  const [inkSaver, setInkSaver] = useState<boolean>(() => {
    try {
      return window.localStorage.getItem('ts-ink-saver') === 'true';
    } catch {
      return false;
    }
  });

  const [pendingInsert, setPendingInsert] = useState<{
    target: ModuleId;
    kind: string;
    content: string;
    latex?: string;
    nonce: number;
  } | null>(null);

  const saveTimerRef = useRef<number | null>(null);

  // Load workspace from IndexedDB on startup
  useEffect(() => {
    loadWorkspace().then((ws) => {
      setWorkspace(ws);
      setLastSavedAt(new Date().toLocaleTimeString('de-DE', { hour: '2-digit', minute: '2-digit' }));
    });
    const onHash = () => setIsPresenterWindow(window.location.hash === '#presenter');
    window.addEventListener('hashchange', onHash);
    return () => window.removeEventListener('hashchange', onHash);
  }, []);

  // Sync theme & accent color CSS variables
  useEffect(() => {
    if (!workspace) return;
    const root = document.documentElement;
    if (workspace.settings.theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    const accent = workspace.settings.accentColor || '#0071e3';
    root.style.setProperty('--accent', accent);
    root.style.setProperty('--accent-hover', accent);
    root.style.setProperty('--accent-soft', hexToRgba(accent, 0.12));
  }, [workspace?.settings.theme, workspace?.settings.accentColor]);

  // Sync global ink-saver print preference
  useEffect(() => {
    document.documentElement.classList.toggle('ink-saver-global', inkSaver);
    try {
      window.localStorage.setItem('ts-ink-saver', String(inkSaver));
    } catch {
      // ignore storage errors
    }
  }, [inkSaver]);

  // Automatic debounced save to IndexedDB
  useEffect(() => {
    if (!workspace) return;
    if (saveTimerRef.current) window.clearTimeout(saveTimerRef.current);
    saveTimerRef.current = window.setTimeout(async () => {
      await saveWorkspace(workspace);
      setLastSavedAt(new Date().toLocaleTimeString('de-DE', { hour: '2-digit', minute: '2-digit' }));
    }, 500);
    return () => {
      if (saveTimerRef.current) window.clearTimeout(saveTimerRef.current);
    };
  }, [workspace]);

  const manualSave = async () => {
    if (!workspace) return;
    setSavingNow(true);
    await saveWorkspace(workspace);
    setLastSavedAt(new Date().toLocaleTimeString('de-DE', { hour: '2-digit', minute: '2-digit' }));
    setTimeout(() => setSavingNow(false), 300);
  };

  const activeNavMeta = useMemo(
    () => NAV_ITEMS.find((n) => n.id === activeModule) || NAV_ITEMS[0],
    [activeModule]
  );

  const aiContextPreview = useMemo(() => {
    if (!workspace) return '';
    if (activeModule === 'documents') {
      const d = selectedIds.documents ? workspace.documents.find((x) => x.id === selectedIds.documents) : undefined;
      return d ? `${d.title}\n${d.pages.map((p) => p.html.replace(/<[^>]+>/g, ' ')).join('\n')}` : '';
    }
    if (activeModule === 'worksheets') {
      const w = selectedIds.worksheets ? workspace.worksheets.find((x) => x.id === selectedIds.worksheets) : undefined;
      return w ? `${w.title} (${w.subject}, ${w.gradeLevel})\n${w.elements.map((e) => e.content).join('\n')}` : '';
    }
    if (activeModule === 'exams') {
      const ex = selectedIds.exams ? workspace.exams.find((x) => x.id === selectedIds.exams) : undefined;
      return ex ? `${ex.title} (${ex.subject})\n${ex.tasks.map((t) => `${t.title}: ${t.prompt}`).join('\n')}` : '';
    }
    if (activeModule === 'lessons') {
      const lp = selectedIds.lessons ? workspace.lessons.find((x) => x.id === selectedIds.lessons) : undefined;
      return lp ? `${lp.title} (${lp.subject}, ${lp.topic})` : '';
    }
    return '';
  }, [workspace, activeModule, selectedIds]);

  const handleMathInsert = (payload: MathInsertPayload) => {
    if (!workspace) return;
    // Save SVG graphics automatically to Media Library as well
    if (payload.kind === 'svgImage' && payload.dataUrl) {
      setWorkspace((prev) =>
        prev
          ? {
              ...prev,
              media: [
                {
                  id: uid('med'),
                  name: payload.label,
                  category: 'Grafik',
                  dataUrl: payload.dataUrl!,
                  width: 400,
                  height: 300,
                  createdAt: new Date().toISOString().slice(0, 10),
                },
                ...prev.media,
              ],
            }
          : prev
      );
    }

    const insertTarget: ModuleId = ['documents', 'worksheets', 'exams', 'presentations'].includes(activeModule)
      ? activeModule
      : 'worksheets';

    if (!selectedIds[insertTarget]) {
      const firstId =
        insertTarget === 'documents'
          ? workspace.documents[0]?.id
          : insertTarget === 'worksheets'
          ? workspace.worksheets[0]?.id
          : insertTarget === 'exams'
          ? workspace.exams[0]?.id
          : insertTarget === 'presentations'
          ? workspace.presentations[0]?.id
          : undefined;
      if (firstId) setSelectedIds((p) => ({ ...p, [insertTarget]: firstId }));
    }

    if (insertTarget !== activeModule) {
      setActiveModule(insertTarget);
    }

    setPendingInsert({
      target: insertTarget,
      kind: payload.kind,
      content: payload.dataUrl || payload.text || payload.latex || '',
      latex: payload.latex,
      nonce: Date.now(),
    });
  };

  if (!workspace) {
    return (
      <div className="flex h-screen items-center justify-center bg-[var(--surface-canvas)] text-sm text-slate-500">
        Teacher Studio wird geladen…
      </div>
    );
  }

  if (isPresenterWindow) {
    return (
      <ClassroomPresenterView
        worksheets={workspace.worksheets}
        documents={workspace.documents}
        exams={workspace.exams}
        schoolName={workspace.settings.schoolName}
      />
    );
  }

  return (
    <div className="print-shell flex h-screen w-screen overflow-hidden bg-[var(--surface-canvas)] text-slate-900 dark:text-slate-100">
      {/* Mobile Sidebar Backdrop */}
      {mobileNavOpen && !boardPresenterActive && (
        <div
          onClick={() => setMobileNavOpen(false)}
          className="fixed inset-0 z-30 bg-black/40 lg:hidden"
        />
      )}

      {/* Left Sidebar Navigation */}
      <aside
        className={`no-print fixed inset-y-0 left-0 z-40 flex w-64 shrink-0 flex-col border-r border-slate-200 bg-white/95 backdrop-blur-md transition-transform duration-200 lg:static lg:translate-x-0 dark:border-slate-800 dark:bg-[#141720]/95 ${
          boardPresenterActive ? 'hidden' : mobileNavOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="flex h-14 items-center justify-between border-b border-slate-200 px-5 dark:border-slate-800">
          <span className="font-display text-base font-bold tracking-tight text-slate-900 whitespace-nowrap dark:text-white">
            Teacher Studio
          </span>
          <button
            onClick={() => setMobileNavOpen(false)}
            className="rounded-lg p-1 text-slate-500 lg:hidden"
            aria-label="Menü schließen"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <nav className="flex-1 space-y-0.5 overflow-y-auto px-3 py-3">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = activeModule === item.id;
            return (
              <button
                key={item.id}
                onClick={() => {
                  setSelectedIds((p) => ({ ...p, [item.id]: undefined }));
                  setActiveModule(item.id);
                  setMobileNavOpen(false);
                }}
                className={`flex w-full items-center gap-3 rounded-xl px-3 py-2 text-left text-[13px] font-medium transition-colors ${
                  active
                    ? 'bg-[var(--accent-soft)] text-[var(--accent)]'
                    : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800/70 dark:hover:text-slate-100'
                }`}
                title={item.label}
              >
                <Icon className="h-4 w-4 shrink-0" />
                <span className="truncate">{item.label}</span>
              </button>
            );
          })}
        </nav>

        <div className="border-t border-slate-200 px-4 py-3 text-xs text-slate-500 dark:border-slate-800">
          <div className="truncate font-medium text-slate-800 dark:text-slate-200">
            {workspace.settings.teacherName}
          </div>
          <div className="truncate text-[11px]">{workspace.settings.schoolName}</div>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="print-shell flex min-w-0 flex-1 flex-col overflow-hidden">
        {/* Top Studio Bar */}
        <header className={`no-print flex h-14 shrink-0 items-center justify-between gap-4 border-b border-slate-200 bg-white/85 px-4 backdrop-blur-md sm:px-6 dark:border-slate-800 dark:bg-[#141720]/85 ${boardPresenterActive ? 'hidden' : ''}`}>
          <div className="flex items-center gap-3 min-w-0">
            <button
              onClick={() => setMobileNavOpen(true)}
              className="rounded-lg p-1.5 text-slate-600 hover:bg-slate-100 lg:hidden dark:text-slate-300 dark:hover:bg-slate-800"
              aria-label="Menü öffnen"
            >
              <Menu className="h-5 w-5" />
            </button>
            <div className="flex items-center gap-2 text-sm font-semibold text-slate-900 truncate dark:text-white">
              <span>{activeNavMeta.label}</span>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              onClick={manualSave}
              className="hidden sm:flex items-center gap-1.5 rounded-xl border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 whitespace-nowrap dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
              title="Jetzt speichern"
            >
              <Save className="h-3.5 w-3.5" />
              {savingNow ? 'Gespeichert' : `Gespeichert ${lastSavedAt}`}
            </button>

            <button
              onClick={() => setLiveToolsOpen(true)}
              className="flex items-center gap-1.5 rounded-xl border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-700 hover:border-[var(--accent)] hover:text-[var(--accent)] whitespace-nowrap dark:border-slate-700 dark:text-slate-200"
              title="Unterrichts-Live-Tools für Beamer & Tafel öffnen"
            >
              <Timer className="h-3.5 w-3.5" />
              <span className="hidden md:inline">Live-Tools</span>
            </button>

            <button
              onClick={() => setPaperGenOpen(true)}
              className="flex items-center gap-1.5 rounded-xl border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-700 hover:border-[var(--accent)] hover:text-[var(--accent)] whitespace-nowrap dark:border-slate-700 dark:text-slate-200"
              title="Druckpapier- & Fachvorlagen-Generator öffnen"
            >
              <Grid className="h-3.5 w-3.5" />
              <span className="hidden xl:inline">Druckpapier</span>
            </button>

            <button
              onClick={() => setRubricOpen(true)}
              className="flex items-center gap-1.5 rounded-xl border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-700 hover:border-[var(--accent)] hover:text-[var(--accent)] whitespace-nowrap dark:border-slate-700 dark:text-slate-200"
              title="Bewertungsbögen & Checklisten öffnen"
            >
              <ClipboardList className="h-3.5 w-3.5" />
              <span className="hidden xl:inline">Bewertung</span>
            </button>

            <button
              onClick={() => setGradeCalcOpen(true)}
              className="flex items-center gap-1.5 rounded-xl border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-700 hover:border-[var(--accent)] hover:text-[var(--accent)] whitespace-nowrap dark:border-slate-700 dark:text-slate-200"
              title="Notenrechner öffnen"
            >
              <Calculator className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Notenrechner</span>
            </button>

            <button
              onClick={() => setMathOpen(true)}
              className="flex items-center gap-1.5 rounded-xl border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-700 hover:border-[var(--accent)] hover:text-[var(--accent)] whitespace-nowrap dark:border-slate-700 dark:text-slate-200"
            >
              <Sigma className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Mathe-Werkzeuge</span>
            </button>

            <button
              onClick={() => setAiOpen((v) => !v)}
              className={`flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-medium whitespace-nowrap transition-colors ${
                aiOpen
                  ? 'bg-[var(--accent)] text-white'
                  : 'border border-slate-200 text-slate-700 hover:border-[var(--accent)] hover:text-[var(--accent)] dark:border-slate-700 dark:text-slate-200'
              }`}
            >
              <Wand2 className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">KI-Assistent</span>
            </button>

            <button
              onClick={() => setInkSaver((v) => !v)}
              className={`flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-medium whitespace-nowrap transition-colors ${
                inkSaver
                  ? 'border-slate-900 bg-slate-900 text-white dark:border-white dark:bg-white dark:text-slate-900'
                  : 'border-slate-200 text-slate-700 hover:border-[var(--accent)] hover:text-[var(--accent)] dark:border-slate-700 dark:text-slate-200'
              }`}
              title="Globaler Tinten-Spar-Modus für den Ausdruck"
            >
              <Droplets className="h-3.5 w-3.5" />
              <span className="hidden 2xl:inline">Tinte sparen</span>
            </button>

            <button
              onClick={() =>
                setWorkspace((prev) =>
                  prev
                    ? {
                        ...prev,
                        settings: {
                          ...prev.settings,
                          theme: prev.settings.theme === 'light' ? 'dark' : 'light',
                        },
                      }
                    : prev
                )
              }
              className="rounded-xl border border-slate-200 p-2 text-slate-600 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
              title="Hell / Dunkel umschalten"
            >
              {workspace.settings.theme === 'light' ? <Moon className="h-4 w-4" /> : <Sun className="h-4 w-4" />}
            </button>
          </div>
        </header>

        {/* Active Studio Viewport */}
        <main className="print-shell flex-1 overflow-auto">
          {activeModule === 'dashboard' && (
            <DashboardModule
              workspace={workspace}
              onNavigate={setActiveModule}
              onUpdateWorkspace={(updater) => setWorkspace((prev) => (prev ? updater(prev) : prev))}
              onOpenProject={(mod, id) => {
                setSelectedIds((prev) => ({ ...prev, [mod]: id }));
                setActiveModule(mod);
              }}
            />
          )}

          {activeModule === 'documents' && (
            <DocumentEditorModule
              documents={workspace.documents}
              folders={workspace.folders}
              media={workspace.media}
              selectedId={selectedIds.documents}
              onSelectId={(id) => setSelectedIds((p) => ({ ...p, documents: id }))}
              onChangeDocuments={(documents) => setWorkspace((prev) => (prev ? { ...prev, documents } : prev))}
              pendingInsert={pendingInsert?.target === 'documents' ? pendingInsert : null}
            />
          )}

          {activeModule === 'worksheets' && (
            <WorksheetDesignerModule
              worksheets={workspace.worksheets}
              customTemplates={workspace.customWorksheetTemplates || []}
              settings={workspace.settings}
              media={workspace.media}
              selectedId={selectedIds.worksheets}
              onSelectId={(id) => setSelectedIds((p) => ({ ...p, worksheets: id }))}
              onChangeWorksheets={(worksheets) => setWorkspace((prev) => (prev ? { ...prev, worksheets } : prev))}
              onSaveCustomTemplate={(tpl) =>
                setWorkspace((prev) =>
                  prev
                    ? {
                        ...prev,
                        customWorksheetTemplates: [tpl, ...(prev.customWorksheetTemplates || [])],
                      }
                    : prev
                )
              }
              onDeleteCustomTemplate={(tplId) =>
                setWorkspace((prev) =>
                  prev
                    ? {
                        ...prev,
                        customWorksheetTemplates: (prev.customWorksheetTemplates || []).filter(
                          (t) => t.id !== tplId
                        ),
                      }
                    : prev
                )
              }
              pendingInsert={pendingInsert?.target === 'worksheets' ? pendingInsert : null}
            />
          )}

          {activeModule === 'exams' && (
            <ExamStudioModule
              exams={workspace.exams}
              settings={workspace.settings}
              selectedId={selectedIds.exams}
              onSelectId={(id) => setSelectedIds((p) => ({ ...p, exams: id }))}
              onChangeExams={(exams) => setWorkspace((prev) => (prev ? { ...prev, exams } : prev))}
              pendingInsert={pendingInsert?.target === 'exams' ? pendingInsert : null}
            />
          )}

          {activeModule === 'spreadsheets' && (
            <SpreadsheetStudioModule
              spreadsheets={workspace.spreadsheets}
              selectedId={selectedIds.spreadsheets}
              onSelectId={(id) => setSelectedIds((p) => ({ ...p, spreadsheets: id }))}
              onChangeSpreadsheets={(spreadsheets) =>
                setWorkspace((prev) => (prev ? { ...prev, spreadsheets } : prev))
              }
            />
          )}

          {activeModule === 'presentations' && (
            <PresentationStudioModule
              presentations={workspace.presentations}
              media={workspace.media}
              selectedId={selectedIds.presentations}
              onSelectId={(id) => setSelectedIds((p) => ({ ...p, presentations: id }))}
              onChangePresentations={(presentations) =>
                setWorkspace((prev) => (prev ? { ...prev, presentations } : prev))
              }
              pendingInsert={pendingInsert?.target === 'presentations' ? pendingInsert : null}
            />
          )}

          {activeModule === 'lessons' && (
            <LessonPlannerModule
              lessons={workspace.lessons}
              settings={workspace.settings}
              selectedId={selectedIds.lessons}
              onSelectId={(id) => setSelectedIds((p) => ({ ...p, lessons: id }))}
              onChangeLessons={(lessons) => setWorkspace((prev) => (prev ? { ...prev, lessons } : prev))}
              onExportAsDocument={(doc: DocumentProject) => {
                setWorkspace((prev) => (prev ? { ...prev, documents: [doc, ...prev.documents] } : prev));
                setSelectedIds((p) => ({ ...p, documents: doc.id }));
                setActiveModule('documents');
              }}
              pendingInsert={pendingInsert?.target === 'lessons' ? pendingInsert : null}
            />
          )}

          {(activeModule === 'classes' || activeModule === 'students') && (
            <ClassesAndStudentsModule
              mode={activeModule}
              classes={workspace.classes}
              students={workspace.students}
              grades={workspace.grades}
              teacherName={workspace.settings.teacherName}
              onChangeClasses={(classes) => setWorkspace((prev) => (prev ? { ...prev, classes } : prev))}
              onChangeStudents={(students) => setWorkspace((prev) => (prev ? { ...prev, students } : prev))}
            />
          )}

          {activeModule === 'grades' && (
            <GradebookModule
              classes={workspace.classes}
              students={workspace.students}
              grades={workspace.grades}
              settings={workspace.settings}
              onChangeGrades={(grades) => setWorkspace((prev) => (prev ? { ...prev, grades } : prev))}
              onChangeSettings={(settings) => setWorkspace((prev) => (prev ? { ...prev, settings } : prev))}
              onOpenGradeCalculator={() => setGradeCalcOpen(true)}
            />
          )}

          {activeModule === 'reportAverage' && (
            <ReportAverageModule
              schoolName={workspace.settings.schoolName}
              teacherName={workspace.settings.teacherName}
              inkSaver={inkSaver}
              onToggleInkSaver={() => setInkSaver((v) => !v)}
            />
          )}

          {activeModule === 'certificates' && (
            <CertificatesModule
              certificates={workspace.certificates || []}
              classes={workspace.classes}
              students={workspace.students}
              grades={workspace.grades}
              media={workspace.media}
              settings={workspace.settings}
              selectedId={selectedIds.certificates}
              onSelectId={(id) => setSelectedIds((p) => ({ ...p, certificates: id }))}
              onChangeCertificates={(certificates) =>
                setWorkspace((prev) => (prev ? { ...prev, certificates } : prev))
              }
            />
          )}

          {(activeModule === 'calendar' || activeModule === 'tasks') && (
            <CalendarAndTasksModule
              mode={activeModule}
              events={workspace.events}
              tasks={workspace.tasks}
              classes={workspace.classes}
              onChangeEvents={(events) => setWorkspace((prev) => (prev ? { ...prev, events } : prev))}
              onChangeTasks={(tasks) => setWorkspace((prev) => (prev ? { ...prev, tasks } : prev))}
            />
          )}

          {activeModule === 'media' && (
            <MediaLibraryModule
              media={workspace.media}
              onChangeMedia={(media) => setWorkspace((prev) => (prev ? { ...prev, media } : prev))}
              onInsertIntoModule={(target, dataUrl) => {
                if (!selectedIds[target]) {
                  const firstId =
                    target === 'documents'
                      ? workspace.documents[0]?.id
                      : target === 'worksheets'
                      ? workspace.worksheets[0]?.id
                      : target === 'presentations'
                      ? workspace.presentations[0]?.id
                      : undefined;
                  if (firstId) setSelectedIds((p) => ({ ...p, [target]: firstId }));
                }
                setActiveModule(target);
                setPendingInsert({
                  target,
                  kind: 'svgImage',
                  content: dataUrl,
                  nonce: Date.now(),
                });
              }}
            />
          )}

          {activeModule === 'pdf' && (
            <PdfStudioModule
              pdfs={workspace.pdfs}
              selectedId={selectedIds.pdf}
              onSelectId={(id) => setSelectedIds((p) => ({ ...p, pdf: id }))}
              onChangePdfs={(pdfs) => setWorkspace((prev) => (prev ? { ...prev, pdfs } : prev))}
              onCreateDocumentFromOcr={(doc) => {
                setWorkspace((prev) => (prev ? { ...prev, documents: [doc, ...prev.documents] } : prev));
                setSelectedIds((p) => ({ ...p, documents: doc.id }));
                setActiveModule('documents');
              }}
            />
          )}

          {activeModule === 'templates' && (
            <TemplatesModule
              settings={workspace.settings}
              onNavigate={setActiveModule}
              onInstantiateDocument={(doc) => {
                setWorkspace((prev) => (prev ? { ...prev, documents: [doc, ...prev.documents] } : prev));
                setSelectedIds((p) => ({ ...p, documents: doc.id }));
                setActiveModule('documents');
              }}
              onInstantiateWorksheet={(ws) => {
                setWorkspace((prev) => (prev ? { ...prev, worksheets: [ws, ...prev.worksheets] } : prev));
                setSelectedIds((p) => ({ ...p, worksheets: ws.id }));
                setActiveModule('worksheets');
              }}
              onInstantiateExam={(ex) => {
                setWorkspace((prev) => (prev ? { ...prev, exams: [ex, ...prev.exams] } : prev));
                setSelectedIds((p) => ({ ...p, exams: ex.id }));
                setActiveModule('exams');
              }}
              onImportTopicBundle={(worksheets, exams) => {
                setWorkspace((prev) =>
                  prev
                    ? {
                        ...prev,
                        worksheets: [...worksheets, ...prev.worksheets],
                        exams: [...exams, ...prev.exams],
                      }
                    : prev
                );
              }}
              onInstantiateSpreadsheet={(ss) => {
                setWorkspace((prev) => (prev ? { ...prev, spreadsheets: [ss, ...prev.spreadsheets] } : prev));
                setSelectedIds((p) => ({ ...p, spreadsheets: ss.id }));
                setActiveModule('spreadsheets');
              }}
              onInstantiatePresentation={(pres) => {
                setWorkspace((prev) => (prev ? { ...prev, presentations: [pres, ...prev.presentations] } : prev));
                setSelectedIds((p) => ({ ...p, presentations: pres.id }));
                setActiveModule('presentations');
              }}
              onInstantiateLesson={(lp) => {
                setWorkspace((prev) => (prev ? { ...prev, lessons: [lp, ...prev.lessons] } : prev));
                setSelectedIds((p) => ({ ...p, lessons: lp.id }));
                setActiveModule('lessons');
              }}
            />
          )}

          {(activeModule === 'kurztests' || activeModule === 'klassenarbeiten') && (
            <AssessmentPacksModule
              key={activeModule}
              mode={activeModule}
              settings={workspace.settings}
              inkSaver={inkSaver}
              onInstantiateExam={(ex) => {
                setWorkspace((prev) => (prev ? { ...prev, exams: [ex, ...prev.exams] } : prev));
                setSelectedIds((p) => ({ ...p, exams: ex.id }));
                setActiveModule('exams');
              }}
            />
          )}

          {activeModule === 'books' && (
            <BooksModule
              schoolName={workspace.settings.schoolName}
              inkSaver={inkSaver}
              onToggleInkSaver={() => setInkSaver((v) => !v)}
            />
          )}

          {activeModule === 'workbooks' && (
            <WorkbooksModule
              schoolName={workspace.settings.schoolName}
              inkSaver={inkSaver}
              onToggleInkSaver={() => setInkSaver((v) => !v)}
            />
          )}

          {activeModule === 'liveBoard' && (
            <ClassroomBoardModule
              worksheets={workspace.worksheets}
              documents={workspace.documents}
              exams={workspace.exams}
              schoolName={workspace.settings.schoolName}
              onPresenterModeChange={setBoardPresenterActive}
            />
          )}

          {activeModule === 'classbook' && (
            <ClassbookModule
              schoolName={workspace.settings.schoolName}
              teacherName={workspace.settings.teacherName}
              classes={workspace.classes}
              students={workspace.students}
              inkSaver={inkSaver}
              onToggleInkSaver={() => setInkSaver((v) => !v)}
            />
          )}

          {activeModule === 'printshop' && (
            <PrintShopModule
              schoolName={workspace.settings.schoolName}
              teacherName={workspace.settings.teacherName}
              classes={workspace.classes}
              students={workspace.students}
              inkSaver={inkSaver}
              onToggleInkSaver={() => setInkSaver((v) => !v)}
            />
          )}

          {activeModule === 'printerTester' && (
            <PrinterTesterModule
              inkSaver={inkSaver}
              onToggleInkSaver={() => setInkSaver((v) => !v)}
            />
          )}

          {activeModule === 'extras' && (
            <ExtrasModule inkSaver={inkSaver} />
          )}

          {activeModule === 'settings' && (
            <SettingsModule
              workspace={workspace}
              onChangeSettings={(settings) => setWorkspace((prev) => (prev ? { ...prev, settings } : prev))}
              onReplaceWorkspace={(ws) => {
                setWorkspace(ws);
                setSelectedIds({});
                saveWorkspace(ws);
              }}
            />
          )}
        </main>
      </div>

      {/* Mathematical Tools Modal */}
      <MathToolsModal
        open={mathOpen}
        onClose={() => setMathOpen(false)}
        onInsert={handleMathInsert}
      />

      {/* Quick Grade Calculator Modal */}
      <GradeCalculatorModal
        open={gradeCalcOpen}
        onClose={() => setGradeCalcOpen(false)}
      />

      {/* Live Classroom Tools Modal (Beamer & Tafel) */}
      <LiveClassroomToolsModal
        open={liveToolsOpen}
        onClose={() => setLiveToolsOpen(false)}
        classes={workspace.classes}
        students={workspace.students}
        onSaveGroupsToClass={(classId, groups) =>
          setWorkspace((prev) =>
            prev
              ? {
                  ...prev,
                  classes: prev.classes.map((c) =>
                    c.id === classId ? { ...c, groups } : c
                  ),
                }
              : prev
          )
        }
      />

      {/* Printable School Paper Templates Generator */}
      <PaperTemplateGeneratorModal
        open={paperGenOpen}
        onClose={() => setPaperGenOpen(false)}
        onInsertSvg={(payload) =>
          handleMathInsert({
            kind: 'svgImage',
            dataUrl: payload.dataUrl,
            label: payload.title,
          })
        }
      />

      {/* Rubric & Checklist Generator */}
      <RubricChecklistModal
        open={rubricOpen}
        onClose={() => setRubricOpen(false)}
        defaultTeacher={workspace.settings.teacherName}
      />

      {/* Optional AI Assistant Panel */}
      <AiAssistantPanel
        open={aiOpen}
        onClose={() => setAiOpen(false)}
        activeModule={activeModule}
        defaultSubject={workspace.settings.defaultSubject}
        contextPreview={aiContextPreview}
        settings={workspace.settings}
        onChangeSettings={(settings) => setWorkspace((prev) => (prev ? { ...prev, settings } : prev))}
        onApplySuggestion={(text) => {
          setPendingInsert({
            target: activeModule,
            kind: 'exerciseText',
            content: text,
            nonce: Date.now(),
          });
        }}
      />
    </div>
  );
}
