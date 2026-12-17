import { PresentationElement, PresentationSlide } from '../types/studio';
import { uid } from '../services/storage';

export interface PresentationTheme {
  id: string;
  name: string;
  subtitle: string;
  background: string;
  bgGradient?: string;
  bgPattern: NonNullable<PresentationSlide['bgPattern']>;
  accentColor: string;
  titleColor: string;
  textColor: string;
  cardBg: string;
  cardBorder: string;
  fontFamily: string;
}

export const PRESENTATION_THEMES: PresentationTheme[] = [
  {
    id: 'klar',
    name: 'Klar & Modern',
    subtitle: 'Weißer Hintergrund, tiefes Anthrazit, klarer Fokus',
    background: '#ffffff',
    bgPattern: 'none',
    accentColor: '#0071e3',
    titleColor: '#0f172a',
    textColor: '#334155',
    cardBg: '#f8fafc',
    cardBorder: '#cbd5e1',
    fontFamily: 'Plus Jakarta Sans',
  },
  {
    id: 'mitternacht',
    name: 'Mitternacht Studio',
    subtitle: 'Dunkelblau-Indigo Verlauf für Beamer & abgedunkelte Räume',
    background: '#0f172a',
    bgGradient: 'linear-gradient(135deg, #0f172a 0%, #1e293b 55%, #172554 100%)',
    bgPattern: 'dots',
    accentColor: '#38bdf8',
    titleColor: '#f8fafc',
    textColor: '#cbd5e1',
    cardBg: '#1e293b',
    cardBorder: '#334155',
    fontFamily: 'Plus Jakarta Sans',
  },
  {
    id: 'tafel',
    name: 'Tafel & Kreide',
    subtitle: 'Klassisches Schiefergrün mit warmen Kreide-Tönen',
    background: '#14332b',
    bgGradient: 'linear-gradient(160deg, #14332b 0%, #0f2922 100%)',
    bgPattern: 'none',
    accentColor: '#fbbf24',
    titleColor: '#fef9c3',
    textColor: '#ecfdf5',
    cardBg: '#1b4338',
    cardBorder: '#34d399',
    fontFamily: 'DM Sans',
  },
  {
    id: 'biologie',
    name: 'Natur & Salbei',
    subtitle: 'Frisches Salbeigrün mit sanftem Punktraster',
    background: '#f2f7f4',
    bgGradient: 'linear-gradient(145deg, #f2f7f4 0%, #e4efe9 100%)',
    bgPattern: 'dots',
    accentColor: '#15803d',
    titleColor: '#14532d',
    textColor: '#1e293b',
    cardBg: '#ffffff',
    cardBorder: '#86efac',
    fontFamily: 'DM Sans',
  },
  {
    id: 'editorial',
    name: 'Editorial & Kultur',
    subtitle: 'Warmes Elfenbein & klassische Serifen für Deutsch/Geschichte',
    background: '#faf7f2',
    bgPattern: 'none',
    accentColor: '#b45309',
    titleColor: '#1c1917',
    textColor: '#44403c',
    cardBg: '#ffffff',
    cardBorder: '#e7e5e4',
    fontFamily: 'Georgia',
  },
  {
    id: 'physik',
    name: 'Labor & Technik',
    subtitle: 'Kühles Dunkelgrau mit präzisen Rasterlinien',
    background: '#111827',
    bgGradient: 'linear-gradient(135deg, #111827 0%, #0f172a 100%)',
    bgPattern: 'grid',
    accentColor: '#22d3ee',
    titleColor: '#f8fafc',
    textColor: '#cbd5e1',
    cardBg: '#1f2937',
    cardBorder: '#0891b2',
    fontFamily: 'DM Sans',
  },
  {
    id: 'sonnenaufgang',
    name: 'Kreativ & Warm',
    subtitle: 'Sanfter Pfirsich-Verlauf für Projektvorstellungen',
    background: '#fff7ed',
    bgGradient: 'linear-gradient(135deg, #fff7ed 0%, #ffedd5 100%)',
    bgPattern: 'none',
    accentColor: '#ea580c',
    titleColor: '#7c2d12',
    textColor: '#431407',
    cardBg: '#ffffff',
    cardBorder: '#fdba74',
    fontFamily: 'Plus Jakarta Sans',
  },
  {
    id: 'swiss',
    name: 'Swiss Minimal',
    subtitle: 'Kontrastreiches Design mit klaren Linien und Signalrot',
    background: '#fafafa',
    bgPattern: 'diagonal',
    accentColor: '#dc2626',
    titleColor: '#09090b',
    textColor: '#27272a',
    cardBg: '#ffffff',
    cardBorder: '#18181b',
    fontFamily: 'Plus Jakarta Sans',
  },
  {
    id: 'mathe',
    name: 'Mathe-Karofolie',
    subtitle: 'Subtiles Koordinaten-Raster für Herleitungen & Beweise',
    background: '#ffffff',
    bgPattern: 'grid',
    accentColor: '#2563eb',
    titleColor: '#1e3a8a',
    textColor: '#1e293b',
    cardBg: '#eff6ff',
    cardBorder: '#93c5fd',
    fontFamily: 'DM Sans',
  },
  {
    id: 'akademisch',
    name: 'Akademisch Royal',
    subtitle: 'Dunkelblau & Gold-Akzent für Vorträge und Abitur-Referate',
    background: '#172554',
    bgGradient: 'linear-gradient(135deg, #172554 0%, #0f172a 100%)',
    bgPattern: 'none',
    accentColor: '#eab308',
    titleColor: '#fefce8',
    textColor: '#e2e8f0',
    cardBg: '#1e3a8a',
    cardBorder: '#facc15',
    fontFamily: 'Georgia',
  },
];

