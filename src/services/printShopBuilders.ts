export type CoverStyleId = 'geometric' | 'editorial' | 'pastel' | 'grid' | 'classic';
export type AwardStyleId = 'classic' | 'modern' | 'pastel' | 'royal';
export type RoomStyleId = 'banner' | 'solid' | 'minimal' | 'stripe';
export type IdCardStyleId = 'classic' | 'modern' | 'minimal' | 'gradient';

export interface SubjectCoverPreset {
  name: string;
  sub: string;
  color: string;
  icon: string;
}

export const SUBJECT_COVER_PRESETS: SubjectCoverPreset[] = [
  { name: 'Mathematik', sub: 'Zahlen, Terme & Geometrie', color: '#0284c7', icon: 'math' },
  { name: 'Deutsch', sub: 'Sprache, Lesen & Texte', color: '#dc2626', icon: 'book' },
  { name: 'Englisch', sub: 'Vocabulary, Grammar & Speaking', color: '#7c3aed', icon: 'globe' },
  { name: 'Biologie', sub: 'Natur, Mensch & Ökosysteme', color: '#15803d', icon: 'leaf' },
  { name: 'Physik', sub: 'Kräfte, Energie & Optik', color: '#d97706', icon: 'bolt' },
  { name: 'Chemie', sub: 'Stoffe, Reaktionen & Labor', color: '#0f766e', icon: 'flask' },
  { name: 'Geschichte', sub: 'Epochen, Quellen & Gesellschaft', color: '#b45309', icon: 'landmark' },
  { name: 'Geografie', sub: 'Erde, Räume & Klima', color: '#059669', icon: 'compass' },
  { name: 'Musik', sub: 'Rhythmus, Noten & Hören', color: '#9333ea', icon: 'music' },
  { name: 'Kunst', sub: 'Farbe, Form & Gestaltung', color: '#db2777', icon: 'palette' },
  { name: 'Sport', sub: 'Bewegung, Spiel & Fairness', color: '#ea580c', icon: 'ball' },
  { name: 'Ethik / Religion', sub: 'Werte, Fragen & Dialog', color: '#4f46e5', icon: 'heart' },
  { name: 'Informatik', sub: 'Logik, Code & Medien', color: '#0369a1', icon: 'code' },
  { name: 'Technik', sub: 'Konstruktion & Werkstatt', color: '#475569', icon: 'wrench' },
  { name: 'AES / Hauswirtschaft', sub: 'Alltag, Ernährung & Soziales', color: '#0d9488', icon: 'apple' },
  { name: 'Wirtschaft', sub: 'Markt, Geld & Beruf', color: '#1d4ed8', icon: 'briefcase' },
];

export const PRINT_ICON_OPTIONS: { id: string; label: string }[] = [
  { id: 'none', label: 'Ohne' },
  { id: 'star', label: 'Stern' },
  { id: 'trophy', label: 'Pokal' },
  { id: 'crown', label: 'Krone' },
  { id: 'math', label: 'Mathe' },
  { id: 'book', label: 'Buch' },
  { id: 'globe', label: 'Weltkugel' },
  { id: 'leaf', label: 'Blatt' },
  { id: 'bolt', label: 'Blitz / Physik' },
  { id: 'flask', label: 'Kolben / Chemie' },
  { id: 'landmark', label: 'Geschichte' },
  { id: 'compass', label: 'Kompass' },
  { id: 'palette', label: 'Kunst' },
  { id: 'music', label: 'Musik' },
  { id: 'ball', label: 'Sport' },
  { id: 'heart', label: 'Herz' },
  { id: 'code', label: 'Code / IT' },
  { id: 'wrench', label: 'Technik' },
  { id: 'door', label: 'Tür / Raum' },
  { id: 'apple', label: 'Apfel' },
  { id: 'briefcase', label: 'Wirtschaft' },
  { id: 'circle', label: 'Kreis' },
  { id: 'sun', label: 'Sonne' },
  { id: 'cloud', label: 'Wolke' },
  { id: 'rain', label: 'Regen' },
  { id: 'wind', label: 'Wind' },
  { id: 'snow', label: 'Schnee' },
  { id: 'chat', label: 'Sprechblase' },
  { id: 'check', label: 'Haken' },
  { id: 'user', label: 'Einzel' },
  { id: 'users', label: 'Partner' },
  { id: 'team', label: 'Gruppe' },
  { id: 'mute', label: 'Leise' },
  { id: 'hand', label: 'Melden' },
  { id: 'stop', label: 'Stopp' },
  { id: 'calendar', label: 'Kalender' },
];

export function renderPrintIconSvg(iconKey: string, stroke: string, size = 26): string {
  if (!iconKey || iconKey === 'none') return '';
  const s = `width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="${stroke}" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"`;
  switch (iconKey) {
    case 'trophy':
      return `<svg ${s}><path d="M6 9H4.5a2.5 2.5 0 0 1 0-5H6"/><path d="M18 9h1.5a2.5 2.5 0 0 0 0-5H18"/><path d="M4 22h16"/><path d="M10 14.66V17c0 .55-.47.98-.97 1.21C7.85 18.75 7 20.24 7 22"/><path d="M14 14.66V17c0 .55.47.98.97 1.21C16.15 18.75 17 20.24 17 22"/><path d="M18 2H6v7a6 6 0 0 0 12 0V2Z"/></svg>`;
    case 'crown':
      return `<svg ${s}><path d="m2 4 3 12h14l3-12-6 7-4-7-4 7-6-7zm3 16h14"/></svg>`;
    case 'bolt':
      return `<svg ${s}><polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/></svg>`;
    case 'flask':
      return `<svg ${s}><path d="M10 2v7.31L4.69 18.5A2 2 0 0 0 6.4 21h11.2a2 2 0 0 0 1.71-2.5L14 9.31V2"/><path d="M8.5 2h7"/><path d="M7 16h10"/></svg>`;
    case 'landmark':
      return `<svg ${s}><line x1="3" y1="22" x2="21" y2="22"/><line x1="6" y1="18" x2="6" y2="11"/><line x1="10" y1="18" x2="10" y2="11"/><line x1="14" y1="18" x2="14" y2="11"/><line x1="18" y1="18" x2="18" y2="11"/><polygon points="12 2 20 7 4 7"/></svg>`;
    case 'compass':
      return `<svg ${s}><circle cx="12" cy="12" r="10"/><polygon points="16.24 7.76 14.12 14.12 7.76 16.24 9.88 9.88 16.24 7.76"/></svg>`;
    case 'heart':
      return `<svg ${s}><path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z"/></svg>`;
    case 'code':
      return `<svg ${s}><polyline points="16 18 22 12 16 6"/><polyline points="8 6 2 12 8 18"/></svg>`;
    case 'wrench':
      return `<svg ${s}><path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z"/></svg>`;
    case 'door':
      return `<svg ${s}><path d="M13 4h3a2 2 0 0 1 2 2v14"/><path d="M2 20h3"/><path d="M13 20h9"/><path d="M10 12v.01"/><path d="M13 4.562v16.157a1 1 0 0 1-1.242.97L5 20V5.562a2 2 0 0 1 1.515-1.94l4-1A2 2 0 0 1 13 4.561Z"/></svg>`;
    case 'briefcase':
      return `<svg ${s}><rect width="20" height="14" x="2" y="7" rx="2" ry="2"/><path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16"/></svg>`;
    case 'math':
      return `<svg ${s}><rect x="4" y="2" width="16" height="20" rx="2"/><line x1="8" y1="7" x2="16" y2="7"/><line x1="8" y1="12" x2="10" y2="12"/><line x1="14" y1="12" x2="16" y2="12"/><line x1="8" y1="16" x2="10" y2="16"/><line x1="14" y1="16" x2="16" y2="16"/></svg>`;
    case 'book':
      return `<svg ${s}><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/></svg>`;
    case 'globe':
      return `<svg ${s}><circle cx="12" cy="12" r="9"/><line x1="3" y1="12" x2="21" y2="12"/><path d="M12 3a13 13 0 0 1 0 18 13 13 0 0 1 0-18"/></svg>`;
    case 'leaf':
      return `<svg ${s}><path d="M11 20A7 7 0 0 1 9.8 6.1C15.5 5 17 4.48 19 2c1 2 2 4.18 2 8 0 5.5-4.78 10-10 10Z"/><path d="M2 21c0-3 1.85-5.36 5.08-6"/></svg>`;
    case 'palette':
      return `<svg ${s}><circle cx="12" cy="12" r="9"/><circle cx="8" cy="10" r="1.2"/><circle cx="12" cy="7.5" r="1.2"/><circle cx="16" cy="10" r="1.2"/><circle cx="9.5" cy="14.5" r="1.2"/></svg>`;
    case 'music':
      return `<svg ${s}><path d="M9 18V5l12-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="18" cy="16" r="3"/></svg>`;
    case 'ball':
      return `<svg ${s}><circle cx="12" cy="12" r="9"/><path d="M3.5 9h17M3.5 15h17M12 3c2.5 3 2.5 15 0 18"/></svg>`;
    case 'circle':
      return `<svg ${s}><circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="2"/></svg>`;
    case 'apple':
      return `<svg ${s}><path d="M12 7c2-2 6-1.5 6 4 0 5-3 9-6 9s-6-4-6-9c0-5.5 4-6 6-4Z"/><path d="M12 7V3"/></svg>`;
    case 'sun':
      return `<svg ${s}><circle cx="12" cy="12" r="4"/><path d="M12 2v3M12 19v3M4.9 4.9l2.1 2.1M17 17l2.1 2.1M2 12h3M19 12h3M4.9 19.1L7 17M17 7l2.1-2.1"/></svg>`;
    case 'cloud':
      return `<svg ${s}><path d="M17.5 19H7a4.5 4.5 0 1 1 1.1-8.85A6 6 0 0 1 19 12a3.5 3.5 0 0 1-1.5 7Z"/></svg>`;
    case 'rain':
      return `<svg ${s}><path d="M17 15H7a4 4 0 1 1 1-7.8A5 5 0 0 1 17.5 9 3 3 0 0 1 17 15Z"/><path d="M9 18l-1 3M13 18l-1 3M17 18l-1 3"/></svg>`;
    case 'wind':
      return `<svg ${s}><path d="M3 9h11a3 3 0 1 0-3-3M3 13h14a3 3 0 1 1-3 3M3 17h7"/></svg>`;
    case 'snow':
      return `<svg ${s}><path d="M12 3v18M3 12h18M5.6 5.6l12.8 12.8M18.4 5.6L5.6 18.4"/></svg>`;
    case 'chat':
      return `<svg ${s}><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg>`;
    case 'check':
      return `<svg ${s}><polyline points="9 11 12 14 22 4"/><path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11"/></svg>`;
    case 'user':
      return `<svg ${s}><circle cx="12" cy="8" r="4"/><path d="M5 20a7 7 0 0 1 14 0"/></svg>`;
    case 'users':
      return `<svg ${s}><circle cx="9" cy="8" r="3"/><circle cx="16" cy="9" r="2.5"/><path d="M3 20a6 6 0 0 1 12 0M14 20a4.5 4.5 0 0 1 7-3.5"/></svg>`;
    case 'team':
      return `<svg ${s}><circle cx="12" cy="7" r="3"/><circle cx="6" cy="10" r="2.2"/><circle cx="18" cy="10" r="2.2"/><path d="M7 20a5 5 0 0 1 10 0M2 20a4 4 0 0 1 4-4M18 16a4 4 0 0 1 4 4"/></svg>`;
    case 'mute':
      return `<svg ${s}><path d="M11 5L6 9H2v6h4l5 4V5Z"/><line x1="22" y1="9" x2="16" y2="15"/><line x1="16" y1="9" x2="22" y2="15"/></svg>`;
    case 'hand':
      return `<svg ${s}><path d="M18 11V6a1.5 1.5 0 0 0-3 0v4M15 10V4.5a1.5 1.5 0 0 0-3 0V10M12 10V5.5a1.5 1.5 0 0 0-3 0V12M9 12V8a1.5 1.5 0 0 0-3 0v7a6 6 0 0 0 12 0v-4"/></svg>`;
    case 'stop':
      return `<svg ${s}><rect x="5" y="5" width="14" height="14" rx="2"/></svg>`;
    case 'calendar':
      return `<svg ${s}><rect x="3" y="5" width="18" height="16" rx="2"/><line x1="16" y1="3" x2="16" y2="7"/><line x1="8" y1="3" x2="8" y2="7"/><line x1="3" y1="10" x2="21" y2="10"/></svg>`;
    default:
      return `<svg ${s}><polygon points="12 2 15.1 8.3 22 9.3 17 14.1 18.2 21 12 17.7 5.8 21 7 14.1 2 9.3 8.9 8.3 12 2"/></svg>`;
  }
}

