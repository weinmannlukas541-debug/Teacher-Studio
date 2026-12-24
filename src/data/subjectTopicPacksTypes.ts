import {
  ExamProject,
  ExamTask,
  WorksheetElement,
  WorksheetProject,
} from '../types/studio';
import { uid } from '../services/storage';
import type { TopicDiagramSpec } from './sexEdDiagrams';

export type { TopicDiagramSpec };

export type SubjectCategoryName =
  | 'Mathematik'
  | 'Deutsch'
  | 'Englisch'
  | 'Biologie'
  | 'Physik'
  | 'Chemie'
  | 'Geschichte'
  | 'Geografie'
  | 'Wirtschaft'
  | 'Gemeinschaftskunde'
  | 'Kunst'
  | 'Technik'
  | 'AES'
  | 'Klassenlehrerstunde'
  | 'Aufgaben für Langeweile'
  | 'Musik';

export interface TopicOpenTaskSpec {
  title: string;
  prompt: string;
  solution: string;
  expectation: string;
  points: number;
  isCalc?: boolean;
  afb?: 'AFB I' | 'AFB II' | 'AFB III';
}

export interface TopicPackSpec {
  id: string;
  subject: SubjectCategoryName;
  gradeLevel: string;
  title: string;
  subtitle: string;
  description: string;
  accentHex: string;
  objectives: string[];
  merksatz: string;
  formulaLatex?: string;
  cloze: {
    title: string;
    text: string;
    words: string[];
    solution: string;
  };
  mc: {
    prompt: string;
    options: string[];
    correctIndex: number;
    solution: string;
  };
  trueFalse: {
    prompt: string;
    items: { statement: string; isTrue: boolean }[];
  };
  matching: {
    prompt: string;
    pairs: { left: string; right: string }[];
  };
  openTasks: [
    TopicOpenTaskSpec,
    TopicOpenTaskSpec,
    TopicOpenTaskSpec,
    TopicOpenTaskSpec,
    ...TopicOpenTaskSpec[]
  ];
  checklistItems: string[];
  /** Optional interactive & printable labeling schematics (Beschriftungs-Schaubilder) */
  diagrams?: TopicDiagramSpec[];
}

const DEFAULT_GRADING_SCALE = [
  { gradeLabel: 'Note 1 (Sehr gut)', minPercent: 87 },
  { gradeLabel: 'Note 2 (Gut)', minPercent: 75 },
  { gradeLabel: 'Note 3 (Befriedigend)', minPercent: 60 },
  { gradeLabel: 'Note 4 (Ausreichend)', minPercent: 45 },
  { gradeLabel: 'Note 5 (Mangelhaft)', minPercent: 25 },
  { gradeLabel: 'Note 6 (Ungenügend)', minPercent: 0 },
];

function makeSheetHeader(
  pack: TopicPackSpec,
  sheetLabel: string,
  subtitle: string
): WorksheetElement[] {
  return [
    {
      id: uid('wse'),
      type: 'headerBanner',
      page: 1,
      x: 40,
      y: 34,
      width: 714,
      height: 74,
      title: `${pack.title} — ${sheetLabel}`,
      content: `${pack.subject} · ${pack.gradeLevel} · ${subtitle}`,
      bgColor: pack.accentHex,
      textColor: '#ffffff',
      borderColor: pack.accentHex,
      borderWidth: 0,
      borderStyle: 'none',
      borderRadius: 10,
      paddingPx: 14,
    },
    {
      id: uid('wse'),
      type: 'nameDate',
      page: 1,
      x: 40,
      y: 118,
      width: 714,
      height: 36,
      content: 'Name: __________________________   Klasse: ________   Datum: ____________',
    },
  ];
}

