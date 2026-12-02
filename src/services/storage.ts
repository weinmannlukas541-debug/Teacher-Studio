import { TeacherWorkspace } from '../types/studio';

const DB_NAME = 'teacher-studio-db';
const DB_VERSION = 1;
const STORE_NAME = 'workspace';
const WORKSPACE_KEY = 'main';

export function uid(prefix = 'id'): string {
  return `${prefix}_${Math.random().toString(36).slice(2, 9)}_${Date.now().toString(36)}`;
}

export function createInitialWorkspace(): TeacherWorkspace {
  const today = new Date().toISOString().slice(0, 10);
  const tomorrow = new Date(Date.now() + 86400000).toISOString().slice(0, 10);
  const nextWeek = new Date(Date.now() + 5 * 86400000).toISOString().slice(0, 10);

  return {
    settings: {
      teacherName: 'Lukas Weinmann',
      schoolName: 'Albert-Einstein-Gymnasium',
      defaultSubject: 'Mathematik',
      theme: 'light',
      accentColor: '#0071e3',
      gradingSystem: '1-6',
    },
    folders: [
      { id: 'fld_math', name: 'Mathematik Klasse 8', module: 'all', createdAt: today },
      { id: 'fld_de', name: 'Deutsch & Elternarbeit', module: 'all', createdAt: today },
    ],
    documents: [
      {
        id: 'doc_1',
        folderId: 'fld_de',
        title: 'Elternbrief Wandertag & Halbjahresinfo',
        paperFormat: 'A4',
        customWidthMm: 210,
        customHeightMm: 297,
        marginsMm: { top: 20, right: 20, bottom: 20, left: 20 },
        headerText: 'Albert-Einstein-Gymnasium · Klassenleitung 8b',
        footerText: 'Bitte den unteren Abschnitt bis Freitag unterschrieben zurückgeben.',
        showPageNumbers: true,
        pageBgColor: '#ffffff',
        borderStyle: 'none',
        pages: [
          {
            id: 'page_1',
            html: `<h1>Einladung zum Wandertag &amp; Informationen zum Halbjahr</h1><p>Liebe Eltern und Erziehungsberechtigte der Klasse 8b,</p><p>am kommenden Donnerstag findet unser gemeinsamer Wandertag statt. Treffpunkt ist um <strong>08:15 Uhr</strong> am Haupteingang der Schule. Bitte denken Sie an wetterfeste Kleidung, ausreichend Verpflegung sowie ein gültiges ÖPNV-Ticket.</p><h2>Wichtige Termine im Überblick</h2><ul><li><strong>Mathematik-Klassenarbeit:</strong> Nächste Woche Mittwoch, 1.–2. Stunde</li><li><strong>Elternsprechtag:</strong> Monatsende, Anmeldung über das Sekretariat</li><li><strong>Projektpräsentation:</strong> Letzte Schulwoche vor den Ferien</li></ul><p>Bei Rückfragen stehe ich Ihnen jederzeit gerne zur Verfügung.</p><p>Mit freundlichen Grüßen<br/>Lukas Weinmann</p>`,
          },
        ],
        floatingItems: [],
        updatedAt: new Date().toISOString(),
      },
    ],
    worksheets: [
      {
        id: 'ws_1',
        folderId: 'fld_math',
        title: 'Lineare Funktionen — Einführung & Übungen',
        subject: 'Mathematik',
        gradeLevel: 'Klasse 8',
        pageCount: 1,
        elements: [
          {
            id: 'wse_1',
            type: 'title',
            page: 1,
            x: 40,
            y: 36,
            width: 714,
            height: 54,
            content: 'Arbeitsblatt: Lineare Funktionen verstehen',
            fontSize: 22,
          },
          {
            id: 'wse_2',
            type: 'nameDate',
            page: 1,
            x: 40,
            y: 98,
            width: 714,
            height: 44,
            content: 'Name: __________________________   Klasse: ________   Datum: ____________',
          },
          {
            id: 'wse_3',
            type: 'formula',
            page: 1,
            x: 40,
            y: 158,
            width: 340,
            height: 92,
            title: 'Merksatz & Funktionsgleichung',
            content: 'Eine lineare Funktion besitzt die allgemeine Form:',
            latex: 'f(x) = m \\cdot x + b',
          },
          {
            id: 'wse_4',
            type: 'multipleChoice',
            page: 1,
            x: 400,
            y: 158,
            width: 354,
            height: 155,
            taskNumber: 1,
            points: 3,
            content: 'Welche Steigung hat der Graph von f(x) = 3x - 2?',
            options: ['m = -2', 'm = 3', 'm = 1,5', 'm = 5'],
            correctIndex: 1,
          },
          {
            id: 'wse_5',
            type: 'taskBox',
            page: 1,
            x: 40,
            y: 270,
            width: 340,
            height: 110,
            taskNumber: 2,
            points: 4,
            title: 'Wertetabelle ergänzen',
            content: 'Berechne die fehlenden Funktionswerte für g(x) = 2x + 1 und trage sie in die Tabelle ein.',
          },
          {
            id: 'wse_6',
            type: 'table',
            page: 1,
            x: 40,
            y: 396,
            width: 714,
            height: 110,
            content: '',
            tableData: [
              ['x', '-2', '-1', '0', '1', '2', '3'],
              ['g(x) = 2x + 1', '', '', '1', '', '', ''],
            ],
          },
          {
            id: 'wse_7',
            type: 'gridBox',
            page: 1,
            x: 40,
            y: 526,
            width: 460,
            height: 220,
            taskNumber: 3,
            points: 5,
            title: 'Rechen- und Zeichenfeld: Zeichne den Graphen von g(x)',
            content: '',
          },
          {
            id: 'wse_8',
            type: 'writingLines',
            page: 1,
            x: 520,
            y: 526,
            width: 234,
            height: 220,
            title: 'Begründung',
            content: 'Erkläre, was b = 1 am Graphen bedeutet:',
            lineCount: 6,
          },
        ],
        updatedAt: new Date().toISOString(),
      },
    ],
    exams: [
      {
        id: 'ex_1',
        folderId: 'fld_math',
        title: '1. Klassenarbeit Mathematik — Terme & Lineare Gleichungen',
        examType: 'Klassenarbeit',
        subject: 'Mathematik',
        gradeLevel: 'Klasse 8',
        durationMinutes: 45,
        difficulty: 'Mittel',
        showStudentHeader: true,
        showPageNumbers: true,
        introText: 'Löse alle Aufgaben sauber auf dem Arbeitsbogen oder dem beigefügten karierten Papier. Der Lösungsweg muss nachvollziehbar sein.',
        tasks: [
          {
            id: 'ext_1',
            number: 1,
            title: 'Terme vereinfachen',
            prompt: 'Fasse die folgenden Terme so weit wie möglich zusammen:\na) 4x + 7y - 2x + 3y\nb) 3 · (2a - 5) + 4a',
            taskFormat: 'rechnen',
            points: 6,
            difficulty: 'Leicht',
            sampleSolution: 'a) 2x + 10y\nb) 6a - 15 + 4a = 10a - 15',
            expectation: 'Je 3 Punkte für korrektes Ausmultiplizieren und Zusammenfassen gleichartiger Glieder.',
            answerLines: 4,
            latex: '3 \\cdot (2a - 5) + 4a',
          },
          {
            id: 'ext_2',
            number: 2,
            title: 'Lineare Gleichungen lösen',
            prompt: 'Bestimme die Lösungsmenge der Gleichung 5x - 8 = 2x + 13.',
            taskFormat: 'rechnen',
            points: 4,
            difficulty: 'Mittel',
            sampleSolution: '5x - 8 = 2x + 13  | -2x + 8\n3x = 21  | :3\nx = 7  => L = {7}',
            expectation: 'Äquivalenzumformungen sauber notiert (3 P.), Lösungsmenge korrekt angegeben (1 P.).',
            answerLines: 5,
          },
          {
            id: 'ext_3',
            number: 3,
            title: 'Verständnisfrage Gleichungen',
            prompt: 'Welche Aussage über die Gleichung 2x + 4 = 2(x + 2) trifft zu?',
            taskFormat: 'multipleChoice',
            points: 2,
            difficulty: 'Anspruchsvoll',
            mcOptions: [
              'Sie hat genau eine Lösung (x = 0).',
              'Sie hat unendlich viele Lösungen.',
              'Sie hat keine Lösung.',
              'Sie ist keine Gleichung.',
            ],
            mcCorrectIndex: 1,
            sampleSolution: '2x + 4 = 2x + 4 ist allgemeingültig — unendlich viele Lösungen.',
            expectation: 'Erkennen einer allgemeingültigen Aussage.',
            answerLines: 1,
          },
        ],
        gradingScale: [
          { gradeLabel: 'Note 1 (Sehr gut)', minPercent: 87 },
          { gradeLabel: 'Note 2 (Gut)', minPercent: 75 },
          { gradeLabel: 'Note 3 (Befriedigend)', minPercent: 60 },
          { gradeLabel: 'Note 4 (Ausreichend)', minPercent: 45 },
          { gradeLabel: 'Note 5 (Mangelhaft)', minPercent: 25 },
          { gradeLabel: 'Note 6 (Ungenügend)', minPercent: 0 },
        ],
        updatedAt: new Date().toISOString(),
      },
    ],
    spreadsheets: [
      {
        id: 'ss_1',
        folderId: 'fld_math',
        title: 'Punkte- & Notenübersicht 8b Mathematik',
        activeSheetId: 'sh_1',
        sheets: [
          {
            id: 'sh_1',
            name: 'Klassenarbeit 1',
            rows: 20,
            cols: 8,
            colWidths: { 0: 170, 1: 95, 2: 95, 3: 95, 4: 105, 5: 105, 6: 110, 7: 120 },
            rowHeights: { 0: 34 },
            cells: {
              '0:0': { raw: 'Schüler/in', style: { bold: true, bgColor: '#e2e8f0' } },
              '0:1': { raw: 'Aufgabe 1 (6)', style: { bold: true, bgColor: '#e2e8f0', align: 'right' } },
              '0:2': { raw: 'Aufgabe 2 (4)', style: { bold: true, bgColor: '#e2e8f0', align: 'right' } },
              '0:3': { raw: 'Aufgabe 3 (2)', style: { bold: true, bgColor: '#e2e8f0', align: 'right' } },
              '0:4': { raw: 'Gesamt (12)', style: { bold: true, bgColor: '#dbeafe', align: 'right' } },
              '0:5': { raw: 'Prozent', style: { bold: true, bgColor: '#dbeafe', align: 'right' } },
              '1:0': { raw: 'Emma Becker' },
              '1:1': { raw: '6', style: { align: 'right' } },
              '1:2': { raw: '4', style: { align: 'right' } },
              '1:3': { raw: '2', style: { align: 'right' } },
              '1:4': { raw: '=SUMME(B2:D2)', style: { bold: true, align: 'right' } },
              '1:5': { raw: '=E2/12*100', style: { align: 'right', numberFormat: 'decimal2' } },
              '2:0': { raw: 'Noah Fischer' },
              '2:1': { raw: '5', style: { align: 'right' } },
              '2:2': { raw: '3', style: { align: 'right' } },
              '2:3': { raw: '2', style: { align: 'right' } },
              '2:4': { raw: '=SUMME(B3:D3)', style: { bold: true, align: 'right' } },
              '2:5': { raw: '=E3/12*100', style: { align: 'right', numberFormat: 'decimal2' } },
              '3:0': { raw: 'Mia Hoffmann' },
              '3:1': { raw: '4', style: { align: 'right' } },
              '3:2': { raw: '3', style: { align: 'right' } },
              '3:3': { raw: '0', style: { align: 'right' } },
              '3:4': { raw: '=SUMME(B4:D4)', style: { bold: true, align: 'right' } },
              '3:5': { raw: '=E4/12*100', style: { align: 'right', numberFormat: 'decimal2' } },
              '4:0': { raw: 'Leon Weber' },
              '4:1': { raw: '6', style: { align: 'right' } },
              '4:2': { raw: '3.5', style: { align: 'right' } },
              '4:3': { raw: '2', style: { align: 'right' } },
              '4:4': { raw: '=SUMME(B5:D5)', style: { bold: true, align: 'right' } },
              '4:5': { raw: '=E5/12*100', style: { align: 'right', numberFormat: 'decimal2' } },
              '6:0': { raw: 'Klassendurchschnitt', style: { bold: true, bgColor: '#f1f5f9' } },
              '6:1': { raw: '=MITTELWERT(B2:B5)', style: { bold: true, align: 'right', numberFormat: 'decimal2', bgColor: '#f1f5f9' } },
              '6:2': { raw: '=MITTELWERT(C2:C5)', style: { bold: true, align: 'right', numberFormat: 'decimal2', bgColor: '#f1f5f9' } },
              '6:3': { raw: '=MITTELWERT(D2:D5)', style: { bold: true, align: 'right', numberFormat: 'decimal2', bgColor: '#f1f5f9' } },
              '6:4': { raw: '=MITTELWERT(E2:E5)', style: { bold: true, align: 'right', numberFormat: 'decimal2', bgColor: '#f1f5f9' } },
              '6:5': { raw: '=MITTELWERT(F2:F5)', style: { bold: true, align: 'right', numberFormat: 'decimal2', bgColor: '#f1f5f9' } },
            },
            chart: {
              enabled: true,
              type: 'bar',
              title: 'Erreichte Gesamtpunktzahl',
              labelCol: 0,
              valueCol: 4,
              startRow: 1,
              endRow: 4,
            },
          },
        ],
        updatedAt: new Date().toISOString(),
      },
    ],
    presentations: [
      {
        id: 'pres_1',
        folderId: 'fld_math',
        title: 'Satz des Pythagoras — Unterrichtseinstieg',
        slides: [
          {
            id: 'sl_1',
            title: 'Titelfolie',
            background: '#0f172a',
            transition: 'fade',
            animation: 'stagger',
            notes: 'Einstieg über das ägyptische Knotenseil (3-4-5).',
            elements: [
              {
                id: 'pe_1',
                type: 'text',
                x: 80,
                y: 140,
                width: 800,
                height: 90,
                content: 'Der Satz des Pythagoras',
                textColor: '#ffffff',
                fontSize: 44,
                fontWeight: 'bold',
                align: 'left',
              },
              {
                id: 'pe_2',
                type: 'text',
                x: 80,
                y: 235,
                width: 720,
                height: 60,
                content: 'Rechtwinklige Dreiecke entdecken, beweisen und im Alltag anwenden · Klasse 9',
                textColor: '#cbd5e1',
                fontSize: 20,
                align: 'left',
              },
              {
                id: 'pe_3',
                type: 'formula',
                x: 80,
                y: 330,
                width: 340,
                height: 95,
                content: 'Grundformel',
                latex: 'a^2 + b^2 = c^2',
                bgColor: '#1e293b',
                textColor: '#ffffff',
              },
            ],
          },
          {
            id: 'sl_2',
            title: 'Bedeutung der Seiten',
            background: '#ffffff',
            transition: 'slide',
            animation: 'pop',
            notes: 'Hypotenuse liegt immer gegenüber dem rechten Winkel.',
            elements: [
              {
                id: 'pe_4',
                type: 'text',
                x: 64,
                y: 48,
                width: 820,
                height: 60,
                content: 'Katheten und Hypotenuse sicher unterscheiden',
                textColor: '#0f172a',
                fontSize: 30,
                fontWeight: 'bold',
                align: 'left',
              },
              {
                id: 'pe_5',
                type: 'shape',
                shapeKind: 'rect',
                x: 64,
                y: 140,
                width: 400,
                height: 150,
                content: 'Katheten (a, b)\n\nDie beiden Seiten, die den rechten Winkel (90°) einschließen.',
                bgColor: '#eff6ff',
                borderColor: '#3b82f6',
                textColor: '#1e3a8a',
                fontSize: 18,
              },
              {
                id: 'pe_6',
                type: 'shape',
                shapeKind: 'rect',
                x: 496,
                y: 140,
                width: 400,
                height: 150,
                content: 'Hypotenuse (c)\n\nDie längste Seite im Dreieck — gegenüber vom rechten Winkel.',
                bgColor: '#fef3c7',
                borderColor: '#d97706',
                textColor: '#78350f',
                fontSize: 18,
              },
            ],
          },
        ],
        updatedAt: new Date().toISOString(),
      },
    ],
    lessons: [
      {
        id: 'lp_1',
        folderId: 'fld_math',
        title: 'Einführung Lineare Gleichungen (Waagemodell)',
        subject: 'Mathematik',
        gradeLevel: 'Klasse 8',
        topic: 'Äquivalenzumformungen am Waagemodell',
        unitTitle: 'Terme und Gleichungen',
        scope: 'Stunde',
        date: today,
        durationMin: 45,
        objectives: [
          'Die Schülerinnen und Schüler verstehen eine Gleichung als Gleichgewicht auf einer Balkenwaage.',
          'Sie führen erste Äquivalenzumformungen auf beiden Seiten korrekt durch.',
        ],
        phases: [
          {
            id: 'ph_1',
            durationMin: 8,
            phaseName: 'Einstieg',
            activity: 'Stiller Impuls: Bild einer Balkenwaage mit unbekannten Gewichten (x) und Einheitswürfeln.',
            socialForm: 'Plenum',
            materials: 'Folie 1, Tafelmagnet',
          },
          {
            id: 'ph_2',
            durationMin: 15,
            phaseName: 'Erarbeitung',
            activity: 'Schüler leiten gemeinsam Regeln ab: Was auf einer Seite weggenommen wird, muss auch auf der anderen Seite entfernt werden.',
            socialForm: 'Partnerarbeit',
            materials: 'Arbeitsblatt Waagemodell',
          },
          {
            id: 'ph_3',
            durationMin: 17,
            phaseName: 'Sicherung & Übung',
            activity: 'Bearbeitung der Übungsaufgaben Niveau A/B und gegenseitige Kontrolle.',
            socialForm: 'Einzelarbeit',
            materials: 'Schulbuch S. 84 Nr. 1–4',
          },
          {
            id: 'ph_4',
            durationMin: 5,
            phaseName: 'Abschluss',
            activity: 'Blitzlicht: Eine Regel für Äquivalenzumformungen in eigenen Worten formulieren.',
            socialForm: 'Plenum',
            materials: 'Tafel',
          },
        ],
        homework: 'S. 85 Nr. 2a–d bis Donnerstag',
        curriculumRef: 'Bildungsplan Sek I · Leitidee Zahl & Variable',
        notes: 'Für Fördergruppe einfache Gleichungen mit positiven ganzen Zahlen bereithalten.',
        updatedAt: new Date().toISOString(),
      },
    ],
    classes: [
      {
        id: 'cls_8b',
        name: '8b',
        subject: 'Mathematik',
        gradeLevel: 'Klasse 8',
        room: 'Raum 204',
        seatCols: 6,
        seatRows: 4,
        seats: {
          '0:0': 'stu_1',
          '0:1': 'stu_2',
          '0:3': 'stu_3',
          '0:4': 'stu_4',
          '1:0': 'stu_5',
          '1:1': 'stu_6',
        },
        groups: [
          { id: 'grp_1', name: 'Tischgruppe A', color: '#0071e3', studentIds: ['stu_1', 'stu_2'] },
          { id: 'grp_2', name: 'Tischgruppe B', color: '#059669', studentIds: ['stu_3', 'stu_4'] },
        ],
        attendance: {
          [today]: {
            stu_1: 'anwesend',
            stu_2: 'anwesend',
            stu_3: 'anwesend',
            stu_4: 'verspätet',
            stu_5: 'anwesend',
            stu_6: 'entschuldigt',
          },
        },
      },
      {
        id: 'cls_9a',
        name: '9a',
        subject: 'Physik',
        gradeLevel: 'Klasse 9',
        room: 'Ph-Lab 1',
        seatCols: 4,
        seatRows: 4,
        seats: {},
        groups: [],
        attendance: {},
      },
    ],
    students: [
      {
        id: 'stu_1',
        firstName: 'Emma',
        lastName: 'Becker',
        classId: 'cls_8b',
        email: 'e.becker@schule.de',
        parentContact: 'Frau Becker · 0171-442190',
        learningLevel: 'Exzellent',
        progressNote: 'Sehr sicheres algebraisches Denken, hilft Mitschülern.',
        remarks: 'Klassensprecherin',
      },
      {
        id: 'stu_2',
        firstName: 'Noah',
        lastName: 'Fischer',
        classId: 'cls_8b',
        email: 'n.fischer@schule.de',
        parentContact: 'Herr Fischer · 0172-883412',
        learningLevel: 'Fortgeschritten',
        progressNote: 'Gute mündliche Beteiligung, kleine Flüchtigkeitsfehler bei Vorzeichen.',
        remarks: '',
      },
      {
        id: 'stu_3',
        firstName: 'Mia',
        lastName: 'Hoffmann',
        classId: 'cls_8b',
        email: 'm.hoffmann@schule.de',
        parentContact: 'Frau Hoffmann · 0176-331905',
        learningLevel: 'Basis',
        progressNote: 'Profitiert von strukturierten Schritt-für-Schritt-Hilfen.',
        remarks: 'Nachteilsausgleich +10 Min. bei Klassenarbeiten prüfen',
      },
      {
        id: 'stu_4',
        firstName: 'Leon',
        lastName: 'Weber',
        classId: 'cls_8b',
        email: 'l.weber@schule.de',
        parentContact: 'Herr Weber · 0151-992301',
        learningLevel: 'Fortgeschritten',
        progressNote: 'Starke Leistungssteigerung seit dem letzten Test.',
        remarks: '',
      },
      {
        id: 'stu_5',
        firstName: 'Hannah',
        lastName: 'Schulz',
        classId: 'cls_8b',
        email: 'h.schulz@schule.de',
        parentContact: 'Frau Schulz · 0160-774128',
        learningLevel: 'Basis',
        progressNote: 'Arbeitet sorgfältig, braucht noch Übung bei Textaufgaben.',
        remarks: '',
      },
      {
        id: 'stu_6',
        firstName: 'Paul',
        lastName: 'Meyer',
        classId: 'cls_8b',
        email: 'p.meyer@schule.de',
        parentContact: 'Herr Meyer · 0170-551890',
        learningLevel: 'Förderbedarf',
        progressNote: 'Wiederholt Grundlagen zu Brüchen und negativen Zahlen.',
        remarks: 'Förderplan aktiv',
      },
    ],
    grades: [
      {
        id: 'gr_1',
        studentId: 'stu_1',
        classId: 'cls_8b',
        subject: 'Mathematik',
        title: 'Klassenarbeit 1: Terme',
        category: 'Schriftlich',
        weight: 2,
        score: 12,
        maxScore: 12,
        gradeValue: 1.0,
        date: today,
        comment: 'Fehlerfreie Arbeit',
      },
      {
        id: 'gr_2',
        studentId: 'stu_1',
        classId: 'cls_8b',
        subject: 'Mathematik',
        title: 'Mündliche Mitarbeit Q1',
        category: 'Mündlich',
        weight: 1,
        score: 14,
        maxScore: 15,
        gradeValue: 1.3,
        date: today,
        comment: 'Sehr engagiert',
      },
      {
        id: 'gr_3',
        studentId: 'stu_2',
        classId: 'cls_8b',
        subject: 'Mathematik',
        title: 'Klassenarbeit 1: Terme',
        category: 'Schriftlich',
        weight: 2,
        score: 10,
        maxScore: 12,
        gradeValue: 1.7,
        date: today,
        comment: '',
      },
      {
        id: 'gr_4',
        studentId: 'stu_3',
        classId: 'cls_8b',
        subject: 'Mathematik',
        title: 'Klassenarbeit 1: Terme',
        category: 'Schriftlich',
        weight: 2,
        score: 7,
        maxScore: 12,
        gradeValue: 3.3,
        date: today,
        comment: 'Rechenwege nachvollziehbar',
      },
      {
        id: 'gr_5',
        studentId: 'stu_4',
        classId: 'cls_8b',
        subject: 'Mathematik',
        title: 'Klassenarbeit 1: Terme',
        category: 'Schriftlich',
        weight: 2,
        score: 11.5,
        maxScore: 12,
        gradeValue: 1.0,
        date: today,
        comment: '',
      },
    ],
    events: [
      {
        id: 'ev_1',
        title: 'Mathematik 8b · Lineare Gleichungen',
        date: today,
        startTime: '08:00',
        endTime: '08:45',
        type: 'Unterricht',
        classId: 'cls_8b',
        reminderMinutes: 15,
        notes: 'Raum 204 · Arbeitsblätter austeilen',
      },
      {
        id: 'ev_2',
        title: 'Klassenarbeit 8b · Terme & Gleichungen',
        date: nextWeek,
        startTime: '08:00',
        endTime: '09:30',
        type: 'Klassenarbeit',
        classId: 'cls_8b',
        reminderMinutes: 60,
        notes: '30 Kopien + Nachteilsausgleich einplanen',
      },
      {
        id: 'ev_3',
        title: 'Fachkonferenz Mathematik',
        date: tomorrow,
        startTime: '14:30',
        endTime: '16:00',
        type: 'Termin',
        reminderMinutes: 30,
        notes: 'Lehrplanabstimmung Sek I',
      },
    ],
    tasks: [
      {
        id: 'tsk_1',
        title: 'Klassenarbeit 8b kopieren & Erwartungshorizont prüfen',
        completed: false,
        dueDate: tomorrow,
        priority: 'hoch',
        recurrence: 'keine',
        classId: 'cls_8b',
        checklist: [
          { id: 'ck_1', text: 'Schülerversion als PDF exportieren', done: true },
          { id: 'ck_2', text: 'Musterlösung für Korrektur drucken', done: false },
        ],
      },
      {
        id: 'tsk_2',
        title: 'Wöchentliche Anwesenheitsliste abgleichen',
        completed: false,
        dueDate: nextWeek,
        priority: 'mittel',
        recurrence: 'wöchentlich',
        classId: 'cls_8b',
        checklist: [],
      },
    ],
    media: [],
    pdfs: [],
  };
}

