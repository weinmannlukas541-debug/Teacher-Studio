import React, { useMemo, useState } from 'react';
import {
  X,
  Palette,
  LayoutTemplate,
  Type,
  Shapes,
  Check,
  Sparkles,
  ImagePlus,
  AlertTriangle,
  Lightbulb,
  BookOpen,
  Info,
  AlignJustify,
  CheckSquare,
  Award,
  ClipboardList,
  BarChart3,
  Sigma,
  QrCode,
  Minus,
  UserCheck,
} from 'lucide-react';
import { WorksheetElement, WorksheetProject } from '../types/studio';
import {
  SCHOOL_CLIPARTS,
  SHEET_DESIGN_PRESETS,
  SheetDesignPreset,
} from '../data/worksheetDesigns';
import { uid } from '../services/storage';
import { getPagePatternStyle } from './WorksheetSheetDecorations';

interface WorksheetDesignStudioModalProps {
  open: boolean;
  onClose: () => void;
  worksheet: WorksheetProject;
  activePage: number;
  suggestedY: number;
  pageWidth: number;
  onApplyPreset: (preset: SheetDesignPreset) => void;
  onUpdateWorksheet: (updater: (ws: WorksheetProject) => WorksheetProject) => void;
  onInsertElement: (el: WorksheetElement) => void;
  onBeautify: () => void;
}

type StudioTab = 'templates' | 'layout' | 'typography' | 'elements';

const FONT_OPTIONS = [
  'DM Sans',
  'Plus Jakarta Sans',
  'Georgia',
  'Arial',
  'Verdana',
  'Trebuchet MS',
  'Courier New',
];

const QUICK_SWATCHES = [
  '#ffffff',
  '#f8fafc',
  '#fffdf7',
  '#f0f9ff',
  '#ecfdf5',
  '#fefce8',
  '#fff1f2',
  '#f5f3ff',
  '#1e293b',
  '#0284c7',
  '#047857',
  '#be123c',
  '#b45309',
  '#5b21b6',
];

