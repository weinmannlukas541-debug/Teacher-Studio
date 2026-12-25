import React, { useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  ChevronLeft,
  ChevronRight,
  Columns2,
  Download,
  Droplets,
  Eye,
  EyeOff,
  FileDown,
  ImagePlus,
  Loader2,
  Printer,
  RotateCcw,
  Search,
  SlidersHorizontal,
  Trash2,
} from 'lucide-react';
import { ALL_WORKBOOKS, getWorkbookCoverSvg } from '../data/workbooks';
import {
  Workbook,
  WorkbookCustomMeta,
  WorkbookPage,
  WorkbookSubject,
  WorkbookTask,
} from '../data/workbookTypes';
import { SEXED_DIAGRAMS_HEALTH, SEXED_DIAGRAMS_PUBERTY } from '../data/sexEdDiagrams';
import {
  downloadWorkbookPdf,
  printWorkbook,
  WorkbookPrintFormat,
} from '../services/workbookPrint';

interface WorkbooksModuleProps {
  schoolName?: string;
  inkSaver?: boolean;
  onToggleInkSaver?: () => void;
}

type SubjectFilter = 'Alle' | WorkbookSubject;

const META_STORAGE_KEY = 'eduprint_workbook_meta_v1';
const ANSWERS_STORAGE_KEY = 'eduprint_workbook_answers_v1';

function loadJson<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

function saveJson(key: string, val: unknown) {
  try {
    localStorage.setItem(key, JSON.stringify(val));
  } catch {
    // Ignore quota errors
  }
}

function compressCoverFile(file: File, maxWidth = 1000): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Bild konnte nicht gelesen werden.'));
    reader.onload = () => {
      const src = String(reader.result || '');
      const img = new Image();
      img.onerror = () => resolve(src);
      img.onload = () => {
        const scale = img.width > maxWidth ? maxWidth / img.width : 1;
        const canvas = document.createElement('canvas');
        canvas.width = Math.max(1, Math.round(img.width * scale));
        canvas.height = Math.max(1, Math.round(img.height * scale));
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(src);
          return;
        }
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        resolve(canvas.toDataURL('image/jpeg', 0.85));
      };
      img.src = src;
    };
    reader.readAsDataURL(file);
  });
}

function getSexEdSvg(id: string, showLabels: boolean, grayscale: boolean): string {
  const found = [...SEXED_DIAGRAMS_PUBERTY, ...SEXED_DIAGRAMS_HEALTH].find((d) => d.id === id);
  return found ? found.renderSvg(showLabels, grayscale) : '';
}

function getPageTotalPoints(page: WorkbookPage): number {
  return page.tasks.reduce((sum, t) => sum + t.points, 0);
}

