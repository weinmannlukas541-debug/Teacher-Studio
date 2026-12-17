import { WorksheetProject } from '../types/studio';

export interface SheetDesignPreset {
  id: string;
  name: string;
  subtitle: string;
  previewBg: string;
  previewAccent: string;
  pageBgColor: string;
  pagePattern: NonNullable<WorksheetProject['pagePattern']>;
  pageBorderStyle: NonNullable<WorksheetProject['pageBorderStyle']>;
  elementFont: string;
  bannerBg: string;
  bannerText: string;
  cardBg: string;
  cardBorder: string;
  cardRadius: number;
  cardBorderStyle: 'solid' | 'dashed' | 'double';
}

export const SHEET_DESIGN_PRESETS: SheetDesignPreset[] = [
  {
    id: 'schlicht',
    name: '1. Klassisch Schlicht',
    subtitle: 'Reinweiß, klare Hairlines, hohe Lesbarkeit',
    previewBg: '#ffffff',
    previewAccent: '#0f172a',
    pageBgColor: '#ffffff',
    pagePattern: 'blank',
    pageBorderStyle: 'none',
    elementFont: 'DM Sans',
    bannerBg: '#f8fafc',
    bannerText: '#0f172a',
    cardBg: 'transparent',
    cardBorder: '#cbd5e1',
    cardRadius: 8,
    cardBorderStyle: 'solid',
  },
  {
    id: 'modern',
    name: '2. Modern Schulbuch',
    subtitle: 'Kräftiger Titelbalken, klares Kontrast-Layout',
    previewBg: '#f8fafc',
    previewAccent: '#0284c7',
    pageBgColor: '#ffffff',
    pagePattern: 'blank',
    pageBorderStyle: 'thin',
    elementFont: 'Plus Jakarta Sans',
    bannerBg: '#0284c7',
    bannerText: '#ffffff',
    cardBg: '#ffffff',
    cardBorder: '#bae6fd',
    cardRadius: 10,
    cardBorderStyle: 'solid',
  },
  {
    id: 'naturwissenschaft',
    name: '3. Labor & Naturwissenschaft',
    subtitle: 'Punktraster-Hintergrund, Cyan-Laborakzente',
    previewBg: '#f0fdfa',
    previewAccent: '#0d9488',
    pageBgColor: '#ffffff',
    pagePattern: 'dots',
    pageBorderStyle: 'thin',
    elementFont: 'Plus Jakarta Sans',
    bannerBg: '#0f766e',
    bannerText: '#ffffff',
    cardBg: '#f8fafc',
    cardBorder: '#99f6e4',
    cardRadius: 8,
    cardBorderStyle: 'solid',
  },
  {
    id: 'karo5',
    name: '4. Mathe-Karoblatt (5 mm)',
    subtitle: 'Durchgehendes Rechenkästchen-Blatt auf ganzer Seite',
    previewBg: '#f8fafc',
    previewAccent: '#2563eb',
    pageBgColor: '#ffffff',
    pagePattern: 'grid5',
    pageBorderStyle: 'none',
    elementFont: 'DM Sans',
    bannerBg: '#1e40af',
    bannerText: '#ffffff',
    cardBg: '#ffffff',
    cardBorder: '#93c5fd',
    cardRadius: 6,
    cardBorderStyle: 'solid',
  },
  {
    id: 'liniert',
    name: '5. Schreibblatt Liniert',
    subtitle: 'Durchgehende Schreiblinien für Aufsatz & Deutsch',
    previewBg: '#fffdf7',
    previewAccent: '#b45309',
    pageBgColor: '#ffffff',
    pagePattern: 'lined',
    pageBorderStyle: 'none',
    elementFont: 'Georgia',
    bannerBg: '#fffbeb',
    bannerText: '#78350f',
    cardBg: '#ffffff',
    cardBorder: '#fcd34d',
    cardRadius: 6,
    cardBorderStyle: 'solid',
  },
  {
    id: 'kreativ',
    name: '6. Kreativ & Freundlich',
    subtitle: 'Warme Pastelltöne & weiche Rundungen für Sek I / Grundschule',
    previewBg: '#fff7ed',
    previewAccent: '#ea580c',
    pageBgColor: '#fffdf9',
    pagePattern: 'blank',
    pageBorderStyle: 'corners',
    elementFont: 'Plus Jakarta Sans',
    bannerBg: '#f97316',
    bannerText: '#ffffff',
    cardBg: '#fff7ed',
    cardBorder: '#fdba74',
    cardRadius: 16,
    cardBorderStyle: 'solid',
  },
  {
    id: 'pruefung',
    name: '7. Formales Prüfungsblatt',
    subtitle: 'Doppelrahmen, strenge Kontur für Tests & Arbeiten',
    previewBg: '#f8fafc',
    previewAccent: '#1e293b',
    pageBgColor: '#ffffff',
    pagePattern: 'blank',
    pageBorderStyle: 'double',
    elementFont: 'Georgia',
    bannerBg: '#0f172a',
    bannerText: '#ffffff',
    cardBg: '#ffffff',
    cardBorder: '#475569',
    cardRadius: 2,
    cardBorderStyle: 'double',
  },
  {
    id: 'kompakt',
    name: '8. Tintenspar & Öko-Kompakt',
    subtitle: 'Minimale Flächenfüllung, optimiert für Schwarz-Weiß-Druck',
    previewBg: '#ffffff',
    previewAccent: '#475569',
    pageBgColor: '#ffffff',
    pagePattern: 'blank',
    pageBorderStyle: 'none',
    elementFont: 'DM Sans',
    bannerBg: 'transparent',
    bannerText: '#0f172a',
    cardBg: 'transparent',
    cardBorder: '#94a3b8',
    cardRadius: 4,
    cardBorderStyle: 'solid',
  },
  {
    id: 'stationen',
    name: '9. Stationen & Schnittkarten',
    subtitle: 'Gestrichelte Schnittmarken-Kästen zum Ausschneiden',
    previewBg: '#f5f3ff',
    previewAccent: '#6d28d9',
    pageBgColor: '#ffffff',
    pagePattern: 'blank',
    pageBorderStyle: 'dashed',
    elementFont: 'Plus Jakarta Sans',
    bannerBg: '#5b21b6',
    bannerText: '#ffffff',
    cardBg: '#faf5ff',
    cardBorder: '#a78bfa',
    cardRadius: 12,
    cardBorderStyle: 'dashed',
  },
  {
    id: 'editorial',
    name: '10. Quellen- & Lesejournal',
    subtitle: 'Elfenbein-Ton, klassische Serifen für Geschichte & Ethik',
    previewBg: '#faf6ee',
    previewAccent: '#854d0e',
    pageBgColor: '#fdfbf5',
    pagePattern: 'blank',
    pageBorderStyle: 'corners',
    elementFont: 'Georgia',
    bannerBg: '#451a03',
    bannerText: '#fef3c7',
    cardBg: '#fffdf8',
    cardBorder: '#d6c7a9',
    cardRadius: 4,
    cardBorderStyle: 'solid',
  },
];