function esc(s: string): string {
  return String(s ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

export interface BinderCoverOptions {
  style: CoverStyleId;
  subject: string;
  subtitle: string;
  kicker: string;
  studentName: string;
  className: string;
  schoolYear: string;
  teacherName: string;
  schoolName: string;
  extraNote: string;
  icon: string;
  color: string;
  inkSaver: boolean;
  punchMargin: boolean;
  showStudentBox: boolean;
  showSchoolHeader: boolean;
}

export function renderBinderCoverPageHtml(o: BinderCoverOptions): string {
  const col = o.inkSaver ? '#0f172a' : o.color;
  const soft = o.inkSaver ? '#ffffff' : `${o.color}16`;
  const midSoft = o.inkSaver ? '#f8fafc' : `${o.color}28`;
  const barFg = o.inkSaver ? '#0f172a' : '#ffffff';
  const barBg = o.inkSaver ? '#ffffff' : o.color;
  const barBorder = o.inkSaver ? 'border:2px solid #0f172a;' : '';
  const padLeft = o.punchMargin ? '16mm' : '4mm';

  const infoField = (label: string, val: string) =>
    `<div class="cv-f"><span class="cv-fl">${label}</span><span class="cv-fv">${val.trim() ? esc(val) : '&nbsp;'}</span></div>`;

  const studentBox = o.showStudentBox
    ? `<div class="cv-info" style="border-color:${col}">
        ${infoField('NAME', o.studentName)}
        <div class="cv-info-row">
          ${infoField('KLASSE', o.className)}
          ${infoField('SCHULJAHR', o.schoolYear)}
        </div>
        ${infoField('LEHRKRAFT', o.teacherName)}
      </div>`
    : '';

  const iconLg =
    o.icon !== 'none'
      ? `<div class="cv-icon" style="border-color:${col};background:${soft}">${renderPrintIconSvg(o.icon, col, 64)}</div>`
      : '';

  const kickerHtml = o.kicker.trim() ? `<div class="cv-kicker" style="color:${col}">${esc(o.kicker)}</div>` : '';
  const schoolHtml =
    o.showSchoolHeader && o.schoolName.trim()
      ? `<div class="cv-school">${esc(o.schoolName)} · ${esc(o.schoolYear)}</div>`
      : '';

  const extraHtml = o.extraNote.trim() ? `<div class="cv-extra">${esc(o.extraNote)}</div>` : '';

  const baseCss = `<style>
    .cv-page { height: 274mm; padding: 4mm 4mm 4mm ${padLeft}; display:flex; flex-direction:column; page-break-after: always; }
    .cv-page:last-child { page-break-after: auto; }
    .cv-wrap { flex:1; border-radius: 6mm; overflow:hidden; position:relative; display:flex; flex-direction:column; justify-content:space-between; background:#ffffff; }
    .cv-school { font-size: 9.5pt; font-weight: 700; letter-spacing: 0.14em; text-transform: uppercase; color:#475569; }
    .cv-kicker { font-size: 10pt; font-weight: 800; letter-spacing: 0.22em; text-transform: uppercase; margin-bottom: 3mm; }
    .cv-title { font-size: 40pt; font-weight: 900; line-height: 1.04; letter-spacing: -0.02em; color:#0f172a; margin:0; word-break:break-word; }
    .cv-sub { font-size: 14pt; font-weight: 600; color:#475569; margin-top: 4mm; }
    .cv-icon { width: 32mm; height: 32mm; border-radius: 7mm; border: 2px solid; display:flex; align-items:center; justify-content:center; margin-bottom: 6mm; }
    .cv-info { border: 2px solid; border-radius: 4mm; padding: 5mm 6mm; background: #ffffff; display:flex; flex-direction:column; gap: 3.5mm; text-align:left; }
    .cv-info-row { display:grid; grid-template-columns: 1fr 1fr; gap: 5mm; }
    .cv-f { display:flex; flex-direction:column; }
    .cv-fl { font-size: 7pt; font-weight: 800; letter-spacing: 0.1em; color:#64748b; }
    .cv-fv { font-size: 12.5pt; font-weight: 700; color:#0f172a; border-bottom: 1.2px solid #94a3b8; min-height: 7mm; line-height: 1.45; }
    .cv-extra { font-size: 9pt; color:#64748b; margin-top: 3mm; font-weight: 600; text-align:center; }
  </style>`;

  if (o.style === 'geometric') {
    return `${baseCss}
      <div class="cv-page">
        <div class="cv-wrap" style="border:2.5px solid ${col};">
          <div style="background:${barBg};color:${barFg};${barBorder}padding:10mm 12mm 14mm;position:relative;overflow:hidden;">
            <div style="position:absolute;right:-14mm;top:-14mm;width:62mm;height:62mm;border-radius:999px;background:${o.inkSaver ? 'transparent' : 'rgba(255,255,255,0.14)'};border:${o.inkSaver ? '2px dashed #94a3b8' : 'none'};"></div>
            <div style="position:absolute;right:24mm;bottom:-18mm;width:40mm;height:40mm;transform:rotate(28deg);background:${o.inkSaver ? 'transparent' : 'rgba(255,255,255,0.1)'};"></div>
            ${o.showSchoolHeader ? `<div style="font-size:9.5pt;font-weight:700;letter-spacing:0.14em;text-transform:uppercase;opacity:0.9;">${esc(o.schoolName)} · ${esc(o.schoolYear)}</div>` : ''}
            <div style="font-size:10pt;font-weight:800;letter-spacing:0.2em;text-transform:uppercase;margin-top:8mm;opacity:0.88;">${esc(o.kicker)}</div>
            <div class="cv-title" style="color:${barFg};margin-top:2mm;">${esc(o.subject)}</div>
            ${o.subtitle.trim() ? `<div style="font-size:13.5pt;font-weight:600;margin-top:3mm;opacity:0.92;">${esc(o.subtitle)}</div>` : ''}
          </div>
          <div style="flex:1;padding:12mm;display:flex;flex-direction:column;justify-content:space-between;background:linear-gradient(180deg,${soft} 0%,#ffffff 45%);">
            <div style="display:flex;justify-content:center;align-items:center;padding:8mm 0;">
              ${o.icon !== 'none' ? `<div style="width:46mm;height:46mm;border-radius:999px;border:3px solid ${col};background:#ffffff;display:flex;align-items:center;justify-content:center;">${renderPrintIconSvg(o.icon, col, 90)}</div>` : ''}
            </div>
            <div>
              ${studentBox}
              ${extraHtml}
            </div>
          </div>
        </div>
      </div>`;
  }

  if (o.style === 'editorial') {
    return `${baseCss}
      <div class="cv-page">
        <div class="cv-wrap" style="border:2px solid #0f172a;border-left:14mm solid ${barBg};padding:12mm 12mm 10mm 11mm;${o.inkSaver ? 'border-left-color:#0f172a;' : ''}">
          <div style="display:flex;justify-content:space-between;align-items:center;border-bottom:1.5px solid #cbd5e1;padding-bottom:4mm;">
            ${schoolHtml || '<span></span>'}
            <span style="border:1.5px solid ${col};color:${col};padding:1mm 3.5mm;border-radius:999px;font-size:8.5pt;font-weight:800;">${esc(o.schoolYear)}</span>
          </div>
          <div style="padding:16mm 0 8mm;">
            ${iconLg}
            ${kickerHtml}
            <div class="cv-title" style="font-size:44pt;">${esc(o.subject)}</div>
            <div style="width:36mm;height:2.2mm;background:${col};margin:6mm 0;"></div>
            ${o.subtitle.trim() ? `<div class="cv-sub">${esc(o.subtitle)}</div>` : ''}
          </div>
          <div>
            ${studentBox}
            ${extraHtml}
          </div>
        </div>
      </div>`;
  }

  if (o.style === 'pastel') {
    return `${baseCss}
      <div class="cv-page">
        <div class="cv-wrap" style="border:2.5px dashed ${col};background:${soft};padding:12mm;">
          <div style="text-align:center;">
            ${o.showSchoolHeader ? `<div style="display:inline-block;background:#ffffff;border:1.5px solid ${col};border-radius:999px;padding:1.5mm 6mm;font-size:9pt;font-weight:700;color:${col};">${esc(o.schoolName)}</div>` : ''}
          </div>
          <div style="background:#ffffff;border:2px solid ${col};border-radius:8mm;padding:14mm 10mm;text-align:center;margin:10mm 0;">
            ${o.icon !== 'none' ? `<div style="width:34mm;height:34mm;border-radius:999px;background:${midSoft};border:2px solid ${col};display:flex;align-items:center;justify-content:center;margin:0 auto 6mm;">${renderPrintIconSvg(o.icon, col, 64)}</div>` : ''}
            ${kickerHtml}
            <div class="cv-title" style="color:${col};">${esc(o.subject)}</div>
            ${o.subtitle.trim() ? `<div class="cv-sub">${esc(o.subtitle)}</div>` : ''}
          </div>
          <div>
            ${studentBox}
            ${extraHtml}
          </div>
        </div>
      </div>`;
  }

  if (o.style === 'grid') {
    return `${baseCss}
      <div class="cv-page">
        <div class="cv-wrap" style="border:2px solid ${col};background-image:${o.inkSaver ? 'linear-gradient(to right,#e2e8f0 0.6px,transparent 0.6px),linear-gradient(to bottom,#e2e8f0 0.6px,transparent 0.6px)' : `linear-gradient(to right,${o.color}1e 0.6px,transparent 0.6px),linear-gradient(to bottom,${o.color}1e 0.6px,transparent 0.6px)`};background-size:6mm 6mm;padding:12mm;">
          <div style="display:flex;justify-content:space-between;align-items:center;background:#ffffff;border:1.5px solid ${col};padding:2.5mm 5mm;border-radius:2mm;font-family:'Courier New',monospace;font-size:8.5pt;font-weight:700;color:${col};">
            <span>${esc(o.schoolName)}</span>
            <span>${esc(o.className)} · ${esc(o.schoolYear)}</span>
          </div>
          <div style="background:#ffffff;border:2.5px solid ${col};border-radius:3mm;padding:12mm 10mm;text-align:center;box-shadow:${o.inkSaver ? 'none' : `6px 6px 0 ${col}`};margin:14mm 0;">
            ${o.icon !== 'none' ? `<div style="margin:0 auto 5mm;display:flex;justify-content:center;">${renderPrintIconSvg(o.icon, col, 62)}</div>` : ''}
            <div style="font-family:'Courier New',monospace;font-size:9.5pt;font-weight:700;color:${col};letter-spacing:0.15em;text-transform:uppercase;margin-bottom:3mm;">// ${esc(o.kicker)}</div>
            <div class="cv-title">${esc(o.subject)}</div>
            ${o.subtitle.trim() ? `<div class="cv-sub">${esc(o.subtitle)}</div>` : ''}
          </div>
          <div>
            ${studentBox}
            ${extraHtml}
          </div>
        </div>
      </div>`;
  }

  // classic
  return `${baseCss}
    <div class="cv-page">
      <div class="cv-wrap" style="border:6px double ${col};padding:7mm;">
        <div style="flex:1;border:1.5px solid ${col};border-radius:3mm;padding:12mm;display:flex;flex-direction:column;justify-content:space-between;text-align:center;">
          <div>
            ${schoolHtml}
            <div style="width:45mm;height:1px;background:${col};margin:4mm auto 0;"></div>
          </div>
          <div style="display:flex;flex-direction:column;align-items:center;">
            ${iconLg}
            ${kickerHtml}
            <div class="cv-title">${esc(o.subject)}</div>
            ${o.subtitle.trim() ? `<div class="cv-sub">${esc(o.subtitle)}</div>` : ''}
          </div>
          <div>
            ${studentBox}
            ${extraHtml}
          </div>
        </div>
      </div>
    </div>`;
}

export interface TocRowEntry {
  date: string;
  title: string;
  kind: string;
  page: string;
}

export interface TocPrintOptions {
  title: string;
  subject: string;
  subtitle: string;
  className: string;
  schoolYear: string;
  schoolName: string;
  teacherName: string;
  color: string;
  inkSaver: boolean;
  punchMargin: boolean;
  rowCount: number;
  showColNo: boolean;
  showColDate: boolean;
  showColKind: boolean;
  showColPage: boolean;
  showColDone: boolean;
  prefilledRows: TocRowEntry[];
  style: 'modern' | 'classic' | 'minimal';
}

export function renderTocPageHtml(o: TocPrintOptions): string {
  const col = o.inkSaver ? '#0f172a' : o.color;
  const headBg = o.inkSaver ? '#f1f5f9' : o.style === 'minimal' ? '#f8fafc' : o.color;
  const headFg = o.inkSaver || o.style === 'minimal' ? '#0f172a' : '#ffffff';
  const padLeft = o.punchMargin ? '16mm' : '4mm';

  const totalRows = Math.max(o.prefilledRows.length, Math.max(8, Math.min(30, o.rowCount)));
  const rowHeightMm = totalRows >= 26 ? 7.6 : totalRows >= 22 ? 8.8 : totalRows >= 18 ? 10.6 : 12.2;

  const ths: string[] = [];
  if (o.showColNo) ths.push(`<th style="width:11mm;text-align:center;">Nr.</th>`);
  if (o.showColDate) ths.push(`<th style="width:22mm;text-align:center;">Datum</th>`);
  ths.push(`<th style="text-align:left;">Thema / Überschrift / Blatt</th>`);
  if (o.showColKind) ths.push(`<th style="width:24mm;text-align:center;">Art (AB/Test)</th>`);
  if (o.showColPage) ths.push(`<th style="width:14mm;text-align:center;">Seite</th>`);
  if (o.showColDone) ths.push(`<th style="width:12mm;text-align:center;">✓</th>`);

  const rowsHtml = Array.from({ length: totalRows })
    .map((_, idx) => {
      const r = o.prefilledRows[idx];
      const tds: string[] = [];
      if (o.showColNo) tds.push(`<td style="text-align:center;font-weight:700;color:#475569;">${idx + 1}</td>`);
      if (o.showColDate) tds.push(`<td style="text-align:center;">${r ? esc(r.date) : ''}</td>`);
      tds.push(`<td style="font-weight:${r?.title ? '600' : '400'};">${r ? esc(r.title) : ''}</td>`);
      if (o.showColKind) tds.push(`<td style="text-align:center;font-size:8pt;color:#475569;">${r ? esc(r.kind) : ''}</td>`);
      if (o.showColPage) tds.push(`<td style="text-align:center;font-weight:600;">${r ? esc(r.page) : ''}</td>`);
      if (o.showColDone) tds.push(`<td style="text-align:center;"><span class="toc-cb"></span></td>`);
      return `<tr style="height:${rowHeightMm}mm;${!o.inkSaver && idx % 2 === 1 ? 'background:#f8fafc;' : ''}">${tds.join('')}</tr>`;
    })
    .join('');

  return `<style>
    .toc-page { height: 274mm; padding: 3mm 3mm 3mm ${padLeft}; display:flex; flex-direction:column; justify-content:space-between; page-break-after: always; }
    .toc-page:last-child { page-break-after: auto; }
    .toc-hdr { border-bottom: 3px solid ${col}; padding-bottom: 3mm; margin-bottom: 3mm; display:flex; justify-content:space-between; align-items:flex-end; gap:4mm; }
    .toc-kicker { font-size: 7.5pt; font-weight: 800; letter-spacing: 0.14em; text-transform: uppercase; color:${col}; }
    .toc-title { font-size: 20pt; font-weight: 900; color:#0f172a; margin:0.5mm 0 0; line-height:1.1; }
    .toc-sub { font-size: 9pt; color:#475569; margin-top: 1mm; }
    .toc-meta { text-align:right; font-size: 8.5pt; color:#334155; line-height:1.45; white-space:nowrap; }
    .toc-name { display:flex; gap:6mm; font-size: 8.5pt; margin-bottom: 3mm; padding: 2mm 3mm; border:1px solid #cbd5e1; border-radius:2mm; background:#f8fafc; }
    .toc-table { width:100%; border-collapse: collapse; font-size: 8.8pt; ${o.style === 'classic' ? `border:2px solid ${col};` : ''} }
    .toc-table th { background:${headBg}; color:${headFg}; padding: 2mm 2mm; font-size: 8pt; font-weight: 800; border: 1px solid ${o.inkSaver || o.style === 'minimal' ? '#334155' : col}; }
    .toc-table td { border: 1px solid #cbd5e1; padding: 0.8mm 2mm; vertical-align:middle; }
    .toc-cb { display:inline-block; width:3.6mm; height:3.6mm; border:1.1px solid #475569; border-radius:0.6mm; }
    .toc-foot { margin-top: 2.5mm; display:flex; justify-content:space-between; font-size: 7.5pt; color:#64748b; border-top: 0.7pt solid #cbd5e1; padding-top: 1.5mm; }
  </style>
  <div class="toc-page">
    <div style="flex:1;display:flex;flex-direction:column;">
      <div class="toc-hdr">
        <div>
          <div class="toc-kicker">${esc(o.subject)}${o.schoolName ? ` · ${esc(o.schoolName)}` : ''}</div>
          <h1 class="toc-title">${esc(o.title)}</h1>
          ${o.subtitle.trim() ? `<div class="toc-sub">${esc(o.subtitle)}</div>` : ''}
        </div>
        <div class="toc-meta">
          <div><strong>Klasse:</strong> ${esc(o.className)}</div>
          <div><strong>Schuljahr:</strong> ${esc(o.schoolYear)}</div>
        </div>
      </div>
      <div class="toc-name">
        <span style="flex:1;"><strong>Name:</strong> _____________________________</span>
        <span><strong>Lehrkraft:</strong> ${esc(o.teacherName)}</span>
      </div>
      <table class="toc-table">
        <thead><tr>${ths.join('')}</tr></thead>
        <tbody>${rowsHtml}</tbody>
      </table>
    </div>
    <div class="toc-foot">
      <span>${esc(o.subject)} · ${esc(o.title)}</span>
      <span>Tipp: Alle Blätter sofort nummerieren und hier eintragen!</span>
    </div>
  </div>`;
}

export type BookmarkStyleId = 'ribbon' | 'pastel' | 'editorial' | 'grid';

export interface BookmarkItem {
  kicker: string;
  title: string;
  subtitle: string;
  tips: string[];
  footer: string;
  icon: string;
  color: string;
}

export interface BookmarkPresetPack {
  id: string;
  label: string;
  items: BookmarkItem[];
}

export const BOOKMARK_PRESETS: BookmarkPresetPack[] = [
  {
    id: 'reading',
    label: 'Lesetipps & Motivation',
    items: [
      {
        kicker: 'LESETIPP',
        title: 'Lesen ist Kino im Kopf',
        subtitle: '5 Minuten pro Tag machen dich stärker!',
        tips: [
          'Suche dir einen ruhigen Leseplatz.',
          'Stell dir Orte & Figuren genau vor.',
          'Schwieriges Wort? Aus dem Satz erschließen.',
          'Nach jedem Kapitel kurz nachdenken.',
        ],
        footer: 'Viel Spaß beim Lesen!',
        icon: 'book',
        color: '#2563eb',
      },
      {
        kicker: 'CHECKLISTE',
        title: 'Ich verstehe den Text',
        subtitle: 'Kurzer Check beim Lesen',
        tips: [
          'Wer kommt im Text vor?',
          'Wo und wann passiert es?',
          'Was ist das Problem?',
          'Wie wird es gelöst?',
        ],
        footer: 'W-Fragen helfen immer.',
        icon: 'compass',
        color: '#059669',
      },
      {
        kicker: 'MOTIVATION',
        title: 'Jede Seite zählt!',
        subtitle: 'Du schaffst das nächste Kapitel.',
        tips: [
          'Lies in deinem eigenen Tempo.',
          'Halte durch – es wird spannend!',
          'Sprich über das, was dir gefällt.',
          'Notiere dir Lieblingsstellen.',
        ],
        footer: 'Weiter so, Leseprofi!',
        icon: 'star',
        color: '#d97706',
      },
      {
        kicker: 'BUCH-CHECK',
        title: 'Mein Buch & ich',
        subtitle: 'Gelesen bis:',
        tips: [
          'Datum: ________  S. ____',
          'Datum: ________  S. ____',
          'Datum: ________  S. ____',
          'Sterne: ☆ ☆ ☆ ☆ ☆',
        ],
        footer: 'Gutes Buch? Empfiehl es weiter!',
        icon: 'heart',
        color: '#db2777',
      },
      {
        kicker: 'LESEPROFI',
        title: 'Stark laut lesen',
        subtitle: 'Tipps für die Klasse',
        tips: [
          'Deutlich und nicht zu schnell sprechen.',
          'An Punkt und Komma kurz atmen.',
          'Satzmelodie bei ? und ! ändern.',
          'Kurz den Kopf heben & Blickkontakt.',
        ],
        footer: 'Übung macht sicher!',
        icon: 'trophy',
        color: '#7c3aed',
      },
    ],
  },
  {
    id: 'math',
    label: 'Mathe-Spickzettel',
    items: [
      {
        kicker: 'RECHENREGEL',
        title: 'Punkt vor Strich',
        subtitle: 'Reihenfolge beachten!',
        tips: [
          '1. Klammern zuerst: ( ... )',
          '2. Potenzen berechnen: 3² = 9',
          '3. Mal & Geteilt: · und :',
          '4. Plus & Minus: + und −',
        ],
        footer: 'Klammern gehen immer vor!',
        icon: 'math',
        color: '#0284c7',
      },
      {
        kicker: 'BRÜCHE',
        title: 'Bruch-Basics',
        subtitle: 'Zähler oben · Nenner unten',
        tips: [
          'Kürzen: oben & unten durch gleiche Zahl',
          'Erweitern: oben & unten mal gleiche Zahl',
          '+ / − : erst gleichnamig machen',
          '· : Zähler·Zähler / Nenner·Nenner',
        ],
        footer: 'Durch Bruch teilen = mal Kehrwert!',
        icon: 'circle',
        color: '#0d9488',
      },
      {
        kicker: 'EINHEITEN',
        title: 'Umrechnen',
        subtitle: 'Schnell im Blick',
        tips: [
          '1 km = 1000 m · 1 m = 100 cm',
          '1 kg = 1000 g · 1 t = 1000 kg',
          '1 L = 1000 mL',
          '1 h = 60 min · 1 min = 60 s',
        ],
        footer: 'Immer zuerst gleiche Einheit!',
        icon: 'check',
        color: '#4f46e5',
      },
      {
        kicker: 'PROZENT',
        title: 'Wichtige Werte',
        subtitle: 'Sofort wissen',
        tips: [
          '50 % = ½ = 0,5',
          '25 % = ¼ = 0,25',
          '75 % = ¾ = 0,75',
          '10 % = 1/10 = 0,1 · 20 % = 1/5',
        ],
        footer: '1 % = geteilt durch 100',
        icon: 'bolt',
        color: '#d97706',
      },
      {
        kicker: 'GEOMETRIE',
        title: 'Fläche & Umfang',
        subtitle: 'Wichtige Formeln',
        tips: [
          'Rechteck: u = 2·(a + b)',
          'Rechteck: A = a · b',
          'Quadrat: u = 4·a · A = a²',
          'Dreieck: A = ½ · g · h',
        ],
        footer: 'Fläche immer in cm², m² usw.',
        icon: 'compass',
        color: '#ea580c',
      },
    ],
  },
  {
    id: 'german',
    label: 'Deutsch-Basics',
    items: [
      {
        kicker: 'WORTARTEN',
        title: 'Die 5 Wichtigsten',
        subtitle: 'Groß & klein im Griff',
        tips: [
          'Nomen: Artikel + GROSS (der Hund)',
          'Verb: was tut jemand? (rennen)',
          'Adjektiv: wie ist es? (schnell)',
          'Artikel: der, die, das, ein, eine',
        ],
        footer: 'Pronomen ersetzen Nomen (er, sie, es).',
        icon: 'book',
        color: '#dc2626',
      },
      {
        kicker: 'DIE 4 FÄLLE',
        title: 'Kasus-Fragen',
        subtitle: 'So findest du den Fall',
        tips: [
          '1. Nominativ: Wer oder was?',
          '2. Genitiv: Wessen?',
          '3. Dativ: Wem?',
          '4. Akkusativ: Wen oder was?',
        ],
        footer: 'Tipp: Frage mit dem Verb!',
        icon: 'chat',
        color: '#9333ea',
      },
      {
        kicker: 'ZEICHENSETZUNG',
        title: 'Komma-Check',
        subtitle: 'Oft vergessen!',
        tips: [
          'Vor: aber, denn, sondern, doch',
          'Vor: dass, weil, obwohl, wenn',
          'Bei Aufzählungen (außer und/oder)',
          'Wörtliche Rede: „…“, sagte er.',
        ],
        footer: 'Punkt, Fragezeichen, Ausrufezeichen prüfen!',
        icon: 'check',
        color: '#b45309',
      },
      {
        kicker: 'AUFSATZ',
        title: 'Text überarbeiten',
        subtitle: 'In 4 Schritten besser',
        tips: [
          '1. Roter Faden: Passt alles zum Thema?',
          '2. Satzanfänge abwechslungsreich?',
          '3. Passende Adjektive & Verben?',
          '4. Rechtschreibung & Punkte prüfen.',
        ],
        footer: 'Einmal leise für dich vorlesen!',
        icon: 'star',
        color: '#0284c7',
      },
      {
        kicker: 'GROSS/KLEIN',
        title: 'Nomen erkennen',
        subtitle: 'Kleine Signalwörter',
        tips: [
          'Nach: der, die, das, ein, mein, sein',
          'Nach: beim, zum, ins, am, vom',
          'Endungen: -heit, -keit, -ung, -nis',
          'Tageszeiten nach „am“: am Morgen',
        ],
        footer: '„heute morgen“ vs. „am Morgen“!',
        icon: 'bolt',
        color: '#059669',
      },
    ],
  },
  {
    id: 'english',
    label: 'Englisch-Basics',
    items: [
      {
        kicker: 'QUESTIONS',
        title: 'Question Words',
        subtitle: 'Die 6 W-Fragen',
        tips: [
          'Who? = Wer?',
          'What? = Was?',
          'Where? = Wo? / Wohin?',
          'When? = Wann? · Why? = Warum?',
        ],
        footer: 'How? = Wie? · How many? = Wie viele?',
        icon: 'globe',
        color: '#7c3aed',
      },
      {
        kicker: 'GRAMMAR',
        title: 'He, she, it …',
        subtitle: 'Simple Present merken!',
        tips: [
          'I / you / we / they play',
          'he / she / it plays (+ s!)',
          'Verneinung: don’t / doesn’t',
          'Frage: Do you …? / Does he …?',
        ],
        footer: 'He, she, it – das „s“ muss mit!',
        icon: 'star',
        color: '#2563eb',
      },
      {
        kicker: 'SPEAKING',
        title: 'Classroom Phrases',
        subtitle: 'Sicher im Unterricht',
        tips: [
          'Can you repeat that, please?',
          'What does … mean?',
          'How do you spell …?',
          'May I go to the toilet?',
        ],
        footer: 'Trau dich einfach zu sprechen!',
        icon: 'chat',
        color: '#059669',
      },
      {
        kicker: 'WRITING',
        title: 'Connectors',
        subtitle: 'Sätze schön verbinden',
        tips: [
          'and (und) · but (aber)',
          'because (weil) · so (deshalb)',
          'First, … Next, … Finally, …',
          'In my opinion, …',
        ],
        footer: 'So klingt dein Text sofort besser!',
        icon: 'book',
        color: '#db2777',
      },
      {
        kicker: 'PRONOUNS',
        title: 'Mein, dein, sein …',
        subtitle: 'Besitz anzeigen',
        tips: [
          'I → my · you → your',
          'he → his · she → her',
          'it → its · we → our',
          'they → their',
        ],
        footer: 'Nicht verwechseln: your / you’re!',
        icon: 'users',
        color: '#d97706',
      },
    ],
  },
  {
    id: 'study',
    label: 'Lern- & Prüfungstipps',
    items: [
      {
        kicker: 'LERNEN',
        title: 'Clever vorbereiten',
        subtitle: 'Ohne Panik zur Arbeit',
        tips: [
          'Lieber 4× 15 Min. als 1× 60 Min.',
          'Handy aus & Schreibtisch frei.',
          'Stoff in eigenen Worten erklären.',
          'Genug schlafen vor dem Test!',
        ],
        footer: 'Früh anfangen spart Stress.',
        icon: 'calendar',
        color: '#0f766e',
      },
      {
        kicker: 'VOKABELN',
        title: 'Wörter merken',
        subtitle: 'So bleiben sie drin',
        tips: [
          'Laut vorsprechen & mitschreiben.',
          'In einem kurzen Satz benutzen.',
          'Schwierige auf Karteikarten.',
          'Abends kurz wiederholen.',
        ],
        footer: 'Kleine Portionen wirken Wunder!',
        icon: 'globe',
        color: '#4f46e5',
      },
      {
        kicker: 'KLASSENARBEIT',
        title: 'Im Test ruhig bleiben',
        subtitle: 'Dein Plan vor Ort',
        tips: [
          'Aufgaben einmal komplett lesen.',
          'Leichte Aufgaben zuerst lösen.',
          'Schlüsselwörter unterstreichen.',
          'Am Ende 5 Min. kontrollieren!',
        ],
        footer: 'Tief durchatmen – du schaffst das!',
        icon: 'trophy',
        color: '#ea580c',
      },
      {
        kicker: 'NOTIZEN',
        title: 'Sauber markieren',
        subtitle: 'Schneller wiederfinden',
        tips: [
          'Nur wichtige Wörter anstreichen.',
          'Nicht ganze Absätze anmalen.',
          'Fragezeichen an unklare Stellen.',
          'Überschriften & Datum ergänzen.',
        ],
        footer: 'Weniger Farbe = mehr Durchblick.',
        icon: 'palette',
        color: '#db2777',
      },
      {
        kicker: 'PAUSE',
        title: 'Gehirn-Pause',
        subtitle: 'Nach 25 Minuten lernen',
        tips: [
          'Kurz aufstehen & strecken.',
          'Ein Glas Wasser trinken.',
          'Fenster kurz öffnen (frische Luft).',
          'Dann frisch in die nächste Runde.',
        ],
        footer: 'Pausen machen dich schneller!',
        icon: 'sun',
        color: '#d97706',
      },
    ],
  },
];

export interface BookmarksPrintOptions {
  items: BookmarkItem[];
  countPerSheet: 3 | 4 | 5;
  style: BookmarkStyleId;
  useSingleColor: boolean;
  accentColor: string;
  inkSaver: boolean;
  showHoleMark: boolean;
  showCutLines: boolean;
  showRuler: boolean;
  showNameLine: boolean;
  includeBackPage: boolean;
  schoolLabel: string;
}

function renderRulerSvg(color: string): string {
  const ticks: string[] = [];
  // 16 cm ruler ticks mapped inside 160mm vertical strip
  for (let mm = 0; mm <= 150; mm += 5) {
    const isCm = mm % 10 === 0;
    const len = isCm ? 3.2 : 1.8;
    const label = isCm && mm > 0 && mm < 150 ? `<text x="3.8" y="${mm + 1.1}" font-size="2.2" font-family="Arial,sans-serif" font-weight="700" fill="${color}">${mm / 10}</text>` : '';
    ticks.push(`<line x1="0" y1="${mm}" x2="${len}" y2="${mm}" stroke="${color}" stroke-width="${isCm ? 0.3 : 0.2}"/>${label}`);
  }
  return `<svg width="6mm" height="150mm" viewBox="0 0 6 150" style="position:absolute;left:0;top:16mm;pointer-events:none;">${ticks.join('')}</svg>`;
}

export function renderBookmarksPageHtml(o: BookmarksPrintOptions): string {
  const n = o.countPerSheet;
  const visibleItems = Array.from({ length: n }).map((_, i) => o.items[i % Math.max(1, o.items.length)]);

  const baseCss = `<style>
    .bm-sheet { height: 186mm; display:grid; grid-template-columns: repeat(${n}, 1fr); gap: ${o.showCutLines ? '3.5mm' : '4mm'}; page-break-after: always; }
    .bm-sheet:last-child { page-break-after: auto; }
    .bm-slot { position:relative; display:flex; flex-direction:column; height:100%; ${o.showCutLines ? 'border:0.9px dashed #94a3b8;padding:1.2mm;border-radius:3mm;' : ''} }
    .bm-card { flex:1; border-radius:3.5mm; overflow:hidden; position:relative; display:flex; flex-direction:column; justify-content:space-between; background:#ffffff; }
    .bm-hole { width:6.5mm; height:6.5mm; border-radius:999px; border:1.2px dashed #64748b; margin:0 auto; background:#ffffff; flex-shrink:0; }
    .bm-kicker { font-size: 6.5pt; font-weight: 800; letter-spacing: 0.14em; text-transform: uppercase; }
    .bm-title { font-weight: 900; line-height: 1.12; margin: 1.5mm 0 0; word-break: break-word; }
    .bm-sub { font-size: 7.5pt; font-weight: 600; line-height: 1.25; margin-top: 1.5mm; }
    .bm-tips { list-style:none; padding:0; margin:0; display:flex; flex-direction:column; gap: 2.4mm; text-align:left; }
    .bm-tips li { font-size: 7.6pt; line-height: 1.3; display:flex; gap: 1.8mm; align-items:flex-start; color:#1e293b; }
    .bm-dot { width: 1.8mm; height: 1.8mm; border-radius: 999px; margin-top: 1.5mm; flex-shrink: 0; }
    .bm-foot { font-size: 7pt; font-weight: 700; text-align:center; line-height:1.25; }
    .bm-name { border-top: 1px dashed #cbd5e1; margin-top: 2mm; padding-top: 1.6mm; font-size: 6.3pt; font-weight: 700; color:#64748b; text-align:left; }
  </style>`;

  const frontCards = visibleItems
    .map((item) => {
      const rawColor = o.useSingleColor ? o.accentColor : item.color || o.accentColor;
      const col = o.inkSaver ? '#0f172a' : rawColor;
      const soft = o.inkSaver ? '#ffffff' : `${rawColor}16`;
      const headerBg = o.inkSaver ? '#ffffff' : rawColor;
      const headerFg = o.inkSaver ? '#0f172a' : '#ffffff';
      const titleSize = n === 3 ? '15.5pt' : n === 4 ? '12.8pt' : '11pt';
      const padLeft = o.showRuler ? '7mm' : '4mm';

      const holeHtml = o.showHoleMark
        ? `<div class="bm-hole" style="${o.style === 'ribbon' && !o.inkSaver ? 'border-color:rgba(255,255,255,0.85);' : `border-color:${col};`}"></div>`
        : '';

      const rulerHtml = o.showRuler ? renderRulerSvg(o.inkSaver ? '#334155' : col) : '';

      const tipsHtml = item.tips
        .filter((t) => t.trim())
        .slice(0, 6)
        .map(
          (t) =>
            `<li><span class="bm-dot" style="background:${col};"></span><span>${esc(t)}</span></li>`
        )
        .join('');

      const iconHtml =
        item.icon && item.icon !== 'none'
          ? `<div style="width:12mm;height:12mm;border-radius:999px;display:flex;align-items:center;justify-content:center;margin:2.5mm auto 0;background:${o.style === 'ribbon' && !o.inkSaver ? 'rgba(255,255,255,0.22)' : '#ffffff'};border:${o.style === 'ribbon' && !o.inkSaver ? '1.5px solid rgba(255,255,255,0.55)' : `1.5px solid ${col}`};">${renderPrintIconSvg(item.icon, o.style === 'ribbon' && !o.inkSaver ? '#ffffff' : col, 22)}</div>`
          : '';

      const nameBlock = o.showNameLine
        ? `<div class="bm-name">Name: _________________</div>`
        : '';

      const footerBlock = `<div style="padding:3mm 3.5mm 3.5mm ${padLeft};background:${o.style === 'pastel' ? '#ffffff' : soft};border-top:1px solid ${o.inkSaver ? '#cbd5e1' : `${rawColor}33`};">
        ${item.footer.trim() ? `<div class="bm-foot" style="color:${col};">${esc(item.footer)}</div>` : ''}
        ${nameBlock}
      </div>`;

      if (o.style === 'ribbon') {
        return `<div class="bm-slot"><div class="bm-card" style="border:1.8px solid ${col};">
          ${rulerHtml}
          <div style="background:${headerBg};color:${headerFg};padding:3.5mm 3.5mm 4.5mm ${padLeft};text-align:center;${o.inkSaver ? 'border-bottom:2px solid #0f172a;' : ''}">
            ${holeHtml}
            ${iconHtml}
            <div class="bm-kicker" style="margin-top:2.5mm;opacity:0.9;">${esc(item.kicker)}</div>
            <div class="bm-title" style="font-size:${titleSize};color:${headerFg};">${esc(item.title)}</div>
            ${item.subtitle.trim() ? `<div class="bm-sub" style="opacity:0.9;">${esc(item.subtitle)}</div>` : ''}
          </div>
          <div style="flex:1;padding:4.5mm 3.5mm 3mm ${padLeft};display:flex;flex-direction:column;justify-content:center;">
            <ul class="bm-tips">${tipsHtml}</ul>
          </div>
          ${footerBlock}
        </div></div>`;
      }

      if (o.style === 'pastel') {
        return `<div class="bm-slot"><div class="bm-card" style="border:2px dashed ${col};background:${soft};">
          ${rulerHtml}
          <div style="padding:3.5mm 3.5mm 2mm ${padLeft};text-align:center;">
            ${holeHtml}
            ${iconHtml}
            <div class="bm-kicker" style="color:${col};margin-top:2.5mm;">${esc(item.kicker)}</div>
            <div class="bm-title" style="font-size:${titleSize};color:${col};">${esc(item.title)}</div>
            ${item.subtitle.trim() ? `<div class="bm-sub" style="color:#475569;">${esc(item.subtitle)}</div>` : ''}
          </div>
          <div style="flex:1;margin:2mm 2.5mm 2.5mm ${o.showRuler ? '6.5mm' : '2.5mm'};padding:3mm 2.8mm;background:#ffffff;border:1.2px solid ${col};border-radius:2.5mm;display:flex;flex-direction:column;justify-content:center;">
            <ul class="bm-tips">${tipsHtml}</ul>
          </div>
          ${footerBlock}
        </div></div>`;
      }

      if (o.style === 'editorial') {
        return `<div class="bm-slot"><div class="bm-card" style="border:1.6px solid #0f172a;border-top:5mm solid ${col};">
          ${rulerHtml}
          <div style="padding:3mm 3.5mm 2.5mm ${padLeft};text-align:center;border-bottom:1px solid #e2e8f0;">
            ${holeHtml}
            <div style="display:flex;align-items:center;justify-content:center;gap:1.5mm;margin-top:2mm;">
              <span class="bm-kicker" style="color:${col};">${esc(item.kicker)}</span>
            </div>
            <div class="bm-title" style="font-size:${titleSize};color:#0f172a;">${esc(item.title)}</div>
            <div style="width:12mm;height:1.1mm;background:${col};margin:2.5mm auto 0;"></div>
            ${item.subtitle.trim() ? `<div class="bm-sub" style="color:#475569;">${esc(item.subtitle)}</div>` : ''}
            ${iconHtml}
          </div>
          <div style="flex:1;padding:4mm 3.5mm 3mm ${padLeft};display:flex;flex-direction:column;justify-content:center;">
            <ul class="bm-tips">${tipsHtml}</ul>
          </div>
          ${footerBlock}
        </div></div>`;
      }

      // grid
      return `<div class="bm-slot"><div class="bm-card" style="border:1.8px solid ${col};background-image:${o.inkSaver ? 'linear-gradient(to right,#e2e8f0 0.5px,transparent 0.5px),linear-gradient(to bottom,#e2e8f0 0.5px,transparent 0.5px)' : `linear-gradient(to right,${rawColor}1c 0.5px,transparent 0.5px),linear-gradient(to bottom,${rawColor}1c 0.5px,transparent 0.5px)`};background-size:4.5mm 4.5mm;">
        ${rulerHtml}
        <div style="padding:3.5mm 3.5mm 1mm ${padLeft};text-align:center;">
          ${holeHtml}
          <div style="background:#ffffff;border:1.5px solid ${col};border-radius:2mm;padding:2.8mm 2.2mm;margin-top:2.5mm;box-shadow:${o.inkSaver ? 'none' : `2.5px 2.5px 0 ${col}`};">
            <div class="bm-kicker" style="color:${col};">// ${esc(item.kicker)}</div>
            <div class="bm-title" style="font-size:${titleSize};color:#0f172a;">${esc(item.title)}</div>
            ${item.subtitle.trim() ? `<div class="bm-sub" style="color:#475569;">${esc(item.subtitle)}</div>` : ''}
          </div>
          ${iconHtml}
        </div>
        <div style="flex:1;margin:2mm 2.5mm 2.5mm ${o.showRuler ? '6.5mm' : '2.5mm'};background:#ffffff;border:1.2px solid ${col};border-radius:2mm;padding:3mm 2.8mm;display:flex;flex-direction:column;justify-content:center;">
          <ul class="bm-tips">${tipsHtml}</ul>
        </div>
        ${footerBlock}
      </div></div>`;
    })
    .join('');

  if (!o.includeBackPage) {
    return `${baseCss}<div class="bm-sheet">${frontCards}</div>`;
  }

  // Mirror columns on page 2 so duplex flip along the short edge aligns front & back cleanly
  const mirroredItems = [...visibleItems].reverse();
  const backRows = Array.from({ length: 12 })
    .map(
      () =>
        `<div style="border-bottom:0.8px solid #cbd5e1;height:7.5mm;display:flex;justify-content:space-between;align-items:flex-end;font-size:6pt;color:#94a3b8;padding-bottom:0.6mm;"><span>Datum</span><span>S.</span></div>`
    )
    .join('');

  const backCards = mirroredItems
    .map((item) => {
      const rawColor = o.useSingleColor ? o.accentColor : item.color || o.accentColor;
      const col = o.inkSaver ? '#0f172a' : rawColor;
      return `<div class="bm-slot"><div class="bm-card" style="border:1.5px solid ${col};padding:3.5mm 3.5mm 3mm;">
        <div style="text-align:center;">
          ${o.showHoleMark ? `<div class="bm-hole" style="border-color:${col};"></div>` : ''}
          <div class="bm-kicker" style="color:${col};margin-top:2.5mm;">LESE-TRACKER</div>
          <div style="font-size:8.5pt;font-weight:800;color:#0f172a;margin-top:1mm;">${esc(item.title)}</div>
          <div style="font-size:6.5pt;color:#64748b;margin-top:1mm;">Buch: _________________</div>
        </div>
        <div style="flex:1;margin:3mm 0;">${backRows}</div>
        <div style="font-size:6.3pt;text-align:center;color:#64748b;border-top:0.8px dashed #cbd5e1;padding-top:1.5mm;">
          ${o.schoolLabel ? esc(o.schoolLabel) : 'Beidseitig drucken (kurze Kante spiegeln)'}
        </div>
      </div></div>`;
    })
    .join('');

  return `${baseCss}
    <div class="bm-sheet">${frontCards}</div>
    <div class="bm-sheet">${backCards}</div>`;
}

export type ClassListTemplateId =
  | 'roster'
  | 'attendance'
  | 'grades'
  | 'money'
  | 'checklist'
  | 'conference';

export interface ClassListTemplateMeta {
  id: ClassListTemplateId;
  label: string;
  defaultTitle: string;
  defaultSubtitle: string;
  defaultLandscape: boolean;
  defaultColumns: string[];
  legend?: string;
}

export const CLASS_LIST_TEMPLATES: ClassListTemplateMeta[] = [
  {
    id: 'roster',
    label: 'Klassenliste (Kontakt & Notizen)',
    defaultTitle: 'Klassenliste',
    defaultSubtitle: 'Kontaktdaten, Hinweise & Bemerkungen',
    defaultLandscape: false,
    defaultColumns: ['Telefon / Elternkontakt', 'E-Mail', 'Bemerkungen'],
  },
  {
    id: 'attendance',
    label: 'Anwesenheitsliste (Tage / Monat)',
    defaultTitle: 'Anwesenheitsliste',
    defaultSubtitle: 'Zeitraum: ________________________',
    defaultLandscape: true,
    defaultColumns: Array.from({ length: 15 }, (_, i) => String(i + 1)),
    legend: 'Legende:  ✓ = anwesend   ·   F = unentschuldigt fehlend   ·   E = entschuldigt   ·   V = verspätet   ·   K = krank',
  },
  {
    id: 'grades',
    label: 'Noten- & Punkteliste',
    defaultTitle: 'Noten- & Leistungsübersicht',
    defaultSubtitle: 'Fach: ______________  ·  Halbjahr: ____',
    defaultLandscape: true,
    defaultColumns: ['KT 1', 'KT 2', 'KA 1', 'KA 2', 'Mündlich', 'Test', 'Ø', 'Note'],
    legend: 'Hinweis: Punkte/Noten sauber mit Bleistift oder Kugelschreiber eintragen · Ø = rechnerischer Durchschnitt.',
  },
  {
    id: 'money',
    label: 'Geld- & Unterschriftenliste',
    defaultTitle: 'Sammelliste / Rückmeldebogen',
    defaultSubtitle: 'Zweck: ______________________  ·  Betrag: ______ €',
    defaultLandscape: false,
    defaultColumns: ['Zettel da', 'Betrag (€)', 'Bezahlt', 'Datum / Notiz'],
    legend: 'Betrag bitte abgezählt im beschrifteten Umschlag abgeben. Rückgabe-Frist: ____________',
  },
  {
    id: 'checklist',
    label: 'Checkliste (Hausaufgaben / Abgaben)',
    defaultTitle: 'Hausaufgaben- & Abgabecheckliste',
    defaultSubtitle: 'Kreuze/Haken pro Aufgabe oder Material',
    defaultLandscape: true,
    defaultColumns: ['HA 1', 'HA 2', 'HA 3', 'HA 4', 'HA 5', 'Heft', 'Buch', 'Unterschr.', 'Notiz'],
    legend: 'Legende:  ✓ = vollständig   ·   (✓) = verspätet / teilweise   ·   − = fehlt   ·   ! = nachreichen',
  },
  {
    id: 'conference',
    label: 'Elternsprechtag / Gesprächsliste',
    defaultTitle: 'Elternsprechtag & Gesprächsliste',
    defaultSubtitle: 'Datum: ______________  ·  Raum: ________',
    defaultLandscape: true,
    defaultColumns: ['Uhrzeit', 'Teilnahme', 'Themen / Stichpunkte', 'Vereinbarung / Nächster Schritt'],
  },
];

export interface ClassListStudentRow {
  lastName: string;
  firstName: string;
  contact?: string;
  email?: string;
}

export interface ClassListRenderOptions {
  templateId: ClassListTemplateId;
  title: string;
  subtitle: string;
  classLabel: string;
  schoolYear: string;
  schoolLabel: string;
  teacherLabel: string;
  accentColor: string;
  landscape: boolean;
  punchMargin: boolean;
  zebraRows: boolean;
  showRowNumbers: boolean;
  includeSignatureLine: boolean;
  showDateLine: boolean;
  legendText: string;
  columns: string[];
  students: ClassListStudentRow[];
  blankExtraRows: number;
  blankTotalRows: number;
  inkSaver: boolean;
}

export function renderClassListPageHtml(o: ClassListRenderOptions): string {
  const col = o.inkSaver ? '#0f172a' : o.accentColor;
  const softBg = o.inkSaver ? '#f1f5f9' : `${o.accentColor}12`;
  const zebraBg = o.inkSaver ? '#f8fafc' : '#f8fafc';
  const padLeft = o.punchMargin ? '16mm' : '8mm';
  const pageH = o.landscape ? '194mm' : '279mm';

  const hasNames = o.students.length > 0;
  const targetCount = hasNames
    ? o.students.length + Math.max(0, o.blankExtraRows)
    : Math.max(10, Math.min(40, o.blankTotalRows));

  const rows: ClassListStudentRow[] = [];
  for (let i = 0; i < targetCount; i++) {
    rows.push(o.students[i] || { lastName: '', firstName: '', contact: '', email: '' });
  }

  const activeCols = o.columns.map((c) => c.trim()).filter(Boolean);
  const isAttendance = o.templateId === 'attendance';
  const isMoney = o.templateId === 'money';
  const isChecklist = o.templateId === 'checklist';
  const isConference = o.templateId === 'conference';
  const isGrades = o.templateId === 'grades';
  const isRoster = o.templateId === 'roster';

  // Calculate crisp readable row height so list fits cleanly on a single A4 page
  const approxBodyHeightMm = o.landscape ? 142 : 218;
  const rowHeightMm = Math.max(5.8, Math.min(10.5, Number((approxBodyHeightMm / Math.max(12, rows.length)).toFixed(2))));

  const nameWidth = isAttendance ? '24%' : isChecklist ? '22%' : isConference ? '20%' : isGrades ? '23%' : '26%';

  const theadCols = activeCols
    .map((label, idx) => {
      let extraStyle = '';
      if (isAttendance) {
        extraStyle = 'text-align:center;padding:1.4mm 0.6mm;font-size:7pt;';
      } else if (isChecklist) {
        extraStyle =
          idx === activeCols.length - 1
            ? 'text-align:left;width:16%;'
            : 'text-align:center;font-size:7pt;padding:1.4mm 1mm;';
      } else if (isGrades) {
        extraStyle = 'text-align:center;font-size:7.3pt;padding:1.4mm 1mm;';
      } else if (isMoney && (idx === 0 || idx === 2)) {
        extraStyle = 'text-align:center;width:12%;';
      } else if (isConference && idx === 0) {
        extraStyle = 'width:11%;text-align:center;';
      } else if (isConference && idx === 1) {
        extraStyle = 'width:9%;text-align:center;';
      }
      return `<th style="border:0.8px solid ${o.inkSaver ? '#334155' : '#94a3b8'};background:${softBg};color:#0f172a;font-size:7.4pt;font-weight:700;padding:1.5mm 1.8mm;${extraStyle}">${esc(label)}</th>`;
    })
    .join('');

  const bodyRowsHtml = rows
    .map((st, rIdx) => {
      const bg = o.zebraRows && rIdx % 2 === 1 ? zebraBg : '#ffffff';
      const displayName =
        st.lastName && st.firstName
          ? `<strong>${esc(st.lastName)}</strong>, ${esc(st.firstName)}`
          : esc(st.lastName || st.firstName || '');

      const cells = activeCols
        .map((label, cIdx) => {
          const lower = label.toLowerCase();
          let content = '';
          let cellStyle = 'padding:0.8mm 1.8mm;';

          if (isRoster && lower.includes('tel') && st.contact) {
            content = `<span style="font-size:7.2pt;color:#334155;">${esc(st.contact)}</span>`;
          } else if (isRoster && lower.includes('mail') && st.email) {
            content = `<span style="font-size:7pt;color:#334155;">${esc(st.email)}</span>`;
          } else if (isMoney && (cIdx === 0 || cIdx === 2)) {
            content = `<span style="display:inline-block;width:3.6mm;height:3.6mm;border:1px solid #475569;border-radius:0.6mm;"></span>`;
            cellStyle = 'text-align:center;vertical-align:middle;';
          } else if (isConference && cIdx === 1) {
            content = `<span style="display:inline-block;width:3.6mm;height:3.6mm;border:1px solid #475569;border-radius:0.6mm;"></span>`;
            cellStyle = 'text-align:center;vertical-align:middle;';
          } else if (isAttendance || (isChecklist && cIdx < activeCols.length - 1)) {
            cellStyle = 'text-align:center;padding:0.4mm;';
          }

          return `<td style="border:0.75px solid ${o.inkSaver ? '#475569' : '#cbd5e1'};background:${bg};${cellStyle}">${content}</td>`;
        })
        .join('');

      return `<tr style="height:${rowHeightMm}mm;">
        ${
          o.showRowNumbers
            ? `<td style="border:0.75px solid ${o.inkSaver ? '#475569' : '#cbd5e1'};background:${bg};text-align:center;font-size:7.2pt;font-weight:600;color:#475569;width:8mm;padding:0.6mm;">${rIdx + 1}</td>`
            : ''
        }
        <td style="border:0.75px solid ${o.inkSaver ? '#475569' : '#cbd5e1'};background:${bg};font-size:7.8pt;color:#0f172a;padding:0.8mm 2mm;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${displayName}</td>
        ${cells}
      </tr>`;
    })
    .join('');

  return `<div style="min-height:${pageH};padding:6mm 7mm 6mm ${padLeft};display:flex;flex-direction:column;justify-content:space-between;background:#ffffff;color:#0f172a;font-family:'Plus Jakarta Sans',Inter,Arial,sans-serif;position:relative;">
    ${
      o.punchMargin
        ? `<div style="position:absolute;left:6mm;top:50%;transform:translateY(-50%);display:flex;flex-direction:column;gap:80mm;">
            <span style="width:4mm;height:4mm;border-radius:50%;border:0.8px dashed #94a3b8;"></span>
            <span style="width:4mm;height:4mm;border-radius:50%;border:0.8px dashed #94a3b8;"></span>
          </div>`
        : ''
    }
    <div>
      <!-- Header -->
      <div style="display:flex;justify-content:space-between;align-items:flex-end;gap:4mm;border-bottom:2.2px solid ${col};padding-bottom:2.5mm;margin-bottom:3mm;">
        <div>
          <div style="display:flex;align-items:center;gap:2mm;font-size:7.5pt;font-weight:700;text-transform:uppercase;letter-spacing:0.06em;color:${col};">
            ${o.schoolLabel ? `<span>${esc(o.schoolLabel)}</span><span>·</span>` : ''}
            <span>${esc(o.schoolYear)}</span>
          </div>
          <div style="font-size:15.5pt;font-weight:800;line-height:1.15;color:#0f172a;margin-top:0.6mm;">${esc(o.title)}</div>
          ${o.subtitle.trim() ? `<div style="font-size:8.2pt;color:#475569;margin-top:0.6mm;">${esc(o.subtitle)}</div>` : ''}
        </div>
        <div style="text-align:right;font-size:8pt;color:#334155;line-height:1.45;">
          ${o.classLabel ? `<div><strong style="color:${col};">Klasse:</strong> ${esc(o.classLabel)}</div>` : ''}
          ${o.teacherLabel ? `<div><strong>Lehrkraft:</strong> ${esc(o.teacherLabel)}</div>` : ''}
          ${o.showDateLine ? `<div><strong>Stand / Datum:</strong> _____________</div>` : ''}
        </div>
      </div>

      <!-- Table -->
      <table style="width:100%;border-collapse:collapse;table-layout:fixed;">
        <thead>
          <tr>
            ${
              o.showRowNumbers
                ? `<th style="border:0.8px solid ${o.inkSaver ? '#334155' : '#94a3b8'};background:${softBg};color:#0f172a;font-size:7.2pt;font-weight:700;width:8mm;padding:1.4mm 0.8mm;text-align:center;">Nr.</th>`
                : ''
            }
            <th style="border:0.8px solid ${o.inkSaver ? '#334155' : '#94a3b8'};background:${softBg};color:#0f172a;font-size:7.5pt;font-weight:700;width:${nameWidth};padding:1.5mm 2mm;text-align:left;">Name (Nachname, Vorname)</th>
            ${theadCols}
          </tr>
        </thead>
        <tbody>
          ${bodyRowsHtml}
        </tbody>
      </table>

      ${
        o.legendText.trim()
          ? `<div style="margin-top:2.5mm;padding:1.6mm 2.5mm;border:0.8px dashed ${o.inkSaver ? '#475569' : '#94a3b8'};border-radius:1.5mm;background:#f8fafc;font-size:7.2pt;color:#334155;">${esc(o.legendText)}</div>`
          : ''
      }
    </div>

    <!-- Footer -->
    <div style="margin-top:3mm;padding-top:2mm;border-top:0.8px solid #cbd5e1;display:flex;justify-content:space-between;align-items:flex-end;font-size:7.2pt;color:#475569;">
      <span>${esc(o.title)}${o.classLabel ? ` · ${esc(o.classLabel)}` : ''} · ${rows.length} Zeilen${hasNames ? ` (${o.students.length} Namen)` : ' (blanko)'}</span>
      ${
        o.includeSignatureLine
          ? `<div style="display:flex;gap:8mm;"><span>Datum: _______________</span><span>Unterschrift Lehrkraft: _______________________</span></div>`
          : `<span>${esc(o.schoolYear)}</span>`
      }
    </div>
  </div>`;
}