export function buildTopicWorksheets(
  pack: TopicPackSpec,
  teacherName: string,
  schoolName: string
): WorksheetProject[] {
  const now = new Date().toISOString();
  const baseMeta = {
    subject: pack.subject,
    gradeLevel: pack.gradeLevel,
    pageCount: 1,
    orientation: 'portrait' as const,
    marginsMm: { top: 12, right: 12, bottom: 12, left: 12 },
    showPageNumbers: true,
    showPointsGlobal: true,
    showHeaderFooter: true,
    headerText: `${schoolName} · ${teacherName}`,
    footerText: `${pack.subject} · ${pack.title}`,
    designStyle: 'modern',
    subjectTheme: pack.accentHex,
    category: 'Lernarbeitsblatt',
    tags: [pack.subject, pack.gradeLevel, pack.title],
    learningObjectives: pack.objectives,
    pageBgColor: '#ffffff',
    snapToGrid: true,
  };

  // AB 1: Einstieg & Grundlagen (Lernziele, Merksatz, ggf. Formel, Aufgabe 1, Lückentext mit Lösung)
  const ws1Elements: WorksheetElement[] = [
    ...makeSheetHeader(pack, 'AB 1: Einstieg & Grundlagen', 'Basiswissen aufbauen'),
    {
      id: uid('wse'),
      type: 'infoBox',
      page: 1,
      x: 40,
      y: 164,
      width: 714,
      height: pack.formulaLatex ? 102 : 124,
      title: 'Merksatz & Lernziele',
      content: `${pack.merksatz}\nLernziele: ${pack.objectives.join(' · ')}`,
      bgColor: '#f8fafc',
      borderColor: pack.accentHex,
      borderWidth: 1,
      borderStyle: 'solid',
      borderRadius: 8,
      paddingPx: 10,
      fontSize: 11,
    },
  ];

  let nextY = pack.formulaLatex ? 278 : 300;
  if (pack.formulaLatex) {
    ws1Elements.push({
      id: uid('wse'),
      type: 'formula',
      page: 1,
      x: 40,
      y: nextY,
      width: 714,
      height: 68,
      title: 'Zentrale Formel / Regel',
      content: pack.title,
      latex: pack.formulaLatex,
      bgColor: '#eff6ff',
      borderColor: pack.accentHex,
      borderWidth: 1,
      borderStyle: 'solid',
      borderRadius: 8,
    });
    nextY += 80;
  }

  ws1Elements.push(
    {
      id: uid('wse'),
      type: 'fillBlank',
      page: 1,
      x: 40,
      y: nextY,
      width: 714,
      height: 215,
      taskNumber: 1,
      showTaskNumber: true,
      showPoints: true,
      points: pack.cloze.words.length,
      title: pack.cloze.title,
      content: pack.cloze.text,
      clozeWords: pack.cloze.words,
      showWordBank: true,
      shuffleWordBank: true,
      showGapNumbers: true,
      gapStyle: 'line',
      solutionText: pack.cloze.solution,
    },
    {
      id: uid('wse'),
      type: pack.openTasks[0].isCalc ? 'calcBox' : 'taskBox',
      page: 1,
      x: 40,
      y: nextY + 228,
      width: 714,
      height: 180,
      taskNumber: 2,
      showTaskNumber: true,
      showPoints: true,
      points: pack.openTasks[0].points,
      title: pack.openTasks[0].title,
      content: pack.openTasks[0].prompt,
      solutionText: pack.openTasks[0].solution,
    },
    {
      id: uid('wse'),
      type: 'pointsBox',
      page: 1,
      x: 40,
      y: Math.min(980, nextY + 422),
      width: 714,
      height: 58,
      title: 'Auswertung AB 1',
      content: 'Erreichte Punkte: ____ / {{TOTAL}}   Einschätzung: [ ] Sicher  [ ] Weiter üben',
    }
  );

  // AB 2: Übungsblatt & Anwendung (Zuordnung, Multiple Choice, Übungsaufgabe)
  const ws2Elements: WorksheetElement[] = [
    ...makeSheetHeader(pack, 'AB 2: Übung & Anwendung', 'Gezielt trainieren'),
    {
      id: uid('wse'),
      type: 'matching',
      page: 1,
      x: 40,
      y: 166,
      width: 714,
      height: 215,
      taskNumber: 1,
      showTaskNumber: true,
      showPoints: true,
      points: pack.matching.pairs.length,
      title: pack.matching.prompt,
      content: 'Verbinde jeweils die passenden Paare miteinander.',
      matchingPairs: pack.matching.pairs,
      solutionText: pack.matching.pairs.map((p) => `${p.left} → ${p.right}`).join(' | '),
    },
    {
      id: uid('wse'),
      type: 'multipleChoice',
      page: 1,
      x: 40,
      y: 394,
      width: 714,
      height: 195,
      taskNumber: 2,
      showTaskNumber: true,
      showPoints: true,
      points: 3,
      title: 'Multiple-Choice-Überprüfung',
      content: pack.mc.prompt,
      options: pack.mc.options,
      correctIndex: pack.mc.correctIndex,
      solutionText: pack.mc.solution,
    },
    {
      id: uid('wse'),
      type: pack.openTasks[1].isCalc ? 'calcBox' : 'taskBox',
      page: 1,
      x: 40,
      y: 602,
      width: 714,
      height: 220,
      taskNumber: 3,
      showTaskNumber: true,
      showPoints: true,
      points: pack.openTasks[1].points,
      title: pack.openTasks[1].title,
      content: pack.openTasks[1].prompt,
      solutionText: pack.openTasks[1].solution,
    },
    {
      id: uid('wse'),
      type: 'pointsBox',
      page: 1,
      x: 40,
      y: 838,
      width: 714,
      height: 60,
      title: 'Auswertung AB 2',
      content: 'Erreichte Punkte: ____ / {{TOTAL}}',
    },
  ];

  // AB 3: Vertiefung & Transfer (Wahr/Falsch, Sach-/Transferaufgabe, Schreiblinien/Rechenfeld)
  const ws3Elements: WorksheetElement[] = [
    ...makeSheetHeader(pack, 'AB 3: Vertiefung & Transfer', 'Zusammenhänge anwenden'),
    {
      id: uid('wse'),
      type: 'trueFalse',
      page: 1,
      x: 40,
      y: 166,
      width: 714,
      height: 205,
      taskNumber: 1,
      showTaskNumber: true,
      showPoints: true,
      points: pack.trueFalse.items.length,
      title: pack.trueFalse.prompt,
      content: 'Prüfe jede Aussage sorgfältig und kreuze Wahr oder Falsch an.',
      trueFalseItems: pack.trueFalse.items,
      solutionText: pack.trueFalse.items
        .map((i, idx) => `${idx + 1}. ${i.isTrue ? 'Wahr' : 'Falsch'} (${i.statement})`)
        .join(' | '),
    },
    {
      id: uid('wse'),
      type: 'wordProblem',
      page: 1,
      x: 40,
      y: 384,
      width: 714,
      height: 215,
      taskNumber: 2,
      showTaskNumber: true,
      showPoints: true,
      points: pack.openTasks[2].points,
      title: pack.openTasks[2].title,
      content: pack.openTasks[2].prompt,
      solutionText: pack.openTasks[2].solution,
    },
    {
      id: uid('wse'),
      type: pack.openTasks[3].isCalc ? 'gridBox' : 'freeAnswer',
      page: 1,
      x: 40,
      y: 612,
      width: 714,
      height: 245,
      taskNumber: 3,
      showTaskNumber: true,
      showPoints: true,
      points: pack.openTasks[3].points,
      title: pack.openTasks[3].title,
      content: pack.openTasks[3].prompt,
      lineCount: 6,
      solutionText: pack.openTasks[3].solution,
    },
    {
      id: uid('wse'),
      type: 'pointsBox',
      page: 1,
      x: 40,
      y: 874,
      width: 714,
      height: 60,
      title: 'Auswertung AB 3',
      content: 'Erreichte Punkte: ____ / {{TOTAL}}',
    },
  ];

  // AB 4: Wiederholung & Kompetenz-Check (Checkliste, Kompakte Gesamtaufgabe, Ampel)
  const ws4Elements: WorksheetElement[] = [
    ...makeSheetHeader(pack, 'AB 4: Kompetenz-Check & Sicherung', 'Testvorbereitung'),
    {
      id: uid('wse'),
      type: 'checklist',
      page: 1,
      x: 40,
      y: 166,
      width: 714,
      height: 215,
      title: 'Checkliste vor dem Test',
      content: 'Hake ab, was du bereits sicher beherrschst:',
      checklistItems: pack.checklistItems,
    },
    {
      id: uid('wse'),
      type: 'taskBox',
      page: 1,
      x: 40,
      y: 396,
      width: 714,
      height: 230,
      taskNumber: 1,
      showTaskNumber: true,
      showPoints: true,
      points: pack.openTasks[0].points + pack.openTasks[1].points,
      title: 'Trainingsaufgabe zur Vorbereitung',
      content: `a) ${pack.openTasks[0].prompt}\n\nb) ${pack.openTasks[1].prompt}`,
      solutionText: `a) ${pack.openTasks[0].solution}\nb) ${pack.openTasks[1].solution}`,
    },
    {
      id: uid('wse'),
      type: 'writingLines',
      page: 1,
      x: 40,
      y: 640,
      width: 714,
      height: 175,
      title: 'Meine Notizen & Rechenwege',
      content: '',
      lineCount: 5,
    },
    {
      id: uid('wse'),
      type: 'trafficLight',
      page: 1,
      x: 40,
      y: 830,
      width: 714,
      height: 105,
      title: 'Selbsteinschätzung zur Einheit',
      content: 'Wie fit fühlst du dich für den Kurztest oder die Klassenarbeit?',
    },
  ];

  const worksheets: WorksheetProject[] = [
    {
      ...baseMeta,
      id: uid('ws'),
      title: `${pack.title} — AB 1: Einstieg & Grundlagen`,
      elements: ws1Elements,
      updatedAt: now,
    },
    {
      ...baseMeta,
      id: uid('ws'),
      title: `${pack.title} — AB 2: Übung & Anwendung`,
      elements: ws2Elements,
      updatedAt: now,
    },
    {
      ...baseMeta,
      id: uid('ws'),
      title: `${pack.title} — AB 3: Vertiefung & Transfer`,
      elements: ws3Elements,
      updatedAt: now,
    },
    {
      ...baseMeta,
      id: uid('ws'),
      title: `${pack.title} — AB 4: Kompetenz-Check`,
      elements: ws4Elements,
      updatedAt: now,
    },
  ];

  // Zusätzliche Trainingsblätter (AB 5+) für Themenpakete mit weiteren Aufgaben
  const extraTasks = pack.openTasks.slice(4);
  if (extraTasks.length > 0) {
    const chunkSize = 2;
    for (let i = 0; i < extraTasks.length; i += chunkSize) {
      const chunk = extraTasks.slice(i, i + chunkSize);
      const sheetIndex = 5 + Math.floor(i / chunkSize);
      const partLabel =
        extraTasks.length > chunkSize ? ` (Teil ${Math.floor(i / chunkSize) + 1})` : '';
      const taskHeight = chunk.length === 1 ? 520 : 310;
      const bonusElements: WorksheetElement[] = [
        ...makeSheetHeader(
          pack,
          `AB ${sheetIndex}: Zusatztraining${partLabel}`,
          'Intensiv üben & festigen'
        ),
      ];
      let curY = 170;
      chunk.forEach((task, idx) => {
        bonusElements.push({
          id: uid('wse'),
          type: task.isCalc ? 'calcBox' : 'taskBox',
          page: 1,
          x: 40,
          y: curY,
          width: 714,
          height: taskHeight,
          taskNumber: idx + 1,
          showTaskNumber: true,
          showPoints: true,
          points: task.points,
          title: task.title,
          content: task.prompt,
          solutionText: task.solution,
        });
        curY += taskHeight + 18;
      });
      bonusElements.push({
        id: uid('wse'),
        type: 'pointsBox',
        page: 1,
        x: 40,
        y: Math.min(940, curY + 6),
        width: 714,
        height: 60,
        title: `Auswertung AB ${sheetIndex}`,
        content: 'Erreichte Punkte: ____ / {{TOTAL}}   Einschätzung: [ ] Sicher  [ ] Weiter üben',
      });
      worksheets.push({
        ...baseMeta,
        id: uid('ws'),
        title: `${pack.title} — AB ${sheetIndex}: Zusatztraining${partLabel}`,
        elements: bonusElements,
        updatedAt: now,
      });
    }
  }

  return worksheets;
}

