import React, { useEffect, useMemo, useState } from 'react';
import {
  Printer,
  BookOpen,
  CalendarRange,
  ClipboardCheck,
  AlertCircle,
  BookCheck,
  Thermometer,
  Users,
  Droplets,
  Plus,
  Trash2,
  Files,
  LayoutGrid,
  Clock,
  FileSpreadsheet,
  PackageX,
  PhoneCall,
  Copy,
  Presentation,
  Compass,
  Smile,
  ListTodo,
  Check,
} from 'lucide-react';
import { SchoolClass, Student } from '../types/studio';
import { SUBJECT_CATEGORIES, SUBJECT_TOPIC_PACKS } from '../data/subjectTopicPacks';

type ClassbookTemplateId =
  | 'cover'
  | 'timetable'
  | 'seating'
  | 'week'
  | 'attendance'
  | 'entries'
  | 'lateAndMissing'
  | 'homework'
  | 'examsLog'
  | 'readingAndProjects'
  | 'groupWork'
  | 'tripsAndEvents'
  | 'reflectionAndGoals'
  | 'excuses'
  | 'parentContacts'
  | 'duties'
  | 'yearPlan';

interface YearPlanRow {
  id: string;
  month: string;
  task: string;
  category: string;
  dueDate: string;
  status: 'Offen' | 'In Arbeit' | 'Erledigt';
  note: string;
}

const LEGACY_ADMIN_CATEGORIES = new Set([
  'Orga',
  'Eltern',
  'Noten & Zeugnis',
  'Sicherheit',
  'Event',
  'Unterricht',
]);

const YEAR_PLAN_SUBJECT_OPTIONS = [
  'Mathematik',
  'Deutsch',
  'Englisch',
  'Biologie',
  'Physik',
  'Chemie',
  'Geschichte',
  'Geografie',
  'Wirtschaft',
  'Gemeinschaftskunde',
  'Kunst',
  'Musik',
  'Technik',
  'AES',
  'Sport',
  'Ethik / Religion',
  'Informatik',
  'Sonstiges',
];

const SCHOOL_YEAR_MONTHS = [
  'Aug / Sep',
  'September',
  'Oktober',
  'November',
  'Dezember',
  'Januar',
  'Februar',
  'März',
  'April',
  'Mai',
  'Juni',
  'Juli',
];

function buildSubjectYearPlanRows(subjectId: string): YearPlanRow[] {
  const packs = SUBJECT_TOPIC_PACKS.filter((p) => p.subject === subjectId);
  if (packs.length === 0) return [];
  return packs.map((pack, idx) => {
    const monthIdx = Math.min(
      SCHOOL_YEAR_MONTHS.length - 1,
      Math.floor((idx * SCHOOL_YEAR_MONTHS.length) / Math.max(1, packs.length))
    );
    return {
      id: `yp-${subjectId}-${Date.now()}-${idx}`,
      month: SCHOOL_YEAR_MONTHS[monthIdx],
      task: pack.title,
      category: pack.subject,
      dueDate: pack.gradeLevel,
      status: 'Offen',
      note: pack.subtitle,
    };
  });
}

interface ClassbookEntryRow {
  id: string;
  date: string;
  period: string;
  student: string;
  kind: 'Lob' | 'Hinweis' | 'Tadel' | 'Material' | 'Verspätung';
  text: string;
  measure: string;
  teacher: string;
}

interface ClassbookExcuseRow {
  id: string;
  date: string;
  student: string;
  periodRange: string;
  reason: string;
  status: 'Offen' | 'Entschuldigt' | 'Attest';
}

interface ClassbookWeekSlot {
  subject: string;
  topic: string;
  homework: string;
  missing: string;
  sign: string;
}

interface ClassbookDraft {
  className: string;
  room: string;
  schoolYear: string;
  teacherLine: string;
  deputyLine: string;
  weekLabel: string;
  monthLabel: string;
  subjectLabel: string;
  periodsPerDay: 6 | 8;
  attendanceCols: 10 | 16 | 22 | 31;
  blankRows: number;
  selectedClassId: string;
  useBlankTemplate: boolean;
  weekSlots: Record<string, ClassbookWeekSlot>;
  entries: ClassbookEntryRow[];
  excuses: ClassbookExcuseRow[];
  duties: { role: string; names: string; note: string }[];
  subjectTeachers: { subject: string; teacher: string; hours: string }[];
  emergencyNotes: string;
  seatingRows: number;
  seatingCols: number;
  seatingDeskType: 'single' | 'double';
  seatingAutoFill: boolean;
  timetableSlots: Record<string, string>;
  pauseNotes: string;
  examLogRows: { id: string; date: string; subject: string; topic: string; duration: string; returnDate: string }[];
  projectRows: { id: string; date: string; student: string; kind: 'Referat' | 'Buchvorstellung' | 'Projekt' | 'Plakat' | 'GFS'; topic: string; status: 'Geplant' | 'Läuft' | 'Abgegeben' | 'Bewertet' }[];
  groupRows: { id: string; name: string; members: string; task: string; due: string }[];
  tripRows: { id: string; date: string; title: string; meetTime: string; returnTime: string; adults: string; note: string }[];
  reflectionMood: 'gut' | 'mittel' | 'schwierig';
  reflectionGood: string;
  reflectionImprove: string;
  reflectionGoals: string;
  reflectionPraise: string;
  yearPlanRows: YearPlanRow[];
  duplicateBothSides: boolean;
}

interface ClassbookModuleProps {
  schoolName?: string;
  teacherName?: string;
  classes: SchoolClass[];
  students: Student[];
  inkSaver: boolean;
  onToggleInkSaver: () => void;
}

const STORAGE_KEY = 'ts-classbook-draft-v1';

const WEEK_DAYS = ['Montag', 'Dienstag', 'Mittwoch', 'Donnerstag', 'Freitag'];

const TEMPLATES: {
  id: ClassbookTemplateId;
  label: string;
  desc: string;
  icon: React.ComponentType<{ className?: string }>;
}[] = [
  {
    id: 'cover',
    label: 'Deckblatt & Stammdaten',
    desc: 'Klassendaten, Fachlehrer-Übersicht & Notfallhinweise',
    icon: BookOpen,
  },
  {
    id: 'timetable',
    label: 'Stundenplan & Aufsichten',
    desc: 'Mo–Fr (6 oder 8 Std.), Pausenzeiten & Pausenaufsicht',
    icon: Clock,
  },
  {
    id: 'seating',
    label: 'Sitzplan (Klassenzimmer)',
    desc: 'Einzel- oder Doppeltische mit Tafel, Pult & Namen/Blanko',
    icon: LayoutGrid,
  },
  {
    id: 'week',
    label: 'Wochenübersicht & Lehrstoff',
    desc: 'Mo–Fr, 6 oder 8 Std. mit Thema, Hausaufgaben & Fehlstunden',
    icon: CalendarRange,
  },
  {
    id: 'attendance',
    label: 'Anwesenheitsliste',
    desc: '10 bis 31 Spalten mit Legende & Summenspalte',
    icon: ClipboardCheck,
  },
  {
    id: 'entries',
    label: 'Klassenbucheinträge',
    desc: 'Lob, Hinweise, Tadel, Material & Maßnahmen mit Unterschrift',
    icon: AlertCircle,
  },
  {
    id: 'lateAndMissing',
    label: 'Verspätungen & Material',
    desc: 'Schnellliste für Zuspätkommen, Buch/Heft, Sportzeug & HA',
    icon: PackageX,
  },
  {
    id: 'homework',
    label: 'Hausaufgaben-Kontrollliste',
    desc: 'Name + 12 Kontrollspalten mit Legende',
    icon: BookCheck,
  },
  {
    id: 'examsLog',
    label: 'Klassenarbeiten- & Testkalender',
    desc: 'Alle Termine, Themen, Rückgabe, Schnitt & Unterschrift',
    icon: FileSpreadsheet,
  },
  {
    id: 'readingAndProjects',
    label: 'Referate, Lektüren & Projekte',
    desc: 'Vorträge, Buchvorstellungen, Plakate & GFS verfolgen',
    icon: Presentation,
  },
  {
    id: 'groupWork',
    label: 'Gruppenarbeit & Teams',
    desc: 'Teams, Mitglieder, Aufgaben & Abgabetermine',
    icon: Users,
  },
  {
    id: 'tripsAndEvents',
    label: 'Ausflüge, Projekte & Aktionen',
    desc: 'Termine, Treffpunkte, Begleitung & Checkliste',
    icon: Compass,
  },
  {
    id: 'reflectionAndGoals',
    label: 'Wochenreflexion & Klassenklima',
    desc: 'Stimmung, Erfolge, Verbesserungen, Ziele & Lob',
    icon: Smile,
  },
  {
    id: 'excuses',
    label: 'Krankmeldungen & Entschuldigungen',
    desc: 'Fehlzeiten, Grund, Attest-Status & Unterschrift',
    icon: Thermometer,
  },
  {
    id: 'parentContacts',
    label: 'Elternkontakte & Gespräche',
    desc: 'Notfall-Telefonliste & Protokoll für Elterngespräche',
    icon: PhoneCall,
  },
  {
    id: 'duties',
    label: 'Ämter- & Ordnungsdienstplan',
    desc: 'Tafeldienst, Ordnungsdienst, Klassensprecher & mehr',
    icon: Users,
  },
  {
    id: 'yearPlan',
    label: 'Jahresplan & Pflichtthemen',
    desc: 'Nur die Unterrichtsthemen des Schuljahres pro Fach zum Abhaken & Ergänzen',
    icon: ListTodo,
  },
];

const DEFAULT_YEAR_PLAN_TASKS: Omit<YearPlanRow, 'id'>[] = [
  { month: 'Aug / Sep', task: 'Grundrechenarten, Kopfrechnen & Einmaleins', category: 'Mathematik', dueDate: '4 Wochen', status: 'Offen', note: 'Wiederholung & Basis' },
  { month: 'September', task: 'Wortarten, Satzglieder & Rechtschreibstrategien', category: 'Deutsch', dueDate: '4 Wochen', status: 'Offen', note: 'Grammatik-Grundlage' },
  { month: 'September', task: 'Present Simple, Present Progressive & Grundwortschatz', category: 'Englisch', dueDate: '3 Wochen', status: 'Offen', note: 'Wortschatz & Zeiten' },
  { month: 'Oktober', task: 'Brüche, Dezimalzahlen & Anteile berechnen', category: 'Mathematik', dueDate: '5 Wochen', status: 'Offen', note: 'Pflichtthema' },
  { month: 'Oktober', task: 'Pflanzen, Blütenaufbau & Fotosynthese', category: 'Biologie', dueDate: '4 Wochen', status: 'Offen', note: 'Praxis & Schaubilder' },
  { month: 'November', task: 'Berichte schreiben & Texte zusammenfassen', category: 'Deutsch', dueDate: '4 Wochen', status: 'Offen', note: 'Textproduktion' },
  { month: 'November', task: 'Deutschland, Bundesländer & Orientierung auf der Karte', category: 'Geografie', dueDate: '4 Wochen', status: 'Offen', note: 'Kartenarbeit' },
  { month: 'Dezember', task: 'Geometrie: Winkel, Flächeninhalt & Umfang', category: 'Mathematik', dueDate: '4 Wochen', status: 'Offen', note: 'Geodreieck & Konstruktion' },
  { month: 'Januar', task: 'Antike bis Mittelalter – Leben & Gesellschaft', category: 'Geschichte', dueDate: '4 Wochen', status: 'Offen', note: 'Epochenüberblick' },
  { month: 'Jan / Feb', task: 'Simple Past, Fragen & Verneinungen', category: 'Englisch', dueDate: '4 Wochen', status: 'Offen', note: 'Irregular Verbs' },
  { month: 'Februar', task: 'Optik, Schall oder Magnetismus & Stromkreis', category: 'Physik', dueDate: '4 Wochen', status: 'Offen', note: 'Versuche & Gesetze' },
  { month: 'März', task: 'Prozentrechnung, Dreisatz & Zuordnungen', category: 'Mathematik', dueDate: '5 Wochen', status: 'Offen', note: 'Alltagsaufgaben' },
  { month: 'April', task: 'Körper des Menschen, Gesundheit & Sexualkunde', category: 'Biologie', dueDate: '4 Wochen', status: 'Offen', note: 'Altersgerechte Aufklärung' },
  { month: 'Mai', task: 'Stoffe, Wasser, Luft & Trennverfahren', category: 'Chemie', dueDate: '4 Wochen', status: 'Offen', note: 'Experimente & Sicherheit' },
  { month: 'Juni', task: 'Erzählungen, Fabeln, Balladen oder Lektüre', category: 'Deutsch', dueDate: '4 Wochen', status: 'Offen', note: 'Literatur & Lesen' },
  { month: 'Juli', task: 'Daten, Diagramme, Wahrscheinlichkeit & Jahreswiederholung', category: 'Mathematik', dueDate: '3 Wochen', status: 'Offen', note: 'Sicherung' },
];

const DEFAULT_DUTIES = [
  'Tafeldienst',
  'Austeildienst',
  'Ordnungsdienst / Fegen',
  'Lüftungsdienst',
  'Blumendienst',
  'Mülltrennung',
  'Smartboard / Technik',
  'Klassenbuch-Dienst',
  'Bibliotheksdienst',
  'Botengang',
];

const DEFAULT_SUBJECT_TEACHERS = [
  { subject: 'Deutsch', teacher: '', hours: '' },
  { subject: 'Mathematik', teacher: '', hours: '' },
  { subject: 'Englisch', teacher: '', hours: '' },
  { subject: 'Biologie / NWT', teacher: '', hours: '' },
  { subject: 'Geschichte / GK', teacher: '', hours: '' },
  { subject: 'Sport', teacher: '', hours: '' },
  { subject: 'Kunst / Musik', teacher: '', hours: '' },
];

function escapeHtml(s: string): string {
  return s
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function openPrintDoc(html: string, title: string) {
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
  @page { size: A4 portrait; margin: 10mm; }
  * { box-sizing: border-box; }
  body { margin: 0; font-family: "Plus Jakarta Sans", Arial, sans-serif; color: #0f172a; background: #fff; }
  .cb-page { page-break-after: always; }
  .cb-page:last-child { page-break-after: auto; }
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
  }, 160);
}

function createInitialDraft(teacherName: string): ClassbookDraft {
  return {
    className: 'Klasse 6a',
    room: 'Raum E10',
    schoolYear: '2026/27',
    teacherLine: teacherName,
    deputyLine: '',
    weekLabel: '',
    monthLabel: '',
    subjectLabel: '',
    periodsPerDay: 6,
    attendanceCols: 16,
    blankRows: 24,
    selectedClassId: '',
    useBlankTemplate: false,
    weekSlots: {},
    entries: [],
    excuses: [],
    duties: DEFAULT_DUTIES.map((role) => ({ role, names: '', note: '' })),
    subjectTeachers: DEFAULT_SUBJECT_TEACHERS.map((s) => ({ ...s })),
    emergencyNotes: 'Sekretariat: Durchwahl 10 · Ersthelferraum: Erdgeschoss neben Raum E10',
    seatingRows: 4,
    seatingCols: 3,
    seatingDeskType: 'double',
    seatingAutoFill: true,
    timetableSlots: {},
    pauseNotes: '1. Große Pause: 09:30–09:50 (Schulhof) · 2. Große Pause: 11:25–11:40 (Pausenhalle)',
    examLogRows: [],
    projectRows: [],
    groupRows: [],
    tripRows: [],
    reflectionMood: 'gut',
    reflectionGood: '',
    reflectionImprove: '',
    reflectionGoals: '',
    reflectionPraise: '',
    yearPlanRows: DEFAULT_YEAR_PLAN_TASKS.map((t, i) => ({ ...t, id: `yp-${i + 1}` })),
    duplicateBothSides: false,
  };
}

