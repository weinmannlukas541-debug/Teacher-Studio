import React, { useEffect, useRef, useState } from 'react';
import {
  Plus,
  Trash2,
  Play,
  Download,
  Type,
  Square,
  Circle,
  Image as ImageIcon,
  Table2,
  BarChart3,
  Sigma,
  LayoutGrid,
  ChevronLeft,
  ChevronRight,
  X,
  Copy,
  Presentation,
  BringToFront,
  SendToBack,
  Bold,
  Italic,
  AlignLeft,
  AlignCenter,
  AlignRight,
  Printer,
} from 'lucide-react';
import { MediaItem, PresentationElement, PresentationProject, PresentationSlide } from '../types/studio';
import { uid } from '../services/storage';
import { MathFormula } from '../components/MathFormula';
import { exportElementsToPdf, exportPresentationToPptx } from '../services/exportService';

interface PresentationStudioModuleProps {
  presentations: PresentationProject[];
  media: MediaItem[];
  selectedId?: string;
  onSelectId: (id: string) => void;
  onChangePresentations: (list: PresentationProject[]) => void;
  pendingInsert?: { kind: string; content: string; latex?: string; nonce: number } | null;
}

const SLIDE_BG_PRESETS = ['#ffffff', '#f8fafc', '#eff6ff', '#fefce8', '#f0fdf4', '#1e293b', '#0f172a'];