export function buildTopicKurztests(
  pack: TopicPackSpec,
  teacherName: string
): ExamProject[] {
  const today = new Date().toISOString().slice(0, 10);
  const now = new Date().toISOString();

  const kt1Tasks: ExamTask[] = [
    {
      id: uid('ext'),
      number: 1,
      title: pack.cloze.title,
      prompt: pack.cloze.text,
      taskFormat: 'lueckentext',
      points: pack.cloze.words.length,
      showPoints: true,
      difficulty: 'Leicht',
      afbLevel: 'AFB I',
      clozeWords: pack.cloze.words,
      sampleSolution: pack.cloze.solution,
      expectation: 'Alle Fachbegriffe sinnvoll und orthografisch korrekt einsetzen.',
      answerLines: 2,
    },
    {
      id: uid('ext'),
      number: 2,
      title: pack.openTasks[0].title,
      prompt: pack.openTasks[0].prompt,
      taskFormat: pack.openTasks[0].isCalc ? 'rechnen' : 'offen',
      points: pack.openTasks[0].points,
      showPoints: true,
      difficulty: 'Leicht',
      afbLevel: 'AFB I',
      sampleSolution: pack.openTasks[0].solution,
      expectation: pack.openTasks[0].expectation,
      answerLines: 4,
      useGridLines: Boolean(pack.openTasks[0].isCalc),
    },
  ];

  const kt2Tasks: ExamTask[] = [
    {
      id: uid('ext'),
      number: 1,
      title: 'Multiple Choice',
      prompt: pack.mc.prompt,
      taskFormat: 'multipleChoice',
      points: 3,
      showPoints: true,
      difficulty: 'Mittel',
      afbLevel: 'AFB I',
      mcOptions: pack.mc.options,
      mcCorrectIndex: pack.mc.correctIndex,
      sampleSolution: pack.mc.solution,
      expectation: 'Eindeutig die zutreffende Antwort ankreuzen.',
      answerLines: 1,
    },
    {
      id: uid('ext'),
      number: 2,
      title: pack.trueFalse.prompt,
      prompt: 'Beurteile jede Aussage als wahr oder falsch.',
      taskFormat: 'wahrFalsch',
      points: pack.trueFalse.items.length,
      showPoints: true,
      difficulty: 'Mittel',
      afbLevel: 'AFB II',
      trueFalseItems: pack.trueFalse.items,
      sampleSolution: pack.trueFalse.items
        .map((i, idx) => `${idx + 1}. ${i.isTrue ? 'Wahr' : 'Falsch'}`)
        .join(', '),
      expectation: 'Pro korrekt beurteilter Aussage 1 Punkt.',
      answerLines: 2,
    },
    {
      id: uid('ext'),
      number: 3,
      title: pack.openTasks[1].title,
      prompt: pack.openTasks[1].prompt,
      taskFormat: pack.openTasks[1].isCalc ? 'rechnen' : 'offen',
      points: pack.openTasks[1].points,
      showPoints: true,
      difficulty: 'Mittel',
      afbLevel: 'AFB II',
      sampleSolution: pack.openTasks[1].solution,
      expectation: pack.openTasks[1].expectation,
      answerLines: 5,
      useGridLines: Boolean(pack.openTasks[1].isCalc),
    },
  ];

  const kt3Tasks: ExamTask[] = [
    {
      id: uid('ext'),
      number: 1,
      title: pack.matching.prompt,
      prompt: 'Ordne die zusammengehörenden Begriffe / Aussagen einander zu.',
      taskFormat: 'zuordnung',
      points: pack.matching.pairs.length,
      showPoints: true,
      difficulty: 'Mittel',
      afbLevel: 'AFB II',
      matchingPairs: pack.matching.pairs,
      sampleSolution: pack.matching.pairs.map((p) => `${p.left} → ${p.right}`).join(' | '),
      expectation: 'Alle Paare korrekt zuordnen.',
      answerLines: 2,
    },
    {
      id: uid('ext'),
      number: 2,
      title: pack.openTasks[2].title,
      prompt: pack.openTasks[2].prompt,
      taskFormat: pack.openTasks[2].isCalc ? 'rechnen' : 'offen',
      points: pack.openTasks[2].points,
      showPoints: true,
      difficulty: 'Anspruchsvoll',
      afbLevel: 'AFB III',
      sampleSolution: pack.openTasks[2].solution,
      expectation: pack.openTasks[2].expectation,
      answerLines: 6,
      useGridLines: Boolean(pack.openTasks[2].isCalc),
    },
  ];

  const makeExam = (
    suffix: string,
    durationMinutes: number,
    difficulty: ExamProject['difficulty'],
    introText: string,
    tasks: ExamTask[]
  ): ExamProject => ({
    id: uid('ex'),
    title: `Kurztest: ${pack.title} (${suffix})`,
    examType: 'Kurztest',
    subject: pack.subject,
    gradeLevel: pack.gradeLevel,
    teacherName,
    examDate: today,
    durationMinutes,
    difficulty,
    showStudentHeader: true,
    showPageNumbers: true,
    showPointsOnTasks: true,
    showGradeBox: true,
    introText,
    tasks,
    gradingScale: DEFAULT_GRADING_SCALE,
    updatedAt: now,
  });

  return [
    makeExam(
      '1 — Basiswissen',
      15,
      'Leicht',
      'Bearbeitungszeit: 15 Minuten. Lies alle Aufgaben genau durch.',
      kt1Tasks
    ),
    makeExam(
      '2 — Anwendung',
      20,
      'Mittel',
      'Bearbeitungszeit: 20 Minuten. Begründe bzw. dokumentiere deine Lösungswege.',
      kt2Tasks
    ),
    makeExam(
      '3 — Transfer',
      20,
      'Anspruchsvoll',
      'Bearbeitungszeit: 20 Minuten. Zeige, dass du das Wissen auf neue Beispiele anwenden kannst.',
      kt3Tasks
    ),
  ];
}

