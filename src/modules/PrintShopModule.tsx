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
  BookOpen,
  ListOrdered,
  Plus,
  Trash2,
  ArrowUp,
  ArrowDown,
  Bookmark,
  Columns2,
  ClipboardList,
  Download,
  Loader2,
} from 'lucide-react';
import { SchoolClass, Student } from '../types/studio';
import { PdfTwoUpTool } from '../components/PdfTwoUpTool';
import { downloadHtmlAsPdf } from '../services/htmlToPdf';
import {
  AwardStyleId,
  BOOKMARK_PRESETS,
  BookmarkItem,
  BookmarkStyleId,
  CLASS_LIST_TEMPLATES,
  ClassListStudentRow,
  ClassListTemplateId,
  CoverStyleId,
  IdCardStyleId,
  PRINT_ICON_OPTIONS,
  renderBinderCoverPageHtml,
  renderBookmarksPageHtml,
  renderClassListPageHtml,
  renderPrintIconSvg,
  renderTocPageHtml,
  RoomStyleId,
  SUBJECT_COVER_PRESETS,
  TocRowEntry,
} from '../services/printShopBuilders';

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
  | 'labels'
  | 'folderCovers'
  | 'tableOfContents'
  | 'bookmarks'
  | 'classLists'
  | 'pdfTwoUp';

interface PrintShopModuleProps {
  schoolName?: string;
  teacherName?: string;
  classes?: SchoolClass[];
  students?: Student[];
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
  { id: 'folderCovers', label: 'Ordner-Deckblätter (Fach)', group: 'Orga & Hefte', icon: BookOpen },
  { id: 'tableOfContents', label: 'Inhaltsverzeichnis (A4)', group: 'Orga & Hefte', icon: ListOrdered },
  { id: 'classLists', label: 'Klassenlisten & Formulare', group: 'Orga & Hefte', icon: ClipboardList },
  { id: 'bookmarks', label: 'Lesezeichen (Set)', group: 'Orga & Hefte', icon: Bookmark },
  { id: 'pdfTwoUp', label: 'PDF → 2× A5 (A4 quer)', group: 'Orga & Hefte', icon: Columns2 },
  { id: 'nameTents', label: 'Tisch-Namensschilder', group: 'Orga & Hefte', icon: UserSquare2 },
  { id: 'labels', label: 'Heft- & Ordner-Etiketten', group: 'Orga & Hefte', icon: Tag },
];