export const WorksheetDesignStudioModal: React.FC<WorksheetDesignStudioModalProps> = ({
  open,
  onClose,
  worksheet,
  activePage,
  suggestedY,
  pageWidth,
  onApplyPreset,
  onUpdateWorksheet,
  onInsertElement,
  onBeautify,
}) => {
  const [tab, setTab] = useState<StudioTab>('templates');
  const [categoryFilter, setCategoryFilter] = useState<'Alle' | 'Klassisch' | 'Fach' | 'Stil' | 'Druck'>('Alle');
  const [clipartFilter, setClipartFilter] = useState('Alle');

  // Shared typography/card styling controls applied to all task boxes
  const [bulkFont, setBulkFont] = useState('DM Sans');
  const [bulkFontSize, setBulkFontSize] = useState(12);
  const [bulkTextColor, setBulkTextColor] = useState('#0f172a');
  const [bulkCardBg, setBulkCardBg] = useState('#ffffff');
  const [bulkBorderColor, setBulkBorderColor] = useState('#cbd5e1');
  const [bulkBorderStyle, setBulkBorderStyle] = useState<'solid' | 'dashed' | 'double' | 'none'>('solid');
  const [bulkBorderWidth, setBulkBorderWidth] = useState(1);
  const [bulkRadius, setBulkRadius] = useState(8);
  const [bulkPadding, setBulkPadding] = useState(12);
  const [bulkShadow, setBulkShadow] = useState(false);

  const filteredPresets = useMemo(() => {
    if (categoryFilter === 'Alle') return SHEET_DESIGN_PRESETS;
    return SHEET_DESIGN_PRESETS.filter((p) => (p.category || 'Stil') === categoryFilter);
  }, [categoryFilter]);

  const clipartCategories = useMemo(() => {
    const s = new Set<string>(['Alle']);
    SCHOOL_CLIPARTS.forEach((c) => s.add(c.category));
    return Array.from(s);
  }, []);

  const filteredCliparts = useMemo(() => {
    if (clipartFilter === 'Alle') return SCHOOL_CLIPARTS;
    return SCHOOL_CLIPARTS.filter((c) => c.category === clipartFilter);
  }, [clipartFilter]);

  if (!open) return null;

  const fullW = Math.max(420, pageWidth - 88);

  const applyTypographyToAll = () => {
    onUpdateWorksheet((ws) => ({
      ...ws,
      elements: ws.elements.map((el) => {
        if (el.type === 'headerBanner' || el.type === 'divider' || el.type === 'image') return el;
        return {
          ...el,
          fontFamily: bulkFont,
          fontSize: el.type === 'title' ? Math.max(bulkFontSize + 8, 18) : bulkFontSize,
          textColor: bulkTextColor,
          bgColor: el.type === 'subtitle' ? 'transparent' : bulkCardBg,
          borderColor: bulkBorderColor,
          borderStyle: bulkBorderStyle,
          borderWidth: bulkBorderStyle === 'none' ? 0 : bulkBorderWidth,
          borderRadius: bulkRadius,
          paddingPx: bulkPadding,
          boxShadow: bulkShadow,
        };
      }),
    }));
  };

  const quickElements: {
    id: string;
    label: string;
    desc: string;
    icon: React.ComponentType<{ className?: string }>;
    build: () => WorksheetElement;
  }[] = [
    {
      id: 'nameDate',
      label: 'Name, Klasse & Datum',
      desc: 'Fertige Schüler-Kopfzeile',
      icon: UserCheck,
      build: () => ({
        id: uid('wse'),
        type: 'nameDate',
        page: activePage,
        x: 44,
        y: Math.min(suggestedY, 130),
        width: fullW,
        height: 44,
        content: 'Name: _______________________   Klasse: _______   Datum: __________',
        bgColor: '#f8fafc',
        borderColor: '#cbd5e1',
        borderWidth: 1,
        borderStyle: 'solid',
        borderRadius: 6,
        paddingPx: 10,
        fontSize: 12,
      }),
    },
    {
      id: 'pointsBox',
      label: 'Punktefeld / Note',
      desc: 'Erreichte Punkte & Note',
      icon: Award,
      build: () => ({
        id: uid('wse'),
        type: 'pointsBox',
        page: activePage,
        x: 44,
        y: suggestedY,
        width: 280,
        height: 68,
        title: 'Bewertung',
        content: 'Punkte: _____ / {{PUNKTE}}   Note: ______',
        bgColor: '#f8fafc',
        borderColor: '#475569',
        borderWidth: 1.5,
        borderStyle: 'solid',
        borderRadius: 8,
        paddingPx: 10,
        fontSize: 12,
      }),
    },
    {
      id: 'merkkasten',
      label: 'Merkkasten',
      desc: 'Wichtiges Wissen hervorheben',
      icon: Info,
      build: () => ({
        id: uid('wse'),
        type: 'infoBox',
        page: activePage,
        x: 44,
        y: suggestedY,
        width: fullW,
        height: 98,
        title: 'Merke',
        content: 'Trage hier die wichtigste Regel oder Definition ein.',
        bgColor: '#eff6ff',
        borderColor: '#2563eb',
        borderWidth: 2,
        borderStyle: 'solid',
        borderRadius: 10,
        paddingPx: 12,
        fontSize: 12,
      }),
    },
    {
      id: 'tippkasten',
      label: 'Tipp-Kasten',
      desc: 'Hilfestellung für Lernende',
      icon: Lightbulb,
      build: () => ({
        id: uid('wse'),
        type: 'infoBox',
        page: activePage,
        x: 44,
        y: suggestedY,
        width: Math.min(460, fullW),
        height: 92,
        title: 'Tipp',
        content: 'Markiere zunächst die Schlüsselwörter in der Aufgabenstellung!',
        bgColor: '#fefce8',
        borderColor: '#ca8a04',
        borderWidth: 1.5,
        borderStyle: 'solid',
        borderRadius: 10,
        paddingPx: 12,
        fontSize: 12,
      }),
    },
    {
      id: 'warnhinweis',
      label: 'Warnhinweis / Achtung',
      desc: 'Typische Fehler vermeiden',
      icon: AlertTriangle,
      build: () => ({
        id: uid('wse'),
        type: 'infoBox',
        page: activePage,
        x: 44,
        y: suggestedY,
        width: Math.min(460, fullW),
        height: 90,
        title: 'Achtung – häufige Fehlerquelle',
        content: 'Überprüfe Einheiten, Vorzeichen und Groß-/Kleinschreibung!',
        bgColor: '#fef2f2',
        borderColor: '#dc2626',
        borderWidth: 1.5,
        borderStyle: 'solid',
        borderRadius: 10,
        paddingPx: 12,
        fontSize: 12,
      }),
    },
    {
      id: 'beispiel',
      label: 'Beispiel-Kasten',
      desc: 'Musterbeispiel zum Nachmachen',
      icon: BookOpen,
      build: () => ({
        id: uid('wse'),
        type: 'infoBox',
        page: activePage,
        x: 44,
        y: suggestedY,
        width: fullW,
        height: 94,
        title: 'Beispiel',
        content: 'So gehst du vor: 1. Aufgabe lesen → 2. Schritt aufschreiben → 3. Ergebnis prüfen.',
        bgColor: '#ecfdf5',
        borderColor: '#059669',
        borderWidth: 1.5,
        borderStyle: 'solid',
        borderRadius: 10,
        paddingPx: 12,
        fontSize: 12,
      }),
    },
    {
      id: 'schreiblinien',
      label: 'Schreiblinien',
      desc: '5 saubere Antwortlinien',
      icon: AlignJustify,
      build: () => ({
        id: uid('wse'),
        type: 'writingLines',
        page: activePage,
        x: 44,
        y: suggestedY,
        width: fullW,
        height: 138,
        title: 'Antwortlinien',
        content: '',
        lineCount: 5,
        lineSpacingPx: 24,
        bgColor: 'transparent',
        borderColor: '#cbd5e1',
        borderWidth: 0,
        paddingPx: 6,
      }),
    },
    {
      id: 'checkboxen',
      label: 'Checkboxen / Checkliste',
      desc: 'Kästchen zum Ankreuzen',
      icon: CheckSquare,
      build: () => ({
        id: uid('wse'),
        type: 'checklist',
        page: activePage,
        x: 44,
        y: suggestedY,
        width: fullW,
        height: 135,
        title: 'Erledigt-Checkliste',
        content: '',
        checklistItems: ['Aufgabe vollständig gelesen', 'Antworten überprüft', 'Sauber geschrieben'],
        bgColor: '#f8fafc',
        borderColor: '#cbd5e1',
        borderWidth: 1,
        borderStyle: 'solid',
        borderRadius: 8,
        paddingPx: 12,
      }),
    },
    {
      id: 'bewertungsraster',
      label: 'Bewertungsraster',
      desc: 'Kriterien- & Punkte-Tabelle',
      icon: ClipboardList,
      build: () => ({
        id: uid('wse'),
        type: 'rubric',
        page: activePage,
        x: 44,
        y: suggestedY,
        width: fullW,
        height: 160,
        title: 'Bewertungsraster',
        content: '',
        tableData: [
          ['Kriterium', 'Voll', 'Teilweise', 'Noch üben'],
          ['Inhalt / Richtigkeit', '☐', '☐', '☐'],
          ['Vollständigkeit', '☐', '☐', '☐'],
          ['Form & Sauberkeit', '☐', '☐', '☐'],
        ],
        bgColor: '#f8fafc',
        borderColor: '#cbd5e1',
        borderWidth: 1,
        borderStyle: 'solid',
        borderRadius: 8,
        paddingPx: 10,
      }),
    },
    {
      id: 'imagePlaceholder',
      label: 'Platzhalter für Bild',
      desc: 'Leerer Rahmen für Skizze/Foto',
      icon: ImagePlus,
      build: () => ({
        id: uid('wse'),
        type: 'image',
        page: activePage,
        x: 44,
        y: suggestedY,
        width: 300,
        height: 185,
        title: 'Platzhalter für Bild / Skizze',
        content: 'Hier Bild einfügen oder einkleben',
        imageUrl: '',
        bgColor: '#f8fafc',
        borderColor: '#94a3b8',
        borderWidth: 1.5,
        borderStyle: 'dashed',
        borderRadius: 8,
        paddingPx: 10,
      }),
    },
    {
      id: 'diagramm',
      label: 'Diagramm',
      desc: 'Balkendiagramm zum Auswerten',
      icon: BarChart3,
      build: () => ({
        id: uid('wse'),
        type: 'chart',
        page: activePage,
        x: 44,
        y: suggestedY,
        width: fullW,
        height: 195,
        title: 'Diagramm',
        content: 'Werte die Darstellung aus:',
        chartData: [
          { label: 'Wert A', value: 25 },
          { label: 'Wert B', value: 40 },
          { label: 'Wert C', value: 18 },
          { label: 'Wert D', value: 32 },
        ],
        bgColor: '#ffffff',
        borderColor: '#cbd5e1',
        borderWidth: 1,
        borderStyle: 'solid',
        borderRadius: 8,
        paddingPx: 12,
      }),
    },
    {
      id: 'formel',
      label: 'Formel-Kasten',
      desc: 'Hervorgehobene Mathe-/Physikformel',
      icon: Sigma,
      build: () => ({
        id: uid('wse'),
        type: 'formula',
        page: activePage,
        x: 44,
        y: suggestedY,
        width: Math.min(460, fullW),
        height: 82,
        title: 'Formel',
        content: '',
        latex: 'A = a · b',
        bgColor: '#f8fafc',
        borderColor: '#64748b',
        borderWidth: 1,
        borderStyle: 'solid',
        borderRadius: 8,
        paddingPx: 10,
      }),
    },
    {
      id: 'qrcode',
      label: 'QR-Code-Box',
      desc: 'Digitaler Link zu Video/Hilfe',
      icon: QrCode,
      build: () => ({
        id: uid('wse'),
        type: 'qrLinkBox',
        page: activePage,
        x: 44,
        y: suggestedY,
        width: 310,
        height: 112,
        title: 'Digitaler Zusatzlink',
        content: 'Scanne den QR-Code für die Hilfekarte oder das Video.',
        qrUrl: 'https://example.org',
        bgColor: '#f8fafc',
        borderColor: '#cbd5e1',
        borderWidth: 1,
        borderStyle: 'solid',
        borderRadius: 8,
        paddingPx: 10,
      }),
    },
    {
      id: 'trennlinie',
      label: 'Trennlinie',
      desc: 'Saubere Abschnittslinie',
      icon: Minus,
      build: () => ({
        id: uid('wse'),
        type: 'divider',
        page: activePage,
        x: 44,
        y: suggestedY,
        width: fullW,
        height: 22,
        content: '',
        borderColor: '#94a3b8',
        borderWidth: 0,
        paddingPx: 2,
      }),
    },
  ];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4 backdrop-blur-xs">
      <div className="flex max-h-[92vh] w-full max-w-6xl flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl dark:border-slate-800 dark:bg-[#141720]">
        {/* Header */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 px-6 py-4 dark:border-slate-800">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[var(--accent-soft)] text-[var(--accent)]">
              <Palette className="h-4.5 w-4.5" />
            </div>
            <div>
              <h2 className="font-display text-base font-semibold text-slate-900 dark:text-white">
                Design &amp; Gestaltung
              </h2>
              <p className="text-xs text-slate-500">
                Schulbuch-Vorlagen ({SHEET_DESIGN_PRESETS.length}), Seitenlayout, Typografie, Boxen &amp; Symbole
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => {
                onBeautify();
              }}
              className="flex items-center gap-1.5 rounded-xl bg-amber-50 px-3 py-1.5 text-xs font-semibold text-amber-800 border border-amber-200 hover:bg-amber-100 transition-colors dark:bg-amber-950/40 dark:border-amber-800 dark:text-amber-200"
              title="Optisch harmonisieren, ohne Inhalte zu verändern"
            >
              <Sparkles className="h-3.5 w-3.5" /> Arbeitsblatt verschönern
            </button>
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800"
              aria-label="Schließen"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="flex flex-wrap items-center gap-1.5 border-b border-slate-200 bg-slate-50 px-6 py-2 dark:border-slate-800 dark:bg-slate-900/50">
          {(
            [
              { id: 'templates', label: `Design-Vorlagen (${SHEET_DESIGN_PRESETS.length})`, icon: LayoutTemplate },
              { id: 'layout', label: 'Seite, Kopf & Fuß', icon: Palette },
              { id: 'typography', label: 'Schrift, Farben & Rahmen', icon: Type },
              { id: 'elements', label: 'Bausteine & Symbole', icon: Shapes },
            ] as const
          ).map((t) => {
            const Icon = t.icon;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => setTab(t.id)}
                className={`flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-semibold transition-colors ${
                  tab === t.id
                    ? 'bg-white text-[var(--accent)] shadow-xs ring-1 ring-slate-200 dark:bg-slate-800 dark:ring-slate-700'
                    : 'text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white'
                }`}
              >
                <Icon className="h-3.5 w-3.5" />
                {t.label}
              </button>
            );
          })}
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-6">
          {tab === 'templates' && (
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-1.5">
                  {(['Alle', 'Klassisch', 'Fach', 'Stil', 'Druck'] as const).map((cat) => (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => setCategoryFilter(cat)}
                      className={`rounded-lg px-3 py-1 text-xs font-medium transition-colors ${
                        categoryFilter === cat
                          ? 'bg-[var(--accent)] text-white'
                          : 'border border-slate-200 bg-white text-slate-600 hover:border-[var(--accent)] dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300'
                      }`}
                    >
                      {cat}
                    </button>
                  ))}
                </div>
                <span className="text-[11px] text-slate-500">
                  Klick auf eine Vorschaukarte wendet das Design sofort an (Inhalte bleiben erhalten).
                </span>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                {filteredPresets.map((preset) => {
                  const isActive = worksheet.designStyle === preset.id;
                  const borderCss =
                    preset.pageBorderStyle === 'double'
                      ? `3px double ${preset.previewAccent}`
                      : preset.pageBorderStyle === 'dashed'
                      ? `1.5px dashed ${preset.previewAccent}`
                      : preset.pageBorderStyle === 'thin'
                      ? `1px solid ${preset.cardBorder}`
                      : '1px solid #e2e8f0';

                  return (
                    <button
                      key={preset.id}
                      type="button"
                      onClick={() => onApplyPreset(preset)}
                      className={`group flex flex-col overflow-hidden rounded-2xl border p-3 text-left transition-all hover:-translate-y-0.5 hover:shadow-md ${
                        isActive
                          ? 'border-[var(--accent)] bg-[var(--accent-soft)] ring-1 ring-[var(--accent)]'
                          : 'border-slate-200 bg-white dark:border-slate-700 dark:bg-slate-900'
                      }`}
                    >
                      {/* Real Mini A4 Sheet Preview */}
                      <div
                        className="relative mb-3 flex h-36 w-full flex-col gap-1.5 overflow-hidden rounded-lg p-2.5 shadow-inner"
                        style={{
                          backgroundColor: preset.pageBgColor,
                          border: borderCss,
                          ...getPagePatternStyle(preset.pagePattern),
                        }}
                      >
                        {preset.pageBorderStyle === 'corners' && (
                          <>
                            <span
                              className="pointer-events-none absolute left-1 top-1 h-2.5 w-2.5 border-l-2 border-t-2"
                              style={{ borderColor: preset.previewAccent }}
                            />
                            <span
                              className="pointer-events-none absolute right-1 top-1 h-2.5 w-2.5 border-r-2 border-t-2"
                              style={{ borderColor: preset.previewAccent }}
                            />
                            <span
                              className="pointer-events-none absolute bottom-1 left-1 h-2.5 w-2.5 border-b-2 border-l-2"
                              style={{ borderColor: preset.previewAccent }}
                            />
                            <span
                              className="pointer-events-none absolute bottom-1 right-1 h-2.5 w-2.5 border-b-2 border-r-2"
                              style={{ borderColor: preset.previewAccent }}
                            />
                          </>
                        )}
                        {/* Mini Header Banner */}
                        <div
                          className="flex h-6 w-full items-center justify-between px-2 text-[9px] font-bold"
                          style={{
                            backgroundColor:
                              preset.bannerBg === 'transparent' ? '#ffffff' : preset.bannerBg,
                            color: preset.bannerText,
                            borderRadius: `${Math.min(preset.cardRadius, 8)}px`,
                            border:
                              preset.bannerBg === 'transparent' || preset.bannerBg === '#ffffff'
                                ? `1px solid ${preset.cardBorder}`
                                : 'none',
                            fontFamily: preset.elementFont,
                          }}
                        >
                          <span className="truncate">Arbeitsblatt Titel</span>
                          <span className="opacity-80">12 P.</span>
                        </div>

                        {/* Mini Name/Date line */}
                        <div className="flex justify-between px-0.5 text-[7px] text-slate-400">
                          <span>Name: ______</span>
                          <span>Datum: _____</span>
                        </div>

                        {/* Mini Task Card 1 */}
                        <div
                          className="flex flex-col gap-1 p-1.5"
                          style={{
                            backgroundColor: preset.cardBg,
                            border: `1px ${preset.cardBorderStyle} ${preset.cardBorder}`,
                            borderRadius: `${Math.min(preset.cardRadius, 8)}px`,
                          }}
                        >
                          <div
                            className="h-1.5 w-16 rounded-full"
                            style={{ backgroundColor: preset.previewAccent, opacity: 0.75 }}
                          />
                          <div className="h-1 w-full rounded-full bg-slate-300/80" />
                          <div className="h-1 w-4/5 rounded-full bg-slate-200" />
                        </div>

                        {/* Mini Task Card 2 */}
                        <div
                          className="flex flex-col gap-1 p-1.5"
                          style={{
                            backgroundColor: preset.cardBg,
                            border: `1px ${preset.cardBorderStyle} ${preset.cardBorder}`,
                            borderRadius: `${Math.min(preset.cardRadius, 8)}px`,
                          }}
                        >
                          <div className="flex items-center gap-1">
                            <span className="h-2 w-2 rounded-[2px] border border-slate-400" />
                            <div className="h-1 flex-1 rounded-full bg-slate-300/70" />
                          </div>
                          <div className="flex items-center gap-1">
                            <span className="h-2 w-2 rounded-[2px] border border-slate-400" />
                            <div className="h-1 w-3/4 rounded-full bg-slate-200" />
                          </div>
                        </div>

                        {isActive && (
                          <div className="absolute right-2 top-2 flex h-5 w-5 items-center justify-center rounded-full bg-[var(--accent)] text-white shadow">
                            <Check className="h-3 w-3" />
                          </div>
                        )}
                      </div>

                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <div className="truncate text-xs font-semibold text-slate-900 dark:text-white">
                            {preset.name}
                          </div>
                          <p className="mt-0.5 line-clamp-2 text-[11px] leading-snug text-slate-500">
                            {preset.subtitle}
                          </p>
                        </div>
                      </div>
                      <div className="mt-2 flex items-center justify-between text-[10px] text-slate-400">
                        <span>{preset.elementFont}</span>
                        <span>{preset.category || 'Stil'}</span>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {tab === 'layout' && (
            <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
              <div className="space-y-4 rounded-2xl border border-slate-200 p-4 dark:border-slate-700">
                <h3 className="font-display text-sm font-semibold">Seitenformat &amp; Struktur</h3>
                <div className="grid grid-cols-2 gap-3 text-xs">
                  <div>
                    <label className="mb-1 block font-medium text-slate-600 dark:text-slate-300">Ausrichtung</label>
                    <select
                      value={worksheet.orientation || 'portrait'}
                      onChange={(e) =>
                        onUpdateWorksheet((ws) => ({
                          ...ws,
                          orientation: e.target.value as 'portrait' | 'landscape',
                        }))
                      }
                      className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 dark:border-slate-700 dark:bg-slate-900"
                    >
                      <option value="portrait">DIN A4 Hochformat</option>
                      <option value="landscape">DIN A4 Querformat</option>
                    </select>
                  </div>
                  <div>
                    <label className="mb-1 block font-medium text-slate-600 dark:text-slate-300">Seitenränder</label>
                    <select
                      value={worksheet.marginsMm?.top ?? 12}
                      onChange={(e) => {
                        const m = Number(e.target.value);
                        onUpdateWorksheet((ws) => ({
                          ...ws,
                          marginsMm: { top: m, right: m, bottom: m, left: m },
                        }));
                      }}
                      className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 dark:border-slate-700 dark:bg-slate-900"
                    >
                      <option value={8}>Schmal (8 mm)</option>
                      <option value={12}>Standard (12 mm)</option>
                      <option value={16}>Komfort (16 mm)</option>
                      <option value={20}>Breit (20 mm)</option>
                    </select>
                  </div>
                  <div>
                    <label className="mb-1 block font-medium text-slate-600 dark:text-slate-300">Hintergrundmuster</label>
                    <select
                      value={worksheet.pagePattern || 'blank'}
                      onChange={(e) =>
                        onUpdateWorksheet((ws) => ({
                          ...ws,
                          pagePattern: e.target.value as WorksheetProject['pagePattern'],
                        }))
                      }
                      className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 dark:border-slate-700 dark:bg-slate-900"
                    >
                      <option value="blank">Reinweiß (Blanko)</option>
                      <option value="grid5">Kariert (5 mm)</option>
                      <option value="grid4">Kariert (4 mm)</option>
                      <option value="millimeter">Millimeterpapier</option>
                      <option value="lined">Liniert</option>
                      <option value="dots">Punktraster</option>
                    </select>
                  </div>
                  <div>
                    <label className="mb-1 block font-medium text-slate-600 dark:text-slate-300">Seitenrahmen</label>
                    <select
                      value={worksheet.pageBorderStyle || 'none'}
                      onChange={(e) =>
                        onUpdateWorksheet((ws) => ({
                          ...ws,
                          pageBorderStyle: e.target.value as WorksheetProject['pageBorderStyle'],
                        }))
                      }
                      className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 dark:border-slate-700 dark:bg-slate-900"
                    >
                      <option value="none">Kein Rahmen</option>
                      <option value="thin">Schlichte Linie</option>
                      <option value="double">Doppelrahmen (Prüfung)</option>
                      <option value="dashed">Gestrichelt / Schnittkante</option>
                      <option value="corners">Eckwinkel</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="mb-1.5 block text-xs font-medium text-slate-600 dark:text-slate-300">
                    Dezenter Seitenhintergrund
                  </label>
                  <div className="flex flex-wrap items-center gap-2">
                    {['#ffffff', '#f8fafc', '#fffdf7', '#f0f9ff', '#ecfdf5', '#fdfbf5', '#fdf2f8'].map((hex) => (
                      <button
                        key={hex}
                        type="button"
                        onClick={() => onUpdateWorksheet((ws) => ({ ...ws, pageBgColor: hex }))}
                        className={`h-7 w-7 rounded-lg border ${
                          (worksheet.pageBgColor || '#ffffff') === hex
                            ? 'ring-2 ring-[var(--accent)] border-[var(--accent)]'
                            : 'border-slate-300'
                        }`}
                        style={{ backgroundColor: hex }}
                        title={hex}
                      />
                    ))}
                    <input
                      type="color"
                      value={worksheet.pageBgColor || '#ffffff'}
                      onChange={(e) => onUpdateWorksheet((ws) => ({ ...ws, pageBgColor: e.target.value }))}
                      className="h-7 w-10 cursor-pointer rounded border border-slate-300"
                    />
                  </div>
                </div>
              </div>

              <div className="space-y-4 rounded-2xl border border-slate-200 p-4 dark:border-slate-700">
                <h3 className="font-display text-sm font-semibold">Kopf- &amp; Fußzeile, Seitenzahlen &amp; Druck</h3>
                <div className="space-y-3 text-xs">
                  <div>
                    <label className="mb-1 block font-medium text-slate-600 dark:text-slate-300">
                      Kopfzeile (Variablen: {'{{FACH}}'}, {'{{KLASSE}}'}, {'{{DATUM}}'}, {'{{PUNKTE}}'}, {'{{SEITE}}'})
                    </label>
                    <input
                      value={worksheet.headerText || ''}
                      onChange={(e) => onUpdateWorksheet((ws) => ({ ...ws, headerText: e.target.value }))}
                      placeholder="{{FACH}} · Klasse {{KLASSE}} · {{DATUM}}"
                      className="w-full rounded-xl border border-slate-200 px-3 py-2 dark:border-slate-700 dark:bg-slate-900"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block font-medium text-slate-600 dark:text-slate-300">
                      Fußzeile
                    </label>
                    <input
                      value={worksheet.footerText || ''}
                      onChange={(e) => onUpdateWorksheet((ws) => ({ ...ws, footerText: e.target.value }))}
                      placeholder="© Unterrichtsmaterial · Viel Erfolg!"
                      className="w-full rounded-xl border border-slate-200 px-3 py-2 dark:border-slate-700 dark:bg-slate-900"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block font-medium text-slate-600 dark:text-slate-300">
                      Wasserzeichen (optional)
                    </label>
                    <input
                      value={worksheet.watermarkText || ''}
                      onChange={(e) => onUpdateWorksheet((ws) => ({ ...ws, watermarkText: e.target.value }))}
                      placeholder="z. B. GRUPPE A, ENTWURF, MUSTER"
                      className="w-full rounded-xl border border-slate-200 px-3 py-2 dark:border-slate-700 dark:bg-slate-900"
                    />
                  </div>
                  <div className="grid grid-cols-1 gap-2 pt-1 sm:grid-cols-2">
                    <label className="flex items-center gap-2">
                      <input
                        type="checkbox"
                        checked={worksheet.showHeaderFooter !== false}
                        onChange={(e) =>
                          onUpdateWorksheet((ws) => ({ ...ws, showHeaderFooter: e.target.checked }))
                        }
                        className="rounded accent-[var(--accent)]"
                      />
                      Kopf- &amp; Fußzeile anzeigen
                    </label>
                    <label className="flex items-center gap-2">
                      <input
                        type="checkbox"
                        checked={worksheet.showPageNumbers !== false}
                        onChange={(e) =>
                          onUpdateWorksheet((ws) => ({ ...ws, showPageNumbers: e.target.checked }))
                        }
                        className="rounded accent-[var(--accent)]"
                      />
                      Seitenzahlen anzeigen
                    </label>
                    <label className="flex items-center gap-2">
                      <input
                        type="checkbox"
                        checked={worksheet.showPointsGlobal !== false}
                        onChange={(e) =>
                          onUpdateWorksheet((ws) => ({ ...ws, showPointsGlobal: e.target.checked }))
                        }
                        className="rounded accent-[var(--accent)]"
                      />
                      Punktefelder anzeigen
                    </label>
                    <label className="flex items-center gap-2">
                      <input
                        type="checkbox"
                        checked={Boolean(worksheet.grayscaleMode)}
                        onChange={(e) =>
                          onUpdateWorksheet((ws) => ({ ...ws, grayscaleMode: e.target.checked }))
                        }
                        className="rounded accent-[var(--accent)]"
                      />
                      Schwarz-Weiß-Druckmodus
                    </label>
                  </div>
                </div>
              </div>
            </div>
          )}

          {tab === 'typography' && (
            <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
              <div className="space-y-4 rounded-2xl border border-slate-200 p-5 lg:col-span-7 dark:border-slate-700">
                <h3 className="font-display text-sm font-semibold">
                  Einheitlicher Stil für alle Aufgabenbereiche
                </h3>
                <div className="grid grid-cols-2 gap-3 text-xs sm:grid-cols-3">
                  <div>
                    <label className="mb-1 block font-medium text-slate-600 dark:text-slate-300">Schriftart</label>
                    <select
                      value={bulkFont}
                      onChange={(e) => setBulkFont(e.target.value)}
                      className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 dark:border-slate-700 dark:bg-slate-900"
                    >
                      {FONT_OPTIONS.map((f) => (
                        <option key={f} value={f}>
                          {f}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="mb-1 block font-medium text-slate-600 dark:text-slate-300">
                      Schriftgröße ({bulkFontSize} px)
                    </label>
                    <input
                      type="range"
                      min={10}
                      max={18}
                      value={bulkFontSize}
                      onChange={(e) => setBulkFontSize(Number(e.target.value))}
                      className="mt-2 w-full accent-[var(--accent)]"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block font-medium text-slate-600 dark:text-slate-300">
                      Innenabstand ({bulkPadding} px)
                    </label>
                    <input
                      type="range"
                      min={4}
                      max={24}
                      value={bulkPadding}
                      onChange={(e) => setBulkPadding(Number(e.target.value))}
                      className="mt-2 w-full accent-[var(--accent)]"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block font-medium text-slate-600 dark:text-slate-300">Rahmenstil</label>
                    <select
                      value={bulkBorderStyle}
                      onChange={(e) =>
                        setBulkBorderStyle(e.target.value as 'solid' | 'dashed' | 'double' | 'none')
                      }
                      className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 dark:border-slate-700 dark:bg-slate-900"
                    >
                      <option value="solid">Durchgezogen</option>
                      <option value="dashed">Gestrichelt</option>
                      <option value="double">Doppelt</option>
                      <option value="none">Ohne Rahmen</option>
                    </select>
                  </div>
                  <div>
                    <label className="mb-1 block font-medium text-slate-600 dark:text-slate-300">
                      Rahmendicke ({bulkBorderWidth} px)
                    </label>
                    <input
                      type="range"
                      min={1}
                      max={4}
                      value={bulkBorderWidth}
                      onChange={(e) => setBulkBorderWidth(Number(e.target.value))}
                      className="mt-2 w-full accent-[var(--accent)]"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block font-medium text-slate-600 dark:text-slate-300">
                      Rundung ({bulkRadius} px)
                    </label>
                    <input
                      type="range"
                      min={0}
                      max={20}
                      value={bulkRadius}
                      onChange={(e) => setBulkRadius(Number(e.target.value))}
                      className="mt-2 w-full accent-[var(--accent)]"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-3 text-xs sm:grid-cols-3">
                  <div>
                    <label className="mb-1 block font-medium text-slate-600 dark:text-slate-300">Schriftfarbe</label>
                    <input
                      type="color"
                      value={bulkTextColor}
                      onChange={(e) => setBulkTextColor(e.target.value)}
                      className="h-9 w-full cursor-pointer rounded-lg border border-slate-200"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block font-medium text-slate-600 dark:text-slate-300">Flächenfarbe</label>
                    <input
                      type="color"
                      value={bulkCardBg}
                      onChange={(e) => setBulkCardBg(e.target.value)}
                      className="h-9 w-full cursor-pointer rounded-lg border border-slate-200"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block font-medium text-slate-600 dark:text-slate-300">Rahmenfarbe</label>
                    <input
                      type="color"
                      value={bulkBorderColor}
                      onChange={(e) => setBulkBorderColor(e.target.value)}
                      className="h-9 w-full cursor-pointer rounded-lg border border-slate-200"
                    />
                  </div>
                </div>

                <div className="flex flex-wrap gap-1.5">
                  {QUICK_SWATCHES.map((c) => (
                    <button
                      key={c}
                      type="button"
                      onClick={() => setBulkCardBg(c)}
                      className="h-6 w-6 rounded border border-slate-300"
                      style={{ backgroundColor: c }}
                      title={`Kartenfarbe ${c}`}
                    />
                  ))}
                </div>

                <label className="flex items-center gap-2 text-xs">
                  <input
                    type="checkbox"
                    checked={bulkShadow}
                    onChange={(e) => setBulkShadow(e.target.checked)}
                    className="rounded accent-[var(--accent)]"
                  />
                  Dezente Schattierung auf Aufgabenbereichen
                </label>

                <button
                  type="button"
                  onClick={applyTypographyToAll}
                  className="rounded-xl bg-[var(--accent)] px-4 py-2 text-xs font-semibold text-white hover:bg-[var(--accent-hover)]"
                >
                  Auf alle Aufgabenbereiche anwenden
                </button>
              </div>

              <div className="flex flex-col justify-center rounded-2xl border border-slate-200 bg-slate-50 p-6 lg:col-span-5 dark:border-slate-700 dark:bg-slate-900/50">
                <div className="mb-2 text-[11px] font-semibold uppercase tracking-wide text-slate-500">
                  Live-Vorschau Aufgabenkarte
                </div>
                <div
                  style={{
                    fontFamily: bulkFont,
                    fontSize: `${bulkFontSize}px`,
                    color: bulkTextColor,
                    backgroundColor: bulkCardBg,
                    border:
                      bulkBorderStyle === 'none'
                        ? 'none'
                        : `${bulkBorderWidth}px ${bulkBorderStyle} ${bulkBorderColor}`,
                    borderRadius: `${bulkRadius}px`,
                    padding: `${bulkPadding}px`,
                  }}
                  className={bulkShadow ? 'shadow-md' : ''}
                >
                  <div className="mb-1 flex items-center justify-between font-bold">
                    <span>Aufgabe 1 · Beispielvorschau</span>
                    <span className="text-[0.85em] opacity-75">4 Punkte</span>
                  </div>
                  <p className="opacity-90">
                    So sehen die Aufgabenbereiche auf deinem Arbeitsblatt mit den gewählten Schriftarten, Farben und Abständen aus.
                  </p>
                </div>
              </div>
            </div>
          )}

          {tab === 'elements' && (
            <div className="space-y-6">
              <div>
                <h3 className="mb-3 font-display text-sm font-semibold">
                  Gestaltungselemente &amp; Funktionsboxen (Klick zum Einfügen auf Seite {activePage})
                </h3>
                <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
                  {quickElements.map((item) => {
                    const Icon = item.icon;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => {
                          onInsertElement(item.build());
                          onClose();
                        }}
                        className="flex items-start gap-3 rounded-xl border border-slate-200 bg-white p-3 text-left transition-all hover:border-[var(--accent)] hover:bg-[var(--accent-soft)] dark:border-slate-700 dark:bg-slate-900"
                      >
                        <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-slate-100 text-[var(--accent)] dark:bg-slate-800">
                          <Icon className="h-4 w-4" />
                        </div>
                        <div className="min-w-0">
                          <div className="text-xs font-semibold text-slate-900 dark:text-white">
                            {item.label}
                          </div>
                          <div className="text-[11px] text-slate-500">{item.desc}</div>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                  <h3 className="font-display text-sm font-semibold">
                    Thematische Symbole &amp; Illustrationen ({SCHOOL_CLIPARTS.length})
                  </h3>
                  <div className="flex flex-wrap gap-1">
                    {clipartCategories.map((cat) => (
                      <button
                        key={cat}
                        type="button"
                        onClick={() => setClipartFilter(cat)}
                        className={`rounded-lg px-2.5 py-1 text-[11px] font-medium ${
                          clipartFilter === cat
                            ? 'bg-[var(--accent)] text-white'
                            : 'border border-slate-200 bg-white text-slate-600 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300'
                        }`}
                      >
                        {cat}
                      </button>
                    ))}
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-6">
                  {filteredCliparts.map((clip) => (
                    <button
                      key={clip.id}
                      type="button"
                      onClick={() => {
                        onInsertElement({
                          id: uid('wse'),
                          type: 'image',
                          page: activePage,
                          x: 60,
                          y: suggestedY,
                          width: 120,
                          height: 110,
                          title: clip.label,
                          content: clip.label,
                          imageUrl: clip.dataUrl,
                          imageFit: 'contain',
                          bgColor: 'transparent',
                          borderWidth: 0,
                          paddingPx: 4,
                        });
                        onClose();
                      }}
                      className="flex flex-col items-center gap-1.5 rounded-xl border border-slate-200 bg-white p-2.5 text-center transition-all hover:border-[var(--accent)] hover:shadow-sm dark:border-slate-700 dark:bg-slate-900"
                    >
                      <img src={clip.dataUrl} alt={clip.label} className="h-14 w-14 object-contain" />
                      <span className="line-clamp-1 text-[11px] font-medium text-slate-700 dark:text-slate-200">
                        {clip.label}
                      </span>
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