export function buildTopicKlassenarbeit(
  pack: TopicPackSpec,
  teacherName: string
): ExamProject {
  const today = new Date().toISOString().slice(0, 10);
  const now = new Date().toISOString();

  const tasks: ExamTask[] = [
    {
      id: uid('ext'),
      number: 1,
      title: `${pack.cloze.title} (Grundwissen)`,
      prompt: pack.cloze.text,
      taskFormat: 'lueckentext',
      points: pack.cloze.words.length,
      showPoints: true,
      difficulty: 'Leicht',
      afbLevel: 'AFB I',
      clozeWords: pack.cloze.words,
      sampleSolution: pack.cloze.solution,
      expectation: 'Fachbegriffe vollständig und korrekt einsetzen.',
      answerLines: 2,
    },
    {
      id: uid('ext'),
      number: 2,
      title: 'Aussagen prüfen & Wissen sichern',
      prompt: pack.mc.prompt,
      taskFormat: 'multipleChoice',
      points: 3,
      showPoints: true,
      difficulty: 'Leicht',
      afbLevel: 'AFB I',
      mcOptions: pack.mc.options,
      mcCorrectIndex: pack.mc.correctIndex,
      sampleSolution: pack.mc.solution,
      expectation: 'Richtige Antwort ankreuzen.',
      answerLines: 1,
    },
    {
      id: uid('ext'),
      number: 3,
      title: pack.matching.prompt,
      prompt: 'Ordne die Begriffe oder Ergebnisse den passenden Beschreibungen zu.',
      taskFormat: 'zuordnung',
      points: pack.matching.pairs.length,
      showPoints: true,
      difficulty: 'Mittel',
      afbLevel: 'AFB II',
      matchingPairs: pack.matching.pairs,
      sampleSolution: pack.matching.pairs.map((p) => `${p.left} → ${p.right}`).join(' | '),
      expectation: 'Alle Paare fehlerfrei zuordnen.',
      answerLines: 2,
    },
    {
      id: uid('ext'),
      number: 4,
      title: pack.openTasks[1].title,
      prompt: pack.openTasks[1].prompt,
      taskFormat: pack.openTasks[1].isCalc ? 'rechnen' : 'offen',
      points: pack.openTasks[1].points,
      showPoints: true,
      difficulty: 'Mittel',
      afbLevel: 'AFB II',
      sampleSolution: pack.openTasks[1].solution,
      expectation: pack.openTasks[1].expectation,
      answerLines: 5,
      useGridLines: Boolean(pack.openTasks[1].isCalc),
    },
    {
      id: uid('ext'),
      number: 5,
      title: `${pack.openTasks[2].title} & ${pack.openTasks[3].title}`,
      prompt: `a) ${pack.openTasks[2].prompt}\n\nb) ${pack.openTasks[3].prompt}`,
      taskFormat: pack.openTasks[2].isCalc ? 'rechnen' : 'offen',
      points: pack.openTasks[2].points + pack.openTasks[3].points,
      showPoints: true,
      difficulty: 'Anspruchsvoll',
      afbLevel: 'AFB III',
      sampleSolution: `a) ${pack.openTasks[2].solution}\n\nb) ${pack.openTasks[3].solution}`,
      expectation: `a) ${pack.openTasks[2].expectation}\nb) ${pack.openTasks[3].expectation}`,
      answerLines: 8,
      useGridLines: Boolean(pack.openTasks[2].isCalc || pack.openTasks[3].isCalc),
    },
  ];

  return {
    id: uid('ex'),
    title: `Klassenarbeit: ${pack.title}`,
    examType: 'Klassenarbeit',
    subject: pack.subject,
    gradeLevel: pack.gradeLevel,
    teacherName,
    examDate: today,
    durationMinutes: 45,
    difficulty: 'Mittel',
    showStudentHeader: true,
    showPageNumbers: true,
    showPointsOnTasks: true,
    showGradeBox: true,
    introText:
      'Bearbeitungszeit: 45 Minuten. Achte auf eine saubere Darstellung, vollständige Antwortsätze bzw. nachvollziehbare Rechenwege.',
    tasks,
    gradingScale: DEFAULT_GRADING_SCALE,
    updatedAt: now,
  };
}