const ROOM_PRESETS = [
  { code: 'Raum E10', label: 'Klassenraum', sub: 'Erdgeschoss · Hauptgebäude', icon: 'door' },
  { code: 'Raum 104', label: 'Klasse 6a', sub: '1. Obergeschoss · Altbau', icon: 'book' },
  { code: 'Raum 208', label: 'Mathematik / Physik', sub: '2. Obergeschoss · MINT-Flügel', icon: 'math' },
  { code: 'LZ', label: 'Lehrerzimmer', sub: 'Bitte anklopfen', icon: 'heart' },
  { code: 'Bücherei', label: 'Schulbibliothek', sub: 'Ruhezone · Ausleihe', icon: 'book' },
  { code: 'Kunst', label: 'Kunstraum', sub: 'Erdgeschoss · Nebengebäude', icon: 'palette' },
  { code: 'Musik', label: 'Musikraum', sub: '1. Obergeschoss', icon: 'music' },
  { code: 'WC', label: 'Toiletten', sub: 'Bitte sauber halten', icon: 'door' },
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
    heading: 'URKUNDE',
    title: 'Rechenkönig / Rechenkönigin',
    subtitle: 'für herausragende Leistungen in Mathematik',
    reason: 'Du hast Aufgaben sicher gelöst, toll geübt und beim Kopfrechnen richtig geglänzt. Weiter so!',
    icon: 'trophy',
  },
  {
    heading: 'URKUNDE',
    title: 'Englisch-Profi',
    subtitle: 'for great English skills!',
    reason: 'Du kennst schon richtig viele Farben, Zahlen und Wörter auf Englisch und traust dich mutig zu sprechen. Great job!',
    icon: 'globe',
  },
  {
    heading: 'AUSZEICHNUNG',
    title: 'Schönschrift-Star',
    subtitle: 'für ein besonders ordentliches Heft',
    reason: 'Deine Schrift ist sauber, klar und richtig schön zu lesen. Dein Heft ist ein echtes Vorbild!',
    icon: 'star',
  },
  {
    heading: 'URKUNDE',
    title: 'Super-Leser / Super-Leserin',
    subtitle: 'für fleißiges und flüssiges Lesen',
    reason: 'Du liest sicher, betont und mit viel Freude. Bleib weiter so neugierig auf Geschichten!',
    icon: 'book',
  },
  {
    heading: 'EHRENURKUNDE',
    title: 'Ordnungs-Weltmeister',
    subtitle: 'für Hilfsbereitschaft & Ordnung im Klassenzimmer',
    reason: 'Dein Platz ist immer aufgeräumt und du hilfst anderen sofort weiter. Danke für deine Zuverlässigkeit!',
    icon: 'crown',
  },
  {
    heading: 'URKUNDE',
    title: 'Beste Verbesserung',
    subtitle: 'für tollen Fleiß und Durchhaltevermögen',
    reason: 'Du bist drangeblieben, hast nicht aufgegeben und dich sichtbar gesteigert. Du kannst stolz auf dich sein!',
    icon: 'star',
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

interface BoardCardItem {
  id: string;
  label: string;
  sub: string;
  iconKey: string;
}

interface IdCardPerson {
  firstName: string;
  lastName: string;
  birth: string;
  classLabel: string;
  address: string;
  serial: string;
}

const BOARD_CARD_SETS: {
  id: 'subjects' | 'phases' | 'calendar';
  label: string;
  desc: string;
  items: Omit<BoardCardItem, 'id'>[];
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
];

function boardIconSvg(iconKey: string, stroke: string, size = 26): string {
  return renderPrintIconSvg(iconKey, stroke, size);
}

function escapeHtml(s: string): string {
  return String(s ?? '')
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
  * { box-sizing: border-box; -webkit-print-color-adjust: exact !important; print-color-adjust: exact !important; }
  body { margin: 0; font-family: "Plus Jakarta Sans", Inter, Arial, sans-serif; color: #0f172a; background: #fff; }
</style></head><body>${html}</body></html>`);
  doc.close();
  window.setTimeout(() => {
    try {
      iframe.contentWindow?.focus();
      iframe.contentWindow?.print();
    } finally {
      window.setTimeout(() => {
        if (document.body.contains(iframe)) document.body.removeChild(iframe);
      }, 1200);
    }
  }, 180);
}

function makeBoardItemsFromSet(setId: 'subjects' | 'phases' | 'calendar'): BoardCardItem[] {
  const found = BOARD_CARD_SETS.find((s) => s.id === setId) || BOARD_CARD_SETS[0];
  return found.items.map((it, idx) => ({
    id: `${setId}-${idx}`,
    label: it.label,
    sub: it.sub,
    iconKey: it.iconKey,
  }));
}

export const PrintShopModule: React.FC<PrintShopModuleProps> = ({
  schoolName = 'Meine Schule',
  teacherName = 'Lehrkraft',
  classes = [],
  students = [],
  inkSaver,
  onToggleInkSaver,
}) => {
  const [category, setCategory] = useState<PrintShopCategory>('folderCovers');
  const [pdfExporting, setPdfExporting] = useState(false);
  const [accentColor, setAccentColor] = useState('#0284c7');
  const [customSchoolName, setCustomSchoolName] = useState(schoolName);
  const [customTeacherName, setCustomTeacherName] = useState(teacherName);
  const [schoolYear, setSchoolYear] = useState('2026/27');
  const [className, setClassName] = useState('Klasse 6a');

  // Vouchers
  const [voucherCount, setVoucherCount] = useState<6 | 8>(8);
  const [voucherMode, setVoucherMode] = useState<'mix' | 'single'>('mix');
  const [voucherText, setVoucherText] = useState('1× Hausaufgabe frei');

  // Student ID (Schülerausweis) — ALL fields & ALL 4 cards editable
  const [idLayout, setIdLayout] = useState<'id1' | 'large'>('id1');
  const [idStyle, setIdStyle] = useState<IdCardStyleId>('classic');
  const [idIssuer, setIdIssuer] = useState('Deutschland · Schulamt');
  const [idTitleText, setIdTitleText] = useState('SCHÜLERAUSWEIS');
  const [idSubTitleText, setIdSubTitleText] = useState('STUDENT ID');
  const [idValidUntil, setIdValidUntil] = useState('31.07.2027');
  const [idSealText, setIdSealText] = useState('SCHUL-\nSTEMPEL');
  const [idSchoolAddr, setIdSchoolAddr] = useState('Musterstraße 12 · 12345 Musterstadt');
  const [idSecretariatPhone, setIdSecretariatPhone] = useState('0123 / 456 789');
  const [idBackHeading, setIdBackHeading] = useState('VERMERKE & GÜLTIGKEITSSTEMPEL');
  const [idBackNote, setIdBackNote] = useState(
    'Dieser Schülerausweis ist nur für die eingetragene Person gültig und nicht übertragbar. Gültigkeit nur in Verbindung mit einem aktuellen Schulstempel.'
  );
  const [idLostNote, setIdLostNote] = useState('Bei Verlust bitte im Sekretariat der Schule abgeben!');
  const [idEmergencyLabel, setIdEmergencyLabel] = useState('Notfallkontakt (Eltern):');
  const [idSignLeft, setIdSignLeft] = useState('Unterschrift Inhaber/in');
  const [idSignRight, setIdSignRight] = useState('Schulleitung / Stempel');
  const [idStampYears, setIdStampYears] = useState('2026/27, 2027/28, 2028/29');
  const [idShowBack, setIdShowBack] = useState(true);
  const [idShowChip, setIdShowChip] = useState(true);
  const [idShowBarcode, setIdShowBarcode] = useState(true);
  const [idShowMagstripe, setIdShowMagstripe] = useState(true);
  const [idStartNo, setIdStartNo] = useState(2026001);
  const [activeIdCardIdx, setActiveIdCardIdx] = useState(0);
  const [idCards, setIdCards] = useState<IdCardPerson[]>([
    { firstName: '', lastName: '', birth: '', classLabel: '', address: '', serial: '' },
    { firstName: '', lastName: '', birth: '', classLabel: '', address: '', serial: '' },
    { firstName: '', lastName: '', birth: '', classLabel: '', address: '', serial: '' },
    { firstName: '', lastName: '', birth: '', classLabel: '', address: '', serial: '' },
  ]);

  // Stamp cards
  const [stampTitle, setStampTitle] = useState('Hausaufgaben-Stempelkarte');
  const [stampGoal, setStampGoal] = useState('Belohnung bei 10 Stempeln: 1× Hausaufgabe frei!');
  const [stampSlots, setStampSlots] = useState(10);

  // Passes
  const [passCount, setPassCount] = useState<4 | 6>(6);
  const [passSingle, setPassSingle] = useState('Flurpass');
  const [passMix, setPassMix] = useState(true);

  // Room signs (Klassenraum / Raumschilder) — fully customizable
  const [roomCode, setRoomCode] = useState('Raum E10');
  const [roomTitle, setRoomTitle] = useState('Klassenraum 6a');
  const [roomSub, setRoomSub] = useState('Erdgeschoss · Hauptgebäude');
  const [roomTeacherLine, setRoomTeacherLine] = useState(teacherName);
  const [roomNoteLine, setRoomNoteLine] = useState('Bitte leise eintreten — Unterricht!');
  const [roomFooterText, setRoomFooterText] = useState(schoolYear);
  const [roomStyle, setRoomStyle] = useState<RoomStyleId>('banner');
  const [roomBorderStyle, setRoomBorderStyle] = useState<'solid' | 'dashed' | 'double'>('solid');
  const [roomIcon, setRoomIcon] = useState('door');
  const [roomOrientation, setRoomOrientation] = useState<'landscape' | 'portrait'>('landscape');
  const [roomPerPage, setRoomPerPage] = useState<1 | 2 | 4>(1);
  const [roomFontScale, setRoomFontScale] = useState<'normal' | 'large' | 'huge'>('large');

  // Station signs
  const [stationTitles, setStationTitles] = useState('Station 1\nStation 2\nAbgabekorb\nMaterialecke');

  // Name tents
  const [nameTentCount, setNameTentCount] = useState<2 | 3>(2);
  const [nameTentText, setNameTentText] = useState('');

  // Labels
  const [labelSubjectsText, setLabelSubjectsText] = useState(DEFAULT_LABELS.join('\n'));

  // Awards (Urkunden) — ALL fields & styles editable
  const [awardHeading, setAwardHeading] = useState(AWARD_PRESETS[0].heading);
  const [awardHeaderLine, setAwardHeaderLine] = useState(`${schoolName} · ${className} · ${schoolYear}`);
  const [awardIntro, setAwardIntro] = useState('Diese Auszeichnung wird feierlich verliehen an');
  const [awardTitle, setAwardTitle] = useState(AWARD_PRESETS[0].title);
  const [awardSubtitle, setAwardSubtitle] = useState(AWARD_PRESETS[0].subtitle);
  const [awardRecipient, setAwardRecipient] = useState('');
  const [awardReason, setAwardReason] = useState(AWARD_PRESETS[0].reason);
  const [awardDate, setAwardDate] = useState(new Date().toLocaleDateString('de-DE'));
  const [awardDateLabel, setAwardDateLabel] = useState('Datum');
  const [awardSig1Name, setAwardSig1Name] = useState(teacherName);
  const [awardSig1Role, setAwardSig1Role] = useState('Lehrkraft / Unterschrift');
  const [awardShowSig2, setAwardShowSig2] = useState(false);
  const [awardSig2Name, setAwardSig2Name] = useState('Schulleitung');
  const [awardSig2Role, setAwardSig2Role] = useState('Unterschrift / Stempel');
  const [awardFooter, setAwardFooter] = useState('Herzlichen Glückwunsch!');
  const [awardIcon, setAwardIcon] = useState('trophy');
  const [awardStyle, setAwardStyle] = useState<AwardStyleId>('classic');
  const [awardOrientation, setAwardOrientation] = useState<'portrait' | 'landscape'>('portrait');

  // Praise cards
  const [praiseMix, setPraiseMix] = useState(true);
  const [praiseCustomBig, setPraiseCustomBig] = useState('Super gemacht!');
  const [praiseCustomSub, setPraiseCustomSub] = useState('Du hast heute toll mitgearbeitet.');

  // Reward stamps
  const [stampBadgeShape, setStampBadgeShape] = useState<'round' | 'badge'>('round');

  // Board cards (Tafel-Kärtchen) — fully editable cards + custom grid & A4 Quer 2 übereinander
  const [boardItems, setBoardItems] = useState<BoardCardItem[]>(() => makeBoardItemsFromSet('subjects'));
  const [boardPackAll, setBoardPackAll] = useState(false);
  const [boardOrientation, setBoardOrientation] = useState<'portrait' | 'landscape'>('landscape');
  const [boardCols, setBoardCols] = useState<number>(1);
  const [boardRows, setBoardRows] = useState<number>(2);
  const [boardHeaderText, setBoardHeaderText] = useState('TAFEL-KÄRTCHEN');
  const [boardShowHeader, setBoardShowHeader] = useState(true);
  const [boardShowIcon, setBoardShowIcon] = useState(true);
  const [boardAlign, setBoardAlign] = useState<'left' | 'center'>('center');
  const [boardBorder, setBoardBorder] = useState<'dashed' | 'solid' | 'none'>('dashed');
  const [boardFontSize, setBoardFontSize] = useState<'sm' | 'md' | 'lg' | 'xl'>('xl');
  const [boardShowCutNote, setBoardShowCutNote] = useState(true);

  // Binder covers (Ordner-Deckblätter)
  const [coverStyle, setCoverStyle] = useState<CoverStyleId>('geometric');
  const [coverSubject, setCoverSubject] = useState(SUBJECT_COVER_PRESETS[0].name);
  const [coverSubtitle, setCoverSubtitle] = useState(SUBJECT_COVER_PRESETS[0].sub);
  const [coverKicker, setCoverKicker] = useState('MEIN ORDNER');
  const [coverStudentName, setCoverStudentName] = useState('');
  const [coverExtraNote, setCoverExtraNote] = useState('');
  const [coverIcon, setCoverIcon] = useState(SUBJECT_COVER_PRESETS[0].icon);
  const [coverPunchMargin, setCoverPunchMargin] = useState(true);
  const [coverShowStudentBox, setCoverShowStudentBox] = useState(true);
  const [coverShowSchoolHeader, setCoverShowSchoolHeader] = useState(true);
  const [coverBatchSubjects, setCoverBatchSubjects] = useState<string[]>([]);

  // Table of Contents (Inhaltsverzeichnis)
  const [tocTitle, setTocTitle] = useState('Inhaltsverzeichnis');
  const [tocSubject, setTocSubject] = useState('Mathematik');
  const [tocSubtitle, setTocSubtitle] = useState('Alle Arbeitsblätter, Infos & Tests ordentlich abgeheftet');
  const [tocStyle, setTocStyle] = useState<'modern' | 'classic' | 'minimal'>('modern');
  const [tocPunchMargin, setTocPunchMargin] = useState(true);
  const [tocRowCount, setTocRowCount] = useState(20);
  const [tocShowNo, setTocShowNo] = useState(true);
  const [tocShowDate, setTocShowDate] = useState(true);
  const [tocShowKind, setTocShowKind] = useState(true);
  const [tocShowPage, setTocShowPage] = useState(true);
  const [tocShowDone, setTocShowDone] = useState(true);
  const [tocIncludeCover, setTocIncludeCover] = useState(false);
  const [tocRows, setTocRows] = useState<TocRowEntry[]>([]);

  // Bookmarks (Lesezeichen)
  const [bmPresetId, setBmPresetId] = useState('reading');
  const [bmStyle, setBmStyle] = useState<BookmarkStyleId>('ribbon');
  const [bmCountPerSheet, setBmCountPerSheet] = useState<3 | 4 | 5>(4);
  const [bmUseSingleColor, setBmUseSingleColor] = useState(false);
  const [bmShowHole, setBmShowHole] = useState(true);
  const [bmShowCutLines, setBmShowCutLines] = useState(true);
  const [bmShowRuler, setBmShowRuler] = useState(true);
  const [bmShowNameLine, setBmShowNameLine] = useState(false);
  const [bmIncludeBack, setBmIncludeBack] = useState(false);
  const [bmItems, setBmItems] = useState<BookmarkItem[]>(() =>
    BOOKMARK_PRESETS[0].items.map((x) => ({ ...x, tips: [...x.tips] }))
  );

  // Class Lists & Forms
  const [clTemplateId, setClTemplateId] = useState<ClassListTemplateId>('roster');
  const [clTitle, setClTitle] = useState<string>(CLASS_LIST_TEMPLATES[0].defaultTitle);
  const [clSubtitle, setClSubtitle] = useState<string>(CLASS_LIST_TEMPLATES[0].defaultSubtitle);
  const [clLandscape, setClLandscape] = useState<boolean>(CLASS_LIST_TEMPLATES[0].defaultLandscape);
  const [clColumnsText, setClColumnsText] = useState<string>(
    CLASS_LIST_TEMPLATES[0].defaultColumns.join(', ')
  );
  const [clLegend, setClLegend] = useState<string>(CLASS_LIST_TEMPLATES[0].legend || '');
  const [clSourceMode, setClSourceMode] = useState<'class' | 'custom' | 'blank'>(
    classes.length > 0 ? 'class' : 'custom'
  );
  const [clSelectedClassId, setClSelectedClassId] = useState<string>(classes[0]?.id || '');
  const [clCustomNamesText, setClCustomNamesText] = useState<string>(
    'Bauer, Emma\nBecker, Noah\nFischer, Mia\nHoffmann, Leon\nKlein, Hannah\nMüller, Lukas\nSchmidt, Lea\nWeber, Jonas'
  );
  const [clSortMode, setClSortMode] = useState<'original' | 'lastName' | 'firstName'>('lastName');
  const [clBlankTotalRows, setClBlankTotalRows] = useState<number>(28);
  const [clBlankExtraRows, setClBlankExtraRows] = useState<number>(2);
  const [clPunchMargin, setClPunchMargin] = useState<boolean>(true);
  const [clZebraRows, setClZebraRows] = useState<boolean>(true);
  const [clShowRowNumbers, setClShowRowNumbers] = useState<boolean>(true);
  const [clShowDateLine, setClShowDateLine] = useState<boolean>(true);
  const [clIncludeSignature, setClIncludeSignature] = useState<boolean>(true);

  const applyClassListTemplate = (id: ClassListTemplateId) => {
    const tpl = CLASS_LIST_TEMPLATES.find((t) => t.id === id);
    if (!tpl) return;
    setClTemplateId(id);
    setClTitle(tpl.defaultTitle);
    setClSubtitle(tpl.defaultSubtitle);
    setClLandscape(tpl.defaultLandscape);
    setClColumnsText(tpl.defaultColumns.join(', '));
    setClLegend(tpl.legend || '');
  };

  const resolvedClassListRows = useMemo<ClassListStudentRow[]>(() => {
    let list: ClassListStudentRow[] = [];
    if (clSourceMode === 'class') {
      const targetClass = classes.find((c) => c.id === clSelectedClassId) || classes[0];
      if (targetClass) {
        list = students
          .filter((s) => s.classId === targetClass.id)
          .map((s) => ({
            lastName: s.lastName || '',
            firstName: s.firstName || '',
            contact: s.parentContact || '',
            email: s.email || '',
          }));
      }
    } else if (clSourceMode === 'custom') {
      list = clCustomNamesText
        .split('\n')
        .map((line) => line.trim())
        .filter(Boolean)
        .map((line) => {
          if (line.includes(',')) {
            const [last, first] = line.split(',').map((p) => p.trim());
            return { lastName: last || '', firstName: first || '' };
          }
          const parts = line.split(/\s+/);
          if (parts.length >= 2) {
            return {
              firstName: parts.slice(0, -1).join(' '),
              lastName: parts[parts.length - 1],
            };
          }
          return { lastName: line, firstName: '' };
        });
    }

    if (clSortMode === 'lastName') {
      return [...list].sort((a, b) =>
        `${a.lastName} ${a.firstName}`.localeCompare(`${b.lastName} ${b.firstName}`, 'de')
      );
    }
    if (clSortMode === 'firstName') {
      return [...list].sort((a, b) =>
        `${a.firstName} ${a.lastName}`.localeCompare(`${b.firstName} ${b.lastName}`, 'de')
      );
    }
    return list;
  }, [clSourceMode, clSelectedClassId, classes, students, clCustomNamesText, clSortMode]);

  const effectiveAccent = inkSaver ? '#0f172a' : accentColor;
  const effectiveFill = inkSaver ? '#ffffff' : undefined;

  const updateIdCard = (idx: number, patch: Partial<IdCardPerson>) => {
    setIdCards((prev) => prev.map((c, i) => (i === idx ? { ...c, ...patch } : c)));
  };

  const applyBoardLayoutPreset = (
    orient: 'portrait' | 'landscape',
    cols: number,
    rows: number,
    font: 'sm' | 'md' | 'lg' | 'xl'
  ) => {
    setBoardOrientation(orient);
    setBoardCols(cols);
    setBoardRows(rows);
    setBoardFontSize(font);
  };

  const updateBoardItem = (id: string, patch: Partial<BoardCardItem>) => {
    setBoardItems((prev) => prev.map((item) => (item.id === id ? { ...item, ...patch } : item)));
  };

  const moveBoardItem = (idx: number, dir: -1 | 1) => {
    const target = idx + dir;
    if (target < 0 || target >= boardItems.length) return;
    setBoardItems((prev) => {
      const next = prev.slice();
      const tmp = next[idx];
      next[idx] = next[target];
      next[target] = tmp;
      return next;
    });
  };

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
              <div class="top"><span>GUTSCHEIN</span><span>${escapeHtml(customSchoolName)}</span></div>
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
          if (i % 2 === 0) bars.push(`<rect x="${x}" y="0" width="${w}" height="${heightPx}" fill="#0f172a"/>`);
          x += w + (i % 2 === 0 ? 1 : 1.2);
        }
        return `<svg width="${widthPx}" height="${heightPx}" viewBox="0 0 ${Math.ceil(x)} ${heightPx}" preserveAspectRatio="none">${bars.join('')}</svg>`;
      };

      const makeCrestSvg = (sz: number) =>
        `<svg width="${sz}" height="${sz}" viewBox="0 0 24 24" fill="none" stroke="${idStyle === 'minimal' ? borderCol : headerFg}" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2 4 5v6c0 5 3.4 9.7 8 11 4.6-1.3 8-6 8-11V5l-8-3Z"/><path d="M12 7v8M8.5 11h7"/></svg>`;

      const chipSvg = (w: number, h: number) =>
        `<svg width="${w}" height="${h}" viewBox="0 0 32 24" fill="none"><rect x="1" y="1" width="30" height="22" rx="4" fill="${inkSaver ? '#f8fafc' : '#f1f5f9'}" stroke="#64748b" stroke-width="1.4"/><line x1="1" y1="9" x2="31" y2="9" stroke="#64748b" stroke-width="1"/><line x1="1" y1="15" x2="31" y2="15" stroke="#64748b" stroke-width="1"/><line x1="11" y1="1" x2="11" y2="23" stroke="#64748b" stroke-width="1"/><line x1="21" y1="1" x2="21" y2="23" stroke="#64748b" stroke-width="1"/></svg>`;

      const stampYearsList = idStampYears
        .split(',')
        .map((y) => y.trim())
        .filter(Boolean)
        .slice(0, 3);
      while (stampYearsList.length < 3) stampYearsList.push(`${2026 + stampYearsList.length}/${String(27 + stampYearsList.length).slice(-2)}`);

      const isLarge = idLayout === 'large';
      const cardW = isLarge ? '150mm' : idShowBack ? '85.6mm' : '115mm';
      const cardH = isLarge ? '95mm' : idShowBack ? '54mm' : '72mm';
      const count = isLarge ? 1 : 4;

      const cardHeadBg =
        inkSaver || idStyle === 'minimal'
          ? '#ffffff'
          : idStyle === 'gradient'
            ? `linear-gradient(120deg, ${accentColor} 0%, #0f172a 100%)`
            : headerBg;
      const cardHeadFg = inkSaver || idStyle === 'minimal' ? '#0f172a' : '#ffffff';
      const cardHeadBorder =
        inkSaver || idStyle === 'minimal' ? `border-bottom:2px solid ${borderCol};` : '';
      const cardSurface =
        inkSaver || idStyle === 'minimal'
          ? '#ffffff'
          : idStyle === 'gradient'
            ? `linear-gradient(155deg,#ffffff 0%,#f8fafc 60%,${accentColor}1c 100%)`
            : idStyle === 'modern'
              ? '#f8fafc'
              : `linear-gradient(155deg,#ffffff 0%,#f8fafc 70%,${accentColor}10 100%)`;

      const renderPair = (idx: number) => {
        const person = idCards[idx] || { firstName: '', lastName: '', birth: '', classLabel: '', address: '', serial: '' };
        const serial = person.serial.trim() || `ID-${String(idStartNo + idx).padStart(7, '0')}`;
        const cls = person.classLabel.trim() || className;

        const frontHtml = `<div class="id-card id-front">
          <div class="id-head">
            <div class="id-crest">${makeCrestSvg(isLarge ? 22 : 13)}</div>
            <div class="id-htxt">
              <div class="id-kicker">${escapeHtml(idIssuer)}</div>
              <div class="id-title">${escapeHtml(idTitleText)} ${idSubTitleText ? `<span class="id-en">· ${escapeHtml(idSubTitleText)}</span>` : ''}</div>
            </div>
            <div class="id-yr">${escapeHtml(schoolYear)}</div>
          </div>
          <div class="id-subbar">${escapeHtml(customSchoolName)} · ${escapeHtml(cls)}</div>
          <div class="id-body">
            <div class="id-photo-wrap">
              <div class="id-photo">
                <div class="id-photo-txt">PASSFOTO<br/><span>(${isLarge ? '3,5 × 4,5 cm' : 'hier einkleben'})</span></div>
              </div>
              ${idSealText.trim() ? `<div class="id-seal">${escapeHtml(idSealText).replace(/\n/g, '<br/>')}</div>` : ''}
              ${idShowChip ? `<div class="id-chip">${chipSvg(isLarge ? 28 : 16, isLarge ? 21 : 12)}</div>` : ''}
            </div>
            <div class="id-fields">
              <div class="id-f"><span class="lbl">NACHNAME / SURNAME</span><span class="val">${escapeHtml(person.lastName) || '&nbsp;'}</span></div>
              <div class="id-f"><span class="lbl">VORNAME / GIVEN NAME</span><span class="val">${escapeHtml(person.firstName) || '&nbsp;'}</span></div>
              <div class="id-row2">
                <div class="id-f"><span class="lbl">GEB.-DATUM</span><span class="val">${escapeHtml(person.birth) || '&nbsp;'}</span></div>
                <div class="id-f"><span class="lbl">KLASSE</span><span class="val">${escapeHtml(cls)}</span></div>
              </div>
              <div class="id-f"><span class="lbl">ANSCHRIFT / WOHNORT</span><span class="val">${escapeHtml(person.address) || '&nbsp;'}</span></div>
              <div class="id-row2">
                <div class="id-f"><span class="lbl">AUSWEIS-NR.</span><span class="val mono">${escapeHtml(serial)}</span></div>
                <div class="id-f"><span class="lbl">GÜLTIG BIS</span><span class="val mono">${escapeHtml(idValidUntil)}</span></div>
              </div>
            </div>
          </div>
          <div class="id-sign">
            <div><div class="sline"></div><span>${escapeHtml(idSignLeft)}</span></div>
            <div><div class="sline"></div><span>${escapeHtml(idSignRight)}</span></div>
          </div>
        </div>`;

        if (!idShowBack) {
          return `<div class="id-pair">${frontHtml}</div>`;
        }

        const backHtml = `<div class="id-card id-back">
          ${idShowMagstripe ? '<div class="id-mag"></div>' : '<div style="height:3mm"></div>'}
          <div class="id-back-body">
            <div class="id-back-h">${escapeHtml(idBackHeading)}</div>
            <p class="id-note">${escapeHtml(idBackNote)}</p>
            <div class="id-stamps">
              ${stampYearsList.map((y) => `<div class="id-st-box"><div class="id-st-circ">Stempel</div><span>${escapeHtml(y)}</span></div>`).join('')}
            </div>
            <div class="id-info-box">
              <div><strong>Schule:</strong> ${escapeHtml(customSchoolName)}${idSchoolAddr ? ` · ${escapeHtml(idSchoolAddr)}` : ''}</div>
              ${idSecretariatPhone ? `<div><strong>Sekretariat:</strong> ${escapeHtml(idSecretariatPhone)}</div>` : ''}
              <div><strong>${escapeHtml(idEmergencyLabel)}</strong> __________________________</div>
            </div>
            ${idLostNote ? `<div class="id-lost">${escapeHtml(idLostNote)}</div>` : ''}
            ${
              idShowBarcode
                ? `<div class="id-bar-row">
                    <div class="id-bar">${makeBarcodeSvg(serial, isLarge ? 180 : 108, isLarge ? 26 : 16)}</div>
                    <div class="id-serial">${escapeHtml(serial)}<br/><span>${escapeHtml(schoolYear)}</span></div>
                  </div>`
                : ''
            }
          </div>
        </div>`;

        return `<div class="id-pair">
          ${frontHtml}
          <div class="id-fold">${isLarge ? '✂ · · · · · Hier nach hinten falten &amp; laminieren · · · · ·' : 'F<br/>A<br/>L<br/>Z'}</div>
          ${backHtml}
        </div>`;
      };

      return {
        landscape: false,
        title: `${idTitleText} (${isLarge ? '1× Groß' : '4× A4'})`,
        html: `<style>
          .id-sheet-hdr { font-size: 7.5pt; color:#475569; text-align:center; margin-bottom: ${isLarge ? '5mm' : '3.5mm'}; border-bottom:1px solid #cbd5e1; padding-bottom:1.5mm; font-weight:600; }
          .id-stack { display:flex; flex-direction:column; gap: ${isLarge ? '6mm' : '6mm'}; align-items:center; }
          .id-pair { display:flex; flex-direction:${isLarge ? 'column' : 'row'}; align-items:stretch; border: 1.4px dashed #475569; border-radius: ${isLarge ? '4mm' : '2.5mm'}; padding: ${isLarge ? '3.5mm' : '2.2mm'}; background:#fff; gap:${isLarge ? '2mm' : '0'}; }
          .id-fold { display:flex; align-items:center; justify-content:center; text-align:center; font-size:${isLarge ? '7.5pt' : '5pt'}; font-weight:700; color:#64748b; ${isLarge ? 'border-top:1.2px dashed #64748b;border-bottom:1.2px dashed #64748b;padding:1.2mm 0;letter-spacing:0.08em;' : 'width:4.5mm;border-left:1.2px dashed #64748b;border-right:1.2px dashed #64748b;line-height:1.8;'} }
          .id-card { width:${cardW}; height:${cardH}; border: 1.6px solid ${borderCol}; border-radius: ${isLarge ? '4mm' : '2.8mm'}; overflow:hidden; display:flex; flex-direction:column; background:${cardSurface}; position:relative; }
          .id-head { background:${cardHeadBg}; color:${cardHeadFg}; ${cardHeadBorder} padding: ${isLarge ? '3.2mm 5mm' : '1.6mm 2.6mm'}; display:flex; align-items:center; gap: ${isLarge ? '3mm' : '1.8mm'}; }
          .id-crest { display:flex; align-items:center; justify-content:center; width:${isLarge ? '9mm' : '5.2mm'}; height:${isLarge ? '9mm' : '5.2mm'}; border:1.2px solid ${cardHeadFg}; border-radius:999px; flex-shrink:0; }
          .id-htxt { flex:1; min-width:0; }
          .id-kicker { font-size:${isLarge ? '6.8pt' : '4.2pt'}; letter-spacing:0.12em; opacity:0.9; text-transform:uppercase; font-weight:700; }
          .id-title { font-size:${isLarge ? '14pt' : '8.2pt'}; font-weight:900; letter-spacing:0.05em; line-height:1.1; }
          .id-en { font-weight:600; font-size:${isLarge ? '8.5pt' : '5pt'}; opacity:0.88; }
          .id-yr { font-size:${isLarge ? '9.5pt' : '5.8pt'}; font-weight:800; border:1px solid ${cardHeadFg}; padding:${isLarge ? '1mm 2.5mm' : '0.4mm 1.3mm'}; border-radius:1.2mm; white-space:nowrap; }
          .id-subbar { background:${softBg}; border-bottom:1px solid ${borderCol}; padding:${isLarge ? '1.3mm 5mm' : '0.7mm 2.6mm'}; font-size:${isLarge ? '7.5pt' : '4.6pt'}; font-weight:700; color:#1e293b; letter-spacing:0.03em; }
          .id-body { flex:1; display:flex; gap:${isLarge ? '5mm' : '2.4mm'}; padding:${isLarge ? '3.5mm 5mm 2mm' : '1.7mm 2.6mm 1mm'}; min-height:0; }
          .id-photo-wrap { width:${isLarge ? '36mm' : '20.5mm'}; flex-shrink:0; position:relative; display:flex; flex-direction:column; align-items:center; justify-content:space-between; }
          .id-photo { width:100%; height:${isLarge ? '46mm' : '26mm'}; border:1.4px dashed #64748b; border-radius:${isLarge ? '2.5mm' : '1.4mm'}; background:#fff; display:flex; align-items:center; justify-content:center; text-align:center; }
          .id-photo-txt { font-size:${isLarge ? '7.8pt' : '4.5pt'}; font-weight:700; color:#64748b; line-height:1.35; }
          .id-photo-txt span { font-weight:500; font-size:${isLarge ? '6.5pt' : '3.8pt'}; }
          .id-seal { position:absolute; right:${isLarge ? '-4.5mm' : '-2.8mm'}; bottom:${isLarge ? '12mm' : '7mm'}; width:${isLarge ? '16mm' : '9.2mm'}; height:${isLarge ? '16mm' : '9.2mm'}; border:1.2px solid ${borderCol}; border-radius:999px; background:rgba(255,255,255,0.88); color:${borderCol}; display:flex; align-items:center; justify-content:center; text-align:center; font-size:${isLarge ? '5pt' : '2.9pt'}; font-weight:800; line-height:1.15; transform:rotate(-12deg); }
          .id-chip { margin-top:${isLarge ? '2mm' : '0.8mm'}; opacity:0.85; }
          .id-fields { flex:1; min-width:0; display:flex; flex-direction:column; justify-content:space-between; }
          .id-f { display:flex; flex-direction:column; }
          .id-f .lbl { font-size:${isLarge ? '5.8pt' : '3.6pt'}; font-weight:700; color:#64748b; letter-spacing:0.06em; }
          .id-f .val { font-size:${isLarge ? '10.5pt' : '6.2pt'}; font-weight:800; color:#0f172a; border-bottom:1px solid #94a3b8; line-height:${isLarge ? '1.4' : '1.3'}; min-height:${isLarge ? '5.4mm' : '3.1mm'}; overflow:hidden; text-overflow:ellipsis; white-space:nowrap; }
          .id-f .val.mono { font-family: "Courier New", monospace; font-size:${isLarge ? '9.2pt' : '5.3pt'}; }
          .id-row2 { display:grid; grid-template-columns:1fr 1fr; gap:${isLarge ? '4mm' : '2mm'}; }
          .id-sign { display:grid; grid-template-columns:1fr 1fr; gap:${isLarge ? '8mm' : '4mm'}; padding:${isLarge ? '1mm 5mm 3mm' : '0.6mm 2.6mm 1.5mm'}; text-align:center; font-size:${isLarge ? '6.2pt' : '3.7pt'}; color:#475569; }
          .id-sign .sline { border-bottom:1px solid #334155; height:${isLarge ? '6mm' : '3.2mm'}; margin-bottom:0.6mm; }
          .id-mag { height:${isLarge ? '11mm' : '6.5mm'}; background:${inkSaver ? '#e2e8f0' : '#0f172a'}; margin-top:${isLarge ? '4.5mm' : '2.6mm'}; border-top:1px solid #475569; border-bottom:1px solid #475569; }
          .id-back-body { flex:1; padding:${isLarge ? '3.5mm 6mm 3mm' : '1.8mm 3mm 1.6mm'}; display:flex; flex-direction:column; justify-content:space-between; }
          .id-back-h { font-size:${isLarge ? '8.5pt' : '4.9pt'}; font-weight:900; color:${borderCol}; letter-spacing:0.08em; }
          .id-note { font-size:${isLarge ? '7.4pt' : '4.2pt'}; line-height:1.35; color:#334155; margin:0; }
          .id-stamps { display:grid; grid-template-columns:repeat(3,1fr); gap:${isLarge ? '4mm' : '2mm'}; text-align:center; }
          .id-st-box { border:1px solid #cbd5e1; border-radius:${isLarge ? '2mm' : '1.2mm'}; padding:${isLarge ? '2mm 1mm' : '0.9mm 0.5mm'}; background:#fff; display:flex; flex-direction:column; align-items:center; gap:0.6mm; font-size:${isLarge ? '7.5pt' : '4.4pt'}; font-weight:800; color:#0f172a; }
          .id-st-circ { width:${isLarge ? '15mm' : '8.8mm'}; height:${isLarge ? '15mm' : '8.8mm'}; border:1.1px dashed ${borderCol}; border-radius:999px; display:flex; align-items:center; justify-content:center; font-size:${isLarge ? '6pt' : '3.4pt'}; color:#64748b; font-weight:600; }
          .id-info-box { font-size:${isLarge ? '7.2pt' : '4.1pt'}; line-height:1.45; color:#1e293b; border-top:1px solid #cbd5e1; padding-top:${isLarge ? '2mm' : '1mm'}; }
          .id-lost { font-size:${isLarge ? '6.6pt' : '3.8pt'}; font-weight:700; color:${borderCol}; text-align:center; }
          .id-bar-row { display:flex; align-items:center; justify-content:space-between; gap:2mm; }
          .id-serial { text-align:right; font-family:"Courier New",monospace; font-size:${isLarge ? '7.5pt' : '4.3pt'}; font-weight:700; color:#0f172a; line-height:1.25; }
          .id-serial span { color:#64748b; }
        </style>
        <div class="id-sheet-hdr">${isLarge ? 'Großer Falt-Ausweis (150 × 95 mm) — ausschneiden, falten &amp; laminieren' : idShowBack ? '4 Schülerausweise im Original-Scheckkartenformat (85,6 × 54 mm) — ausschneiden, falten &amp; laminieren' : '4 Ausweise (nur Vorderseite) — ausschneiden &amp; laminieren'}</div>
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
              <div class="top">${escapeHtml(customSchoolName)} · ${escapeHtml(className)}</div>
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
      const isLand = awardOrientation === 'landscape';
      const frameH = isLand ? '186mm' : '274mm';
      const recipDisplay = awardRecipient.trim()
        ? escapeHtml(awardRecipient.trim())
        : `<span style="display:inline-block;min-width:${isLand ? '120mm' : '110mm'};border-bottom:1.5px solid #0f172a;">&nbsp;</span>`;

      const outerBg =
        inkSaver
          ? '#fff'
          : awardStyle === 'pastel'
            ? softBg
            : awardStyle === 'royal'
              ? '#fffbeb'
              : awardStyle === 'modern'
                ? '#fff'
                : '#fffdf7';
      const royalCol = inkSaver ? '#0f172a' : awardStyle === 'royal' ? '#b45309' : borderCol;
      const badgeBg = inkSaver ? '#fff' : awardStyle === 'royal' ? '#b45309' : headerBg;
      const badgeFg = inkSaver ? '#0f172a' : '#fff';

      const sigGrid = awardShowSig2
        ? `<div class="sigrow" style="grid-template-columns:repeat(3,1fr);gap:10mm;">
            <div><div class="sigline">${escapeHtml(awardDate || '____________')}</div><div>${escapeHtml(awardDateLabel)}</div></div>
            <div><div class="sigline">${escapeHtml(awardSig1Name)}</div><div>${escapeHtml(awardSig1Role)}</div></div>
            <div><div class="sigline">${escapeHtml(awardSig2Name)}</div><div>${escapeHtml(awardSig2Role)}</div></div>
          </div>`
        : `<div class="sigrow" style="grid-template-columns:repeat(2,1fr);gap:18mm;">
            <div><div class="sigline">${escapeHtml(awardDate || '____________')}</div><div>${escapeHtml(awardDateLabel)}</div></div>
            <div><div class="sigline">${escapeHtml(awardSig1Name)}</div><div>${escapeHtml(awardSig1Role)}</div></div>
          </div>`;

      const sealHtml =
        awardIcon !== 'none'
          ? `<div class="seal" style="border-color:${royalCol};background:${awardStyle === 'royal' && !inkSaver ? '#fef3c7' : softBg};">${boardIconSvg(awardIcon, royalCol, isLand ? 34 : 40)}</div>`
          : '';

      const bannerTop =
        awardStyle === 'modern'
          ? `<div style="background:${badgeBg};color:${badgeFg};${inkSaver ? 'border-bottom:2px solid #0f172a;' : ''}padding:${isLand ? '5mm 10mm' : '8mm 10mm'};margin:${isLand ? '-10mm -12mm 6mm' : '-14mm -12mm 8mm'};">
              <div style="font-size:10pt;letter-spacing:0.18em;font-weight:700;text-transform:uppercase;opacity:0.92;">${escapeHtml(awardHeaderLine)}</div>
              <div style="font-size:${isLand ? '34pt' : '40pt'};font-weight:900;letter-spacing:0.12em;margin-top:2mm;">${escapeHtml(awardHeading)}</div>
            </div>`
          : `<div class="top" style="color:${royalCol};">${escapeHtml(awardHeaderLine)}</div>
            ${sealHtml}
            <div class="h1">${escapeHtml(awardHeading)}</div>`;

      return {
        landscape: isLand,
        title: `${awardHeading} – ${awardTitle}`,
        html: `<style>
          .outer { border: ${awardStyle === 'classic' || awardStyle === 'royal' ? `5px double ${royalCol}` : awardStyle === 'pastel' ? `3px dashed ${royalCol}` : `3px solid ${royalCol}`}; border-radius: 6mm; padding: ${awardStyle === 'modern' ? '0' : isLand ? '6mm' : '8mm'}; height: ${frameH}; display:flex; flex-direction:column; justify-content:space-between; background:${outerBg}; overflow:hidden; }
          .inner { border: ${awardStyle === 'modern' ? 'none' : `1.5px solid ${royalCol}`}; border-radius: 3mm; padding: ${isLand ? '8mm 12mm' : '14mm 12mm'}; flex:1; display:flex; flex-direction:column; justify-content:space-between; text-align:center; background:${awardStyle === 'pastel' && !inkSaver ? '#fff' : 'transparent'}; }
          .top { font-size:10pt; letter-spacing:0.16em; font-weight:700; text-transform:uppercase; }
          .seal { width:${isLand ? '20mm' : '25mm'}; height:${isLand ? '20mm' : '25mm'}; margin: 3mm auto 1mm; border-radius:999px; border: 2.5px solid; display:flex; align-items:center; justify-content:center; }
          .h1 { font-size: ${isLand ? '34pt' : '40pt'}; font-weight:900; letter-spacing:0.12em; color:#0f172a; margin: 1mm 0; }
          .award-for { font-size: 11pt; color:#475569; margin-top:${isLand ? '2mm' : '5mm'}; }
          .name { font-size: ${isLand ? '24pt' : '28pt'}; font-weight:800; color:#0f172a; margin: 3mm 0 1mm; }
          .badge { display:inline-block; margin: ${isLand ? '3mm' : '5mm'} auto 2mm; padding: ${isLand ? '2.5mm 8mm' : '3.5mm 9mm'}; border:2px solid ${royalCol}; border-radius: 3mm; background:${badgeBg}; color:${badgeFg}; font-size: ${isLand ? '18pt' : '20pt'}; font-weight:800; }
          .sub { font-size: ${isLand ? '11.5pt' : '13pt'}; font-weight:600; color:${royalCol}; margin-top: 1.5mm; }
          .reason { font-size: ${isLand ? '11pt' : '12.5pt'}; line-height: 1.55; color:#1e293b; max-width: ${isLand ? '190mm' : '142mm'}; margin: ${isLand ? '4mm' : '6mm'} auto 0; }
          .sigrow { display:grid; margin-top: ${isLand ? '6mm' : '10mm'}; text-align:center; font-size: 9pt; color:#475569; }
          .sigline { border-top: 1.2px solid #0f172a; padding-top: 2mm; font-weight:600; color:#0f172a; }
          .foot { font-size: 8.5pt; color:#64748b; margin-top: 3mm; }
        </style>
        <div class="outer"><div class="inner">
          <div>
            ${bannerTop}
            <div class="award-for">${escapeHtml(awardIntro)}</div>
            <div class="name">${recipDisplay}</div>
          </div>
          <div>
            <div class="badge">${escapeHtml(awardTitle)}</div>
            <div class="sub">${escapeHtml(awardSubtitle)}</div>
            <div class="reason">${escapeHtml(awardReason)}</div>
          </div>
          <div>
            ${sigGrid}
            ${awardFooter ? `<div class="foot">${escapeHtml(awardFooter)}</div>` : ''}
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
      const isLand = boardOrientation === 'landscape';
      const cols = Math.max(1, Math.min(4, boardCols));
      const rows = Math.max(1, Math.min(6, boardRows));
      const perPage = cols * rows;
      const availH = isLand ? (boardShowHeader ? 174 : 185) : (boardShowHeader ? 261 : 272);
      const gapMm = 4;
      const cardH = Math.max(24, Math.floor((availH - gapMm * (rows - 1)) / rows));

      const fontMap = { sm: 14, md: 20, lg: 28, xl: 38 };
      const labelPx = cols >= 3 ? Math.round(fontMap[boardFontSize] * 0.68) : rows >= 5 ? Math.round(fontMap[boardFontSize] * 0.62) : fontMap[boardFontSize];
      const iconBoxMm = Math.max(10, Math.min(28, Math.round(cardH * 0.48)));
      const iconPx = Math.max(20, Math.round(iconBoxMm * 2.1));
      const bdrCss =
        boardBorder === 'none'
          ? 'border:1px solid #e2e8f0;'
          : `border:2.2px ${boardBorder} ${borderCol};`;

      const renderCardsPage = (titleText: string, cards: BoardCardItem[]) => {
        const sliced = cards.slice(0, perPage);
        return `<div class="bpage">
          ${boardShowHeader ? `<div class="bhead"><span>${escapeHtml(titleText)}</span><span>${boardShowCutNote ? 'Ausschneiden, laminieren &amp; mit Magnet anheften' : ''}</span></div>` : ''}
          <div class="bgrid" style="grid-template-columns: repeat(${cols}, 1fr); gap:${gapMm}mm;">
            ${sliced
              .map(
                (c) => `<div class="bcard" style="height:${cardH}mm;justify-content:${boardAlign === 'center' ? 'center' : 'flex-start'};text-align:${boardAlign};">
                  ${boardShowIcon && c.iconKey !== 'none' ? `<div class="bicon" style="width:${iconBoxMm}mm;height:${iconBoxMm}mm;">${boardIconSvg(c.iconKey, borderCol, iconPx)}</div>` : ''}
                  <div class="btxt" style="${boardAlign === 'center' && !boardShowIcon ? 'flex:0 1 auto;' : ''}">
                    <div class="blabel" style="font-size:${labelPx}pt;">${escapeHtml(c.label)}</div>
                    ${c.sub ? `<div class="bsub" style="font-size:${Math.max(8, Math.round(labelPx * 0.42))}pt;">${escapeHtml(c.sub)}</div>` : ''}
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
        .bgrid { display:grid; }
        .bcard { ${bdrCss} border-radius: 4mm; background:#fff; display:flex; align-items:center; gap: 6mm; padding: 4mm 7mm; overflow:hidden; }
        .bicon { flex-shrink:0; border: 2px solid ${borderCol}; border-radius: 999px; background:${softBg}; display:flex; align-items:center; justify-content:center; }
        .btxt { min-width:0; }
        .blabel { font-weight:900; color:#0f172a; line-height:1.08; word-break:break-word; }
        .bsub { color:#475569; margin-top: 1.5mm; font-weight:600; }
      </style>`;

      if (boardPackAll) {
        return {
          landscape: isLand,
          title: 'Tafel-Kärtchen Komplettpaket (3 Seiten)',
          html:
            boardStyles +
            BOARD_CARD_SETS.map((s) =>
              renderCardsPage(
                `${boardHeaderText} · ${s.label}`,
                s.items.map((it, i) => ({ ...it, id: `${s.id}-${i}` }))
              )
            ).join(''),
        };
      }

      const pages: string[] = [];
      const src = boardItems.length > 0 ? boardItems : [{ id: 'empty', label: 'Tafelkarte', sub: '', iconKey: 'star' }];
      for (let i = 0; i < src.length; i += perPage) {
        pages.push(renderCardsPage(boardHeaderText, src.slice(i, i + perPage)));
      }
      return {
        landscape: isLand,
        title: `Tafel-Kärtchen (${cols}×${rows} ${isLand ? 'Quer' : 'Hoch'})`,
        html: boardStyles + pages.join(''),
      };
    }

    if (category === 'roomSigns') {
      const isLand = roomOrientation === 'landscape';
      const scaleMult = roomFontScale === 'huge' ? 1.2 : roomFontScale === 'normal' ? 0.8 : 1;
      const bStyle = roomBorderStyle === 'double' ? 'double' : roomBorderStyle;
      const bWidth = roomBorderStyle === 'double' ? '6px' : '3px';
      const iconSz = roomPerPage === 4 ? 26 : roomPerPage === 2 ? 38 : 54;

      const cardH =
        roomPerPage === 1 ? (isLand ? '185mm' : '270mm') : roomPerPage === 2 ? (isLand ? '89mm' : '130mm') : isLand ? '89mm' : '130mm';
      const baseCodePt = roomPerPage === 4 ? 34 : roomPerPage === 2 ? 46 : 74;
      const baseLabelPt = roomPerPage === 4 ? 15 : roomPerPage === 2 ? 20 : 28;
      const codePt = Math.round(baseCodePt * scaleMult);
      const labelPt = Math.round(baseLabelPt * scaleMult);

      const isSolid = roomStyle === 'solid' && !inkSaver;
      const isMinimal = roomStyle === 'minimal' || inkSaver;
      const isStripe = roomStyle === 'stripe' && !inkSaver;

      const signStyleAttr = isSolid
        ? `background:${accentColor};color:#ffffff;border:${bWidth} ${bStyle} ${accentColor};`
        : isStripe
          ? `background:#ffffff;color:#0f172a;border:${bWidth} ${bStyle} ${borderCol};border-left:14mm solid ${accentColor};`
          : `background:#ffffff;color:#0f172a;border:${bWidth} ${bStyle} ${borderCol};`;

      const barBg = isSolid ? 'rgba(255,255,255,0.16)' : isMinimal ? '#ffffff' : isStripe ? '#f8fafc' : headerBg;
      const barFg = isSolid ? '#ffffff' : isMinimal || isStripe ? '#0f172a' : headerFg;
      const codeColor = isSolid ? '#ffffff' : inkSaver ? '#000000' : accentColor;

      const singleSign = `<div class="sign" style="height:${cardH};${signStyleAttr}">
        <div class="bar" style="background:${barBg};color:${barFg};${isMinimal || isStripe ? `border-bottom:1.5px solid ${borderCol};` : ''}">
          <span>${escapeHtml(customSchoolName)}</span><span>${escapeHtml(roomSub)}</span>
        </div>
        <div class="main">
          ${roomIcon !== 'none' ? `<div class="ricon" style="border-color:${codeColor};">${boardIconSvg(roomIcon, codeColor, iconSz)}</div>` : ''}
          <div class="code" style="font-size:${codePt}pt;color:${codeColor};">${escapeHtml(roomCode)}</div>
          <div class="label" style="font-size:${labelPt}pt;color:${isSolid ? '#fff' : '#0f172a'};">${escapeHtml(roomTitle)}</div>
          ${roomTeacherLine ? `<div class="teacher" style="color:${isSolid ? 'rgba(255,255,255,0.9)' : '#475569'};">${escapeHtml(roomTeacherLine)}</div>` : ''}
          ${roomNoteLine ? `<div class="note" style="border-color:${isSolid ? 'rgba(255,255,255,0.5)' : '#cbd5e1'};color:${isSolid ? '#fff' : '#334155'};">${escapeHtml(roomNoteLine)}</div>` : ''}
        </div>
        <div class="foot" style="color:${isSolid ? 'rgba(255,255,255,0.85)' : '#64748b'};border-top-color:${isSolid ? 'rgba(255,255,255,0.28)' : '#cbd5e1'};">${escapeHtml(roomFooterText)}</div>
      </div>`;

      const container =
        roomPerPage === 1
          ? singleSign
          : roomPerPage === 2
            ? `<div style="display:flex;flex-direction:column;gap:7mm;">${singleSign}${singleSign}</div>`
            : `<div style="display:grid;grid-template-columns:1fr 1fr;gap:6mm;">${singleSign}${singleSign}${singleSign}${singleSign}</div>`;

      return {
        landscape: isLand,
        title: `Raumschild ${roomCode}`,
        html: `<style>
          .sign { border-radius: 5mm; display:flex; flex-direction:column; justify-content:space-between; overflow:hidden; }
          .bar { padding: ${roomPerPage === 1 ? '5mm 9mm' : '3mm 6mm'}; display:flex; justify-content:space-between; font-size: ${roomPerPage === 1 ? '13pt' : '9pt'}; font-weight:700; }
          .main { flex:1; display:flex; flex-direction:column; align-items:center; justify-content:center; text-align:center; padding: ${roomPerPage === 1 ? '8mm' : '4mm'}; }
          .ricon { width:${Math.round(iconSz * 1.45)}px; height:${Math.round(iconSz * 1.45)}px; border-radius:999px; border:2px solid; display:flex; align-items:center; justify-content:center; margin-bottom:${roomPerPage === 1 ? '5mm' : '2.5mm'}; }
          .code { font-weight:900; letter-spacing:-0.02em; line-height:1.05; }
          .label { font-weight:700; margin-top: ${roomPerPage === 1 ? '4mm' : '2mm'}; }
          .teacher { font-size: ${roomPerPage === 1 ? '15pt' : '10pt'}; margin-top: 2mm; font-weight:600; }
          .note { display:inline-block; margin-top:${roomPerPage === 1 ? '5mm' : '2.5mm'}; padding:1.2mm 4mm; border:1px dashed; border-radius:999px; font-size:${roomPerPage === 1 ? '10.5pt' : '7.5pt'}; font-weight:600; }
          .foot { border-top:1px solid; padding: ${roomPerPage === 1 ? '3.5mm 9mm' : '2mm 6mm'}; text-align:right; font-size: ${roomPerPage === 1 ? '10pt' : '7.5pt'}; }
        </style>${container}`,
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
              <div class="kicker">${escapeHtml(customSchoolName)} · ${escapeHtml(className)}</div>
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
              <div class="half top"><div class="name">${escapeHtml(nm || ' ')}</div><div class="sub">${escapeHtml(className)} · ${escapeHtml(customSchoolName)}</div></div>
              <div class="half"><div class="name">${escapeHtml(nm || ' ')}</div><div class="sub">${escapeHtml(className)} · ${escapeHtml(customSchoolName)}</div></div>
            </div>`;
          })
          .join('')}</div>`,
      };
    }

    if (category === 'folderCovers') {
      if (coverBatchSubjects.length > 0) {
        const pages = coverBatchSubjects
          .map((subjName) => {
            const preset = SUBJECT_COVER_PRESETS.find((p) => p.name === subjName);
            return renderBinderCoverPageHtml({
              style: coverStyle,
              subject: subjName,
              subtitle: preset?.sub || coverSubtitle,
              kicker: coverKicker,
              studentName: coverStudentName,
              className,
              schoolYear,
              teacherName: customTeacherName,
              schoolName: customSchoolName,
              extraNote: coverExtraNote,
              icon: preset?.icon || coverIcon,
              color: preset?.color || accentColor,
              inkSaver,
              punchMargin: coverPunchMargin,
              showStudentBox: coverShowStudentBox,
              showSchoolHeader: coverShowSchoolHeader,
            });
          })
          .join('');
        return {
          landscape: false,
          title: `Ordner-Deckblätter (${coverBatchSubjects.length} Fächer)`,
          html: pages,
        };
      }
      return {
        landscape: false,
        title: `Ordner-Deckblatt – ${coverSubject}`,
        html: renderBinderCoverPageHtml({
          style: coverStyle,
          subject: coverSubject,
          subtitle: coverSubtitle,
          kicker: coverKicker,
          studentName: coverStudentName,
          className,
          schoolYear,
          teacherName: customTeacherName,
          schoolName: customSchoolName,
          extraNote: coverExtraNote,
          icon: coverIcon,
          color: accentColor,
          inkSaver,
          punchMargin: coverPunchMargin,
          showStudentBox: coverShowStudentBox,
          showSchoolHeader: coverShowSchoolHeader,
        }),
      };
    }

    if (category === 'tableOfContents') {
      const tocHtml = renderTocPageHtml({
        title: tocTitle,
        subject: tocSubject,
        subtitle: tocSubtitle,
        className,
        schoolYear,
        schoolName: customSchoolName,
        teacherName: customTeacherName,
        color: accentColor,
        inkSaver,
        punchMargin: tocPunchMargin,
        rowCount: tocRowCount,
        showColNo: tocShowNo,
        showColDate: tocShowDate,
        showColKind: tocShowKind,
        showColPage: tocShowPage,
        showColDone: tocShowDone,
        prefilledRows: tocRows,
        style: tocStyle,
      });
      if (tocIncludeCover) {
        const preset = SUBJECT_COVER_PRESETS.find((p) => p.name === tocSubject);
        const covHtml = renderBinderCoverPageHtml({
          style: coverStyle,
          subject: tocSubject,
          subtitle: preset?.sub || coverSubtitle,
          kicker: coverKicker,
          studentName: coverStudentName,
          className,
          schoolYear,
          teacherName: customTeacherName,
          schoolName: customSchoolName,
          extraNote: coverExtraNote,
          icon: preset?.icon || coverIcon,
          color: accentColor,
          inkSaver,
          punchMargin: tocPunchMargin,
          showStudentBox: true,
          showSchoolHeader: true,
        });
        return {
          landscape: false,
          title: `Deckblatt + Inhaltsverzeichnis – ${tocSubject}`,
          html: covHtml + tocHtml,
        };
      }
      return {
        landscape: false,
        title: `Inhaltsverzeichnis – ${tocSubject}`,
        html: tocHtml,
      };
    }

    if (category === 'bookmarks') {
      const bmHtml = renderBookmarksPageHtml({
        items: bmItems.length
          ? bmItems
          : [{ kicker: 'LESETIPP', title: 'Mein Lesezeichen', subtitle: '', tips: ['Viel Spaß beim Lesen!'], footer: '', icon: 'book', color: accentColor }],
        countPerSheet: bmCountPerSheet,
        style: bmStyle,
        useSingleColor: bmUseSingleColor,
        accentColor,
        inkSaver,
        showHoleMark: bmShowHole,
        showCutLines: bmShowCutLines,
        showRuler: bmShowRuler,
        showNameLine: bmShowNameLine,
        includeBackPage: bmIncludeBack,
        schoolLabel: [customSchoolName, className].filter(Boolean).join(' · '),
      });
      const presetLabel = BOOKMARK_PRESETS.find((p) => p.id === bmPresetId)?.label || 'Eigenes Set';
      return {
        landscape: true,
        title: `Lesezeichen – ${presetLabel} (${bmCountPerSheet}×)`,
        html: bmHtml,
      };
    }

    if (category === 'classLists') {
      const selectedClass = classes.find((c) => c.id === clSelectedClassId) || classes[0];
      const activeClassLabel =
        clSourceMode === 'class' && selectedClass ? selectedClass.name : className;
      const listHtml = renderClassListPageHtml({
        templateId: clTemplateId,
        title: clTitle,
        subtitle: clSubtitle,
        classLabel: activeClassLabel,
        schoolYear,
        schoolLabel: customSchoolName,
        teacherLabel: customTeacherName,
        accentColor,
        landscape: clLandscape,
        punchMargin: clPunchMargin,
        zebraRows: clZebraRows,
        showRowNumbers: clShowRowNumbers,
        includeSignatureLine: clIncludeSignature,
        showDateLine: clShowDateLine,
        legendText: clLegend,
        columns: clColumnsText.split(','),
        students: resolvedClassListRows,
        blankExtraRows: clBlankExtraRows,
        blankTotalRows: clBlankTotalRows,
        inkSaver,
      });
      return {
        landscape: clLandscape,
        title: `${clTitle}${activeClassLabel ? ` – ${activeClassLabel}` : ''}`,
        html: listHtml,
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
            <div class="foot">${escapeHtml(customSchoolName)}</div>
          </div>`
        )
        .join('')}</div>`,
    };
  }, [
    category,
    inkSaver,
    accentColor,
    customSchoolName,
    customTeacherName,
    schoolYear,
    className,
    voucherCount,
    voucherMode,
    voucherText,
    idLayout,
    idStyle,
    idIssuer,
    idTitleText,
    idSubTitleText,
    idValidUntil,
    idSealText,
    idSchoolAddr,
    idSecretariatPhone,
    idBackHeading,
    idBackNote,
    idLostNote,
    idEmergencyLabel,
    idSignLeft,
    idSignRight,
    idStampYears,
    idShowBack,
    idShowChip,
    idShowBarcode,
    idShowMagstripe,
    idStartNo,
    idCards,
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
    roomNoteLine,
    roomFooterText,
    roomStyle,
    roomBorderStyle,
    roomIcon,
    roomOrientation,
    roomPerPage,
    roomFontScale,
    stationTitles,
    nameTentCount,
    nameTentText,
    labelSubjectsText,
    awardHeading,
    awardHeaderLine,
    awardIntro,
    awardTitle,
    awardSubtitle,
    awardRecipient,
    awardReason,
    awardDate,
    awardDateLabel,
    awardSig1Name,
    awardSig1Role,
    awardShowSig2,
    awardSig2Name,
    awardSig2Role,
    awardFooter,
    awardIcon,
    awardStyle,
    awardOrientation,
    praiseMix,
    praiseCustomBig,
    praiseCustomSub,
    stampBadgeShape,
    boardItems,
    boardPackAll,
    boardOrientation,
    boardCols,
    boardRows,
    boardHeaderText,
    boardShowHeader,
    boardShowIcon,
    boardAlign,
    boardBorder,
    boardFontSize,
    boardShowCutNote,
    coverStyle,
    coverSubject,
    coverSubtitle,
    coverKicker,
    coverStudentName,
    coverExtraNote,
    coverIcon,
    coverPunchMargin,
    coverShowStudentBox,
    coverShowSchoolHeader,
    coverBatchSubjects,
    tocTitle,
    tocSubject,
    tocSubtitle,
    tocStyle,
    tocPunchMargin,
    tocRowCount,
    tocShowNo,
    tocShowDate,
    tocShowKind,
    tocShowPage,
    tocShowDone,
    tocIncludeCover,
    tocRows,
    bmPresetId,
    bmStyle,
    bmCountPerSheet,
    bmUseSingleColor,
    bmShowHole,
    bmShowCutLines,
    bmShowRuler,
    bmShowNameLine,
    bmIncludeBack,
    bmItems,
    clTemplateId,
    clTitle,
    clSubtitle,
    clLandscape,
    clColumnsText,
    clLegend,
    clSourceMode,
    clSelectedClassId,
    clBlankTotalRows,
    clBlankExtraRows,
    clPunchMargin,
    clZebraRows,
    clShowRowNumbers,
    clShowDateLine,
    clIncludeSignature,
    resolvedClassListRows,
    classes,
  ]);

  const groups = ['Pässe & Gutscheine', 'Urkunden & Lob', 'Tafel & Raum', 'Orga & Hefte'];

  const inputCls =
    'w-full rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs dark:border-slate-700 dark:bg-slate-900';

  return (
    <div className="flex h-full overflow-hidden">
      {/* Left Category Nav */}
      <aside className="no-print hidden w-64 shrink-0 flex-col border-r border-slate-200 bg-white md:flex dark:border-slate-800 dark:bg-[#141720]">
        <div className="border-b border-slate-200 p-4 dark:border-slate-800">
          <h1 className="font-display text-base font-bold text-slate-900 dark:text-white">
            Druckerei
          </h1>
          <p className="mt-0.5 text-xs text-slate-500">
            Deckblätter, Inhaltsverzeichnis, Ausweise, Urkunden, Tafelkarten &amp; Schilder.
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
            {category !== 'pdfTwoUp' && (
              <>
                <button
                  type="button"
                  disabled={pdfExporting}
                  onClick={async () => {
                    if (pdfExporting) return;
                    setPdfExporting(true);
                    try {
                      await downloadHtmlAsPdf({
                        title: printHtmlPayload.title,
                        bodyHtml: printHtmlPayload.html,
                        landscape: printHtmlPayload.landscape,
                        grayscale: inkSaver,
                        pageSelector: category === 'bookmarks' ? '.bm-sheet' : '.a4-page',
                        marginMm: category === 'bookmarks' || category === 'folderCovers' || category === 'tableOfContents' || category === 'classLists' ? 0 : 6,
                      });
                    } finally {
                      setPdfExporting(false);
                    }
                  }}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-600 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-emerald-700 disabled:opacity-50"
                >
                  {pdfExporting ? (
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  ) : (
                    <Download className="h-3.5 w-3.5" />
                  )}
                  {pdfExporting ? 'PDF…' : 'Als PDF'}
                </button>
                <button
                  onClick={() => openPrintDoc(printHtmlPayload.html, printHtmlPayload.title, printHtmlPayload.landscape)}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-[var(--accent)] px-4 py-1.5 text-xs font-semibold text-white hover:bg-[var(--accent-hover)]"
                >
                  <Printer className="h-3.5 w-3.5" /> Auf A4 drucken
                </button>
              </>
            )}
          </div>
        </div>

        {category === 'pdfTwoUp' ? (
          <div className="min-h-0 flex-1 overflow-hidden">
            <PdfTwoUpTool embedded inkSaver={inkSaver} />
          </div>
        ) : (
        <div className="flex min-h-0 flex-1 flex-col lg:flex-row">
          {/* Controls Column */}
          <div className="w-full shrink-0 space-y-3.5 overflow-y-auto border-b border-slate-200 bg-white p-4 lg:w-96 lg:border-r lg:border-b-0 dark:border-slate-800 dark:bg-[#141720]">
            {/* Shared quick meta */}
            <div className="grid grid-cols-2 gap-2 text-xs">
              <div>
                <label className="mb-1 block text-slate-500">Schule</label>
                <input value={customSchoolName} onChange={(e) => setCustomSchoolName(e.target.value)} className={inputCls} />
              </div>
              <div>
                <label className="mb-1 block text-slate-500">Lehrkraft</label>
                <input value={customTeacherName} onChange={(e) => setCustomTeacherName(e.target.value)} className={inputCls} />
              </div>
              <div>
                <label className="mb-1 block text-slate-500">Klasse</label>
                <input value={className} onChange={(e) => setClassName(e.target.value)} className={inputCls} />
              </div>
              <div>
                <label className="mb-1 block text-slate-500">Schuljahr</label>
                <input value={schoolYear} onChange={(e) => setSchoolYear(e.target.value)} className={inputCls} />
              </div>
            </div>

            {!inkSaver && (
              <div className="text-xs">
                <label className="mb-1.5 block font-medium text-slate-600 dark:text-slate-300">Akzentfarbe</label>
                <div className="flex flex-wrap gap-1.5">
                  {['#0284c7', '#7c3aed', '#059669', '#dc2626', '#d97706', '#db2777', '#0f766e', '#0f172a'].map((col) => (
                    <button
                      key={col}
                      onClick={() => setAccentColor(col)}
                      className={`h-6 w-6 rounded-full border-2 transition-transform ${accentColor === col ? 'scale-110 border-slate-900 dark:border-white' : 'border-transparent'}`}
                      style={{ backgroundColor: col }}
                      aria-label={`Farbe ${col}`}
                    />
                  ))}
                  <input
                    type="color"
                    value={accentColor}
                    onChange={(e) => setAccentColor(e.target.value)}
                    title="Eigene Farbe wählen"
                    className="h-6 w-6 cursor-pointer rounded-full border-0 bg-transparent p-0"
                  />
                </div>
              </div>
            )}

            <div className="space-y-3 border-t border-slate-200 pt-3.5 text-xs dark:border-slate-800">
              {/* VOUCHERS */}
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
                    <input value={voucherText} onChange={(e) => setVoucherText(e.target.value)} className={inputCls} />
                  )}
                </>
              )}

              {/* STUDENT ID — FULLY EDITABLE */}
              {category === 'studentId' && (
                <>
                  <div className="grid grid-cols-2 gap-1.5">
                    <button onClick={() => setIdLayout('id1')} className={`rounded-lg py-1.5 font-medium ${idLayout === 'id1' ? 'bg-[var(--accent)] text-white' : 'border border-slate-200 dark:border-slate-700'}`}>4× Original (85,6×54)</button>
                    <button onClick={() => setIdLayout('large')} className={`rounded-lg py-1.5 font-medium ${idLayout === 'large' ? 'bg-[var(--accent)] text-white' : 'border border-slate-200 dark:border-slate-700'}`}>1× Groß (150×95)</button>
                  </div>

                  <div>
                    <label className="mb-1 block font-medium">Design-Stil</label>
                    <div className="grid grid-cols-2 gap-1.5">
                      {([
                        { id: 'classic', label: 'Klassisch' },
                        { id: 'modern', label: 'Modern' },
                        { id: 'minimal', label: 'Minimal' },
                        { id: 'gradient', label: 'Farbverlauf' },
                      ] as const).map((st) => (
                        <button key={st.id} onClick={() => setIdStyle(st.id)} className={`rounded-lg py-1.5 font-medium ${idStyle === st.id ? 'bg-[var(--accent)] text-white' : 'border border-slate-200 dark:border-slate-700'}`}>{st.label}</button>
                      ))}
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className="mb-1 block font-medium">Haupttitel</label>
                      <input value={idTitleText} onChange={(e) => setIdTitleText(e.target.value)} className={inputCls} />
                    </div>
                    <div>
                      <label className="mb-1 block font-medium">Untertitel</label>
                      <input value={idSubTitleText} onChange={(e) => setIdSubTitleText(e.target.value)} className={inputCls} />
                    </div>
                  </div>

                  <div>
                    <label className="mb-1 block font-medium">Behörde / Kopfzeile</label>
                    <input value={idIssuer} onChange={(e) => setIdIssuer(e.target.value)} className={inputCls} />
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className="mb-1 block font-medium">Gültig bis</label>
                      <input value={idValidUntil} onChange={(e) => setIdValidUntil(e.target.value)} className={inputCls} />
                    </div>
                    <div>
                      <label className="mb-1 block font-medium">Start-Nr.</label>
                      <input type="number" value={idStartNo} onChange={(e) => setIdStartNo(Number(e.target.value) || 2026001)} className={inputCls} />
                    </div>
                  </div>

                  {/* Individual Cards Editor */}
                  <div className="space-y-2 rounded-xl border border-slate-200 bg-slate-50 p-3 dark:border-slate-700 dark:bg-slate-900/60">
                    <div className="flex items-center justify-between">
                      <span className="font-semibold">Angaben pro Ausweis eingeben</span>
                      <button
                        type="button"
                        onClick={() => updateIdCard(activeIdCardIdx, { firstName: '', lastName: '', birth: '', classLabel: '', address: '', serial: '' })}
                        className="text-[11px] font-medium text-slate-500 hover:text-red-500"
                      >
                        Leeren
                      </button>
                    </div>
                    {idLayout === 'id1' && (
                      <div className="grid grid-cols-4 gap-1">
                        {[0, 1, 2, 3].map((i) => (
                          <button
                            key={i}
                            type="button"
                            onClick={() => setActiveIdCardIdx(i)}
                            className={`rounded-md py-1 text-[11px] font-semibold ${activeIdCardIdx === i ? 'bg-[var(--accent)] text-white' : 'bg-white text-slate-600 border border-slate-200 dark:bg-slate-800 dark:border-slate-700 dark:text-slate-300'}`}
                          >
                            Nr. {i + 1}
                          </button>
                        ))}
                      </div>
                    )}
                    {(() => {
                      const idx = idLayout === 'large' ? 0 : activeIdCardIdx;
                      const c = idCards[idx];
                      return (
                        <div className="space-y-1.5">
                          <div className="grid grid-cols-2 gap-1.5">
                            <input value={c.firstName} onChange={(e) => updateIdCard(idx, { firstName: e.target.value })} placeholder="Vorname" className={inputCls} />
                            <input value={c.lastName} onChange={(e) => updateIdCard(idx, { lastName: e.target.value })} placeholder="Nachname" className={inputCls} />
                          </div>
                          <div className="grid grid-cols-2 gap-1.5">
                            <input value={c.birth} onChange={(e) => updateIdCard(idx, { birth: e.target.value })} placeholder="Geb.-Datum" className={inputCls} />
                            <input value={c.classLabel} onChange={(e) => updateIdCard(idx, { classLabel: e.target.value })} placeholder={`Klasse (${className})`} className={inputCls} />
                          </div>
                          <input value={c.address} onChange={(e) => updateIdCard(idx, { address: e.target.value })} placeholder="Straße, PLZ Ort" className={inputCls} />
                          <input value={c.serial} onChange={(e) => updateIdCard(idx, { serial: e.target.value })} placeholder={`Eigene Nr. (auto: ID-${String(idStartNo + idx).padStart(7, '0')})`} className={inputCls} />
                        </div>
                      );
                    })()}
                  </div>

                  {/* Labels, seal & backside texts */}
                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className="mb-1 block font-medium">Stempel-Text</label>
                      <input value={idSealText.replace(/\n/g, ' ')} onChange={(e) => setIdSealText(e.target.value)} className={inputCls} />
                    </div>
                    <div>
                      <label className="mb-1 block font-medium">Stempel-Jahre (3)</label>
                      <input value={idStampYears} onChange={(e) => setIdStampYears(e.target.value)} className={inputCls} />
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className="mb-1 block font-medium">Unterschrift links</label>
                      <input value={idSignLeft} onChange={(e) => setIdSignLeft(e.target.value)} className={inputCls} />
                    </div>
                    <div>
                      <label className="mb-1 block font-medium">Unterschrift rechts</label>
                      <input value={idSignRight} onChange={(e) => setIdSignRight(e.target.value)} className={inputCls} />
                    </div>
                  </div>
                  <div>
                    <label className="mb-1 block font-medium">Rückseiten-Überschrift</label>
                    <input value={idBackHeading} onChange={(e) => setIdBackHeading(e.target.value)} className={inputCls} />
                  </div>
                  <div>
                    <label className="mb-1 block font-medium">Hinweistext Rückseite</label>
                    <textarea rows={2} value={idBackNote} onChange={(e) => setIdBackNote(e.target.value)} className={inputCls} />
                  </div>
                  <div>
                    <label className="mb-1 block font-medium">Schuladresse</label>
                    <input value={idSchoolAddr} onChange={(e) => setIdSchoolAddr(e.target.value)} className={inputCls} />
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className="mb-1 block font-medium">Sekretariat-Tel.</label>
                      <input value={idSecretariatPhone} onChange={(e) => setIdSecretariatPhone(e.target.value)} className={inputCls} />
                    </div>
                    <div>
                      <label className="mb-1 block font-medium">Notfall-Label</label>
                      <input value={idEmergencyLabel} onChange={(e) => setIdEmergencyLabel(e.target.value)} className={inputCls} />
                    </div>
                  </div>
                  <div>
                    <label className="mb-1 block font-medium">Verlust-Hinweis</label>
                    <input value={idLostNote} onChange={(e) => setIdLostNote(e.target.value)} className={inputCls} />
                  </div>
                  <div className="grid grid-cols-2 gap-1.5 pt-1 text-[11px]">
                    <label className="flex items-center gap-1.5"><input type="checkbox" checked={idShowBack} onChange={(e) => setIdShowBack(e.target.checked)} className="accent-[var(--accent)]" /> Rückseite drucken</label>
                    <label className="flex items-center gap-1.5"><input type="checkbox" checked={idShowChip} onChange={(e) => setIdShowChip(e.target.checked)} className="accent-[var(--accent)]" /> Chip-Symbol</label>
                    <label className="flex items-center gap-1.5"><input type="checkbox" checked={idShowBarcode} onChange={(e) => setIdShowBarcode(e.target.checked)} className="accent-[var(--accent)]" /> Barcode</label>
                    <label className="flex items-center gap-1.5"><input type="checkbox" checked={idShowMagstripe} onChange={(e) => setIdShowMagstripe(e.target.checked)} className="accent-[var(--accent)]" /> Magnetstreifen</label>
                  </div>
                </>
              )}

              {/* STAMPS */}
              {category === 'stamps' && (
                <>
                  <div>
                    <label className="mb-1 block font-medium">Titel der Karte</label>
                    <input value={stampTitle} onChange={(e) => setStampTitle(e.target.value)} className={inputCls} />
                  </div>
                  <div>
                    <label className="mb-1 block font-medium">Belohnungstext</label>
                    <input value={stampGoal} onChange={(e) => setStampGoal(e.target.value)} className={inputCls} />
                  </div>
                  <div>
                    <label className="mb-1 flex justify-between font-medium"><span>Anzahl Stempelfelder</span><span className="font-mono-tabular">{stampSlots}</span></label>
                    <input type="range" min={5} max={12} value={stampSlots} onChange={(e) => setStampSlots(Number(e.target.value))} className="w-full accent-[var(--accent)]" />
                  </div>
                </>
              )}

              {/* PASSES */}
              {category === 'passes' && (
                <>
                  <div className="grid grid-cols-2 gap-1.5">
                    {([4, 6] as const).map((n) => (
                      <button key={n} onClick={() => setPassCount(n)} className={`rounded-lg py-1.5 font-medium ${passCount === n ? 'bg-[var(--accent)] text-white' : 'border border-slate-200 dark:border-slate-700'}`}>{n} pro A4</button>
                    ))}
                  </div>
                  <label className="flex items-center gap-2"><input type="checkbox" checked={passMix} onChange={(e) => setPassMix(e.target.checked)} className="h-4 w-4 accent-[var(--accent)]" /> Alle Pässe gemischt drucken</label>
                  {!passMix && (
                    <input value={passSingle} onChange={(e) => setPassSingle(e.target.value)} className={inputCls} />
                  )}
                </>
              )}

              {/* AWARDS — FULLY EDITABLE */}
              {category === 'awards' && (
                <>
                  <div>
                    <label className="mb-1 block font-medium">Schnellvorlagen</label>
                    <div className="flex flex-wrap gap-1.5">
                      {AWARD_PRESETS.map((p) => (
                        <button
                          key={p.title}
                          onClick={() => {
                            setAwardHeading(p.heading);
                            setAwardTitle(p.title);
                            setAwardSubtitle(p.subtitle);
                            setAwardReason(p.reason);
                            setAwardIcon(p.icon);
                          }}
                          className="rounded-lg border border-slate-200 px-2 py-1 text-[11px] hover:border-[var(--accent)] hover:text-[var(--accent)] dark:border-slate-700"
                        >
                          {p.title.split(' /')[0]}
                        </button>
                      ))}
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-1.5">
                    <button onClick={() => setAwardOrientation('portrait')} className={`rounded-lg py-1.5 font-medium ${awardOrientation === 'portrait' ? 'bg-[var(--accent)] text-white' : 'border border-slate-200 dark:border-slate-700'}`}>A4 Hoch</button>
                    <button onClick={() => setAwardOrientation('landscape')} className={`rounded-lg py-1.5 font-medium ${awardOrientation === 'landscape' ? 'bg-[var(--accent)] text-white' : 'border border-slate-200 dark:border-slate-700'}`}>A4 Quer</button>
                  </div>
                  <div>
                    <label className="mb-1 block font-medium">Design-Stil</label>
                    <div className="grid grid-cols-2 gap-1.5">
                      {([
                        { id: 'classic', label: 'Klassik Doppelrahmen' },
                        { id: 'modern', label: 'Modern Banner' },
                        { id: 'pastel', label: 'Pastell / Freundlich' },
                        { id: 'royal', label: 'Feierlich Gold' },
                      ] as const).map((st) => (
                        <button key={st.id} onClick={() => setAwardStyle(st.id)} className={`rounded-lg py-1.5 text-[11px] font-medium ${awardStyle === st.id ? 'bg-[var(--accent)] text-white' : 'border border-slate-200 dark:border-slate-700'}`}>{st.label}</button>
                      ))}
                    </div>
                  </div>
                  <div>
                    <label className="mb-1 block font-medium">Kopfzeile oben</label>
                    <input value={awardHeaderLine} onChange={(e) => setAwardHeaderLine(e.target.value)} className={inputCls} />
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className="mb-1 block font-medium">Hauptüberschrift</label>
                      <input value={awardHeading} onChange={(e) => setAwardHeading(e.target.value)} className={inputCls} />
                    </div>
                    <div>
                      <label className="mb-1 block font-medium">Symbol / Siegel</label>
                      <select value={awardIcon} onChange={(e) => setAwardIcon(e.target.value)} className={inputCls}>
                        {PRINT_ICON_OPTIONS.map((ic) => (
                          <option key={ic.id} value={ic.id}>{ic.label}</option>
                        ))}
                      </select>
                    </div>
                  </div>
                  <div>
                    <label className="mb-1 block font-medium">Einleitungstext</label>
                    <input value={awardIntro} onChange={(e) => setAwardIntro(e.target.value)} className={inputCls} />
                  </div>
                  <div>
                    <label className="mb-1 block font-medium">Name (leer = Linie zum Ausfüllen)</label>
                    <input value={awardRecipient} onChange={(e) => setAwardRecipient(e.target.value)} placeholder="z. B. Mia Müller" className={inputCls} />
                  </div>
                  <div>
                    <label className="mb-1 block font-medium">Auszeichnungstitel</label>
                    <input value={awardTitle} onChange={(e) => setAwardTitle(e.target.value)} className={inputCls} />
                  </div>
                  <div>
                    <label className="mb-1 block font-medium">Untertitel</label>
                    <input value={awardSubtitle} onChange={(e) => setAwardSubtitle(e.target.value)} className={inputCls} />
                  </div>
                  <div>
                    <label className="mb-1 block font-medium">Lobtext / Begründung</label>
                    <textarea rows={3} value={awardReason} onChange={(e) => setAwardReason(e.target.value)} className={inputCls} />
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className="mb-1 block font-medium">Datum</label>
                      <input value={awardDate} onChange={(e) => setAwardDate(e.target.value)} className={inputCls} />
                    </div>
                    <div>
                      <label className="mb-1 block font-medium">Datum-Label</label>
                      <input value={awardDateLabel} onChange={(e) => setAwardDateLabel(e.target.value)} className={inputCls} />
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className="mb-1 block font-medium">Unterschrift 1</label>
                      <input value={awardSig1Name} onChange={(e) => setAwardSig1Name(e.target.value)} className={inputCls} />
                    </div>
                    <div>
                      <label className="mb-1 block font-medium">Funktion 1</label>
                      <input value={awardSig1Role} onChange={(e) => setAwardSig1Role(e.target.value)} className={inputCls} />
                    </div>
                  </div>
                  <label className="flex items-center gap-2">
                    <input type="checkbox" checked={awardShowSig2} onChange={(e) => setAwardShowSig2(e.target.checked)} className="accent-[var(--accent)]" />
                    2. Unterschrift anzeigen (z. B. Schulleitung)
                  </label>
                  {awardShowSig2 && (
                    <div className="grid grid-cols-2 gap-2">
                      <input value={awardSig2Name} onChange={(e) => setAwardSig2Name(e.target.value)} placeholder="Name 2" className={inputCls} />
                      <input value={awardSig2Role} onChange={(e) => setAwardSig2Role(e.target.value)} placeholder="Funktion 2" className={inputCls} />
                    </div>
                  )}
                  <div>
                    <label className="mb-1 block font-medium">Fußzeile</label>
                    <input value={awardFooter} onChange={(e) => setAwardFooter(e.target.value)} className={inputCls} />
                  </div>
                </>
              )}

              {/* PRAISE CARDS */}
              {category === 'praiseCards' && (
                <>
                  <div className="grid grid-cols-2 gap-1.5">
                    <button onClick={() => setPraiseMix(true)} className={`rounded-lg py-1.5 font-medium ${praiseMix ? 'bg-[var(--accent)] text-white' : 'border border-slate-200 dark:border-slate-700'}`}>8 verschiedene</button>
                    <button onClick={() => setPraiseMix(false)} className={`rounded-lg py-1.5 font-medium ${!praiseMix ? 'bg-[var(--accent)] text-white' : 'border border-slate-200 dark:border-slate-700'}`}>Eigener Text</button>
                  </div>
                  {!praiseMix && (
                    <>
                      <input value={praiseCustomBig} onChange={(e) => setPraiseCustomBig(e.target.value)} placeholder="Überschrift" className={inputCls} />
                      <input value={praiseCustomSub} onChange={(e) => setPraiseCustomSub(e.target.value)} placeholder="Kurzes Lob" className={inputCls} />
                    </>
                  )}
                </>
              )}

              {/* REWARD STAMPS */}
              {category === 'rewardStamps' && (
                <div className="grid grid-cols-2 gap-1.5">
                  <button onClick={() => setStampBadgeShape('round')} className={`rounded-lg py-1.5 font-medium ${stampBadgeShape === 'round' ? 'bg-[var(--accent)] text-white' : 'border border-slate-200 dark:border-slate-700'}`}>Rund (12×)</button>
                  <button onClick={() => setStampBadgeShape('badge')} className={`rounded-lg py-1.5 font-medium ${stampBadgeShape === 'badge' ? 'bg-[var(--accent)] text-white' : 'border border-slate-200 dark:border-slate-700'}`}>Eckig (12×)</button>
                </div>
              )}

              {/* BOARD CARDS — SELF-DESIGN + A4 QUER 2 ÜBEREINANDER + CUSTOM GRID */}
              {category === 'boardCards' && (
                <>
                  <div>
                    <label className="mb-1 block font-medium">Schnell-Layout</label>
                    <div className="grid grid-cols-2 gap-1.5">
                      <button
                        onClick={() => applyBoardLayoutPreset('landscape', 1, 2, 'xl')}
                        className={`rounded-lg py-1.5 text-[11px] font-semibold ${boardOrientation === 'landscape' && boardCols === 1 && boardRows === 2 ? 'bg-[var(--accent)] text-white' : 'border border-slate-200 dark:border-slate-700'}`}
                      >
                        2× übereinander (Quer)
                      </button>
                      <button
                        onClick={() => applyBoardLayoutPreset('landscape', 1, 1, 'xl')}
                        className={`rounded-lg py-1.5 text-[11px] font-semibold ${boardOrientation === 'landscape' && boardCols === 1 && boardRows === 1 ? 'bg-[var(--accent)] text-white' : 'border border-slate-200 dark:border-slate-700'}`}
                      >
                        1× riesig (Quer)
                      </button>
                      <button
                        onClick={() => applyBoardLayoutPreset('landscape', 2, 2, 'lg')}
                        className={`rounded-lg py-1.5 text-[11px] font-semibold ${boardOrientation === 'landscape' && boardCols === 2 && boardRows === 2 ? 'bg-[var(--accent)] text-white' : 'border border-slate-200 dark:border-slate-700'}`}
                      >
                        4× (2×2 Quer)
                      </button>
                      <button
                        onClick={() => applyBoardLayoutPreset('portrait', 2, 4, 'md')}
                        className={`rounded-lg py-1.5 text-[11px] font-semibold ${boardOrientation === 'portrait' && boardCols === 2 && boardRows === 4 ? 'bg-[var(--accent)] text-white' : 'border border-slate-200 dark:border-slate-700'}`}
                      >
                        8× (Hochformat)
                      </button>
                      <button
                        onClick={() => applyBoardLayoutPreset('portrait', 2, 3, 'lg')}
                        className={`rounded-lg py-1.5 text-[11px] font-semibold ${boardOrientation === 'portrait' && boardCols === 2 && boardRows === 3 ? 'bg-[var(--accent)] text-white' : 'border border-slate-200 dark:border-slate-700'}`}
                      >
                        6× groß (Hoch)
                      </button>
                      <button
                        onClick={() => applyBoardLayoutPreset('portrait', 2, 6, 'sm')}
                        className={`rounded-lg py-1.5 text-[11px] font-semibold ${boardOrientation === 'portrait' && boardCols === 2 && boardRows === 6 ? 'bg-[var(--accent)] text-white' : 'border border-slate-200 dark:border-slate-700'}`}
                      >
                        12× kompakt (Hoch)
                      </button>
                    </div>
                  </div>

                  {/* Custom Orientation + Grid */}
                  <div className="grid grid-cols-3 gap-1.5">
                    <button
                      onClick={() => setBoardOrientation(boardOrientation === 'landscape' ? 'portrait' : 'landscape')}
                      className="rounded-lg border border-slate-200 py-1.5 font-medium dark:border-slate-700"
                    >
                      {boardOrientation === 'landscape' ? 'Quer' : 'Hoch'}
                    </button>
                    <label className="flex items-center justify-center gap-1 rounded-lg border border-slate-200 px-1.5 py-1 dark:border-slate-700">
                      <span className="text-[10px] text-slate-500">Sp:</span>
                      <select value={boardCols} onChange={(e) => setBoardCols(Number(e.target.value))} className="bg-transparent font-semibold outline-none">
                        {[1, 2, 3, 4].map((n) => <option key={n} value={n}>{n}</option>)}
                      </select>
                    </label>
                    <label className="flex items-center justify-center gap-1 rounded-lg border border-slate-200 px-1.5 py-1 dark:border-slate-700">
                      <span className="text-[10px] text-slate-500">Rh:</span>
                      <select value={boardRows} onChange={(e) => setBoardRows(Number(e.target.value))} className="bg-transparent font-semibold outline-none">
                        {[1, 2, 3, 4, 5, 6].map((n) => <option key={n} value={n}>{n}</option>)}
                      </select>
                    </label>
                  </div>

                  <div className="grid grid-cols-3 gap-1.5">
                    <select value={boardFontSize} onChange={(e) => setBoardFontSize(e.target.value as 'sm' | 'md' | 'lg' | 'xl')} className={inputCls}>
                      <option value="sm">Schrift: Klein</option>
                      <option value="md">Schrift: Mittel</option>
                      <option value="lg">Schrift: Groß</option>
                      <option value="xl">Schrift: Riesig</option>
                    </select>
                    <select value={boardBorder} onChange={(e) => setBoardBorder(e.target.value as 'dashed' | 'solid' | 'none')} className={inputCls}>
                      <option value="dashed">Gestrichelt</option>
                      <option value="solid">Durchgezogen</option>
                      <option value="none">Ohne Rahmen</option>
                    </select>
                    <select value={boardAlign} onChange={(e) => setBoardAlign(e.target.value as 'left' | 'center')} className={inputCls}>
                      <option value="center">Zentriert</option>
                      <option value="left">Linksbündig</option>
                    </select>
                  </div>

                  <div className="grid grid-cols-2 gap-1.5 text-[11px]">
                    <label className="flex items-center gap-1.5"><input type="checkbox" checked={boardShowIcon} onChange={(e) => setBoardShowIcon(e.target.checked)} className="accent-[var(--accent)]" /> Icons zeigen</label>
                    <label className="flex items-center gap-1.5"><input type="checkbox" checked={boardShowHeader} onChange={(e) => setBoardShowHeader(e.target.checked)} className="accent-[var(--accent)]" /> Kopfzeile</label>
                    <label className="flex items-center gap-1.5"><input type="checkbox" checked={boardShowCutNote} onChange={(e) => setBoardShowCutNote(e.target.checked)} className="accent-[var(--accent)]" /> Laminier-Hinweis</label>
                    <label className="flex items-center gap-1.5"><input type="checkbox" checked={boardPackAll} onChange={(e) => setBoardPackAll(e.target.checked)} className="accent-[var(--accent)]" /> Alle 3 Sets drucken</label>
                  </div>

                  {boardShowHeader && (
                    <input value={boardHeaderText} onChange={(e) => setBoardHeaderText(e.target.value)} placeholder="Kopfzeilentext" className={inputCls} />
                  )}

                  {!boardPackAll && (
                    <>
                      <div className="flex flex-wrap gap-1">
                        {BOARD_CARD_SETS.map((s) => (
                          <button
                            key={s.id}
                            type="button"
                            onClick={() => setBoardItems(makeBoardItemsFromSet(s.id))}
                            className="rounded-md border border-slate-200 px-2 py-1 text-[10px] font-medium hover:border-[var(--accent)] hover:text-[var(--accent)] dark:border-slate-700"
                          >
                            Set laden: {s.label.split(' ')[0]}
                          </button>
                        ))}
                      </div>

                      <div className="space-y-1.5">
                        <div className="flex items-center justify-between">
                          <span className="font-semibold">Karten bearbeiten ({boardItems.length})</span>
                          <button
                            type="button"
                            onClick={() =>
                              setBoardItems((prev) => [
                                ...prev,
                                { id: `bc-${Date.now()}`, label: 'Neue Karte', sub: '', iconKey: 'star' },
                              ])
                            }
                            className="inline-flex items-center gap-1 rounded-md bg-[var(--accent)] px-2 py-0.5 text-[10px] font-semibold text-white"
                          >
                            <Plus className="h-3 w-3" /> Karte
                          </button>
                        </div>
                        <div className="max-h-56 space-y-1.5 overflow-y-auto pr-1">
                          {boardItems.map((item, idx) => (
                            <div key={item.id} className="rounded-lg border border-slate-200 bg-slate-50 p-2 space-y-1 dark:border-slate-700 dark:bg-slate-900/60">
                              <div className="flex items-center gap-1">
                                <input value={item.label} onChange={(e) => updateBoardItem(item.id, { label: e.target.value })} placeholder="Titel" className={inputCls} />
                                <button type="button" onClick={() => moveBoardItem(idx, -1)} className="rounded p-1 text-slate-400 hover:text-slate-800"><ArrowUp className="h-3 w-3" /></button>
                                <button type="button" onClick={() => moveBoardItem(idx, 1)} className="rounded p-1 text-slate-400 hover:text-slate-800"><ArrowDown className="h-3 w-3" /></button>
                                <button type="button" onClick={() => setBoardItems((prev) => prev.filter((x) => x.id !== item.id))} className="rounded p-1 text-slate-400 hover:text-red-500"><Trash2 className="h-3 w-3" /></button>
                              </div>
                              <div className="grid grid-cols-2 gap-1">
                                <input value={item.sub} onChange={(e) => updateBoardItem(item.id, { sub: e.target.value })} placeholder="Untertitel (optional)" className={inputCls} />
                                <select value={item.iconKey} onChange={(e) => updateBoardItem(item.id, { iconKey: e.target.value })} className={inputCls}>
                                  {PRINT_ICON_OPTIONS.map((ic) => <option key={ic.id} value={ic.id}>{ic.label}</option>)}
                                </select>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    </>
                  )}
                </>
              )}

              {/* ROOM SIGNS — FULLY CUSTOMIZABLE */}
              {category === 'roomSigns' && (
                <>
                  <div>
                    <label className="mb-1 block font-medium">Schnellvorlagen</label>
                    <div className="flex flex-wrap gap-1">
                      {ROOM_PRESETS.map((p) => (
                        <button
                          key={p.code}
                          onClick={() => {
                            setRoomCode(p.code);
                            setRoomTitle(p.label);
                            setRoomSub(p.sub);
                            setRoomIcon(p.icon);
                          }}
                          className="rounded-md border border-slate-200 px-2 py-1 text-[10px] hover:border-[var(--accent)] hover:text-[var(--accent)] dark:border-slate-700"
                        >
                          {p.code}
                        </button>
                      ))}
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-1.5">
                    {([
                      { id: 'banner', label: 'Balken-Klassik' },
                      { id: 'solid', label: 'Vollflächig' },
                      { id: 'minimal', label: 'Minimal Rahmen' },
                      { id: 'stripe', label: 'Seitenstreifen' },
                    ] as const).map((st) => (
                      <button key={st.id} onClick={() => setRoomStyle(st.id)} className={`rounded-lg py-1.5 text-[11px] font-medium ${roomStyle === st.id ? 'bg-[var(--accent)] text-white' : 'border border-slate-200 dark:border-slate-700'}`}>{st.label}</button>
                    ))}
                  </div>
                  <div className="grid grid-cols-3 gap-1.5">
                    {([1, 2, 4] as const).map((n) => (
                      <button key={n} onClick={() => setRoomPerPage(n)} className={`rounded-lg py-1.5 text-[11px] font-medium ${roomPerPage === n ? 'bg-[var(--accent)] text-white' : 'border border-slate-200 dark:border-slate-700'}`}>{n}× / A4</button>
                    ))}
                  </div>
                  <div className="grid grid-cols-3 gap-1.5">
                    <button onClick={() => setRoomOrientation(roomOrientation === 'landscape' ? 'portrait' : 'landscape')} className="rounded-lg border border-slate-200 py-1.5 text-[11px] font-medium dark:border-slate-700">{roomOrientation === 'landscape' ? 'A4 Quer' : 'A4 Hoch'}</button>
                    <select value={roomBorderStyle} onChange={(e) => setRoomBorderStyle(e.target.value as 'solid' | 'dashed' | 'double')} className={inputCls}>
                      <option value="solid">Linie</option>
                      <option value="dashed">Gestrichelt</option>
                      <option value="double">Doppelt</option>
                    </select>
                    <select value={roomFontScale} onChange={(e) => setRoomFontScale(e.target.value as 'normal' | 'large' | 'huge')} className={inputCls}>
                      <option value="normal">Normal</option>
                      <option value="large">Groß</option>
                      <option value="huge">Riesig</option>
                    </select>
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className="mb-1 block font-medium">Raumnummer</label>
                      <input value={roomCode} onChange={(e) => setRoomCode(e.target.value)} className={inputCls} />
                    </div>
                    <div>
                      <label className="mb-1 block font-medium">Symbol</label>
                      <select value={roomIcon} onChange={(e) => setRoomIcon(e.target.value)} className={inputCls}>
                        {PRINT_ICON_OPTIONS.map((ic) => <option key={ic.id} value={ic.id}>{ic.label}</option>)}
                      </select>
                    </div>
                  </div>
                  <div>
                    <label className="mb-1 block font-medium">Raumbezeichnung</label>
                    <input value={roomTitle} onChange={(e) => setRoomTitle(e.target.value)} className={inputCls} />
                  </div>
                  <div>
                    <label className="mb-1 block font-medium">Etage / Gebäude</label>
                    <input value={roomSub} onChange={(e) => setRoomSub(e.target.value)} className={inputCls} />
                  </div>
                  <div>
                    <label className="mb-1 block font-medium">Zusatzzeile (Lehrkraft / Motto)</label>
                    <input value={roomTeacherLine} onChange={(e) => setRoomTeacherLine(e.target.value)} className={inputCls} />
                  </div>
                  <div>
                    <label className="mb-1 block font-medium">Hinweis-Schildchen (optional)</label>
                    <input value={roomNoteLine} onChange={(e) => setRoomNoteLine(e.target.value)} placeholder="z. B. Bitte anklopfen!" className={inputCls} />
                  </div>
                  <div>
                    <label className="mb-1 block font-medium">Fußzeile</label>
                    <input value={roomFooterText} onChange={(e) => setRoomFooterText(e.target.value)} className={inputCls} />
                  </div>
                </>
              )}

              {/* STATION SIGNS */}
              {category === 'stationSigns' && (
                <div>
                  <label className="mb-1 block font-medium">4 Schilder (eine Zeile pro Schild)</label>
                  <textarea rows={4} value={stationTitles} onChange={(e) => setStationTitles(e.target.value)} className={inputCls} />
                </div>
              )}

              {/* FOLDER COVERS (ORDNER-DECKBLÄTTER) */}
              {category === 'folderCovers' && (
                <>
                  <div>
                    <label className="mb-1 block font-medium">Design-Stil</label>
                    <div className="grid grid-cols-2 gap-1.5">
                      {([
                        { id: 'geometric', label: 'Geometrisch' },
                        { id: 'editorial', label: 'Clean Editorial' },
                        { id: 'pastel', label: 'Kreativ Pastell' },
                        { id: 'grid', label: 'Karo / Modern' },
                        { id: 'classic', label: 'Klassik Rahmen' },
                      ] as const).map((st) => (
                        <button key={st.id} onClick={() => setCoverStyle(st.id)} className={`rounded-lg py-1.5 text-[11px] font-medium ${coverStyle === st.id ? 'bg-[var(--accent)] text-white' : 'border border-slate-200 dark:border-slate-700'}`}>{st.label}</button>
                      ))}
                    </div>
                  </div>
                  <div>
                    <label className="mb-1 block font-medium">Fach-Schnellwahl</label>
                    <div className="flex flex-wrap gap-1">
                      {SUBJECT_COVER_PRESETS.map((p) => (
                        <button
                          key={p.name}
                          type="button"
                          onClick={() => {
                            setCoverBatchSubjects([]);
                            setCoverSubject(p.name);
                            setCoverSubtitle(p.sub);
                            setCoverIcon(p.icon);
                            setAccentColor(p.color);
                          }}
                          className={`rounded-md border px-2 py-0.5 text-[10px] font-medium transition-colors ${coverSubject === p.name && coverBatchSubjects.length === 0 ? 'border-slate-900 bg-slate-900 text-white dark:border-white dark:bg-white dark:text-slate-900' : 'border-slate-200 hover:border-[var(--accent)] dark:border-slate-700'}`}
                        >
                          {p.name.split(' /')[0]}
                        </button>
                      ))}
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className="mb-1 block font-medium">Fach / Haupttitel</label>
                      <input value={coverSubject} onChange={(e) => setCoverSubject(e.target.value)} className={inputCls} />
                    </div>
                    <div>
                      <label className="mb-1 block font-medium">Icon</label>
                      <select value={coverIcon} onChange={(e) => setCoverIcon(e.target.value)} className={inputCls}>
                        {PRINT_ICON_OPTIONS.map((ic) => <option key={ic.id} value={ic.id}>{ic.label}</option>)}
                      </select>
                    </div>
                  </div>
                  <div>
                    <label className="mb-1 block font-medium">Kopf-Schlagwort</label>
                    <input value={coverKicker} onChange={(e) => setCoverKicker(e.target.value)} placeholder="z. B. MEIN ORDNER / HEFTER" className={inputCls} />
                  </div>
                  <div>
                    <label className="mb-1 block font-medium">Untertitel</label>
                    <input value={coverSubtitle} onChange={(e) => setCoverSubtitle(e.target.value)} className={inputCls} />
                  </div>
                  <div>
                    <label className="mb-1 block font-medium">Schülername (leer = Linie)</label>
                    <input value={coverStudentName} onChange={(e) => setCoverStudentName(e.target.value)} className={inputCls} />
                  </div>
                  <div>
                    <label className="mb-1 block font-medium">Zusatzhinweis unten (optional)</label>
                    <input value={coverExtraNote} onChange={(e) => setCoverExtraNote(e.target.value)} placeholder="z. B. Bitte immer sauber abheften!" className={inputCls} />
                  </div>
                  <div className="space-y-1 text-[11px]">
                    <label className="flex items-center gap-2"><input type="checkbox" checked={coverPunchMargin} onChange={(e) => setCoverPunchMargin(e.target.checked)} className="accent-[var(--accent)]" /> Lochrand links beachten (Ordner-Abheftung)</label>
                    <label className="flex items-center gap-2"><input type="checkbox" checked={coverShowStudentBox} onChange={(e) => setCoverShowStudentBox(e.target.checked)} className="accent-[var(--accent)]" /> Namensfeld anzeigen</label>
                    <label className="flex items-center gap-2"><input type="checkbox" checked={coverShowSchoolHeader} onChange={(e) => setCoverShowSchoolHeader(e.target.checked)} className="accent-[var(--accent)]" /> Schulname oben anzeigen</label>
                  </div>

                  {/* Multi-subject batch print */}
                  <div className="space-y-1.5 rounded-xl border border-slate-200 bg-slate-50 p-2.5 dark:border-slate-700 dark:bg-slate-900/60">
                    <div className="flex items-center justify-between text-[11px]">
                      <span className="font-semibold">Satz drucken ({coverBatchSubjects.length} Fächer)</span>
                      {coverBatchSubjects.length > 0 && (
                        <button type="button" onClick={() => setCoverBatchSubjects([])} className="text-red-500 hover:underline">Zurücksetzen</button>
                      )}
                    </div>
                    <div className="flex flex-wrap gap-1">
                      {SUBJECT_COVER_PRESETS.slice(0, 10).map((p) => {
                        const sel = coverBatchSubjects.includes(p.name);
                        return (
                          <button
                            key={p.name}
                            type="button"
                            onClick={() =>
                              setCoverBatchSubjects((prev) =>
                                prev.includes(p.name) ? prev.filter((x) => x !== p.name) : [...prev, p.name]
                              )
                            }
                            className={`rounded px-1.5 py-0.5 text-[10px] font-medium ${sel ? 'bg-[var(--accent)] text-white' : 'bg-white border border-slate-200 dark:bg-slate-800 dark:border-slate-700'}`}
                          >
                            {sel ? '✓ ' : '+ '}{p.name.split(' /')[0]}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </>
              )}

              {/* TABLE OF CONTENTS (INHALTSVERZEICHNIS) */}
              {category === 'tableOfContents' && (
                <>
                  <div className="grid grid-cols-3 gap-1.5">
                    {([
                      { id: 'modern', label: 'Modern' },
                      { id: 'classic', label: 'Klassik' },
                      { id: 'minimal', label: 'Minimal' },
                    ] as const).map((st) => (
                      <button key={st.id} onClick={() => setTocStyle(st.id)} className={`rounded-lg py-1.5 font-medium ${tocStyle === st.id ? 'bg-[var(--accent)] text-white' : 'border border-slate-200 dark:border-slate-700'}`}>{st.label}</button>
                    ))}
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className="mb-1 block font-medium">Überschrift</label>
                      <input value={tocTitle} onChange={(e) => setTocTitle(e.target.value)} className={inputCls} />
                    </div>
                    <div>
                      <label className="mb-1 block font-medium">Fach</label>
                      <input value={tocSubject} onChange={(e) => setTocSubject(e.target.value)} className={inputCls} />
                    </div>
                  </div>
                  <div>
                    <label className="mb-1 block font-medium">Untertitel</label>
                    <input value={tocSubtitle} onChange={(e) => setTocSubtitle(e.target.value)} className={inputCls} />
                  </div>
                  <div>
                    <label className="mb-1 flex justify-between font-medium"><span>Anzahl Zeilen</span><span className="font-mono-tabular">{tocRowCount}</span></label>
                    <input type="range" min={10} max={30} value={tocRowCount} onChange={(e) => setTocRowCount(Number(e.target.value))} className="w-full accent-[var(--accent)]" />
                  </div>
                  <div className="grid grid-cols-2 gap-1.5 text-[11px]">
                    <label className="flex items-center gap-1.5"><input type="checkbox" checked={tocShowNo} onChange={(e) => setTocShowNo(e.target.checked)} className="accent-[var(--accent)]" /> Nr.-Spalte</label>
                    <label className="flex items-center gap-1.5"><input type="checkbox" checked={tocShowDate} onChange={(e) => setTocShowDate(e.target.checked)} className="accent-[var(--accent)]" /> Datum</label>
                    <label className="flex items-center gap-1.5"><input type="checkbox" checked={tocShowKind} onChange={(e) => setTocShowKind(e.target.checked)} className="accent-[var(--accent)]" /> Art (AB/Test)</label>
                    <label className="flex items-center gap-1.5"><input type="checkbox" checked={tocShowPage} onChange={(e) => setTocShowPage(e.target.checked)} className="accent-[var(--accent)]" /> Seite</label>
                    <label className="flex items-center gap-1.5"><input type="checkbox" checked={tocShowDone} onChange={(e) => setTocShowDone(e.target.checked)} className="accent-[var(--accent)]" /> Häkchen ✓</label>
                    <label className="flex items-center gap-1.5"><input type="checkbox" checked={tocPunchMargin} onChange={(e) => setTocPunchMargin(e.target.checked)} className="accent-[var(--accent)]" /> Lochrand links</label>
                  </div>
                  <label className="flex items-center gap-2 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-2 text-[11px] font-semibold dark:border-slate-700 dark:bg-slate-900">
                    <input type="checkbox" checked={tocIncludeCover} onChange={(e) => setTocIncludeCover(e.target.checked)} className="accent-[var(--accent)]" />
                    Passendes Deckblatt direkt davor drucken (2 Seiten)
                  </label>

                  {/* Optional prefilled rows */}
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between">
                      <span className="font-semibold">Einträge vorausfüllen ({tocRows.length})</span>
                      <button
                        type="button"
                        onClick={() =>
                          setTocRows((prev) => [...prev, { date: '', title: '', kind: 'AB', page: String(prev.length + 1) }])
                        }
                        className="inline-flex items-center gap-1 rounded-md bg-[var(--accent)] px-2 py-0.5 text-[10px] font-semibold text-white"
                      >
                        <Plus className="h-3 w-3" /> Zeile
                      </button>
                    </div>
                    {tocRows.length === 0 ? (
                      <p className="text-[11px] text-slate-500">Leer lassen = Blanko-Inhaltsverzeichnis zum Ausfüllen per Hand.</p>
                    ) : (
                      <div className="max-h-48 space-y-1.5 overflow-y-auto pr-1">
                        {tocRows.map((row, idx) => (
                          <div key={idx} className="space-y-1 rounded-lg border border-slate-200 bg-slate-50 p-2 dark:border-slate-700 dark:bg-slate-900/60">
                            <div className="flex items-center gap-1">
                              <input value={row.title} onChange={(e) => setTocRows((prev) => prev.map((r, i) => (i === idx ? { ...r, title: e.target.value } : r)))} placeholder="Thema / Blatt" className={inputCls} />
                              <button type="button" onClick={() => setTocRows((prev) => prev.filter((_, i) => i !== idx))} className="rounded p-1 text-slate-400 hover:text-red-500"><Trash2 className="h-3 w-3" /></button>
                            </div>
                            <div className="grid grid-cols-3 gap-1">
                              <input value={row.date} onChange={(e) => setTocRows((prev) => prev.map((r, i) => (i === idx ? { ...r, date: e.target.value } : r)))} placeholder="Datum" className={inputCls} />
                              <input value={row.kind} onChange={(e) => setTocRows((prev) => prev.map((r, i) => (i === idx ? { ...r, kind: e.target.value } : r)))} placeholder="Art" className={inputCls} />
                              <input value={row.page} onChange={(e) => setTocRows((prev) => prev.map((r, i) => (i === idx ? { ...r, page: e.target.value } : r)))} placeholder="S." className={inputCls} />
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </>
              )}

              {/* BOOKMARKS (LESEZEICHEN) */}
              {category === 'bookmarks' && (
                <>
                  <div>
                    <label className="mb-1 block font-medium">Vorlagen-Set laden</label>
                    <div className="grid grid-cols-1 gap-1.5">
                      {BOOKMARK_PRESETS.map((preset) => (
                        <button
                          key={preset.id}
                          type="button"
                          onClick={() => {
                            setBmPresetId(preset.id);
                            setBmItems(preset.items.map((x) => ({ ...x, tips: [...x.tips] })));
                          }}
                          className={`rounded-lg px-2.5 py-1.5 text-left text-[11px] font-medium ${
                            bmPresetId === preset.id
                              ? 'bg-[var(--accent)] text-white'
                              : 'border border-slate-200 hover:bg-slate-50 dark:border-slate-700 dark:hover:bg-slate-800'
                          }`}
                        >
                          {preset.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div>
                    <label className="mb-1 block font-medium">Design-Stil</label>
                    <div className="grid grid-cols-2 gap-1.5">
                      {([
                        { id: 'ribbon', label: 'Band / Farbkopf' },
                        { id: 'pastel', label: 'Pastell / Weich' },
                        { id: 'editorial', label: 'Klar / Modern' },
                        { id: 'grid', label: 'Kariert / Notiz' },
                      ] as const).map((st) => (
                        <button
                          key={st.id}
                          type="button"
                          onClick={() => setBmStyle(st.id)}
                          className={`rounded-lg py-1.5 text-[11px] font-medium ${
                            bmStyle === st.id
                              ? 'bg-[var(--accent)] text-white'
                              : 'border border-slate-200 dark:border-slate-700'
                          }`}
                        >
                          {st.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div>
                    <label className="mb-1 block font-medium">Anzahl pro A4-Querformat</label>
                    <div className="grid grid-cols-3 gap-1.5">
                      {([
                        { n: 3, label: '3× breit' },
                        { n: 4, label: '4× klassik' },
                        { n: 5, label: '5× schlank' },
                      ] as const).map((opt) => (
                        <button
                          key={opt.n}
                          type="button"
                          onClick={() => setBmCountPerSheet(opt.n)}
                          className={`rounded-lg py-1.5 text-[11px] font-medium ${
                            bmCountPerSheet === opt.n
                              ? 'bg-[var(--accent)] text-white'
                              : 'border border-slate-200 dark:border-slate-700'
                          }`}
                        >
                          {opt.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-1.5 text-[11px]">
                    <label className="flex items-center gap-1.5">
                      <input type="checkbox" checked={bmShowHole} onChange={(e) => setBmShowHole(e.target.checked)} className="accent-[var(--accent)]" />
                      Loch-Markierung
                    </label>
                    <label className="flex items-center gap-1.5">
                      <input type="checkbox" checked={bmShowCutLines} onChange={(e) => setBmShowCutLines(e.target.checked)} className="accent-[var(--accent)]" />
                      Schnittlinien
                    </label>
                    <label className="flex items-center gap-1.5">
                      <input type="checkbox" checked={bmShowRuler} onChange={(e) => setBmShowRuler(e.target.checked)} className="accent-[var(--accent)]" />
                      cm-Lineal links
                    </label>
                    <label className="flex items-center gap-1.5">
                      <input type="checkbox" checked={bmShowNameLine} onChange={(e) => setBmShowNameLine(e.target.checked)} className="accent-[var(--accent)]" />
                      Name-Feld unten
                    </label>
                    <label className="col-span-2 flex items-center gap-1.5">
                      <input type="checkbox" checked={bmUseSingleColor} onChange={(e) => setBmUseSingleColor(e.target.checked)} className="accent-[var(--accent)]" />
                      Einheitliche Akzentfarbe statt Einzelfarben
                    </label>
                  </div>

                  <label className="flex items-center gap-2 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-2 text-[11px] font-semibold dark:border-slate-700 dark:bg-slate-900">
                    <input type="checkbox" checked={bmIncludeBack} onChange={(e) => setBmIncludeBack(e.target.checked)} className="accent-[var(--accent)]" />
                    Rückseite mit Lese-Tracker (2 Seiten, gespiegelt)
                  </label>

                  {/* Editable bookmark items */}
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between">
                      <span className="font-semibold">Lesezeichen bearbeiten ({bmItems.length})</span>
                      <button
                        type="button"
                        onClick={() => {
                          setBmPresetId('custom');
                          setBmItems((prev) => [
                            ...prev,
                            {
                              kicker: 'TIPP',
                              title: 'Neues Lesezeichen',
                              subtitle: 'Kurzer Untertitel',
                              tips: ['Erster Punkt', 'Zweiter Punkt'],
                              footer: 'Viel Erfolg!',
                              icon: 'star',
                              color: accentColor,
                            },
                          ]);
                        }}
                        className="inline-flex items-center gap-1 rounded-md bg-[var(--accent)] px-2 py-0.5 text-[10px] font-semibold text-white"
                      >
                        <Plus className="h-3 w-3" /> Neu
                      </button>
                    </div>
                    <div className="max-h-72 space-y-2 overflow-y-auto pr-1">
                      {bmItems.map((item, idx) => (
                        <div key={idx} className="space-y-1.5 rounded-lg border border-slate-200 bg-slate-50 p-2 dark:border-slate-700 dark:bg-slate-900/60">
                          <div className="flex items-center justify-between gap-1">
                            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500">Karte {idx + 1}</span>
                            <div className="flex items-center gap-0.5">
                              <input
                                type="color"
                                value={item.color}
                                onChange={(e) => {
                                  setBmPresetId('custom');
                                  setBmItems((prev) => prev.map((b, i) => (i === idx ? { ...b, color: e.target.value } : b)));
                                }}
                                title="Farbe wählen"
                                className="h-5 w-5 cursor-pointer rounded border border-slate-300 bg-transparent p-0"
                              />
                              <button
                                type="button"
                                disabled={idx === 0}
                                onClick={() =>
                                  setBmItems((prev) => {
                                    const copy = [...prev];
                                    [copy[idx - 1], copy[idx]] = [copy[idx], copy[idx - 1]];
                                    return copy;
                                  })
                                }
                                className="rounded p-0.5 text-slate-400 hover:text-slate-700 disabled:opacity-30"
                              >
                                <ArrowUp className="h-3 w-3" />
                              </button>
                              <button
                                type="button"
                                disabled={idx === bmItems.length - 1}
                                onClick={() =>
                                  setBmItems((prev) => {
                                    const copy = [...prev];
                                    [copy[idx + 1], copy[idx]] = [copy[idx], copy[idx + 1]];
                                    return copy;
                                  })
                                }
                                className="rounded p-0.5 text-slate-400 hover:text-slate-700 disabled:opacity-30"
                              >
                                <ArrowDown className="h-3 w-3" />
                              </button>
                              <button
                                type="button"
                                disabled={bmItems.length <= 1}
                                onClick={() => {
                                  setBmPresetId('custom');
                                  setBmItems((prev) => prev.filter((_, i) => i !== idx));
                                }}
                                className="rounded p-0.5 text-slate-400 hover:text-red-500 disabled:opacity-30"
                              >
                                <Trash2 className="h-3 w-3" />
                              </button>
                            </div>
                          </div>
                          <div className="grid grid-cols-2 gap-1">
                            <input
                              value={item.kicker}
                              onChange={(e) => {
                                setBmPresetId('custom');
                                setBmItems((prev) => prev.map((b, i) => (i === idx ? { ...b, kicker: e.target.value } : b)));
                              }}
                              placeholder="Kicker"
                              className={inputCls}
                            />
                            <select
                              value={item.icon}
                              onChange={(e) => {
                                setBmPresetId('custom');
                                setBmItems((prev) => prev.map((b, i) => (i === idx ? { ...b, icon: e.target.value } : b)));
                              }}
                              className={inputCls}
                            >
                              {PRINT_ICON_OPTIONS.map((ic) => (
                                <option key={ic.id} value={ic.id}>{ic.label}</option>
                              ))}
                            </select>
                          </div>
                          <input
                            value={item.title}
                            onChange={(e) => {
                              setBmPresetId('custom');
                              setBmItems((prev) => prev.map((b, i) => (i === idx ? { ...b, title: e.target.value } : b)));
                            }}
                            placeholder="Titel"
                            className={inputCls}
                          />
                          <input
                            value={item.subtitle}
                            onChange={(e) => {
                              setBmPresetId('custom');
                              setBmItems((prev) => prev.map((b, i) => (i === idx ? { ...b, subtitle: e.target.value } : b)));
                            }}
                            placeholder="Untertitel"
                            className={inputCls}
                          />
                          <textarea
                            rows={3}
                            value={item.tips.join('\n')}
                            onChange={(e) => {
                              setBmPresetId('custom');
                              const lines = e.target.value.split('\n');
                              setBmItems((prev) => prev.map((b, i) => (i === idx ? { ...b, tips: lines } : b)));
                            }}
                            placeholder="Tipps / Merksätze (eine Zeile pro Punkt)"
                            className={inputCls}
                          />
                          <input
                            value={item.footer}
                            onChange={(e) => {
                              setBmPresetId('custom');
                              setBmItems((prev) => prev.map((b, i) => (i === idx ? { ...b, footer: e.target.value } : b)));
                            }}
                            placeholder="Fußtext unten"
                            className={inputCls}
                          />
                        </div>
                      ))}
                    </div>
                  </div>
                </>
              )}

              {/* CLASS LISTS & FORMS */}
              {category === 'classLists' && (
                <>
                  <div>
                    <label className="mb-1 block font-medium">Listen-Vorlage</label>
                    <select
                      value={clTemplateId}
                      onChange={(e) => applyClassListTemplate(e.target.value as ClassListTemplateId)}
                      className={inputCls}
                    >
                      {CLASS_LIST_TEMPLATES.map((tpl) => (
                        <option key={tpl.id} value={tpl.id}>
                          {tpl.label}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="mb-1 block font-medium">Schülerdaten-Quelle</label>
                    <div className="grid grid-cols-3 gap-1">
                      <button
                        type="button"
                        disabled={classes.length === 0}
                        onClick={() => setClSourceMode('class')}
                        className={`rounded-lg py-1.5 text-[11px] font-medium disabled:opacity-40 ${
                          clSourceMode === 'class'
                            ? 'bg-[var(--accent)] text-white'
                            : 'border border-slate-200 dark:border-slate-700'
                        }`}
                      >
                        Meine Klasse
                      </button>
                      <button
                        type="button"
                        onClick={() => setClSourceMode('custom')}
                        className={`rounded-lg py-1.5 text-[11px] font-medium ${
                          clSourceMode === 'custom'
                            ? 'bg-[var(--accent)] text-white'
                            : 'border border-slate-200 dark:border-slate-700'
                        }`}
                      >
                        Eigene Namen
                      </button>
                      <button
                        type="button"
                        onClick={() => setClSourceMode('blank')}
                        className={`rounded-lg py-1.5 text-[11px] font-medium ${
                          clSourceMode === 'blank'
                            ? 'bg-[var(--accent)] text-white'
                            : 'border border-slate-200 dark:border-slate-700'
                        }`}
                      >
                        Blanko
                      </button>
                    </div>
                  </div>

                  {clSourceMode === 'class' && classes.length > 0 && (
                    <div>
                      <label className="mb-1 block font-medium">Klasse wählen</label>
                      <select
                        value={clSelectedClassId}
                        onChange={(e) => setClSelectedClassId(e.target.value)}
                        className={inputCls}
                      >
                        {classes.map((c) => {
                          const cnt = students.filter((s) => s.classId === c.id).length;
                          return (
                            <option key={c.id} value={c.id}>
                              {c.name} ({cnt} Schüler)
                            </option>
                          );
                        })}
                      </select>
                    </div>
                  )}

                  {clSourceMode === 'custom' && (
                    <div>
                      <label className="mb-1 block font-medium">
                        Namen (eine Zeile pro Person, z. B. „Nachname, Vorname“)
                      </label>
                      <textarea
                        rows={5}
                        value={clCustomNamesText}
                        onChange={(e) => setClCustomNamesText(e.target.value)}
                        placeholder={'Müller, Lukas\nSchmidt, Lea\nWeber, Jonas'}
                        className={inputCls}
                      />
                    </div>
                  )}

                  {clSourceMode === 'blank' ? (
                    <div>
                      <label className="mb-1 block font-medium">Anzahl leere Zeilen</label>
                      <div className="grid grid-cols-4 gap-1">
                        {[20, 25, 28, 32].map((n) => (
                          <button
                            key={n}
                            type="button"
                            onClick={() => setClBlankTotalRows(n)}
                            className={`rounded-lg py-1.5 text-[11px] font-medium ${
                              clBlankTotalRows === n
                                ? 'bg-[var(--accent)] text-white'
                                : 'border border-slate-200 dark:border-slate-700'
                            }`}
                          >
                            {n}
                          </button>
                        ))}
                      </div>
                    </div>
                  ) : (
                    <div className="grid grid-cols-2 gap-1.5">
                      <div>
                        <label className="mb-1 block font-medium">Sortierung</label>
                        <select
                          value={clSortMode}
                          onChange={(e) =>
                            setClSortMode(e.target.value as 'original' | 'lastName' | 'firstName')
                          }
                          className={inputCls}
                        >
                          <option value="lastName">Nachname A–Z</option>
                          <option value="firstName">Vorname A–Z</option>
                          <option value="original">Reihenfolge behalten</option>
                        </select>
                      </div>
                      <div>
                        <label className="mb-1 block font-medium">Leere Zusatzzeilen</label>
                        <select
                          value={clBlankExtraRows}
                          onChange={(e) => setClBlankExtraRows(Number(e.target.value))}
                          className={inputCls}
                        >
                          {[0, 2, 4, 6].map((n) => (
                            <option key={n} value={n}>
                              +{n} Zeilen
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>
                  )}

                  <div>
                    <label className="mb-1 block font-medium">Ausrichtung</label>
                    <div className="grid grid-cols-2 gap-1.5">
                      <button
                        type="button"
                        onClick={() => setClLandscape(false)}
                        className={`rounded-lg py-1.5 font-medium ${
                          !clLandscape
                            ? 'bg-[var(--accent)] text-white'
                            : 'border border-slate-200 dark:border-slate-700'
                        }`}
                      >
                        A4 Hochformat
                      </button>
                      <button
                        type="button"
                        onClick={() => setClLandscape(true)}
                        className={`rounded-lg py-1.5 font-medium ${
                          clLandscape
                            ? 'bg-[var(--accent)] text-white'
                            : 'border border-slate-200 dark:border-slate-700'
                        }`}
                      >
                        A4 Querformat
                      </button>
                    </div>
                  </div>

                  <div>
                    <label className="mb-1 block font-medium">Titel</label>
                    <input
                      value={clTitle}
                      onChange={(e) => setClTitle(e.target.value)}
                      className={inputCls}
                    />
                  </div>
                  <div>
                    <label className="mb-1 block font-medium">Untertitel</label>
                    <input
                      value={clSubtitle}
                      onChange={(e) => setClSubtitle(e.target.value)}
                      className={inputCls}
                    />
                  </div>
                  <div>
                    <label className="mb-1 block font-medium">Spalten (mit Komma trennen)</label>
                    <textarea
                      rows={2}
                      value={clColumnsText}
                      onChange={(e) => setClColumnsText(e.target.value)}
                      className={inputCls}
                    />
                  </div>
                  <div>
                    <label className="mb-1 block font-medium">Legende / Hinweis (optional)</label>
                    <input
                      value={clLegend}
                      onChange={(e) => setClLegend(e.target.value)}
                      className={inputCls}
                    />
                  </div>

                  <div className="space-y-1.5 rounded-lg border border-slate-200 p-2.5 dark:border-slate-700">
                    <label className="flex items-center gap-2">
                      <input
                        type="checkbox"
                        checked={clPunchMargin}
                        onChange={(e) => setClPunchMargin(e.target.checked)}
                      />
                      Lochrand links freihalten
                    </label>
                    <label className="flex items-center gap-2">
                      <input
                        type="checkbox"
                        checked={clZebraRows}
                        onChange={(e) => setClZebraRows(e.target.checked)}
                      />
                      Zebrastreifen (besser lesbar)
                    </label>
                    <label className="flex items-center gap-2">
                      <input
                        type="checkbox"
                        checked={clShowRowNumbers}
                        onChange={(e) => setClShowRowNumbers(e.target.checked)}
                      />
                      Zeilennummern (1, 2, 3 …)
                    </label>
                    <label className="flex items-center gap-2">
                      <input
                        type="checkbox"
                        checked={clShowDateLine}
                        onChange={(e) => setClShowDateLine(e.target.checked)}
                      />
                      Datum-Feld oben anzeigen
                    </label>
                    <label className="flex items-center gap-2">
                      <input
                        type="checkbox"
                        checked={clIncludeSignature}
                        onChange={(e) => setClIncludeSignature(e.target.checked)}
                      />
                      Unterschriftszeile unten
                    </label>
                  </div>
                </>
              )}

              {/* NAME TENTS */}
              {category === 'nameTents' && (
                <>
                  <div className="grid grid-cols-2 gap-1.5">
                    <button onClick={() => setNameTentCount(2)} className={`rounded-lg py-1.5 font-medium ${nameTentCount === 2 ? 'bg-[var(--accent)] text-white' : 'border border-slate-200 dark:border-slate-700'}`}>2× groß</button>
                    <button onClick={() => setNameTentCount(3)} className={`rounded-lg py-1.5 font-medium ${nameTentCount === 3 ? 'bg-[var(--accent)] text-white' : 'border border-slate-200 dark:border-slate-700'}`}>3× kompakt</button>
                  </div>
                  <div>
                    <label className="mb-1 block font-medium">Namen (optional, sonst blanko zum Beschriften)</label>
                    <textarea rows={3} value={nameTentText} onChange={(e) => setNameTentText(e.target.value)} placeholder={'Anna\nBen\nClara'} className={inputCls} />
                  </div>
                </>
              )}

              {/* LABELS */}
              {category === 'labels' && (
                <div>
                  <label className="mb-1 block font-medium">Fächer (je Zeile ein Etikett, 8–10× pro A4)</label>
                  <textarea rows={6} value={labelSubjectsText} onChange={(e) => setLabelSubjectsText(e.target.value)} className={inputCls} />
                </div>
              )}
            </div>
          </div>

          {/* Live A4 Preview Pane */}
          <div className="flex flex-1 items-start justify-center overflow-auto bg-[#e9ecf2] p-6 dark:bg-[#0b0d12]">
            <div
              className={`w-full overflow-hidden rounded-lg bg-white p-3 shadow-xl ${
                printHtmlPayload.landscape ? 'max-w-[820px] aspect-[297/210]' : 'max-w-[580px] aspect-[210/297]'
              }`}
              style={{
                backgroundColor: effectiveFill || '#ffffff',
                border: inkSaver ? '1px solid #0f172a' : undefined,
              }}
            >
              <iframe
                title="Druckvorschau"
                srcDoc={`<!doctype html><html lang="de"><head><meta charset="utf-8"/><style>body{margin:0;padding:8px;font-family:"Plus Jakarta Sans",Inter,Arial,sans-serif;color:#0f172a;zoom:${printHtmlPayload.landscape ? '0.67' : '0.66'};}*{box-sizing:border-box;}</style></head><body>${printHtmlPayload.html}</body></html>`}
                className="h-full w-full border-0"
              />
            </div>
            <div className="hidden" aria-hidden="true" style={{ color: effectiveAccent }} />
          </div>
        </div>
        )}
      </div>
    </div>
  );
};
