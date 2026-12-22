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
  Award,
  HeartHandshake,
  Sparkles,
  LayoutGrid,
} from 'lucide-react';

type PrintShopCategory =
  | 'vouchers'
  | 'studentId'
  | 'stamps'
  | 'passes'
  | 'awards'
  | 'praiseCards'
  | 'rewardStamps'
  | 'boardCards'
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
  { id: 'awards', label: 'Urkunden (A4)', group: 'Urkunden & Lob', icon: Award },
  { id: 'praiseCards', label: 'Lobkarten (8×)', group: 'Urkunden & Lob', icon: HeartHandshake },
  { id: 'rewardStamps', label: 'Heft- & Zeugnis-Stempel', group: 'Urkunden & Lob', icon: Sparkles },
  { id: 'boardCards', label: 'Tafel-Kärtchen (Laminieren)', group: 'Tafel & Raum', icon: LayoutGrid },
  { id: 'roomSigns', label: 'Raumschilder (z. B. E10)', group: 'Tafel & Raum', icon: DoorOpen },
  { id: 'stationSigns', label: 'Stationen & Bereiche', group: 'Tafel & Raum', icon: MapPin },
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

const AWARD_PRESETS = [
  {
    title: 'Rechenkönig / Rechenkönigin',
    subtitle: 'für herausragende Leistungen in Mathematik',
    reason: 'Du hast Aufgaben sicher gelöst, toll geübt und beim Kopfrechnen richtig geglänzt. Weiter so!',
  },
  {
    title: 'Englisch-Profi',
    subtitle: 'for great English skills!',
    reason: 'Du kennst schon richtig viele Farben, Zahlen und Wörter auf Englisch und traust dich mutig zu sprechen. Great job!',
  },
  {
    title: 'Schönschrift-Star',
    subtitle: 'für ein besonders ordentliches Heft',
    reason: 'Deine Schrift ist sauber, klar und richtig schön zu lesen. Dein Heft ist ein echtes Vorbild!',
  },
  {
    title: 'Super-Leser / Super-Leserin',
    subtitle: 'für fleißiges und flüssiges Lesen',
    reason: 'Du liest sicher, betont und mit viel Freude. Bleib weiter so neugierig auf Geschichten!',
  },
  {
    title: 'Ordnungs-Weltmeister',
    subtitle: 'für Hilfsbereitschaft & Ordnung im Klassenzimmer',
    reason: 'Dein Platz ist immer aufgeräumt und du hilfst anderen sofort weiter. Danke für deine Zuverlässigkeit!',
  },
  {
    title: 'Beste Verbesserung',
    subtitle: 'für tollen Fleiß und Durchhaltevermögen',
    reason: 'Du bist drangeblieben, hast nicht aufgegeben und dich sichtbar gesteigert. Du kannst stolz auf dich sein!',
  },
];

const PRAISE_PRESETS = [
  { big: 'Super gemacht!', sub: 'Du hast dir richtig viel Mühe gegeben.' },
  { big: 'Tolle Mitarbeit!', sub: 'Danke für deine guten Ideen im Unterricht.' },
  { big: 'Stark gerechnet!', sub: 'Deine Rechenwege waren super sauber.' },
  { big: 'Great English!', sub: 'Well done — keep it up!' },
  { big: 'Sehr hilfsbereit!', sub: 'Schön, dass du anderen so gut hilfst.' },
  { big: 'Schön geschrieben!', sub: 'Dein Heft sieht richtig ordentlich aus.' },
  { big: 'Drangeblieben!', sub: 'Nicht aufgegeben — genau so klappt es!' },
  { big: 'Voller Einsatz!', sub: 'Heute hast du besonders konzentriert gearbeitet.' },
];

const REWARD_STAMP_PRESETS = [
  { label: 'SEHR GUT!', sub: 'Top Leistung' },
  { label: 'PRIMA!', sub: 'Weiter so' },
  { label: 'SAUBER!', sub: 'Schönes Heft' },
  { label: '100 %', sub: 'Alles richtig' },
  { label: 'GREAT JOB!', sub: 'English Star' },
  { label: 'FLEISSIG!', sub: 'Gut geübt' },
  { label: 'MUTIG!', sub: 'Toll gefragt' },
  { label: 'TEAMPLAYER', sub: 'Gut geholfen' },
  { label: 'SPITZE!', sub: 'Stark gemacht' },
  { label: 'ORDENTLICH', sub: 'Gut sortiert' },
  { label: 'SUPER KOPF', sub: 'Schnell gelöst' },
  { label: 'HA TOP!', sub: 'Hausaufgabe' },
];

type BoardCardItem = { label: string; sub?: string; iconKey: string };

