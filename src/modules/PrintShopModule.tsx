import React, { useMemo, useState } from 'react';
import {
  Printer,
  Ticket,
  IdCard,
  Stamp,
  DoorOpen,
  Tag,
  UserSquare2,
  Droplets,
  ShieldCheck,
  MapPin,
} from 'lucide-react';

type PrintShopCategory =
  | 'vouchers'
  | 'studentId'
  | 'stamps'
  | 'passes'
  | 'roomSigns'
  | 'stationSigns'
  | 'nameTents'
  | 'labels';

interface PrintShopModuleProps {
  schoolName?: string;
  teacherName?: string;
  inkSaver: boolean;
  onToggleInkSaver: () => void;
}

const SHOP_TABS: {
  id: PrintShopCategory;
  label: string;
  group: string;
  icon: React.ComponentType<{ className?: string }>;
}[] = [
  { id: 'vouchers', label: 'Hausaufgaben-Gutscheine', group: 'Pässe & Gutscheine', icon: Ticket },
  { id: 'studentId', label: 'Schülerausweise', group: 'Pässe & Gutscheine', icon: IdCard },
  { id: 'stamps', label: 'Stempelkarten', group: 'Pässe & Gutscheine', icon: Stamp },
  { id: 'passes', label: 'Flur- & Experten-Pässe', group: 'Pässe & Gutscheine', icon: ShieldCheck },
  { id: 'roomSigns', label: 'Raumschilder (z. B. E10)', group: 'Schilder & Raum', icon: DoorOpen },
  { id: 'stationSigns', label: 'Stationen & Bereiche', group: 'Schilder & Raum', icon: MapPin },
  { id: 'nameTents', label: 'Tisch-Namensschilder', group: 'Orga & Hefte', icon: UserSquare2 },
  { id: 'labels', label: 'Heft- & Ordner-Etiketten', group: 'Orga & Hefte', icon: Tag },
];

const ROOM_PRESETS = [
  { code: 'Raum E10', label: 'Klassenraum', sub: 'Erdgeschoss · Hauptgebäude' },
  { code: 'Raum 104', label: 'Klasse 6a', sub: '1. Obergeschoss · Altbau' },
  { code: 'Raum 208', label: 'Mathematik / Physik', sub: '2. Obergeschoss · MINT-Flügel' },
  { code: 'LZ', label: 'Lehrerzimmer', sub: 'Bitte anklopfen' },
  { code: 'Bücherei', label: 'Schulbibliothek', sub: 'Ruhezone · Ausleihe' },
  { code: 'Kunst', label: 'Kunstraum', sub: 'Erdgeschoss · Nebengebäude' },
  { code: 'Musik', label: 'Musikraum', sub: '1. Obergeschoss' },
  { code: 'WC', label: 'Toiletten', sub: 'Bitte sauber halten' },
];

const VOUCHER_PRESETS = [
  '1× Hausaufgabe frei',
  '1× 5 Minuten länger üben',
  '1× Sitzplatz frei wählen',
  '1× Kleiner Tipp bei einer Aufgabe',
  '1× Bonus-Stempel auf die Karte',
  '1× Vokabel-Joker einsetzen',
];

const PASS_PRESETS = [
  'Flurpass',
  'Toilettenpass',
  'Bibliothekspass',
  'Mathe-Profi',
  'Tafeldienst',
  'Ordnungsdienst',
];

const DEFAULT_LABELS = [
  'Mathematik',
  'Deutsch',
  'Englisch',
  'Biologie',
  'Physik',
  'Chemie',
  'Geschichte',
  'Geografie',
];

