import React, { useState } from 'react';
import { ArrowRight, Search } from 'lucide-react';
import {
  DocumentProject,
  ExamProject,
  LessonPlan,
  ModuleId,
  PresentationProject,
  SpreadsheetProject,
  TeacherSettings,
  WorksheetProject,
} from '../types/studio';
import { uid } from '../services/storage';
import { SUBJECT_WORKSHEET_TEMPLATES } from '../data/worksheetTemplates';

interface TemplatesModuleProps {
  settings: TeacherSettings;
  onInstantiateDocument: (doc: DocumentProject) => void;
  onInstantiateWorksheet: (ws: WorksheetProject) => void;
  onInstantiateExam: (ex: ExamProject) => void;
  onInstantiateSpreadsheet: (ss: SpreadsheetProject) => void;
  onInstantiatePresentation: (pres: PresentationProject) => void;
  onInstantiateLesson: (lp: LessonPlan) => void;
  onNavigate: (mod: ModuleId) => void;
}

const CATEGORIES = [
  'Alle',
  'Arbeitsblätter',
  'Klassenarbeiten',
  'Kurztests',
  'Vokabeltests',
  'Tabellen',
  'Notenlisten',
  'Stundenpläne',
  'Sitzpläne',
  'Elternbriefe',
  'Unterrichtsentwürfe',
  'Bewertungsbögen',
  'Präsentationen',
  'Lernpläne',
  'Wochenpläne',
  'Monatspläne',
] as const;

interface TemplateCard {
  id: string;
  category: (typeof CATEGORIES)[number];
  title: string;
  description: string;
  targetStudio: string;
  action: () => void;
}

