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
} from 'lucide-react';
import { SchoolClass, Student } from '../types/studio';

type ClassbookTemplateId =
  | 'cover'
  | 'week'
  | 'attendance'
  | 'entries'
  | 'homework'
  | 'excuses'
  | 'duties';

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
  landscape: boolean;
}[] = [
  {
    id: 'cover',
    label: 'Deckblatt & Stammdaten',
    desc: 'Klassendaten, Fachlehrer-Übersicht & Notfallhinweise',
    icon: BookOpen,
    landscape: false,
  },
  {
    id: 'week',
    label: 'Wochenübersicht & Lehrstoff',
    desc: 'Mo–Fr, 6 oder 8 Std. mit Thema, Hausaufgaben & Fehlstunden',
    icon: CalendarRange,
    landscape: true,
  },
  {
    id: 'attendance',
    label: 'Anwesenheitsliste',
    desc: '10 bis 31 Spalten mit Legende & Summenspalte',
    icon: ClipboardCheck,
    landscape: true,
  },
  {
    id: 'entries',
    label: 'Klassenbucheinträge',
    desc: 'Lob, Hinweise, Tadel, Material & Maßnahmen mit Unterschrift',
    icon: AlertCircle,
    landscape: true,
  },
  {
    id: 'homework',
    label: 'Hausaufgaben-Kontrollliste',
    desc: 'Name + 12 Kontrollspalten mit Legende',
    icon: BookCheck,
    landscape: false,
  },
  {
    id: 'excuses',
    label: 'Krankmeldungen & Entschuldigungen',
    desc: 'Fehlzeiten, Grund, Attest-Status & Unterschrift',
    icon: Thermometer,
    landscape: false,
  },
  {
    id: 'duties',
    label: 'Ämter- & Ordnungsdienstplan',
    desc: 'Tafeldienst, Ordnungsdienst, Klassensprecher & mehr',
    icon: Users,
    landscape: false,
  },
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

function openPrintDoc(html: string, title: string, landscape: boolean) {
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
  };
}

