import React, { useEffect, useMemo, useRef, useState } from 'react';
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
  Sparkles,
  Palette,
  ArrowUp,
  ArrowDown,
  StickyNote,
  Crosshair,
  RotateCcw,
  ArrowLeft,
} from 'lucide-react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import {
  MediaItem,
  PresentationAnimationEffect,
  PresentationElement,
  PresentationProject,
  PresentationSlide,
  PresentationTransitionType,
} from '../types/studio';
import { uid } from '../services/storage';
import { MathFormula } from '../components/MathFormula';
import { exportElementsToPdf, exportPresentationToPptx } from '../services/exportService';
import {
  buildSlideFromLayout,
  getSlidePatternCss,
  PRESENTATION_THEMES,
  PresentationTheme,
  SlideLayoutKind,
} from '../data/presentationDesigns';

interface PresentationStudioModuleProps {
  presentations: PresentationProject[];
  media: MediaItem[];
  selectedId?: string;
  onSelectId: (id: string) => void;
  onChangePresentations: (list: PresentationProject[]) => void;
  pendingInsert?: { kind: string; content: string; latex?: string; nonce: number } | null;
}

const SLIDE_BG_PRESETS = ['#ffffff', '#f8fafc', '#eff6ff', '#fefce8', '#f0fdf4', '#1e293b', '#0f172a', '#14332b'];

const GRADIENT_PRESETS = [
  { id: 'none', label: 'Einfarbig', css: '' },
  { id: 'ocean', label: 'Ozean-Blau', css: 'linear-gradient(135deg, #0f172a 0%, #1e3a8a 100%)' },
  { id: 'emerald', label: 'Tafelgrün', css: 'linear-gradient(155deg, #14332b 0%, #064e3b 100%)' },
  { id: 'sunset', label: 'Warm Pfirsich', css: 'linear-gradient(135deg, #fff7ed 0%, #fed7aa 100%)' },
  { id: 'mint', label: 'Frisch Salbei', css: 'linear-gradient(135deg, #f0fdf4 0%, #dcfce7 100%)' },
  { id: 'slate', label: 'Kühl Silber', css: 'linear-gradient(135deg, #f8fafc 0%, #e2e8f0 100%)' },
];

function isColorDark(hex?: string): boolean {
  if (!hex || !hex.startsWith('#')) return false;
  const clean = hex.replace('#', '');
  if (clean.length !== 6) return false;
  const r = parseInt(clean.slice(0, 2), 16);
  const g = parseInt(clean.slice(2, 4), 16);
  const b = parseInt(clean.slice(4, 6), 16);
  return (r * 299 + g * 587 + b * 114) / 1000 < 128;
}

function getSlideMotionProps(
  transition: PresentationTransitionType,
  durationMs = 420,
  reducedMotion = false
) {
  if (reducedMotion || transition === 'none') {
    return {
      initial: { opacity: 1 },
      animate: { opacity: 1 },
      exit: { opacity: 1 },
      transition: { duration: 0 },
    };
  }
  const dur = Math.max(0.15, Math.min(1.5, durationMs / 1000));
  if (transition === 'fade') {
    return {
      initial: { opacity: 0 },
      animate: { opacity: 1 },
      exit: { opacity: 0 },
      transition: { duration: dur, ease: [0.16, 1, 0.3, 1] as const },
    };
  }
  if (transition === 'slide') {
    return {
      initial: { opacity: 0, x: 80 },
      animate: { opacity: 1, x: 0 },
      exit: { opacity: 0, x: -80 },
      transition: { duration: dur, ease: [0.16, 1, 0.3, 1] as const },
    };
  }
  if (transition === 'zoom') {
    return {
      initial: { opacity: 0, scale: 0.9 },
      animate: { opacity: 1, scale: 1 },
      exit: { opacity: 0, scale: 1.06 },
      transition: { duration: dur, ease: [0.16, 1, 0.3, 1] as const },
    };
  }
  if (transition === 'flip') {
    return {
      initial: { opacity: 0, rotateY: 65, scale: 0.95 },
      animate: { opacity: 1, rotateY: 0, scale: 1 },
      exit: { opacity: 0, rotateY: -65, scale: 0.95 },
      transition: { duration: dur, ease: [0.22, 1, 0.36, 1] as const },
    };
  }
  // wipe
  return {
    initial: { clipPath: 'inset(0 100% 0 0)', opacity: 0.9 },
    animate: { clipPath: 'inset(0 0% 0 0)', opacity: 1 },
    exit: { clipPath: 'inset(0 0 0 100%)', opacity: 0.9 },
    transition: { duration: dur, ease: [0.16, 1, 0.3, 1] as const },
  };
}

function resolveEffectiveEffect(
  el: PresentationElement,
  slideAnim: PresentationSlide['animation']
): PresentationAnimationEffect {
  if (el.animationEffect && el.animationEffect !== 'none') return el.animationEffect;
  if (slideAnim === 'stagger') return 'slideUp';
  if (slideAnim === 'pop') return 'bounce';
  return 'none';
}

function getElementAnimationProps(
  el: PresentationElement,
  slideAnim: PresentationSlide['animation'],
  idx: number,
  revealed: boolean,
  reducedMotion = false
) {
  const eff = resolveEffectiveEffect(el, slideAnim);
  if (reducedMotion) {
    return {
      initial: { opacity: revealed ? 1 : 0 },
      animate: { opacity: revealed ? 1 : 0 },
      transition: { duration: 0.1 },
    };
  }

  const autoStaggerMs =
    !el.animationEffect || el.animationEffect === 'none'
      ? slideAnim === 'stagger'
        ? idx * 110
        : slideAnim === 'pop'
        ? idx * 90
        : 0
      : 0;
  const delaySec = ((el.animationDelayMs ?? 0) + autoStaggerMs) / 1000;
  const durSec = Math.max(0.15, (el.animationDurationMs ?? 450) / 1000);

  const hiddenByEffect: Record<PresentationAnimationEffect, Record<string, number>> = {
    none: { opacity: revealed ? 1 : 0, x: 0, y: 0, scale: 1, rotateX: 0 },
    fadeIn: { opacity: 0, x: 0, y: 0, scale: 1, rotateX: 0 },
    slideUp: { opacity: 0, x: 0, y: 34, scale: 1, rotateX: 0 },
    slideLeft: { opacity: 0, x: -56, y: 0, scale: 1, rotateX: 0 },
    slideRight: { opacity: 0, x: 56, y: 0, scale: 1, rotateX: 0 },
    zoomIn: { opacity: 0, x: 0, y: 0, scale: 0.72, rotateX: 0 },
    bounce: { opacity: 0, x: 0, y: 18, scale: 0.65, rotateX: 0 },
    flip: { opacity: 0, x: 0, y: 0, scale: 0.94, rotateX: 70 },
  };

  const initial = eff === 'none' ? { opacity: revealed ? 1 : 0 } : hiddenByEffect[eff];
  const target = revealed
    ? { opacity: 1, x: 0, y: 0, scale: 1, rotateX: 0 }
    : hiddenByEffect[eff];

  const transition =
    eff === 'bounce'
      ? { type: 'spring' as const, stiffness: 360, damping: 20, delay: delaySec }
      : { duration: durSec, delay: delaySec, ease: [0.16, 1, 0.3, 1] as const };

  return { initial, animate: target, transition };
}