const BOARD_CARD_SETS: {
  id: 'subjects' | 'phases' | 'calendar' | 'custom';
  label: string;
  desc: string;
  items: BoardCardItem[];
}[] = [
  {
    id: 'subjects',
    label: 'Fächer & Tagesplan',
    desc: 'Für den täglichen Ablauf an der Tafel',
    items: [
      { label: 'Mathematik', sub: 'Zahlen & Rechnen', iconKey: 'math' },
      { label: 'Deutsch', sub: 'Lesen & Schreiben', iconKey: 'book' },
      { label: 'Englisch', sub: 'Hello & Vocabulary', iconKey: 'globe' },
      { label: 'Sachunterricht', sub: 'Welt entdecken', iconKey: 'leaf' },
      { label: 'Kunst', sub: 'Malen & Basteln', iconKey: 'palette' },
      { label: 'Musik', sub: 'Singen & Rhythmus', iconKey: 'music' },
      { label: 'Sport', sub: 'Bewegung & Spiel', iconKey: 'ball' },
      { label: 'Morgenkreis', sub: 'Gemeinsam starten', iconKey: 'circle' },
      { label: 'Frühstück', sub: 'Guten Appetit!', iconKey: 'apple' },
      { label: 'Pause', sub: 'Raus & erholen', iconKey: 'sun' },
      { label: 'Klassenrat', sub: 'Zusammen reden', iconKey: 'chat' },
      { label: 'Wochenplan', sub: 'Selbstständig üben', iconKey: 'check' },
    ],
  },
  {
    id: 'phases',
    label: 'Arbeitsphasen & Regeln',
    desc: 'Klar zeigen, wie gerade gearbeitet wird',
    items: [
      { label: 'Einzelarbeit', sub: 'Jeder für sich', iconKey: 'user' },
      { label: 'Partnerarbeit', sub: 'Zu zweit tauschen', iconKey: 'users' },
      { label: 'Gruppenarbeit', sub: 'Im Team lösen', iconKey: 'team' },
      { label: 'Sitzkreis', sub: 'Alle nach vorne', iconKey: 'circle' },
      { label: 'Leise arbeiten', sub: 'Bitte ganz still', iconKey: 'mute' },
      { label: 'Flüsterton', sub: 'Ganz leise sprechen', iconKey: 'chat' },
      { label: 'Bitte melden!', sub: 'Aufzeigen & warten', iconKey: 'hand' },
      { label: 'Hefte raus!', sub: 'Tisch vorbereiten', iconKey: 'book' },
      { label: 'Buch aufschlagen', sub: 'Seite beachten', iconKey: 'book' },
      { label: 'Stifte weglegen', sub: 'Zuhören & schauen', iconKey: 'stop' },
      { label: 'Zusatzaufgabe', sub: 'Wenn du fertig bist', iconKey: 'star' },
      { label: 'Aufräumen', sub: 'Stühle hochstellen', iconKey: 'check' },
    ],
  },
  {
    id: 'calendar',
    label: 'Datum, Tage & Wetter',
    desc: 'Tafelkalender zum Umhängen',
    items: [
      { label: 'Heute ist:', sub: 'Wochentag anheften', iconKey: 'calendar' },
      { label: 'Montag', sub: 'Monday', iconKey: 'calendar' },
      { label: 'Dienstag', sub: 'Tuesday', iconKey: 'calendar' },
      { label: 'Mittwoch', sub: 'Wednesday', iconKey: 'calendar' },
      { label: 'Donnerstag', sub: 'Thursday', iconKey: 'calendar' },
      { label: 'Freitag', sub: 'Friday', iconKey: 'calendar' },
      { label: 'Sonnig', sub: 'It is sunny', iconKey: 'sun' },
      { label: 'Bewölkt', sub: 'It is cloudy', iconKey: 'cloud' },
      { label: 'Regen', sub: 'It is rainy', iconKey: 'rain' },
      { label: 'Windig', sub: 'It is windy', iconKey: 'wind' },
      { label: 'Schnee', sub: 'It is snowy', iconKey: 'snow' },
      { label: 'Wetter heute:', sub: 'Karte anheften', iconKey: 'sun' },
    ],
  },
  {
    id: 'custom',
    label: 'Eigene Tafelkarten',
    desc: 'Eigene Begriffe für die Tafel eingeben',
    items: [],
  },
];