function renderTemplateHtml(
  tplId: ClassbookTemplateId,
  draft: ClassbookDraft,
  schoolName: string,
  studentNames: string[],
  accentColor: string,
  inkSaver: boolean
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
    const rowH = pCount === 8 ? '4.8mm' : '6.8mm';
    return `<style>${baseCss}
      table.cb-t td.day { background: ${dayBg}; font-weight: 700; width: 20mm; vertical-align: middle; text-align: center; }
      table.cb-t td.slot { height: ${rowH}; font-size: 7.6pt; }
    </style>
    <div class="cb-h1"><span>Klassenbuch · Wochenübersicht &amp; Lehrstoff</span><span class="badge">${escapeHtml(draft.className)}</span></div>
    <div class="cb-meta">
      <span><strong>Schule:</strong> ${escapeHtml(schoolName)}</span>
      <span><strong>KW / Zeitraum:</strong> ${escapeHtml(!blank && draft.weekLabel ? draft.weekLabel : '______________________')}</span>
      <span><strong>Schuljahr:</strong> ${escapeHtml(draft.schoolYear)}</span>
      <span><strong>Raum:</strong> ${escapeHtml(draft.room || '________')}</span>
    </div>
    <table class="cb-t">
      <thead>
        <tr>
          <th style="width:20mm">Tag</th>
          <th style="width:10mm;text-align:center">Std.</th>
          <th style="width:24mm">Fach</th>
          <th>Stundenthema / Unterrichtsinhalt</th>
          <th style="width:46mm">Hausaufgaben</th>
          <th style="width:28mm">Fehlend / Verspätet</th>
          <th style="width:18mm">Kürzel</th>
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
      <span>Besondere Vorkommnisse: ________________________________________________________________________________</span>
      <span>Klassenleitung: ____________________</span>
    </div>`;
  }

  if (tplId === 'attendance') {
    const names =
      !blank && studentNames.length > 0
        ? studentNames
        : Array.from({ length: draft.blankRows }).map(() => '');
    const cols = draft.attendanceCols;
    const rowH = Math.max(4.8, Math.min(7.5, 138 / Math.max(12, names.length))).toFixed(1);
    return `<style>${baseCss}
      table.cb-t th, table.cb-t td { padding: 1.2mm; text-align: center; height: ${rowH}mm; font-size: ${cols === 31 ? '6.5pt' : '7.6pt'}; }
      table.cb-t td.name { text-align: left; width: ${cols === 31 ? '44mm' : '56mm'}; padding-left: 2mm; }
    </style>
    <div class="cb-h1"><span>Anwesenheitsliste</span><span class="badge">${escapeHtml(draft.className)}</span></div>
    <div class="cb-meta">
      <span><strong>Monat / Zeitraum:</strong> ${escapeHtml(!blank && draft.monthLabel ? draft.monthLabel : '______________________')}</span>
      <span><strong>Schuljahr:</strong> ${escapeHtml(draft.schoolYear)}</span>
      <span><strong>Legende:</strong> ✓ anwesend · F unentsch. · K krank · E entsch. · V verspätet</span>
    </div>
    <table class="cb-t">
      <thead>
        <tr>
          <th style="width:7mm">Nr.</th>
          <th style="text-align:left">Name, Vorname</th>
          ${Array.from({ length: cols })
            .map((_, i) => `<th>${cols === 31 ? i + 1 : '&nbsp;'}</th>`)
            .join('')}
          <th style="width:9mm">F</th>
          <th style="width:9mm">V</th>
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
      <span>${escapeHtml(schoolName)} · ${escapeHtml(draft.className)} · Anwesenheitskontrolle</span>
      <span>Unterschrift Klassenleitung: ______________________</span>
    </div>`;
  }

  if (tplId === 'entries') {
    const filled = !blank ? draft.entries : [];
    const totalRows = Math.max(14, filled.length + 4);
    return `<style>${baseCss}
      table.cb-t td { height: 9.8mm; font-size: 8.2pt; vertical-align: middle; }
      .kind-pill { font-weight: 700; font-size: 7.5pt; }
    </style>
    <div class="cb-h1"><span>Klassenbucheinträge · Lob, Hinweise &amp; Vorfälle</span><span class="badge">${escapeHtml(draft.className)}</span></div>
    <div class="cb-meta">
      <span><strong>Schule:</strong> ${escapeHtml(schoolName)}</span>
      <span><strong>Schuljahr:</strong> ${escapeHtml(draft.schoolYear)}</span>
      <span><strong>Arten:</strong> Lob · Hinweis · Material vergessen · Verspätung · Tadel</span>
    </div>
    <table class="cb-t">
      <thead>
        <tr>
          <th style="width:20mm">Datum</th>
          <th style="width:10mm;text-align:center">Std.</th>
          <th style="width:34mm">Schüler/in</th>
          <th style="width:22mm">Art</th>
          <th>Eintrag / Sachverhalt</th>
          <th style="width:38mm">Maßnahme / Folge</th>
          <th style="width:18mm">Kürzel</th>
          <th style="width:26mm">Eltern gesehen</th>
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
      <span>Hinweis: Positive Einträge (Lob) genauso sorgfältig dokumentieren wie Vorfälle.</span>
      <span>Geprüft: ______________________</span>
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
        return { ...createInitialDraft(teacherName), ...JSON.parse(raw) };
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

  const studentNames = useMemo(() => {
    if (!draft.selectedClassId) return [];
    return students
      .filter((s) => s.classId === draft.selectedClassId)
      .sort((a, b) => a.lastName.localeCompare(b.lastName, 'de'))
      .map((s) => `${s.lastName}, ${s.firstName}`);
  }, [draft.selectedClassId, students]);

  const currentTplMeta = useMemo(
    () => TEMPLATES.find((t) => t.id === activeTpl) || TEMPLATES[0],
    [activeTpl]
  );

  const previewHtml = useMemo(
    () => renderTemplateHtml(activeTpl, draft, schoolName, studentNames, accentColor, inkSaver),
    [activeTpl, draft, schoolName, studentNames, accentColor, inkSaver]
  );

  const handleSelectClass = (classId: string) => {
    const cls = classes.find((c) => c.id === classId);
    setDraft((prev) => ({
      ...prev,
      selectedClassId: classId,
      className: cls ? cls.name : prev.className,
      room: cls?.room ? cls.room : prev.room,
    }));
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

  const handlePrintBundle = () => {
    const portraitOrder: ClassbookTemplateId[] = ['cover', 'homework', 'excuses', 'duties'];
    const html = portraitOrder
      .map(
        (id) =>
          `<div class="cb-page">${renderTemplateHtml(id, draft, schoolName, studentNames, accentColor, inkSaver)}</div>`
      )
      .join('');
    openPrintDoc(html, `Klassenbuch-Paket – ${draft.className}`, false);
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
                    {tpl.landscape ? 'Querformat' : 'Hochformat'}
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
            title="Druckt Deckblatt, Hausaufgabenliste, Krankmeldungen & Ämterplan zusammen"
          >
            <Files className="h-3.5 w-3.5" /> Hochformat-Paket (4 Seiten)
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
              onClick={() =>
                openPrintDoc(
                  previewHtml,
                  `Klassenbuch – ${currentTplMeta.label}`,
                  currentTplMeta.landscape
                )
              }
              className="inline-flex items-center gap-1.5 rounded-lg bg-[var(--accent)] px-4 py-1.5 text-xs font-semibold text-white hover:bg-[var(--accent-hover)]"
            >
              <Printer className="h-3.5 w-3.5" /> Auf A4 drucken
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
                  Klasse übernehmen (für Namenlisten)
                </label>
                <select
                  value={draft.selectedClassId}
                  onChange={(e) => handleSelectClass(e.target.value)}
                  className="w-full rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 dark:border-slate-700 dark:bg-slate-900"
                >
                  <option value="">Ohne Klassenliste (eigener Name / blanko)</option>
                  {classes.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name} {c.room ? `(${c.room})` : ''}
                    </option>
                  ))}
                </select>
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
            </div>
          </div>

          {/* Live A4 Preview Pane */}
          <div className="flex flex-1 items-start justify-center overflow-auto bg-[#e9ecf2] p-6 dark:bg-[#0b0d12]">
            <div
              className={`w-full overflow-hidden rounded-lg bg-white p-3 shadow-xl ${
                currentTplMeta.landscape ? 'max-w-[820px] aspect-[297/210]' : 'max-w-[580px] aspect-[210/297]'
              }`}
              style={{ border: inkSaver ? '1px solid #0f172a' : undefined }}
            >
              <iframe
                title="Klassenbuch-Vorschau"
                srcDoc={`<!doctype html><html lang="de"><head><meta charset="utf-8"/><style>body{margin:0;padding:8px;font-family:"Plus Jakarta Sans",Arial,sans-serif;color:#0f172a;zoom:${currentTplMeta.landscape ? '0.72' : '0.7'};}*{box-sizing:border-box;}</style></head><body>${previewHtml}</body></html>`}
                className="h-full w-full border-0"
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