export const PresentationStudioModule: React.FC<PresentationStudioModuleProps> = ({
  presentations,
  media,
  selectedId,
  onSelectId,
  onChangePresentations,
  pendingInsert,
}) => {
  const activePres = selectedId ? presentations.find((p) => p.id === selectedId) : undefined;
  const [activeSlideIdx, setActiveSlideIdx] = useState(0);
  const [selectedElId, setSelectedElId] = useState<string | null>(null);
  const [editingElId, setEditingElId] = useState<string | null>(null);
  const [inspectorTab, setInspectorTab] = useState<'design' | 'animate' | 'element'>('design');
  const [overviewMode, setOverviewMode] = useState(false);
  const [presenting, setPresenting] = useState(false);
  const [revealedStep, setRevealedStep] = useState(0);
  const [showPresenterNotes, setShowPresenterNotes] = useState(false);
  const [laserEnabled, setLaserEnabled] = useState(false);
  const [laserPos, setLaserPos] = useState<{ x: number; y: number } | null>(null);
  const [previewAnimKey, setPreviewAnimKey] = useState(0);
  const [isTestingAnim, setIsTestingAnim] = useState(false);
  const [testRevealStep, setTestRevealStep] = useState(99);
  const [presentScale, setPresentScale] = useState(1);
  const [exportingPdf, setExportingPdf] = useState(false);

  const reducedMotion = Boolean(useReducedMotion());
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

  const maxSlideStep = useMemo(() => {
    if (!activeSlide) return 0;
    return activeSlide.elements.reduce((m, el) => Math.max(m, el.animationOrder || 0), 0);
  }, [activeSlide]);

  useEffect(() => {
    if (!presenting) return;
    const computeScale = () => {
      const vw = window.innerWidth - 48;
      const vh = window.innerHeight - (showPresenterNotes ? 210 : 120);
      setPresentScale(Math.max(0.35, Math.min(1.5, Math.min(vw / 960, vh / 540))));
    };
    computeScale();
    window.addEventListener('resize', computeScale);
    return () => window.removeEventListener('resize', computeScale);
  }, [presenting, showPresenterNotes]);

  const goNextInPresentation = () => {
    if (!activePres || !activeSlide) return;
    if (revealedStep < maxSlideStep) {
      setRevealedStep((s) => s + 1);
      return;
    }
    if (activeSlideIdx < activePres.slides.length - 1) {
      setActiveSlideIdx((i) => i + 1);
      setRevealedStep(0);
    }
  };

  const goPrevInPresentation = () => {
    if (!activePres) return;
    if (revealedStep > 0) {
      setRevealedStep((s) => s - 1);
      return;
    }
    if (activeSlideIdx > 0) {
      const prevSlide = activePres.slides[activeSlideIdx - 1];
      const prevMax = prevSlide.elements.reduce((m, el) => Math.max(m, el.animationOrder || 0), 0);
      setActiveSlideIdx((i) => i - 1);
      setRevealedStep(prevMax);
    }
  };

  useEffect(() => {
    if (!presenting || !activePres) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'ArrowRight' || e.key === ' ' || e.key === 'PageDown') {
        e.preventDefault();
        goNextInPresentation();
      } else if (e.key === 'ArrowLeft' || e.key === 'PageUp') {
        e.preventDefault();
        goPrevInPresentation();
      } else if (e.key.toLowerCase() === 'n') {
        setShowPresenterNotes((v) => !v);
      } else if (e.key.toLowerCase() === 'l') {
        setLaserEnabled((v) => !v);
      } else if (e.key === 'Escape') {
        setPresenting(false);
        setLaserEnabled(false);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [presenting, activePres, activeSlideIdx, revealedStep, maxSlideStep]);

  useEffect(() => {
    if (!isTestingAnim) return;
    if (testRevealStep >= maxSlideStep) {
      const endTimer = setTimeout(() => setIsTestingAnim(false), 1100);
      return () => clearTimeout(endTimer);
    }
    const stepTimer = setTimeout(() => setTestRevealStep((s) => s + 1), 650);
    return () => clearTimeout(stepTimer);
  }, [isTestingAnim, testRevealStep, maxSlideStep]);

  const triggerEditorAnimPreview = () => {
    setSelectedElId(null);
    setEditingElId(null);
    setTestRevealStep(0);
    setPreviewAnimKey((k) => k + 1);
    setIsTestingAnim(true);
  };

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

  const addSlide = (layout: SlideLayoutKind = 'titleText') => {
    if (!activePres) return;
    const currentTheme =
      PRESENTATION_THEMES.find((t) => t.id === (activeSlide?.themeId || activePres.themeId)) ||
      PRESENTATION_THEMES[0];
    const slide = buildSlideFromLayout(layout, currentTheme, activePres.slides.length + 1);
    if (!activeSlide?.themeId && activeSlide?.background) {
      slide.background = activeSlide.background;
      slide.bgGradient = activeSlide.bgGradient;
      slide.bgPattern = activeSlide.bgPattern;
    }
    updatePres((p) => ({ ...p, slides: [...p.slides, slide] }));
    setActiveSlideIdx(activePres.slides.length);
  };

  const duplicateSlide = (idx: number) => {
    if (!activePres) return;
    const src = activePres.slides[idx];
    if (!src) return;
    const copy: PresentationSlide = {
      ...JSON.parse(JSON.stringify(src)),
      id: uid('sl'),
      title: `${src.title} (Kopie)`,
      elements: src.elements.map((e) => ({ ...JSON.parse(JSON.stringify(e)), id: uid('pe') })),
    };
    const nextSlides = [...activePres.slides];
    nextSlides.splice(idx + 1, 0, copy);
    updatePres((p) => ({ ...p, slides: nextSlides }));
    setActiveSlideIdx(idx + 1);
  };

  const moveSlide = (idx: number, dir: -1 | 1) => {
    if (!activePres) return;
    const target = idx + dir;
    if (target < 0 || target >= activePres.slides.length) return;
    const nextSlides = [...activePres.slides];
    const [item] = nextSlides.splice(idx, 1);
    nextSlides.splice(target, 0, item);
    updatePres((p) => ({ ...p, slides: nextSlides }));
    setActiveSlideIdx(target);
  };

  const applyThemeToSlideOrAll = (theme: PresentationTheme, allSlides: boolean) => {
    if (!activePres) return;
    const rethemeSlide = (sl: PresentationSlide): PresentationSlide => ({
      ...sl,
      themeId: theme.id,
      background: theme.background,
      bgGradient: theme.bgGradient,
      bgPattern: theme.bgPattern,
      accentColor: theme.accentColor,
      elements: sl.elements.map((el, i) => {
        if (el.type === 'text') {
          return {
            ...el,
            fontFamily: theme.fontFamily,
            textColor: i === 0 && (el.fontSize || 20) >= 26 ? theme.titleColor : theme.textColor,
            ...(el.bgColor && el.bgColor !== 'transparent'
              ? { bgColor: theme.cardBg, borderColor: theme.cardBorder }
              : {}),
          };
        }
        if (el.type === 'shape') {
          return {
            ...el,
            fontFamily: theme.fontFamily,
            bgColor: theme.cardBg,
            borderColor: theme.accentColor,
            textColor: theme.textColor,
          };
        }
        if (el.type === 'formula') {
          return {
            ...el,
            bgColor: theme.cardBg,
            textColor: theme.textColor,
          };
        }
        return el;
      }),
    });

    updatePres((p) => ({
      ...p,
      themeId: allSlides ? theme.id : p.themeId,
      slides: p.slides.map((sl, idx) =>
        allSlides || idx === activeSlideIdx ? rethemeSlide(sl) : sl
      ),
    }));
  };

  const applyLayoutToCurrentSlide = (layout: SlideLayoutKind) => {
    if (!activePres || !activeSlide) return;
    const theme =
      PRESENTATION_THEMES.find((t) => t.id === (activeSlide.themeId || activePres.themeId)) ||
      PRESENTATION_THEMES[0];
    const generated = buildSlideFromLayout(layout, theme, activeSlideIdx + 1);
    updateSlide((s) => ({
      ...s,
      elements: generated.elements,
    }));
    setSelectedElId(null);
  };

  const addElement = (type: PresentationElement['type'], shapeKind?: PresentationElement['shapeKind']) => {
    if (type === 'image') {
      imageUploadRef.current?.click();
      return;
    }
    const isDarkBg = isColorDark(activeSlide?.background);
    const activeTheme =
      PRESENTATION_THEMES.find((t) => t.id === (activeSlide?.themeId || activePres?.themeId)) ||
      PRESENTATION_THEMES[0];

    const el: PresentationElement = {
      id: uid('pe'),
      type,
      shapeKind,
      x: 100,
      y: 140,
      width: type === 'table' || type === 'chart' ? 420 : shapeKind === 'arrow' ? 240 : 320,
      height: type === 'table' || type === 'chart' ? 210 : shapeKind === 'arrow' ? 70 : 120,
      content:
        type === 'text'
          ? 'Neues Textfeld (Doppelklick zum Bearbeiten)'
          : type === 'shape'
          ? shapeKind === 'badge'
            ? 'NEU · MERKSATZ'
            : shapeKind === 'arrow'
            ? 'Nächster Schritt'
            : 'Kernbegriff / Hinweis'
          : type === 'formula'
          ? 'Wichtige Formel'
          : 'Element',
      bgColor:
        type === 'shape'
          ? isDarkBg
            ? activeTheme.cardBg
            : '#eff6ff'
          : type === 'formula'
          ? isDarkBg
            ? activeTheme.cardBg
            : '#f8fafc'
          : 'transparent',
      borderColor: activeSlide?.accentColor || activeTheme.accentColor || '#3b82f6',
      borderWidth: type === 'shape' && shapeKind !== 'arrow' ? 2 : 0,
      borderRadius: shapeKind === 'circle' || shapeKind === 'badge' ? 9999 : 14,
      opacity: 1,
      boxShadow: type === 'shape' && shapeKind !== 'arrow',
      textColor: isDarkBg ? '#f8fafc' : '#0f172a',
      fontSize: 18,
      fontFamily: activeTheme.fontFamily || 'DM Sans',
      align: type === 'shape' ? 'center' : 'left',
      animationEffect: 'slideUp',
      animationDurationMs: 450,
      animationOrder: 0,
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
    setInspectorTab('element');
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
      if (el.shapeKind === 'arrow') {
        return (
          <div
            style={{ opacity: el.opacity ?? 1 }}
            className="flex h-full w-full items-center gap-2 px-2"
          >
            <div
              className="flex flex-1 items-center justify-center rounded-l-md px-3 py-1.5 text-xs font-semibold"
              style={{
                backgroundColor: el.bgColor || '#eff6ff',
                color: el.textColor || '#0f172a',
                border: `2px solid ${el.borderColor || '#3b82f6'}`,
                borderRight: 'none',
                fontSize: `${el.fontSize || 16}px`,
              }}
            >
              {el.content}
            </div>
            <div
              className="h-0 w-0 border-y-[18px] border-l-[24px] border-y-transparent"
              style={{ borderLeftColor: el.borderColor || '#3b82f6' }}
            />
          </div>
        );
      }
      return (
        <div
          style={{
            backgroundColor: el.bgColor || '#eff6ff',
            border: `${el.borderWidth ?? 2}px solid ${el.borderColor || '#3b82f6'}`,
            borderRadius:
              el.shapeKind === 'circle' || el.shapeKind === 'badge'
                ? '9999px'
                : `${el.borderRadius ?? 14}px`,
            color: el.textColor || '#0f172a',
            fontSize: `${el.fontSize || 16}px`,
            fontFamily: el.fontFamily || 'inherit',
            fontWeight: el.fontWeight || 'normal',
            fontStyle: el.fontStyle || 'normal',
            textAlign: el.align || 'center',
            opacity: el.opacity ?? 1,
          }}
          className={`flex h-full w-full items-center justify-center whitespace-pre-wrap p-4 ${
            el.boxShadow ? 'shadow-lg' : ''
          }`}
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
          className={`flex h-full w-full flex-col items-center justify-center border border-slate-300/60 p-3 ${
            el.boxShadow ? 'shadow-md' : ''
          }`}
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
          className={`h-full w-full object-contain ${el.boxShadow ? 'shadow-lg' : ''}`}
        />
      );
    }
    if (el.type === 'table' && el.tableData) {
      return (
        <table className={`h-full w-full border-collapse bg-white text-xs text-slate-900 ${el.boxShadow ? 'shadow-md' : ''}`}>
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
        <div
          className={`flex h-full w-full flex-col rounded-xl border border-slate-200 bg-white p-3 text-slate-900 ${
            el.boxShadow ? 'shadow-md' : ''
          }`}
        >
          <div className="mb-2 text-xs font-semibold">{el.content || 'Diagramm'}</div>
          <div className="flex flex-1 items-end gap-4 border-b border-l border-slate-300 px-3 pt-2">
            {el.chartData.map((d, i) => (
              <div key={i} className="flex h-full flex-1 flex-col items-center justify-end gap-1">
                <div
                  style={{
                    height: `${Math.round((d.value / maxV) * 80)}%`,
                    backgroundColor: activeSlide?.accentColor || 'var(--accent)',
                  }}
                  className="w-full rounded-t"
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
      {activePres && (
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
                  if (activePres?.id === p.id) onSelectId('');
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
              <button onClick={() => addSlide('titleText')} className="text-xs font-medium text-[var(--accent)] hover:underline">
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
                  <div className="mb-1 flex items-center justify-between gap-1 text-[11px] font-medium">
                    <span className="truncate">{idx + 1}. {sl.title}</span>
                    <div className="hidden items-center gap-0.5 group-hover:flex">
                      {idx > 0 && (
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            moveSlide(idx, -1);
                          }}
                          className="rounded p-0.5 text-slate-400 hover:text-slate-700"
                          title="Nach oben"
                        >
                          <ArrowUp className="h-3 w-3" />
                        </button>
                      )}
                      {idx < activePres.slides.length - 1 && (
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            moveSlide(idx, 1);
                          }}
                          className="rounded p-0.5 text-slate-400 hover:text-slate-700"
                          title="Nach unten"
                        >
                          <ArrowDown className="h-3 w-3" />
                        </button>
                      )}
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          duplicateSlide(idx);
                        }}
                        className="rounded p-0.5 text-slate-400 hover:text-[var(--accent)]"
                        title="Folie duplizieren"
                      >
                        <Copy className="h-3 w-3" />
                      </button>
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
                          className="rounded p-0.5 text-red-500"
                          title="Folie löschen"
                        >
                          <Trash2 className="h-3 w-3" />
                        </button>
                      )}
                    </div>
                  </div>
                  <div
                    style={{
                      backgroundColor: sl.background,
                      backgroundImage: sl.bgGradient || undefined,
                    }}
                    className="relative h-24 w-full overflow-hidden rounded border border-slate-200/70"
                  >
                    <div
                      style={{ width: '960px', height: '540px', transform: 'scale(0.195)', transformOrigin: 'top left' }}
                      className="pointer-events-none relative"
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
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
        </div>
      )}

      {/* Main Slide Studio */}
      {activePres && activeSlide ? (
        <div className="print-shell flex flex-1 flex-col overflow-hidden">
          <div className="no-print flex flex-wrap items-center gap-1.5 border-b border-slate-200 bg-white px-4 py-2 dark:border-slate-800 dark:bg-[#141720]">
            <button
              onClick={() => onSelectId('')}
              className="mr-1 flex items-center gap-1 rounded-lg border border-slate-200 px-2 py-1 text-xs font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
              title="Zur Präsentations-Auswahl"
            >
              <ArrowLeft className="h-3.5 w-3.5" /> Alle
            </button>
            <input
              value={activePres.title}
              onChange={(e) => updatePres((p) => ({ ...p, title: e.target.value }))}
              className="mr-1 w-40 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs font-semibold dark:border-slate-700 dark:bg-slate-900 dark:text-white"
            />
            <button onClick={() => addElement('text')} className="flex items-center gap-1 rounded-lg border border-slate-200 px-2 py-1 text-xs hover:bg-slate-50 dark:border-slate-700">
              <Type className="h-3.5 w-3.5" /> Text
            </button>
            <button onClick={() => addElement('shape', 'rounded')} className="flex items-center gap-1 rounded-lg border border-slate-200 px-2 py-1 text-xs hover:bg-slate-50 dark:border-slate-700">
              <Square className="h-3.5 w-3.5" /> Karte
            </button>
            <button onClick={() => addElement('shape', 'circle')} className="flex items-center gap-1 rounded-lg border border-slate-200 px-2 py-1 text-xs hover:bg-slate-50 dark:border-slate-700">
              <Circle className="h-3.5 w-3.5" /> Kreis
            </button>
            <button onClick={() => addElement('shape', 'arrow')} className="flex items-center gap-1 rounded-lg border border-slate-200 px-2 py-1 text-xs hover:bg-slate-50 dark:border-slate-700">
              <ChevronRight className="h-3.5 w-3.5" /> Pfeil
            </button>
            <button onClick={() => addElement('formula')} className="flex items-center gap-1 rounded-lg border border-slate-200 px-2 py-1 text-xs hover:bg-slate-50 dark:border-slate-700">
              <Sigma className="h-3.5 w-3.5" /> Formel
            </button>
            <button onClick={() => addElement('table')} className="flex items-center gap-1 rounded-lg border border-slate-200 px-2 py-1 text-xs hover:bg-slate-50 dark:border-slate-700">
              <Table2 className="h-3.5 w-3.5" /> Tabelle
            </button>
            <button onClick={() => addElement('chart')} className="flex items-center gap-1 rounded-lg border border-slate-200 px-2 py-1 text-xs hover:bg-slate-50 dark:border-slate-700">
              <BarChart3 className="h-3.5 w-3.5" /> Diagramm
            </button>
            <button onClick={() => addElement('image')} className="flex items-center gap-1 rounded-lg border border-slate-200 px-2 py-1 text-xs hover:bg-slate-50 dark:border-slate-700">
              <ImageIcon className="h-3.5 w-3.5" /> Bild
            </button>
            <input ref={imageUploadRef} type="file" accept="image/*" onChange={handleImageFile} className="hidden" />

            <div className="ml-auto flex items-center gap-1.5">
              <button
                onClick={triggerEditorAnimPreview}
                className="flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1 text-xs font-medium text-[var(--accent)] hover:bg-[var(--accent-soft)] dark:border-slate-700"
                title="Folienübergang & Element-Animationen testen"
              >
                <Sparkles className="h-3.5 w-3.5" /> Animation testen
              </button>
              <button
                onClick={() => setOverviewMode((v) => !v)}
                className="flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1 text-xs font-medium hover:bg-slate-50 dark:border-slate-700"
              >
                <LayoutGrid className="h-3.5 w-3.5" /> Übersicht
              </button>
              <button
                onClick={() => {
                  setRevealedStep(0);
                  setPresenting(true);
                }}
                className="flex items-center gap-1 rounded-lg bg-slate-900 px-3 py-1 text-xs font-medium text-white hover:bg-slate-800 dark:bg-white dark:text-slate-900"
              >
                <Play className="h-3.5 w-3.5" /> Präsentieren
              </button>
              <button
                onClick={() => exportPresentationToPptx(activePres.slides, activePres.title, activePres.title)}
                className="rounded-lg border border-slate-200 px-2 py-1 text-xs font-medium hover:bg-slate-50 dark:border-slate-700"
              >
                PPTX
              </button>
              <button
                onClick={handleExportAllSlidesPdf}
                disabled={exportingPdf}
                className="flex items-center gap-1 rounded-lg bg-[var(--accent)] px-2.5 py-1 text-xs font-medium text-white disabled:opacity-60"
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
                      <div className="mb-2 flex items-center justify-between text-xs font-semibold">
                        <span>Folie {idx + 1}: {sl.title}</span>
                        <span className="text-[11px] font-normal text-slate-400">
                          {sl.transition} · {sl.elements.length} El.
                        </span>
                      </div>
                      <div
                        style={{ backgroundColor: sl.background, backgroundImage: sl.bgGradient || undefined }}
                        className="relative h-44 w-full overflow-hidden rounded-lg border border-slate-200"
                      >
                        <div
                          style={{ width: '960px', height: '540px', transform: 'scale(0.32)', transformOrigin: 'top left' }}
                          className="pointer-events-none relative"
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
                <AnimatePresence mode="wait">
                  <motion.div
                    key={`${activeSlide.id}-${previewAnimKey}`}
                    ref={slideCanvasRef}
                    onClick={(e) => {
                      if (e.target === e.currentTarget) {
                        setSelectedElId(null);
                        setEditingElId(null);
                      }
                    }}
                    {...(isTestingAnim
                      ? getSlideMotionProps(activeSlide.transition, activeSlide.transitionDurationMs, reducedMotion)
                      : { initial: false, animate: { opacity: 1, x: 0, scale: 1, rotateY: 0 } })}
                    style={{
                      width: '960px',
                      height: '540px',
                      backgroundColor: activeSlide.background,
                      backgroundImage: activeSlide.bgGradient || undefined,
                    }}
                    className="print-clean relative shrink-0 overflow-hidden rounded-xl shadow-2xl"
                  >
                    <div
                      className="pointer-events-none absolute inset-0"
                      style={getSlidePatternCss(activeSlide.bgPattern, isColorDark(activeSlide.background))}
                    />

                    {activeSlide.elements.map((el, elIdx) => {
                      const isSel = selectedElId === el.id;
                      const isStepVisible = !isTestingAnim || (el.animationOrder || 0) <= testRevealStep;
                      const animProps = isTestingAnim
                        ? getElementAnimationProps(el, activeSlide.animation, elIdx, isStepVisible, reducedMotion)
                        : { initial: false, animate: { opacity: 1, x: 0, y: 0, scale: 1, rotateX: 0 } };

                      return (
                        <motion.div
                          key={el.id}
                          onMouseDown={(e) => startDrag(el, 'move', e)}
                          onClick={(e) => {
                            e.stopPropagation();
                            setSelectedElId(el.id);
                            if (inspectorTab === 'design') setInspectorTab('element');
                          }}
                          onDoubleClick={(e) => {
                            e.stopPropagation();
                            setSelectedElId(el.id);
                            if (el.type === 'text' || el.type === 'shape') setEditingElId(el.id);
                          }}
                          {...animProps}
                          style={{
                            left: `${el.x}px`,
                            top: `${el.y}px`,
                            width: `${el.width}px`,
                            height: `${el.height}px`,
                            rotate: el.rotationDeg || 0,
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
                          {(el.animationOrder || 0) > 0 && !isTestingAnim && (
                            <span className="no-print pointer-events-none absolute -left-2 -top-2 flex h-5 w-5 items-center justify-center rounded-full bg-slate-900 font-mono-tabular text-[10px] font-bold text-white shadow">
                              {el.animationOrder}
                            </span>
                          )}
                        </motion.div>
                      );
                    })}

                    {/* Slide Footer & Slide Number */}
                    {(activeSlide.footerText || activeSlide.showSlideNumber !== false) && (
                      <div
                        className={`pointer-events-none absolute bottom-3 left-8 right-8 flex items-center justify-between text-[11px] font-mono-tabular ${
                          isColorDark(activeSlide.background) ? 'text-white/50' : 'text-slate-400'
                        }`}
                      >
                        <span>{activeSlide.footerText || ''}</span>
                        <span>
                          {activeSlide.showSlideNumber !== false
                            ? `${activeSlideIdx + 1} / ${activePres.slides.length}`
                            : ''}
                        </span>
                      </div>
                    )}
                  </motion.div>
                </AnimatePresence>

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

            {/* Right Slide, Design, Animation & Element Inspector */}
            <div className="no-print flex w-84 shrink-0 flex-col border-l border-slate-200 bg-white dark:border-slate-800 dark:bg-[#141720]">
              <div className="flex border-b border-slate-200 bg-slate-50 p-1.5 dark:border-slate-800 dark:bg-slate-900">
                <button
                  onClick={() => setInspectorTab('design')}
                  className={`flex flex-1 items-center justify-center gap-1 rounded-lg py-1.5 text-xs font-medium ${
                    inspectorTab === 'design'
                      ? 'bg-white text-slate-900 shadow-xs dark:bg-slate-800 dark:text-white'
                      : 'text-slate-500'
                  }`}
                >
                  <Palette className="h-3.5 w-3.5" /> Design
                </button>
                <button
                  onClick={() => setInspectorTab('animate')}
                  className={`flex flex-1 items-center justify-center gap-1 rounded-lg py-1.5 text-xs font-medium ${
                    inspectorTab === 'animate'
                      ? 'bg-white text-slate-900 shadow-xs dark:bg-slate-800 dark:text-white'
                      : 'text-slate-500'
                  }`}
                >
                  <Sparkles className="h-3.5 w-3.5" /> Animation
                </button>
                <button
                  onClick={() => setInspectorTab('element')}
                  disabled={!selectedEl}
                  className={`flex-1 rounded-lg py-1.5 text-xs font-medium disabled:opacity-40 ${
                    inspectorTab === 'element' && selectedEl
                      ? 'bg-white text-slate-900 shadow-xs dark:bg-slate-800 dark:text-white'
                      : 'text-slate-500'
                  }`}
                >
                  Element
                </button>
              </div>

              <div className="flex-1 space-y-5 overflow-y-auto p-4">
                {inspectorTab === 'design' && (
                  <div className="space-y-4">
                    <div>
                      <label className="mb-1 block text-[11px] font-medium text-slate-500">Folientitel</label>
                      <input
                        value={activeSlide.title}
                        onChange={(e) => updateSlide((s) => ({ ...s, title: e.target.value }))}
                        className="w-full rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs dark:border-slate-700 dark:bg-slate-900 dark:text-white"
                      />
                    </div>

                    <div>
                      <div className="mb-1.5 flex items-center justify-between">
                        <span className="text-xs font-semibold">10 Design-Themes</span>
                        <button
                          onClick={() => {
                            const activeTheme =
                              PRESENTATION_THEMES.find((t) => t.id === (activeSlide.themeId || activePres.themeId)) ||
                              PRESENTATION_THEMES[0];
                            applyThemeToSlideOrAll(activeTheme, true);
                          }}
                          className="text-[11px] font-medium text-[var(--accent)] hover:underline"
                        >
                          Auf alle Folien
                        </button>
                      </div>
                      <div className="grid grid-cols-2 gap-1.5">
                        {PRESENTATION_THEMES.map((theme) => {
                          const isCurrent = (activeSlide.themeId || activePres.themeId) === theme.id;
                          return (
                            <button
                              key={theme.id}
                              onClick={() => applyThemeToSlideOrAll(theme, false)}
                              title={theme.subtitle}
                              className={`flex flex-col rounded-xl border p-2 text-left transition-colors ${
                                isCurrent
                                  ? 'border-[var(--accent)] bg-[var(--accent-soft)]'
                                  : 'border-slate-200 hover:border-slate-300 dark:border-slate-700'
                              }`}
                            >
                              <div
                                style={{
                                  backgroundColor: theme.background,
                                  backgroundImage: theme.bgGradient || undefined,
                                }}
                                className="mb-1.5 flex h-5 w-full items-center justify-between rounded border border-slate-300/60 px-1.5"
                              >
                                <span className="text-[9px] font-bold" style={{ color: theme.titleColor }}>
                                  Aa
                                </span>
                                <span className="h-2 w-2 rounded-full" style={{ backgroundColor: theme.accentColor }} />
                              </div>
                              <div className="truncate text-[11px] font-semibold text-slate-800 dark:text-slate-100">
                                {theme.name}
                              </div>
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    <div>
                      <div className="mb-1.5 text-xs font-semibold">Folien-Layouts</div>
                      <div className="grid grid-cols-2 gap-1.5 text-[11px]">
                        {(
                          [
                            { id: 'title', label: 'Titelfolie' },
                            { id: 'titleText', label: 'Titel + Text' },
                            { id: 'twoCol', label: '2 Spalten' },
                            { id: 'focusCard', label: 'Merksatz-Fokus' },
                            { id: 'threeCards', label: '3 Karten' },
                            { id: 'blank', label: 'Leere Folie' },
                          ] as { id: SlideLayoutKind; label: string }[]
                        ).map((lay) => (
                          <div key={lay.id} className="flex overflow-hidden rounded-lg border border-slate-200 dark:border-slate-700">
                            <button
                              onClick={() => applyLayoutToCurrentSlide(lay.id)}
                              className="flex-1 bg-slate-50 px-2 py-1.5 text-left font-medium hover:bg-white dark:bg-slate-800"
                              title="Aktuelle Folie umbauen"
                            >
                              {lay.label}
                            </button>
                            <button
                              onClick={() => addSlide(lay.id)}
                              className="border-l border-slate-200 px-2 py-1.5 text-[var(--accent)] hover:bg-[var(--accent-soft)] dark:border-slate-700"
                              title="Als neue Folie hinzufügen"
                            >
                              +
                            </button>
                          </div>
                        ))}
                      </div>
                    </div>

                    <div className="space-y-2.5 border-t border-slate-200 pt-3 dark:border-slate-800">
                      <label className="block text-[11px] font-medium text-slate-500">Hintergrund, Verlauf &amp; Muster</label>
                      <div className="flex items-center gap-1.5">
                        <input
                          type="color"
                          value={activeSlide.background}
                          onChange={(e) => updateSlide((s) => ({ ...s, background: e.target.value, bgGradient: '' }))}
                          className="h-7 w-9 cursor-pointer rounded border border-slate-200"
                        />
                        {SLIDE_BG_PRESETS.map((hex) => (
                          <button
                            key={hex}
                            type="button"
                            onClick={() => updateSlide((s) => ({ ...s, background: hex, bgGradient: '' }))}
                            style={{ backgroundColor: hex }}
                            className={`h-6 w-6 rounded-full border ${
                              activeSlide.background.toLowerCase() === hex && !activeSlide.bgGradient
                                ? 'border-[var(--accent)] ring-2 ring-[var(--accent)]/30'
                                : 'border-slate-300'
                            }`}
                            title={hex}
                          />
                        ))}
                      </div>
                      <div className="grid grid-cols-2 gap-2">
                        <div>
                          <label className="mb-1 block text-[11px] text-slate-500">Verlauf</label>
                          <select
                            value={activeSlide.bgGradient || ''}
                            onChange={(e) => updateSlide((s) => ({ ...s, bgGradient: e.target.value || undefined }))}
                            className="w-full rounded-lg border border-slate-200 bg-white px-2 py-1.5 text-xs dark:border-slate-700 dark:bg-slate-900"
                          >
                            {GRADIENT_PRESETS.map((g) => (
                              <option key={g.id} value={g.css}>
                                {g.label}
                              </option>
                            ))}
                          </select>
                        </div>
                        <div>
                          <label className="mb-1 block text-[11px] text-slate-500">Muster</label>
                          <select
                            value={activeSlide.bgPattern || 'none'}
                            onChange={(e) =>
                              updateSlide((s) => ({ ...s, bgPattern: e.target.value as PresentationSlide['bgPattern'] }))
                            }
                            className="w-full rounded-lg border border-slate-200 bg-white px-2 py-1.5 text-xs dark:border-slate-700 dark:bg-slate-900"
                          >
                            <option value="none">Ohne</option>
                            <option value="dots">Punkte</option>
                            <option value="grid">Karo-Raster</option>
                            <option value="diagonal">Diagonal</option>
                          </select>
                        </div>
                      </div>

                      <div className="grid grid-cols-2 gap-2">
                        <div>
                          <label className="mb-1 block text-[11px] text-slate-500">Fußzeile</label>
                          <input
                            value={activeSlide.footerText || ''}
                            onChange={(e) => updateSlide((s) => ({ ...s, footerText: e.target.value }))}
                            placeholder="Fach / Thema…"
                            className="w-full rounded-lg border border-slate-200 px-2 py-1 text-xs dark:border-slate-700 dark:bg-slate-900"
                          />
                        </div>
                        <div className="flex items-end pb-1">
                          <label className="flex items-center gap-1.5 text-xs">
                            <input
                              type="checkbox"
                              checked={activeSlide.showSlideNumber !== false}
                              onChange={(e) => updateSlide((s) => ({ ...s, showSlideNumber: e.target.checked }))}
                              className="rounded accent-[var(--accent)]"
                            />
                            Foliennummer
                          </label>
                        </div>
                      </div>
                    </div>

                    {media.length > 0 && (
                      <div className="border-t border-slate-200 pt-3 dark:border-slate-800">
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
                                    {
                                      id: uid('pe'),
                                      type: 'image',
                                      x: 160,
                                      y: 120,
                                      width: 280,
                                      height: 200,
                                      content: m.name,
                                      imageUrl: m.dataUrl,
                                      animationEffect: 'zoomIn',
                                      animationDurationMs: 450,
                                      animationOrder: 0,
                                    },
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
                )}

                {inspectorTab === 'animate' && (
                  <div className="space-y-4">
                    <div className="space-y-2.5 rounded-xl border border-slate-200 bg-slate-50 p-3 dark:border-slate-800 dark:bg-slate-900/50">
                      <h3 className="font-display text-xs font-semibold">Folien-Übergang</h3>
                      <div className="grid grid-cols-2 gap-2">
                        <div>
                          <label className="mb-1 block text-[11px] text-slate-500">Effekt</label>
                          <select
                            value={activeSlide.transition}
                            onChange={(e) =>
                              updateSlide((s) => ({
                                ...s,
                                transition: e.target.value as PresentationTransitionType,
                              }))
                            }
                            className="w-full rounded-lg border border-slate-200 bg-white px-2 py-1.5 text-xs dark:border-slate-700 dark:bg-slate-900"
                          >
                            <option value="none">Keiner</option>
                            <option value="fade">Überblenden</option>
                            <option value="slide">Schieben</option>
                            <option value="zoom">Zoom</option>
                            <option value="flip">3D-Drehung</option>
                            <option value="wipe">Wischen</option>
                          </select>
                        </div>
                        <div>
                          <label className="mb-1 block text-[11px] text-slate-500">Dauer (ms)</label>
                          <input
                            type="number"
                            min={150}
                            max={1500}
                            step={50}
                            value={activeSlide.transitionDurationMs ?? 420}
                            onChange={(e) =>
                              updateSlide((s) => ({ ...s, transitionDurationMs: Number(e.target.value) || 420 }))
                            }
                            className="w-full rounded-lg border border-slate-200 bg-white px-2 py-1.5 text-xs dark:border-slate-700 dark:bg-slate-900"
                          />
                        </div>
                      </div>
                      <div>
                        <label className="mb-1 block text-[11px] text-slate-500">Auto-Animation aller Elemente</label>
                        <select
                          value={activeSlide.animation}
                          onChange={(e) =>
                            updateSlide((s) => ({ ...s, animation: e.target.value as PresentationSlide['animation'] }))
                          }
                          className="w-full rounded-lg border border-slate-200 bg-white px-2 py-1.5 text-xs dark:border-slate-700 dark:bg-slate-900"
                        >
                          <option value="none">Keine Standard-Animation</option>
                          <option value="stagger">Gestaffelt einfliegen</option>
                          <option value="pop">Federn / Pop-In</option>
                        </select>
                      </div>
                      <button
                        onClick={() => {
                          const { transition, transitionDurationMs, animation } = activeSlide;
                          updatePres((p) => ({
                            ...p,
                            slides: p.slides.map((sl) => ({
                              ...sl,
                              transition,
                              transitionDurationMs,
                              animation,
                            })),
                          }));
                        }}
                        className="w-full rounded-lg border border-slate-200 bg-white py-1.5 text-[11px] font-medium text-slate-700 hover:border-[var(--accent)] dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
                      >
                        Übergang auf alle Folien anwenden
                      </button>
                    </div>

                    <div className="space-y-2.5">
                      <h3 className="font-display text-xs font-semibold">Ausgewähltes Element animieren</h3>
                      {!selectedEl ? (
                        <div className="rounded-xl border border-dashed border-slate-200 p-4 text-center text-xs text-slate-500 dark:border-slate-800">
                          Klicken Sie ein Element auf der Folie an, um Effekt, Klick-Reihenfolge und Timing festzulegen.
                        </div>
                      ) : (
                        <div className="space-y-3 rounded-xl border border-slate-200 p-3 dark:border-slate-800">
                          <div>
                            <label className="mb-1 block text-[11px] text-slate-500">Eingangseffekt</label>
                            <select
                              value={selectedEl.animationEffect || 'none'}
                              onChange={(e) =>
                                updateSelectedEl({
                                  animationEffect: e.target.value as PresentationAnimationEffect,
                                })
                              }
                              className="w-full rounded-lg border border-slate-200 bg-white px-2 py-1.5 text-xs dark:border-slate-700 dark:bg-slate-900"
                            >
                              <option value="none">Automatisch / Keine</option>
                              <option value="fadeIn">Sanft einblenden</option>
                              <option value="slideUp">Von unten gleiten</option>
                              <option value="slideLeft">Von links einfahren</option>
                              <option value="slideRight">Von rechts einfahren</option>
                              <option value="zoomIn">Hineinzoomen</option>
                              <option value="bounce">Federn (Bounce)</option>
                              <option value="flip">3D-Karten-Flip</option>
                            </select>
                          </div>

                          <div>
                            <label className="mb-1 block text-[11px] text-slate-500">Auslöser beim Präsentieren</label>
                            <select
                              value={selectedEl.animationOrder ?? 0}
                              onChange={(e) => updateSelectedEl({ animationOrder: Number(e.target.value) })}
                              className="w-full rounded-lg border border-slate-200 bg-white px-2 py-1.5 text-xs dark:border-slate-700 dark:bg-slate-900"
                            >
                              <option value={0}>Sofort mit Folienstart</option>
                              <option value={1}>Bei Klick · Schritt 1</option>
                              <option value={2}>Bei Klick · Schritt 2</option>
                              <option value={3}>Bei Klick · Schritt 3</option>
                              <option value={4}>Bei Klick · Schritt 4</option>
                              <option value={5}>Bei Klick · Schritt 5</option>
                            </select>
                          </div>

                          <div className="grid grid-cols-2 gap-2">
                            <div>
                              <label className="mb-1 block text-[11px] text-slate-500">
                                Verzögerung ({selectedEl.animationDelayMs ?? 0} ms)
                              </label>
                              <input
                                type="range"
                                min={0}
                                max={1500}
                                step={50}
                                value={selectedEl.animationDelayMs ?? 0}
                                onChange={(e) => updateSelectedEl({ animationDelayMs: Number(e.target.value) })}
                                className="w-full accent-[var(--accent)]"
                              />
                            </div>
                            <div>
                              <label className="mb-1 block text-[11px] text-slate-500">
                                Dauer ({selectedEl.animationDurationMs ?? 450} ms)
                              </label>
                              <input
                                type="range"
                                min={150}
                                max={1200}
                                step={50}
                                value={selectedEl.animationDurationMs ?? 450}
                                onChange={(e) => updateSelectedEl({ animationDurationMs: Number(e.target.value) })}
                                className="w-full accent-[var(--accent)]"
                              />
                            </div>
                          </div>
                        </div>
                      )}

                      <button
                        onClick={triggerEditorAnimPreview}
                        className="flex w-full items-center justify-center gap-1.5 rounded-xl bg-[var(--accent)] py-2 text-xs font-semibold text-white hover:bg-[var(--accent-hover)]"
                      >
                        <Play className="h-3.5 w-3.5" /> Folien-Animation abspielen
                      </button>
                    </div>
                  </div>
                )}

                {inspectorTab === 'element' && (
                  selectedEl ? (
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

                  {/* Rotation & Shadow */}
                  <div className="space-y-2 border-t border-slate-100 pt-3 dark:border-slate-800">
                    <div>
                      <label className="mb-1 block text-[11px] text-slate-500">
                        Drehung ({selectedEl.rotationDeg ?? 0}°)
                      </label>
                      <input
                        type="range"
                        min={-45}
                        max={45}
                        value={selectedEl.rotationDeg ?? 0}
                        onChange={(e) => updateSelectedEl({ rotationDeg: Number(e.target.value) })}
                        className="w-full accent-[var(--accent)]"
                      />
                    </div>
                    <label className="flex items-center gap-2 text-xs">
                      <input
                        type="checkbox"
                        checked={Boolean(selectedEl.boxShadow)}
                        onChange={(e) => updateSelectedEl({ boxShadow: e.target.checked })}
                        className="rounded accent-[var(--accent)]"
                      />
                      Schatten anzeigen
                    </label>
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
                  )
                )}
              </div>
            </div>
          </div>
        </div>
      ) : presentations.length === 0 ? (
        <div className="flex flex-1 items-center justify-center p-8">
          <div className="max-w-md rounded-2xl border border-dashed border-slate-300 bg-white p-8 text-center dark:border-slate-700 dark:bg-[#141720]">
            <Presentation className="mx-auto mb-3 h-9 w-9 text-[var(--accent)]" />
            <h3 className="font-display text-base font-semibold text-slate-900 dark:text-white">
              Noch keine Präsentation erstellt
            </h3>
            <p className="mt-1.5 text-xs text-slate-500">
              Gestalten Sie Unterrichtsfolien mit Designs, Folienübergängen, Element-Animationen, Formeln, Tabellen, Diagrammen und direktem Vollbild-Präsentationsmodus.
            </p>
            <button
              onClick={createPresentation}
              className="mt-5 inline-flex items-center gap-1.5 rounded-xl bg-[var(--accent)] px-4 py-2 text-xs font-medium text-white hover:bg-[var(--accent-hover)]"
            >
              <Plus className="h-4 w-4" /> Neue Präsentation erstellen
            </button>
          </div>
        </div>
      ) : (
        <div className="flex-1 overflow-y-auto bg-[var(--surface-canvas)] p-8">
          <div className="mx-auto max-w-6xl">
            <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
              <div>
                <h2 className="font-display text-xl font-bold tracking-tight text-slate-900 dark:text-white">
                  Präsentation auswählen
                </h2>
                <p className="mt-1 text-xs text-slate-500">
                  Wählen Sie eine Präsentation zum Bearbeiten aus oder erstellen Sie eine neue. ({presentations.length} gespeichert)
                </p>
              </div>
              <button
                onClick={createPresentation}
                className="inline-flex items-center gap-1.5 rounded-xl bg-[var(--accent)] px-4 py-2 text-xs font-semibold text-white hover:bg-[var(--accent-hover)]"
              >
                <Plus className="h-4 w-4" /> Neue Präsentation
              </button>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {presentations.map((p) => {
                const firstSlide = p.slides[0];
                return (
                  <div
                    key={p.id}
                    onClick={() => {
                      onSelectId(p.id);
                      setActiveSlideIdx(0);
                      setSelectedElId(null);
                      setOverviewMode(false);
                    }}
                    className="group flex cursor-pointer flex-col justify-between overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs transition-all hover:-translate-y-0.5 hover:border-[var(--accent)] hover:shadow-md dark:border-slate-800 dark:bg-[#141720]"
                  >
                    <div
                      style={{
                        backgroundColor: firstSlide?.background || '#ffffff',
                        backgroundImage: firstSlide?.bgGradient || undefined,
                      }}
                      className="relative h-36 w-full overflow-hidden border-b border-slate-200/70"
                    >
                      {firstSlide && (
                        <div
                          style={{ width: '960px', height: '540px', transform: 'scale(0.32)', transformOrigin: 'top left' }}
                          className="pointer-events-none relative"
                        >
                          {firstSlide.elements.map((el) => (
                            <div
                              key={el.id}
                              style={{ left: `${el.x}px`, top: `${el.y}px`, width: `${el.width}px`, height: `${el.height}px` }}
                              className="absolute"
                            >
                              {renderElementContent(el, false)}
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                    <div className="p-4">
                      <h3 className="font-display line-clamp-1 text-sm font-semibold text-slate-900 group-hover:text-[var(--accent)] dark:text-white">
                        {p.title}
                      </h3>
                      <div className="mt-1 text-[11px] text-slate-500">
                        {p.slides.length} {p.slides.length === 1 ? 'Folie' : 'Folien'} ·{' '}
                        {new Date(p.updatedAt).toLocaleDateString('de-DE')}
                      </div>
                      <div className="mt-3 flex items-center justify-between border-t border-slate-100 pt-2.5 dark:border-slate-800">
                        <span className="text-xs font-semibold text-[var(--accent)]">Öffnen &amp; bearbeiten →</span>
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            onChangePresentations(presentations.filter((x) => x.id !== p.id));
                          }}
                          className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-red-600 dark:hover:bg-slate-800"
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
          </div>
        </div>
      )}

      {/* Fullscreen Presentation Mode with Real Transitions, Step Animations, Notes & Laser */}
      {presenting && activePres && activeSlide && (
        <div
          onMouseMove={(e) => {
            if (laserEnabled) setLaserPos({ x: e.clientX, y: e.clientY });
          }}
          className={`fixed inset-0 z-50 flex flex-col items-center justify-center bg-black p-6 ${
            laserEnabled ? 'cursor-none' : ''
          }`}
        >
          <button
            onClick={() => {
              setPresenting(false);
              setLaserEnabled(false);
            }}
            className="absolute right-6 top-5 z-20 rounded-full bg-white/15 p-2 text-white hover:bg-white/25"
            title="Beenden (Esc)"
          >
            <X className="h-5 w-5" />
          </button>

          <div
            onClick={goNextInPresentation}
            style={{
              width: `${Math.round(960 * presentScale)}px`,
              height: `${Math.round(540 * presentScale)}px`,
              perspective: '1200px',
            }}
            className="relative flex items-center justify-center"
          >
            <AnimatePresence mode="wait">
              <motion.div
                key={activeSlide.id}
                {...getSlideMotionProps(activeSlide.transition, activeSlide.transitionDurationMs, reducedMotion)}
                style={{
                  width: '960px',
                  height: '540px',
                  transform: `scale(${presentScale})`,
                  transformOrigin: 'center center',
                  backgroundColor: activeSlide.background,
                  backgroundImage: activeSlide.bgGradient || undefined,
                }}
                className="relative shrink-0 overflow-hidden rounded-xl shadow-2xl"
              >
                <div
                  className="pointer-events-none absolute inset-0"
                  style={getSlidePatternCss(activeSlide.bgPattern, isColorDark(activeSlide.background))}
                />

                {activeSlide.elements.map((el, idx) => {
                  const isRevealed = (el.animationOrder || 0) <= revealedStep;
                  const animProps = getElementAnimationProps(
                    el,
                    activeSlide.animation,
                    idx,
                    isRevealed,
                    reducedMotion
                  );
                  return (
                    <motion.div
                      key={el.id}
                      {...animProps}
                      style={{
                        left: `${el.x}px`,
                        top: `${el.y}px`,
                        width: `${el.width}px`,
                        height: `${el.height}px`,
                        rotate: el.rotationDeg || 0,
                        pointerEvents: isRevealed ? 'auto' : 'none',
                      }}
                      className="absolute"
                    >
                      {renderElementContent(el, false)}
                    </motion.div>
                  );
                })}

                {(activeSlide.footerText || activeSlide.showSlideNumber !== false) && (
                  <div
                    className={`pointer-events-none absolute bottom-3 left-8 right-8 flex items-center justify-between text-[11px] font-mono-tabular ${
                      isColorDark(activeSlide.background) ? 'text-white/50' : 'text-slate-400'
                    }`}
                  >
                    <span>{activeSlide.footerText || ''}</span>
                    <span>
                      {activeSlide.showSlideNumber !== false
                        ? `${activeSlideIdx + 1} / ${activePres.slides.length}`
                        : ''}
                    </span>
                  </div>
                )}
              </motion.div>
            </AnimatePresence>
          </div>

          {showPresenterNotes && (
            <div className="mt-3 w-full max-w-3xl rounded-xl border border-white/15 bg-slate-900/90 px-4 py-2.5 text-xs text-slate-200">
              <div className="mb-0.5 text-[10px] font-semibold uppercase tracking-wide text-slate-400">
                Vortragsnotizen · Folie {activeSlideIdx + 1}
              </div>
              <p className="whitespace-pre-wrap">{activeSlide.notes || 'Keine Notizen zu dieser Folie hinterlegt.'}</p>
            </div>
          )}

          <div className="mt-4 flex flex-wrap items-center gap-3 text-xs text-white">
            <button
              onClick={goPrevInPresentation}
              disabled={activeSlideIdx === 0 && revealedStep === 0}
              className="rounded-lg bg-white/15 p-2 hover:bg-white/25 disabled:opacity-40"
              title="Zurück (Pfeil links)"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <span className="font-mono-tabular">
              Folie {activeSlideIdx + 1} / {activePres.slides.length}
              {maxSlideStep > 0 ? ` · Schritt ${revealedStep} / ${maxSlideStep}` : ''}
            </span>
            <button
              onClick={goNextInPresentation}
              disabled={activeSlideIdx === activePres.slides.length - 1 && revealedStep >= maxSlideStep}
              className="rounded-lg bg-white/15 p-2 hover:bg-white/25 disabled:opacity-40"
              title="Weiter (Pfeil rechts / Leertaste)"
            >
              <ChevronRight className="h-4 w-4" />
            </button>

            <div className="mx-1 h-4 w-px bg-white/20" />

            <button
              onClick={() => setRevealedStep(0)}
              className="flex items-center gap-1 rounded-lg bg-white/10 px-2.5 py-1.5 hover:bg-white/20"
              title="Folie von vorn abspielen"
            >
              <RotateCcw className="h-3.5 w-3.5" /> Neustart
            </button>
            <button
              onClick={() => setShowPresenterNotes((v) => !v)}
              className={`flex items-center gap-1 rounded-lg px-2.5 py-1.5 ${
                showPresenterNotes ? 'bg-[var(--accent)] text-white' : 'bg-white/10 hover:bg-white/20'
              }`}
              title="Notizen anzeigen (Taste N)"
            >
              <StickyNote className="h-3.5 w-3.5" /> Notizen
            </button>
            <button
              onClick={() => setLaserEnabled((v) => !v)}
              className={`flex items-center gap-1 rounded-lg px-2.5 py-1.5 ${
                laserEnabled ? 'bg-red-600 text-white' : 'bg-white/10 hover:bg-white/20'
              }`}
              title="Laserpointer ein/aus (Taste L)"
            >
              <Crosshair className="h-3.5 w-3.5" /> Laser
            </button>
          </div>

          {laserEnabled && laserPos && (
            <div
              style={{ left: laserPos.x, top: laserPos.y }}
              className="pointer-events-none fixed z-50 h-4 w-4 -translate-x-1/2 -translate-y-1/2 rounded-full bg-red-500 shadow-[0_0_16px_4px_rgba(239,68,68,0.85)]"
            />
          )}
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
              style={{
                width: '960px',
                height: '540px',
                backgroundColor: sl.background,
                backgroundImage: sl.bgGradient || undefined,
              }}
              className="print-only-slide relative overflow-hidden"
            >
              <div
                className="pointer-events-none absolute inset-0"
                style={getSlidePatternCss(sl.bgPattern, isColorDark(sl.background))}
              />
              {sl.elements.map((el) => (
                <div
                  key={el.id}
                  style={{
                    left: `${el.x}px`,
                    top: `${el.y}px`,
                    width: `${el.width}px`,
                    height: `${el.height}px`,
                    transform: el.rotationDeg ? `rotate(${el.rotationDeg}deg)` : undefined,
                  }}
                  className="absolute"
                >
                  {renderElementContent(el, false)}
                </div>
              ))}
              {(sl.footerText || sl.showSlideNumber !== false) && (
                <div
                  className={`pointer-events-none absolute bottom-3 left-8 right-8 flex items-center justify-between text-[11px] font-mono-tabular ${
                    isColorDark(sl.background) ? 'text-white/50' : 'text-slate-400'
                  }`}
                >
                  <span>{sl.footerText || ''}</span>
                  <span>{sl.showSlideNumber !== false ? `${idx + 1} / ${activePres.slides.length}` : ''}</span>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