export interface SchoolClipartItem {
  id: string;
  label: string;
  category: string;
  dataUrl: string;
}

function svgToDataUrl(svg: string): string {
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg.trim())}`;
}

export const SCHOOL_CLIPARTS: SchoolClipartItem[] = [
  {
    id: 'clip_geodreieck',
    label: 'Geodreieck',
    category: 'Mathe',
    dataUrl: svgToDataUrl(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 120"><polygon points="10,105 190,105 100,15" fill="#e0f2fe" stroke="#0284c7" stroke-width="3"/><polygon points="65,90 135,90 100,52" fill="#ffffff" stroke="#0284c7" stroke-width="2"/><line x1="100" y1="15" x2="100" y2="105" stroke="#0284c7" stroke-width="1.5" stroke-dasharray="4 3"/></svg>`),
  },
  {
    id: 'clip_mikroskop',
    label: 'Mikroskop',
    category: 'Biologie',
    dataUrl: svgToDataUrl(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 160 180"><rect x="30" y="150" width="100" height="14" rx="4" fill="#334155"/><path d="M95 150 C130 130 130 65 92 50" fill="none" stroke="#475569" stroke-width="10" stroke-linecap="round"/><rect x="65" y="25" width="18" height="60" rx="3" transform="rotate(-22 74 55)" fill="#0d9488"/><rect x="42" y="112" width="54" height="8" rx="2" fill="#0f172a"/><circle cx="96" cy="90" r="10" fill="#cbd5e1" stroke="#334155" stroke-width="3"/></svg>`),
  },
  {
    id: 'clip_reagenzglas',
    label: 'Reagenzgläser',
    category: 'Chemie',
    dataUrl: svgToDataUrl(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 180 160"><rect x="45" y="24" width="28" height="106" rx="14" fill="#ecfeff" stroke="#0891b2" stroke-width="3"/><rect x="48" y="80" width="22" height="47" rx="11" fill="#06b6d4" opacity="0.6"/><rect x="102" y="34" width="28" height="96" rx="14" fill="#fef3c7" stroke="#d97706" stroke-width="3"/><rect x="105" y="88" width="22" height="39" rx="11" fill="#f59e0b" opacity="0.65"/><circle cx="58" cy="64" r="4" fill="#0891b2"/><circle cx="116" cy="70" r="4" fill="#d97706"/></svg>`),
  },
  {
    id: 'clip_gluhbirne',
    label: 'Idee / Merksatz',
    category: 'Allgemein',
    dataUrl: svgToDataUrl(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 140 160"><path d="M70 20 C42 20 26 42 26 65 C26 84 38 96 46 108 L94 108 C102 96 114 84 114 65 C114 42 98 20 70 20 Z" fill="#fef08a" stroke="#ca8a04" stroke-width="4"/><rect x="52" y="114" width="36" height="10" rx="3" fill="#94a3b8"/><rect x="56" y="128" width="28" height="10" rx="4" fill="#64748b"/><path d="M58 75 L70 55 L82 75" fill="none" stroke="#a16207" stroke-width="3" stroke-linecap="round"/></svg>`),
  },
  {
    id: 'clip_buch',
    label: 'Aufgeschlagenes Buch',
    category: 'Deutsch',
    dataUrl: svgToDataUrl(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 130"><path d="M100 30 Q60 15 16 28 L16 108 Q60 95 100 110 Z" fill="#ffffff" stroke="#334155" stroke-width="3"/><path d="M100 30 Q140 15 184 28 L184 108 Q140 95 100 110 Z" fill="#f8fafc" stroke="#334155" stroke-width="3"/><line x1="34" y1="50" x2="82" y2="46" stroke="#94a3b8" stroke-width="3"/><line x1="34" y1="68" x2="82" y2="64" stroke="#94a3b8" stroke-width="3"/><line x1="118" y1="46" x2="166" y2="50" stroke="#94a3b8" stroke-width="3"/><line x1="118" y1="64" x2="166" y2="68" stroke="#94a3b8" stroke-width="3"/></svg>`),
  },
  {
    id: 'clip_globus',
    label: 'Globus / Erde',
    category: 'Geografie',
    dataUrl: svgToDataUrl(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 160 160"><circle cx="80" cy="72" r="48" fill="#dbeafe" stroke="#1d4ed8" stroke-width="3"/><ellipse cx="80" cy="72" rx="22" ry="48" fill="none" stroke="#1d4ed8" stroke-width="2"/><line x1="32" y1="72" x2="128" y2="72" stroke="#1d4ed8" stroke-width="2"/><path d="M40 48 Q80 56 120 48" fill="none" stroke="#1d4ed8" stroke-width="1.5"/><path d="M40 96 Q80 88 120 96" fill="none" stroke="#1d4ed8" stroke-width="1.5"/><path d="M52 138 L108 138 M80 120 L80 138" stroke="#334155" stroke-width="4" stroke-linecap="round"/></svg>`),
  },
  {
    id: 'clip_lupe',
    label: 'Lupe / Untersuchen',
    category: 'Allgemein',
    dataUrl: svgToDataUrl(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 160 160"><circle cx="68" cy="68" r="42" fill="#e0f2fe" stroke="#0f172a" stroke-width="5"/><line x1="99" y1="99" x2="140" y2="140" stroke="#0f172a" stroke-width="10" stroke-linecap="round"/><path d="M46 54 A28 28 0 0 1 78 40" fill="none" stroke="#ffffff" stroke-width="4" stroke-linecap="round"/></svg>`),
  },
  {
    id: 'clip_atom',
    label: 'Atommodell',
    category: 'Physik',
    dataUrl: svgToDataUrl(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 160 160"><ellipse cx="80" cy="80" rx="60" ry="22" fill="none" stroke="#2563eb" stroke-width="2.5"/><ellipse cx="80" cy="80" rx="60" ry="22" transform="rotate(60 80 80)" fill="none" stroke="#2563eb" stroke-width="2.5"/><ellipse cx="80" cy="80" rx="60" ry="22" transform="rotate(120 80 80)" fill="none" stroke="#2563eb" stroke-width="2.5"/><circle cx="80" cy="80" r="10" fill="#dc2626"/></svg>`),
  },
  {
    id: 'clip_pokal',
    label: 'Bonus / Sternaufgabe',
    category: 'Allgemein',
    dataUrl: svgToDataUrl(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 150 150"><path d="M45 25 L105 25 L100 72 C98 92 86 102 75 102 C64 102 52 92 50 72 Z" fill="#fde047" stroke="#b45309" stroke-width="3"/><path d="M45 35 L26 35 C26 60 36 72 48 72" fill="none" stroke="#b45309" stroke-width="3"/><path d="M105 35 L124 35 C124 60 114 72 102 72" fill="none" stroke="#b45309" stroke-width="3"/><rect x="68" y="102" width="14" height="22" fill="#d97706"/><rect x="48" y="124" width="54" height="10" rx="3" fill="#78350f"/></svg>`),
  },
  {
    id: 'clip_zahnrad',
    label: 'Technik / Mechanik',
    category: 'Technik',
    dataUrl: svgToDataUrl(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 150 150"><circle cx="75" cy="75" r="42" fill="#e2e8f0" stroke="#334155" stroke-width="8" stroke-dasharray="14 8"/><circle cx="75" cy="75" r="24" fill="#ffffff" stroke="#334155" stroke-width="3"/></svg>`),
  },
];