/* ---------- Authentic German Publisher-Style Front Cover Card ---------- */
const WorkbookCoverView: React.FC<{
  wb: Workbook;
  meta: WorkbookCustomMeta;
  inkSaver: boolean;
  compact?: boolean;
}> = ({ wb, meta, inkSaver, compact = false }) => {
  const accent = inkSaver ? '#0f172a' : wb.accentHex;
  const dark = inkSaver ? '#0f172a' : wb.accentDarkHex;
  const subtitle = meta.customSubtitle || wb.subtitle;
  const schoolName = meta.schoolName || 'Meine Schule';
  const schoolYear = meta.schoolYear || '2025/2026';
  const className = meta.className || '';
  const coverSrc = meta.customCoverDataUrl || wb.coverImage;
  const [imgFailed, setImgFailed] = useState(false);

  return (
    <div
      className={`flex h-full w-full flex-col overflow-hidden bg-white ${
        inkSaver ? 'border-2 border-slate-900' : 'border border-slate-200 dark:border-slate-700'
      } ${compact ? 'rounded-xl' : 'rounded-xl shadow-xl'}`}
    >
      {/* Top Publisher Stripe */}
      <div
        className={`flex items-center justify-between gap-2 ${
          compact ? 'px-3 py-1.5 text-[9px]' : 'px-6 py-2.5 text-[11px]'
        } font-semibold`}
        style={{
          backgroundColor: inkSaver ? '#ffffff' : dark,
          color: inkSaver ? '#0f172a' : '#ffffff',
          borderBottom: inkSaver ? '2px solid #0f172a' : undefined,
        }}
      >
        <span className="truncate tracking-wide">{wb.seriesLabel}</span>
        {!compact && <span className="truncate font-normal opacity-85">{wb.editionLabel}</span>}
      </div>

      {/* Main Title Field */}
      <div
        className={`${compact ? 'px-3.5 py-3' : 'px-7 py-6'}`}
        style={{
          backgroundColor: inkSaver ? '#ffffff' : accent,
          color: inkSaver ? '#0f172a' : '#ffffff',
        }}
      >
        <div className="flex items-center justify-between gap-2">
          <span
            className={`${
              compact ? 'text-[9px]' : 'text-xs'
            } font-bold uppercase tracking-[0.1em] opacity-90`}
          >
            Arbeitsheft
          </span>
          <span
            className={`font-mono-tabular rounded font-extrabold ${
              compact ? 'px-1.5 py-0.5 text-[11px]' : 'px-2.5 py-1 text-base'
            }`}
            style={{
              backgroundColor: inkSaver ? '#0f172a' : '#ffffff',
              color: inkSaver ? '#ffffff' : accent,
            }}
          >
            {wb.bandNumber}
          </span>
        </div>
        <h3
          className={`font-display font-extrabold leading-[1.06] tracking-tight ${
            compact ? 'mt-1.5 text-[19px]' : 'mt-2.5 text-4xl'
          }`}
        >
          {wb.title}
        </h3>
        <p
          className={`leading-snug opacity-95 ${
            compact ? 'mt-1 line-clamp-2 text-[10px]' : 'mt-2 text-sm'
          }`}
        >
          {subtitle}
        </p>
        {!compact && (
          <div
            className="mt-4 inline-block rounded border px-2.5 py-1 text-[11px] font-semibold"
            style={{ borderColor: inkSaver ? '#0f172a' : 'rgba(255,255,255,0.5)' }}
          >
            {wb.badgeText}
          </div>
        )}
      </div>

      {/* Full-Bleed Artwork Window with Diagonal Cut */}
      <div
        className={`relative w-full overflow-hidden bg-slate-100 ${
          compact ? 'aspect-[4/3]' : 'min-h-[270px] flex-1'
        }`}
      >
        {coverSrc && !imgFailed ? (
          <img
            src={coverSrc}
            alt={`Titelbild ${wb.title}`}
            referrerPolicy="no-referrer"
            onError={() => setImgFailed(true)}
            className={`h-full w-full object-cover ${inkSaver ? 'grayscale contrast-110' : ''}`}
            style={
              meta.customCoverDataUrl
                ? undefined
                : {
                    objectPosition: wb.coverImagePosition || 'center center',
                    transform: `scale(${wb.coverImageScale || 1})`,
                  }
            }
          />
        ) : wb.coverSvgKey ? (
          <div
            className="h-full w-full"
            dangerouslySetInnerHTML={{
              __html: getWorkbookCoverSvg(wb.coverSvgKey, inkSaver),
            }}
          />
        ) : (
          <div
            className="flex h-full w-full items-center justify-center p-6 text-center text-white/90"
            style={{ backgroundColor: accent }}
          >
            <span className="font-display text-lg font-bold">{wb.subject}</span>
          </div>
        )}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-5 -left-4 -right-4 h-10 bg-white"
          style={{ transform: 'rotate(-2.2deg)' }}
        />
      </div>

      {/* Bottom Features & Owner Field */}
      <div className={`bg-white text-slate-900 ${compact ? 'px-3.5 pb-3 pt-2' : 'px-7 pb-6 pt-3'}`}>
        {compact ? (
          <div className="flex items-center justify-between border-t border-slate-200 pt-2 text-[10px] text-slate-500">
            <span>{wb.subject} · {wb.pages.length} Arbeitsseiten</span>
            <span className="font-semibold text-slate-700">{wb.badgeText}</span>
          </div>
        ) : (
          <>
            <ul className="mb-4 space-y-1.5 text-xs font-medium text-slate-700">
              {wb.features.map((f, i) => (
                <li key={i} className="flex items-center gap-2">
                  <span
                    className="h-1.5 w-1.5 shrink-0 rounded-full"
                    style={{ backgroundColor: accent }}
                  />
                  <span>{f}</span>
                </li>
              ))}
            </ul>
            <div
              className="space-y-3 rounded-lg border-[1.5px] p-4"
              style={{ borderColor: accent }}
            >
              <div className="flex gap-4">
                <div className="flex-1">
                  <div className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
                    Name
                  </div>
                  <div className="mt-1 h-5 border-b border-slate-400" />
                </div>
                <div className="w-28">
                  <div className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
                    Klasse
                  </div>
                  <div className="mt-1 h-5 border-b border-slate-400 text-xs font-semibold text-slate-900">
                    {className}
                  </div>
                </div>
              </div>
              <div className="flex gap-4">
                <div className="flex-1">
                  <div className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
                    Schule
                  </div>
                  <div className="mt-1 h-5 border-b border-slate-400 text-xs font-semibold text-slate-900">
                    {schoolName}
                  </div>
                </div>
                <div className="w-28">
                  <div className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
                    Schuljahr
                  </div>
                  <div className="mt-1 h-5 border-b border-slate-400 text-xs font-semibold text-slate-900">
                    {schoolYear}
                  </div>
                </div>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
};

export const WorkbooksModule: React.FC<WorkbooksModuleProps> = ({
  schoolName = 'Meine Schule',
  inkSaver = false,
  onToggleInkSaver,
}) => {
  const [selectedWorkbookId, setSelectedWorkbookId] = useState<string | null>(null);
  const [viewIndex, setViewIndex] = useState(0); // 0=Cover, 1=Inhalt, 2..n+1=Seiten, n+2=Lösungen
  const [subjectFilter, setSubjectFilter] = useState<SubjectFilter>('Alle');
  const [searchQuery, setSearchQuery] = useState('');
  const [printFormat, setPrintFormat] = useState<WorkbookPrintFormat>('A4');
  const [showCutLine, setShowCutLine] = useState(true);
  const [showSolutions, setShowSolutions] = useState(false);
  const [includeSolutionsAppendix, setIncludeSolutionsAppendix] = useState(true);
  const [showCoverEditor, setShowCoverEditor] = useState(false);
  const [pdfBusy, setPdfBusy] = useState<'page' | 'book' | null>(null);

  const [metaById, setMetaById] = useState<Record<string, WorkbookCustomMeta>>(() =>
    loadJson<Record<string, WorkbookCustomMeta>>(META_STORAGE_KEY, {})
  );
  const [answers, setAnswers] = useState<Record<string, string>>(() =>
    loadJson<Record<string, string>>(ANSWERS_STORAGE_KEY, {})
  );

  const coverUploadRef = useRef<HTMLInputElement | null>(null);

  const activeWorkbook = useMemo(
    () => (selectedWorkbookId ? ALL_WORKBOOKS.find((w) => w.id === selectedWorkbookId) || null : null),
    [selectedWorkbookId]
  );

  const filteredWorkbooks = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return ALL_WORKBOOKS.filter((w) => {
      if (subjectFilter !== 'Alle' && w.subject !== subjectFilter) return false;
      if (!q) return true;
      return (
        w.title.toLowerCase().includes(q) ||
        w.subject.toLowerCase().includes(q) ||
        w.gradeRange.toLowerCase().includes(q) ||
        w.pages.some((p) => p.title.toLowerCase().includes(q) || p.unitTag.toLowerCase().includes(q))
      );
    });
  }, [subjectFilter, searchQuery]);

  const getMeta = (wbId: string): WorkbookCustomMeta => ({
    schoolName,
    schoolYear: '2025/2026',
    ...(metaById[wbId] || {}),
  });

  const updateMeta = (wbId: string, patch: Partial<WorkbookCustomMeta>) => {
    setMetaById((prev) => {
      const next = { ...prev, [wbId]: { ...(prev[wbId] || {}), ...patch } };
      saveJson(META_STORAGE_KEY, next);
      return next;
    });
  };

  const setAnswer = (key: string, value: string) => {
    setAnswers((prev) => {
      const next = { ...prev, [key]: value };
      saveJson(ANSWERS_STORAGE_KEY, next);
      return next;
    });
  };

  const clearWorkbookAnswers = (wb: Workbook) => {
    setAnswers((prev) => {
      const prefix = `${wb.id}:`;
      const next: Record<string, string> = {};
      Object.keys(prev).forEach((k) => {
        if (!k.startsWith(prefix)) next[k] = prev[k];
      });
      saveJson(ANSWERS_STORAGE_KEY, next);
      return next;
    });
  };

  const handleCoverUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file || !activeWorkbook) return;
    try {
      const dataUrl = await compressCoverFile(file);
      updateMeta(activeWorkbook.id, { customCoverDataUrl: dataUrl });
    } catch {
      // ignore invalid image
    }
  };

  /* -------------------- LIBRARY VIEW -------------------- */
  if (!activeWorkbook) {
    const subjects: SubjectFilter[] = [
      'Alle',
      'Mathematik',
      'Deutsch',
      'Englisch',
      'Biologie',
      'Physik',
      'Chemie',
      'Geschichte',
      'Geografie',
    ];

    return (
      <div className="mx-auto max-w-6xl px-6 py-8">
        <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
          <div>
            <h1 className="font-display text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
              Arbeitshefte ({ALL_WORKBOOKS.length})
            </h1>
            <p className="mt-1.5 text-sm text-slate-500 dark:text-slate-400">
              Echte Arbeitshefte zum Reinschreiben mit farbigem Vorderbild, Merke-Kästen, Aufgaben & Lösungsheft — für alle Fächer.
            </p>
          </div>
          <div className="flex w-full flex-wrap items-center gap-2 sm:w-auto">
            {onToggleInkSaver && (
              <button
                type="button"
                onClick={onToggleInkSaver}
                className={`inline-flex shrink-0 items-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-medium whitespace-nowrap transition-colors ${
                  inkSaver
                    ? 'border-slate-900 bg-slate-900 text-white dark:border-white dark:bg-white dark:text-slate-900'
                    : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50 dark:border-slate-800 dark:bg-[#141720] dark:text-slate-200'
                }`}
              >
                <Droplets className="h-3.5 w-3.5" />
                Tinte sparen
              </button>
            )}
            <div className="flex w-full items-center gap-2 rounded-xl border border-slate-200 bg-white px-3 py-2 sm:w-60 dark:border-slate-800 dark:bg-[#141720]">
              <Search className="h-4 w-4 text-slate-400" />
              <input
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Fach oder Thema suchen…"
                className="w-full bg-transparent text-xs outline-none dark:text-white"
              />
            </div>
          </div>
        </div>

        {/* Subject Filter Tabs */}
        <div className="mb-7 flex flex-wrap items-center gap-1.5">
          {subjects.map((sub) => {
            const active = subjectFilter === sub;
            const count =
              sub === 'Alle'
                ? ALL_WORKBOOKS.length
                : ALL_WORKBOOKS.filter((w) => w.subject === sub).length;
            return (
              <button
                key={sub}
                type="button"
                onClick={() => setSubjectFilter(sub)}
                className={`inline-flex items-center gap-1.5 rounded-xl border px-3.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
                  active
                    ? 'border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent)]'
                    : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50 dark:border-slate-800 dark:bg-[#141720] dark:text-slate-300 dark:hover:bg-slate-800/60'
                }`}
              >
                <span>{sub}</span>
                <span className="font-mono-tabular text-[11px] opacity-70">{count}</span>
              </button>
            );
          })}
        </div>

        {filteredWorkbooks.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center text-sm text-slate-500 dark:border-slate-700 dark:bg-[#141720]">
            Keine passenden Arbeitshefte gefunden.
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-7 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {filteredWorkbooks.map((wb) => (
              <button
                key={wb.id}
                type="button"
                onClick={() => {
                  setSelectedWorkbookId(wb.id);
                  setViewIndex(0);
                  setShowCoverEditor(false);
                }}
                className="group text-left transition-transform duration-200 hover:-translate-y-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)] rounded-xl"
              >
                <div className="shadow-md transition-shadow duration-200 group-hover:shadow-xl rounded-xl">
                  <WorkbookCoverView wb={wb} meta={getMeta(wb.id)} inkSaver={inkSaver} compact />
                </div>
                <div className="mt-2.5 flex items-center justify-between px-0.5 text-xs text-slate-500 dark:text-slate-400">
                  <span>{wb.gradeRange} · {wb.pages.length + 3} Seiten inkl. Deckblatt</span>
                  <span className="font-semibold text-[var(--accent)] group-hover:underline">
                    Öffnen
                  </span>
                </div>
              </button>
            ))}
          </div>
        )}
      </div>
    );
  }

  /* -------------------- WORKBOOK VIEWER & STUDIO -------------------- */
  const meta = getMeta(activeWorkbook.id);
  const accent = inkSaver ? '#0f172a' : activeWorkbook.accentHex;
  const totalViewSlides = activeWorkbook.pages.length + 3; // Cover(0) + TOC(1) + Pages + Solutions
  const isCover = viewIndex === 0;
  const isToc = viewIndex === 1;
  const isSolutionsPage = viewIndex === activeWorkbook.pages.length + 2;
  const currentPage =
    !isCover && !isToc && !isSolutionsPage ? activeWorkbook.pages[viewIndex - 2] : null;

  const handlePrintCurrent = () => {
    printWorkbook(activeWorkbook, meta, {
      format: printFormat,
      showCutLine,
      showSolutions,
      inkSaver,
      includeSolutionsAppendix: true,
      singleIndex: viewIndex,
    });
  };

  const handlePrintFull = () => {
    printWorkbook(activeWorkbook, meta, {
      format: printFormat,
      showCutLine,
      showSolutions,
      inkSaver,
      includeSolutionsAppendix,
    });
  };

  const handlePdfCurrent = async () => {
    setPdfBusy('page');
    try {
      await downloadWorkbookPdf(activeWorkbook, meta, {
        format: printFormat,
        showCutLine,
        showSolutions,
        inkSaver,
        includeSolutionsAppendix: true,
        singleIndex: viewIndex,
        label: `${activeWorkbook.title} Seite ${viewIndex + 1}`,
      });
    } finally {
      setPdfBusy(null);
    }
  };

  const handlePdfFull = async () => {
    setPdfBusy('book');
    try {
      await downloadWorkbookPdf(activeWorkbook, meta, {
        format: printFormat,
        showCutLine,
        showSolutions,
        inkSaver,
        includeSolutionsAppendix,
        label: `${activeWorkbook.title} ${activeWorkbook.gradeRange} Arbeitsheft`,
      });
    } finally {
      setPdfBusy(null);
    }
  };

  const renderInteractiveTask = (task: WorkbookTask, pageId: string) => {
    const keyBase = `${activeWorkbook.id}:${pageId}:${task.id}`;
    return (
      <div key={task.id} className="space-y-2">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <span
              className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-md text-xs font-extrabold"
              style={{
                backgroundColor: inkSaver ? '#ffffff' : accent,
                color: inkSaver ? '#0f172a' : '#ffffff',
                border: inkSaver ? '1.5px solid #0f172a' : undefined,
              }}
            >
              {task.number}
            </span>
            <h3 className="text-sm font-bold text-slate-900">{task.title}</h3>
          </div>
          <span className="font-mono-tabular text-[11px] text-slate-500 whitespace-nowrap">
            {task.level} · {task.points} P.
          </span>
        </div>
        <p className="text-xs leading-relaxed text-slate-600">{task.instruction}</p>

        {task.kind === 'fillBlank' && (
          <div className="space-y-2">
            {task.wordBank && task.wordBank.length > 0 && (
              <div className="flex flex-wrap items-center gap-2 rounded-lg border border-dashed border-slate-400 px-3 py-2 text-xs">
                <span className="font-bold text-slate-700">Wortkasten:</span>
                {task.wordBank.map((w, wi) => (
                  <span key={wi} className="rounded bg-slate-100 px-2 py-0.5 font-semibold text-slate-800">
                    {w}
                  </span>
                ))}
              </div>
            )}
            <div className="space-y-2.5 pt-0.5">
              {task.lines.map((ln, li) => {
                const k = `${keyBase}:b${li}`;
                return (
                  <div key={li} className="flex flex-wrap items-baseline gap-1.5 text-[13px] text-slate-900">
                    <span className="w-5 font-bold text-slate-500">{String.fromCharCode(97 + li)})</span>
                    <span>{ln.before}</span>
                    {showSolutions ? (
                      <span className="min-w-[110px] border-b border-dashed border-red-600 px-2 text-center font-bold text-red-700">
                        {ln.answer}
                      </span>
                    ) : (
                      <input
                        value={answers[k] || ''}
                        onChange={(e) => setAnswer(k, e.target.value)}
                        className="min-w-[120px] max-w-[200px] border-b border-slate-500 bg-transparent px-1.5 py-0.5 text-center text-[13px] font-medium text-slate-900 outline-none focus:border-[var(--accent)]"
                        aria-label={`Lücke ${li + 1}`}
                      />
                    )}
                    {ln.after && <span>{ln.after}</span>}
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {task.kind === 'calcGrid' && (
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            {task.problems.map((p, pi) => {
              const k = `${keyBase}:c${pi}`;
              return (
                <div key={pi} className="space-y-1.5">
                  <div className="flex items-baseline gap-2 font-mono text-[13px] font-semibold text-slate-900">
                    <span>{p.expr}</span>
                    {showSolutions ? (
                      <span className="min-w-[68px] border-b border-dashed border-red-600 px-1 text-center font-bold text-red-700">
                        {p.answer}
                      </span>
                    ) : (
                      <input
                        value={answers[k] || ''}
                        onChange={(e) => setAnswer(k, e.target.value)}
                        className="w-24 border-b border-slate-500 bg-transparent px-1 text-center font-mono text-[13px] outline-none focus:border-[var(--accent)]"
                        aria-label={p.expr}
                      />
                    )}
                  </div>
                  {(task.gridRows || 0) > 2 && (
                    <div
                      className="rounded border border-slate-300"
                      style={{
                        height: `${(task.gridRows || 3) * 16}px`,
                        backgroundImage:
                          'linear-gradient(to right, #cbd5e1 1px, transparent 1px), linear-gradient(to bottom, #cbd5e1 1px, transparent 1px)',
                        backgroundSize: '18px 18px',
                      }}
                    />
                  )}
                </div>
              );
            })}
          </div>
        )}

        {task.kind === 'table' && (
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-xs">
              <thead>
                <tr>
                  {task.headers.map((h, hi) => (
                    <th
                      key={hi}
                      className="border border-slate-300 bg-slate-100 px-3 py-2 text-left font-bold text-slate-800"
                    >
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {task.rows.map((row, ri) => (
                  <tr key={ri}>
                    {row.cells.map((cell, ci) => {
                      const isGiven = cell.trim().length > 0;
                      const k = `${keyBase}:t${ri}-${ci}`;
                      return (
                        <td key={ci} className="border border-slate-300 px-2.5 py-2 text-slate-900">
                          {isGiven ? (
                            <span className="font-medium">{cell}</span>
                          ) : showSolutions ? (
                            <span className="font-bold text-red-700">{row.solutions[ci]}</span>
                          ) : (
                            <input
                              value={answers[k] || ''}
                              onChange={(e) => setAnswer(k, e.target.value)}
                              className="w-full bg-transparent text-xs outline-none focus:bg-sky-50/70"
                              aria-label={`${task.headers[ci]} Zeile ${ri + 1}`}
                            />
                          )}
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {task.kind === 'multipleChoice' && (
          <div className="space-y-2.5">
            {task.items.map((it, ii) => {
              const k = `${keyBase}:mc${ii}`;
              const selected = answers[k];
              return (
                <div key={ii} className="space-y-1">
                  <div className="text-[13px] font-medium text-slate-900">
                    <span className="mr-1.5 font-bold text-slate-500">{String.fromCharCode(97 + ii)})</span>
                    {it.question}
                  </div>
                  <div className="flex flex-wrap gap-4 pl-5">
                    {it.options.map((opt, oi) => {
                      const isChecked = showSolutions ? oi === it.correctIndex : selected === String(oi);
                      return (
                        <button
                          key={oi}
                          type="button"
                          onClick={() => !showSolutions && setAnswer(k, String(oi))}
                          className={`inline-flex items-center gap-1.5 text-xs ${
                            showSolutions && oi === it.correctIndex
                              ? 'font-bold text-red-700'
                              : 'text-slate-800'
                          }`}
                        >
                          <span className="inline-flex h-4 w-4 items-center justify-center rounded-sm border border-slate-700 text-[10px] font-bold">
                            {isChecked ? '✕' : ''}
                          </span>
                          <span>{opt}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {task.kind === 'trueFalse' && (
          <table className="w-full border-collapse text-xs">
            <thead>
              <tr>
                <th className="border border-slate-300 bg-slate-100 px-3 py-1.5 text-left font-bold text-slate-800">
                  Aussage
                </th>
                <th className="w-12 border border-slate-300 bg-slate-100 px-2 py-1.5 text-center font-bold">R</th>
                <th className="w-12 border border-slate-300 bg-slate-100 px-2 py-1.5 text-center font-bold">F</th>
              </tr>
            </thead>
            <tbody>
              {task.items.map((it, ii) => {
                const k = `${keyBase}:tf${ii}`;
                const val = answers[k];
                const markR = showSolutions ? it.isTrue : val === 'R';
                const markF = showSolutions ? !it.isTrue : val === 'F';
                return (
                  <tr key={ii}>
                    <td className="border border-slate-300 px-3 py-2 text-slate-900">
                      <div>{it.statement}</div>
                      {showSolutions && !it.isTrue && it.correction && (
                        <div className="mt-0.5 text-[11px] italic text-red-700">
                          Richtig: {it.correction}
                        </div>
                      )}
                    </td>
                    <td className="border border-slate-300 text-center">
                      <button
                        type="button"
                        onClick={() => !showSolutions && setAnswer(k, 'R')}
                        className="inline-flex h-4 w-4 items-center justify-center rounded-sm border border-slate-700 text-[10px] font-bold"
                        aria-label="Richtig"
                      >
                        {markR ? '✕' : ''}
                      </button>
                    </td>
                    <td className="border border-slate-300 text-center">
                      <button
                        type="button"
                        onClick={() => !showSolutions && setAnswer(k, 'F')}
                        className="inline-flex h-4 w-4 items-center justify-center rounded-sm border border-slate-700 text-[10px] font-bold"
                        aria-label="Falsch"
                      >
                        {markF ? '✕' : ''}
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}

        {task.kind === 'matching' && (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-[1.2fr_1fr]">
            <div className="space-y-1.5">
              {task.leftItems.map((l, li) => {
                const k = `${keyBase}:m${li}`;
                return (
                  <div key={li} className="flex items-center gap-2 border-b border-dotted border-slate-300 py-1.5 text-xs">
                    <span className="w-4 font-bold text-slate-500">{li + 1}.</span>
                    <span className="flex-1 text-slate-900">{l}</span>
                    {showSolutions ? (
                      <span className="inline-flex h-6 w-8 items-center justify-center rounded border border-dashed border-red-600 font-bold text-red-700">
                        {task.solutions[li]}
                      </span>
                    ) : (
                      <input
                        maxLength={2}
                        value={answers[k] || ''}
                        onChange={(e) => setAnswer(k, e.target.value.toUpperCase())}
                        className="h-6 w-8 rounded border border-slate-500 text-center text-xs font-bold uppercase outline-none focus:border-[var(--accent)]"
                        aria-label={`Zuordnung ${li + 1}`}
                      />
                    )}
                  </div>
                );
              })}
            </div>
            <div className="space-y-1.5 rounded-lg border border-slate-200 bg-slate-50 p-3 text-xs text-slate-800">
              {task.rightItems.map((r, ri) => (
                <div key={ri}>{r}</div>
              ))}
            </div>
          </div>
        )}

        {task.kind === 'openLines' && (
          <div className="space-y-1.5">
            {task.starterPrompt && (
              <p className="text-xs font-semibold text-slate-800">{task.starterPrompt}</p>
            )}
            <textarea
              rows={task.lineCount}
              value={answers[`${keyBase}:o`] || ''}
              onChange={(e) => setAnswer(`${keyBase}:o`, e.target.value)}
              placeholder="Hier direkt hineinschreiben …"
              className="w-full rounded-lg border border-slate-300 p-2.5 text-[13px] leading-[1.9] text-slate-900 outline-none focus:border-[var(--accent)]"
              style={
                task.lineStyle === 'grid'
                  ? {
                      backgroundImage:
                        'linear-gradient(to right, #e2e8f0 1px, transparent 1px), linear-gradient(to bottom, #e2e8f0 1px, transparent 1px)',
                      backgroundSize: '18px 18px',
                    }
                  : {
                      backgroundImage: 'repeating-linear-gradient(to bottom, transparent 0, transparent 24px, #cbd5e1 24px, #cbd5e1 25px)',
                    }
              }
            />
            {showSolutions && (
              <div className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-900">
                <strong>Lösungshinweis:</strong> {task.solution}
              </div>
            )}
          </div>
        )}

        {task.kind === 'drawingBox' && (
          <div className="space-y-1.5">
            <div
              className="rounded-lg border border-slate-400 p-3"
              style={{
                height: `${task.heightPx}px`,
                ...(task.grid
                  ? {
                      backgroundImage:
                        'linear-gradient(to right, #cbd5e1 1px, transparent 1px), linear-gradient(to bottom, #cbd5e1 1px, transparent 1px)',
                      backgroundSize: '18px 18px',
                    }
                  : {}),
              }}
            >
              <span className="text-[11px] italic text-slate-500">{task.hint}</span>
            </div>
            {showSolutions && (
              <div className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-900">
                <strong>Lösungshinweis:</strong> {task.solutionNote}
              </div>
            )}
          </div>
        )}
      </div>
    );
  };

  return (
    <div className="flex h-full overflow-hidden">
      {/* Left Sidebar: Cover Mini + TOC + Export */}
      <aside className="no-print hidden w-72 shrink-0 flex-col border-r border-slate-200 bg-white md:flex dark:border-slate-800 dark:bg-[#141720]">
        <div className="border-b border-slate-200 p-4 dark:border-slate-800">
          <button
            type="button"
            onClick={() => setSelectedWorkbookId(null)}
            className="mb-3 inline-flex items-center gap-1.5 text-xs font-medium text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white"
          >
            <ArrowLeft className="h-3.5 w-3.5" /> Alle Arbeitshefte
          </button>
          <div className="text-[11px] font-semibold" style={{ color: accent }}>
            {activeWorkbook.subject} · {activeWorkbook.gradeRange}
          </div>
          <h2 className="font-display mt-0.5 text-sm font-bold text-slate-900 dark:text-white">
            {activeWorkbook.title}
          </h2>
          <button
            type="button"
            onClick={() => {
              setViewIndex(0);
              setShowCoverEditor((v) => !v);
            }}
            className="mt-2.5 inline-flex w-full items-center justify-center gap-1.5 rounded-lg border border-slate-200 px-2.5 py-1.5 text-[11px] font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
          >
            <SlidersHorizontal className="h-3.5 w-3.5" />
            {showCoverEditor ? 'Deckblatt-Editor schließen' : 'Deckblatt anpassen'}
          </button>
        </div>

        {/* Hidden cover photo upload */}
        <input
          ref={coverUploadRef}
          type="file"
          accept="image/*"
          onChange={handleCoverUpload}
          className="hidden"
        />

        {showCoverEditor && (
          <div className="space-y-2.5 border-b border-slate-200 bg-slate-50/70 p-4 text-xs dark:border-slate-800 dark:bg-slate-900/40">
            <div>
              <label className="mb-1 block text-[11px] font-medium text-slate-500">Klasse</label>
              <input
                value={meta.className || ''}
                onChange={(e) => updateMeta(activeWorkbook.id, { className: e.target.value })}
                placeholder="z. B. 6b"
                className="w-full rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs outline-none focus:border-[var(--accent)] dark:border-slate-700 dark:bg-slate-900"
              />
            </div>
            <div>
              <label className="mb-1 block text-[11px] font-medium text-slate-500">Schuljahr</label>
              <input
                value={meta.schoolYear || ''}
                onChange={(e) => updateMeta(activeWorkbook.id, { schoolYear: e.target.value })}
                placeholder="2025/2026"
                className="w-full rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs outline-none focus:border-[var(--accent)] dark:border-slate-700 dark:bg-slate-900"
              />
            </div>
            <div>
              <label className="mb-1 block text-[11px] font-medium text-slate-500">Schule</label>
              <input
                value={meta.schoolName || ''}
                onChange={(e) => updateMeta(activeWorkbook.id, { schoolName: e.target.value })}
                className="w-full rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs outline-none focus:border-[var(--accent)] dark:border-slate-700 dark:bg-slate-900"
              />
            </div>
            <div className="flex gap-1.5 pt-1">
              <button
                type="button"
                onClick={() => coverUploadRef.current?.click()}
                className="inline-flex flex-1 items-center justify-center gap-1 rounded-lg border border-slate-300 bg-white px-2 py-1.5 text-[11px] font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
              >
                <ImagePlus className="h-3.5 w-3.5" /> Eigenes Bild
              </button>
              {meta.customCoverDataUrl && (
                <button
                  type="button"
                  onClick={() => updateMeta(activeWorkbook.id, { customCoverDataUrl: undefined })}
                  className="rounded-lg border border-red-200 px-2 py-1.5 text-red-600 hover:bg-red-50"
                  title="Standardbild wiederherstellen"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              )}
            </div>
          </div>
        )}

        <nav className="flex-1 space-y-0.5 overflow-y-auto p-3">
          {[
            { idx: 0, label: 'Vorderbild / Deckblatt', sub: 'Seite 1' },
            { idx: 1, label: 'Inhalt & Fahrplan', sub: 'Seite 2' },
            ...activeWorkbook.pages.map((p, i) => ({
              idx: i + 2,
              label: `${p.pageNumber}. ${p.title}`,
              sub: `Seite ${i + 3} · ${getPageTotalPoints(p)} P.`,
            })),
            {
              idx: activeWorkbook.pages.length + 2,
              label: 'Lösungsheft (Übersicht)',
              sub: `Seite ${activeWorkbook.pages.length + 3}`,
            },
          ].map((item) => {
            const active = viewIndex === item.idx;
            return (
              <button
                key={item.idx}
                type="button"
                onClick={() => setViewIndex(item.idx)}
                className={`flex w-full flex-col rounded-xl px-3 py-2 text-left text-xs transition-colors ${
                  active
                    ? 'bg-[var(--accent-soft)] font-semibold text-slate-900 dark:text-white'
                    : 'text-slate-600 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-800/60'
                }`}
              >
                <span className="truncate">{item.label}</span>
                <span className="text-[11px] font-normal text-slate-400">{item.sub}</span>
              </button>
            );
          })}
        </nav>

        <div className="space-y-2 border-t border-slate-200 p-4 dark:border-slate-800">
          <label className="flex items-center gap-2 text-[11px] text-slate-600 dark:text-slate-300">
            <input
              type="checkbox"
              checked={includeSolutionsAppendix}
              onChange={(e) => setIncludeSolutionsAppendix(e.target.checked)}
              className="h-3.5 w-3.5 accent-[var(--accent)]"
            />
            Mit Lösungsheft am Ende drucken
          </label>
          <button
            type="button"
            onClick={handlePrintFull}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-[var(--accent)] py-2 text-xs font-semibold text-white hover:bg-[var(--accent-hover)]"
          >
            <Printer className="h-3.5 w-3.5" />
            Ganzes Heft ({printFormat === 'A5x2' ? '2× A5/A4' : printFormat})
          </button>
          <button
            type="button"
            disabled={pdfBusy !== null}
            onClick={handlePdfFull}
            className="flex w-full items-center justify-center gap-2 rounded-xl border border-slate-200 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
          >
            {pdfBusy === 'book' ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
            ) : (
              <Download className="h-3.5 w-3.5" />
            )}
            {pdfBusy === 'book' ? 'PDF wird erstellt…' : 'Komplettes Heft als PDF'}
          </button>
        </div>
      </aside>

      {/* Main Workbook Canvas */}
      <div className="flex min-w-0 flex-1 flex-col overflow-hidden">
        {/* Reader Toolbar */}
        <div className="no-print flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 bg-white px-4 py-2.5 dark:border-slate-800 dark:bg-[#141720]">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setSelectedWorkbookId(null)}
              className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-medium md:hidden dark:border-slate-700"
            >
              <ArrowLeft className="h-3.5 w-3.5" /> Hefte
            </button>
            <div className="flex items-center gap-1 rounded-lg border border-slate-200 p-0.5 dark:border-slate-700">
              <button
                type="button"
                onClick={() => setViewIndex((i) => Math.max(0, i - 1))}
                disabled={viewIndex === 0}
                className="rounded-md p-1.5 text-slate-700 hover:bg-slate-100 disabled:opacity-30 dark:text-slate-200 dark:hover:bg-slate-800"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
              <span className="font-mono-tabular px-2 text-xs font-semibold text-slate-700 whitespace-nowrap dark:text-slate-200">
                Seite {viewIndex + 1} / {totalViewSlides}
              </span>
              <button
                type="button"
                onClick={() => setViewIndex((i) => Math.min(totalViewSlides - 1, i + 1))}
                disabled={viewIndex === totalViewSlides - 1}
                className="rounded-md p-1.5 text-slate-700 hover:bg-slate-100 disabled:opacity-30 dark:text-slate-200 dark:hover:bg-slate-800"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="inline-flex items-center rounded-lg border border-slate-200 p-0.5 text-[11px] font-semibold dark:border-slate-700">
              {(['A4', 'A5', 'A5x2'] as WorkbookPrintFormat[]).map((fmt) => (
                <button
                  key={fmt}
                  type="button"
                  onClick={() => setPrintFormat(fmt)}
                  className={`inline-flex items-center gap-1 rounded-md px-2 py-1 whitespace-nowrap transition-colors ${
                    printFormat === fmt
                      ? 'bg-slate-900 text-white dark:bg-white dark:text-slate-900'
                      : 'text-slate-600 hover:text-slate-900 dark:text-slate-300'
                  }`}
                >
                  {fmt === 'A5x2' ? (
                    <>
                      <Columns2 className="h-3 w-3" /> 2× A5/A4
                    </>
                  ) : (
                    fmt
                  )}
                </button>
              ))}
            </div>

            {printFormat === 'A5x2' && (
              <label className="inline-flex items-center gap-1.5 text-[11px] font-medium text-slate-600 dark:text-slate-300">
                <input
                  type="checkbox"
                  checked={showCutLine}
                  onChange={(e) => setShowCutLine(e.target.checked)}
                  className="h-3.5 w-3.5 accent-[var(--accent)]"
                />
                Trennlinie
              </label>
            )}

            {onToggleInkSaver && (
              <button
                type="button"
                onClick={onToggleInkSaver}
                className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-medium whitespace-nowrap ${
                  inkSaver
                    ? 'border-slate-900 bg-slate-900 text-white dark:border-white dark:bg-white dark:text-slate-900'
                    : 'border-slate-200 text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200'
                }`}
              >
                <Droplets className="h-3.5 w-3.5" /> Tinte sparen
              </button>
            )}

            <button
              type="button"
              onClick={() => setShowSolutions((v) => !v)}
              className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-medium whitespace-nowrap ${
                showSolutions
                  ? 'border-red-300 bg-red-50 text-red-800 dark:border-red-800 dark:bg-red-950/40 dark:text-red-300'
                  : 'border-slate-200 text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200'
              }`}
            >
              {showSolutions ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
              {showSolutions ? 'Lösungen aus' : 'Lösungen'}
            </button>

            <button
              type="button"
              onClick={() => clearWorkbookAnswers(activeWorkbook)}
              className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-medium text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300"
              title="Alle Eingaben in diesem Arbeitsheft leeren"
            >
              <RotateCcw className="h-3.5 w-3.5" />
            </button>

            <button
              type="button"
              disabled={pdfBusy !== null}
              onClick={handlePdfCurrent}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-50 whitespace-nowrap dark:border-slate-700 dark:text-slate-200"
            >
              {pdfBusy === 'page' ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <FileDown className="h-3.5 w-3.5" />
              )}
              PDF
            </button>

            <button
              type="button"
              onClick={handlePrintCurrent}
              className="inline-flex items-center gap-1.5 rounded-lg bg-[var(--accent)] px-3 py-1.5 text-xs font-semibold text-white whitespace-nowrap hover:bg-[var(--accent-hover)]"
            >
              <Printer className="h-3.5 w-3.5" /> Drucken
            </button>
          </div>
        </div>

        {/* Page Viewport */}
        <div className="flex-1 overflow-y-auto bg-[#e9ecf2] p-4 sm:p-8 dark:bg-[#0b0d12]">
          {isCover && (
            <div className="mx-auto aspect-[210/297] w-full max-w-[620px]">
              <WorkbookCoverView wb={activeWorkbook} meta={meta} inkSaver={inkSaver} />
            </div>
          )}

          {isToc && (
            <article className="mx-auto flex min-h-[760px] w-full max-w-[760px] flex-col rounded-xl bg-white p-8 shadow-xl sm:p-10 text-slate-900">
              <div
                className="flex items-center justify-between border-b-2 pb-2 text-xs text-slate-600"
                style={{ borderColor: accent }}
              >
                <span className="font-bold" style={{ color: accent }}>
                  {activeWorkbook.seriesLabel}
                </span>
                <span>Inhaltsverzeichnis</span>
              </div>
              <h1 className="font-display mt-5 text-2xl font-extrabold text-slate-900">
                Inhalt & Lernfahrplan
              </h1>
              <p className="mt-1.5 text-sm text-slate-600">
                Klicke eine Seite an, um direkt zu starten. Jede Arbeitsseite enthält einen Merke-Kasten, Platz zum Reinschreiben und eine Selbsteinschätzung.
              </p>
              <div className="mt-6 space-y-2.5">
                {activeWorkbook.pages.map((p, idx) => (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => setViewIndex(idx + 2)}
                    className="flex w-full items-center gap-4 rounded-xl border border-slate-200 px-4 py-3 text-left transition-colors hover:border-slate-300 hover:bg-slate-50"
                  >
                    <span className="font-mono-tabular w-7 text-center text-lg font-extrabold" style={{ color: accent }}>
                      {p.pageNumber}
                    </span>
                    <div className="min-w-0 flex-1">
                      <div className="text-[11px] font-semibold text-slate-500">{p.unitTag}</div>
                      <div className="truncate text-sm font-bold text-slate-900">{p.title}</div>
                      <div className="truncate text-xs text-slate-500">
                        {p.subtitle} · {p.tasks.length} Aufgaben · {getPageTotalPoints(p)} Punkte
                      </div>
                    </div>
                    <span className="font-mono-tabular text-xs font-bold text-slate-600 whitespace-nowrap">
                      S. {idx + 3}
                    </span>
                  </button>
                ))}
              </div>
              <div
                className="mt-6 rounded-xl border p-4 text-xs leading-relaxed text-slate-800"
                style={{
                  borderColor: accent,
                  backgroundColor: inkSaver ? '#ffffff' : activeWorkbook.accentLightHex,
                }}
              >
                <div className="mb-1 font-bold" style={{ color: accent }}>
                  So arbeitest du mit diesem Arbeitsheft
                </div>
                <p>
                  Lies zuerst den Merke-Kasten oben auf der Seite. Bearbeite die Aufgaben direkt auf den Linien, in den Kästchen und Tabellen und trage am Ende deine Punkte ein.
                </p>
              </div>
            </article>
          )}

          {currentPage && (
            <article className="mx-auto flex min-h-[820px] w-full max-w-[760px] flex-col rounded-xl bg-white p-7 shadow-xl sm:p-10 text-slate-900">
              <div
                className="flex items-center justify-between border-b-2 pb-2 text-xs text-slate-600"
                style={{ borderColor: accent }}
              >
                <span className="font-bold" style={{ color: accent }}>
                  {currentPage.unitTag}
                </span>
                <span>
                  {activeWorkbook.title} · ca. {currentPage.estimatedMinutes} Min.
                </span>
              </div>

              <div className="mt-5 flex items-start gap-3.5">
                <div
                  className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl text-xl font-extrabold"
                  style={{
                    backgroundColor: inkSaver ? '#ffffff' : accent,
                    color: inkSaver ? '#0f172a' : '#ffffff',
                    border: inkSaver ? '2px solid #0f172a' : undefined,
                  }}
                >
                  {currentPage.pageNumber}
                </div>
                <div>
                  <h1 className="font-display text-2xl font-extrabold leading-tight text-slate-900">
                    {currentPage.title}
                  </h1>
                  <p className="mt-0.5 text-sm text-slate-600">{currentPage.subtitle}</p>
                </div>
              </div>

              {/* Merke Box */}
              <div
                className="mt-5 rounded-xl border px-4 py-3.5"
                style={{
                  borderColor: accent,
                  backgroundColor: inkSaver ? '#ffffff' : activeWorkbook.accentLightHex,
                }}
              >
                <div className="text-xs font-extrabold" style={{ color: accent }}>
                  {currentPage.merke.heading}
                </div>
                <p className="mt-1 text-xs leading-relaxed text-slate-800">
                  {currentPage.merke.text}
                </p>
                {currentPage.merke.formula && (
                  <div className="mt-2 inline-block rounded border border-slate-300 bg-white px-2.5 py-1 font-mono text-xs font-bold text-slate-900">
                    {currentPage.merke.formula}
                  </div>
                )}
              </div>

              {/* Optional embedded Sexualkunde diagram */}
              {currentPage.sexEdDiagramId && (
                <div
                  className="mt-5 rounded-xl border border-slate-300 bg-white p-2.5"
                  dangerouslySetInnerHTML={{
                    __html: getSexEdSvg(currentPage.sexEdDiagramId, showSolutions, inkSaver),
                  }}
                />
              )}

              {/* Tasks */}
              <div className="mt-6 flex-1 space-y-6">
                {currentPage.tasks.map((t) => renderInteractiveTask(t, currentPage.id))}
              </div>

              {/* Self-check bar */}
              <div className="mt-8 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-dashed border-slate-400 px-4 py-2.5 text-xs font-semibold text-slate-700">
                <div className="flex items-center gap-1.5">
                  <span>Punkte:</span>
                  <input
                    value={answers[`${activeWorkbook.id}:${currentPage.id}:pts`] || ''}
                    onChange={(e) =>
                      setAnswer(`${activeWorkbook.id}:${currentPage.id}:pts`, e.target.value)
                    }
                    className="w-10 border-b border-slate-600 bg-transparent text-center font-mono outline-none"
                    aria-label="Erreichte Punkte"
                  />
                  <span>/ {getPageTotalPoints(currentPage)}</span>
                </div>
                <div className="flex items-center gap-2">
                  <span>So sicher bin ich:</span>
                  {(['sicher', 'geht so', 'noch üben'] as const).map((mood) => {
                    const mk = `${activeWorkbook.id}:${currentPage.id}:mood`;
                    const chosen = answers[mk] === mood;
                    return (
                      <button
                        key={mood}
                        type="button"
                        onClick={() => setAnswer(mk, mood)}
                        className={`rounded-md border px-2 py-0.5 text-[11px] font-medium transition-colors ${
                          chosen
                            ? 'border-slate-900 bg-slate-900 text-white'
                            : 'border-slate-300 text-slate-600 hover:bg-slate-100'
                        }`}
                      >
                        {mood}
                      </button>
                    );
                  })}
                </div>
              </div>

              <footer className="mt-6 flex items-center justify-between border-t border-slate-200 pt-2.5 text-[11px] text-slate-500">
                <span>
                  {meta.schoolName || schoolName} · {activeWorkbook.subject}-Arbeitsheft ({activeWorkbook.gradeRange})
                </span>
                <span className="font-mono-tabular">Seite {viewIndex + 1}</span>
              </footer>
            </article>
          )}

          {isSolutionsPage && (
            <article className="mx-auto flex min-h-[760px] w-full max-w-[760px] flex-col rounded-xl bg-white p-8 shadow-xl sm:p-10 text-slate-900">
              <div
                className="flex items-center justify-between border-b-2 pb-2 text-xs text-slate-600"
                style={{ borderColor: accent }}
              >
                <span className="font-bold" style={{ color: accent }}>
                  {activeWorkbook.title}
                </span>
                <span>Lösungsheft (Kurzübersicht)</span>
              </div>
              <h1 className="font-display mt-5 text-2xl font-extrabold text-slate-900">
                Lösungen zur Selbstkontrolle
              </h1>
              <div className="mt-5 space-y-3.5">
                {activeWorkbook.pages.map((p, idx) => (
                  <div key={p.id} className="rounded-xl border border-slate-200 p-4">
                    <div className="mb-1.5 text-xs font-extrabold" style={{ color: accent }}>
                      Seite {idx + 3} · {p.title}
                    </div>
                    <div className="space-y-1 text-xs leading-relaxed text-slate-700">
                      {p.tasks.map((t) => {
                        let sol = '';
                        if (t.kind === 'fillBlank') {
                          sol = t.lines.map((l, i) => `${String.fromCharCode(97 + i)}) ${l.answer}`).join(' · ');
                        } else if (t.kind === 'calcGrid') {
                          sol = t.problems.map((pr) => `${pr.expr} ${pr.answer}`).join(' · ');
                        } else if (t.kind === 'table') {
                          sol = t.rows.map((r) => r.solutions.join(' | ')).join(' / ');
                        } else if (t.kind === 'multipleChoice') {
                          sol = t.items.map((it, i) => `${String.fromCharCode(97 + i)}) ${it.options[it.correctIndex]}`).join(' · ');
                        } else if (t.kind === 'trueFalse') {
                          sol = t.items.map((it, i) => `${i + 1}. ${it.isTrue ? 'R' : 'F'}${it.correction ? ` (${it.correction})` : ''}`).join(' · ');
                        } else if (t.kind === 'matching') {
                          sol = t.solutions.map((s, i) => `${i + 1}→${s}`).join(', ');
                        } else if (t.kind === 'openLines') {
                          sol = t.solution;
                        } else if (t.kind === 'drawingBox') {
                          sol = t.solutionNote;
                        }
                        return (
                          <div key={t.id}>
                            <strong>Aufg. {t.number}:</strong> {sol}
                          </div>
                        );
                      })}
                    </div>
                  </div>
                ))}
              </div>
            </article>
          )}
        </div>
      </div>
    </div>
  );
};