function openDB(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, DB_VERSION);
    request.onupgradeneeded = () => {
      const db = request.result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME);
      }
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

export async function loadWorkspace(): Promise<TeacherWorkspace> {
  try {
    const db = await openDB();
    return await new Promise((resolve) => {
      const tx = db.transaction(STORE_NAME, 'readonly');
      const store = tx.objectStore(STORE_NAME);
      const req = store.get(WORKSPACE_KEY);
      req.onsuccess = () => {
        if (req.result) {
          resolve(req.result as TeacherWorkspace);
        } else {
          const initial = createInitialWorkspace();
          resolve(initial);
        }
      };
      req.onerror = () => resolve(createInitialWorkspace());
    });
  } catch {
    const raw = localStorage.getItem('teacher-studio-fallback');
    if (raw) {
      try {
        return JSON.parse(raw) as TeacherWorkspace;
      } catch {
        return createInitialWorkspace();
      }
    }
    return createInitialWorkspace();
  }
}

export async function saveWorkspace(data: TeacherWorkspace): Promise<void> {
  try {
    const db = await openDB();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      const store = tx.objectStore(STORE_NAME);
      const req = store.put(data, WORKSPACE_KEY);
      req.onsuccess = () => resolve();
      req.onerror = () => reject(req.error);
    });
  } catch {
    localStorage.setItem('teacher-studio-fallback', JSON.stringify(data));
  }
}