function boardIconSvg(iconKey: string, stroke: string): string {
  const s = `width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="${stroke}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"`;
  switch (iconKey) {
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

  // Student ID (Schülerausweis)
  const [idLayout, setIdLayout] = useState<'id1' | 'large'>('id1');
  const [idIssuer, setIdIssuer] = useState('Deutschland · Schulamt');
  const [idValidUntil, setIdValidUntil] = useState('31.07.2027');
  const [idSchoolAddr, setIdSchoolAddr] = useState('Musterstraße 12 · 12345 Musterstadt');
  const [idSecretariatPhone, setIdSecretariatPhone] = useState('0123 / 456 789');
  const [idSampleName, setIdSampleName] = useState('');
  const [idSampleBirth, setIdSampleBirth] = useState('');
  const [idSampleAddr, setIdSampleAddr] = useState('');
  const [idStartNo, setIdStartNo] = useState(2026001);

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

  // Awards (Urkunden)
  const [awardTitle, setAwardTitle] = useState(AWARD_PRESETS[0].title);
  const [awardSubtitle, setAwardSubtitle] = useState(AWARD_PRESETS[0].subtitle);
  const [awardRecipient, setAwardRecipient] = useState('');
  const [awardReason, setAwardReason] = useState(AWARD_PRESETS[0].reason);
  const [awardDate, setAwardDate] = useState(new Date().toLocaleDateString('de-DE'));

  // Praise cards (Lobkarten)
  const [praiseMix, setPraiseMix] = useState(true);
  const [praiseCustomBig, setPraiseCustomBig] = useState('Super gemacht!');
  const [praiseCustomSub, setPraiseCustomSub] = useState('Du hast heute toll mitgearbeitet.');

  // Reward stamps (Heft- & Zeugnis-Stempel)
  const [stampBadgeShape, setStampBadgeShape] = useState<'round' | 'badge'>('round');

  // Board cards (Tafel-Kärtchen zum Laminieren)
  const [boardSetId, setBoardSetId] = useState<'subjects' | 'phases' | 'calendar' | 'custom'>('subjects');
  const [boardPackAll, setBoardPackAll] = useState(false);
  const [boardPerPage, setBoardPerPage] = useState<6 | 8 | 12>(12);
  const [boardCustomText, setBoardCustomText] = useState(
    'Tagesziel\nHausaufgaben\nMerksatz\nBeispiel\nÜbung\nPartnerarbeit\nKontrolle\nFertig!'
  );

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
      const makeBarcodeSvg = (code: string, widthPx: number, heightPx: number) => {
        const bars: string[] = [];
        let x = 0;
        const seed = code.split('').reduce((acc, ch) => acc + ch.charCodeAt(0) * 17, 13);
        for (let i = 0; i < 42; i++) {
          const w = ((seed + i * 29 + (i % 3) * 7) % 3) + 1;
          if (i % 2 === 0) {
            bars.push(`<rect x="${x}" y="0" width="${w}" height="${heightPx}" fill="#0f172a"/>`);
          }
          x += w + (i % 2 === 0 ? 1 : 1.2);
        }
        return `<svg width="${widthPx}" height="${heightPx}" viewBox="0 0 ${Math.ceil(x)} ${heightPx}" preserveAspectRatio="none" xmlns="http://www.w3.org/2000/svg">${bars.join('')}</svg>`;
      };

      const makeCrestSvg = (sz: number) =>
        `<svg width="${sz}" height="${sz}" viewBox="0 0 24 24" fill="none" stroke="${headerFg}" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2 4 5v6c0 5 3.4 9.7 8 11 4.6-1.3 8-6 8-11V5l-8-3Z"/><path d="M12 7v8M8.5 11h7"/></svg>`;

      const chipSvg = (w: number, h: number) =>
        `<svg width="${w}" height="${h}" viewBox="0 0 32 24" fill="none" xmlns="http://www.w3.org/2000/svg"><rect x="1" y="1" width="30" height="22" rx="4" fill="${inkSaver ? '#f8fafc' : '#f1f5f9'}" stroke="#64748b" stroke-width="1.4"/><line x1="1" y1="9" x2="31" y2="9" stroke="#64748b" stroke-width="1"/><line x1="1" y1="15" x2="31" y2="15" stroke="#64748b" stroke-width="1"/><line x1="11" y1="1" x2="11" y2="23" stroke="#64748b" stroke-width="1"/><line x1="21" y1="1" x2="21" y2="23" stroke="#64748b" stroke-width="1"/></svg>`;

      const parseYears = (() => {
        const m = schoolYear.match(/(\d{4})/);
        const y0 = m ? parseInt(m[1], 10) : 2026;
        return [`${y0}/${String(y0 + 1).slice(-2)}`, `${y0 + 1}/${String(y0 + 2).slice(-2)}`, `${y0 + 2}/${String(y0 + 3).slice(-2)}`];
      })();

      const isLarge = idLayout === 'large';
      const cardW = isLarge ? '150mm' : '85.6mm';
      const cardH = isLarge ? '95mm' : '54mm';
      const count = isLarge ? 1 : 4;
      const sampleParts = idSampleName.trim().split(/\s+/).filter(Boolean);
      const firstNameVal = sampleParts.length > 1 ? sampleParts.slice(0, -1).join(' ') : sampleParts[0] || '';
      const lastNameVal = sampleParts.length > 1 ? sampleParts[sampleParts.length - 1] : '';

      const renderPair = (idx: number) => {
        const serial = `${String(idStartNo + idx).padStart(7, '0')}`;
        const fName = idx === 0 && firstNameVal ? escapeHtml(firstNameVal) : '';
        const lName = idx === 0 && lastNameVal ? escapeHtml(lastNameVal) : '';
        const birth = idx === 0 && idSampleBirth.trim() ? escapeHtml(idSampleBirth.trim()) : '';
        const addr = idx === 0 && idSampleAddr.trim() ? escapeHtml(idSampleAddr.trim()) : '';

        return `<div class="id-pair">
          <div class="id-card id-front">
            <div class="id-head">
              <div class="id-crest">${makeCrestSvg(isLarge ? 22 : 13)}</div>
              <div class="id-htxt">
                <div class="id-kicker">${escapeHtml(idIssuer)}</div>
                <div class="id-title">SCHÜLERAUSWEIS <span class="id-en">· STUDENT ID</span></div>
              </div>
              <div class="id-yr">${escapeHtml(schoolYear)}</div>
            </div>
            <div class="id-subbar">${escapeHtml(schoolName)} · ${escapeHtml(className)}</div>
            <div class="id-body">
              <div class="id-photo-wrap">
                <div class="id-photo">
                  <div class="id-photo-txt">PASSFOTO<br/><span>(${isLarge ? '3,5 × 4,5 cm' : 'hier einkleben'})</span></div>
                </div>
                <div class="id-seal">SCHUL-<br/>STEMPEL</div>
                <div class="id-chip">${chipSvg(isLarge ? 28 : 16, isLarge ? 21 : 12)}</div>
              </div>
              <div class="id-fields">
                <div class="id-f"><span class="lbl">NACHNAME / SURNAME</span><span class="val">${lName || '&nbsp;'}</span></div>
                <div class="id-f"><span class="lbl">VORNAME / GIVEN NAME</span><span class="val">${fName || '&nbsp;'}</span></div>
                <div class="id-row2">
                  <div class="id-f"><span class="lbl">GEB.-DATUM</span><span class="val">${birth || '&nbsp;'}</span></div>
                  <div class="id-f"><span class="lbl">KLASSE</span><span class="val">${escapeHtml(className)}</span></div>
                </div>
                <div class="id-f"><span class="lbl">ANSCHRIFT / WOHNORT</span><span class="val">${addr || '&nbsp;'}</span></div>
                <div class="id-row2">
                  <div class="id-f"><span class="lbl">AUSWEIS-NR.</span><span class="val mono">ID-${serial}</span></div>
                  <div class="id-f"><span class="lbl">GÜLTIG BIS</span><span class="val mono">${escapeHtml(idValidUntil)}</span></div>
                </div>
              </div>
            </div>
            <div class="id-sign">
              <div><div class="sline"></div><span>Unterschrift Inhaber/in</span></div>
              <div><div class="sline"></div><span>Schulleitung / Stempel</span></div>
            </div>
          </div>

          <div class="id-fold">${isLarge ? '✂ · · · · · Hier nach hinten falten &amp; laminieren · · · · ·' : 'F<br/>A<br/>L<br/>Z'}</div>

          <div class="id-card id-back">
            <div class="id-mag"></div>
            <div class="id-back-body">
              <div class="id-back-h">VERMERKE &amp; GÜLTIGKEITSSTEMPEL</div>
              <p class="id-note">Dieser Schülerausweis ist nur für die eingetragene Person gültig und <strong>nicht übertragbar</strong>. Gültigkeit nur in Verbindung mit einem aktuellen Schulstempel.</p>
              <div class="id-stamps">
                ${parseYears.map((y) => `<div class="id-st-box"><div class="id-st-circ">Stempel</div><span>${escapeHtml(y)}</span></div>`).join('')}
              </div>
              <div class="id-info-box">
                <div><strong>Schule:</strong> ${escapeHtml(schoolName)} · ${escapeHtml(idSchoolAddr)}</div>
                <div><strong>Sekretariat:</strong> ${escapeHtml(idSecretariatPhone)}</div>
                <div><strong>Notfallkontakt (Eltern):</strong> __________________________</div>
              </div>
              <div class="id-lost">Bei Verlust bitte im Sekretariat der Schule abgeben!</div>
              <div class="id-bar-row">
                <div class="id-bar">${makeBarcodeSvg(serial, isLarge ? 180 : 108, isLarge ? 26 : 16)}</div>
                <div class="id-serial">S/N ${serial}<br/><span>${escapeHtml(schoolYear)}</span></div>
              </div>
            </div>
          </div>
        </div>`;
      };

      return {
        landscape: false,
        title: `Schülerausweise (${isLarge ? '1× Groß' : '4× Original 85,6×54 mm'})`,
        html: `<style>
          .id-sheet-hdr { font-size: 7.5pt; color:#475569; text-align:center; margin-bottom: ${isLarge ? '5mm' : '3.5mm'}; border-bottom:1px solid #cbd5e1; padding-bottom:1.5mm; font-weight:600; }
          .id-stack { display:flex; flex-direction:column; gap: ${isLarge ? '6mm' : '6.5mm'}; align-items:center; }
          .id-pair { display:flex; flex-direction:${isLarge ? 'column' : 'row'}; align-items:stretch; border: 1.4px dashed #475569; border-radius: ${isLarge ? '4mm' : '2.5mm'}; padding: ${isLarge ? '3.5mm' : '2.2mm'}; background:#fff; gap:${isLarge ? '2mm' : '0'}; }
          .id-fold { display:flex; align-items:center; justify-content:center; text-align:center; font-size:${isLarge ? '7.5pt' : '5pt'}; font-weight:700; color:#64748b; ${isLarge ? 'border-top:1.2px dashed #64748b;border-bottom:1.2px dashed #64748b;padding:1.2mm 0;letter-spacing:0.08em;' : 'width:4.5mm;border-left:1.2px dashed #64748b;border-right:1.2px dashed #64748b;line-height:1.8;'} }
          .id-card { width:${cardW}; height:${cardH}; border: 1.6px solid ${borderCol}; border-radius: ${isLarge ? '4mm' : '2.8mm'}; overflow:hidden; display:flex; flex-direction:column; background:${inkSaver ? '#ffffff' : 'linear-gradient(155deg,#ffffff 0%,#f8fafc 70%,' + accentColor + '10 100%)'}; position:relative; }
          .id-head { background:${headerBg}; color:${headerFg}; ${headerBorder} padding: ${isLarge ? '3.2mm 5mm' : '1.6mm 2.6mm'}; display:flex; align-items:center; gap: ${isLarge ? '3mm' : '1.8mm'}; }
          .id-crest { display:flex; align-items:center; justify-content:center; width:${isLarge ? '9mm' : '5.2mm'}; height:${isLarge ? '9mm' : '5.2mm'}; border:1.2px solid ${headerFg}; border-radius:999px; flex-shrink:0; }
          .id-htxt { flex:1; min-width:0; }
          .id-kicker { font-size:${isLarge ? '6.8pt' : '4.2pt'}; letter-spacing:0.12em; opacity:0.9; text-transform:uppercase; font-weight:700; }
          .id-title { font-size:${isLarge ? '14pt' : '8.2pt'}; font-weight:900; letter-spacing:0.05em; line-height:1.1; }
          .id-en { font-weight:600; font-size:${isLarge ? '8.5pt' : '5pt'}; opacity:0.88; }
          .id-yr { font-size:${isLarge ? '9.5pt' : '5.8pt'}; font-weight:800; border:1px solid ${headerFg}; padding:${isLarge ? '1mm 2.5mm' : '0.4mm 1.3mm'}; border-radius:1.2mm; white-space:nowrap; }
          .id-subbar { background:${softBg}; border-bottom:1px solid ${borderCol}; padding:${isLarge ? '1.3mm 5mm' : '0.7mm 2.6mm'}; font-size:${isLarge ? '7.5pt' : '4.6pt'}; font-weight:700; color:#1e293b; letter-spacing:0.03em; }
          .id-body { flex:1; display:flex; gap:${isLarge ? '5mm' : '2.4mm'}; padding:${isLarge ? '3.5mm 5mm 2mm' : '1.7mm 2.6mm 1mm'}; min-height:0; }
          .id-photo-wrap { width:${isLarge ? '36mm' : '20.5mm'}; flex-shrink:0; position:relative; display:flex; flex-direction:column; align-items:center; justify-content:space-between; }
          .id-photo { width:100%; height:${isLarge ? '46mm' : '26mm'}; border:1.4px dashed #64748b; border-radius:${isLarge ? '2.5mm' : '1.4mm'}; background:#fff; display:flex; align-items:center; justify-content:center; text-align:center; }
          .id-photo-txt { font-size:${isLarge ? '7.8pt' : '4.5pt'}; font-weight:700; color:#64748b; line-height:1.35; }
          .id-photo-txt span { font-weight:500; font-size:${isLarge ? '6.5pt' : '3.8pt'}; }
          .id-seal { position:absolute; right:${isLarge ? '-4.5mm' : '-2.8mm'}; bottom:${isLarge ? '12mm' : '7mm'}; width:${isLarge ? '16mm' : '9.2mm'}; height:${isLarge ? '16mm' : '9.2mm'}; border:1.2px solid ${borderCol}; border-radius:999px; background:rgba(255,255,255,0.85); color:${borderCol}; display:flex; align-items:center; justify-content:center; text-align:center; font-size:${isLarge ? '5.2pt' : '3pt'}; font-weight:800; line-height:1.15; transform:rotate(-12deg); }
          .id-chip { margin-top:${isLarge ? '2mm' : '0.8mm'}; opacity:0.85; }
          .id-fields { flex:1; min-width:0; display:flex; flex-direction:column; justify-content:space-between; }
          .id-f { display:flex; flex-direction:column; }
          .id-f .lbl { font-size:${isLarge ? '5.8pt' : '3.6pt'}; font-weight:700; color:#64748b; letter-spacing:0.06em; }
          .id-f .val { font-size:${isLarge ? '10.5pt' : '6.2pt'}; font-weight:800; color:#0f172a; border-bottom:1px solid #94a3b8; line-height:${isLarge ? '1.4' : '1.3'}; min-height:${isLarge ? '5.4mm' : '3.1mm'}; overflow:hidden; text-overflow:ellipsis; white-space:nowrap; }
          .id-f .val.mono { font-family: "Courier New", monospace; font-size:${isLarge ? '9.5pt' : '5.6pt'}; }
          .id-row2 { display:grid; grid-template-columns:1fr 1fr; gap:${isLarge ? '4mm' : '2mm'}; }
          .id-sign { display:grid; grid-template-columns:1fr 1fr; gap:${isLarge ? '8mm' : '4mm'}; padding:${isLarge ? '1mm 5mm 3mm' : '0.6mm 2.6mm 1.5mm'}; text-align:center; font-size:${isLarge ? '6.2pt' : '3.7pt'}; color:#475569; }
          .id-sign .sline { border-bottom:1px solid #334155; height:${isLarge ? '6mm' : '3.2mm'}; margin-bottom:0.6mm; }
          .id-mag { height:${isLarge ? '12mm' : '7mm'}; background:${inkSaver ? '#e2e8f0' : '#0f172a'}; margin-top:${isLarge ? '5mm' : '2.8mm'}; border-top:1px solid #475569; border-bottom:1px solid #475569; }
          .id-back-body { flex:1; padding:${isLarge ? '4mm 6mm 3.5mm' : '2mm 3mm 1.8mm'}; display:flex; flex-direction:column; justify-content:space-between; }
          .id-back-h { font-size:${isLarge ? '8.5pt' : '5pt'}; font-weight:900; color:${borderCol}; letter-spacing:0.08em; }
          .id-note { font-size:${isLarge ? '7.6pt' : '4.3pt'}; line-height:1.35; color:#334155; margin:0; }
          .id-stamps { display:grid; grid-template-columns:repeat(3,1fr); gap:${isLarge ? '4mm' : '2mm'}; text-align:center; }
          .id-st-box { border:1px solid #cbd5e1; border-radius:${isLarge ? '2mm' : '1.2mm'}; padding:${isLarge ? '2mm 1mm' : '0.9mm 0.5mm'}; background:#fff; display:flex; flex-direction:column; align-items:center; gap:0.6mm; font-size:${isLarge ? '7.5pt' : '4.4pt'}; font-weight:800; color:#0f172a; }
          .id-st-circ { width:${isLarge ? '16mm' : '9.2mm'}; height:${isLarge ? '16mm' : '9.2mm'}; border:1.1px dashed ${borderCol}; border-radius:999px; display:flex; align-items:center; justify-content:center; font-size:${isLarge ? '6pt' : '3.4pt'}; color:#64748b; font-weight:600; }
          .id-info-box { font-size:${isLarge ? '7.4pt' : '4.2pt'}; line-height:1.45; color:#1e293b; border-top:1px solid #cbd5e1; padding-top:${isLarge ? '2mm' : '1mm'}; }
          .id-lost { font-size:${isLarge ? '6.8pt' : '3.9pt'}; font-weight:700; color:${borderCol}; text-align:center; }
          .id-bar-row { display:flex; align-items:center; justify-content:space-between; gap:2mm; }
          .id-serial { text-align:right; font-family:"Courier New",monospace; font-size:${isLarge ? '7.5pt' : '4.4pt'}; font-weight:700; color:#0f172a; line-height:1.25; }
          .id-serial span { color:#64748b; }
        </style>
        <div class="id-sheet-hdr">${isLarge ? 'Großer Falt-Schülerausweis (150 × 95 mm) — Vorder- &amp; Rückseite ausschneiden, falten &amp; laminieren' : '4 echte Schülerausweise im Original-Scheckkartenformat (85,6 × 54 mm) — ausschneiden, in der Mitte falten &amp; laminieren'}</div>
        <div class="id-stack">${Array.from({ length: count }).map((_, i) => renderPair(i)).join('')}</div>`,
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

    if (category === 'awards') {
      const recipDisplay = awardRecipient.trim()
        ? escapeHtml(awardRecipient.trim())
        : '<span style="display:inline-block;min-width:110mm;border-bottom:1.5px solid #0f172a;">&nbsp;</span>';
      return {
        landscape: false,
        title: `Urkunde – ${awardTitle}`,
        html: `<style>
          .outer { border: 4px double ${borderCol}; border-radius: 6mm; padding: 8mm; height: 274mm; display:flex; flex-direction:column; justify-content:space-between; background:${inkSaver ? '#fff' : '#fffdf7'}; position:relative; }
          .inner { border: 1.5px solid ${borderCol}; border-radius: 3mm; padding: 14mm 12mm; flex:1; display:flex; flex-direction:column; justify-content:space-between; text-align:center; }
          .top { font-size:10.5pt; letter-spacing:0.18em; font-weight:700; color:${borderCol}; text-transform:uppercase; }
          .seal { width:26mm; height:26mm; margin: 4mm auto 2mm; border-radius:999px; border: 2.5px solid ${borderCol}; background:${softBg}; display:flex; align-items:center; justify-content:center; }
          .h1 { font-size: 40pt; font-weight:900; letter-spacing:0.12em; color:#0f172a; margin: 2mm 0 1mm; }
          .award-for { font-size: 11pt; color:#475569; margin-top:6mm; }
          .name { font-size: 28pt; font-weight:800; color:#0f172a; margin: 4mm 0 2mm; }
          .badge { display:inline-block; margin: 6mm auto 2mm; padding: 3.5mm 9mm; border:2px solid ${borderCol}; border-radius: 3mm; background:${headerBg}; color:${headerFg}; font-size: 20pt; font-weight:800; }
          .sub { font-size: 13pt; font-weight:600; color:${borderCol}; margin-top: 2mm; }
          .reason { font-size: 12.5pt; line-height: 1.65; color:#1e293b; max-width: 140mm; margin: 7mm auto 0; }
          .sigrow { display:grid; grid-template-columns: repeat(2, 1fr); gap: 18mm; margin-top: 12mm; text-align:center; font-size: 9.5pt; color:#475569; }
          .sigline { border-top: 1.2px solid #0f172a; padding-top: 2.5mm; font-weight:600; color:#0f172a; }
          .foot { font-size: 8.5pt; color:#64748b; margin-top: 4mm; }
        </style>
        <div class="outer"><div class="inner">
          <div>
            <div class="top">${escapeHtml(schoolName)} · ${escapeHtml(className)} · ${escapeHtml(schoolYear)}</div>
            <div class="seal">${boardIconSvg('star', borderCol)}</div>
            <div class="h1">URKUNDE</div>
            <div class="award-for">Diese Auszeichnung wird feierlich verliehen an</div>
            <div class="name">${recipDisplay}</div>
          </div>
          <div>
            <div class="badge">${escapeHtml(awardTitle)}</div>
            <div class="sub">${escapeHtml(awardSubtitle)}</div>
            <div class="reason">${escapeHtml(awardReason)}</div>
          </div>
          <div>
            <div class="sigrow">
              <div><div class="sigline">${escapeHtml(awardDate || '____________')}</div><div>Datum</div></div>
              <div><div class="sigline">${escapeHtml(teacherName)}</div><div>Lehrkraft / Unterschrift</div></div>
            </div>
            <div class="foot">Herzlichen Glückwunsch!</div>
          </div>
        </div></div>`,
      };
    }

    if (category === 'praiseCards') {
      const items = Array.from({ length: 8 }).map((_, i) =>
        praiseMix
          ? PRAISE_PRESETS[i % PRAISE_PRESETS.length]
          : { big: praiseCustomBig, sub: praiseCustomSub }
      );
      return {
        landscape: false,
        title: 'Lobkarten (8× A4 Hochformat)',
        html: `<style>
          .grid { display:grid; grid-template-columns: repeat(2, 1fr); gap: 6mm; }
          .card { border: 2px dashed ${borderCol}; border-radius: 4mm; height: 64mm; padding: 4.5mm; display:flex; flex-direction:column; justify-content:space-between; background:${softBg}; }
          .top { display:flex; justify-content:space-between; align-items:center; font-size:7.5pt; font-weight:700; color:${borderCol}; letter-spacing:0.06em; text-transform:uppercase; }
          .mid { text-align:center; padding: 2mm 0; }
          .big { font-size: 16pt; font-weight:900; color:#0f172a; line-height:1.15; }
          .sub { font-size: 8.5pt; color:#334155; margin-top:2mm; line-height:1.35; }
          .bot { border-top:1px dotted #94a3b8; padding-top:2mm; display:flex; justify-content:space-between; font-size:7.5pt; color:#475569; }
        </style>
        <div class="grid">${items
          .map(
            (it) => `<div class="card">
              <div class="top"><span>LOBKARTE · ${escapeHtml(className)}</span><span>★</span></div>
              <div class="mid">
                <div class="big">${escapeHtml(it.big)}</div>
                <div class="sub">${escapeHtml(it.sub)}</div>
              </div>
              <div class="bot"><span>Für: ___________________</span><span>Datum: ________</span></div>
            </div>`
          )
          .join('')}</div>`,
      };
    }

    if (category === 'rewardStamps') {
      const isRound = stampBadgeShape === 'round';
      return {
        landscape: false,
        title: 'Heft- & Zeugnis-Stempel',
        html: `<style>
          .hdr { text-align:center; font-size:8.5pt; color:#475569; margin-bottom:5mm; }
          .grid { display:grid; grid-template-columns: repeat(3, 1fr); gap: 8mm 6mm; justify-items:center; }
          .stamp { width: 54mm; height: 54mm; border: 2.5px dashed ${borderCol}; border-radius: ${isRound ? '999px' : '5mm'}; display:flex; align-items:center; justify-content:center; padding: 2.5mm; background:#fff; }
          .ring { width:100%; height:100%; border: 2px solid ${borderCol}; border-radius: ${isRound ? '999px' : '3.5mm'}; background:${softBg}; display:flex; flex-direction:column; align-items:center; justify-content:center; text-align:center; padding:3mm; }
          .stars { font-size: 9pt; letter-spacing: 2px; color:${borderCol}; margin-bottom: 1.5mm; }
          .big { font-size: 12pt; font-weight:900; color:#0f172a; line-height:1.1; }
          .sub { font-size: 7.5pt; color:#334155; margin-top: 2mm; font-weight:600; }
        </style>
        <div class="hdr">Ausschneiden &amp; als Aufkleber, Lob-Chip oder Zeugnis-/Heftstempel laminieren (${escapeHtml(className)} · ${escapeHtml(schoolYear)})</div>
        <div class="grid">${REWARD_STAMP_PRESETS.map(
          (st) => `<div class="stamp"><div class="ring">
            <div class="stars">★ ★ ★</div>
            <div class="big">${escapeHtml(st.label)}</div>
            <div class="sub">${escapeHtml(st.sub)}</div>
          </div></div>`
        ).join('')}</div>`,
      };
    }

    if (category === 'boardCards') {
      const renderBoardPage = (titleText: string, cards: BoardCardItem[], perPage: 6 | 8 | 12) => {
        const cols = perPage === 12 ? 2 : 2;
        const cardH = perPage === 6 ? '84mm' : perPage === 8 ? '62mm' : '41mm';
        const fontSz = perPage === 6 ? '22pt' : perPage === 8 ? '19pt' : '16pt';
        const iconSize = perPage === 6 ? '18mm' : perPage === 8 ? '15mm' : '12mm';
        return `<div class="bpage">
          <div class="bhead"><span>TAFEL-KÄRTCHEN · ${escapeHtml(titleText)}</span><span>Ausschneiden, laminieren &amp; mit Magnet anheften</span></div>
          <div class="bgrid" style="grid-template-columns: repeat(${cols}, 1fr);">
            ${cards
              .map(
                (c) => `<div class="bcard" style="height:${cardH};">
                  <div class="bicon" style="width:${iconSize};height:${iconSize};">${boardIconSvg(c.iconKey, borderCol)}</div>
                  <div class="btxt">
                    <div class="blabel" style="font-size:${fontSz};">${escapeHtml(c.label)}</div>
                    ${c.sub ? `<div class="bsub">${escapeHtml(c.sub)}</div>` : ''}
                  </div>
                </div>`
              )
              .join('')}
          </div>
        </div>`;
      };

      const boardStyles = `<style>
        .bpage { page-break-after: always; }
        .bpage:last-child { page-break-after: auto; }
        .bhead { display:flex; justify-content:space-between; font-size:7.5pt; color:#475569; font-weight:700; margin-bottom:4mm; border-bottom:1px solid #cbd5e1; padding-bottom:1.5mm; }
        .bgrid { display:grid; gap: 4mm; }
        .bcard { border: 2px dashed ${borderCol}; border-radius: 4mm; background:#fff; display:flex; align-items:center; gap: 4mm; padding: 3mm 5mm; }
        .bicon { flex-shrink:0; border: 1.5px solid ${borderCol}; border-radius: 999px; background:${softBg}; display:flex; align-items:center; justify-content:center; }
        .btxt { min-width:0; flex:1; }
        .blabel { font-weight:900; color:#0f172a; line-height:1.1; }
        .bsub { font-size: 8.5pt; color:#475569; margin-top: 1.2mm; font-weight:600; }
      </style>`;

      if (boardPackAll) {
        const presetSets = BOARD_CARD_SETS.filter((s) => s.id !== 'custom');
        return {
          landscape: false,
          title: 'Tafel-Kärtchen Komplettpaket (3 Seiten A4)',
          html: boardStyles + presetSets.map((s) => renderBoardPage(s.label, s.items.slice(0, boardPerPage), boardPerPage)).join(''),
        };
      }

      const activeSet = BOARD_CARD_SETS.find((s) => s.id === boardSetId) || BOARD_CARD_SETS[0];
      const customItems: BoardCardItem[] = boardCustomText
        .split('\n')
        .map((l) => l.trim())
        .filter(Boolean)
        .slice(0, 12)
        .map((label) => ({ label, sub: className, iconKey: 'star' }));
      const sourceItems = boardSetId === 'custom' ? (customItems.length ? customItems : [{ label: 'Tafelkarte', iconKey: 'star' }]) : activeSet.items.slice(0, boardPerPage);
      return {
        landscape: false,
        title: `Tafel-Kärtchen – ${activeSet.label}`,
        html: boardStyles + renderBoardPage(activeSet.label, sourceItems, boardPerPage),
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
    awardTitle,
    awardSubtitle,
    awardRecipient,
    awardReason,
    awardDate,
    teacherName,
    praiseMix,
    praiseCustomBig,
    praiseCustomSub,
    stampBadgeShape,
    boardSetId,
    boardPackAll,
    boardPerPage,
    boardCustomText,
    idLayout,
    idIssuer,
    idValidUntil,
    idSchoolAddr,
    idSecretariatPhone,
    idSampleName,
    idSampleBirth,
    idSampleAddr,
    idStartNo,
  ]);

  const groups = ['Pässe & Gutscheine', 'Urkunden & Lob', 'Tafel & Raum', 'Orga & Hefte'];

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
                <>
                  <div>
                    <label className="mb-1 block font-medium">Format (A4 Hochformat, Vorder- &amp; Rückseite)</label>
                    <div className="grid grid-cols-2 gap-1.5">
                      <button
                        onClick={() => setIdLayout('id1')}
                        className={`rounded-lg py-1.5 font-medium ${idLayout === 'id1' ? 'bg-[var(--accent)] text-white' : 'border border-slate-200 dark:border-slate-700'}`}
                      >
                        4× Original (85,6×54)
                      </button>
                      <button
                        onClick={() => setIdLayout('large')}
                        className={`rounded-lg py-1.5 font-medium ${idLayout === 'large' ? 'bg-[var(--accent)] text-white' : 'border border-slate-200 dark:border-slate-700'}`}
                      >
                        1× Groß (150×95)
                      </button>
                    </div>
                  </div>
                  <div>
                    <label className="mb-1 block font-medium">Behörde / Kopfzeile</label>
                    <input value={idIssuer} onChange={(e) => setIdIssuer(e.target.value)} className="w-full rounded-lg border border-slate-200 px-3 py-1.5 dark:border-slate-700 dark:bg-slate-900" />
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className="mb-1 block font-medium">Gültig bis</label>
                      <input value={idValidUntil} onChange={(e) => setIdValidUntil(e.target.value)} className="w-full rounded-lg border border-slate-200 px-2.5 py-1.5 dark:border-slate-700 dark:bg-slate-900" />
                    </div>
                    <div>
                      <label className="mb-1 block font-medium">Start-Nr.</label>
                      <input type="number" value={idStartNo} onChange={(e) => setIdStartNo(Number(e.target.value) || 2026001)} className="w-full rounded-lg border border-slate-200 px-2.5 py-1.5 dark:border-slate-700 dark:bg-slate-900" />
                    </div>
                  </div>
                  <div>
                    <label className="mb-1 block font-medium">Schuladresse (Rückseite)</label>
                    <input value={idSchoolAddr} onChange={(e) => setIdSchoolAddr(e.target.value)} className="w-full rounded-lg border border-slate-200 px-3 py-1.5 dark:border-slate-700 dark:bg-slate-900" />
                  </div>
                  <div>
                    <label className="mb-1 block font-medium">Sekretariat-Telefon</label>
                    <input value={idSecretariatPhone} onChange={(e) => setIdSecretariatPhone(e.target.value)} className="w-full rounded-lg border border-slate-200 px-3 py-1.5 dark:border-slate-700 dark:bg-slate-900" />
                  </div>
                  <div className="space-y-2 border-t border-slate-200 pt-2.5 dark:border-slate-700">
                    <div className="text-[11px] font-semibold text-slate-600 dark:text-slate-300">Optional: 1. Ausweis direkt ausfüllen</div>
                    <input value={idSampleName} onChange={(e) => setIdSampleName(e.target.value)} placeholder="Vor- &amp; Nachname (leer = blanko)" className="w-full rounded-lg border border-slate-200 px-3 py-1.5 dark:border-slate-700 dark:bg-slate-900" />
                    <input value={idSampleBirth} onChange={(e) => setIdSampleBirth(e.target.value)} placeholder="Geburtsdatum (z. B. 14.05.2014)" className="w-full rounded-lg border border-slate-200 px-3 py-1.5 dark:border-slate-700 dark:bg-slate-900" />
                    <input value={idSampleAddr} onChange={(e) => setIdSampleAddr(e.target.value)} placeholder="Straße, PLZ Ort" className="w-full rounded-lg border border-slate-200 px-3 py-1.5 dark:border-slate-700 dark:bg-slate-900" />
                  </div>
                  <p className="text-[11px] text-slate-500">
                    An der Außenlinie ausschneiden, an der Falzlinie umklappen &amp; laminieren — fertig ist ein echter doppelseitiger Schülerausweis!
                  </p>
                </>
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

              {category === 'awards' && (
                <>
                  <div>
                    <label className="mb-1 block font-medium">Vorlagen</label>
                    <div className="flex flex-wrap gap-1.5">
                      {AWARD_PRESETS.map((p) => (
                        <button
                          key={p.title}
                          onClick={() => {
                            setAwardTitle(p.title);
                            setAwardSubtitle(p.subtitle);
                            setAwardReason(p.reason);
                          }}
                          className="rounded-lg border border-slate-200 px-2 py-1 text-[11px] hover:border-[var(--accent)] hover:text-[var(--accent)] dark:border-slate-700"
                        >
                          {p.title.split(' /')[0]}
                        </button>
                      ))}
                    </div>
                  </div>
                  <div>
                    <label className="mb-1 block font-medium">Name (leer lassen = Linie zum Ausfüllen)</label>
                    <input value={awardRecipient} onChange={(e) => setAwardRecipient(e.target.value)} placeholder="z. B. Mia Müller" className="w-full rounded-lg border border-slate-200 px-3 py-1.5 dark:border-slate-700 dark:bg-slate-900" />
                  </div>
                  <div>
                    <label className="mb-1 block font-medium">Auszeichnungstitel</label>
                    <input value={awardTitle} onChange={(e) => setAwardTitle(e.target.value)} className="w-full rounded-lg border border-slate-200 px-3 py-1.5 dark:border-slate-700 dark:bg-slate-900" />
                  </div>
                  <div>
                    <label className="mb-1 block font-medium">Untertitel</label>
                    <input value={awardSubtitle} onChange={(e) => setAwardSubtitle(e.target.value)} className="w-full rounded-lg border border-slate-200 px-3 py-1.5 dark:border-slate-700 dark:bg-slate-900" />
                  </div>
                  <div>
                    <label className="mb-1 block font-medium">Lobtext</label>
                    <textarea rows={3} value={awardReason} onChange={(e) => setAwardReason(e.target.value)} className="w-full rounded-lg border border-slate-200 px-3 py-2 dark:border-slate-700 dark:bg-slate-900" />
                  </div>
                  <div>
                    <label className="mb-1 block font-medium">Datum</label>
                    <input value={awardDate} onChange={(e) => setAwardDate(e.target.value)} className="w-full rounded-lg border border-slate-200 px-3 py-1.5 dark:border-slate-700 dark:bg-slate-900" />
                  </div>
                </>
              )}

              {category === 'praiseCards' && (
                <>
                  <div className="grid grid-cols-2 gap-1.5">
                    <button onClick={() => setPraiseMix(true)} className={`rounded-lg py-1.5 font-medium ${praiseMix ? 'bg-[var(--accent)] text-white' : 'border border-slate-200 dark:border-slate-700'}`}>8 verschiedene</button>
                    <button onClick={() => setPraiseMix(false)} className={`rounded-lg py-1.5 font-medium ${!praiseMix ? 'bg-[var(--accent)] text-white' : 'border border-slate-200 dark:border-slate-700'}`}>Eigener Text</button>
                  </div>
                  {!praiseMix && (
                    <>
                      <input value={praiseCustomBig} onChange={(e) => setPraiseCustomBig(e.target.value)} placeholder="Überschrift" className="w-full rounded-lg border border-slate-200 px-3 py-1.5 dark:border-slate-700 dark:bg-slate-900" />
                      <input value={praiseCustomSub} onChange={(e) => setPraiseCustomSub(e.target.value)} placeholder="Kurzes Lob" className="w-full rounded-lg border border-slate-200 px-3 py-1.5 dark:border-slate-700 dark:bg-slate-900" />
                    </>
                  )}
                  <p className="text-[11px] text-slate-500">Druckt 8 Lobkarten auf A4 Hochformat mit Schnittlinie zum Ausschneiden &amp; Laminieren.</p>
                </>
              )}

              {category === 'rewardStamps' && (
                <>
                  <div className="grid grid-cols-2 gap-1.5">
                    <button onClick={() => setStampBadgeShape('round')} className={`rounded-lg py-1.5 font-medium ${stampBadgeShape === 'round' ? 'bg-[var(--accent)] text-white' : 'border border-slate-200 dark:border-slate-700'}`}>Rund (12×)</button>
                    <button onClick={() => setStampBadgeShape('badge')} className={`rounded-lg py-1.5 font-medium ${stampBadgeShape === 'badge' ? 'bg-[var(--accent)] text-white' : 'border border-slate-200 dark:border-slate-700'}`}>Eckig (12×)</button>
                  </div>
                  <p className="text-[11px] text-slate-500">Ideal zum Ausdrucken, Ausschneiden &amp; Laminieren für Hefte, Zeugnisse und Hausaufgaben.</p>
                </>
              )}

              {category === 'boardCards' && (
                <>
                  <div className="space-y-1.5">
                    <label className="block font-medium">Kartensatz für die Tafel</label>
                    {BOARD_CARD_SETS.map((s) => (
                      <button
                        key={s.id}
                        onClick={() => {
                          setBoardPackAll(false);
                          setBoardSetId(s.id);
                        }}
                        className={`w-full rounded-lg border px-2.5 py-2 text-left transition-colors ${
                          !boardPackAll && boardSetId === s.id
                            ? 'border-[var(--accent)] bg-[var(--accent)]/10 text-slate-900 dark:text-white'
                            : 'border-slate-200 text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300'
                        }`}
                      >
                        <div className="font-semibold">{s.label}</div>
                        <div className="text-[11px] text-slate-500">{s.desc}</div>
                      </button>
                    ))}
                  </div>
                  <label className="flex items-center gap-2 pt-1">
                    <input type="checkbox" checked={boardPackAll} onChange={(e) => setBoardPackAll(e.target.checked)} className="h-4 w-4 accent-[var(--accent)]" />
                    Komplettpaket (alle 3 Sets = 3 Seiten A4)
                  </label>
                  <div>
                    <label className="mb-1 block font-medium">Größe (Karten pro A4 Hochformat)</label>
                    <div className="grid grid-cols-3 gap-1.5">
                      {([6, 8, 12] as const).map((n) => (
                        <button key={n} onClick={() => setBoardPerPage(n)} className={`rounded-lg py-1.5 font-medium ${boardPerPage === n ? 'bg-[var(--accent)] text-white' : 'border border-slate-200 dark:border-slate-700'}`}>
                          {n === 6 ? '6× groß' : n === 8 ? '8× mittel' : '12× kompakt'}
                        </button>
                      ))}
                    </div>
                  </div>
                  {!boardPackAll && boardSetId === 'custom' && (
                    <div>
                      <label className="mb-1 block font-medium">Eigene Karten (1 Begriff pro Zeile)</label>
                      <textarea rows={5} value={boardCustomText} onChange={(e) => setBoardCustomText(e.target.value)} className="w-full rounded-lg border border-slate-200 px-3 py-2 dark:border-slate-700 dark:bg-slate-900" />
                    </div>
                  )}
                  <p className="text-[11px] text-slate-500">Tipp: Schwarz-weiß drucken („Tinte sparen“), laminieren, zuschneiden und hinten Magnetband aufkleben — perfekt für jede Tafel!</p>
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
