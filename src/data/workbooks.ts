import { WORKBOOKS_PART_1 } from './workbooksPart1';
import { WORKBOOKS_PART_2 } from './workbooksPart2';
import { WORKBOOKS_PART_3 } from './workbooksPart3';
import { Workbook } from './workbookTypes';

export const ALL_WORKBOOKS: Workbook[] = [...WORKBOOKS_PART_1, ...WORKBOOKS_PART_2, ...WORKBOOKS_PART_3];

/**
 * Editorial publisher-grade SVG cover artwork for slots beyond the 6 generated images
 * (Geschichte & Geografie).
 */
export function getWorkbookCoverSvg(key: 'geschichte' | 'geografie', grayscale = false): string {
  if (key === 'geschichte') {
    const bg = grayscale ? '#f8fafc' : '#92400e';
    const bg2 = grayscale ? '#e2e8f0' : '#78350f';
    const gold = grayscale ? '#334155' : '#fbbf24';
    const cream = grayscale ? '#ffffff' : '#fef3c7';
    const stone = grayscale ? '#cbd5e1' : '#fde68a';
    const ink = grayscale ? '#0f172a' : '#451a03';
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 420" width="100%" height="100%" preserveAspectRatio="xMidYMid slice" style="display:block">
      <rect width="600" height="420" fill="${bg}"/>
      <circle cx="485" cy="115" r="145" fill="${bg2}" opacity="0.72"/>
      <circle cx="110" cy="360" r="110" fill="${bg2}" opacity="0.55"/>
      <!-- Sun disc -->
      <circle cx="458" cy="116" r="46" fill="${gold}"/>
      <!-- Stylized Pyramids -->
      <polygon points="85,320 205,152 325,320" fill="${stone}"/>
      <polygon points="205,152 325,320 232,320" fill="${gold}"/>
      <polygon points="245,320 335,205 425,320" fill="${cream}"/>
      <polygon points="335,205 425,320 355,320" fill="${stone}"/>
      <!-- Classical column -->
      <g transform="translate(462,190)">
        <rect x="0" y="0" width="66" height="12" rx="2" fill="${cream}"/>
        <rect x="6" y="12" width="54" height="10" fill="${stone}"/>
        <rect x="11" y="22" width="44" height="96" fill="${cream}"/>
        <line x1="21" y1="24" x2="21" y2="116" stroke="${ink}" stroke-opacity="0.25" stroke-width="3"/>
        <line x1="33" y1="24" x2="33" y2="116" stroke="${ink}" stroke-opacity="0.25" stroke-width="3"/>
        <line x1="45" y1="24" x2="45" y2="116" stroke="${ink}" stroke-opacity="0.25" stroke-width="3"/>
        <rect x="2" y="118" width="62" height="12" rx="2" fill="${stone}"/>
      </g>
      <!-- Ancient scroll -->
      <g transform="translate(52,88) rotate(-8)">
        <rect x="0" y="10" width="128" height="72" rx="6" fill="${cream}" stroke="${ink}" stroke-width="3"/>
        <rect x="-10" y="4" width="18" height="84" rx="8" fill="${gold}" stroke="${ink}" stroke-width="2.5"/>
        <rect x="120" y="4" width="18" height="84" rx="8" fill="${gold}" stroke="${ink}" stroke-width="2.5"/>
        <line x1="22" y1="30" x2="104" y2="30" stroke="${ink}" stroke-width="4" stroke-linecap="round" opacity="0.65"/>
        <line x1="22" y1="46" x2="92" y2="46" stroke="${ink}" stroke-width="4" stroke-linecap="round" opacity="0.5"/>
        <line x1="22" y1="62" x2="108" y2="62" stroke="${ink}" stroke-width="4" stroke-linecap="round" opacity="0.4"/>
      </g>
      <!-- Horizon & timeline band -->
      <rect x="0" y="320" width="600" height="100" fill="${bg2}"/>
      <line x1="56" y1="358" x2="544" y2="358" stroke="${cream}" stroke-width="3" stroke-linecap="round"/>
      <polygon points="544,350 562,358 544,366" fill="${cream}"/>
      <circle cx="132" cy="358" r="8" fill="${gold}"/>
      <circle cx="268" cy="358" r="8" fill="${gold}"/>
      <circle cx="404" cy="358" r="8" fill="${gold}"/>
    </svg>`;
  }

  // Geografie editorial SVG cover illustration
  const bg = grayscale ? '#f8fafc' : '#0369a1';
  const bg2 = grayscale ? '#e2e8f0' : '#0c4a6e';
  const land = grayscale ? '#64748b' : '#22c55e';
  const landDark = grayscale ? '#334155' : '#15803d';
  const water = grayscale ? '#f1f5f9' : '#38bdf8';
  const cream = grayscale ? '#ffffff' : '#f0f9ff';
  const gold = grayscale ? '#0f172a' : '#facc15';
  const red = grayscale ? '#1e293b' : '#ef4444';

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 420" width="100%" height="100%" preserveAspectRatio="xMidYMid slice" style="display:block">
    <rect width="600" height="420" fill="${bg}"/>
    <circle cx="300" cy="210" r="190" fill="${bg2}" opacity="0.35"/>
    <!-- Latitude/longitude backdrop lines -->
    <g stroke="${cream}" stroke-opacity="0.16" stroke-width="1.5" fill="none">
      <circle cx="300" cy="210" r="245"/>
      <line x1="0" y1="210" x2="600" y2="210"/>
      <line x1="300" y1="0" x2="300" y2="420"/>
    </g>
    <!-- Stylized Globe -->
    <g transform="translate(175,62)">
      <circle cx="125" cy="128" r="118" fill="${water}" stroke="${cream}" stroke-width="6"/>
      <!-- Grid lines -->
      <ellipse cx="125" cy="128" rx="56" ry="118" fill="none" stroke="${cream}" stroke-opacity="0.4" stroke-width="2"/>
      <line x1="7" y1="128" x2="243" y2="128" stroke="${cream}" stroke-opacity="0.45" stroke-width="2"/>
      <path d="M 24 72 Q 125 96 226 72" fill="none" stroke="${cream}" stroke-opacity="0.35" stroke-width="2"/>
      <path d="M 24 184 Q 125 160 226 184" fill="none" stroke="${cream}" stroke-opacity="0.35" stroke-width="2"/>
      <!-- Continents -->
      <path d="M 78 58 Q 112 42 132 68 Q 146 92 122 104 Q 98 110 88 90 Z" fill="${land}"/>
      <path d="M 132 102 Q 178 96 196 132 Q 190 176 154 198 Q 134 182 140 148 Q 118 134 132 102 Z" fill="${land}"/>
      <path d="M 52 122 Q 86 116 94 148 Q 82 178 60 166 Q 42 148 52 122 Z" fill="${landDark}"/>
      <!-- Gloss -->
      <path d="M 54 78 A 96 96 0 0 1 168 38" fill="none" stroke="#ffffff" stroke-opacity="0.45" stroke-width="8" stroke-linecap="round"/>
      <!-- Stand arc -->
      <path d="M 125 246 L 125 276" stroke="${cream}" stroke-width="8" stroke-linecap="round"/>
      <rect x="78" y="274" width="94" height="14" rx="7" fill="${cream}"/>
    </g>
    <!-- Compass Rose bottom-left -->
    <g transform="translate(88,286)">
      <circle cx="0" cy="0" r="52" fill="${cream}" stroke="${bg2}" stroke-width="4"/>
      <polygon points="0,-42 10,0 -10,0" fill="${red}"/>
      <polygon points="0,42 10,0 -10,0" fill="${bg2}"/>
      <polygon points="42,0 0,10 0,-10" fill="${gold}"/>
      <polygon points="-42,0 0,10 0,-10" fill="${bg}"/>
      <circle cx="0" cy="0" r="7" fill="${cream}" stroke="${bg2}" stroke-width="2.5"/>
    </g>
    <!-- Map Pin top-right -->
    <g transform="translate(492,98)">
      <path d="M 0 -46 C -26 -46 -44 -26 -44 -2 C -44 26 0 64 0 64 C 0 64 44 26 44 -2 C 44 -26 26 -46 0 -46 Z" fill="${red}" stroke="${cream}" stroke-width="5"/>
      <circle cx="0" cy="-6" r="15" fill="${cream}"/>
    </g>
    <!-- Mountain silhouette bottom-right -->
    <g transform="translate(425,256)">
      <polygon points="0,98 54,18 108,98" fill="${bg2}"/>
      <polygon points="54,18 72,46 58,42 46,48 36,44" fill="${cream}"/>
      <polygon points="46,98 92,38 138,98" fill="${landDark}"/>
      <polygon points="92,38 106,58 95,54 84,60 76,55" fill="${cream}"/>
    </g>
  </svg>`;
}