export type SlideLayoutKind =
  | 'title'
  | 'titleText'
  | 'twoCol'
  | 'focusCard'
  | 'threeCards'
  | 'blank';

export function buildSlideFromLayout(
  layout: SlideLayoutKind,
  theme: PresentationTheme,
  slideNum: number
): PresentationSlide {
  const baseTitle: PresentationElement = {
    id: uid('pe'),
    type: 'text',
    x: 64,
    y: 42,
    width: 832,
    height: 60,
    content: `Folienüberschrift ${slideNum}`,
    fontSize: 32,
    fontWeight: 'bold',
    fontFamily: theme.fontFamily,
    textColor: theme.titleColor,
    animationEffect: 'slideUp',
    animationDurationMs: 450,
    animationOrder: 0,
  };

  let elements: PresentationElement[] = [];

  if (layout === 'title') {
    elements = [
      {
        id: uid('pe'),
        type: 'text',
        x: 80,
        y: 165,
        width: 800,
        height: 95,
        content: 'Präsentationstitel',
        fontSize: 44,
        fontWeight: 'bold',
        fontFamily: theme.fontFamily,
        textColor: theme.titleColor,
        align: 'center',
        animationEffect: 'zoomIn',
        animationDurationMs: 550,
        animationOrder: 0,
      },
      {
        id: uid('pe'),
        type: 'text',
        x: 160,
        y: 270,
        width: 640,
        height: 55,
        content: 'Untertitel · Fach · Datum',
        fontSize: 20,
        fontFamily: theme.fontFamily,
        textColor: theme.accentColor,
        align: 'center',
        animationEffect: 'fadeIn',
        animationDelayMs: 220,
        animationDurationMs: 500,
        animationOrder: 0,
      },
    ];
  } else if (layout === 'titleText') {
    elements = [
      baseTitle,
      {
        id: uid('pe'),
        type: 'text',
        x: 64,
        y: 124,
        width: 832,
        height: 330,
        content:
          '• Erster wichtiger Gedanke oder Lerninhalt\n• Zweiter Aspekt mit verständlichem Beispiel\n• Drittes Ergebnis zur Diskussion in der Klasse',
        fontSize: 22,
        fontFamily: theme.fontFamily,
        textColor: theme.textColor,
        bgColor: theme.cardBg,
        borderColor: theme.cardBorder,
        borderWidth: 1,
        borderRadius: 16,
        boxShadow: true,
        animationEffect: 'slideUp',
        animationDelayMs: 150,
        animationDurationMs: 500,
        animationOrder: 0,
      },
    ];
  } else if (layout === 'twoCol') {
    elements = [
      baseTitle,
      {
        id: uid('pe'),
        type: 'shape',
        shapeKind: 'rounded',
        x: 64,
        y: 128,
        width: 400,
        height: 340,
        content: 'Linke Spalte\n\n• Merkmal A\n• Merkmal B',
        fontSize: 20,
        fontFamily: theme.fontFamily,
        textColor: theme.textColor,
        bgColor: theme.cardBg,
        borderColor: theme.cardBorder,
        borderWidth: 1,
        borderRadius: 16,
        align: 'left',
        boxShadow: true,
        animationEffect: 'slideLeft',
        animationDurationMs: 500,
        animationOrder: 1,
      },
      {
        id: uid('pe'),
        type: 'shape',
        shapeKind: 'rounded',
        x: 496,
        y: 128,
        width: 400,
        height: 340,
        content: 'Rechte Spalte\n\n• Vergleichspunkt 1\n• Vergleichspunkt 2',
        fontSize: 20,
        fontFamily: theme.fontFamily,
        textColor: theme.textColor,
        bgColor: theme.cardBg,
        borderColor: theme.accentColor,
        borderWidth: 2,
        borderRadius: 16,
        align: 'left',
        boxShadow: true,
        animationEffect: 'slideRight',
        animationDurationMs: 500,
        animationOrder: 2,
      },
    ];
  } else if (layout === 'focusCard') {
    elements = [
      baseTitle,
      {
        id: uid('pe'),
        type: 'shape',
        shapeKind: 'rounded',
        x: 110,
        y: 160,
        width: 740,
        height: 240,
        content: 'Zentraler Merksatz oder Leitfrage für das Unterrichtsgespräch',
        fontSize: 26,
        fontWeight: 'bold',
        fontFamily: theme.fontFamily,
        textColor: theme.titleColor,
        bgColor: theme.cardBg,
        borderColor: theme.accentColor,
        borderWidth: 2,
        borderRadius: 20,
        align: 'center',
        boxShadow: true,
        animationEffect: 'bounce',
        animationDurationMs: 600,
        animationOrder: 1,
      },
    ];
  } else if (layout === 'threeCards') {
    elements = [
      baseTitle,
      ...[0, 1, 2].map((i) => ({
        id: uid('pe'),
        type: 'shape' as const,
        shapeKind: 'rounded' as const,
        x: 64 + i * 288,
        y: 136,
        width: 256,
        height: 320,
        content: `0${i + 1}. Punkt\n\nKurze Erklärung hier einfügen.`,
        fontSize: 18,
        fontFamily: theme.fontFamily,
        textColor: theme.textColor,
        bgColor: theme.cardBg,
        borderColor: theme.cardBorder,
        borderWidth: 1,
        borderRadius: 16,
        align: 'center' as const,
        boxShadow: true,
        animationEffect: 'slideUp' as const,
        animationDelayMs: i * 120,
        animationDurationMs: 450,
        animationOrder: i + 1,
      })),
    ];
  }

  return {
    id: uid('sl'),
    title: layout === 'title' ? 'Titelfolie' : `Folie ${slideNum}`,
    background: theme.background,
    bgGradient: theme.bgGradient,
    bgPattern: theme.bgPattern,
    themeId: theme.id,
    accentColor: theme.accentColor,
    showSlideNumber: true,
    transition: 'slide',
    transitionDurationMs: 420,
    animation: 'stagger',
    notes: '',
    elements,
  };
}

export function getSlidePatternCss(pattern?: PresentationSlide['bgPattern'], isDark?: boolean): React.CSSProperties {
  if (!pattern || pattern === 'none') return {};
  const stroke = isDark ? 'rgba(255,255,255,0.12)' : 'rgba(15,23,42,0.09)';
  if (pattern === 'dots') {
    return {
      backgroundImage: `radial-gradient(${stroke} 1.3px, transparent 1.3px)`,
      backgroundSize: '20px 20px',
    };
  }
  if (pattern === 'grid') {
    return {
      backgroundImage: `linear-gradient(to right, ${stroke} 1px, transparent 1px), linear-gradient(to bottom, ${stroke} 1px, transparent 1px)`,
      backgroundSize: '28px 28px',
    };
  }
  if (pattern === 'diagonal') {
    return {
      backgroundImage: `repeating-linear-gradient(45deg, ${stroke} 0, ${stroke} 1px, transparent 1px, transparent 14px)`,
    };
  }
  return {};
}