export interface TopicBoardNoteSection {
  heading: string;
  lines: string[];
}

export interface TopicBoardNote {
  title: string;
  subject: SubjectCategoryName;
  gradeLevel: string;
  datePlaceholder: string;
  merksatz: string;
  formulaLatex?: string;
  keyWords: string[];
  sections: TopicBoardNoteSection[];
  plainText: string;
}

export function buildTopicBoardNote(pack: TopicPackSpec): TopicBoardNote {
  const sections: TopicBoardNoteSection[] = [
    {
      heading: '1. Das Wichtigste auf einen Blick',
      lines: pack.objectives.map((o) => `• ${o}`),
    },
    {
      heading: '2. Wichtige Fachbegriffe & Zusammenhänge',
      lines: pack.matching.pairs.map((p) => `• ${p.left}  →  ${p.right}`),
    },
    {
      heading: `3. Beispiel zum Abschreiben: ${pack.openTasks[0].title}`,
      lines: [
        `Aufgabe: ${pack.openTasks[0].prompt.replace(/\n+/g, ' ')}`,
        `Lösung:  ${pack.openTasks[0].solution.replace(/\n+/g, ' ')}`,
      ],
    },
    {
      heading: '4. Merke / Check für den Heftaufschrieb',
      lines: pack.checklistItems.map((c) => `✓ ${c}`),
    },
  ];

  const plainLines: string[] = [
    `${pack.subject} (${pack.gradeLevel}) — Datum: __________`,
    `TAFELAUFSCHRIEB: ${pack.title}`,
    `Untertitel: ${pack.subtitle}`,
    '',
    `MERKSATZ:`,
    pack.merksatz,
    ...(pack.formulaLatex ? ['', `Formel / Regel: ${pack.formulaLatex}`] : []),
    '',
    `Schlüsselwörter: ${pack.cloze.words.join(' · ')}`,
    '',
  ];
  for (const sec of sections) {
    plainLines.push(sec.heading);
    sec.lines.forEach((l) => plainLines.push(l));
    plainLines.push('');
  }

  return {
    title: pack.title,
    subject: pack.subject,
    gradeLevel: pack.gradeLevel,
    datePlaceholder: '__________ ',
    merksatz: pack.merksatz,
    formulaLatex: pack.formulaLatex,
    keyWords: pack.cloze.words,
    sections,
    plainText: plainLines.join('\n').trim(),
  };
}