function renderTemplateHtml(
  tplId: ClassbookTemplateId,
  draft: ClassbookDraft,
  schoolName: string,
  studentNames: string[],
  accentColor: string,
  inkSaver: boolean,
  classStudents: Student[] = []
): string {
  const accent = inkSaver ? '#0f172a' : accentColor;
  const thBg = inkSaver ? '#f8fafc' : '#e2e8f0';
  const dayBg = inkSaver ? '#ffffff' : '#f1f5f9';
  const softBg = inkSaver ? '#ffffff' : `${accentColor}10`;
  const blank = draft.useBlankTemplate;

  const baseCss = `
    .cb-h1 { font-size: 16pt; font-weight: 800; margin: 0 0 1.5mm; color: #0f172a; display:flex; align-items:center; justify-content:space-between; }
    .cb-h1 span.badge { font-size: 9pt; font-weight: 700; color: ${accent}; border: 1.5px solid ${accent}; padding: 1mm 3mm; border-radius: 2mm; }
    .cb-meta { font-size: 8.8pt; color: #334155; margin-bottom: 3.5mm; display:flex; flex-wrap:wrap; gap: 8mm; border-bottom: 2px solid ${accent}; padding-bottom: 2mm; }
    table.cb-t { width: 100%; border-collapse: collapse; font-size: 8.2pt; }
    table.cb-t th, table.cb-t td { border: 1px solid #475569; padding: 1.8mm 2mm; text-align: left; vertical-align: top; }
    table.cb-t th { background: ${thBg}; font-weight: 700; color: #0f172a; }
    .cb-foot { margin-top: 3.5mm; display:flex; justify-content:space-between; font-size: 7.8pt; color: #475569; border-top: 1px solid #cbd5e1; padding-top: 1.8mm; }
  `;

  if (tplId === 'cover') {
    return `<style>${baseCss}
      .cover-box { border: 2.5px solid ${accent}; border-radius: 4mm; padding: 10mm; min-height: 266mm; display:flex; flex-direction:column; justify-content:space-between; }
      .cover-top { border-bottom: 2px solid ${accent}; padding-bottom: 6mm; margin-bottom: 6mm; }
      .cover-kicker { font-size: 10pt; font-weight: 700; color: ${accent}; letter-spacing: 0.08em; text-transform: uppercase; }
      .cover-title { font-size: 34pt; font-weight: 900; margin: 2mm 0 1mm; color: #0f172a; }
      .cover-sub { font-size: 14pt; color: #334155; }
      .info-grid { display:grid; grid-template-columns: repeat(2, 1fr); gap: 4mm; margin-bottom: 6mm; }
      .info-card { border: 1.2px solid #94a3b8; border-radius: 2mm; padding: 3mm 4mm; background: ${softBg}; }
      .info-lbl { font-size: 7.5pt; font-weight: 700; color: #475569; text-transform: uppercase; letter-spacing: 0.04em; }
      .info-val { font-size: 11.5pt; font-weight: 700; margin-top: 1mm; min-height: 6mm; }
      .sec-h { font-size: 10.5pt; font-weight: 700; margin: 5mm 0 2mm; color: ${accent}; }
      .note-box { border: 1.2px dashed #64748b; border-radius: 2mm; padding: 3mm 4mm; font-size: 9pt; min-height: 20mm; color: #1e293b; }
    </style>
    <div class="cover-box">
      <div>
        <div class="cover-top">
          <div class="cover-kicker">${escapeHtml(schoolName)} · Amtliche Klassenführung</div>
          <div class="cover-title">Klassenbuch</div>
          <div class="cover-sub">${escapeHtml(draft.className || 'Klasse: ________')} &nbsp;·&nbsp; Schuljahr ${escapeHtml(draft.schoolYear || '________')}</div>
        </div>

        <div class="info-grid">
          <div class="info-card"><div class="info-lbl">Klasse / Lerngruppe</div><div class="info-val">${escapeHtml(blank ? '' : draft.className)}</div></div>
          <div class="info-card"><div class="info-lbl">Klassenraum</div><div class="info-val">${escapeHtml(blank ? '' : draft.room)}</div></div>
          <div class="info-card"><div class="info-lbl">Klassenleitung</div><div class="info-val">${escapeHtml(blank ? '' : draft.teacherLine)}</div></div>
          <div class="info-card"><div class="info-lbl">Stellvertretung</div><div class="info-val">${escapeHtml(blank ? '' : draft.deputyLine)}</div></div>
          <div class="info-card"><div class="info-lbl">Klassensprecher/in</div><div class="info-val">&nbsp;</div></div>
          <div class="info-card"><div class="info-lbl">Schüleranzahl</div><div class="info-val">${!blank && studentNames.length > 0 ? studentNames.length : '&nbsp;'}</div></div>
        </div>

        <div class="sec-h">Fachlehrer-Übersicht</div>
        <table class="cb-t">
          <thead><tr><th style="width:36%">Fach</th><th style="width:44%">Lehrkraft / Kürzel</th><th style="width:20%">Wochenstd.</th></tr></thead>
          <tbody>
            ${draft.subjectTeachers
              .map(
                (st) =>
                  `<tr><td style="height:8.5mm">${escapeHtml(blank ? '' : st.subject)}</td><td>${escapeHtml(blank ? '' : st.teacher)}</td><td>${escapeHtml(blank ? '' : st.hours)}</td></tr>`
              )
              .join('')}
            <tr><td style="height:8.5mm"></td><td></td><td></td></tr>
            <tr><td style="height:8.5mm"></td><td></td><td></td></tr>
          </tbody>
        </table>

        <div class="sec-h">Wichtige Kontakte &amp; Hinweise</div>
        <div class="note-box">${escapeHtml(blank ? '' : draft.emergencyNotes)}</div>
      </div>

      <div class="cb-foot">
        <span>${escapeHtml(schoolName)} · Schuljahr ${escapeHtml(draft.schoolYear)}</span>
        <span>Geprüft Schulleitung: ________________________</span>
      </div>
    </div>`;
  }

  if (tplId === 'week') {
    const pCount = draft.periodsPerDay;
    const rowH = pCount === 8 ? '5.4mm' : '7.4mm';
    return `<style>${baseCss}
      table.cb-t { table-layout: fixed; }
      table.cb-t td.day { background: ${dayBg}; font-weight: 700; width: 17mm; vertical-align: middle; text-align: center; font-size: 7.4pt; }
      table.cb-t td.slot { height: ${rowH}; font-size: 7pt; padding: 1mm 1.3mm; overflow: hidden; }
      table.cb-t th { font-size: 7.3pt; padding: 1.5mm 1.2mm; }
    </style>
    <div class="cb-h1"><span>Klassenbuch · Wochenübersicht</span><span class="badge">${escapeHtml(draft.className)}</span></div>
    <div class="cb-meta">
      <span><strong>Schule:</strong> ${escapeHtml(schoolName)}</span>
      <span><strong>KW / Zeitraum:</strong> ${escapeHtml(!blank && draft.weekLabel ? draft.weekLabel : '__________________')}</span>
      <span><strong>Schuljahr:</strong> ${escapeHtml(draft.schoolYear)}</span>
      <span><strong>Raum:</strong> ${escapeHtml(draft.room || '_______')}</span>
    </div>
    <table class="cb-t">
      <thead>
        <tr>
          <th style="width:17mm">Tag</th>
          <th style="width:8mm;text-align:center">Std.</th>
          <th style="width:19mm">Fach</th>
          <th>Stundenthema / Inhalt</th>
          <th style="width:33mm">Hausaufgaben</th>
          <th style="width:20mm">Fehlend</th>
          <th style="width:12mm">Kürz.</th>
        </tr>
      </thead>
      <tbody>
        ${WEEK_DAYS.map((day, dIdx) =>
          Array.from({ length: pCount })
            .map((_, pIdx) => {
              const key = `${dIdx}-${pIdx + 1}`;
              const val = !blank ? draft.weekSlots[key] : undefined;
              return `<tr>
                ${pIdx === 0 ? `<td class="day" rowspan="${pCount}">${day}</td>` : ''}
                <td class="slot" style="text-align:center;font-weight:600">${pIdx + 1}.</td>
                <td class="slot">${escapeHtml(val?.subject || '')}</td>
                <td class="slot">${escapeHtml(val?.topic || '')}</td>
                <td class="slot">${escapeHtml(val?.homework || '')}</td>
                <td class="slot">${escapeHtml(val?.missing || '')}</td>
                <td class="slot">${escapeHtml(val?.sign || '')}</td>
              </tr>`;
            })
            .join('')
        ).join('')}
      </tbody>
    </table>
    <div class="cb-foot">
      <span>Bemerkungen: _______________________________________________________</span>
      <span>Klassenleitung: __________________</span>
    </div>`;
  }

  if (tplId === 'attendance') {
    const names =
      !blank && studentNames.length > 0
        ? studentNames
        : Array.from({ length: draft.blankRows }).map(() => '');
    const cols = draft.attendanceCols;
    const rowH = Math.max(5.5, Math.min(8.6, 208 / Math.max(12, names.length))).toFixed(1);
    const nameWidth = cols === 31 ? '38mm' : cols === 22 ? '44mm' : '50mm';
    const dayFont = cols === 31 ? '5.4pt' : cols === 22 ? '6.6pt' : '7.4pt';
    return `<style>${baseCss}
      table.cb-t { table-layout: fixed; }
      table.cb-t th, table.cb-t td { padding: ${cols === 31 ? '0.6mm 0.2mm' : '1mm 0.5mm'}; text-align: center; height: ${rowH}mm; font-size: ${dayFont}; }
      table.cb-t td.name { text-align: left; width: ${nameWidth}; padding-left: 1.5mm; font-size: 7.4pt; overflow: hidden; white-space: nowrap; }
    </style>
    <div class="cb-h1"><span>Anwesenheitsliste</span><span class="badge">${escapeHtml(draft.className)}</span></div>
    <div class="cb-meta">
      <span><strong>Monat:</strong> ${escapeHtml(!blank && draft.monthLabel ? draft.monthLabel : '__________________')}</span>
      <span><strong>Schuljahr:</strong> ${escapeHtml(draft.schoolYear)}</span>
      <span><strong>Legende:</strong> ✓ da · F unentsch. · K krank · E entsch. · V versp.</span>
    </div>
    <table class="cb-t">
      <thead>
        <tr>
          <th style="width:6.5mm">Nr.</th>
          <th style="text-align:left;width:${nameWidth};padding-left:1.5mm;font-size:7.4pt">Name, Vorname</th>
          ${Array.from({ length: cols })
            .map((_, i) => `<th>${cols === 31 ? i + 1 : '&nbsp;'}</th>`)
            .join('')}
          <th style="width:6.5mm">F</th>
          <th style="width:6.5mm">V</th>
        </tr>
      </thead>
      <tbody>
        ${names
          .map(
            (n, i) =>
              `<tr><td>${i + 1}</td><td class="name">${escapeHtml(n)}</td>${Array.from({ length: cols })
                .map(() => '<td></td>')
                .join('')}<td></td><td></td></tr>`
          )
          .join('')}
      </tbody>
    </table>
    <div class="cb-foot">
      <span>${escapeHtml(schoolName)} · ${escapeHtml(draft.className)}</span>
      <span>Unterschrift: ______________________</span>
    </div>`;
  }

  if (tplId === 'entries') {
    const filled = !blank ? draft.entries : [];
    const totalRows = Math.max(17, filled.length + 5);
    return `<style>${baseCss}
      table.cb-t { table-layout: fixed; }
      table.cb-t th { font-size: 7.2pt; padding: 1.5mm 1.2mm; }
      table.cb-t td { height: 11.4mm; font-size: 7.4pt; padding: 1.2mm 1.4mm; vertical-align: middle; word-wrap: break-word; }
      .kind-pill { font-weight: 700; font-size: 6.9pt; }
    </style>
    <div class="cb-h1"><span>Klassenbucheinträge</span><span class="badge">${escapeHtml(draft.className)}</span></div>
    <div class="cb-meta">
      <span><strong>Schule:</strong> ${escapeHtml(schoolName)}</span>
      <span><strong>Schuljahr:</strong> ${escapeHtml(draft.schoolYear)}</span>
      <span><strong>Arten:</strong> Lob · Hinweis · Material · Verspätung · Tadel</span>
    </div>
    <table class="cb-t">
      <thead>
        <tr>
          <th style="width:17mm">Datum</th>
          <th style="width:8mm;text-align:center">Std.</th>
          <th style="width:24mm">Schüler/in</th>
          <th style="width:16mm">Art</th>
          <th>Eintrag / Sachverhalt</th>
          <th style="width:27mm">Maßnahme</th>
          <th style="width:12mm">Kürz.</th>
          <th style="width:18mm">Eltern</th>
        </tr>
      </thead>
      <tbody>
        ${Array.from({ length: totalRows })
          .map((_, idx) => {
            const e = filled[idx];
            return `<tr>
              <td>${escapeHtml(e?.date || '')}</td>
              <td style="text-align:center">${escapeHtml(e?.period || '')}</td>
              <td>${escapeHtml(e?.student || '')}</td>
              <td class="kind-pill">${escapeHtml(e?.kind || '')}</td>
              <td>${escapeHtml(e?.text || '')}</td>
              <td>${escapeHtml(e?.measure || '')}</td>
              <td>${escapeHtml(e?.teacher || '')}</td>
              <td></td>
            </tr>`;
          })
          .join('')}
      </tbody>
    </table>
    <div class="cb-foot">
      <span>Positive Einträge (Lob) genauso sorgfältig dokumentieren wie Vorfälle.</span>
      <span>Geprüft: ____________________</span>
    </div>`;
  }

  if (tplId === 'homework') {
    const names =
      !blank && studentNames.length > 0
        ? studentNames
        : Array.from({ length: draft.blankRows }).map(() => '');
    const rowH = Math.max(6.2, Math.min(9.2, 200 / Math.max(12, names.length))).toFixed(1);
    return `<style>${baseCss}
      table.cb-t th, table.cb-t td { padding: 1.5mm; text-align: center; height: ${rowH}mm; }
      table.cb-t td.name { text-align: left; width: 52mm; padding-left: 2mm; }
    </style>
    <div class="cb-h1"><span>Hausaufgaben-Kontrollliste</span><span class="badge">${escapeHtml(draft.className)}</span></div>
    <div class="cb-meta">
      <span><strong>Fach:</strong> ${escapeHtml(!blank && draft.subjectLabel ? draft.subjectLabel : '________________')}</span>
      <span><strong>Schuljahr:</strong> ${escapeHtml(draft.schoolYear)}</span>
      <span><strong>Legende:</strong> ✓ gemacht · ✗ fehlt · ○ unvollständig · N nachgereicht</span>
    </div>
    <table class="cb-t">
      <thead>
        <tr>
          <th style="width:8mm">Nr.</th>
          <th style="text-align:left">Name, Vorname</th>
          ${Array.from({ length: 12 }).map(() => '<th>&nbsp;</th>').join('')}
        </tr>
      </thead>
      <tbody>
        ${names
          .map(
            (n, i) =>
              `<tr><td>${i + 1}</td><td class="name">${escapeHtml(n)}</td>${Array.from({ length: 12 })
                .map(() => '<td></td>')
                .join('')}</tr>`
          )
          .join('')}
      </tbody>
    </table>
    <div class="cb-foot">
      <span>${escapeHtml(schoolName)} · ${escapeHtml(draft.className)}</span>
      <span>Datum / Fachlehrer: ______________________</span>
    </div>`;
  }

  if (tplId === 'excuses') {
    const filled = !blank ? draft.excuses : [];
    const totalRows = Math.max(18, filled.length + 6);
    return `<style>${baseCss}
      table.cb-t td { height: 11mm; vertical-align: middle; font-size: 8.5pt; }
    </style>
    <div class="cb-h1"><span>Krankmeldungen &amp; Entschuldigungen</span><span class="badge">${escapeHtml(draft.className)}</span></div>
    <div class="cb-meta">
      <span><strong>Schule:</strong> ${escapeHtml(schoolName)}</span>
      <span><strong>Schuljahr:</strong> ${escapeHtml(draft.schoolYear)}</span>
      <span><strong>Frist:</strong> Schriftliche Entschuldigung innerhalb von 3 Werktagen</span>
    </div>
    <table class="cb-t">
      <thead>
        <tr>
          <th style="width:20mm">Datum</th>
          <th style="width:40mm">Schüler/in</th>
          <th style="width:28mm">Zeitraum (von–bis)</th>
          <th>Grund / Bemerkung</th>
          <th style="width:24mm">Status</th>
          <th style="width:24mm">Unterschrift</th>
        </tr>
      </thead>
      <tbody>
        ${Array.from({ length: totalRows })
          .map((_, i) => {
            const r = filled[i];
            return `<tr>
              <td>${escapeHtml(r?.date || '')}</td>
              <td>${escapeHtml(r?.student || '')}</td>
              <td>${escapeHtml(r?.periodRange || '')}</td>
              <td>${escapeHtml(r?.reason || '')}</td>
              <td>${escapeHtml(r?.status || '')}</td>
              <td></td>
            </tr>`;
          })
          .join('')}
      </tbody>
    </table>
    <div class="cb-foot">
      <span>Status-Kürzel: Offen · Entschuldigt · Attest liegt vor</span>
      <span>Klassenleitung: ______________________</span>
    </div>`;
  }

  if (tplId === 'timetable') {
    const periods = draft.periodsPerDay;
    const periodTimes = ['08:00–08:45', '08:50–09:35', '09:55–10:40', '10:45–11:30', '11:45–12:30', '12:35–13:20', '13:45–14:30', '14:35–15:20'];
    return `<style>${baseCss}
      table.cb-t th { text-align:center; padding: 2.5mm; font-size: 9pt; }
      table.cb-t td { height: ${periods === 6 ? '27mm' : '21mm'}; text-align:center; vertical-align:middle; font-size: 9pt; }
      table.cb-t td.pcol { width: 22mm; background:${dayBg}; font-weight:700; }
      .cb-box { margin-top: 4mm; border: 1px solid #475569; border-radius: 2mm; padding: 3mm 4mm; background:${softBg}; font-size: 8.5pt; }
      .cb-box strong { display:block; margin-bottom: 1.5mm; color:${accent}; }
      .cb-sup { margin-top: 3mm; display:grid; grid-template-columns: repeat(2, 1fr); gap: 3mm; font-size: 8.2pt; }
      .cb-sup div { border: 1px solid #94a3b8; border-radius: 2mm; padding: 2.5mm 3mm; min-height: 18mm; }
    </style>
    <div class="cb-h1"><span>Stundenplan &amp; Pausenaufsichten</span><span class="badge">${escapeHtml(draft.className)}</span></div>
    <div class="cb-meta">
      <span><strong>Schule:</strong> ${escapeHtml(schoolName)}</span>
      <span><strong>Raum:</strong> ${escapeHtml(draft.room || '________')}</span>
      <span><strong>Schuljahr:</strong> ${escapeHtml(draft.schoolYear)}</span>
      <span><strong>Gültig ab:</strong> ______________</span>
    </div>
    <table class="cb-t">
      <thead>
        <tr>
          <th style="width:22mm">Std. / Zeit</th>
          ${WEEK_DAYS.map((d) => `<th>${d}</th>`).join('')}
        </tr>
      </thead>
      <tbody>
        ${Array.from({ length: periods }).map((_, p) => `<tr>
          <td class="pcol">${p + 1}. Std.<div style="font-size:6.8pt;font-weight:500;color:#475569;margin-top:0.8mm;">${periodTimes[p] || ''}</div></td>
          ${WEEK_DAYS.map((_, dIdx) => {
            const val = !blank ? draft.timetableSlots?.[`${dIdx}-${p}`] || '' : '';
            return `<td>${escapeHtml(val)}</td>`;
          }).join('')}
        </tr>`).join('')}
      </tbody>
    </table>
    <div class="cb-box">
      <strong>Pausenzeiten &amp; Besonderheiten</strong>
      <div>${escapeHtml(!blank && draft.pauseNotes ? draft.pauseNotes : '_________________________________________________________________________________')}</div>
    </div>
    <div class="cb-sup">
      <div><strong>Aufsichten / Räume (z. B. Sporthalle, Kunst):</strong><br/><br/>____________________________________________</div>
      <div><strong>AGs / Förderunterricht / Ganztag:</strong><br/><br/>____________________________________________</div>
    </div>
    <div class="cb-foot">
      <span>Klassenleitung: ${escapeHtml(draft.teacherLine || '__________________')}</span>
      <span>Stand: ______________</span>
    </div>`;
  }

  if (tplId === 'seating') {
    const rows = Math.max(2, Math.min(6, draft.seatingRows || 4));
    const cols = Math.max(2, Math.min(4, draft.seatingCols || 3));
    const isDouble = (draft.seatingDeskType || 'double') === 'double';
    const seatPool = !blank && draft.seatingAutoFill ? [...studentNames] : [];
    let seatIdx = 0;
    const deskH = Math.max(22, Math.floor(175 / rows));
    return `<style>${baseCss}
      .board { width: 64%; margin: 4mm auto 3mm; border: 2px solid ${accent}; background:${softBg}; text-align:center; font-weight:800; font-size: 10pt; padding: 2.5mm; border-radius: 2mm; letter-spacing: 0.08em; }
      .teacher-desk { width: 32%; margin: 0 auto 7mm; border: 1.5px solid #475569; text-align:center; font-size: 8pt; font-weight:700; padding: 2mm; border-radius: 1.5mm; color:#334155; }
      .room-grid { display:grid; grid-template-columns: repeat(${cols}, 1fr); gap: 6mm 5mm; }
      .desk { border: 1.8px solid #0f172a; border-radius: 2.5mm; height: ${deskH}mm; display:flex; overflow:hidden; background:#fff; }
      .seat { flex:1; display:flex; flex-direction:column; align-items:center; justify-content:center; padding: 2mm; text-align:center; font-size: 8.5pt; font-weight:600; color:#0f172a; }
      .seat + .seat { border-left: 1px dashed #64748b; }
      .seat-line { border-bottom: 1px dotted #94a3b8; width: 82%; margin-top: 3mm; }
      .door { margin-top: 6mm; display:flex; justify-content:space-between; font-size: 8pt; font-weight:700; color:#475569; }
      .door span { border: 1px dashed #64748b; padding: 1.5mm 4mm; border-radius: 1.5mm; }
    </style>
    <div class="cb-h1"><span>Sitzplan · Klassenzimmer</span><span class="badge">${escapeHtml(draft.className)}</span></div>
    <div class="cb-meta">
      <span><strong>Raum:</strong> ${escapeHtml(draft.room || '________')}</span>
      <span><strong>Gültig ab:</strong> ________________</span>
      <span><strong>Schuljahr:</strong> ${escapeHtml(draft.schoolYear)}</span>
      <span><strong>Hinweis:</strong> Blickrichtung zur Tafel</span>
    </div>
    <div class="board">TAFEL / WHITEBOARD</div>
    <div class="teacher-desk">Lehrerpult (${escapeHtml(draft.teacherLine || '____________')})</div>
    <div class="room-grid">
      ${Array.from({ length: rows * cols }).map(() => {
        if (!isDouble) {
          const nm = seatPool[seatIdx++] || '';
          return `<div class="desk"><div class="seat">${nm ? escapeHtml(nm) : '<span style="color:#94a3b8;font-size:7pt;">Platz</span><div class="seat-line"></div>'}</div></div>`;
        }
        const n1 = seatPool[seatIdx++] || '';
        const n2 = seatPool[seatIdx++] || '';
        return `<div class="desk">
          <div class="seat">${n1 ? escapeHtml(n1) : '<span style="color:#94a3b8;font-size:7pt;">Links</span><div class="seat-line"></div>'}</div>
          <div class="seat">${n2 ? escapeHtml(n2) : '<span style="color:#94a3b8;font-size:7pt;">Rechts</span><div class="seat-line"></div>'}</div>
        </div>`;
      }).join('')}
    </div>
    <div class="door"><span>← Fensterseite</span><span>Tür / Flur →</span></div>
    <div class="cb-foot">
      <span>${isDouble ? 'Doppeltische' : 'Einzeltische'} (${rows} Reihen × ${cols} Spalten)</span>
      <span>Geändert am: ______________</span>
    </div>`;
  }

  if (tplId === 'lateAndMissing') {
    const totalRows = 20;
    return `<style>${baseCss}
      table.cb-t td { height: 10mm; vertical-align: middle; font-size: 8pt; }
      table.cb-t th { font-size: 7.8pt; text-align:center; }
      .chk { display:inline-block; width:3.2mm; height:3.2mm; border:1px solid #334155; margin-right:0.6mm; vertical-align:middle; }
    </style>
    <div class="cb-h1"><span>Verspätungen &amp; fehlendes Material</span><span class="badge">${escapeHtml(draft.className)}</span></div>
    <div class="cb-meta">
      <span><strong>Schule:</strong> ${escapeHtml(schoolName)}</span>
      <span><strong>Monat / Zeitraum:</strong> ${escapeHtml(!blank && draft.monthLabel ? draft.monthLabel : '________________')}</span>
      <span><strong>Schuljahr:</strong> ${escapeHtml(draft.schoolYear)}</span>
    </div>
    <table class="cb-t">
      <thead>
        <tr>
          <th style="width:17mm">Datum</th>
          <th style="width:10mm">Std.</th>
          <th style="width:38mm;text-align:left">Schüler/in</th>
          <th style="width:44mm">Grund (ankreuzen)</th>
          <th>Min. / Fach / Bemerkung</th>
          <th style="width:20mm">Kürzel</th>
        </tr>
      </thead>
      <tbody>
        ${Array.from({ length: totalRows }).map(() => `<tr>
          <td></td>
          <td></td>
          <td></td>
          <td style="text-align:center;font-size:6.8pt;white-space:nowrap;">
            <span class="chk"></span>Spät &nbsp;
            <span class="chk"></span>HA &nbsp;
            <span class="chk"></span>Mat. &nbsp;
            <span class="chk"></span>Sport
          </td>
          <td></td>
          <td></td>
        </tr>`).join('')}
      </tbody>
    </table>
    <div class="cb-foot">
      <span>Kürzel: Spät = Verspätung · HA = Hausaufgabe fehlt · Mat. = Buch/Heft/Stift fehlt · Sport = Sportzeug fehlt</span>
      <span>Klassenleitung: ________________</span>
    </div>`;
  }

  if (tplId === 'examsLog') {
    const filled = !blank ? draft.examLogRows || [] : [];
    const totalRows = Math.max(16, filled.length + 6);
    return `<style>${baseCss}
      table.cb-t td { height: 12mm; vertical-align: middle; font-size: 8.2pt; }
    </style>
    <div class="cb-h1"><span>Klassenarbeiten- &amp; Testkalender</span><span class="badge">${escapeHtml(draft.className)}</span></div>
    <div class="cb-meta">
      <span><strong>Schule:</strong> ${escapeHtml(schoolName)}</span>
      <span><strong>Halbjahr:</strong> [ ] 1. HJ &nbsp; [ ] 2. HJ</span>
      <span><strong>Schuljahr:</strong> ${escapeHtml(draft.schoolYear)}</span>
      <span><strong>Regel:</strong> max. 2 Klassenarbeiten pro Woche</span>
    </div>
    <table class="cb-t">
      <thead>
        <tr>
          <th style="width:20mm">Datum</th>
          <th style="width:24mm">Fach</th>
          <th style="width:16mm">Art (KA/T)</th>
          <th>Thema / Schwerpunkt</th>
          <th style="width:16mm">Dauer</th>
          <th style="width:20mm">Rückgabe</th>
          <th style="width:15mm">Ø Note</th>
          <th style="width:20mm">Kürzel</th>
        </tr>
      </thead>
      <tbody>
        ${Array.from({ length: totalRows }).map((_, i) => {
          const r = filled[i];
          return `<tr>
            <td>${escapeHtml(r?.date || '')}</td>
            <td>${escapeHtml(r?.subject || '')}</td>
            <td></td>
            <td>${escapeHtml(r?.topic || '')}</td>
            <td>${escapeHtml(r?.duration || '')}</td>
            <td>${escapeHtml(r?.returnDate || '')}</td>
            <td></td>
            <td></td>
          </tr>`;
        }).join('')}
      </tbody>
    </table>
    <div class="cb-foot">
      <span>KA = Klassenarbeit / Schulaufgabe · T = Kurztest / Vokabeltest · Ø = Klassenschnitt</span>
      <span>Genehmigt / Schulleitung: __________________</span>
    </div>`;
  }

  if (tplId === 'parentContacts') {
    const names = !blank && studentNames.length > 0 ? studentNames : Array.from({ length: 18 }).map(() => '');
    const rowH = Math.max(8.5, Math.min(12.5, 195 / Math.max(12, names.length))).toFixed(1);
    return `<style>${baseCss}
      table.cb-t td { height: ${rowH}mm; vertical-align: middle; font-size: 7.8pt; }
      .cb-sec { margin-top: 4mm; font-size: 8.8pt; font-weight: 800; color: ${accent}; margin-bottom: 1.5mm; }
    </style>
    <div class="cb-h1"><span>Elternkontakte &amp; Gesprächsnotizen</span><span class="badge">${escapeHtml(draft.className)}</span></div>
    <div class="cb-meta">
      <span><strong>Schule:</strong> ${escapeHtml(schoolName)}</span>
      <span><strong>Schuljahr:</strong> ${escapeHtml(draft.schoolYear)}</span>
      <span><strong>Vertraulich!</strong> Nur für den schulischen Gebrauch</span>
    </div>
    <table class="cb-t">
      <thead>
        <tr>
          <th style="width:7mm">Nr.</th>
          <th style="width:36mm">Schüler/in</th>
          <th style="width:36mm">Erziehungsberechtigte</th>
          <th style="width:32mm">Telefon / Notfall</th>
          <th>E-Mail / Hinweis (Allergie etc.)</th>
        </tr>
      </thead>
      <tbody>
        ${names.slice(0, 22).map((n, i) => {
          const stu = !blank ? classStudents[i] : undefined;
          const contact = stu?.parentContact || '';
          const emailOrNote = [stu?.email, stu?.remarks].filter(Boolean).join(' · ');
          return `<tr>
          <td style="text-align:center;">${i + 1}</td>
          <td>${escapeHtml(n)}</td>
          <td>${escapeHtml(contact ? 'Eltern / Sorgeberecht.' : '')}</td>
          <td>${escapeHtml(contact)}</td>
          <td>${escapeHtml(emailOrNote)}</td>
        </tr>`;
        }).join('')}
      </tbody>
    </table>
    <div class="cb-sec">Kurzes Gesprächsprotokoll (Telefonate &amp; Elterngespräche)</div>
    <table class="cb-t">
      <thead>
        <tr><th style="width:18mm">Datum</th><th style="width:34mm">Eltern / Schüler/in</th><th>Anlass / getroffene Vereinbarung</th><th style="width:20mm">Kürzel</th></tr>
      </thead>
      <tbody>
        ${Array.from({ length: 4 }).map(() => `<tr><td style="height:10mm;"></td><td></td><td></td><td></td></tr>`).join('')}
      </tbody>
    </table>
    <div class="cb-foot">
      <span>${escapeHtml(schoolName)} · ${escapeHtml(draft.className)}</span>
      <span>Klassenleitung: ______________________</span>
    </div>`;
  }

  if (tplId === 'readingAndProjects') {
    const filled = !blank ? draft.projectRows || [] : [];
    const totalRows = Math.max(14, filled.length + 6);
    return `<style>${baseCss}
      table.cb-t td { height: 11.5mm; vertical-align: middle; font-size: 8.2pt; }
    </style>
    <div class="cb-h1"><span>Referate, Lektüren &amp; Projekte</span><span class="badge">${escapeHtml(draft.className)}</span></div>
    <div class="cb-meta">
      <span><strong>Schule:</strong> ${escapeHtml(schoolName)}</span>
      <span><strong>Fach:</strong> ${escapeHtml(!blank && draft.subjectLabel ? draft.subjectLabel : '________________')}</span>
      <span><strong>Schuljahr:</strong> ${escapeHtml(draft.schoolYear)}</span>
    </div>
    <table class="cb-t">
      <thead>
        <tr>
          <th style="width:18mm">Datum</th>
          <th style="width:36mm">Schüler/in / Team</th>
          <th style="width:26mm">Art</th>
          <th>Thema / Buchtitel</th>
          <th style="width:22mm">Status</th>
          <th style="width:18mm">Note / Ø</th>
        </tr>
      </thead>
      <tbody>
        ${Array.from({ length: totalRows })
          .map((_, i) => {
            const row = filled[i];
            if (row) {
              return `<tr>
                <td>${escapeHtml(row.date)}</td>
                <td><strong>${escapeHtml(row.student)}</strong></td>
                <td>${escapeHtml(row.kind)}</td>
                <td>${escapeHtml(row.topic)}</td>
                <td>${escapeHtml(row.status)}</td>
                <td></td>
              </tr>`;
            }
            return `<tr><td></td><td></td><td></td><td></td><td></td><td></td></tr>`;
          })
          .join('')}
      </tbody>
    </table>
    <div class="cb-foot">
      <span>Arten: Referat · Buchvorstellung · Projekt · Plakat · GFS</span>
      <span>Status: Geplant / Läuft / Abgegeben / Bewertet</span>
    </div>`;
  }

  if (tplId === 'groupWork') {
    const filled = !blank ? draft.groupRows || [] : [];
    const totalCards = Math.max(6, filled.length);
    return `<style>${baseCss}
      .gw-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 3.5mm; margin-top: 2mm; }
      .gw-card { border: 1.3px solid #334155; border-radius: 2.5mm; padding: 3mm 3.5mm; min-height: 46mm; display: flex; flex-direction: column; gap: 1.8mm; }
      .gw-head { font-weight: 800; font-size: 9.8pt; color: ${accent}; border-bottom: 1px solid #cbd5e1; padding-bottom: 1mm; display: flex; justify-content: space-between; }
      .gw-lbl { font-size: 7pt; font-weight: 700; text-transform: uppercase; letter-spacing: 0.05em; color: #64748b; }
      .gw-val { font-size: 8.4pt; color: #0f172a; min-height: 7mm; border-bottom: 1px dotted #cbd5e1; padding-bottom: 1mm; }
    </style>
    <div class="cb-h1"><span>Gruppenarbeit &amp; Teams</span><span class="badge">${escapeHtml(draft.className)}</span></div>
    <div class="cb-meta">
      <span><strong>Schule:</strong> ${escapeHtml(schoolName)}</span>
      <span><strong>Thema / Fach:</strong> ${escapeHtml(!blank && draft.subjectLabel ? draft.subjectLabel : '______________________')}</span>
      <span><strong>Zeitraum:</strong> ${escapeHtml(!blank && draft.weekLabel ? draft.weekLabel : '________________')}</span>
    </div>
    <div class="gw-grid">
      ${Array.from({ length: totalCards })
        .map((_, i) => {
          const g = filled[i];
          return `<div class="gw-card">
            <div class="gw-head"><span>${escapeHtml(g?.name || `Team ${i + 1}`)}</span><span style="font-size:7.6pt;color:#475569;">${escapeHtml(g?.due ? `Bis ${g.due}` : 'Bis: ________')}</span></div>
            <div><div class="gw-lbl">Mitglieder</div><div class="gw-val">${escapeHtml(g?.members || '')}</div></div>
            <div><div class="gw-lbl">Aufgabe / Station</div><div class="gw-val" style="min-height:11mm;">${escapeHtml(g?.task || '')}</div></div>
            <div style="margin-top:auto;font-size:7.5pt;color:#475569;display:flex;justify-content:space-between;"><span>&#9744; Begonnen</span><span>&#9744; Fertig</span><span>&#9744; Vorgestellt</span></div>
          </div>`;
        })
        .join('')}
    </div>
    <div class="cb-foot">
      <span>${escapeHtml(schoolName)} · ${escapeHtml(draft.className)}</span>
      <span>Tipp: Bei Klassenauswahl werden gespeicherte Gruppen automatisch übernommen.</span>
    </div>`;
  }

  if (tplId === 'tripsAndEvents') {
    const filled = !blank ? draft.tripRows || [] : [];
    const totalRows = Math.max(10, filled.length + 5);
    return `<style>${baseCss}
      table.cb-t td { height: 13mm; vertical-align: middle; font-size: 8.1pt; }
      .tr-box { margin-top: 4mm; border: 1.2px solid #475569; border-radius: 2mm; padding: 3mm 4mm; font-size: 8.4pt; }
    </style>
    <div class="cb-h1"><span>Ausflüge, Projekte &amp; Aktionen</span><span class="badge">${escapeHtml(draft.className)}</span></div>
    <div class="cb-meta">
      <span><strong>Schule:</strong> ${escapeHtml(schoolName)}</span>
      <span><strong>Schuljahr:</strong> ${escapeHtml(draft.schoolYear)}</span>
      <span><strong>Klassenleitung:</strong> ${escapeHtml(draft.teacherLine || '______________')}</span>
    </div>
    <table class="cb-t">
      <thead>
        <tr>
          <th style="width:18mm">Datum</th>
          <th style="width:36mm">Aktion / Ziel</th>
          <th style="width:26mm">Treffpunkt / Start</th>
          <th style="width:20mm">Rückkehr</th>
          <th style="width:28mm">Begleitung</th>
          <th>Hinweis / Mitbringen</th>
        </tr>
      </thead>
      <tbody>
        ${Array.from({ length: totalRows })
          .map((_, i) => {
            const row = filled[i];
            if (row) {
              return `<tr>
                <td>${escapeHtml(row.date)}</td>
                <td><strong>${escapeHtml(row.title)}</strong></td>
                <td>${escapeHtml(row.meetTime)}</td>
                <td>${escapeHtml(row.returnTime)}</td>
                <td>${escapeHtml(row.adults)}</td>
                <td>${escapeHtml(row.note)}</td>
              </tr>`;
            }
            return `<tr><td></td><td></td><td></td><td></td><td></td><td></td></tr>`;
          })
          .join('')}
      </tbody>
    </table>
    <div class="tr-box">
      <strong>Checkliste vor dem Ausflug:</strong>&nbsp;&nbsp;
      &#9744; Elternbriefe eingesammelt &nbsp;&nbsp;
      &#9744; Fahrgeld / Tickets &nbsp;&nbsp;
      &#9744; Verbandstasche &nbsp;&nbsp;
      &#9744; Klassenliste &amp; Ablaufplan &nbsp;&nbsp;
      &#9744; Schulleitung informiert
    </div>
    <div class="cb-foot">
      <span>${escapeHtml(schoolName)} · ${escapeHtml(draft.className)}</span>
      <span>Genehmigt / Datum: ______________________</span>
    </div>`;
  }

  if (tplId === 'reflectionAndGoals') {
    const mood = blank ? '' : draft.reflectionMood;
    return `<style>${baseCss}
      .rf-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 4mm; margin-top: 3mm; }
      .rf-box { border: 1.3px solid #334155; border-radius: 2.5mm; padding: 3.5mm 4mm; min-height: 58mm; display: flex; flex-direction: column; }
      .rf-title { font-weight: 800; font-size: 9.5pt; color: ${accent}; border-bottom: 1px solid #cbd5e1; padding-bottom: 1.2mm; margin-bottom: 2mm; }
      .rf-text { font-size: 8.8pt; line-height: 1.48; white-space: pre-wrap; flex: 1; }
      .rf-lines { flex: 1; display: flex; flex-direction: column; justify-content: space-evenly; }
      .rf-line { border-bottom: 1px dotted #64748b; height: 7.5mm; }
      .rf-mood { border: 1.3px solid #334155; border-radius: 2.5mm; padding: 3mm 4mm; display: flex; justify-content: space-between; align-items: center; margin-top: 2mm; font-size: 9.2pt; }
      .rf-pill { border: 1.2px solid #475569; border-radius: 2mm; padding: 1.2mm 4mm; font-weight: 700; }
      .rf-pill.active { border-color: ${accent}; background: ${softBg}; color: ${accent}; }
    </style>
    <div class="cb-h1"><span>Wochenreflexion &amp; Klassenklima</span><span class="badge">${escapeHtml(draft.className)}</span></div>
    <div class="cb-meta">
      <span><strong>Schule:</strong> ${escapeHtml(schoolName)}</span>
      <span><strong>Woche / Zeitraum:</strong> ${escapeHtml(!blank && draft.weekLabel ? draft.weekLabel : '______________________')}</span>
      <span><strong>Klassenleitung:</strong> ${escapeHtml(draft.teacherLine || '______________')}</span>
    </div>
    <div class="rf-mood">
      <strong>Stimmungsbarometer der Klasse:</strong>
      <div style="display:flex;gap:3mm;">
        <span class="rf-pill ${mood === 'gut' ? 'active' : ''}">${mood === 'gut' ? '&#9745;' : '&#9744;'} Sehr gut / gut</span>
        <span class="rf-pill ${mood === 'mittel' ? 'active' : ''}">${mood === 'mittel' ? '&#9745;' : '&#9744;'} Okay / gemischt</span>
        <span class="rf-pill ${mood === 'schwierig' ? 'active' : ''}">${mood === 'schwierig' ? '&#9745;' : '&#9744;'} Verbesserbar</span>
      </div>
    </div>
    <div class="rf-grid">
      <div class="rf-box">
        <div class="rf-title">Das lief diese Woche besonders gut</div>
        ${!blank && draft.reflectionGood ? `<div class="rf-text">${escapeHtml(draft.reflectionGood)}</div>` : `<div class="rf-lines">${'<div class="rf-line"></div>'.repeat(5)}</div>`}
      </div>
      <div class="rf-box">
        <div class="rf-title">Das wollen wir verbessern</div>
        ${!blank && draft.reflectionImprove ? `<div class="rf-text">${escapeHtml(draft.reflectionImprove)}</div>` : `<div class="rf-lines">${'<div class="rf-line"></div>'.repeat(5)}</div>`}
      </div>
      <div class="rf-box">
        <div class="rf-title">Wochenziele für die nächste Woche</div>
        ${!blank && draft.reflectionGoals ? `<div class="rf-text">${escapeHtml(draft.reflectionGoals)}</div>` : `<div class="rf-lines">${'<div class="rf-line"></div>'.repeat(5)}</div>`}
      </div>
      <div class="rf-box">
        <div class="rf-title">Lob / Besondere Leistungen</div>
        ${!blank && draft.reflectionPraise ? `<div class="rf-text">${escapeHtml(draft.reflectionPraise)}</div>` : `<div class="rf-lines">${'<div class="rf-line"></div>'.repeat(5)}</div>`}
      </div>
    </div>
    <div class="cb-box" style="margin-top:4mm;border:1.2px solid #475569;border-radius:2mm;padding:3mm 4mm;font-size:8.4pt;">
      <strong>Klassenrat-Stimmen / Wunsch für nächste Stunde:</strong>
      <div style="border-bottom:1px dotted #64748b;height:9mm;"></div>
      <div style="border-bottom:1px dotted #64748b;height:9mm;"></div>
    </div>
    <div class="cb-foot">
      <span>Gemeinsam lernen, fair bleiben, Erfolge feiern!</span>
      <span>Klassensprecher/in: _______________ · Lehrkraft: _______________</span>
    </div>`;
  }

  if (tplId === 'yearPlan') {
    const rows = draft.yearPlanRows || [];
    const doneCount = rows.filter((r) => r.status === 'Erledigt').length;
    return `<style>${baseCss}
      table.cb-t td { padding: 1.9mm 2mm; font-size: 7.9pt; vertical-align: middle; }
      .yp-check { display:inline-block; width:3.6mm; height:3.6mm; border:1.1px solid #0f172a; text-align:center; line-height:3.4mm; font-size:7pt; font-weight:800; }
      .yp-cat { font-size:7pt; color:#334155; font-weight:700; }
    </style>
    <div class="cb-h1"><span>Jahresplan &amp; Pflichtthemen</span><span class="badge">${escapeHtml(draft.className)}</span></div>
    <div class="cb-meta">
      <span><strong>Schule:</strong> ${escapeHtml(schoolName)}</span>
      <span><strong>${escapeHtml(schoolYearOrDefault(draft.schoolYear))}</strong></span>
      <span><strong>Lehrkraft:</strong> ${escapeHtml(draft.teacherLine || '________________')}</span>
      <span><strong>Durchgenommen:</strong> ${blank ? '____ / ____' : `${doneCount} / ${rows.length} Themen`}</span>
    </div>
    <table class="cb-t">
      <thead>
        <tr>
          <th style="width:6%;text-align:center">✓</th>
          <th style="width:14%">Monat</th>
          <th style="width:38%">Unterrichtsthema / Pflichtthema</th>
          <th style="width:15%">Fach</th>
          <th style="width:12%">Umfang / Stufe</th>
          <th style="width:15%">Schwerpunkt</th>
        </tr>
      </thead>
      <tbody>
        ${rows
          .map(
            (r) => `<tr>
              <td style="text-align:center"><span class="yp-check">${!blank && r.status === 'Erledigt' ? '✓' : ''}</span></td>
              <td><strong>${escapeHtml(blank ? '' : r.month)}</strong></td>
              <td>${escapeHtml(blank ? '' : r.task)}${!blank && r.status === 'In Arbeit' ? ' <em>(läuft)</em>' : ''}</td>
              <td><span class="yp-cat">${escapeHtml(blank ? '' : r.category)}</span></td>
              <td>${escapeHtml(blank ? '' : r.dueDate)}</td>
              <td>${escapeHtml(blank ? '' : r.note)}</td>
            </tr>`
          )
          .join('')}
        ${blank ? Array.from({ length: 6 }).map(() => `<tr style="height:8.5mm"><td style="text-align:center"><span class="yp-check"></span></td><td></td><td></td><td></td><td></td><td></td></tr>`).join('') : ''}
      </tbody>
    </table>
    <div class="cb-foot">
      <span>Stoffverteilungsplan der Pflichtthemen im Schuljahr · jederzeit anpassbar</span>
      <span>${escapeHtml(schoolYearOrDefault(draft.schoolYear))}</span>
    </div>`;
  }

  // duties
  return `<style>${baseCss}
    table.cb-t td { padding: 3.5mm; height: 18mm; vertical-align: middle; font-size: 9.8pt; }
  </style>
  <div class="cb-h1"><span>Ämter- &amp; Ordnungsdienstplan</span><span class="badge">${escapeHtml(draft.className)}</span></div>
  <div class="cb-meta">
    <span><strong>Schule:</strong> ${escapeHtml(schoolName)}</span>
    <span><strong>Zeitraum:</strong> ${escapeHtml(!blank && draft.weekLabel ? draft.weekLabel : '______________________')}</span>
    <span><strong>Raum:</strong> ${escapeHtml(draft.room || '________')}</span>
  </div>
  <table class="cb-t">
    <thead>
      <tr>
        <th style="width:34%">Amt / Klassendienst</th>
        <th style="width:36%">Verantwortliche Schüler/innen</th>
        <th style="width:30%">Bemerkung / Vertretung</th>
      </tr>
    </thead>
    <tbody>
      ${draft.duties
        .map(
          (d) => `<tr>
            <td><strong>${escapeHtml(d.role)}</strong></td>
            <td>${escapeHtml(blank ? '' : d.names)}</td>
            <td>${escapeHtml(blank ? '' : d.note)}</td>
          </tr>`
        )
        .join('')}
    </tbody>
  </table>
  <div class="cb-foot">
    <span>Vielen Dank für eure zuverlässige Mithilfe in der Klassengemeinschaft!</span>
    <span>${escapeHtml(schoolYearOrDefault(draft.schoolYear))}</span>
  </div>`;
}