function escapeHtml(s: string): string {
  return s
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function openPrintDoc(html: string, title: string, landscape = false) {
  const iframe = document.createElement('iframe');
  iframe.style.position = 'fixed';
  iframe.style.width = '0';
  iframe.style.height = '0';
  iframe.style.border = '0';
  document.body.appendChild(iframe);
  const doc = iframe.contentWindow?.document;
  if (!doc) {
    document.body.removeChild(iframe);
    return;
  }
  doc.open();
  doc.write(`<!doctype html><html lang="de"><head><meta charset="utf-8"/><title>${escapeHtml(title)}</title>
<style>
  @page { size: A4 ${landscape ? 'landscape' : 'portrait'}; margin: 10mm; }
  * { box-sizing: border-box; }
  body { margin: 0; font-family: "Plus Jakarta Sans", Arial, sans-serif; color: #0f172a; background: #fff; }
</style></head><body>${html}</body></html>`);
  doc.close();
  window.setTimeout(() => {
    try {
      iframe.contentWindow?.focus();
      iframe.contentWindow?.print();
    } finally {
      window.setTimeout(() => {
        if (document.body.contains(iframe)) document.body.removeChild(iframe);
      }, 1000);
    }
  }, 150);
}

export const PrintShopModule: React.FC<PrintShopModuleProps> = ({
  schoolName = 'Meine Schule',
  teacherName = 'Lehrkraft',
  inkSaver,
  onToggleInkSaver,
}) => {
  const [category, setCategory] = useState<PrintShopCategory>('vouchers');
  const [accentColor, setAccentColor] = useState('#0284c7');
  const [schoolYear, setSchoolYear] = useState('2026/27');
  const [className, setClassName] = useState('Klasse 6a');

  // Vouchers
  const [voucherCount, setVoucherCount] = useState<6 | 8>(8);
  const [voucherMode, setVoucherMode] = useState<'mix' | 'single'>('mix');
  const [voucherText, setVoucherText] = useState('1× Hausaufgabe frei');

  // Stamp cards
  const [stampTitle, setStampTitle] = useState('Hausaufgaben-Stempelkarte');
  const [stampGoal, setStampGoal] = useState('Belohnung bei 10 Stempeln: 1× Hausaufgabe frei!');
  const [stampSlots, setStampSlots] = useState(10);

  // Passes
  const [passCount, setPassCount] = useState<4 | 6>(6);
  const [passSingle, setPassSingle] = useState('Flurpass');
  const [passMix, setPassMix] = useState(true);

  // Room signs
  const [roomCode, setRoomCode] = useState('Raum E10');
  const [roomTitle, setRoomTitle] = useState('Klassenraum 6a');
  const [roomSub, setRoomSub] = useState('Erdgeschoss · Hauptgebäude');
  const [roomTeacherLine, setRoomTeacherLine] = useState(teacherName);
  const [roomPerPage, setRoomPerPage] = useState<1 | 2>(1);

  // Station signs
  const [stationTitles, setStationTitles] = useState('Station 1\nStation 2\nAbgabekorb\nMaterialecke');

  // Name tents
  const [nameTentCount, setNameTentCount] = useState<2 | 3>(2);
  const [nameTentText, setNameTentText] = useState('');

  // Labels
  const [labelSubjectsText, setLabelSubjectsText] = useState(DEFAULT_LABELS.join('\n'));

  const effectiveAccent = inkSaver ? '#0f172a' : accentColor;
  const effectiveFill = inkSaver ? '#ffffff' : undefined;

  const printHtmlPayload = useMemo(() => {
    const borderCol = inkSaver ? '#0f172a' : accentColor;
    const headerBg = inkSaver ? '#ffffff' : accentColor;
    const headerFg = inkSaver ? '#0f172a' : '#ffffff';
    const headerBorder = inkSaver ? 'border-bottom:1.5px solid #0f172a;' : '';
    const softBg = inkSaver ? '#ffffff' : `${accentColor}14`;

    if (category === 'vouchers') {
      const items = Array.from({ length: voucherCount }).map((_, idx) =>
        voucherMode === 'single' ? voucherText : VOUCHER_PRESETS[idx % VOUCHER_PRESETS.length]
      );
      return {
        landscape: false,
        title: 'Hausaufgaben-Gutscheine',
        html: `<style>
          .grid { display:grid; grid-template-columns: repeat(2, 1fr); gap: 6mm; }
          .card { border: 2px dashed ${borderCol}; border-radius: 3mm; overflow: hidden; height: ${voucherCount === 8 ? '62mm' : '84mm'}; display:flex; flex-direction:column; justify-content:space-between; }
          .top { background:${headerBg}; color:${headerFg}; ${headerBorder} padding: 2.5mm 4mm; display:flex; justify-content:space-between; font-size:9pt; font-weight:700; }
          .mid { padding: 4mm; text-align:center; }
          .mid .big { font-size: 13pt; font-weight:800; color:#0f172a; }
          .mid .sub { font-size: 8.5pt; color:#475569; margin-top:2mm; }
          .bot { padding: 2.5mm 4mm; border-top:1px dotted #94a3b8; display:flex; justify-content:space-between; font-size:8pt; color:#334155; }
        </style>
        <div class="grid">${items
          .map(
            (txt) => `<div class="card">
              <div class="top"><span>GUTSCHEIN</span><span>${escapeHtml(schoolName)}</span></div>
              <div class="mid">
                <div class="big">${escapeHtml(txt)}</div>
                <div class="sub">Gültig für: _______________________ · ${escapeHtml(schoolYear)}</div>
              </div>
              <div class="bot"><span>Eingelöst am: __________</span><span>Unterschrift: ______________</span></div>
            </div>`
          )
          .join('')}</div>`,
      };
    }

    if (category === 'studentId') {
      return {
        landscape: false,
        title: 'Schülerausweise',
        html: `<style>
          .grid { display:grid; grid-template-columns: repeat(2, 1fr); gap: 6mm; }
          .card { border: 1.5px dashed #475569; border-radius: 3mm; height: 62mm; overflow:hidden; display:flex; flex-direction:column; }
          .top { background:${headerBg}; color:${headerFg}; ${headerBorder} padding:2.5mm 4mm; display:flex; justify-content:space-between; font-size:9pt; font-weight:700; }
          .body { flex:1; display:flex; gap:4mm; padding:3.5mm 4mm; align-items:center; }
          .photo { width: 22mm; height: 28mm; border: 1.2px dashed #64748b; border-radius:2mm; display:flex; align-items:center; justify-content:center; font-size:7.5pt; color:#64748b; text-align:center; }
          .fields { flex:1; font-size:8.5pt; line-height:1.9; }
          .foot { border-top:1px solid #cbd5e1; padding:1.5mm 4mm; font-size:7.5pt; display:flex; justify-content:space-between; color:#475569; }
        </style>
        <div class="grid">${Array.from({ length: 8 })
          .map(
            (_, i) => `<div class="card">
              <div class="top"><span>SCHÜLERAUSWEIS</span><span>${escapeHtml(schoolYear)}</span></div>
              <div class="body">
                <div class="photo">Foto<br/>einkleben</div>
                <div class="fields">
                  <div><strong>Name:</strong> ___________________</div>
                  <div><strong>Klasse:</strong> ${escapeHtml(className)}</div>
                  <div><strong>Ausweis-Nr.:</strong> ${String(i + 1).padStart(3, '0')}</div>
                </div>
              </div>
              <div class="foot"><span>${escapeHtml(schoolName)}</span><span>Stempel / Unterschrift</span></div>
            </div>`
          )
          .join('')}</div>`,
      };
    }

    if (category === 'stamps') {
      const slots = Math.max(5, Math.min(12, stampSlots));
      return {
        landscape: false,
        title: 'Stempelkarten',
        html: `<style>
          .grid { display:grid; grid-template-columns: repeat(2, 1fr); gap: 6mm; }
          .card { border: 2px dashed ${borderCol}; border-radius: 3mm; padding: 4.5mm; height: 86mm; display:flex; flex-direction:column; justify-content:space-between; background:${softBg}; }
          .h { font-size:12pt; font-weight:800; color:${borderCol}; }
          .name { font-size:8.5pt; margin-top:2mm; }
          .slots { display:grid; grid-template-columns: repeat(5, 1fr); gap: 3mm; margin: 4mm 0; }
          .slot { aspect-ratio:1/1; border: 1.5px solid #475569; border-radius: 999px; background:#fff; display:flex; align-items:center; justify-content:center; font-size:9pt; font-weight:700; color:#64748b; }
          .goal { font-size:8pt; border-top:1px solid #cbd5e1; padding-top:2mm; color:#334155; }
        </style>
        <div class="grid">${Array.from({ length: 6 })
          .map(
            () => `<div class="card">
              <div>
                <div class="h">${escapeHtml(stampTitle)}</div>
                <div class="name">Name: ________________________ · ${escapeHtml(className)}</div>
              </div>
              <div class="slots">${Array.from({ length: slots })
                .map((_, i) => `<div class="slot">${i + 1}</div>`)
                .join('')}</div>
              <div class="goal">${escapeHtml(stampGoal)}</div>
            </div>`
          )
          .join('')}</div>`,
      };
    }

    if (category === 'passes') {
      const list = Array.from({ length: passCount }).map((_, i) =>
        passMix ? PASS_PRESETS[i % PASS_PRESETS.length] : passSingle
      );
      return {
        landscape: false,
        title: 'Flur- & Experten-Pässe',
        html: `<style>
          .grid { display:grid; grid-template-columns: repeat(2, 1fr); gap: 7mm; }
          .card { border: 2px dashed ${borderCol}; border-radius: 4mm; overflow:hidden; height: ${passCount === 4 ? '125mm' : '84mm'}; display:flex; flex-direction:column; justify-content:space-between; }
          .top { background:${headerBg}; color:${headerFg}; ${headerBorder} padding:3mm 4mm; font-size:9pt; font-weight:700; text-align:center; letter-spacing:0.06em; }
          .mid { text-align:center; padding:6mm 4mm; }
          .mid .big { font-size: 20pt; font-weight:800; color:#0f172a; }
          .mid .sub { font-size: 9pt; color:#475569; margin-top:3mm; }
          .bot { border-top:1px solid #cbd5e1; padding:2.5mm 4mm; font-size:8pt; display:flex; justify-content:space-between; color:#475569; }
        </style>
        <div class="grid">${list
          .map(
            (name) => `<div class="card">
              <div class="top">${escapeHtml(schoolName)} · ${escapeHtml(className)}</div>
              <div class="mid">
                <div class="big">${escapeHtml(name)}</div>
                <div class="sub">Bitte ordentlich behandeln und wieder zurückbringen.</div>
              </div>
              <div class="bot"><span>Name: ___________________</span><span>${escapeHtml(schoolYear)}</span></div>
            </div>`
          )
          .join('')}</div>`,
      };
    }

    if (category === 'roomSigns') {
      const signHtml = `<div class="sign">
        <div class="bar"><span>${escapeHtml(schoolName)}</span><span>${escapeHtml(roomSub)}</span></div>
        <div class="main">
          <div class="code">${escapeHtml(roomCode)}</div>
          <div class="label">${escapeHtml(roomTitle)}</div>
          ${roomTeacherLine ? `<div class="teacher">${escapeHtml(roomTeacherLine)}</div>` : ''}
        </div>
        <div class="foot">${escapeHtml(schoolYear)}</div>
      </div>`;
      if (roomPerPage === 1) {
        return {
          landscape: true,
          title: `Raumschild ${roomCode}`,
          html: `<style>
            .sign { border: 3px solid ${borderCol}; border-radius: 6mm; height: 185mm; display:flex; flex-direction:column; justify-content:space-between; overflow:hidden; }
            .bar { background:${headerBg}; color:${headerFg}; ${headerBorder} padding: 6mm 10mm; display:flex; justify-content:space-between; font-size: 15pt; font-weight:700; }
            .main { text-align:center; padding: 12mm; }
            .code { font-size: 76pt; font-weight:900; letter-spacing:-0.02em; color:${inkSaver ? '#000' : accentColor}; line-height:1.05; }
            .label { font-size: 30pt; font-weight:700; margin-top: 6mm; color:#0f172a; }
            .teacher { font-size: 16pt; color:#475569; margin-top: 4mm; }
            .foot { border-top:1.5px solid #cbd5e1; padding: 4mm 10mm; text-align:right; font-size: 11pt; color:#64748b; }
          </style>${signHtml}`,
        };
      }
      return {
        landscape: false,
        title: `Raumschilder ${roomCode}`,
        html: `<style>
          .stack { display:flex; flex-direction:column; gap:10mm; }
          .sign { border: 2.5px solid ${borderCol}; border-radius: 5mm; height: 128mm; display:flex; flex-direction:column; justify-content:space-between; overflow:hidden; }
          .bar { background:${headerBg}; color:${headerFg}; ${headerBorder} padding: 4mm 8mm; display:flex; justify-content:space-between; font-size: 11pt; font-weight:700; }
          .main { text-align:center; padding: 8mm; }
          .code { font-size: 52pt; font-weight:900; color:${inkSaver ? '#000' : accentColor}; line-height:1.05; }
          .label { font-size: 22pt; font-weight:700; margin-top: 4mm; }
          .teacher { font-size: 12pt; color:#475569; margin-top: 3mm; }
          .foot { border-top:1px solid #cbd5e1; padding: 3mm 8mm; text-align:right; font-size: 9pt; color:#64748b; }
        </style><div class="stack">${signHtml}${signHtml}</div>`,
      };
    }

    if (category === 'stationSigns') {
      const lines = stationTitles
        .split('\n')
        .map((s) => s.trim())
        .filter(Boolean)
        .slice(0, 4);
      while (lines.length < 4) lines.push(`Bereich ${lines.length + 1}`);
      return {
        landscape: true,
        title: 'Stationsschilder',
        html: `<style>
          .grid { display:grid; grid-template-columns: repeat(2, 1fr); gap: 8mm; }
          .sign { border: 2.5px dashed ${borderCol}; border-radius: 4mm; height: 87mm; display:flex; flex-direction:column; justify-content:center; align-items:center; text-align:center; background:${softBg}; padding:8mm; }
          .kicker { font-size: 10pt; font-weight:700; color:${borderCol}; margin-bottom:3mm; letter-spacing:0.06em; }
          .title { font-size: 32pt; font-weight:800; color:#0f172a; }
          .sub { margin-top:4mm; font-size: 10pt; color:#475569; }
        </style>
        <div class="grid">${lines
          .map(
            (l) => `<div class="sign">
              <div class="kicker">${escapeHtml(schoolName)} · ${escapeHtml(className)}</div>
              <div class="title">${escapeHtml(l)}</div>
              <div class="sub">Bitte Material ordentlich zurücklegen</div>
            </div>`
          )
          .join('')}</div>`,
      };
    }

    if (category === 'nameTents') {
      const names = nameTentText
        .split('\n')
        .map((s) => s.trim())
        .filter(Boolean);
      return {
        landscape: false,
        title: 'Tisch-Namensschilder',
        html: `<style>
          .stack { display:flex; flex-direction:column; gap:8mm; }
          .tent { border: 2px solid ${borderCol}; border-radius: 3mm; height: ${nameTentCount === 2 ? '130mm' : '84mm'}; display:flex; flex-direction:column; }
          .half { flex:1; display:flex; flex-direction:column; align-items:center; justify-content:center; padding:4mm; }
          .half.top { transform: rotate(180deg); border-bottom: 1.5px dashed #475569; }
          .name { font-size: ${nameTentCount === 2 ? '34pt' : '24pt'}; font-weight:800; color:#0f172a; border-bottom: ${names.length > 0 ? 'none' : '1.5px dotted #64748b'}; min-width: 110mm; text-align:center; padding-bottom: 2mm; }
          .sub { margin-top:3mm; font-size: 10pt; color:${borderCol}; font-weight:600; }
        </style>
        <div class="stack">${Array.from({ length: nameTentCount })
          .map((_, i) => {
            const nm = names[i] || '';
            return `<div class="tent">
              <div class="half top"><div class="name">${escapeHtml(nm || ' ')}</div><div class="sub">${escapeHtml(className)} · ${escapeHtml(schoolName)}</div></div>
              <div class="half"><div class="name">${escapeHtml(nm || ' ')}</div><div class="sub">${escapeHtml(className)} · ${escapeHtml(schoolName)}</div></div>
            </div>`;
          })
          .join('')}</div>`,
      };
    }

    // Labels
    const labelList = labelSubjectsText
      .split('\n')
      .map((s) => s.trim())
      .filter(Boolean)
      .slice(0, 10);
    while (labelList.length < 8) labelList.push('');
    return {
      landscape: false,
      title: 'Heft- & Ordner-Etiketten',
      html: `<style>
        .grid { display:grid; grid-template-columns: repeat(2, 1fr); gap: 6mm; }
        .lbl { border: 2px solid ${borderCol}; border-radius: 3mm; overflow:hidden; height: 61mm; display:flex; flex-direction:column; justify-content:space-between; }
        .top { background:${headerBg}; color:${headerFg}; ${headerBorder} padding:3mm 4mm; font-size: 13pt; font-weight:800; display:flex; justify-content:space-between; align-items:center; }
        .top span.yr { font-size:8.5pt; font-weight:600; }
        .body { padding: 4mm; font-size: 9.5pt; line-height: 2; }
        .foot { border-top:1px dotted #94a3b8; padding:1.5mm 4mm; font-size:8pt; color:#64748b; text-align:right; }
      </style>
      <div class="grid">${labelList
        .map(
          (subj) => `<div class="lbl">
            <div class="top"><span>${escapeHtml(subj || 'Fach: __________')}</span><span class="yr">${escapeHtml(schoolYear)}</span></div>
            <div class="body">
              <div><strong>Name:</strong> _______________________</div>
              <div><strong>Klasse:</strong> ${escapeHtml(className)}</div>
            </div>
            <div class="foot">${escapeHtml(schoolName)}</div>
          </div>`
        )
        .join('')}</div>`,
    };
  }, [
    category,
    inkSaver,
    accentColor,
    schoolName,
    schoolYear,
    className,
    voucherCount,
    voucherMode,
    voucherText,
    stampTitle,
    stampGoal,
    stampSlots,
    passCount,
    passMix,
    passSingle,
    roomCode,
    roomTitle,
    roomSub,
    roomTeacherLine,
    roomPerPage,
    stationTitles,
    nameTentCount,
    nameTentText,
    labelSubjectsText,
  ]);

  const groups = ['Pässe & Gutscheine', 'Schilder & Raum', 'Orga & Hefte'];

  return (
    <div className="flex h-full overflow-hidden">
      {/* Left Category Nav */}
      <aside className="no-print hidden w-64 shrink-0 flex-col border-r border-slate-200 bg-white md:flex dark:border-slate-800 dark:bg-[#141720]">
        <div className="border-b border-slate-200 p-4 dark:border-slate-800">
          <h1 className="font-display text-base font-bold text-slate-900 dark:text-white">
            Druckerei
          </h1>
          <p className="mt-0.5 text-xs text-slate-500">
            Gutscheine, Ausweise, Schilder, Namensschilder &amp; Etiketten auf A4.
          </p>
        </div>
        <nav className="flex-1 space-y-4 overflow-y-auto p-3">
          {groups.map((grp) => (
            <div key={grp}>
              <div className="mb-1 px-2 text-[11px] font-semibold text-slate-500">{grp}</div>
              <div className="space-y-0.5">
                {SHOP_TABS.filter((t) => t.group === grp).map((tab) => {
                  const Icon = tab.icon;
                  const active = category === tab.id;
                  return (
                    <button
                      key={tab.id}
                      onClick={() => setCategory(tab.id)}
                      className={`flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-left text-xs font-medium transition-colors ${
                        active
                          ? 'bg-[var(--accent)] text-white'
                          : 'text-slate-700 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800'
                      }`}
                    >
                      <Icon className="h-3.5 w-3.5 shrink-0" />
                      <span className="truncate">{tab.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
        </nav>
      </aside>

      {/* Center Controls + Live A4 Preview */}
      <div className="flex min-w-0 flex-1 flex-col overflow-hidden">
        {/* Toolbar */}
        <div className="no-print flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 bg-white px-4 py-2.5 dark:border-slate-800 dark:bg-[#141720]">
          <div className="flex items-center gap-2 overflow-x-auto md:hidden">
            {SHOP_TABS.map((t) => (
              <button
                key={t.id}
                onClick={() => setCategory(t.id)}
                className={`rounded-lg px-2.5 py-1 text-xs font-medium whitespace-nowrap ${
                  category === t.id ? 'bg-[var(--accent)] text-white' : 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-200'
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>
          <div className="hidden text-sm font-semibold text-slate-900 md:block dark:text-white">
            {SHOP_TABS.find((t) => t.id === category)?.label}
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={onToggleInkSaver}
              className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors ${
                inkSaver
                  ? 'border-slate-900 bg-slate-900 text-white dark:border-white dark:bg-white dark:text-slate-900'
                  : 'border-slate-200 text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200'
              }`}
              title="Schaltet auf druckfreundlichen Schwarz-Weiß-/Kontur-Modus um"
            >
              <Droplets className="h-3.5 w-3.5" />
              {inkSaver ? 'Tinte sparen: AN' : 'Tinte sparen'}
            </button>
            <button
              onClick={() => openPrintDoc(printHtmlPayload.html, printHtmlPayload.title, printHtmlPayload.landscape)}
              className="inline-flex items-center gap-1.5 rounded-lg bg-[var(--accent)] px-4 py-1.5 text-xs font-semibold text-white hover:bg-[var(--accent-hover)]"
            >
              <Printer className="h-3.5 w-3.5" /> Auf A4 drucken
            </button>
          </div>
        </div>

        <div className="flex min-h-0 flex-1 flex-col lg:flex-row">
          {/* Controls Column */}
          <div className="w-full shrink-0 space-y-4 overflow-y-auto border-b border-slate-200 bg-white p-5 lg:w-80 lg:border-r lg:border-b-0 dark:border-slate-800 dark:bg-[#141720]">
            <div className="grid grid-cols-2 gap-2.5 text-xs">
              <div>
                <label className="mb-1 block text-slate-500">Klasse</label>
                <input value={className} onChange={(e) => setClassName(e.target.value)} className="w-full rounded-lg border border-slate-200 px-2.5 py-1.5 dark:border-slate-700 dark:bg-slate-900" />
              </div>
              <div>
                <label className="mb-1 block text-slate-500">Schuljahr</label>
                <input value={schoolYear} onChange={(e) => setSchoolYear(e.target.value)} className="w-full rounded-lg border border-slate-200 px-2.5 py-1.5 dark:border-slate-700 dark:bg-slate-900" />
              </div>
            </div>

            {!inkSaver && (
              <div className="text-xs">
                <label className="mb-1.5 block font-medium text-slate-600 dark:text-slate-300">Akzentfarbe</label>
                <div className="flex gap-2">
                  {['#0284c7', '#7c3aed', '#059669', '#dc2626', '#d97706', '#0f172a'].map((col) => (
                    <button
                      key={col}
                      onClick={() => setAccentColor(col)}
                      className={`h-7 w-7 rounded-full border-2 transition-transform ${accentColor === col ? 'scale-110 border-slate-900 dark:border-white' : 'border-transparent'}`}
                      style={{ backgroundColor: col }}
                      aria-label={`Farbe ${col}`}
                    />
                  ))}
                </div>
              </div>
            )}

            <div className="space-y-3 border-t border-slate-200 pt-4 text-xs dark:border-slate-800">
              {category === 'vouchers' && (
                <>
                  <div className="grid grid-cols-2 gap-1.5">
                    {([6, 8] as const).map((n) => (
                      <button key={n} onClick={() => setVoucherCount(n)} className={`rounded-lg py-1.5 font-medium ${voucherCount === n ? 'bg-[var(--accent)] text-white' : 'border border-slate-200 dark:border-slate-700'}`}>{n} pro A4</button>
                    ))}
                  </div>
                  <div className="grid grid-cols-2 gap-1.5">
                    <button onClick={() => setVoucherMode('mix')} className={`rounded-lg py-1.5 font-medium ${voucherMode === 'mix' ? 'bg-[var(--accent)] text-white' : 'border border-slate-200 dark:border-slate-700'}`}>Gemischt (6 Sorten)</button>
                    <button onClick={() => setVoucherMode('single')} className={`rounded-lg py-1.5 font-medium ${voucherMode === 'single' ? 'bg-[var(--accent)] text-white' : 'border border-slate-200 dark:border-slate-700'}`}>Eigener Text</button>
                  </div>
                  {voucherMode === 'single' && (
                    <input value={voucherText} onChange={(e) => setVoucherText(e.target.value)} className="w-full rounded-lg border border-slate-200 px-3 py-1.5 dark:border-slate-700 dark:bg-slate-900" />
                  )}
                </>
              )}

              {category === 'studentId' && (
                <p className="text-slate-500">
                  Druckt 8 ausschneidbare Schülerausweise im Scheckkarten-Stil mit Foto-Feld, Ausweisnummer und Unterschriftszeile.
                </p>
              )}

              {category === 'stamps' && (
                <>
                  <div>
                    <label className="mb-1 block font-medium">Titel der Karte</label>
                    <input value={stampTitle} onChange={(e) => setStampTitle(e.target.value)} className="w-full rounded-lg border border-slate-200 px-3 py-1.5 dark:border-slate-700 dark:bg-slate-900" />
                  </div>
                  <div>
                    <label className="mb-1 block font-medium">Belohnungstext</label>
                    <input value={stampGoal} onChange={(e) => setStampGoal(e.target.value)} className="w-full rounded-lg border border-slate-200 px-3 py-1.5 dark:border-slate-700 dark:bg-slate-900" />
                  </div>
                  <div>
                    <label className="mb-1 flex justify-between font-medium"><span>Anzahl Stempelfelder</span><span className="font-mono-tabular">{stampSlots}</span></label>
                    <input type="range" min={5} max={12} value={stampSlots} onChange={(e) => setStampSlots(Number(e.target.value))} className="w-full accent-[var(--accent)]" />
                  </div>
                </>
              )}

              {category === 'passes' && (
                <>
                  <div className="grid grid-cols-2 gap-1.5">
                    {([4, 6] as const).map((n) => (
                      <button key={n} onClick={() => setPassCount(n)} className={`rounded-lg py-1.5 font-medium ${passCount === n ? 'bg-[var(--accent)] text-white' : 'border border-slate-200 dark:border-slate-700'}`}>{n} pro A4</button>
                    ))}
                  </div>
                  <label className="flex items-center gap-2"><input type="checkbox" checked={passMix} onChange={(e) => setPassMix(e.target.checked)} className="h-4 w-4 accent-[var(--accent)]" /> Alle Pässe gemischt drucken</label>
                  {!passMix && (
                    <input value={passSingle} onChange={(e) => setPassSingle(e.target.value)} className="w-full rounded-lg border border-slate-200 px-3 py-1.5 dark:border-slate-700 dark:bg-slate-900" />
                  )}
                </>
              )}

              {category === 'roomSigns' && (
                <>
                  <div>
                    <label className="mb-1 block font-medium">Schnellvorlagen</label>
                    <div className="flex flex-wrap gap-1.5">
                      {ROOM_PRESETS.map((p) => (
                        <button
                          key={p.code}
                          onClick={() => {
                            setRoomCode(p.code);
                            setRoomTitle(p.label);
                            setRoomSub(p.sub);
                          }}
                          className="rounded-lg border border-slate-200 px-2 py-1 text-[11px] hover:border-[var(--accent)] hover:text-[var(--accent)] dark:border-slate-700"
                        >
                          {p.code}
                        </button>
                      ))}
                    </div>
                  </div>
                  <div>
                    <label className="mb-1 block font-medium">Raumnummer / Kurzname</label>
                    <input value={roomCode} onChange={(e) => setRoomCode(e.target.value)} placeholder="z. B. Raum E10" className="w-full rounded-lg border border-slate-200 px-3 py-1.5 dark:border-slate-700 dark:bg-slate-900" />
                  </div>
                  <div>
                    <label className="mb-1 block font-medium">Raumbezeichnung</label>
                    <input value={roomTitle} onChange={(e) => setRoomTitle(e.target.value)} className="w-full rounded-lg border border-slate-200 px-3 py-1.5 dark:border-slate-700 dark:bg-slate-900" />
                  </div>
                  <div>
                    <label className="mb-1 block font-medium">Etage / Gebäude</label>
                    <input value={roomSub} onChange={(e) => setRoomSub(e.target.value)} className="w-full rounded-lg border border-slate-200 px-3 py-1.5 dark:border-slate-700 dark:bg-slate-900" />
                  </div>
                  <div>
                    <label className="mb-1 block font-medium">Zusatzzeile (z. B. Lehrkraft)</label>
                    <input value={roomTeacherLine} onChange={(e) => setRoomTeacherLine(e.target.value)} className="w-full rounded-lg border border-slate-200 px-3 py-1.5 dark:border-slate-700 dark:bg-slate-900" />
                  </div>
                  <div className="grid grid-cols-2 gap-1.5">
                    <button onClick={() => setRoomPerPage(1)} className={`rounded-lg py-1.5 font-medium ${roomPerPage === 1 ? 'bg-[var(--accent)] text-white' : 'border border-slate-200 dark:border-slate-700'}`}>1× groß (quer)</button>
                    <button onClick={() => setRoomPerPage(2)} className={`rounded-lg py-1.5 font-medium ${roomPerPage === 2 ? 'bg-[var(--accent)] text-white' : 'border border-slate-200 dark:border-slate-700'}`}>2× auf A4</button>
                  </div>
                </>
              )}

              {category === 'stationSigns' && (
                <div>
                  <label className="mb-1 block font-medium">4 Schilder (eine Zeile pro Schild)</label>
                  <textarea rows={4} value={stationTitles} onChange={(e) => setStationTitles(e.target.value)} className="w-full rounded-lg border border-slate-200 px-3 py-2 dark:border-slate-700 dark:bg-slate-900" />
                </div>
              )}

              {category === 'nameTents' && (
                <>
                  <div className="grid grid-cols-2 gap-1.5">
                    <button onClick={() => setNameTentCount(2)} className={`rounded-lg py-1.5 font-medium ${nameTentCount === 2 ? 'bg-[var(--accent)] text-white' : 'border border-slate-200 dark:border-slate-700'}`}>2× groß</button>
                    <button onClick={() => setNameTentCount(3)} className={`rounded-lg py-1.5 font-medium ${nameTentCount === 3 ? 'bg-[var(--accent)] text-white' : 'border border-slate-200 dark:border-slate-700'}`}>3× kompakt</button>
                  </div>
                  <div>
                    <label className="mb-1 block font-medium">Namen (optional, sonst blanko zum Beschriften)</label>
                    <textarea rows={3} value={nameTentText} onChange={(e) => setNameTentText(e.target.value)} placeholder="Anna&#10;Ben&#10;Clara" className="w-full rounded-lg border border-slate-200 px-3 py-2 dark:border-slate-700 dark:bg-slate-900" />
                  </div>
                </>
              )}

              {category === 'labels' && (
                <div>
                  <label className="mb-1 block font-medium">Fächer (je Zeile ein Etikett, 8–10× pro A4)</label>
                  <textarea rows={6} value={labelSubjectsText} onChange={(e) => setLabelSubjectsText(e.target.value)} className="w-full rounded-lg border border-slate-200 px-3 py-2 dark:border-slate-700 dark:bg-slate-900" />
                </div>
              )}
            </div>
          </div>

          {/* Live A4 Preview Pane */}
          <div className="flex flex-1 items-start justify-center overflow-auto bg-[#e9ecf2] p-6 dark:bg-[#0b0d12]">
            <div
              className={`w-full overflow-hidden rounded-lg bg-white p-4 shadow-xl ${
                printHtmlPayload.landscape ? 'max-w-[780px] aspect-[297/210]' : 'max-w-[560px] aspect-[210/297]'
              }`}
              style={{
                backgroundColor: effectiveFill || '#ffffff',
                border: inkSaver ? '1px solid #0f172a' : undefined,
              }}
            >
              <iframe
                title="Druckvorschau"
                srcDoc={`<!doctype html><html lang="de"><head><meta charset="utf-8"/><style>body{margin:0;padding:8px;font-family:"Plus Jakarta Sans",Arial,sans-serif;color:#0f172a;transform-origin:top left;zoom:${printHtmlPayload.landscape ? '0.68' : '0.68'};}*{box-sizing:border-box;}</style></head><body>${printHtmlPayload.html}</body></html>`}
                className="h-full w-full border-0"
              />
            </div>
            <div className="hidden" aria-hidden="true" style={{ color: effectiveAccent }} />
          </div>
        </div>
      </div>
    </div>
  );
};