export interface TopicExamTopicItem {
  number: number;
  title: string;
  focus: string;
  afb: string;
  points: number;
}

export interface TopicExamTopicsOverview {
  examTitle: string;
  subject: SubjectCategoryName;
  gradeLevel: string;
  durationMinutes: number;
  totalPoints: number;
  items: TopicExamTopicItem[];
  checklist: string[];
  prepTip: string;
  plainText: string;
}

export function buildTopicExamTopics(pack: TopicPackSpec): TopicExamTopicsOverview {
  const items: TopicExamTopicItem[] = [
    {
      number: 1,
      title: pack.cloze.title,
      focus: `Grundwissen & Fachbegriffe sicher anwenden (u. a. ${pack.cloze.words.join(', ')})`,
      afb: 'AFB I',
      points: pack.cloze.words.length,
    },
    {
      number: 2,
      title: 'Aussagen prüfen & Basisregeln',
      focus: `Zentrale Merksätze und typische Fehlerquellen erkennen (${pack.objectives[0]})`,
      afb: 'AFB I',
      points: 3,
    },
    {
      number: 3,
      title: pack.matching.prompt,
      focus: `Begriffe & Zusammenhänge zuordnen: ${pack.matching.pairs.map((p) => p.left).join(', ')}`,
      afb: 'AFB II',
      points: pack.matching.pairs.length,
    },
    {
      number: 4,
      title: pack.openTasks[1].title,
      focus: pack.openTasks[1].expectation,
      afb: 'AFB II',
      points: pack.openTasks[1].points,
    },
    {
      number: 5,
      title: `${pack.openTasks[2].title} & ${pack.openTasks[3].title}`,
      focus: `${pack.openTasks[2].expectation} · ${pack.openTasks[3].expectation}`,
      afb: 'AFB III',
      points: pack.openTasks[2].points + pack.openTasks[3].points,
    },
  ];

  const totalPoints = items.reduce((s, it) => s + it.points, 0);
  const prepTip =
    'Übe mit den 4 Lernarbeitsblättern (AB 1–4), lerne den Merksatz sowie alle Schlüsselbegriffe auswendig und überprüfe dich mit den 3 Kurztests.';

  const plainLines: string[] = [
    `WAS KOMMT IN DER KLASSENARBEIT DRAN?`,
    `Fach: ${pack.subject} (${pack.gradeLevel})`,
    `Thema: ${pack.title}`,
    `Dauer: 45 Minuten · Gesamtpunkte: ca. ${totalPoints} Punkte`,
    `Termin: ____________________`,
    '',
    'Themenschwerpunkte der Klassenarbeit:',
    ...items.map((it) => `${it.number}. ${it.title} (${it.afb}, ca. ${it.points} P.)\n   → ${it.focus}`),
    '',
    'Das solltest du sicher können (Checkliste):',
    ...pack.checklistItems.map((c) => `[ ] ${c}`),
    '',
    `Lern-Tipp: ${prepTip}`,
  ];

  return {
    examTitle: `Klassenarbeit: ${pack.title}`,
    subject: pack.subject,
    gradeLevel: pack.gradeLevel,
    durationMinutes: 45,
    totalPoints,
    items,
    checklist: pack.checklistItems,
    prepTip,
    plainText: plainLines.join('\n'),
  };
}