function schoolYearOrDefault(yr: string): string {
  return yr ? `Schuljahr ${yr}` : 'Schuljahr ________';
}

export const ClassbookModule: React.FC<ClassbookModuleProps> = ({
  schoolName = 'Meine Schule',
  teacherName = 'Lehrkraft',
  classes,
  students,
  inkSaver,
  onToggleInkSaver,
}) => {
  const [activeTpl, setActiveTpl] = useState<ClassbookTemplateId>('week');
  const [accentColor, setAccentColor] = useState('#0284c7');
  const [draft, setDraft] = useState<ClassbookDraft>(() => {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as Partial<ClassbookDraft>;
        const merged = { ...createInitialDraft(teacherName), ...parsed };
        const savedRows = Array.isArray(parsed.yearPlanRows) ? parsed.yearPlanRows : [];
        const isOnlyLegacyAdmin =
          savedRows.length > 0 &&
          savedRows.every((r) => LEGACY_ADMIN_CATEGORIES.has(String(r?.category || '')));
        if (isOnlyLegacyAdmin) {
          merged.yearPlanRows = DEFAULT_YEAR_PLAN_TASKS.map((t, i) => ({ ...t, id: `yp-${i + 1}` }));
        }
        return merged;
      }
    } catch {
      // ignore storage errors
    }
    return createInitialDraft(teacherName);
  });

  // New entry quick form state
  const [newEntryDate, setNewEntryDate] = useState(() => new Date().toLocaleDateString('de-DE'));
  const [newEntryPeriod, setNewEntryPeriod] = useState('1.');
  const [newEntryStudent, setNewEntryStudent] = useState('');
  const [newEntryKind, setNewEntryKind] = useState<ClassbookEntryRow['kind']>('Lob');
  const [newEntryText, setNewEntryText] = useState('');
  const [newEntryMeasure, setNewEntryMeasure] = useState('');

  // New excuse quick form state
  const [newExcStudent, setNewExcStudent] = useState('');
  const [newExcRange, setNewExcRange] = useState('');
  const [newExcReason, setNewExcReason] = useState('');
  const [newExcStatus, setNewExcStatus] = useState<ClassbookExcuseRow['status']>('Offen');

  // Week editor day selector
  const [editDayIdx, setEditDayIdx] = useState(0);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(draft));
    } catch {
      // ignore storage errors
    }
  }, [draft]);

  const classStudents = useMemo(() => {
    if (!draft.selectedClassId) return [];
    return students
      .filter((s) => s.classId === draft.selectedClassId)
      .sort((a, b) => a.lastName.localeCompare(b.lastName, 'de'));
  }, [draft.selectedClassId, students]);

  const studentNames = useMemo(
    () => classStudents.map((s) => `${s.lastName}, ${s.firstName}`),
    [classStudents]
  );

  const currentTplMeta = useMemo(
    () => TEMPLATES.find((t) => t.id === activeTpl) || TEMPLATES[0],
    [activeTpl]
  );

  const previewHtml = useMemo(
    () =>
      renderTemplateHtml(
        activeTpl,
        draft,
        schoolName,
        studentNames,
        accentColor,
        inkSaver,
        classStudents
      ),
    [activeTpl, draft, schoolName, studentNames, accentColor, inkSaver, classStudents]
  );

  const handleSelectClass = (classId: string) => {
    const cls = classes.find((c) => c.id === classId);
    if (!cls) {
      setDraft((prev) => ({
        ...prev,
        selectedClassId: '',
      }));
      return;
    }

    const stuById = new Map(
      students.filter((s) => s.classId === cls.id).map((s) => [s.id, s])
    );

    const autoExcuses: ClassbookExcuseRow[] = [];
    const autoEntries: ClassbookEntryRow[] = [];

    for (const [isoDate, dayMap] of Object.entries(cls.attendance || {})) {
      const formattedDate = isoDate.includes('-')
        ? isoDate.split('-').reverse().join('.')
        : isoDate;
      for (const [stuId, status] of Object.entries(dayMap || {})) {
        const stu = stuById.get(stuId);
        if (!stu) continue;
        const fullName = `${stu.lastName}, ${stu.firstName}`;
        if (status === 'fehlend' || status === 'entschuldigt') {
          autoExcuses.push({
            id: `auto-exc-${isoDate}-${stuId}`,
            date: formattedDate,
            student: fullName,
            periodRange: 'Tag',
            reason: status === 'entschuldigt' ? 'Entschuldigt (aus Anwesenheit)' : 'Fehlend (aus Anwesenheit)',
            status: status === 'entschuldigt' ? 'Entschuldigt' : 'Offen',
          });
        } else if (status === 'verspätet') {
          autoEntries.push({
            id: `auto-late-${isoDate}-${stuId}`,
            date: formattedDate,
            period: '1.',
            student: fullName,
            kind: 'Verspätung',
            text: 'Verspätet (aus Anwesenheit übernommen)',
            measure: '',
            teacher: (teacherName || '').slice(0, 3).toUpperCase(),
          });
        }
      }
    }

    setDraft((prev) => {
      const manualEntries = prev.entries.filter((e) => !e.id.startsWith('auto-late-'));
      const manualExcuses = prev.excuses.filter((e) => !e.id.startsWith('auto-exc-'));
      const nextTeachers = prev.subjectTeachers.map((t, idx) =>
        idx === 0 && cls.subject
          ? { subject: cls.subject, teacher: teacherName || t.teacher, hours: t.hours || '4' }
          : t
      );
      const autoGroups = (cls.groups || []).map((g, idx) => ({
        id: `auto-grp-${g.id || idx}`,
        name: g.name,
        members: g.studentIds
          .map((id) => stuById.get(id))
          .filter(Boolean)
          .map((s) => `${s!.firstName} ${s!.lastName}`)
          .join(', '),
        task: '',
        due: '',
      }));

      return {
        ...prev,
        selectedClassId: classId,
        className: cls.name,
        room: cls.room || prev.room,
        subjectLabel: cls.subject || prev.subjectLabel,
        teacherLine: teacherName || prev.teacherLine,
        seatingRows: cls.seatRows || prev.seatingRows,
        seatingCols: cls.seatCols || prev.seatingCols,
        seatingAutoFill: true,
        useBlankTemplate: false,
        subjectTeachers: nextTeachers,
        excuses: [...autoExcuses, ...manualExcuses],
        entries: [...autoEntries, ...manualEntries],
        groupRows: autoGroups.length > 0 ? autoGroups : prev.groupRows,
      };
    });
  };

  const handleAddEntry = () => {
    if (!newEntryText.trim() && !newEntryStudent.trim()) return;
    const item: ClassbookEntryRow = {
      id: `${Date.now()}`,
      date: newEntryDate,
      period: newEntryPeriod,
      student: newEntryStudent.trim(),
      kind: newEntryKind,
      text: newEntryText.trim(),
      measure: newEntryMeasure.trim(),
      teacher: teacherName.slice(0, 3).toUpperCase(),
    };
    setDraft((prev) => ({ ...prev, entries: [...prev.entries, item], useBlankTemplate: false }));
    setNewEntryStudent('');
    setNewEntryText('');
    setNewEntryMeasure('');
  };

  const handleAddExcuse = () => {
    if (!newExcStudent.trim()) return;
    const item: ClassbookExcuseRow = {
      id: `${Date.now()}`,
      date: new Date().toLocaleDateString('de-DE'),
      student: newExcStudent.trim(),
      periodRange: newExcRange.trim() || '1 Tag',
      reason: newExcReason.trim(),
      status: newExcStatus,
    };
    setDraft((prev) => ({ ...prev, excuses: [...prev.excuses, item], useBlankTemplate: false }));
    setNewExcStudent('');
    setNewExcRange('');
    setNewExcReason('');
  };

  const handlePrintCurrent = () => {
    const html = draft.duplicateBothSides
      ? `<div class="cb-page">${previewHtml}</div><div class="cb-page">${previewHtml}</div>`
      : previewHtml;
    const suffix = draft.duplicateBothSides ? ' (Beidseitig gleich)' : '';
    openPrintDoc(html, `Klassenbuch – ${currentTplMeta.label}${suffix}`);
  };

  const handlePrintBundle = () => {
    const allOrder: ClassbookTemplateId[] = [
      'cover',
      'timetable',
      'seating',
      'week',
      'attendance',
      'entries',
      'lateAndMissing',
      'homework',
      'examsLog',
      'readingAndProjects',
      'groupWork',
      'tripsAndEvents',
      'reflectionAndGoals',
      'excuses',
      'parentContacts',
      'duties',
      'yearPlan',
    ];
    const html = allOrder
      .map((id) => {
        const page = `<div class="cb-page">${renderTemplateHtml(
          id,
          draft,
          schoolName,
          studentNames,
          accentColor,
          inkSaver,
          classStudents
        )}</div>`;
        return draft.duplicateBothSides ? `${page}${page}` : page;
      })
      .join('');
    openPrintDoc(
      html,
      `Klassenbuch-Komplettpaket – ${draft.className}${draft.duplicateBothSides ? ' (Beidseitig gleich)' : ''}`
    );
  };

  return (
    <div className="flex h-full overflow-hidden">
      {/* Left Template Picker Sidebar */}
      <aside className="no-print hidden w-68 shrink-0 flex-col border-r border-slate-200 bg-white md:flex dark:border-slate-800 dark:bg-[#141720]">
        <div className="border-b border-slate-200 p-4 dark:border-slate-800">
          <h1 className="font-display text-base font-bold text-slate-900 dark:text-white">
            Klassenbuch
          </h1>
          <p className="mt-0.5 text-xs text-slate-500">
            Vorlagen blanko oder mit Einträgen gestalten &amp; auf A4 drucken.
          </p>
        </div>

        <nav className="flex-1 space-y-1 overflow-y-auto p-3">
          {TEMPLATES.map((tpl) => {
            const Icon = tpl.icon;
            const active = activeTpl === tpl.id;
            return (
              <button
                key={tpl.id}
                onClick={() => setActiveTpl(tpl.id)}
                className={`flex w-full items-start gap-2.5 rounded-xl px-3 py-2.5 text-left transition-colors ${
                  active
                    ? 'bg-[var(--accent)] text-white'
                    : 'text-slate-700 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800'
                }`}
              >
                <Icon className="mt-0.5 h-4 w-4 shrink-0" />
                <div className="min-w-0">
                  <div className="truncate text-xs font-semibold">{tpl.label}</div>
                  <div className={`mt-0.5 line-clamp-1 text-[11px] ${active ? 'text-white/80' : 'text-slate-400'}`}>
                    A4 Hochformat
                  </div>
                </div>
              </button>
            );
          })}
        </nav>

        <div className="border-t border-slate-200 p-3 dark:border-slate-800">
          <button
            onClick={handlePrintBundle}
            className="flex w-full items-center justify-center gap-2 rounded-xl border border-slate-200 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
            title={`Druckt alle ${TEMPLATES.length} Klassenbuch-Seiten zusammen${draft.duplicateBothSides ? ' (jeweils 2× identisch für beidseitigen Druck)' : ''} auf A4 Hochformat`}
          >
            <Files className="h-3.5 w-3.5" /> Komplettpaket ({draft.duplicateBothSides ? TEMPLATES.length * 2 : TEMPLATES.length} Seiten)
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex min-w-0 flex-1 flex-col overflow-hidden">
        {/* Toolbar */}
        <div className="no-print flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 bg-white px-4 py-2.5 dark:border-slate-800 dark:bg-[#141720]">
          <div className="flex items-center gap-1.5 overflow-x-auto md:hidden">
            {TEMPLATES.map((t) => (
              <button
                key={t.id}
                onClick={() => setActiveTpl(t.id)}
                className={`rounded-lg px-2.5 py-1 text-xs font-medium whitespace-nowrap ${
                  activeTpl === t.id ? 'bg-[var(--accent)] text-white' : 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-200'
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>

          <div className="hidden md:block">
            <div className="text-sm font-semibold text-slate-900 dark:text-white">{currentTplMeta.label}</div>
            <div className="text-[11px] text-slate-500">{currentTplMeta.desc}</div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {/* Blanko vs Mit Einträgen Toggle */}
            <div className="inline-flex rounded-lg border border-slate-200 p-0.5 text-[11px] font-semibold dark:border-slate-700">
              <button
                onClick={() => setDraft((p) => ({ ...p, useBlankTemplate: false }))}
                className={`rounded-md px-2.5 py-1 transition-colors whitespace-nowrap ${
                  !draft.useBlankTemplate ? 'bg-slate-900 text-white dark:bg-white dark:text-slate-900' : 'text-slate-600 dark:text-slate-300'
                }`}
              >
                Mit Einträgen
              </button>
              <button
                onClick={() => setDraft((p) => ({ ...p, useBlankTemplate: true }))}
                className={`rounded-md px-2.5 py-1 transition-colors whitespace-nowrap ${
                  draft.useBlankTemplate ? 'bg-slate-900 text-white dark:bg-white dark:text-slate-900' : 'text-slate-600 dark:text-slate-300'
                }`}
              >
                Blanko
              </button>
            </div>

            <button
              onClick={onToggleInkSaver}
              className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-medium whitespace-nowrap transition-colors ${
                inkSaver
                  ? 'border-slate-900 bg-slate-900 text-white dark:border-white dark:bg-white dark:text-slate-900'
                  : 'border-slate-200 text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200'
              }`}
            >
              <Droplets className="h-3.5 w-3.5" />
              Tinte sparen
            </button>

            <button
              type="button"
              onClick={() =>
                setDraft((p) => ({ ...p, duplicateBothSides: !p.duplicateBothSides }))
              }
              title="Druckt dasselbe Blatt automatisch 2× (Vorder- und Rückseite identisch bei Duplexdruck)"
              className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-medium whitespace-nowrap transition-colors ${
                draft.duplicateBothSides
                  ? 'border-indigo-600 bg-indigo-600 text-white'
                  : 'border-slate-200 text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200'
              }`}
            >
              <Copy className="h-3.5 w-3.5" />
              {draft.duplicateBothSides ? 'Beidseitig gleich: AN' : 'Beidseitig gleich'}
            </button>

            <button
              onClick={handlePrintCurrent}
              className="inline-flex items-center gap-1.5 rounded-lg bg-[var(--accent)] px-4 py-1.5 text-xs font-semibold text-white hover:bg-[var(--accent-hover)]"
            >
              <Printer className="h-3.5 w-3.5" />{' '}
              {draft.duplicateBothSides
                ? 'Beidseitig gleich drucken (2×)'
                : 'A4 Hochformat drucken'}
            </button>
          </div>
        </div>

        {/* Editor Controls + Live A4 Preview */}
        <div className="flex min-h-0 flex-1 flex-col lg:flex-row">
          {/* Controls & Entry Editor */}
          <div className="w-full shrink-0 space-y-4 overflow-y-auto border-b border-slate-200 bg-white p-4 lg:w-88 lg:border-r lg:border-b-0 dark:border-slate-800 dark:bg-[#141720]">
            {/* Shared Header Fields */}
            <div className="space-y-2.5 text-xs">
              <div>
                <label className="mb-1 block font-medium text-slate-600 dark:text-slate-300">
                  Klasse auswählen (füllt alles automatisch)
                </label>
                <select
                  value={draft.selectedClassId}
                  onChange={(e) => handleSelectClass(e.target.value)}
                  className="w-full rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 font-medium dark:border-slate-700 dark:bg-slate-900"
                >
                  <option value="">Ohne Klassenliste (eigener Name / blanko)</option>
                  {classes.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name} {c.subject ? `· ${c.subject}` : ''} {c.room ? `(${c.room})` : ''}
                    </option>
                  ))}
                </select>
                {draft.selectedClassId && (
                  <p className="mt-1 rounded-md bg-emerald-50 px-2 py-1 text-[10px] font-medium text-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-300">
                    ✓ Automatisch übernommen: {classStudents.length} Schüler/innen, Raum, Fach,
                    Sitzplan, Elternkontakte{draft.excuses.some((e) => e.id.startsWith('auto-exc-')) || draft.entries.some((e) => e.id.startsWith('auto-late-')) ? ' & Fehlzeiten/Verspätungen' : ''}.
                  </p>
                )}
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="mb-1 block text-slate-500">Klasse</label>
                  <input
                    value={draft.className}
                    onChange={(e) => setDraft((p) => ({ ...p, className: e.target.value }))}
                    className="w-full rounded-lg border border-slate-200 px-2.5 py-1.5 dark:border-slate-700 dark:bg-slate-900"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-slate-500">Schuljahr</label>
                  <input
                    value={draft.schoolYear}
                    onChange={(e) => setDraft((p) => ({ ...p, schoolYear: e.target.value }))}
                    className="w-full rounded-lg border border-slate-200 px-2.5 py-1.5 dark:border-slate-700 dark:bg-slate-900"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-slate-500">Raum</label>
                  <input
                    value={draft.room}
                    onChange={(e) => setDraft((p) => ({ ...p, room: e.target.value }))}
                    placeholder="z. B. Raum E10"
                    className="w-full rounded-lg border border-slate-200 px-2.5 py-1.5 dark:border-slate-700 dark:bg-slate-900"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-slate-500">Klassenleitung</label>
                  <input
                    value={draft.teacherLine}
                    onChange={(e) => setDraft((p) => ({ ...p, teacherLine: e.target.value }))}
                    className="w-full rounded-lg border border-slate-200 px-2.5 py-1.5 dark:border-slate-700 dark:bg-slate-900"
                  />
                </div>
              </div>

              {!inkSaver && (
                <div>
                  <label className="mb-1 block text-slate-500">Farbe</label>
                  <div className="flex gap-2">
                    {['#0284c7', '#7c3aed', '#059669', '#dc2626', '#d97706', '#0f172a'].map((col) => (
                      <button
                        key={col}
                        onClick={() => setAccentColor(col)}
                        className={`h-6 w-6 rounded-full border-2 ${accentColor === col ? 'border-slate-900 dark:border-white' : 'border-transparent'}`}
                        style={{ backgroundColor: col }}
                        aria-label={`Farbe ${col}`}
                      />
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Template-Specific Controls */}
            <div className="space-y-3 border-t border-slate-200 pt-3.5 text-xs dark:border-slate-800">
              {activeTpl === 'cover' && (
                <>
                  <div>
                    <label className="mb-1 block text-slate-500">Stellvertretung</label>
                    <input
                      value={draft.deputyLine}
                      onChange={(e) => setDraft((p) => ({ ...p, deputyLine: e.target.value }))}
                      className="w-full rounded-lg border border-slate-200 px-2.5 py-1.5 dark:border-slate-700 dark:bg-slate-900"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <div className="font-medium text-slate-700 dark:text-slate-200">Fachlehrer-Übersicht</div>
                    {draft.subjectTeachers.map((st, idx) => (
                      <div key={idx} className="grid grid-cols-3 gap-1">
                        <input
                          value={st.subject}
                          onChange={(e) =>
                            setDraft((p) => {
                              const next = [...p.subjectTeachers];
                              next[idx] = { ...next[idx], subject: e.target.value };
                              return { ...p, subjectTeachers: next };
                            })
                          }
                          placeholder="Fach"
                          className="rounded-md border border-slate-200 px-2 py-1 dark:border-slate-700 dark:bg-slate-900"
                        />
                        <input
                          value={st.teacher}
                          onChange={(e) =>
                            setDraft((p) => {
                              const next = [...p.subjectTeachers];
                              next[idx] = { ...next[idx], teacher: e.target.value };
                              return { ...p, subjectTeachers: next };
                            })
                          }
                          placeholder="Lehrkraft"
                          className="rounded-md border border-slate-200 px-2 py-1 dark:border-slate-700 dark:bg-slate-900"
                        />
                        <input
                          value={st.hours}
                          onChange={(e) =>
                            setDraft((p) => {
                              const next = [...p.subjectTeachers];
                              next[idx] = { ...next[idx], hours: e.target.value };
                              return { ...p, subjectTeachers: next };
                            })
                          }
                          placeholder="Std."
                          className="rounded-md border border-slate-200 px-2 py-1 dark:border-slate-700 dark:bg-slate-900"
                        />
                      </div>
                    ))}
                  </div>
                  <div>
                    <label className="mb-1 block text-slate-500">Kontakte &amp; Hinweise</label>
                    <textarea
                      rows={2}
                      value={draft.emergencyNotes}
                      onChange={(e) => setDraft((p) => ({ ...p, emergencyNotes: e.target.value }))}
                      className="w-full rounded-lg border border-slate-200 px-2.5 py-1.5 dark:border-slate-700 dark:bg-slate-900"
                    />
                  </div>
                </>
              )}

              {activeTpl === 'week' && (
                <>
                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className="mb-1 block text-slate-500">KW / Zeitraum</label>
                      <input
                        value={draft.weekLabel}
                        onChange={(e) => setDraft((p) => ({ ...p, weekLabel: e.target.value }))}
                        placeholder="z. B. KW 38"
                        className="w-full rounded-lg border border-slate-200 px-2.5 py-1.5 dark:border-slate-700 dark:bg-slate-900"
                      />
                    </div>
                    <div>
                      <label className="mb-1 block text-slate-500">Stunden pro Tag</label>
                      <div className="grid grid-cols-2 gap-1">
                        {([6, 8] as const).map((n) => (
                          <button
                            key={n}
                            onClick={() => setDraft((p) => ({ ...p, periodsPerDay: n }))}
                            className={`rounded-lg py-1.5 font-medium ${draft.periodsPerDay === n ? 'bg-[var(--accent)] text-white' : 'border border-slate-200 dark:border-slate-700'}`}
                          >
                            {n} Std.
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>

                  {!draft.useBlankTemplate && (
                    <div className="space-y-2 border-t border-slate-100 pt-2 dark:border-slate-800">
                      <div className="flex flex-wrap gap-1">
                        {WEEK_DAYS.map((d, idx) => (
                          <button
                            key={d}
                            onClick={() => setEditDayIdx(idx)}
                            className={`rounded-md px-2 py-1 text-[11px] font-medium ${editDayIdx === idx ? 'bg-slate-900 text-white dark:bg-white dark:text-slate-900' : 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300'}`}
                          >
                            {d.slice(0, 2)}
                          </button>
                        ))}
                      </div>
                      <div className="space-y-2">
                        {Array.from({ length: draft.periodsPerDay }).map((_, pIdx) => {
                          const key = `${editDayIdx}-${pIdx + 1}`;
                          const slot = draft.weekSlots[key] || {
                            subject: '',
                            topic: '',
                            homework: '',
                            missing: '',
                            sign: '',
                          };
                          const patch = (u: Partial<ClassbookWeekSlot>) =>
                            setDraft((p) => ({
                              ...p,
                              weekSlots: { ...p.weekSlots, [key]: { ...slot, ...u } },
                            }));
                          return (
                            <div key={key} className="rounded-lg border border-slate-200 p-2 dark:border-slate-700">
                              <div className="mb-1 flex items-center justify-between text-[11px] font-semibold text-slate-600 dark:text-slate-300">
                                <span>{WEEK_DAYS[editDayIdx]} · {pIdx + 1}. Std.</span>
                              </div>
                              <div className="grid grid-cols-2 gap-1">
                                <input value={slot.subject} onChange={(e) => patch({ subject: e.target.value })} placeholder="Fach" className="rounded border border-slate-200 px-2 py-1 dark:border-slate-700 dark:bg-slate-900" />
                                <input value={slot.sign} onChange={(e) => patch({ sign: e.target.value })} placeholder="Kürzel" className="rounded border border-slate-200 px-2 py-1 dark:border-slate-700 dark:bg-slate-900" />
                              </div>
                              <input value={slot.topic} onChange={(e) => patch({ topic: e.target.value })} placeholder="Stundenthema / Inhalt" className="mt-1 w-full rounded border border-slate-200 px-2 py-1 dark:border-slate-700 dark:bg-slate-900" />
                              <div className="mt-1 grid grid-cols-2 gap-1">
                                <input value={slot.homework} onChange={(e) => patch({ homework: e.target.value })} placeholder="Hausaufgabe" className="rounded border border-slate-200 px-2 py-1 dark:border-slate-700 dark:bg-slate-900" />
                                <input value={slot.missing} onChange={(e) => patch({ missing: e.target.value })} placeholder="Fehlend" className="rounded border border-slate-200 px-2 py-1 dark:border-slate-700 dark:bg-slate-900" />
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  )}
                </>
              )}

              {activeTpl === 'attendance' && (
                <>
                  <div>
                    <label className="mb-1 block text-slate-500">Monat / Zeitraum</label>
                    <input
                      value={draft.monthLabel}
                      onChange={(e) => setDraft((p) => ({ ...p, monthLabel: e.target.value }))}
                      placeholder="z. B. Oktober 2026"
                      className="w-full rounded-lg border border-slate-200 px-2.5 py-1.5 dark:border-slate-700 dark:bg-slate-900"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-slate-500">Tages-Spalten</label>
                    <div className="grid grid-cols-4 gap-1">
                      {([10, 16, 22, 31] as const).map((c) => (
                        <button
                          key={c}
                          onClick={() => setDraft((p) => ({ ...p, attendanceCols: c }))}
                          className={`rounded-lg py-1.5 font-medium ${draft.attendanceCols === c ? 'bg-[var(--accent)] text-white' : 'border border-slate-200 dark:border-slate-700'}`}
                        >
                          {c}
                        </button>
                      ))}
                    </div>
                  </div>
                  {(draft.useBlankTemplate || studentNames.length === 0) && (
                    <div>
                      <label className="mb-1 flex justify-between text-slate-500">
                        <span>Blanko-Zeilen</span>
                        <span className="font-mono-tabular">{draft.blankRows}</span>
                      </label>
                      <input
                        type="range"
                        min={12}
                        max={32}
                        value={draft.blankRows}
                        onChange={(e) => setDraft((p) => ({ ...p, blankRows: Number(e.target.value) }))}
                        className="w-full accent-[var(--accent)]"
                      />
                    </div>
                  )}
                </>
              )}

              {activeTpl === 'entries' && (
                <div className="space-y-2.5">
                  <div className="font-semibold text-slate-800 dark:text-slate-100">Neuen Eintrag hinzufügen</div>
                  <div className="grid grid-cols-2 gap-1.5">
                    <input value={newEntryDate} onChange={(e) => setNewEntryDate(e.target.value)} placeholder="Datum" className="rounded-lg border border-slate-200 px-2 py-1.5 dark:border-slate-700 dark:bg-slate-900" />
                    <input value={newEntryPeriod} onChange={(e) => setNewEntryPeriod(e.target.value)} placeholder="Std." className="rounded-lg border border-slate-200 px-2 py-1.5 dark:border-slate-700 dark:bg-slate-900" />
                  </div>
                  <input value={newEntryStudent} onChange={(e) => setNewEntryStudent(e.target.value)} placeholder="Name Schüler/in" className="w-full rounded-lg border border-slate-200 px-2.5 py-1.5 dark:border-slate-700 dark:bg-slate-900" />
                  <select
                    value={newEntryKind}
                    onChange={(e) => setNewEntryKind(e.target.value as ClassbookEntryRow['kind'])}
                    className="w-full rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 dark:border-slate-700 dark:bg-slate-900"
                  >
                    <option value="Lob">Lob</option>
                    <option value="Hinweis">Hinweis</option>
                    <option value="Material">Material vergessen</option>
                    <option value="Verspätung">Verspätung</option>
                    <option value="Tadel">Tadel / Vorfall</option>
                  </select>
                  <textarea rows={2} value={newEntryText} onChange={(e) => setNewEntryText(e.target.value)} placeholder="Was ist passiert / wofür gibt es Lob?" className="w-full rounded-lg border border-slate-200 px-2.5 py-1.5 dark:border-slate-700 dark:bg-slate-900" />
                  <input value={newEntryMeasure} onChange={(e) => setNewEntryMeasure(e.target.value)} placeholder="Maßnahme / Bemerkung (optional)" className="w-full rounded-lg border border-slate-200 px-2.5 py-1.5 dark:border-slate-700 dark:bg-slate-900" />
                  <button
                    onClick={handleAddEntry}
                    className="flex w-full items-center justify-center gap-1.5 rounded-lg bg-[var(--accent)] py-1.5 font-semibold text-white hover:bg-[var(--accent-hover)]"
                  >
                    <Plus className="h-3.5 w-3.5" /> Eintrag übernehmen
                  </button>

                  {draft.entries.length > 0 && (
                    <div className="space-y-1.5 border-t border-slate-200 pt-2 dark:border-slate-800">
                      <div className="text-[11px] font-medium text-slate-500">{draft.entries.length} Einträge</div>
                      {draft.entries.map((e) => (
                        <div key={e.id} className="flex items-start justify-between gap-2 rounded-lg border border-slate-200 p-2 dark:border-slate-700">
                          <div className="min-w-0">
                            <div className="truncate font-semibold">{e.kind} · {e.student || 'Klasse'}</div>
                            <div className="truncate text-[11px] text-slate-500">{e.text}</div>
                          </div>
                          <button
                            onClick={() => setDraft((p) => ({ ...p, entries: p.entries.filter((x) => x.id !== e.id) }))}
                            className="shrink-0 text-slate-400 hover:text-rose-600"
                            aria-label="Eintrag löschen"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {activeTpl === 'homework' && (
                <>
                  <div>
                    <label className="mb-1 block text-slate-500">Fach</label>
                    <input
                      value={draft.subjectLabel}
                      onChange={(e) => setDraft((p) => ({ ...p, subjectLabel: e.target.value }))}
                      placeholder="z. B. Mathematik"
                      className="w-full rounded-lg border border-slate-200 px-2.5 py-1.5 dark:border-slate-700 dark:bg-slate-900"
                    />
                  </div>
                  {(draft.useBlankTemplate || studentNames.length === 0) && (
                    <div>
                      <label className="mb-1 flex justify-between text-slate-500">
                        <span>Blanko-Zeilen</span>
                        <span className="font-mono-tabular">{draft.blankRows}</span>
                      </label>
                      <input
                        type="range"
                        min={12}
                        max={32}
                        value={draft.blankRows}
                        onChange={(e) => setDraft((p) => ({ ...p, blankRows: Number(e.target.value) }))}
                        className="w-full accent-[var(--accent)]"
                      />
                    </div>
                  )}
                </>
              )}

              {activeTpl === 'excuses' && (
                <div className="space-y-2.5">
                  <div className="font-semibold text-slate-800 dark:text-slate-100">Krankmeldung erfassen</div>
                  <input value={newExcStudent} onChange={(e) => setNewExcStudent(e.target.value)} placeholder="Name Schüler/in" className="w-full rounded-lg border border-slate-200 px-2.5 py-1.5 dark:border-slate-700 dark:bg-slate-900" />
                  <input value={newExcRange} onChange={(e) => setNewExcRange(e.target.value)} placeholder="Zeitraum (z. B. 12.10.–14.10.)" className="w-full rounded-lg border border-slate-200 px-2.5 py-1.5 dark:border-slate-700 dark:bg-slate-900" />
                  <input value={newExcReason} onChange={(e) => setNewExcReason(e.target.value)} placeholder="Grund / Bemerkung" className="w-full rounded-lg border border-slate-200 px-2.5 py-1.5 dark:border-slate-700 dark:bg-slate-900" />
                  <select
                    value={newExcStatus}
                    onChange={(e) => setNewExcStatus(e.target.value as ClassbookExcuseRow['status'])}
                    className="w-full rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 dark:border-slate-700 dark:bg-slate-900"
                  >
                    <option value="Offen">Offen</option>
                    <option value="Entschuldigt">Entschuldigt</option>
                    <option value="Attest">Attest liegt vor</option>
                  </select>
                  <button
                    onClick={handleAddExcuse}
                    className="flex w-full items-center justify-center gap-1.5 rounded-lg bg-[var(--accent)] py-1.5 font-semibold text-white hover:bg-[var(--accent-hover)]"
                  >
                    <Plus className="h-3.5 w-3.5" /> Hinzufügen
                  </button>
                  {draft.excuses.length > 0 && (
                    <div className="space-y-1 border-t border-slate-200 pt-2 dark:border-slate-800">
                      {draft.excuses.map((r) => (
                        <div key={r.id} className="flex items-center justify-between gap-2 rounded-lg border border-slate-200 px-2 py-1.5 dark:border-slate-700">
                          <span className="truncate">{r.student} ({r.status})</span>
                          <button onClick={() => setDraft((p) => ({ ...p, excuses: p.excuses.filter((x) => x.id !== r.id) }))} className="text-slate-400 hover:text-rose-600">
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {activeTpl === 'duties' && (
                <div className="space-y-2">
                  <div className="font-semibold text-slate-800 dark:text-slate-100">Dienste &amp; Zuständigkeiten</div>
                  {draft.duties.map((d, idx) => (
                    <div key={idx} className="grid grid-cols-2 gap-1">
                      <input
                        value={d.role}
                        onChange={(e) =>
                          setDraft((p) => {
                            const next = [...p.duties];
                            next[idx] = { ...next[idx], role: e.target.value };
                            return { ...p, duties: next };
                          })
                        }
                        className="rounded-md border border-slate-200 px-2 py-1 font-medium dark:border-slate-700 dark:bg-slate-900"
                      />
                      <input
                        value={d.names}
                        onChange={(e) =>
                          setDraft((p) => {
                            const next = [...p.duties];
                            next[idx] = { ...next[idx], names: e.target.value };
                            return { ...p, duties: next };
                          })
                        }
                        placeholder="Namen (optional)"
                        className="rounded-md border border-slate-200 px-2 py-1 dark:border-slate-700 dark:bg-slate-900"
                      />
                    </div>
                  ))}
                </div>
              )}

              {activeTpl === 'seating' && (
                <div className="space-y-2.5">
                  <div className="font-semibold text-slate-800 dark:text-slate-100">Sitzordnung anpassen</div>
                  <div className="grid grid-cols-2 gap-1.5">
                    <button
                      onClick={() => setDraft((p) => ({ ...p, seatingDeskType: 'double' }))}
                      className={`rounded-lg py-1.5 font-medium ${(draft.seatingDeskType || 'double') === 'double' ? 'bg-[var(--accent)] text-white' : 'border border-slate-200 dark:border-slate-700'}`}
                    >
                      Doppeltische
                    </button>
                    <button
                      onClick={() => setDraft((p) => ({ ...p, seatingDeskType: 'single' }))}
                      className={`rounded-lg py-1.5 font-medium ${draft.seatingDeskType === 'single' ? 'bg-[var(--accent)] text-white' : 'border border-slate-200 dark:border-slate-700'}`}
                    >
                      Einzeltische
                    </button>
                  </div>
                  <div>
                    <label className="mb-1 flex justify-between text-slate-500"><span>Reihen (hintereinander)</span><span className="font-mono-tabular">{draft.seatingRows || 4}</span></label>
                    <input type="range" min={2} max={6} value={draft.seatingRows || 4} onChange={(e) => setDraft((p) => ({ ...p, seatingRows: Number(e.target.value) }))} className="w-full accent-[var(--accent)]" />
                  </div>
                  <div>
                    <label className="mb-1 flex justify-between text-slate-500"><span>Spalten (nebeneinander)</span><span className="font-mono-tabular">{draft.seatingCols || 3}</span></label>
                    <input type="range" min={2} max={4} value={draft.seatingCols || 3} onChange={(e) => setDraft((p) => ({ ...p, seatingCols: Number(e.target.value) }))} className="w-full accent-[var(--accent)]" />
                  </div>
                  <label className="flex items-center gap-2 text-slate-600 dark:text-slate-300">
                    <input
                      type="checkbox"
                      checked={draft.seatingAutoFill ?? true}
                      onChange={(e) => setDraft((p) => ({ ...p, seatingAutoFill: e.target.checked }))}
                      className="h-4 w-4 accent-[var(--accent)]"
                    />
                    Schülernamen der gewählten Klasse eintragen
                  </label>
                </div>
              )}

              {activeTpl === 'timetable' && (
                <div className="space-y-2.5">
                  <div className="grid grid-cols-2 gap-1.5">
                    {([6, 8] as const).map((n) => (
                      <button
                        key={n}
                        onClick={() => setDraft((p) => ({ ...p, periodsPerDay: n }))}
                        className={`rounded-lg py-1.5 font-medium ${draft.periodsPerDay === n ? 'bg-[var(--accent)] text-white' : 'border border-slate-200 dark:border-slate-700'}`}
                      >
                        {n} Stunden
                      </button>
                    ))}
                  </div>
                  <div>
                    <label className="mb-1 block text-slate-500">Pausenzeiten-Hinweis</label>
                    <textarea
                      rows={2}
                      value={draft.pauseNotes || ''}
                      onChange={(e) => setDraft((p) => ({ ...p, pauseNotes: e.target.value }))}
                      className="w-full rounded-lg border border-slate-200 px-2.5 py-1.5 dark:border-slate-700 dark:bg-slate-900"
                    />
                  </div>
                  <p className="text-[11px] text-slate-500">Tipp: Im Blanko-Modus wird der Stundenplan sauber zum Ausfüllen per Hand gedruckt.</p>
                </div>
              )}

              {activeTpl === 'examsLog' && (
                <div className="space-y-2.5">
                  <div className="font-semibold text-slate-800 dark:text-slate-100">Klassenarbeit / Test eintragen</div>
                  <button
                    onClick={() =>
                      setDraft((p) => ({
                        ...p,
                        useBlankTemplate: false,
                        examLogRows: [
                          ...(p.examLogRows || []),
                          {
                            id: `${Date.now()}`,
                            date: new Date().toLocaleDateString('de-DE'),
                            subject: p.subjectLabel || 'Mathematik',
                            topic: '',
                            duration: '45 Min.',
                            returnDate: '',
                          },
                        ],
                      }))
                    }
                    className="flex w-full items-center justify-center gap-1.5 rounded-lg bg-[var(--accent)] py-1.5 font-semibold text-white hover:bg-[var(--accent-hover)]"
                  >
                    <Plus className="h-3.5 w-3.5" /> Termin hinzufügen
                  </button>
                  {(draft.examLogRows || []).map((row, idx) => (
                    <div key={row.id} className="space-y-1 rounded-lg border border-slate-200 p-2 dark:border-slate-700">
                      <div className="flex gap-1">
                        <input
                          value={row.date}
                          onChange={(e) =>
                            setDraft((p) => {
                              const next = [...p.examLogRows];
                              next[idx] = { ...next[idx], date: e.target.value };
                              return { ...p, examLogRows: next };
                            })
                          }
                          placeholder="Datum"
                          className="w-24 rounded border border-slate-200 px-2 py-1 dark:border-slate-700 dark:bg-slate-900"
                        />
                        <input
                          value={row.subject}
                          onChange={(e) =>
                            setDraft((p) => {
                              const next = [...p.examLogRows];
                              next[idx] = { ...next[idx], subject: e.target.value };
                              return { ...p, examLogRows: next };
                            })
                          }
                          placeholder="Fach"
                          className="flex-1 rounded border border-slate-200 px-2 py-1 dark:border-slate-700 dark:bg-slate-900"
                        />
                        <button
                          onClick={() =>
                            setDraft((p) => ({
                              ...p,
                              examLogRows: p.examLogRows.filter((x) => x.id !== row.id),
                            }))
                          }
                          className="text-slate-400 hover:text-rose-600"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                      <input
                        value={row.topic}
                        onChange={(e) =>
                          setDraft((p) => {
                            const next = [...p.examLogRows];
                            next[idx] = { ...next[idx], topic: e.target.value };
                            return { ...p, examLogRows: next };
                          })
                        }
                        placeholder="Thema / Bereich"
                        className="w-full rounded border border-slate-200 px-2 py-1 dark:border-slate-700 dark:bg-slate-900"
                      />
                    </div>
                  ))}
                </div>
              )}

              {activeTpl === 'readingAndProjects' && (
                <div className="space-y-2.5">
                  <div className="font-semibold text-slate-800 dark:text-slate-100">Referat / Lektüre / Projekt eintragen</div>
                  <button
                    onClick={() =>
                      setDraft((p) => ({
                        ...p,
                        useBlankTemplate: false,
                        projectRows: [
                          ...(p.projectRows || []),
                          {
                            id: `${Date.now()}`,
                            date: new Date().toLocaleDateString('de-DE'),
                            student: '',
                            kind: 'Referat',
                            topic: '',
                            status: 'Geplant',
                          },
                        ],
                      }))
                    }
                    className="flex w-full items-center justify-center gap-1.5 rounded-lg bg-[var(--accent)] py-1.5 font-semibold text-white hover:bg-[var(--accent-hover)]"
                  >
                    <Plus className="h-3.5 w-3.5" /> Eintrag hinzufügen
                  </button>
                  {(draft.projectRows || []).map((row, idx) => (
                    <div key={row.id} className="space-y-1 rounded-lg border border-slate-200 p-2 dark:border-slate-700">
                      <div className="flex gap-1">
                        <input
                          value={row.student}
                          onChange={(e) =>
                            setDraft((p) => {
                              const next = [...(p.projectRows || [])];
                              next[idx] = { ...next[idx], student: e.target.value };
                              return { ...p, projectRows: next };
                            })
                          }
                          placeholder="Schüler/in / Team"
                          className="flex-1 rounded border border-slate-200 px-2 py-1 dark:border-slate-700 dark:bg-slate-900"
                        />
                        <select
                          value={row.kind}
                          onChange={(e) =>
                            setDraft((p) => {
                              const next = [...(p.projectRows || [])];
                              next[idx] = { ...next[idx], kind: e.target.value as typeof row.kind };
                              return { ...p, projectRows: next };
                            })
                          }
                          className="rounded border border-slate-200 bg-white px-1.5 py-1 dark:border-slate-700 dark:bg-slate-900"
                        >
                          <option value="Referat">Referat</option>
                          <option value="Buchvorstellung">Buch</option>
                          <option value="Projekt">Projekt</option>
                          <option value="Plakat">Plakat</option>
                          <option value="GFS">GFS</option>
                        </select>
                        <button
                          onClick={() =>
                            setDraft((p) => ({
                              ...p,
                              projectRows: (p.projectRows || []).filter((x) => x.id !== row.id),
                            }))
                          }
                          className="text-slate-400 hover:text-rose-600"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                      <input
                        value={row.topic}
                        onChange={(e) =>
                          setDraft((p) => {
                            const next = [...(p.projectRows || [])];
                            next[idx] = { ...next[idx], topic: e.target.value };
                            return { ...p, projectRows: next };
                          })
                        }
                        placeholder="Thema / Buchtitel"
                        className="w-full rounded border border-slate-200 px-2 py-1 dark:border-slate-700 dark:bg-slate-900"
                      />
                    </div>
                  ))}
                </div>
              )}

              {activeTpl === 'groupWork' && (
                <div className="space-y-2.5">
                  <div className="font-semibold text-slate-800 dark:text-slate-100">Teams &amp; Aufgaben</div>
                  <button
                    onClick={() =>
                      setDraft((p) => ({
                        ...p,
                        useBlankTemplate: false,
                        groupRows: [
                          ...(p.groupRows || []),
                          {
                            id: `${Date.now()}`,
                            name: `Team ${(p.groupRows || []).length + 1}`,
                            members: '',
                            task: '',
                            due: '',
                          },
                        ],
                      }))
                    }
                    className="flex w-full items-center justify-center gap-1.5 rounded-lg bg-[var(--accent)] py-1.5 font-semibold text-white hover:bg-[var(--accent-hover)]"
                  >
                    <Plus className="h-3.5 w-3.5" /> Team hinzufügen
                  </button>
                  {(draft.groupRows || []).map((g, idx) => (
                    <div key={g.id} className="space-y-1 rounded-lg border border-slate-200 p-2 dark:border-slate-700">
                      <div className="flex gap-1">
                        <input
                          value={g.name}
                          onChange={(e) =>
                            setDraft((p) => {
                              const next = [...(p.groupRows || [])];
                              next[idx] = { ...next[idx], name: e.target.value };
                              return { ...p, groupRows: next };
                            })
                          }
                          placeholder="Team-Name"
                          className="flex-1 rounded border border-slate-200 px-2 py-1 font-semibold dark:border-slate-700 dark:bg-slate-900"
                        />
                        <button
                          onClick={() =>
                            setDraft((p) => ({
                              ...p,
                              groupRows: (p.groupRows || []).filter((x) => x.id !== g.id),
                            }))
                          }
                          className="text-slate-400 hover:text-rose-600"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                      <input
                        value={g.members}
                        onChange={(e) =>
                          setDraft((p) => {
                            const next = [...(p.groupRows || [])];
                            next[idx] = { ...next[idx], members: e.target.value };
                            return { ...p, groupRows: next };
                          })
                        }
                        placeholder="Mitglieder (kommagetrennt)"
                        className="w-full rounded border border-slate-200 px-2 py-1 dark:border-slate-700 dark:bg-slate-900"
                      />
                      <input
                        value={g.task}
                        onChange={(e) =>
                          setDraft((p) => {
                            const next = [...(p.groupRows || [])];
                            next[idx] = { ...next[idx], task: e.target.value };
                            return { ...p, groupRows: next };
                          })
                        }
                        placeholder="Aufgabe / Station"
                        className="w-full rounded border border-slate-200 px-2 py-1 dark:border-slate-700 dark:bg-slate-900"
                      />
                    </div>
                  ))}
                </div>
              )}

              {activeTpl === 'tripsAndEvents' && (
                <div className="space-y-2.5">
                  <div className="font-semibold text-slate-800 dark:text-slate-100">Ausflug / Aktion planen</div>
                  <button
                    onClick={() =>
                      setDraft((p) => ({
                        ...p,
                        useBlankTemplate: false,
                        tripRows: [
                          ...(p.tripRows || []),
                          {
                            id: `${Date.now()}`,
                            date: '',
                            title: '',
                            meetTime: '',
                            returnTime: '',
                            adults: '',
                            note: '',
                          },
                        ],
                      }))
                    }
                    className="flex w-full items-center justify-center gap-1.5 rounded-lg bg-[var(--accent)] py-1.5 font-semibold text-white hover:bg-[var(--accent-hover)]"
                  >
                    <Plus className="h-3.5 w-3.5" /> Aktion hinzufügen
                  </button>
                  {(draft.tripRows || []).map((t, idx) => (
                    <div key={t.id} className="space-y-1 rounded-lg border border-slate-200 p-2 dark:border-slate-700">
                      <div className="flex gap-1">
                        <input
                          value={t.date}
                          onChange={(e) =>
                            setDraft((p) => {
                              const next = [...(p.tripRows || [])];
                              next[idx] = { ...next[idx], date: e.target.value };
                              return { ...p, tripRows: next };
                            })
                          }
                          placeholder="Datum"
                          className="w-20 rounded border border-slate-200 px-2 py-1 dark:border-slate-700 dark:bg-slate-900"
                        />
                        <input
                          value={t.title}
                          onChange={(e) =>
                            setDraft((p) => {
                              const next = [...(p.tripRows || [])];
                              next[idx] = { ...next[idx], title: e.target.value };
                              return { ...p, tripRows: next };
                            })
                          }
                          placeholder="Ziel / Aktion"
                          className="flex-1 rounded border border-slate-200 px-2 py-1 font-semibold dark:border-slate-700 dark:bg-slate-900"
                        />
                        <button
                          onClick={() =>
                            setDraft((p) => ({
                              ...p,
                              tripRows: (p.tripRows || []).filter((x) => x.id !== t.id),
                            }))
                          }
                          className="text-slate-400 hover:text-rose-600"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                      <input
                        value={t.note}
                        onChange={(e) =>
                          setDraft((p) => {
                            const next = [...(p.tripRows || [])];
                            next[idx] = { ...next[idx], note: e.target.value };
                            return { ...p, tripRows: next };
                          })
                        }
                        placeholder="Mitbringen / Hinweis"
                        className="w-full rounded border border-slate-200 px-2 py-1 dark:border-slate-700 dark:bg-slate-900"
                      />
                    </div>
                  ))}
                </div>
              )}

              {activeTpl === 'reflectionAndGoals' && (
                <div className="space-y-2.5">
                  <div className="font-semibold text-slate-800 dark:text-slate-100">Wochenreflexion ausfüllen</div>
                  <div className="grid grid-cols-3 gap-1">
                    {([
                      ['gut', 'Gut'],
                      ['mittel', 'Okay'],
                      ['schwierig', 'Besser'],
                    ] as const).map(([val, lbl]) => (
                      <button
                        key={val}
                        onClick={() => setDraft((p) => ({ ...p, reflectionMood: val, useBlankTemplate: false }))}
                        className={`rounded-lg py-1.5 font-medium ${draft.reflectionMood === val ? 'bg-[var(--accent)] text-white' : 'border border-slate-200 dark:border-slate-700'}`}
                      >
                        {lbl}
                      </button>
                    ))}
                  </div>
                  <textarea
                    rows={2}
                    value={draft.reflectionGood || ''}
                    onChange={(e) => setDraft((p) => ({ ...p, reflectionGood: e.target.value }))}
                    placeholder="Das lief besonders gut…"
                    className="w-full rounded-lg border border-slate-200 px-2.5 py-1.5 dark:border-slate-700 dark:bg-slate-900"
                  />
                  <textarea
                    rows={2}
                    value={draft.reflectionImprove || ''}
                    onChange={(e) => setDraft((p) => ({ ...p, reflectionImprove: e.target.value }))}
                    placeholder="Das wollen wir verbessern…"
                    className="w-full rounded-lg border border-slate-200 px-2.5 py-1.5 dark:border-slate-700 dark:bg-slate-900"
                  />
                  <textarea
                    rows={2}
                    value={draft.reflectionGoals || ''}
                    onChange={(e) => setDraft((p) => ({ ...p, reflectionGoals: e.target.value }))}
                    placeholder="Wochenziele…"
                    className="w-full rounded-lg border border-slate-200 px-2.5 py-1.5 dark:border-slate-700 dark:bg-slate-900"
                  />
                  <textarea
                    rows={2}
                    value={draft.reflectionPraise || ''}
                    onChange={(e) => setDraft((p) => ({ ...p, reflectionPraise: e.target.value }))}
                    placeholder="Lob / besondere Leistungen…"
                    className="w-full rounded-lg border border-slate-200 px-2.5 py-1.5 dark:border-slate-700 dark:bg-slate-900"
                  />
                </div>
              )}

              {activeTpl === 'lateAndMissing' && (
                <div>
                  <label className="mb-1 block text-slate-500">Monat / Zeitraum</label>
                  <input
                    value={draft.monthLabel}
                    onChange={(e) => setDraft((p) => ({ ...p, monthLabel: e.target.value }))}
                    placeholder="z. B. Oktober 2026"
                    className="w-full rounded-lg border border-slate-200 px-2.5 py-1.5 dark:border-slate-700 dark:bg-slate-900"
                  />
                </div>
              )}

              {activeTpl === 'parentContacts' && (
                <p className="text-[11px] text-slate-500">
                  Wähle oben eine Klasse aus, um die Namen automatisch einzufügen — oder nutze den Blanko-Modus für leere Zeilen.
                </p>
              )}

              {activeTpl === 'yearPlan' && (() => {
                const rows = draft.yearPlanRows || [];
                const doneCount = rows.filter((r) => r.status === 'Erledigt').length;
                return (
                  <div className="space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg bg-slate-50 px-3 py-2 text-[11px] dark:bg-slate-800/60">
                      <span className="font-semibold text-slate-700 dark:text-slate-200">
                        Durchgenommen: <span className="font-mono-tabular">{doneCount} / {rows.length}</span>
                      </span>
                      <div className="flex flex-wrap gap-1.5">
                        <button
                          type="button"
                          onClick={() =>
                            setDraft((p) => ({
                              ...p,
                              yearPlanRows: [
                                ...(p.yearPlanRows || []),
                                {
                                  id: `yp-${Date.now()}`,
                                  month: '',
                                  task: '',
                                  category: 'Mathematik',
                                  dueDate: '',
                                  status: 'Offen',
                                  note: '',
                                },
                              ],
                            }))
                          }
                          className="inline-flex items-center gap-1 rounded-md bg-[var(--accent)] px-2 py-1 font-semibold text-white hover:bg-[var(--accent-hover)]"
                        >
                          <Plus className="h-3 w-3" /> Thema
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            setDraft((p) => ({
                              ...p,
                              yearPlanRows: DEFAULT_YEAR_PLAN_TASKS.map((t, i) => ({
                                ...t,
                                id: `yp-${Date.now()}-${i}`,
                              })),
                            }))
                          }
                          className="rounded-md border border-slate-300 bg-white px-2 py-1 font-medium text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
                        >
                          Alle Kernthemen
                        </button>
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      <select
                        defaultValue=""
                        onChange={(e) => {
                          const subj = e.target.value;
                          if (!subj) return;
                          const nextRows = buildSubjectYearPlanRows(subj);
                          if (nextRows.length > 0) {
                            setDraft((p) => ({ ...p, yearPlanRows: nextRows }));
                          }
                          e.target.value = '';
                        }}
                        className="w-full rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-[11px] font-medium text-slate-700 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
                      >
                        <option value="">Fach-Themenvorlage aus Bibliothek laden…</option>
                        {SUBJECT_CATEGORIES.map((cat) => (
                          <option key={cat.id} value={cat.id}>
                            Nur {cat.label}-Themen laden
                          </option>
                        ))}
                      </select>
                    </div>

                    <div className="max-h-[420px] space-y-2 overflow-y-auto pr-1">
                      {rows.map((row, idx) => (
                        <div
                          key={row.id}
                          className="space-y-1.5 rounded-xl border border-slate-200 bg-white p-2.5 dark:border-slate-700 dark:bg-slate-900/60"
                        >
                          <div className="flex items-center gap-1.5">
                            <button
                              type="button"
                              onClick={() => {
                                const nextStatus: YearPlanRow['status'] =
                                  row.status === 'Offen'
                                    ? 'In Arbeit'
                                    : row.status === 'In Arbeit'
                                    ? 'Erledigt'
                                    : 'Offen';
                                setDraft((p) => {
                                  const next = [...(p.yearPlanRows || [])];
                                  next[idx] = { ...next[idx], status: nextStatus };
                                  return { ...p, yearPlanRows: next };
                                });
                              }}
                              className={`inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-md border text-[10px] font-bold transition-colors ${
                                row.status === 'Erledigt'
                                  ? 'border-emerald-600 bg-emerald-600 text-white'
                                  : row.status === 'In Arbeit'
                                  ? 'border-amber-500 bg-amber-100 text-amber-800'
                                  : 'border-slate-300 bg-white text-slate-400'
                              }`}
                              title={`Status: ${row.status} (klicken zum Wechseln)`}
                            >
                              {row.status === 'Erledigt' ? <Check className="h-3.5 w-3.5" /> : row.status === 'In Arbeit' ? '…' : ''}
                            </button>
                            <input
                              value={row.month}
                              onChange={(e) =>
                                setDraft((p) => {
                                  const next = [...(p.yearPlanRows || [])];
                                  next[idx] = { ...next[idx], month: e.target.value };
                                  return { ...p, yearPlanRows: next };
                                })
                              }
                              placeholder="Monat"
                              className="w-24 rounded-md border border-slate-200 px-2 py-1 text-[11px] font-semibold dark:border-slate-700 dark:bg-slate-900"
                            />
                            <select
                              value={YEAR_PLAN_SUBJECT_OPTIONS.includes(row.category) ? row.category : 'Sonstiges'}
                              onChange={(e) =>
                                setDraft((p) => {
                                  const next = [...(p.yearPlanRows || [])];
                                  next[idx] = {
                                    ...next[idx],
                                    category: e.target.value,
                                  };
                                  return { ...p, yearPlanRows: next };
                                })
                              }
                              className="min-w-0 flex-1 rounded-md border border-slate-200 px-1.5 py-1 text-[11px] dark:border-slate-700 dark:bg-slate-900"
                            >
                              {YEAR_PLAN_SUBJECT_OPTIONS.map((subj) => (
                                <option key={subj} value={subj}>
                                  {subj}
                                </option>
                              ))}
                            </select>
                            <button
                              type="button"
                              onClick={() =>
                                setDraft((p) => ({
                                  ...p,
                                  yearPlanRows: (p.yearPlanRows || []).filter((x) => x.id !== row.id),
                                }))
                              }
                              className="rounded p-1 text-slate-400 hover:bg-rose-50 hover:text-rose-600"
                              title="Zeile löschen"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          </div>
                          <input
                            value={row.task}
                            onChange={(e) =>
                              setDraft((p) => {
                                const next = [...(p.yearPlanRows || [])];
                                next[idx] = { ...next[idx], task: e.target.value };
                                return { ...p, yearPlanRows: next };
                              })
                            }
                            placeholder="Unterrichtsthema / Pflichtthema …"
                            className="w-full rounded-md border border-slate-200 px-2 py-1 text-[11px] dark:border-slate-700 dark:bg-slate-900"
                          />
                          <div className="grid grid-cols-2 gap-1.5">
                            <input
                              value={row.dueDate}
                              onChange={(e) =>
                                setDraft((p) => {
                                  const next = [...(p.yearPlanRows || [])];
                                  next[idx] = { ...next[idx], dueDate: e.target.value };
                                  return { ...p, yearPlanRows: next };
                                })
                              }
                              placeholder="Umfang / Klassenstufe"
                              className="rounded-md border border-slate-200 px-2 py-1 text-[11px] dark:border-slate-700 dark:bg-slate-900"
                            />
                            <input
                              value={row.note}
                              onChange={(e) =>
                                setDraft((p) => {
                                  const next = [...(p.yearPlanRows || [])];
                                  next[idx] = { ...next[idx], note: e.target.value };
                                  return { ...p, yearPlanRows: next };
                                })
                              }
                              placeholder="Schwerpunkt / Notiz"
                              className="rounded-md border border-slate-200 px-2 py-1 text-[11px] dark:border-slate-700 dark:bg-slate-900"
                            />
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                );
              })()}
            </div>
          </div>

          {/* Live A4 Portrait Preview Pane */}
          <div className="flex flex-1 items-start justify-center overflow-auto bg-[#e9ecf2] p-6 dark:bg-[#0b0d12]">
            <div
              className="aspect-[210/297] w-full max-w-[580px] overflow-hidden rounded-lg bg-white p-3 shadow-xl"
              style={{ border: inkSaver ? '1px solid #0f172a' : undefined }}
            >
              <iframe
                title="Klassenbuch-Vorschau"
                srcDoc={`<!doctype html><html lang="de"><head><meta charset="utf-8"/><style>body{margin:0;padding:8px;font-family:"Plus Jakarta Sans",Arial,sans-serif;color:#0f172a;zoom:0.72;}*{box-sizing:border-box;}</style></head><body>${previewHtml}</body></html>`}
                className="h-full w-full border-0"
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