export const TemplatesModule: React.FC<TemplatesModuleProps> = ({
  settings,
  onInstantiateDocument,
  onInstantiateWorksheet,
  onInstantiateExam,
  onInstantiateSpreadsheet,
  onInstantiatePresentation,
  onInstantiateLesson,
  onNavigate,
}) => {
  const [cat, setCat] = useState<(typeof CATEGORIES)[number]>('Alle');
  const [query, setQuery] = useState('');

  const subjectWorksheetCards: TemplateCard[] = SUBJECT_WORKSHEET_TEMPLATES.map((tpl) => ({
    id: tpl.id,
    category: 'Arbeitsblätter',
    title: `${tpl.subject}: ${tpl.title}`,
    description: `${tpl.gradeLevel} · ${tpl.description}`,
    targetStudio: 'Arbeitsblätter',
    action: () => onInstantiateWorksheet(tpl.build(settings.teacherName, settings.schoolName)),
  }));

  const templates: TemplateCard[] = [
    ...subjectWorksheetCards,
    {
      id: 'tpl_ws_station',
      category: 'Arbeitsblätter',
      title: 'Stationenlernen & Übungsblatt',
      description: 'Strukturiertes Arbeitsblatt mit Titel, Namensfeld, 3 Aufgabenblöcken und Punktefeld.',
      targetStudio: 'Arbeitsblätter',
      action: () =>
        onInstantiateWorksheet({
          id: uid('ws'),
          title: 'Stationenlernen — Vorlage',
          subject: settings.defaultSubject,
          gradeLevel: 'Klasse 7',
          pageCount: 1,
          elements: [
            { id: uid('wse'), type: 'title', page: 1, x: 40, y: 36, width: 714, height: 50, content: 'Stationenlernen: Thema eintragen', fontSize: 22 },
            { id: uid('wse'), type: 'nameDate', page: 1, x: 40, y: 94, width: 714, height: 42, content: 'Name: __________________________   Klasse: ________   Datum: ____________' },
            { id: uid('wse'), type: 'taskBox', page: 1, x: 40, y: 156, width: 714, height: 120, taskNumber: 1, showTaskNumber: true, showPoints: true, points: 5, title: 'Station 1: Grundlagen', content: 'Bearbeite die Aufgaben zur Wiederholung.' },
            { id: uid('wse'), type: 'writingLines', page: 1, x: 40, y: 292, width: 714, height: 180, title: 'Deine Ergebnisse', content: '', lineCount: 6 },
            { id: uid('wse'), type: 'pointsBox', page: 1, x: 40, y: 492, width: 714, height: 70, title: 'Selbsteinschätzung & Punkte', content: 'Erledigt: [ ] Sicher   [ ] Teilweise   [ ] Noch üben' },
          ],
          updatedAt: new Date().toISOString(),
        }),
    },
    {
      id: 'tpl_exam_ka',
      category: 'Klassenarbeiten',
      title: 'Klassenarbeit Sek I (45 Min.)',
      description: 'Komplette Klassenarbeit mit Erwartungshorizont, Musterlösung und Notenschlüssel 1–6.',
      targetStudio: 'Prüfungen',
      action: () =>
        onInstantiateExam({
          id: uid('ex'),
          title: 'Klassenarbeit — Vorlage',
          examType: 'Klassenarbeit',
          subject: settings.defaultSubject,
          gradeLevel: 'Klasse 8',
          durationMinutes: 45,
          difficulty: 'Mittel',
          showStudentHeader: true,
          showPageNumbers: true,
          introText: 'Alle Lösungswege müssen nachvollziehbar notiert werden.',
          tasks: [
            { id: uid('ext'), number: 1, title: 'Grundwissen', prompt: 'Aufgabenstellung 1…', taskFormat: 'offen', points: 6, difficulty: 'Leicht', sampleSolution: 'Lösung 1', expectation: 'Korrekte Fachbegriffe', answerLines: 4 },
            { id: uid('ext'), number: 2, title: 'Anwendung', prompt: 'Aufgabenstellung 2…', taskFormat: 'rechnen', points: 8, difficulty: 'Mittel', sampleSolution: 'Lösung 2', expectation: 'Rechenweg', answerLines: 6 },
          ],
          gradingScale: [
            { gradeLabel: 'Note 1', minPercent: 87 },
            { gradeLabel: 'Note 2', minPercent: 75 },
            { gradeLabel: 'Note 3', minPercent: 60 },
            { gradeLabel: 'Note 4', minPercent: 45 },
            { gradeLabel: 'Note 5', minPercent: 25 },
            { gradeLabel: 'Note 6', minPercent: 0 },
          ],
          updatedAt: new Date().toISOString(),
        }),
    },
    {
      id: 'tpl_exam_kurz',
      category: 'Kurztests',
      title: '15-Minuten-Kurztest',
      description: 'Kompakter unangekündigter Leistungsnachweis mit 2 Aufgaben.',
      targetStudio: 'Prüfungen',
      action: () =>
        onInstantiateExam({
          id: uid('ex'),
          title: 'Kurztest — Vorlage',
          examType: 'Kurztest',
          subject: settings.defaultSubject,
          gradeLevel: 'Klasse 7',
          durationMinutes: 15,
          difficulty: 'Leicht',
          showStudentHeader: true,
          showPageNumbers: true,
          introText: 'Bearbeitungszeit: 15 Minuten.',
          tasks: [
            { id: uid('ext'), number: 1, title: 'Kurzfrage', prompt: 'Erkläre den Begriff…', taskFormat: 'offen', points: 4, difficulty: 'Leicht', sampleSolution: 'Musterantwort', expectation: 'Kernpunkte genannt', answerLines: 4 },
          ],
          gradingScale: [
            { gradeLabel: 'Note 1', minPercent: 88 },
            { gradeLabel: 'Note 2', minPercent: 75 },
            { gradeLabel: 'Note 3', minPercent: 60 },
            { gradeLabel: 'Note 4', minPercent: 45 },
            { gradeLabel: 'Note 5', minPercent: 25 },
            { gradeLabel: 'Note 6', minPercent: 0 },
          ],
          updatedAt: new Date().toISOString(),
        }),
    },
    {
      id: 'tpl_exam_vocab',
      category: 'Vokabeltests',
      title: 'Vokabeltest (Englisch / Fremdsprachen)',
      description: 'Abfrage von Vokabelpaaren mit Beispielsatz und Punkteraster.',
      targetStudio: 'Prüfungen',
      action: () =>
        onInstantiateExam({
          id: uid('ex'),
          title: 'Vokabeltest Unit 3',
          examType: 'Vokabeltest',
          subject: 'Englisch',
          gradeLevel: 'Klasse 6',
          durationMinutes: 15,
          difficulty: 'Mittel',
          showStudentHeader: true,
          showPageNumbers: false,
          introText: 'Übersetze die Wörter korrekt ins Englische bzw. Deutsche.',
          tasks: [
            { id: uid('ext'), number: 1, title: 'Vokabeln übersetzen', prompt: '1. Nachbarschaft = ________\n2. entdecken = ________\n3. environment = ________', taskFormat: 'lueckentext', points: 10, difficulty: 'Leicht', sampleSolution: '1. neighbourhood, 2. discover, 3. Umwelt', expectation: 'Rechtschreibung beachten', answerLines: 2 },
          ],
          gradingScale: [
            { gradeLabel: 'Note 1', minPercent: 90 },
            { gradeLabel: 'Note 2', minPercent: 78 },
            { gradeLabel: 'Note 3', minPercent: 64 },
            { gradeLabel: 'Note 4', minPercent: 50 },
            { gradeLabel: 'Note 5', minPercent: 25 },
            { gradeLabel: 'Note 6', minPercent: 0 },
          ],
          updatedAt: new Date().toISOString(),
        }),
    },
    {
      id: 'tpl_ss_table',
      category: 'Tabellen',
      title: 'Checkliste Abgaben & Beiträge',
      description: 'Tabellenvorlage für Geld-/Einverständniseinsammlung und Abgaben.',
      targetStudio: 'Tabellen',
      action: () => {
        const shId = uid('sh');
        onInstantiateSpreadsheet({
          id: uid('ss'),
          title: 'Abgabeliste Klasse',
          activeSheetId: shId,
          sheets: [
            {
              id: shId,
              name: 'Abgaben',
              rows: 22,
              cols: 6,
              colWidths: { 0: 170, 1: 120, 2: 120, 3: 150 },
              rowHeights: {},
              cells: {
                '0:0': { raw: 'Name', style: { bold: true, bgColor: '#e2e8f0' } },
                '0:1': { raw: 'Elternbrief', style: { bold: true, bgColor: '#e2e8f0' } },
                '0:2': { raw: 'Betrag (€)', style: { bold: true, bgColor: '#e2e8f0', align: 'right' } },
                '0:3': { raw: 'Bemerkung', style: { bold: true, bgColor: '#e2e8f0' } },
                '1:0': { raw: 'Schüler 1' },
                '1:1': { raw: 'Ja' },
                '1:2': { raw: '12.50', style: { align: 'right', numberFormat: 'decimal2' } },
                '2:0': { raw: 'Summe', style: { bold: true } },
                '2:2': { raw: '=SUMME(C2:C2)', style: { bold: true, align: 'right', numberFormat: 'decimal2' } },
              },
            },
          ],
          updatedAt: new Date().toISOString(),
        });
      },
    },
    {
      id: 'tpl_ss_grades',
      category: 'Notenlisten',
      title: 'Notenberechnungs-Tabelle',
      description: 'Excel-Tabelle mit automatischem gewichteten Durchschnitt für mündlich/schriftlich.',
      targetStudio: 'Tabellen',
      action: () => {
        const shId = uid('sh');
        onInstantiateSpreadsheet({
          id: uid('ss'),
          title: 'Notenliste Vorlage',
          activeSheetId: shId,
          sheets: [
            {
              id: shId,
              name: 'Noten',
              rows: 20,
              cols: 6,
              colWidths: { 0: 170, 1: 100, 2: 100, 3: 110 },
              rowHeights: {},
              cells: {
                '0:0': { raw: 'Schüler/in', style: { bold: true, bgColor: '#dbeafe' } },
                '0:1': { raw: 'Schriftlich (60%)', style: { bold: true, bgColor: '#dbeafe' } },
                '0:2': { raw: 'Mündlich (40%)', style: { bold: true, bgColor: '#dbeafe' } },
                '0:3': { raw: 'Gesamtnote', style: { bold: true, bgColor: '#dbeafe' } },
                '1:0': { raw: 'Beispielschüler' },
                '1:1': { raw: '2.0' },
                '1:2': { raw: '1.5' },
                '1:3': { raw: '=B2*0.6+C2*0.4', style: { bold: true, numberFormat: 'decimal2' } },
              },
            },
          ],
          updatedAt: new Date().toISOString(),
        });
      },
    },
    {
      id: 'tpl_ss_timetable',
      category: 'Stundenpläne',
      title: 'Wöchentlicher Stundenplan',
      description: 'Editierbarer Stundenplan Montag bis Freitag im Tabellenstudio.',
      targetStudio: 'Tabellen',
      action: () => {
        const shId = uid('sh');
        onInstantiateSpreadsheet({
          id: uid('ss'),
          title: 'Stundenplan 2026/27',
          activeSheetId: shId,
          sheets: [
            {
              id: shId,
              name: 'Stundenplan',
              rows: 10,
              cols: 6,
              colWidths: { 0: 110, 1: 130, 2: 130, 3: 130, 4: 130, 5: 130 },
              rowHeights: {},
              cells: {
                '0:0': { raw: 'Stunde', style: { bold: true, bgColor: '#e2e8f0' } },
                '0:1': { raw: 'Montag', style: { bold: true, bgColor: '#e2e8f0' } },
                '0:2': { raw: 'Dienstag', style: { bold: true, bgColor: '#e2e8f0' } },
                '0:3': { raw: 'Mittwoch', style: { bold: true, bgColor: '#e2e8f0' } },
                '0:4': { raw: 'Donnerstag', style: { bold: true, bgColor: '#e2e8f0' } },
                '0:5': { raw: 'Freitag', style: { bold: true, bgColor: '#e2e8f0' } },
                '1:0': { raw: '1. (08:00)' },
                '1:1': { raw: 'Mathe 8b (R204)' },
                '1:2': { raw: 'Physik 9a (Ph1)' },
                '2:0': { raw: '2. (08:50)' },
                '2:1': { raw: 'Mathe 8b (R204)' },
              },
            },
          ],
          updatedAt: new Date().toISOString(),
        });
      },
    },
    {
      id: 'tpl_seating',
      category: 'Sitzpläne',
      title: 'Klassenraum-Sitzplan öffnen',
      description: 'Direkt im Klassenmodul Drag-and-Drop Sitzpläne erstellen und als PDF exportieren.',
      targetStudio: 'Klassen',
      action: () => onNavigate('classes'),
    },
    {
      id: 'tpl_doc_parent',
      category: 'Elternbriefe',
      title: 'Elternbrief mit Rücklaufabschnitt',
      description: 'Formeller Elternbrief mit Schul-Kopfzeile und abtrennbarem Rückmeldeabschnitt.',
      targetStudio: 'Dokumente',
      action: () =>
        onInstantiateDocument({
          id: uid('doc'),
          title: 'Elternbrief — Vorlage',
          paperFormat: 'A4',
          customWidthMm: 210,
          customHeightMm: 297,
          marginsMm: { top: 20, right: 20, bottom: 20, left: 20 },
          headerText: `${settings.schoolName} · ${settings.teacherName}`,
          footerText: 'Rücklaufabschnitt bitte bis kommenden Freitag abgeben.',
          showPageNumbers: true,
          pageBgColor: '#ffffff',
          borderStyle: 'none',
          pages: [
            {
              id: uid('pg'),
              html: `<h1>Information für Eltern und Erziehungsberechtigte</h1><p>Liebe Eltern,</p><p>hiermit möchten wir Sie über ein bevorstehendes schulisches Projekt informieren…</p><hr/><p><strong>Rücklaufabschnitt:</strong> Hiermit bestätige ich den Erhalt des Elternbriefs.</p><p>Name des Kindes: ______________________   Unterschrift: ______________________</p>`,
            },
          ],
          floatingItems: [],
          updatedAt: new Date().toISOString(),
        }),
    },
    {
      id: 'tpl_lesson',
      category: 'Unterrichtsentwürfe',
      title: 'Ausführlicher Unterrichtsentwurf',
      description: 'Phasenmodell (Einstieg, Erarbeitung, Sicherung, Abschluss) inklusive Lernzielen.',
      targetStudio: 'Unterricht',
      action: () =>
        onInstantiateLesson({
          id: uid('lp'),
          title: 'Unterrichtsentwurf — Vorlage',
          subject: settings.defaultSubject,
          gradeLevel: 'Klasse 8',
          topic: 'Thema ergänzen',
          unitTitle: 'Aktuelle Einheit',
          scope: 'Stunde',
          date: new Date().toISOString().slice(0, 10),
          durationMin: 45,
          objectives: ['Kompetenzziel 1…', 'Kompetenzziel 2…'],
          phases: [
            { id: uid('ph'), durationMin: 10, phaseName: 'Einstieg', activity: 'Problemorientierter Impuls', socialForm: 'Plenum', materials: 'Beamer' },
            { id: uid('ph'), durationMin: 20, phaseName: 'Erarbeitung', activity: 'Partnerarbeit am Material', socialForm: 'Partnerarbeit', materials: 'Arbeitsblatt' },
            { id: uid('ph'), durationMin: 15, phaseName: 'Sicherung', activity: 'Tafelbild & Reflexion', socialForm: 'Plenum', materials: 'Tafel' },
          ],
          homework: 'Übungsaufgabe festlegen',
          curriculumRef: 'Bildungsplan Sek I',
          notes: '',
          updatedAt: new Date().toISOString(),
        }),
    },
    {
      id: 'tpl_rubric',
      category: 'Bewertungsbögen',
      title: 'Bewertungsbogen für Referate & Projekte',
      description: 'Kriterienraster mit Punkten für Inhalt, Aufbau, Sprache und Präsentation.',
      targetStudio: 'Dokumente',
      action: () =>
        onInstantiateDocument({
          id: uid('doc'),
          title: 'Bewertungsbogen Referat / Projekt',
          paperFormat: 'A4',
          customWidthMm: 210,
          customHeightMm: 297,
          marginsMm: { top: 20, right: 20, bottom: 20, left: 20 },
          headerText: `${settings.schoolName} · Bewertungsbogen`,
          footerText: '',
          showPageNumbers: true,
          pageBgColor: '#ffffff',
          borderStyle: 'thin',
          pages: [
            {
              id: uid('pg'),
              html: `<h1>Bewertungsbogen: Schülerpräsentation</h1><p>Name: __________________________   Thema: __________________________</p><table><tbody><tr><th>Kriterium</th><th>Max. Punkte</th><th>Erreicht</th><th>Bemerkung</th></tr><tr><td>Fachliche Richtigkeit</td><td>10</td><td></td><td></td></tr><tr><td>Struktur &amp; roter Faden</td><td>6</td><td></td><td></td></tr><tr><td>Vortragsweise &amp; Blickkontakt</td><td>6</td><td></td><td></td></tr><tr><td>Visualisierung / Medien</td><td>4</td><td></td><td></td></tr><tr><td><strong>Gesamt / Note</strong></td><td><strong>26</strong></td><td></td><td></td></tr></tbody></table>`,
            },
          ],
          floatingItems: [],
          updatedAt: new Date().toISOString(),
        }),
    },
    {
      id: 'tpl_pres',
      category: 'Präsentationen',
      title: 'Unterrichts-Präsentation (3 Folien)',
      description: 'Fertiges Folienset mit Titelfolie, Merksatz-Boxen und Übungsfolie.',
      targetStudio: 'Präsentationen',
      action: () =>
        onInstantiatePresentation({
          id: uid('pres'),
          title: 'Neue Unterrichtsstunde (Präsentation)',
          slides: [
            {
              id: uid('sl'),
              title: 'Einstieg',
              background: '#0f172a',
              transition: 'fade',
              animation: 'stagger',
              notes: '',
              elements: [
                { id: uid('pe'), type: 'text', x: 80, y: 180, width: 800, height: 80, content: 'Stundenthema hier eintragen', textColor: '#ffffff', fontSize: 40, fontWeight: 'bold', align: 'center' },
                { id: uid('pe'), type: 'text', x: 160, y: 270, width: 640, height: 50, content: `${settings.defaultSubject} · ${settings.teacherName}`, textColor: '#cbd5e1', fontSize: 20, align: 'center' },
              ],
            },
            {
              id: uid('sl'),
              title: 'Erarbeitung',
              background: '#ffffff',
              transition: 'slide',
              animation: 'pop',
              notes: '',
              elements: [
                { id: uid('pe'), type: 'text', x: 64, y: 48, width: 820, height: 60, content: 'Zentrale Erkenntnisse', textColor: '#0f172a', fontSize: 30, fontWeight: 'bold' },
                { id: uid('pe'), type: 'shape', shapeKind: 'rect', x: 64, y: 140, width: 830, height: 220, content: 'Merksatz oder Arbeitsauftrag für die Klasse…', bgColor: '#eff6ff', borderColor: '#3b82f6', textColor: '#1e3a8a', fontSize: 20 },
              ],
            },
          ],
          updatedAt: new Date().toISOString(),
        }),
    },
    {
      id: 'tpl_lernplan',
      category: 'Lernpläne',
      title: 'Individueller Lern- & Förderplan',
      description: 'Arbeitsblatt-Vorlage für selbstgesteuertes Lernen mit Lernzielen und Reflexion.',
      targetStudio: 'Dokumente',
      action: () =>
        onInstantiateDocument({
          id: uid('doc'),
          title: 'Individueller Lernplan',
          paperFormat: 'A4',
          customWidthMm: 210,
          customHeightMm: 297,
          marginsMm: { top: 20, right: 20, bottom: 20, left: 20 },
          headerText: 'Lernplan · Differenzierung',
          footerText: '',
          showPageNumbers: true,
          pageBgColor: '#ffffff',
          borderStyle: 'none',
          pages: [
            {
              id: uid('pg'),
              html: `<h1>Mein Lernplan</h1><p>Name: _______________________   Zeitraum: _______________</p><table><tbody><tr><th>Lernziel / Aufgabe</th><th>Material</th><th>Pflicht / Wahl</th><th>Erledigt</th></tr><tr><td>Basisaufgaben Teil A</td><td>Buch S. 42</td><td>Pflicht</td><td>[ ]</td></tr><tr><td>Vertiefung Teil B</td><td>Arbeitsblatt 2</td><td>Wahl</td><td>[ ]</td></tr></tbody></table>`,
            },
          ],
          floatingItems: [],
          updatedAt: new Date().toISOString(),
        }),
    },
    {
      id: 'tpl_wochenplan',
      category: 'Wochenpläne',
      title: 'Wochenplan für Klassen',
      description: 'Wochenübersicht mit Zielen, Phasen und Hausaufgaben im Unterrichtsplaner.',
      targetStudio: 'Unterricht',
      action: () =>
        onInstantiateLesson({
          id: uid('lp'),
          title: 'Wochenplan KW 49',
          subject: settings.defaultSubject,
          gradeLevel: 'Klasse 8',
          topic: 'Wochenziele & Übungsphasen',
          unitTitle: 'Wochenplan',
          scope: 'Woche',
          date: new Date().toISOString().slice(0, 10),
          durationMin: 180,
          objectives: ['Alle Pflichtaufgaben der Woche selbstständig bearbeiten.'],
          phases: [
            { id: uid('ph'), durationMin: 45, phaseName: 'Montag', activity: 'Einführung & Pflichtteil', socialForm: 'Plenum', materials: 'Wochenplanbogen' },
            { id: uid('ph'), durationMin: 90, phaseName: 'Mittwoch', activity: 'Freiarbeit & Feedbackgespräche', socialForm: 'Einzelarbeit', materials: 'Lernkartei' },
          ],
          homework: 'Fehlende Aufgaben bis Freitag fertigstellen',
          curriculumRef: '',
          notes: '',
          updatedAt: new Date().toISOString(),
        }),
    },
    {
      id: 'tpl_monatsplan',
      category: 'Monatspläne',
      title: 'Monatsplan & Stoffverteilung',
      description: 'Monatliche Stoffverteilungsplanung mit Terminen und Klassenarbeitshinweisen.',
      targetStudio: 'Unterricht',
      action: () =>
        onInstantiateLesson({
          id: uid('lp'),
          title: 'Monatsplan Dezember',
          subject: settings.defaultSubject,
          gradeLevel: 'Klasse 8',
          topic: 'Stoffverteilung & Leistungsnachweise',
          unitTitle: 'Jahresabschnitt II',
          scope: 'Monat',
          date: new Date().toISOString().slice(0, 10),
          durationMin: 720,
          objectives: ['Abschluss der Unterrichtseinheit vor den Ferien.'],
          phases: [
            { id: uid('ph'), durationMin: 180, phaseName: 'Woche 1', activity: 'Grundlagen festigen', socialForm: 'Plenum', materials: 'Arbeitsheft' },
            { id: uid('ph'), durationMin: 180, phaseName: 'Woche 2', activity: 'Klassenarbeit vorbereiten & schreiben', socialForm: 'Einzelarbeit', materials: 'Übungsblatt' },
          ],
          homework: '',
          curriculumRef: 'Schulinternes Curriculum',
          notes: '',
          updatedAt: new Date().toISOString(),
        }),
    },
  ];

  const visible = templates.filter(
    (t) =>
      (cat === 'Alle' || t.category === cat) &&
      (t.title.toLowerCase().includes(query.toLowerCase()) || t.description.toLowerCase().includes(query.toLowerCase()))
  );

  return (
    <div className="mx-auto max-w-7xl space-y-6 p-6 lg:p-8">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 pb-4 dark:border-slate-800">
        <div>
          <h1 className="font-display text-2xl font-semibold">Vorlagenbibliothek</h1>
          <p className="text-xs text-slate-500">
            Alle Vorlagen öffnen sich als vollständig bearbeitbare Projekte im passenden Studio
          </p>
        </div>
        <div className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3 py-2 dark:border-slate-700 dark:bg-slate-900">
          <Search className="h-4 w-4 text-slate-400" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Vorlagen durchsuchen…"
            className="w-56 bg-transparent text-xs outline-none"
          />
        </div>
      </div>

      {/* Category Filter Buttons */}
      <div className="flex flex-wrap gap-1.5">
        {CATEGORIES.map((c) => (
          <button
            key={c}
            onClick={() => setCat(c)}
            className={`rounded-lg px-3 py-1.5 text-xs font-medium transition-colors ${
              cat === c
                ? 'bg-[var(--accent)] text-white'
                : 'border border-slate-200 bg-white text-slate-700 hover:border-slate-300 dark:border-slate-800 dark:bg-[#141720] dark:text-slate-300'
            }`}
          >
            {c}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {visible.map((tpl) => (
          <div
            key={tpl.id}
            className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 transition-all hover:border-[var(--accent)] dark:border-slate-800 dark:bg-[#141720]"
          >
            <div>
              <div className="text-[11px] font-medium text-slate-500">
                {tpl.category} · {tpl.targetStudio}
              </div>
              <h3 className="font-display mt-1 text-base font-semibold text-slate-900 dark:text-white">
                {tpl.title}
              </h3>
              <p className="mt-1.5 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                {tpl.description}
              </p>
            </div>
            <button
              onClick={tpl.action}
              className="mt-5 flex items-center justify-center gap-2 rounded-xl bg-[var(--accent-soft)] px-4 py-2 text-xs font-semibold text-[var(--accent)] hover:bg-[var(--accent)] hover:text-white transition-colors"
            >
              Vorlage verwenden &amp; bearbeiten
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>
        ))}
      </div>
    </div>
  );
};