export const PresentationStudioModule: React.FC<PresentationStudioModuleProps> = ({
  presentations,
  media,
  selectedId,
  onSelectId,
  onChangePresentations,
  pendingInsert,
}) => {
  const activePres = presentations.find((p) => p.id === selectedId) || presentations[0];
  const [activeSlideIdx, setActiveSlideIdx] = useState(0);
  const [selectedElId, setSelectedElId] = useState<string | null>(null);
  const [editingElId, setEditingElId] = useState<string | null>(null);
  const [overviewMode, setOverviewMode] = useState(false);
  const [presenting, setPresenting] = useState(false);
  const [exportingPdf, setExportingPdf] = useState(false);

  const slideCanvasRef = useRef<HTMLDivElement | null>(null);
  const slideExportRefs = useRef<(HTMLDivElement | null)[]>([]);
  const imageUploadRef = useRef<HTMLInputElement | null>(null);

  const activeSlide = activePres?.slides[activeSlideIdx] || activePres?.slides[0];

  const updatePres = (updater: (p: PresentationProject) => PresentationProject) => {
    if (!activePres) return;
    const updated = updater({ ...activePres, updatedAt: new Date().toISOString() });
    onChangePresentations(presentations.map((p) => (p.id === activePres.id ? updated : p)));
  };

  const updateSlide = (updater: (s: PresentationSlide) => PresentationSlide) => {
    if (!activeSlide) return;
    updatePres((p) => ({
      ...p,
      slides: p.slides.map((s) => (s.id === activeSlide.id ? updater(s) : s)),
    }));
  };

  useEffect(() => {
    if (!pendingInsert || !activeSlide) return;
    const el: PresentationElement = {
      id: uid('pe'),
      type: pendingInsert.kind === 'latex' ? 'formula' : pendingInsert.kind === 'svgImage' ? 'image' : 'text',
      x: 120,
      y: 150,
      width: 360,
      height: pendingInsert.kind === 'svgImage' ? 240 : 110,
      content: pendingInsert.kind === 'exerciseText' ? pendingInsert.content : 'Formel',
      latex: pendingInsert.latex,
      imageUrl: pendingInsert.kind === 'svgImage' ? pendingInsert.content : undefined,
      fontSize: 20,
      textColor: '#0f172a',
    };
    updateSlide((s) => ({ ...s, elements: [...s.elements, el] }));
    setSelectedElId(el.id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pendingInsert?.nonce]);

  useEffect(() => {
    if (!presenting || !activePres) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'ArrowRight' || e.key === ' ') {
        setActiveSlideIdx((i) => Math.min(activePres.slides.length - 1, i + 1));
      } else if (e.key === 'ArrowLeft') {
        setActiveSlideIdx((i) => Math.max(0, i - 1));
      } else if (e.key === 'Escape') {
        setPresenting(false);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [presenting, activePres]);

  const createPresentation = () => {
    const pres: PresentationProject = {
      id: uid('pres'),
      title: 'Neue Präsentation',
      slides: [
        {
          id: uid('sl'),
          title: 'Titelfolie',
          background: '#ffffff',
          transition: 'fade',
          animation: 'stagger',
          notes: '',
          elements: [
            {
              id: uid('pe'),
              type: 'text',
              x: 80,
              y: 160,
              width: 800,
              height: 90,
              content: 'Titel der Präsentation',
              fontSize: 42,
              fontWeight: 'bold',
              textColor: '#0f172a',
              align: 'center',
            },
            {
              id: uid('pe'),
              type: 'text',
              x: 180,
              y: 265,
              width: 600,
              height: 50,
              content: 'Untertitel · Fach & Klasse',
              fontSize: 20,
              textColor: '#64748b',
              align: 'center',
            },
          ],
        },
      ],
      updatedAt: new Date().toISOString(),
    };
    onChangePresentations([pres, ...presentations]);
    onSelectId(pres.id);
    setActiveSlideIdx(0);
    setSelectedElId(pres.slides[0].elements[0].id);
  };

  const addSlide = () => {
    if (!activePres) return;
    const slide: PresentationSlide = {
      id: uid('sl'),
      title: `Folie ${activePres.slides.length + 1}`,
      background: activeSlide?.background || '#ffffff',
      transition: 'slide',
      animation: 'none',
      notes: '',
      elements: [
        {
          id: uid('pe'),
          type: 'text',
          x: 64,
          y: 48,
          width: 820,
          height: 60,
          content: 'Folienüberschrift',
          fontSize: 30,
          fontWeight: 'bold',
          textColor: activeSlide?.background === '#0f172a' || activeSlide?.background === '#1e293b' ? '#f8fafc' : '#0f172a',
        },
      ],
    };
    updatePres((p) => ({ ...p, slides: [...p.slides, slide] }));
    setActiveSlideIdx(activePres.slides.length);
  };

  const addElement = (type: PresentationElement['type'], shapeKind?: PresentationElement['shapeKind']) => {
    if (type === 'image') {
      imageUploadRef.current?.click();
      return;
    }
    const isDarkBg = activeSlide?.background === '#0f172a' || activeSlide?.background === '#1e293b';
    const el: PresentationElement = {
      id: uid('pe'),
      type,
      shapeKind,
      x: 100,
      y: 140,
      width: type === 'table' || type === 'chart' ? 420 : 320,
      height: type === 'table' || type === 'chart' ? 210 : 120,
      content:
        type === 'text'
          ? 'Neues Textfeld (Doppelklick zum Bearbeiten)'
          : type === 'shape'
          ? 'Kernbegriff / Hinweis'
          : type === 'formula'
          ? 'Wichtige Formel'
          : 'Element',
      bgColor: type === 'shape' ? '#eff6ff' : type === 'formula' ? '#f8fafc' : 'transparent',
      borderColor: '#3b82f6',
      borderWidth: type === 'shape' ? 2 : 0,
      borderRadius: shapeKind === 'circle' ? 9999 : 14,
      opacity: 1,
      textColor: type === 'text' && isDarkBg ? '#f8fafc' : '#0f172a',
      fontSize: 18,
      fontFamily: 'DM Sans',
      align: type === 'shape' ? 'center' : 'left',
      latex: type === 'formula' ? 'E = m \\cdot c^2' : undefined,
      tableData:
        type === 'table'
          ? [
              ['Merkmal', 'Wert A', 'Wert B'],
              ['Beispiel 1', '10', '20'],
              ['Beispiel 2', '15', '25'],
            ]
          : undefined,
      chartData:
        type === 'chart'
          ? [
              { label: 'Gruppe A', value: 65 },
              { label: 'Gruppe B', value: 82 },
              { label: 'Gruppe C', value: 48 },
            ]
          : undefined,
    };
    updateSlide((s) => ({ ...s, elements: [...s.elements, el] }));
    setSelectedElId(el.id);
  };

  const handleImageFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const el: PresentationElement = {
        id: uid('pe'),
        type: 'image',
        x: 160,
        y: 120,
        width: 340,
        height: 240,
        content: file.name,
        imageUrl: reader.result as string,
      };
      updateSlide((s) => ({ ...s, elements: [...s.elements, el] }));
      setSelectedElId(el.id);
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  const startDrag = (el: PresentationElement, mode: 'move' | 'resize', ev: React.MouseEvent) => {
    if (editingElId === el.id && mode === 'move') return;
    ev.stopPropagation();
    setSelectedElId(el.id);
    if (editingElId && editingElId !== el.id) setEditingElId(null);

    const sx = ev.clientX;
    const sy = ev.clientY;
    const ox = el.x;
    const oy = el.y;
    const ow = el.width;
    const oh = el.height;

    const onMove = (m: MouseEvent) => {
      const dx = m.clientX - sx;
      const dy = m.clientY - sy;
      updateSlide((s) => ({
        ...s,
        elements: s.elements.map((item) => {
          if (item.id !== el.id) return item;
          if (mode === 'move') {
            return {
              ...item,
              x: Math.max(0, Math.min(960 - item.width, Math.round(ox + dx))),
              y: Math.max(0, Math.min(540 - item.height, Math.round(oy + dy))),
            };
          }
          return {
            ...item,
            width: Math.max(80, Math.min(960 - item.x, Math.round(ow + dx))),
            height: Math.max(40, Math.min(540 - item.y, Math.round(oh + dy))),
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

  const selectedEl = activeSlide?.elements.find((e) => e.id === selectedElId) || null;

  const updateSelectedEl = (patch: Partial<PresentationElement>) => {
    if (!selectedEl) return;
    updateSlide((s) => ({
      ...s,
      elements: s.elements.map((item) => (item.id === selectedEl.id ? { ...item, ...patch } : item)),
    }));
  };

  const renderElementContent = (el: PresentationElement, editableMode = false) => {
    if (el.type === 'text') {
      if (editableMode && editingElId === el.id) {
        return (
          <textarea
            autoFocus
            value={el.content}
            onMouseDown={(e) => e.stopPropagation()}
            onClick={(e) => e.stopPropagation()}
            onBlur={() => setEditingElId(null)}
            onChange={(e) =>
              updateSlide((s) => ({
                ...s,
                elements: s.elements.map((item) => (item.id === el.id ? { ...item, content: e.target.value } : item)),
              }))
            }
            style={{
              color: el.textColor || '#0f172a',
              fontSize: `${el.fontSize || 20}px`,
              fontFamily: el.fontFamily || 'inherit',
              fontWeight: el.fontWeight || 'normal',
              fontStyle: el.fontStyle || 'normal',
              textAlign: el.align || 'left',
              backgroundColor: el.bgColor && el.bgColor !== 'transparent' ? el.bgColor : 'transparent',
            }}
            className="h-full w-full resize-none rounded p-1 leading-snug outline-none"
          />
        );
      }
      return (
        <div
          style={{
            color: el.textColor || '#0f172a',
            fontSize: `${el.fontSize || 20}px`,
            fontFamily: el.fontFamily || 'inherit',
            fontWeight: el.fontWeight || 'normal',
            fontStyle: el.fontStyle || 'normal',
            textAlign: el.align || 'left',
            backgroundColor: el.bgColor && el.bgColor !== 'transparent' ? el.bgColor : 'transparent',
            borderRadius: el.borderRadius ? `${el.borderRadius}px` : undefined,
            border: el.borderWidth ? `${el.borderWidth}px solid ${el.borderColor || '#3b82f6'}` : undefined,
            opacity: el.opacity ?? 1,
          }}
          className="h-full w-full whitespace-pre-wrap p-1 leading-snug"
        >
          {el.content}
        </div>
      );
    }
    if (el.type === 'shape') {
      return (
        <div
          style={{
            backgroundColor: el.bgColor || '#eff6ff',
            border: `${el.borderWidth ?? 2}px solid ${el.borderColor || '#3b82f6'}`,
            borderRadius: el.shapeKind === 'circle' ? '9999px' : `${el.borderRadius ?? 14}px`,
            color: el.textColor || '#0f172a',
            fontSize: `${el.fontSize || 16}px`,
            fontFamily: el.fontFamily || 'inherit',
            fontWeight: el.fontWeight || 'normal',
            fontStyle: el.fontStyle || 'normal',
            textAlign: el.align || 'center',
            opacity: el.opacity ?? 1,
          }}
          className="flex h-full w-full items-center justify-center whitespace-pre-wrap p-4"
        >
          {editableMode && editingElId === el.id ? (
            <textarea
              autoFocus
              value={el.content}
              onMouseDown={(e) => e.stopPropagation()}
              onClick={(e) => e.stopPropagation()}
              onBlur={() => setEditingElId(null)}
              onChange={(e) =>
                updateSlide((s) => ({
                  ...s,
                  elements: s.elements.map((item) => (item.id === el.id ? { ...item, content: e.target.value } : item)),
                }))
              }
              style={{ textAlign: el.align || 'center' }}
              className="h-full w-full resize-none bg-transparent outline-none"
            />
          ) : (
            el.content
          )}
        </div>
      );
    }
    if (el.type === 'formula') {
      return (
        <div
          style={{
            backgroundColor: el.bgColor || '#f8fafc',
            color: el.textColor || '#0f172a',
            borderRadius: `${el.borderRadius ?? 12}px`,
            opacity: el.opacity ?? 1,
          }}
          className="flex h-full w-full flex-col items-center justify-center border border-slate-300/60 p-3"
        >
          {el.content && <div className="mb-1 text-xs opacity-75">{el.content}</div>}
          <div className="text-xl">
            <MathFormula latex={el.latex || 'a^2+b^2=c^2'} displayMode />
          </div>
        </div>
      );
    }
    if (el.type === 'image' && el.imageUrl) {
      return (
        <img
          src={el.imageUrl}
          alt={el.content}
          style={{ borderRadius: el.borderRadius ? `${el.borderRadius}px` : undefined, opacity: el.opacity ?? 1 }}
          className="h-full w-full object-contain"
        />
      );
    }
    if (el.type === 'table' && el.tableData) {
      return (
        <table className="h-full w-full border-collapse bg-white text-xs text-slate-900">
          <tbody>
            {el.tableData.map((row, ri) => (
              <tr key={ri}>
                {row.map((cell, ci) => (
                  <td
                    key={ci}
                    className={`border border-slate-300 px-2 py-1 ${ri === 0 ? 'bg-slate-100 font-semibold' : ''}`}
                  >
                    {cell}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      );
    }
    if (el.type === 'chart' && el.chartData) {
      const maxV = Math.max(1, ...el.chartData.map((d) => d.value));
      return (
        <div className="flex h-full w-full flex-col rounded-xl border border-slate-200 bg-white p-3 text-slate-900">
          <div className="mb-2 text-xs font-semibold">{el.content || 'Diagramm'}</div>
          <div className="flex flex-1 items-end gap-4 border-b border-l border-slate-300 px-3 pt-2">
            {el.chartData.map((d, i) => (
              <div key={i} className="flex h-full flex-1 flex-col items-center justify-end gap-1">
                <div
                  style={{ height: `${Math.round((d.value / maxV) * 80)}%` }}
                  className="w-full rounded-t bg-[var(--accent)]"
                />
                <span className="text-[11px]">{d.label}</span>
              </div>
            ))}
          </div>
        </div>
      );
    }
    return null;
  };

  const handleExportAllSlidesPdf = async () => {
    if (!activePres) return;
    setSelectedElId(null);
    setEditingElId(null);
    setExportingPdf(true);
    await new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(() => resolve(undefined))));
    try {
      const validSlides = slideExportRefs.current
        .slice(0, activePres.slides.length)
        .filter((el): el is HTMLDivElement => Boolean(el));
      if (validSlides.length > 0) {
        await exportElementsToPdf(validSlides, activePres.title, 'landscape', 'a4');
      } else if (slideCanvasRef.current) {
        await exportElementsToPdf([slideCanvasRef.current], activePres.title, 'landscape', 'a4');
      }
    } finally {
      setExportingPdf(false);
    }
  };

  return (
    <div className="print-shell flex h-full overflow-hidden">
      {/* Left: Presentations & Slide Thumbnails */}
      <div className="no-print flex w-60 shrink-0 flex-col border-r border-slate-200 bg-white dark:border-slate-800 dark:bg-[#141720]">
        <div className="flex items-center justify-between border-b border-slate-200 px-4 py-3 dark:border-slate-800">
          <span className="font-display text-xs font-semibold">Präsentationen ({presentations.length})</span>
          <button
            onClick={createPresentation}
            className="flex items-center gap-1 rounded-lg bg-[var(--accent)] px-2.5 py-1.5 text-xs font-medium text-white"
          >
            <Plus className="h-3.5 w-3.5" /> Neu
          </button>
        </div>
        <div className="max-h-36 space-y-1 overflow-y-auto border-b border-slate-200 p-2 dark:border-slate-800">
          {presentations.length === 0 && (
            <p className="p-2 text-center text-[11px] text-slate-500">Noch keine Präsentation.</p>
          )}
          {presentations.map((p) => (
            <div
              key={p.id}
              onClick={() => {
                onSelectId(p.id);
                setActiveSlideIdx(0);
                setSelectedElId(null);
              }}
              className={`group flex cursor-pointer items-center justify-between rounded-lg px-2.5 py-1.5 text-xs ${
                p.id === activePres?.id
                  ? 'bg-[var(--accent-soft)] font-semibold text-[var(--accent)]'
                  : 'text-slate-700 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800'
              }`}
            >
              <span className="truncate">{p.title}</span>
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  const rem = presentations.filter((x) => x.id !== p.id);
                  onChangePresentations(rem);
                  if (rem[0]) onSelectId(rem[0].id);
                }}
                className="hidden text-slate-400 hover:text-red-600 group-hover:block"
              >
                <Trash2 className="h-3 w-3" />
              </button>
            </div>
          ))}
        </div>

        {activePres && (
          <div className="flex flex-1 flex-col overflow-hidden">
            <div className="flex items-center justify-between px-3 py-2">
              <span className="text-xs font-semibold text-slate-500">Folien ({activePres.slides.length})</span>
              <button onClick={addSlide} className="text-xs font-medium text-[var(--accent)] hover:underline">
                + Folie
              </button>
            </div>
            <div className="flex-1 space-y-2 overflow-y-auto px-3 pb-3">
              {activePres.slides.map((sl, idx) => (
                <div
                  key={sl.id}
                  onClick={() => {
                    setActiveSlideIdx(idx);
                    setOverviewMode(false);
                    setSelectedElId(null);
                  }}
                  className={`group relative cursor-pointer rounded-xl border p-2 transition-all ${
                    idx === activeSlideIdx
                      ? 'border-[var(--accent)] ring-2 ring-[var(--accent)]/20'
                      : 'border-slate-200 hover:border-slate-300 dark:border-slate-800'
                  }`}
                >
                  <div className="mb-1 flex items-center justify-between text-[11px] font-medium">
                    <span className="truncate">{idx + 1}. {sl.title}</span>
                    {activePres.slides.length > 1 && (
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          updatePres((p) => ({
                            ...p,
                            slides: p.slides.filter((_, i) => i !== idx),
                          }));
                          setActiveSlideIdx(Math.max(0, activeSlideIdx - 1));
                        }}
                        className="hidden text-red-500 group-hover:block"
                      >
                        <Trash2 className="h-3 w-3" />
                      </button>
                    )}
                  </div>
                  <div
                    style={{ backgroundColor: sl.background }}
                    className="h-14 w-full rounded border border-slate-200/70"
                  />
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Main Slide Studio */}
      {activePres && activeSlide ? (
        <div className="print-shell flex flex-1 flex-col overflow-hidden">
          <div className="no-print flex flex-wrap items-center gap-1.5 border-b border-slate-200 bg-white px-4 py-2 dark:border-slate-800 dark:bg-[#141720]">
            <input
              value={activePres.title}
              onChange={(e) => updatePres((p) => ({ ...p, title: e.target.value }))}
              className="mr-2 w-44 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs font-semibold dark:border-slate-700 dark:bg-slate-900 dark:text-white"
            />
            <button onClick={() => addElement('text')} className="flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1 text-xs hover:bg-slate-50 dark:border-slate-700">
              <Type className="h-3.5 w-3.5" /> Text
            </button>
            <button onClick={() => addElement('shape', 'rect')} className="flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1 text-xs hover:bg-slate-50 dark:border-slate-700">
              <Square className="h-3.5 w-3.5" /> Form
            </button>
            <button onClick={() => addElement('shape', 'circle')} className="flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1 text-xs hover:bg-slate-50 dark:border-slate-700">
              <Circle className="h-3.5 w-3.5" /> Kreis
            </button>
            <button onClick={() => addElement('formula')} className="flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1 text-xs hover:bg-slate-50 dark:border-slate-700">
              <Sigma className="h-3.5 w-3.5" /> Formel
            </button>
            <button onClick={() => addElement('table')} className="flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1 text-xs hover:bg-slate-50 dark:border-slate-700">
              <Table2 className="h-3.5 w-3.5" /> Tabelle
            </button>
            <button onClick={() => addElement('chart')} className="flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1 text-xs hover:bg-slate-50 dark:border-slate-700">
              <BarChart3 className="h-3.5 w-3.5" /> Diagramm
            </button>
            <button onClick={() => addElement('image')} className="flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1 text-xs hover:bg-slate-50 dark:border-slate-700">
              <ImageIcon className="h-3.5 w-3.5" /> Bild
            </button>
            <input ref={imageUploadRef} type="file" accept="image/*" onChange={handleImageFile} className="hidden" />

            <div className="ml-auto flex items-center gap-1.5">
              <button
                onClick={() => setOverviewMode((v) => !v)}
                className="flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1 text-xs font-medium hover:bg-slate-50 dark:border-slate-700"
              >
                <LayoutGrid className="h-3.5 w-3.5" /> Übersicht
              </button>
              <button
                onClick={() => setPresenting(true)}
                className="flex items-center gap-1 rounded-lg bg-slate-900 px-3 py-1 text-xs font-medium text-white hover:bg-slate-800 dark:bg-white dark:text-slate-900"
              >
                <Play className="h-3.5 w-3.5" /> Präsentieren
              </button>
              <button
                onClick={() => exportPresentationToPptx(activePres.slides, activePres.title, activePres.title)}
                className="rounded-lg border border-slate-200 px-2.5 py-1 text-xs font-medium hover:bg-slate-50 dark:border-slate-700"
              >
                PPTX
              </button>
              <button
                onClick={handleExportAllSlidesPdf}
                disabled={exportingPdf}
                className="flex items-center gap-1 rounded-lg bg-[var(--accent)] px-3 py-1 text-xs font-medium text-white disabled:opacity-60"
              >
                <Download className="h-3.5 w-3.5" /> {exportingPdf ? 'Export…' : 'PDF'}
              </button>
              <button
                onClick={() => {
                  setSelectedElId(null);
                  setEditingElId(null);
                  requestAnimationFrame(() => window.print());
                }}
                className="rounded-lg border border-slate-200 p-1 text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200"
                title="Drucken"
              >
                <Printer className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>

          <div className="print-shell flex flex-1 overflow-hidden">
            {overviewMode ? (
              <div className="flex-1 overflow-y-auto bg-[#e9ecf2] p-8 dark:bg-[#0b0d12]">
                <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
                  {activePres.slides.map((sl, idx) => (
                    <div
                      key={sl.id}
                      onClick={() => {
                        setActiveSlideIdx(idx);
                        setOverviewMode(false);
                      }}
                      className="cursor-pointer rounded-2xl border border-slate-200 bg-white p-3 shadow-sm hover:border-[var(--accent)] dark:border-slate-800 dark:bg-[#141720]"
                    >
                      <div className="mb-2 text-xs font-semibold">
                        Folie {idx + 1}: {sl.title}
                      </div>
                      <div
                        style={{ backgroundColor: sl.background }}
                        className="relative h-40 w-full overflow-hidden rounded-lg border border-slate-200"
                      >
                        <div className="p-3 text-xs text-slate-600">{sl.elements.length} Elemente · Übergang: {sl.transition}</div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ) : (
              <div
                onClick={(e) => {
                  if (e.target === e.currentTarget) {
                    setSelectedElId(null);
                    setEditingElId(null);
                  }
                }}
                className="no-print flex flex-1 flex-col items-center justify-center overflow-auto bg-[#e9ecf2] p-8 dark:bg-[#0b0d12]"
              >
                <div
                  ref={slideCanvasRef}
                  onClick={(e) => {
                    if (e.target === e.currentTarget) {
                      setSelectedElId(null);
                      setEditingElId(null);
                    }
                  }}
                  style={{ width: '960px', height: '540px', backgroundColor: activeSlide.background }}
                  className="print-clean relative shrink-0 overflow-hidden rounded-xl shadow-2xl"
                >
                  {activeSlide.elements.map((el) => {
                    const isSel = selectedElId === el.id;
                    return (
                      <div
                        key={el.id}
                        onMouseDown={(e) => startDrag(el, 'move', e)}
                        onClick={(e) => {
                          e.stopPropagation();
                          setSelectedElId(el.id);
                        }}
                        onDoubleClick={(e) => {
                          e.stopPropagation();
                          setSelectedElId(el.id);
                          if (el.type === 'text' || el.type === 'shape') setEditingElId(el.id);
                        }}
                        style={{
                          left: `${el.x}px`,
                          top: `${el.y}px`,
                          width: `${el.width}px`,
                          height: `${el.height}px`,
                        }}
                        className={`print-clean absolute cursor-move select-none ${
                          isSel ? 'ring-2 ring-[var(--accent)]' : 'hover:ring-1 hover:ring-slate-400/50'
                        }`}
                      >
                        {renderElementContent(el, true)}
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
                </div>

                {/* Speaker Notes */}
                <div className="no-print mt-4 w-[960px] rounded-xl border border-slate-200 bg-white p-3 dark:border-slate-800 dark:bg-[#141720]">
                  <label className="mb-1 block text-[11px] font-medium text-slate-500">Vortragsnotizen zu Folie {activeSlideIdx + 1}</label>
                  <textarea
                    rows={2}
                    value={activeSlide.notes}
                    onChange={(e) => updateSlide((s) => ({ ...s, notes: e.target.value }))}
                    placeholder="Notizen für den Unterrichtsvortrag…"
                    className="w-full resize-none bg-transparent text-xs text-slate-800 outline-none dark:text-slate-200"
                  />
                </div>
              </div>
            )}

            {/* Right Slide & Element Inspector */}
            <div className="no-print w-80 shrink-0 space-y-5 overflow-y-auto border-l border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-[#141720]">
              <div className="space-y-3 border-b border-slate-200 pb-4 dark:border-slate-800">
                <h3 className="font-display text-xs font-semibold">Folieneinstellungen</h3>
                <div>
                  <label className="mb-1 block text-[11px] text-slate-500">Folientitel</label>
                  <input
                    value={activeSlide.title}
                    onChange={(e) => updateSlide((s) => ({ ...s, title: e.target.value }))}
                    className="w-full rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs dark:border-slate-700 dark:bg-slate-900 dark:text-white"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-[11px] text-slate-500">Hintergrundfarbe &amp; Vorlagen</label>
                  <div className="flex items-center gap-1.5">
                    <input
                      type="color"
                      value={activeSlide.background}
                      onChange={(e) => updateSlide((s) => ({ ...s, background: e.target.value }))}
                      className="h-7 w-9 cursor-pointer rounded border border-slate-200"
                    />
                    {SLIDE_BG_PRESETS.map((hex) => (
                      <button
                        key={hex}
                        type="button"
                        onClick={() => updateSlide((s) => ({ ...s, background: hex }))}
                        style={{ backgroundColor: hex }}
                        className={`h-6 w-6 rounded-full border ${
                          activeSlide.background.toLowerCase() === hex ? 'border-[var(--accent)] ring-2 ring-[var(--accent)]/30' : 'border-slate-300'
                        }`}
                        title={hex}
                      />
                    ))}
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="mb-1 block text-[11px] text-slate-500">Übergang</label>
                    <select
                      value={activeSlide.transition}
                      onChange={(e) => updateSlide((s) => ({ ...s, transition: e.target.value as PresentationSlide['transition'] }))}
                      className="w-full rounded-lg border border-slate-200 bg-white px-2 py-1.5 text-xs dark:border-slate-700 dark:bg-slate-900"
                    >
                      <option value="none">Keiner</option>
                      <option value="fade">Überblenden</option>
                      <option value="slide">Schieben</option>
                      <option value="zoom">Zoom</option>
                    </select>
                  </div>
                  <div>
                    <label className="mb-1 block text-[11px] text-slate-500">Animation</label>
                    <select
                      value={activeSlide.animation}
                      onChange={(e) => updateSlide((s) => ({ ...s, animation: e.target.value as PresentationSlide['animation'] }))}
                      className="w-full rounded-lg border border-slate-200 bg-white px-2 py-1.5 text-xs dark:border-slate-700 dark:bg-slate-900"
                    >
                      <option value="none">Keine</option>
                      <option value="stagger">Gestaffelt</option>
                      <option value="pop">Hervorheben</option>
                    </select>
                  </div>
                </div>
                {media.length > 0 && (
                  <div>
                    <label className="mb-1 block text-[11px] text-slate-500">Bild aus Mediathek einfügen</label>
                    <div className="grid grid-cols-3 gap-1">
                      {media.slice(0, 6).map((m) => (
                        <button
                          key={m.id}
                          onClick={() =>
                            updateSlide((s) => ({
                              ...s,
                              elements: [
                                ...s.elements,
                                { id: uid('pe'), type: 'image', x: 160, y: 120, width: 280, height: 200, content: m.name, imageUrl: m.dataUrl },
                              ],
                            }))
                          }
                          className="overflow-hidden rounded border border-slate-200 p-0.5"
                        >
                          <img src={m.dataUrl} alt={m.name} className="h-10 w-full object-cover" />
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              {selectedEl ? (
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <h3 className="font-display text-xs font-semibold">Element bearbeiten</h3>
                    <div className="flex gap-1">
                      <button
                        onClick={() =>
                          updateSlide((s) => ({
                            ...s,
                            elements: [...s.elements.filter((x) => x.id !== selectedEl.id), selectedEl],
                          }))
                        }
                        className="rounded p-1 hover:bg-slate-100 dark:hover:bg-slate-800"
                        title="In den Vordergrund"
                      >
                        <BringToFront className="h-3.5 w-3.5" />
                      </button>
                      <button
                        onClick={() =>
                          updateSlide((s) => ({
                            ...s,
                            elements: [selectedEl, ...s.elements.filter((x) => x.id !== selectedEl.id)],
                          }))
                        }
                        className="rounded p-1 hover:bg-slate-100 dark:hover:bg-slate-800"
                        title="In den Hintergrund"
                      >
                        <SendToBack className="h-3.5 w-3.5" />
                      </button>
                      <button
                        onClick={() => {
                          const clone = {
                            ...JSON.parse(JSON.stringify(selectedEl)),
                            id: uid('pe'),
                            x: Math.min(820, selectedEl.x + 20),
                            y: Math.min(440, selectedEl.y + 20),
                          };
                          updateSlide((s) => ({ ...s, elements: [...s.elements, clone] }));
                          setSelectedElId(clone.id);
                        }}
                        className="rounded p-1 hover:bg-slate-100 dark:hover:bg-slate-800"
                        title="Duplizieren"
                      >
                        <Copy className="h-3.5 w-3.5" />
                      </button>
                      <button
                        onClick={() => {
                          updateSlide((s) => ({ ...s, elements: s.elements.filter((e) => e.id !== selectedEl.id) }));
                          setSelectedElId(null);
                        }}
                        className="rounded p-1 text-red-500 hover:bg-red-50"
                        title="Löschen"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>

                  {selectedEl.type !== 'image' && (
                    <div>
                      <label className="mb-1 block text-[11px] text-slate-500">Inhalt / Titel</label>
                      <textarea
                        rows={3}
                        value={selectedEl.content}
                        onChange={(e) => updateSelectedEl({ content: e.target.value })}
                        className="w-full rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs dark:border-slate-700 dark:bg-slate-900 dark:text-white"
                      />
                    </div>
                  )}

                  {selectedEl.type === 'formula' && (
                    <div>
                      <label className="mb-1 block text-[11px] text-slate-500">LaTeX-Formel</label>
                      <input
                        value={selectedEl.latex || ''}
                        onChange={(e) => updateSelectedEl({ latex: e.target.value })}
                        className="font-mono-tabular w-full rounded-lg border border-slate-200 px-2 py-1 text-xs dark:border-slate-700 dark:bg-slate-900"
                      />
                    </div>
                  )}

                  {selectedEl.type === 'table' && selectedEl.tableData && (
                    <div>
                      <label className="mb-1 block text-[11px] text-slate-500">Tabellendaten (Komma-getrennt)</label>
                      <textarea
                        rows={4}
                        value={selectedEl.tableData.map((r) => r.join(', ')).join('\n')}
                        onChange={(e) =>
                          updateSelectedEl({
                            tableData: e.target.value.split('\n').map((row) => row.split(',').map((c) => c.trim())),
                          })
                        }
                        className="font-mono-tabular w-full rounded-lg border border-slate-200 px-2 py-1 text-xs dark:border-slate-700 dark:bg-slate-900"
                      />
                    </div>
                  )}

                  {selectedEl.type === 'chart' && selectedEl.chartData && (
                    <div className="space-y-1.5">
                      <label className="block text-[11px] text-slate-500">Diagrammdaten</label>
                      {selectedEl.chartData.map((d, ci) => (
                        <div key={ci} className="flex gap-1.5">
                          <input
                            value={d.label}
                            onChange={(e) =>
                              updateSelectedEl({
                                chartData: selectedEl.chartData!.map((x, idx) =>
                                  idx === ci ? { ...x, label: e.target.value } : x
                                ),
                              })
                            }
                            className="flex-1 rounded border border-slate-200 px-2 py-1 text-xs dark:border-slate-700 dark:bg-slate-900"
                          />
                          <input
                            type="number"
                            value={d.value}
                            onChange={(e) =>
                              updateSelectedEl({
                                chartData: selectedEl.chartData!.map((x, idx) =>
                                  idx === ci ? { ...x, value: Number(e.target.value) || 0 } : x
                                ),
                              })
                            }
                            className="w-16 rounded border border-slate-200 px-2 py-1 text-xs dark:border-slate-700 dark:bg-slate-900"
                          />
                        </div>
                      ))}
                    </div>
                  )}

                  {/* Typography controls */}
                  <div className="space-y-2 border-t border-slate-100 pt-3 dark:border-slate-800">
                    <div className="flex items-center gap-1">
                      <select
                        value={selectedEl.fontFamily || 'DM Sans'}
                        onChange={(e) => updateSelectedEl({ fontFamily: e.target.value })}
                        className="flex-1 rounded border border-slate-200 bg-white px-2 py-1 text-xs dark:border-slate-700 dark:bg-slate-900"
                      >
                        <option value="DM Sans">DM Sans</option>
                        <option value="Plus Jakarta Sans">Plus Jakarta</option>
                        <option value="Georgia">Georgia</option>
                        <option value="JetBrains Mono">Mono</option>
                      </select>
                      <input
                        type="number"
                        min={10}
                        max={72}
                        value={selectedEl.fontSize || 18}
                        onChange={(e) => updateSelectedEl({ fontSize: Number(e.target.value) || 16 })}
                        className="w-14 rounded border border-slate-200 px-2 py-1 text-xs dark:border-slate-700 dark:bg-slate-900"
                      />
                    </div>
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => updateSelectedEl({ fontWeight: selectedEl.fontWeight === 'bold' ? 'normal' : 'bold' })}
                        className={`rounded border p-1.5 ${
                          selectedEl.fontWeight === 'bold' ? 'border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent)]' : 'border-slate-200 dark:border-slate-700'
                        }`}
                      >
                        <Bold className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => updateSelectedEl({ fontStyle: selectedEl.fontStyle === 'italic' ? 'normal' : 'italic' })}
                        className={`rounded border p-1.5 ${
                          selectedEl.fontStyle === 'italic' ? 'border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent)]' : 'border-slate-200 dark:border-slate-700'
                        }`}
                      >
                        <Italic className="h-3.5 w-3.5" />
                      </button>
                      {(['left', 'center', 'right'] as const).map((al) => {
                        const Icon = al === 'left' ? AlignLeft : al === 'center' ? AlignCenter : AlignRight;
                        return (
                          <button
                            key={al}
                            type="button"
                            onClick={() => updateSelectedEl({ align: al })}
                            className={`rounded border p-1.5 ${
                              (selectedEl.align || 'left') === al ? 'border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent)]' : 'border-slate-200 dark:border-slate-700'
                            }`}
                          >
                            <Icon className="h-3.5 w-3.5" />
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Colors & Borders */}
                  <div className="grid grid-cols-3 gap-2 border-t border-slate-100 pt-3 dark:border-slate-800">
                    <div>
                      <label className="mb-1 block text-[11px] text-slate-500">Textfarbe</label>
                      <input
                        type="color"
                        value={selectedEl.textColor || '#0f172a'}
                        onChange={(e) => updateSelectedEl({ textColor: e.target.value })}
                        className="h-7 w-full rounded border border-slate-200"
                      />
                    </div>
                    <div>
                      <label className="mb-1 block text-[11px] text-slate-500">Füllung</label>
                      <input
                        type="color"
                        value={selectedEl.bgColor && selectedEl.bgColor !== 'transparent' ? selectedEl.bgColor : '#eff6ff'}
                        onChange={(e) => updateSelectedEl({ bgColor: e.target.value })}
                        className="h-7 w-full rounded border border-slate-200"
                      />
                    </div>
                    <div>
                      <label className="mb-1 block text-[11px] text-slate-500">Rahmen</label>
                      <input
                        type="color"
                        value={selectedEl.borderColor || '#3b82f6'}
                        onChange={(e) => updateSelectedEl({ borderColor: e.target.value })}
                        className="h-7 w-full rounded border border-slate-200"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-3 gap-2">
                    <div>
                      <label className="mb-1 block text-[11px] text-slate-500">Rahmen px</label>
                      <input
                        type="number"
                        min={0}
                        max={8}
                        value={selectedEl.borderWidth ?? 0}
                        onChange={(e) => updateSelectedEl({ borderWidth: Number(e.target.value) || 0 })}
                        className="w-full rounded border border-slate-200 px-2 py-1 text-xs dark:border-slate-700 dark:bg-slate-900"
                      />
                    </div>
                    <div>
                      <label className="mb-1 block text-[11px] text-slate-500">Radius</label>
                      <input
                        type="number"
                        min={0}
                        max={48}
                        value={selectedEl.borderRadius ?? 0}
                        onChange={(e) => updateSelectedEl({ borderRadius: Number(e.target.value) || 0 })}
                        className="w-full rounded border border-slate-200 px-2 py-1 text-xs dark:border-slate-700 dark:bg-slate-900"
                      />
                    </div>
                    <div>
                      <label className="mb-1 block text-[11px] text-slate-500">Deckkraft %</label>
                      <input
                        type="number"
                        min={10}
                        max={100}
                        value={Math.round((selectedEl.opacity ?? 1) * 100)}
                        onChange={(e) => updateSelectedEl({ opacity: Math.max(0.1, Math.min(1, Number(e.target.value) / 100)) })}
                        className="w-full rounded border border-slate-200 px-2 py-1 text-xs dark:border-slate-700 dark:bg-slate-900"
                      />
                    </div>
                  </div>

                  {/* Position & Size */}
                  <div className="grid grid-cols-4 gap-1.5 border-t border-slate-100 pt-3 dark:border-slate-800">
                    <div>
                      <label className="block text-[10px] text-slate-400">X</label>
                      <input
                        type="number"
                        value={Math.round(selectedEl.x)}
                        onChange={(e) => updateSelectedEl({ x: Number(e.target.value) || 0 })}
                        className="font-mono-tabular w-full rounded border border-slate-200 px-1.5 py-1 text-[11px] dark:border-slate-700 dark:bg-slate-900"
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] text-slate-400">Y</label>
                      <input
                        type="number"
                        value={Math.round(selectedEl.y)}
                        onChange={(e) => updateSelectedEl({ y: Number(e.target.value) || 0 })}
                        className="font-mono-tabular w-full rounded border border-slate-200 px-1.5 py-1 text-[11px] dark:border-slate-700 dark:bg-slate-900"
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] text-slate-400">B</label>
                      <input
                        type="number"
                        value={Math.round(selectedEl.width)}
                        onChange={(e) => updateSelectedEl({ width: Math.max(40, Number(e.target.value) || 80) })}
                        className="font-mono-tabular w-full rounded border border-slate-200 px-1.5 py-1 text-[11px] dark:border-slate-700 dark:bg-slate-900"
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] text-slate-400">H</label>
                      <input
                        type="number"
                        value={Math.round(selectedEl.height)}
                        onChange={(e) => updateSelectedEl({ height: Math.max(30, Number(e.target.value) || 40) })}
                        className="font-mono-tabular w-full rounded border border-slate-200 px-1.5 py-1 text-[11px] dark:border-slate-700 dark:bg-slate-900"
                      />
                    </div>
                  </div>
                </div>
              ) : (
                <div className="rounded-xl border border-dashed border-slate-200 p-4 text-center text-xs text-slate-500 dark:border-slate-800">
                  Klicken Sie ein Element auf der Folie an, um Text, Farben, Schrift oder Position zu bearbeiten. Doppelklick bearbeitet Text direkt.
                </div>
              )}
            </div>
          </div>
        </div>
      ) : (
        <div className="flex flex-1 items-center justify-center p-8">
          <div className="max-w-md rounded-2xl border border-dashed border-slate-300 bg-white p-8 text-center dark:border-slate-700 dark:bg-[#141720]">
            <Presentation className="mx-auto mb-3 h-9 w-9 text-[var(--accent)]" />
            <h3 className="font-display text-base font-semibold text-slate-900 dark:text-white">
              Noch keine Präsentation erstellt
            </h3>
            <p className="mt-1.5 text-xs text-slate-500">
              Gestalten Sie Unterrichtsfolien mit Textfeldern, Formen, Formeln, Tabellen, Diagrammen und direktem Vollbild-Präsentationsmodus.
            </p>
            <button
              onClick={createPresentation}
              className="mt-5 inline-flex items-center gap-1.5 rounded-xl bg-[var(--accent)] px-4 py-2 text-xs font-medium text-white hover:bg-[var(--accent-hover)]"
            >
              <Plus className="h-4 w-4" /> Neue Präsentation erstellen
            </button>
          </div>
        </div>
      )}

      {/* Fullscreen Presentation Mode */}
      {presenting && activePres && activeSlide && (
        <div className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-black p-6">
          <button
            onClick={() => setPresenting(false)}
            className="absolute right-6 top-6 rounded-full bg-white/15 p-2 text-white hover:bg-white/25"
          >
            <X className="h-5 w-5" />
          </button>
          <div
            style={{ width: '960px', height: '540px', backgroundColor: activeSlide.background }}
            className="relative max-h-[82vh] max-w-[92vw] overflow-hidden rounded-xl shadow-2xl transition-all duration-300"
          >
            {activeSlide.elements.map((el) => (
              <div
                key={el.id}
                style={{ left: `${el.x}px`, top: `${el.y}px`, width: `${el.width}px`, height: `${el.height}px` }}
                className="absolute"
              >
                {renderElementContent(el, false)}
              </div>
            ))}
          </div>
          <div className="mt-5 flex items-center gap-4 text-sm text-white">
            <button
              onClick={() => setActiveSlideIdx((i) => Math.max(0, i - 1))}
              disabled={activeSlideIdx === 0}
              className="rounded-lg bg-white/15 p-2 hover:bg-white/25 disabled:opacity-40"
            >
              <ChevronLeft className="h-5 w-5" />
            </button>
            <span className="font-mono-tabular">
              Folie {activeSlideIdx + 1} / {activePres.slides.length}
            </span>
            <button
              onClick={() => setActiveSlideIdx((i) => Math.min(activePres.slides.length - 1, i + 1))}
              disabled={activeSlideIdx === activePres.slides.length - 1}
              className="rounded-lg bg-white/15 p-2 hover:bg-white/25 disabled:opacity-40"
            >
              <ChevronRight className="h-5 w-5" />
            </button>
          </div>
        </div>
      )}
      {/* Print-Only & Offscreen PDF Export Deck for All Slides */}
      {activePres && (
        <div
          className={
            exportingPdf
              ? 'pointer-events-none fixed -left-[9999px] top-0 z-[-1]'
              : 'hidden print:block'
          }
        >
          {activePres.slides.map((sl, idx) => (
            <div
              key={sl.id}
              ref={(el) => {
                slideExportRefs.current[idx] = el;
              }}
              style={{ width: '960px', height: '540px', backgroundColor: sl.background }}
              className="print-only-slide relative overflow-hidden"
            >
              {sl.elements.map((el) => (
                <div
                  key={el.id}
                  style={{ left: `${el.x}px`, top: `${el.y}px`, width: `${el.width}px`, height: `${el.height}px` }}
                  className="absolute"
                >
                  {renderElementContent(el, false)}
                </div>
              ))}
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
