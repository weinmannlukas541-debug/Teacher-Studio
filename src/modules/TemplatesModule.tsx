import React, { useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Award,
  BookOpen,
  Check,
  CheckCircle2,
  ClipboardCheck,
  ClipboardList,
  Copy,
  Download,
  Eye,
  EyeOff,
  FileEdit,
  FileSpreadsheet,
  FileText,
  FolderOpen,
  GraduationCap,
  Layers,
  Loader2,
  PackagePlus,
  Presentation,
  Printer,
  Search,
  Sparkles,
} from 'lucide-react';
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
import {
  buildTopicBoardNote,
  buildTopicExamTopics,
  buildTopicKlassenarbeit,
  buildTopicKurztests,
  buildTopicWorksheets,
  SUBJECT_CATEGORIES,
  SUBJECT_TOPIC_PACKS,
  SubjectCategoryName,
  TopicPackSpec,
} from '../data/subjectTopicPacks';
import { createDefaultTimetableConfig } from '../components/TimetableDesigner';
import { DetectiveRiddlesPack } from '../components/DetectiveRiddlesPack';
import { DocumentTemplatesPack } from '../components/DocumentTemplatesPack';
import { DOCUMENT_TEMPLATES } from '../data/documentTemplates';
import { TopicPackPrintModal } from '../components/TopicPackPrintModal';
import { TopicDiagramsSection } from '../components/TopicDiagramsSection';
import {
  downloadSingleExamPdf,
  downloadSingleWorksheetPdf,
  downloadTopicPackPdf,
  printSingleExamFromPack,
  printSingleWorksheetFromPack,
  printTopicPack,
} from '../services/topicPackPrint';

interface TemplatesModuleProps {
  settings: TeacherSettings;
  onInstantiateDocument: (doc: DocumentProject) => void;
  onInstantiateWorksheet: (ws: WorksheetProject) => void;
  onInstantiateExam: (ex: ExamProject) => void;
  onImportTopicBundle?: (worksheets: WorksheetProject[], exams: ExamProject[]) => void;
  onInstantiateSpreadsheet: (ss: SpreadsheetProject) => void;
  onInstantiatePresentation: (pres: PresentationProject) => void;
  onInstantiateLesson: (lp: LessonPlan) => void;
  onNavigate: (mod: ModuleId) => void;
}

const GENERAL_CATEGORIES = [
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
  'Zeugnisse',
  'Unterrichtsentwürfe',
  'Bewertungsbögen',
  'Präsentationen',
  'Lernpläne',
  'Wochenpläne',
  'Monatspläne',
] as const;

type TopCategoryTab = 'all_subjects' | SubjectCategoryName | 'documents' | 'detective' | 'general';

interface TemplateCard {
  id: string;
  category: (typeof GENERAL_CATEGORIES)[number];
  title: string;
  description: string;
  targetStudio: string;
  action: () => void;
}

function cloneWorksheetFresh(ws: WorksheetProject): WorksheetProject {
  const now = new Date().toISOString();
  return {
    ...ws,
    id: uid('ws'),
    updatedAt: now,
    elements: ws.elements.map((el) => ({ ...el, id: uid('wse') })),
  };
}

function cloneExamFresh(ex: ExamProject): ExamProject {
  const now = new Date().toISOString();
  return {
    ...ex,
    id: uid('ex'),
    updatedAt: now,
    tasks: ex.tasks.map((t) => ({ ...t, id: uid('ext') })),
  };
}

export const TemplatesModule: React.FC<TemplatesModuleProps> = ({
  settings,
  onInstantiateDocument,
  onInstantiateWorksheet,
  onInstantiateExam,
  onImportTopicBundle,
  onInstantiateSpreadsheet,
  onInstantiatePresentation,
  onInstantiateLesson,
  onNavigate,
}) => {
  const [activeTab, setActiveTab] = useState<TopCategoryTab>('all_subjects');
  const [selectedTopicId, setSelectedTopicId] = useState<string | null>(null);
  const [generalCat, setGeneralCat] = useState<(typeof GENERAL_CATEGORIES)[number]>('Alle');
  const [query, setQuery] = useState('');
  const [onlyGrade6, setOnlyGrade6] = useState(false);
  const [openSolutions, setOpenSolutions] = useState<Record<string, boolean>>({});
  const [bundleImportedId, setBundleImportedId] = useState<string | null>(null);
  const [boardTheme, setBoardTheme] = useState<'chalk' | 'white'>('chalk');
  const [copiedTag, setCopiedTag] = useState<string | null>(null);
  const [printModalState, setPrintModalState] = useState<{
    pack: TopicPackSpec;
    preset: 'worksheets' | 'full' | 'exams';
  } | null>(null);
  const [pdfBusyKey, setPdfBusyKey] = useState<string | null>(null);

  const runPdfTask = async (key: string, fn: () => Promise<void>) => {
    if (pdfBusyKey) return;
    setPdfBusyKey(key);
    try {
      await fn();
    } finally {
      setPdfBusyKey(null);
    }
  };

  const selectedTopic: TopicPackSpec | null = useMemo(
    () => SUBJECT_TOPIC_PACKS.find((p) => p.id === selectedTopicId) ?? null,
    [selectedTopicId]
  );

  const topicContent = useMemo(() => {
    if (!selectedTopic) return null;
    return {
      worksheets: buildTopicWorksheets(selectedTopic, settings.teacherName, settings.schoolName),
      kurztests: buildTopicKurztests(selectedTopic, settings.teacherName),
      klassenarbeit: buildTopicKlassenarbeit(selectedTopic, settings.teacherName),
      boardNote: buildTopicBoardNote(selectedTopic),
      examTopics: buildTopicExamTopics(selectedTopic),
    };
  }, [selectedTopic, settings.teacherName, settings.schoolName]);

  const printModalContent = useMemo(() => {
    if (!printModalState) return null;
    if (selectedTopic && selectedTopic.id === printModalState.pack.id && topicContent) {
      return topicContent;
    }
    const p = printModalState.pack;
    return {
      worksheets: buildTopicWorksheets(p, settings.teacherName, settings.schoolName),
      kurztests: buildTopicKurztests(p, settings.teacherName),
      klassenarbeit: buildTopicKlassenarbeit(p, settings.teacherName),
      boardNote: buildTopicBoardNote(p),
      examTopics: buildTopicExamTopics(p),
    };
  }, [printModalState, selectedTopic, topicContent, settings.teacherName, settings.schoolName]);

  const renderPrintModal = () =>
    printModalState && printModalContent ? (
      <TopicPackPrintModal
        key={`${printModalState.pack.id}-${printModalState.preset}`}
        open={true}
        onClose={() => setPrintModalState(null)}
        pack={printModalState.pack}
        content={printModalContent}
        teacherName={settings.teacherName}
        schoolName={settings.schoolName}
        initialPreset={printModalState.preset}
      />
    ) : null;

  const escapeHtml = (value: string): string =>
    value
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');

  const handleCopyText = async (text: string, tag: string) => {
    try {
      await navigator.clipboard?.writeText(text);
    } catch {
      const textarea = document.createElement('textarea');
      textarea.value = text;
      textarea.style.position = 'fixed';
      textarea.style.opacity = '0';
      document.body.appendChild(textarea);
      textarea.select();
      try {
        document.execCommand('copy');
      } finally {
        document.body.removeChild(textarea);
      }
    }
    setCopiedTag(tag);
    window.setTimeout(() => {
      setCopiedTag((prev) => (prev === tag ? null : prev));
    }, 2000);
  };

  const handleOpenBoardNoteDoc = () => {
    if (!topicContent || !selectedTopic) return;
    const bn = topicContent.boardNote;
    const sectionsHtml = bn.sections
      .map(
        (sec) => `
        <h3 style="margin:14px 0 6px;font-size:13pt;color:${escapeHtml(selectedTopic.accentHex)};border-bottom:1px solid #e2e8f0;padding-bottom:3px;">${escapeHtml(sec.heading)}</h3>
        <ul style="margin:0 0 8px 18px;padding:0;line-height:1.55;">
          ${sec.lines.map((line) => `<li style="margin-bottom:3px;">${escapeHtml(line.replace(/^[•✓]\s*/, ''))}</li>`).join('')}
        </ul>`
      )
      .join('');

    const html = `
      <div style="font-family:Inter,Arial,sans-serif;color:#0f172a;line-height:1.5;">
        <div style="display:flex;justify-content:space-between;align-items:center;border-bottom:3px solid ${escapeHtml(selectedTopic.accentHex)};padding-bottom:8px;margin-bottom:14px;">
          <div>
            <div style="font-size:9.5pt;text-transform:uppercase;letter-spacing:0.06em;color:#64748b;font-weight:600;">Tafelaufschrieb · ${escapeHtml(bn.subject)} (${escapeHtml(bn.gradeLevel)})</div>
            <h1 style="margin:2px 0 0;font-size:19pt;color:#0f172a;">${escapeHtml(bn.title)}</h1>
          </div>
          <div style="font-size:10pt;color:#475569;text-align:right;">Datum: _______________</div>
        </div>
        <div style="background:#f8fafc;border-left:4px solid ${escapeHtml(selectedTopic.accentHex)};padding:10px 14px;border-radius:6px;margin-bottom:12px;">
          <div style="font-size:9pt;font-weight:700;text-transform:uppercase;color:${escapeHtml(selectedTopic.accentHex)};margin-bottom:3px;">Merksatz</div>
          <p style="margin:0;font-size:11pt;font-weight:500;">${escapeHtml(bn.merksatz)}</p>
          ${bn.formulaLatex ? `<div style="margin-top:8px;display:inline-block;background:#ffffff;border:1px solid #cbd5e1;padding:4px 10px;border-radius:5px;font-family:monospace;font-size:11pt;">${escapeHtml(bn.formulaLatex)}</div>` : ''}
        </div>
        <div style="margin-bottom:12px;font-size:10pt;color:#334155;">
          <strong>Schlüsselwörter:</strong> ${escapeHtml(bn.keyWords.join(' · '))}
        </div>
        ${sectionsHtml}
      </div>`;

    onInstantiateDocument({
      id: uid('doc'),
      title: `Tafelaufschrieb – ${bn.title}`,
      paperFormat: 'A4',
      orientation: 'portrait',
      customWidthMm: 210,
      customHeightMm: 297,
      marginsMm: { top: 18, right: 18, bottom: 18, left: 18 },
      headerText: `${settings.schoolName} · Tafelaufschrieb`,
      footerText: `${bn.subject} · ${bn.gradeLevel} · ${bn.title}`,
      showPageNumbers: true,
      pageBgColor: '#ffffff',
      borderStyle: 'none',
      pages: [{ id: uid('pg'), html }],
      floatingItems: [],
      updatedAt: new Date().toISOString(),
    });
  };

  const handleOpenExamTopicsDoc = () => {
    if (!topicContent || !selectedTopic) return;
    const et = topicContent.examTopics;
    const rowsHtml = et.items
      .map(
        (it) => `
        <tr>
          <td style="padding:7px 9px;border:1px solid #cbd5e1;font-weight:700;text-align:center;width:36px;">${it.number}</td>
          <td style="padding:7px 9px;border:1px solid #cbd5e1;">
            <div style="font-weight:600;color:#0f172a;">${escapeHtml(it.title)}</div>
            <div style="font-size:9.5pt;color:#475569;margin-top:2px;">${escapeHtml(it.focus)}</div>
          </td>
          <td style="padding:7px 9px;border:1px solid #cbd5e1;text-align:center;white-space:nowrap;font-size:9.5pt;">${escapeHtml(it.afb)}</td>
          <td style="padding:7px 9px;border:1px solid #cbd5e1;text-align:center;white-space:nowrap;font-weight:600;">ca. ${it.points} P.</td>
        </tr>`
      )
      .join('');

    const checklistHtml = et.checklist
      .map((item) => `<li style="margin-bottom:4px;">☐ ${escapeHtml(item)}</li>`)
      .join('');

    const html = `
      <div style="font-family:Inter,Arial,sans-serif;color:#0f172a;line-height:1.5;">
        <div style="border-bottom:3px solid ${escapeHtml(selectedTopic.accentHex)};padding-bottom:8px;margin-bottom:14px;">
          <div style="font-size:9.5pt;text-transform:uppercase;letter-spacing:0.06em;color:${escapeHtml(selectedTopic.accentHex)};font-weight:700;">Info-Blatt für Schülerinnen und Schüler</div>
          <h1 style="margin:2px 0 4px;font-size:18pt;color:#0f172a;">Was kommt in der Klassenarbeit dran?</h1>
          <div style="font-size:10.5pt;color:#334155;">
            <strong>Fach:</strong> ${escapeHtml(et.subject)} (${escapeHtml(et.gradeLevel)}) &nbsp;·&nbsp;
            <strong>Thema:</strong> ${escapeHtml(selectedTopic.title)}
          </div>
          <div style="margin-top:6px;font-size:10pt;color:#475569;">
            <strong>Termin:</strong> ____________________ &nbsp;&nbsp;
            <strong>Dauer:</strong> ${et.durationMinutes} Minuten &nbsp;&nbsp;
            <strong>Gesamtpunkte:</strong> ca. ${et.totalPoints} Punkte
          </div>
        </div>

        <h2 style="font-size:12.5pt;margin:12px 0 8px;color:#0f172a;">Themenschwerpunkte der Klassenarbeit</h2>
        <table style="width:100%;border-collapse:collapse;font-size:10pt;margin-bottom:14px;">
          <thead>
            <tr style="background:#f1f5f9;">
              <th style="padding:7px 9px;border:1px solid #cbd5e1;text-align:center;">Nr.</th>
              <th style="padding:7px 9px;border:1px solid #cbd5e1;text-align:left;">Thema &amp; Schwerpunkt</th>
              <th style="padding:7px 9px;border:1px solid #cbd5e1;text-align:center;">Niveau</th>
              <th style="padding:7px 9px;border:1px solid #cbd5e1;text-align:center;">Punkte</th>
            </tr>
          </thead>
          <tbody>${rowsHtml}</tbody>
        </table>

        <h2 style="font-size:12.5pt;margin:14px 0 6px;color:#0f172a;">Das solltest du sicher können (Checkliste)</h2>
        <ul style="list-style:none;padding-left:0;margin:0 0 14px;font-size:10.5pt;">
          ${checklistHtml}
        </ul>

        <div style="background:#f8fafc;border-left:4px solid ${escapeHtml(selectedTopic.accentHex)};padding:10px 14px;border-radius:6px;font-size:10pt;">
          <strong>Lern-Tipp:</strong> ${escapeHtml(et.prepTip)}
        </div>
      </div>`;

    onInstantiateDocument({
      id: uid('doc'),
      title: `Klassenarbeits-Themen – ${selectedTopic.title}`,
      paperFormat: 'A4',
      orientation: 'portrait',
      customWidthMm: 210,
      customHeightMm: 297,
      marginsMm: { top: 18, right: 18, bottom: 18, left: 18 },
      headerText: `${settings.schoolName} · ${settings.teacherName}`,
      footerText: `Themenübersicht Klassenarbeit · ${et.subject} · ${selectedTopic.title}`,
      showPageNumbers: true,
      pageBgColor: '#ffffff',
      borderStyle: 'none',
      pages: [{ id: uid('pg'), html }],
      floatingItems: [],
      updatedAt: new Date().toISOString(),
    });
  };

  const toggleSolution = (id: string) => {
    setOpenSolutions((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const handleSelectTab = (tab: TopCategoryTab) => {
    setActiveTab(tab);
    setSelectedTopicId(null);
    setOpenSolutions({});
    setBundleImportedId(null);
  };

  const handleOpenTopic = (pack: TopicPackSpec) => {
    setSelectedTopicId(pack.id);
    setOpenSolutions({});
    setBundleImportedId(null);
  };

  const handleImportAllForTopic = () => {
    if (!topicContent || !selectedTopic) return;
    const freshWorksheets = topicContent.worksheets.map(cloneWorksheetFresh);
    const freshExams = [
      ...topicContent.kurztests.map(cloneExamFresh),
      cloneExamFresh(topicContent.klassenarbeit),
    ];
    if (onImportTopicBundle) {
      onImportTopicBundle(freshWorksheets, freshExams);
    } else {
      freshWorksheets.forEach(onInstantiateWorksheet);
      freshExams.forEach(onInstantiateExam);
    }
    setBundleImportedId(selectedTopic.id);
  };

  const normalizedQuery = query.trim().toLowerCase();

  const matchingTopics = useMemo(() => {
    return SUBJECT_TOPIC_PACKS.filter((p) => {
      const subjectMatch =
        activeTab === 'all_subjects' ||
        activeTab === 'documents' ||
        activeTab === 'detective' ||
        activeTab === 'general' ||
        p.subject === activeTab;
      if (!subjectMatch) return false;
      if (onlyGrade6 && !p.gradeLevel.includes('6')) return false;
      if (!normalizedQuery) return true;
      return (
        p.title.toLowerCase().includes(normalizedQuery) ||
        p.subtitle.toLowerCase().includes(normalizedQuery) ||
        p.description.toLowerCase().includes(normalizedQuery) ||
        p.subject.toLowerCase().includes(normalizedQuery) ||
        p.gradeLevel.toLowerCase().includes(normalizedQuery)
      );
    });
  }, [activeTab, normalizedQuery, onlyGrade6]);

  const subjectWorksheetCards: TemplateCard[] = SUBJECT_WORKSHEET_TEMPLATES.map((tpl) => ({
    id: tpl.id,
    category: 'Arbeitsblätter',
    title: `${tpl.subject}: ${tpl.title}`,
    description: `${tpl.gradeLevel} · ${tpl.description}`,
    targetStudio: 'Arbeitsblätter',
    action: () => onInstantiateWorksheet(tpl.build(settings.teacherName, settings.schoolName)),
  }));

  const generalTemplates: TemplateCard[] = [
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
      id: 'tpl_doc_design_timetable',
      category: 'Stundenpläne',
      title: 'Design-Stundenplan (Schön & frei gestaltbar)',
      description: 'Visueller Stundenplan mit 6 Farb-Themes, Fachfarben, Pausen-Balken, Größenwahl & 6×-A4-Druck.',
      targetStudio: 'Dokumente',
      action: () =>
        onInstantiateDocument({
          id: uid('doc'),
          title: 'Design-Stundenplan Klasse 6b',
          paperFormat: 'A4',
          orientation: 'landscape',
          customWidthMm: 297,
          customHeightMm: 210,
          marginsMm: { top: 0, right: 0, bottom: 0, left: 0 },
          headerText: '',
          footerText: '',
          showPageNumbers: false,
          pageBgColor: '#fffdf7',
          borderStyle: 'none',
          timetable: createDefaultTimetableConfig(settings.teacherName, 'Klasse 6b'),
          pages: [{ id: uid('pg'), html: '' }],
          floatingItems: [],
          updatedAt: new Date().toISOString(),
        }),
    },
    {
      id: 'tpl_doc_mini_timetable',
      category: 'Stundenpläne',
      title: 'Mini-Stundenplan (6× auf 1 A4-Blatt)',
      description: 'Kompakter Stundenplan (95 × 65 mm) fürs Federmäppchen – über „Mehrfach auf A4“ 6-mal druckbar.',
      targetStudio: 'Dokumente',
      action: () =>
        onInstantiateDocument({
          id: uid('doc'),
          title: 'Mini-Stundenplan (Federmäppchen)',
          paperFormat: 'custom',
          orientation: 'landscape',
          customWidthMm: 95,
          customHeightMm: 65,
          marginsMm: { top: 0, right: 0, bottom: 0, left: 0 },
          headerText: '',
          footerText: '',
          showPageNumbers: false,
          pageBgColor: '#ffffff',
          borderStyle: 'thin',
          timetable: {
            ...createDefaultTimetableConfig(settings.teacherName, '6b'),
            themeId: 'modern',
            bgColor: '#ffffff',
            headerBgColor: '#0f172a',
            headerTextColor: '#ffffff',
            accentColor: '#0284c7',
            showTimes: false,
            showRooms: false,
            footerNote: '',
          },
          pages: [{ id: uid('pg'), html: '' }],
          floatingItems: [],
          updatedAt: new Date().toISOString(),
        }),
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
      id: 'tpl_certificates',
      category: 'Zeugnisse',
      title: 'Zeugnis-Studio öffnen (Halbjahr, Jahr & Abschluss)',
      description: 'Halbjahres-, Jahres-, Verbal- und Abschlusszeugnisse mit Notenübernahme, Verhalten, Fehlzeiten, Siegel & DIN-A4-PDF erstellen.',
      targetStudio: 'Zeugnisse',
      action: () => onNavigate('certificates'),
    },
    {
      id: 'tpl_doc_parent',
      category: 'Elternbriefe',
      title: 'Elternbrief mit Rücklaufabschnitt',
      description: 'Formeller Elternbrief mit Schul-Banner, wählbarer Größe und abtrennbarem Rückmeldeabschnitt.',
      targetStudio: 'Dokumente',
      action: () =>
        onInstantiateDocument({
          id: uid('doc'),
          title: 'Elternbrief — Vorlage',
          paperFormat: 'A4',
          orientation: 'portrait',
          customWidthMm: 210,
          customHeightMm: 297,
          marginsMm: { top: 20, right: 20, bottom: 20, left: 20 },
          headerText: `${settings.schoolName} · ${settings.teacherName}`,
          footerText: 'Rücklaufabschnitt bitte bis kommenden Freitag abgeben.',
          showPageNumbers: true,
          pageBgColor: '#ffffff',
          borderStyle: 'none',
          designPreset: 'modern',
          accentColor: '#0284c7',
          headerStyle: 'banner',
          pages: [
            {
              id: uid('pg'),
              html: `<h1>Information für Eltern und Erziehungsberechtigte</h1><p>Liebe Eltern,</p><p>hiermit möchten wir Sie über ein bevorstehendes schulisches Projekt informieren…</p><div style="margin-top:18px;border-top:2px dashed #64748b;padding-top:10px;"><p style="font-size:11px;color:#64748b;">✂ Hier abtrennen</p><p><strong>Rücklaufabschnitt:</strong> Hiermit bestätige ich den Erhalt des Elternbriefs.</p><p>Name des Kindes: ______________________ &nbsp; Unterschrift: ______________________</p></div>`,
            },
          ],
          floatingItems: [],
          updatedAt: new Date().toISOString(),
        }),
    },
    {
      id: 'tpl_doc_parent_mini',
      category: 'Elternbriefe',
      title: 'Eltern-Kurzmitteilung / Kärtchen (6× auf A4)',
      description: 'Kleiner Elternzettel (95 × 85 mm) für schnelle Hinweise – über „Mehrfach auf A4“ 6-mal druckbar.',
      targetStudio: 'Dokumente',
      action: () =>
        onInstantiateDocument({
          id: uid('doc'),
          title: 'Eltern-Kurzinfo (6× A4)',
          paperFormat: 'card',
          orientation: 'portrait',
          customWidthMm: 95,
          customHeightMm: 85,
          marginsMm: { top: 7, right: 7, bottom: 7, left: 7 },
          headerText: `${settings.schoolName} · Kurze Mitteilung`,
          footerText: `Mit freundlichen Grüßen, ${settings.teacherName}`,
          showPageNumbers: false,
          pageBgColor: '#ffffff',
          borderStyle: 'rounded',
          designPreset: 'modern',
          accentColor: '#0284c7',
          headerStyle: 'banner',
          defaultFontSizePt: 9,
          lineHeight: 1.35,
          pages: [
            {
              id: uid('pg'),
              html: `<h3>Wichtiger Hinweis</h3><p>Liebe Eltern, bitte denken Sie daran, Ihrem Kind am kommenden Freitag … mitzugeben.</p><p>Gelesen / Unterschrift: ______________________</p>`,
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

  const visibleGeneral = generalTemplates.filter(
    (t) =>
      (generalCat === 'Alle' || t.category === generalCat) &&
      (t.title.toLowerCase().includes(normalizedQuery) ||
        t.description.toLowerCase().includes(normalizedQuery))
  );

  // ==================== TOPIC DETAIL VIEW ====================
  if (selectedTopic && topicContent) {
    const isBundleImported = bundleImportedId === selectedTopic.id;

    return (
      <div className="mx-auto max-w-7xl space-y-6 p-6 lg:p-8">
        {/* Back navigation */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <button
            onClick={() => setSelectedTopicId(null)}
            className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 transition-colors hover:border-[var(--accent)] hover:text-[var(--accent)] dark:border-slate-700 dark:bg-[#141720] dark:text-slate-200"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Zurück zu {activeTab === 'all_subjects' ? 'allen Fächern' : selectedTopic.subject}
          </button>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setPrintModalState({ pack: selectedTopic, preset: 'full' })}
              className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-800 transition-colors hover:border-[var(--accent)] hover:text-[var(--accent)] dark:border-slate-700 dark:bg-[#141720] dark:text-slate-100"
            >
              <Printer className="h-4 w-4" />
              Paket drucken (Einzeln / Komplett)
            </button>
            <button
              onClick={handleImportAllForTopic}
              className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-semibold transition-colors ${
                isBundleImported
                  ? 'bg-emerald-600 text-white'
                  : 'bg-[var(--accent)] text-white hover:opacity-90'
              }`}
            >
              {isBundleImported ? (
                <>
                  <CheckCircle2 className="h-4 w-4" />
                  4 Arbeitsblätter &amp; 4 Prüfungen gespeichert
                </>
              ) : (
                <>
                  <PackagePlus className="h-4 w-4" />
                  Komplettes Paket (8 Dateien) ins Studio laden
                </>
              )}
            </button>
          </div>
        </div>

        {/* Topic Hero Banner */}
        <div
          className="rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-[#141720]"
          style={{ borderTopWidth: 4, borderTopColor: selectedTopic.accentHex }}
        >
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div className="max-w-3xl space-y-2">
              <div className="flex flex-wrap items-center gap-2 text-xs font-semibold">
                <span
                  className="rounded-md px-2.5 py-0.5 text-white"
                  style={{ backgroundColor: selectedTopic.accentHex }}
                >
                  {selectedTopic.subject}
                </span>
                <span className="rounded-md bg-slate-100 px-2.5 py-0.5 text-slate-700 dark:bg-slate-800 dark:text-slate-300">
                  {selectedTopic.gradeLevel}
                </span>
                <span className="rounded-md bg-emerald-50 px-2.5 py-0.5 text-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-300">
                  Komplettpaket inkl. Musterlösungen
                </span>
              </div>
              <h1 className="font-display text-2xl font-semibold text-slate-900 dark:text-white">
                {selectedTopic.title}
              </h1>
              <p className="text-sm text-slate-600 dark:text-slate-300">
                {selectedTopic.description}
              </p>
            </div>

            <div
              className={`grid grid-cols-2 gap-2 text-center ${
                selectedTopic.diagrams && selectedTopic.diagrams.length > 0
                  ? 'sm:grid-cols-6'
                  : 'sm:grid-cols-5'
              }`}
            >
              <div className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 dark:border-slate-800 dark:bg-slate-900/60">
                <div className="text-lg font-bold text-slate-900 dark:text-white">4</div>
                <div className="text-[11px] text-slate-500">Arbeitsblätter</div>
              </div>
              {selectedTopic.diagrams && selectedTopic.diagrams.length > 0 && (
                <div className="rounded-xl border border-emerald-200 bg-emerald-50/70 px-3 py-2.5 dark:border-emerald-900/50 dark:bg-emerald-950/30">
                  <div className="text-lg font-bold text-emerald-700 dark:text-emerald-400">
                    {selectedTopic.diagrams.length}
                  </div>
                  <div className="text-[11px] text-emerald-700 dark:text-emerald-400">
                    Schaubilder
                  </div>
                </div>
              )}
              <div className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 dark:border-slate-800 dark:bg-slate-900/60">
                <div className="text-lg font-bold text-slate-900 dark:text-white">3</div>
                <div className="text-[11px] text-slate-500">Kurztests</div>
              </div>
              <div className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 dark:border-slate-800 dark:bg-slate-900/60">
                <div className="text-lg font-bold text-slate-900 dark:text-white">1</div>
                <div className="text-[11px] text-slate-500">Klassenarbeit</div>
              </div>
              <div className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 dark:border-slate-800 dark:bg-slate-900/60">
                <div className="text-lg font-bold text-emerald-700 dark:text-emerald-400">1</div>
                <div className="text-[11px] text-slate-500">Tafelaufschrieb</div>
              </div>
              <div className="col-span-2 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 sm:col-span-1 dark:border-slate-800 dark:bg-slate-900/60">
                <div className="text-lg font-bold text-[var(--accent)]">1</div>
                <div className="text-[11px] text-slate-500">Themenliste</div>
              </div>
            </div>
          </div>

          <div className="mt-4 grid grid-cols-1 gap-4 border-t border-slate-100 pt-4 md:grid-cols-2 dark:border-slate-800">
            <div>
              <div className="text-[11px] font-semibold uppercase tracking-wide text-slate-400">
                Merksatz
              </div>
              <p className="mt-1 text-xs leading-relaxed text-slate-700 dark:text-slate-300">
                {selectedTopic.merksatz}
              </p>
              {selectedTopic.formulaLatex && (
                <div className="mt-2 inline-block rounded-lg bg-slate-100 px-3 py-1 font-mono text-xs text-slate-800 dark:bg-slate-800 dark:text-slate-200">
                  {selectedTopic.formulaLatex}
                </div>
              )}
            </div>
            <div>
              <div className="text-[11px] font-semibold uppercase tracking-wide text-slate-400">
                Lernziele der Einheit
              </div>
              <ul className="mt-1 space-y-1">
                {selectedTopic.objectives.map((obj, idx) => (
                  <li
                    key={idx}
                    className="flex items-start gap-1.5 text-xs text-slate-700 dark:text-slate-300"
                  >
                    <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-500" />
                    <span>{obj}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>

        {/* SECTION 0: TAFELAUFSCHRIEB (ZUM ABSCHREIBEN) */}
        <section className="space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <Presentation className="h-5 w-5 text-emerald-600 dark:text-emerald-400" />
              <div>
                <h2 className="font-display text-lg font-semibold leading-tight">
                  Tafelaufschrieb (zum Abschreiben)
                </h2>
                <p className="text-xs text-slate-500">
                  Fertig strukturiert für Kreidetafel, Whiteboard oder Heftaufschrieb
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <div className="inline-flex rounded-xl border border-slate-200 bg-white p-0.5 text-xs dark:border-slate-700 dark:bg-slate-900">
                <button
                  onClick={() => setBoardTheme('chalk')}
                  className={`rounded-lg px-2.5 py-1 font-medium transition-colors ${
                    boardTheme === 'chalk'
                      ? 'bg-[#143528] text-amber-100'
                      : 'text-slate-600 hover:text-slate-900 dark:text-slate-400'
                  }`}
                >
                  Kreidetafel
                </button>
                <button
                  onClick={() => setBoardTheme('white')}
                  className={`rounded-lg px-2.5 py-1 font-medium transition-colors ${
                    boardTheme === 'white'
                      ? 'bg-slate-100 text-slate-900 dark:bg-slate-700 dark:text-white'
                      : 'text-slate-600 hover:text-slate-900 dark:text-slate-400'
                  }`}
                >
                  Whiteboard
                </button>
              </div>

              <button
                onClick={() => handleCopyText(topicContent.boardNote.plainText, 'board')}
                className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 transition-colors hover:border-[var(--accent)] hover:text-[var(--accent)] dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
              >
                {copiedTag === 'board' ? (
                  <>
                    <Check className="h-3.5 w-3.5 text-emerald-500" />
                    Kopiert!
                  </>
                ) : (
                  <>
                    <Copy className="h-3.5 w-3.5" />
                    Text kopieren
                  </>
                )}
              </button>

              <button
                type="button"
                disabled={pdfBusyKey !== null}
                onClick={() =>
                  runPdfTask('board', () =>
                    downloadTopicPackPdf(
                      selectedTopic,
                      topicContent,
                      { includeBoardNote: true },
                      settings.teacherName,
                      settings.schoolName
                    )
                  )
                }
                className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 transition-colors hover:border-emerald-600 hover:text-emerald-700 disabled:opacity-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
              >
                {pdfBusyKey === 'board' ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                ) : (
                  <Download className="h-3.5 w-3.5" />
                )}
                PDF
              </button>

              <button
                type="button"
                onClick={() =>
                  printTopicPack(
                    selectedTopic,
                    topicContent,
                    { includeBoardNote: true },
                    settings.teacherName,
                    settings.schoolName
                  )
                }
                className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 transition-colors hover:border-[var(--accent)] hover:text-[var(--accent)] dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
              >
                <Printer className="h-3.5 w-3.5" />
                Drucken
              </button>

              <button
                onClick={handleOpenBoardNoteDoc}
                className="inline-flex items-center gap-1.5 rounded-xl bg-[var(--accent-soft)] px-3 py-1.5 text-xs font-semibold text-[var(--accent)] transition-colors hover:bg-[var(--accent)] hover:text-white"
              >
                <FileEdit className="h-3.5 w-3.5" />
                Als Dokument öffnen
              </button>
            </div>
          </div>

          <div
            className={`rounded-2xl border-4 p-5 shadow-inner transition-colors sm:p-6 ${
              boardTheme === 'chalk'
                ? 'border-[#6b4f35] bg-[#143528] text-slate-100'
                : 'border-slate-300 bg-white text-slate-900 dark:border-slate-700 dark:bg-slate-50 dark:text-slate-900'
            }`}
          >
            <div
              className={`flex flex-wrap items-baseline justify-between gap-2 border-b pb-3 ${
                boardTheme === 'chalk' ? 'border-emerald-200/30' : 'border-slate-300'
              }`}
            >
              <div>
                <div
                  className={`text-[11px] font-semibold uppercase tracking-widest ${
                    boardTheme === 'chalk' ? 'text-emerald-200/80' : 'text-slate-500'
                  }`}
                >
                  {topicContent.boardNote.subject} · {topicContent.boardNote.gradeLevel}
                </div>
                <h3
                  className={`font-display mt-0.5 text-xl font-bold underline decoration-2 underline-offset-4 ${
                    boardTheme === 'chalk'
                      ? 'text-amber-100 decoration-amber-200/70'
                      : 'text-slate-900 decoration-sky-600'
                  }`}
                >
                  {topicContent.boardNote.title}
                </h3>
              </div>
              <span
                className={`font-mono text-xs ${
                  boardTheme === 'chalk' ? 'text-emerald-100/80' : 'text-slate-500'
                }`}
              >
                Datum: {topicContent.boardNote.datePlaceholder}
              </span>
            </div>

            {/* Merksatz box */}
            <div
              className={`mt-4 rounded-xl border-2 p-3.5 ${
                boardTheme === 'chalk'
                  ? 'border-amber-200/60 bg-emerald-950/35'
                  : 'border-sky-600/70 bg-sky-50/70'
              }`}
            >
              <div
                className={`text-[11px] font-bold uppercase tracking-wider ${
                  boardTheme === 'chalk' ? 'text-amber-200' : 'text-sky-700'
                }`}
              >
                Merksatz
              </div>
              <p
                className={`mt-1 text-sm font-medium leading-relaxed ${
                  boardTheme === 'chalk' ? 'text-white' : 'text-slate-900'
                }`}
              >
                {topicContent.boardNote.merksatz}
              </p>
              {topicContent.boardNote.formulaLatex && (
                <div
                  className={`mt-2 inline-block rounded-lg border px-3 py-1 font-mono text-xs font-semibold ${
                    boardTheme === 'chalk'
                      ? 'border-amber-200/50 bg-[#0d241b] text-amber-100'
                      : 'border-sky-300 bg-white text-slate-900'
                  }`}
                >
                  {topicContent.boardNote.formulaLatex}
                </div>
              )}
            </div>

            {/* Keywords */}
            <div className="mt-3 flex flex-wrap items-center gap-1.5 text-xs">
              <span
                className={`font-semibold ${
                  boardTheme === 'chalk' ? 'text-emerald-200/90' : 'text-slate-600'
                }`}
              >
                Schlüsselwörter:
              </span>
              {topicContent.boardNote.keyWords.map((word, idx) => (
                <span
                  key={idx}
                  className={`rounded-md px-2 py-0.5 font-medium ${
                    boardTheme === 'chalk'
                      ? 'bg-emerald-900/70 text-amber-100'
                      : 'bg-slate-200/80 text-slate-800'
                  }`}
                >
                  {word}
                </span>
              ))}
            </div>

            {/* Sections grid */}
            <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-2">
              {topicContent.boardNote.sections.map((sec, idx) => (
                <div
                  key={idx}
                  className={`rounded-xl border p-3.5 ${
                    boardTheme === 'chalk'
                      ? 'border-emerald-200/20 bg-emerald-950/25'
                      : 'border-slate-200 bg-slate-50/80'
                  }`}
                >
                  <div
                    className={`text-xs font-bold uppercase tracking-wide ${
                      boardTheme === 'chalk' ? 'text-amber-200' : 'text-slate-700'
                    }`}
                  >
                    {sec.heading}
                  </div>
                  <ul
                    className={`mt-2 space-y-1.5 text-xs leading-relaxed ${
                      boardTheme === 'chalk' ? 'text-slate-100' : 'text-slate-800'
                    }`}
                  >
                    {sec.lines.map((line, li) => (
                      <li key={li} className="whitespace-pre-line">
                        {line}
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* SECTION 0B: SCHAUBILDER ZUM BESCHRIFTEN (falls vorhanden) */}
        {selectedTopic.diagrams && selectedTopic.diagrams.length > 0 && (
          <TopicDiagramsSection
            pack={selectedTopic}
            content={topicContent}
            teacherName={settings.teacherName}
            schoolName={settings.schoolName}
          />
        )}

        {/* SECTION 1: 4 LERNARBEITSBLÄTTER */}
        <section className="space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <FileText className="h-5 w-5 text-[var(--accent)]" />
              <h2 className="font-display text-lg font-semibold">
                Lernarbeitsblätter ({topicContent.worksheets.length})
              </h2>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="hidden text-xs text-slate-500 sm:inline">
                Aufeinander aufbauend: Einstieg → Übung → Vertiefung → Sicherung
              </span>
              <button
                type="button"
                onClick={() => setPrintModalState({ pack: selectedTopic, preset: 'worksheets' })}
                className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 transition-colors hover:border-[var(--accent)] hover:text-[var(--accent)] dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
              >
                <Printer className="h-3.5 w-3.5" />
                Alle Arbeitsblätter drucken
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {topicContent.worksheets.map((ws, idx) => {
              const solKey = `ws_${idx}`;
              const showSol = Boolean(openSolutions[solKey]);
              const taskElements = ws.elements.filter((e) => e.solutionText || e.showPoints);
              const totalPoints = ws.elements.reduce(
                (acc, e) => acc + (typeof e.points === 'number' ? e.points : 0),
                0
              );

              return (
                <div
                  key={ws.id}
                  className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-[#141720]"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2 text-[11px] font-medium text-slate-500">
                      <span>
                        Arbeitsblatt {idx + 1} · {ws.elements.length} Bausteine
                      </span>
                      {totalPoints > 0 && (
                        <span className="rounded-md bg-slate-100 px-2 py-0.5 font-semibold text-slate-700 dark:bg-slate-800 dark:text-slate-300">
                          {totalPoints} Punkte
                        </span>
                      )}
                    </div>
                    <h3 className="font-display mt-1.5 text-base font-semibold text-slate-900 dark:text-white">
                      {ws.title}
                    </h3>

                    {/* Task preview badges */}
                    <div className="mt-2.5 space-y-1">
                      {taskElements.map((el) => (
                        <div
                          key={el.id}
                          className="flex items-center justify-between rounded-lg bg-slate-50 px-2.5 py-1.5 text-xs dark:bg-slate-900/60"
                        >
                          <span className="truncate font-medium text-slate-700 dark:text-slate-200">
                            {el.taskNumber ? `Aufgabe ${el.taskNumber}: ` : ''}
                            {el.title || el.type}
                          </span>
                          {el.points ? (
                            <span className="ml-2 shrink-0 text-[11px] text-slate-500">
                              {el.points} P.
                            </span>
                          ) : null}
                        </div>
                      ))}
                    </div>

                    {/* Inline solution toggle */}
                    {showSol && (
                      <div className="mt-3 space-y-2 rounded-xl border border-emerald-200 bg-emerald-50/70 p-3 text-xs dark:border-emerald-900/60 dark:bg-emerald-950/30">
                        <div className="font-semibold text-emerald-800 dark:text-emerald-300">
                          Lösungen zu Arbeitsblatt {idx + 1}
                        </div>
                        {ws.elements
                          .filter((e) => e.solutionText)
                          .map((e) => (
                            <div key={e.id} className="space-y-0.5 text-slate-700 dark:text-slate-200">
                              <div className="font-semibold">
                                {e.taskNumber ? `Aufgabe ${e.taskNumber}` : e.title}:
                              </div>
                              <div className="whitespace-pre-line text-slate-600 dark:text-slate-300">
                                {e.solutionText}
                              </div>
                            </div>
                          ))}
                      </div>
                    )}
                  </div>

                  <div className="mt-4 flex flex-wrap items-center gap-2">
                    <button
                      onClick={() => toggleSolution(solKey)}
                      className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 px-3 py-2 text-xs font-medium text-slate-700 transition-colors hover:border-emerald-500 hover:text-emerald-600 dark:border-slate-700 dark:text-slate-300"
                    >
                      {showSol ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
                      {showSol ? 'Lösung ausblenden' : 'Lösung'}
                    </button>

                    <button
                      type="button"
                      disabled={pdfBusyKey !== null}
                      onClick={() =>
                        runPdfTask(`ws-${ws.id}`, () =>
                          downloadSingleWorksheetPdf(
                            selectedTopic,
                            ws,
                            false,
                            false,
                            settings.teacherName,
                            settings.schoolName
                          )
                        )
                      }
                      className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 transition-colors hover:border-emerald-600 hover:text-emerald-700 disabled:opacity-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
                    >
                      {pdfBusyKey === `ws-${ws.id}` ? (
                        <Loader2 className="h-3.5 w-3.5 animate-spin" />
                      ) : (
                        <Download className="h-3.5 w-3.5" />
                      )}
                      PDF
                    </button>

                    <button
                      type="button"
                      onClick={() =>
                        printSingleWorksheetFromPack(
                          selectedTopic,
                          ws,
                          false,
                          false,
                          settings.teacherName,
                          settings.schoolName
                        )
                      }
                      className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 transition-colors hover:border-[var(--accent)] hover:text-[var(--accent)] dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
                    >
                      <Printer className="h-3.5 w-3.5" />
                      Drucken
                    </button>

                    <button
                      onClick={() => onInstantiateWorksheet(cloneWorksheetFresh(ws))}
                      className="ml-auto inline-flex items-center gap-1.5 rounded-xl bg-[var(--accent-soft)] px-3.5 py-2 text-xs font-semibold text-[var(--accent)] transition-colors hover:bg-[var(--accent)] hover:text-white"
                    >
                      Im Editor öffnen
                      <ArrowRight className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* SECTION 2: 3 PASSENDE KURZTESTS */}
        <section className="space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <ClipboardCheck className="h-5 w-5 text-[var(--accent)]" />
              <h2 className="font-display text-lg font-semibold">
                Passende Kurztests ({topicContent.kurztests.length})
              </h2>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="hidden text-xs text-slate-500 sm:inline">
                Inkl. Musterlösung, Erwartungshorizont &amp; Notenschlüssel
              </span>
              <button
                type="button"
                onClick={() => setPrintModalState({ pack: selectedTopic, preset: 'exams' })}
                className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 transition-colors hover:border-[var(--accent)] hover:text-[var(--accent)] dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
              >
                <Printer className="h-3.5 w-3.5" />
                Alle Tests drucken
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
            {topicContent.kurztests.map((kt, idx) => {
              const solKey = `kt_${idx}`;
              const showSol = Boolean(openSolutions[solKey]);
              const totalPoints = kt.tasks.reduce((sum, t) => sum + t.points, 0);

              return (
                <div
                  key={kt.id}
                  className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-[#141720]"
                >
                  <div>
                    <div className="flex items-center justify-between text-[11px] font-medium text-slate-500">
                      <span>
                        {kt.durationMinutes} Min. · {kt.difficulty}
                      </span>
                      <span className="rounded-md bg-slate-100 px-2 py-0.5 font-semibold text-slate-700 dark:bg-slate-800 dark:text-slate-300">
                        {totalPoints} Punkte
                      </span>
                    </div>

                    <h3 className="font-display mt-1.5 text-base font-semibold text-slate-900 dark:text-white">
                      {kt.title}
                    </h3>

                    <div className="mt-2.5 space-y-1.5">
                      {kt.tasks.map((t) => (
                        <div
                          key={t.id}
                          className="rounded-lg bg-slate-50 px-2.5 py-1.5 text-xs dark:bg-slate-900/60"
                        >
                          <div className="flex items-center justify-between font-medium text-slate-700 dark:text-slate-200">
                            <span className="truncate">
                              {t.number}. {t.title}
                            </span>
                            <span className="ml-2 shrink-0 text-[11px] text-slate-500">
                              {t.points} P.
                            </span>
                          </div>
                        </div>
                      ))}
                    </div>

                    {showSol && (
                      <div className="mt-3 space-y-2 rounded-xl border border-emerald-200 bg-emerald-50/70 p-3 text-xs dark:border-emerald-900/60 dark:bg-emerald-950/30">
                        <div className="font-semibold text-emerald-800 dark:text-emerald-300">
                          Musterlösungen (Kurztest {idx + 1})
                        </div>
                        {kt.tasks.map((t) => (
                          <div key={t.id} className="space-y-0.5 text-slate-700 dark:text-slate-200">
                            <div className="font-semibold">
                              Aufgabe {t.number} ({t.points} P.):
                            </div>
                            <div className="whitespace-pre-line text-slate-600 dark:text-slate-300">
                              {t.sampleSolution}
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                  <div className="mt-4 flex flex-wrap items-center gap-2">
                    <button
                      onClick={() => toggleSolution(solKey)}
                      className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 px-3 py-2 text-xs font-medium text-slate-700 transition-colors hover:border-emerald-500 hover:text-emerald-600 dark:border-slate-700 dark:text-slate-300"
                    >
                      {showSol ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
                      {showSol ? 'Ausblenden' : 'Lösungen'}
                    </button>

                    <button
                      type="button"
                      disabled={pdfBusyKey !== null}
                      onClick={() =>
                        runPdfTask(`kt-${kt.id}`, () =>
                          downloadSingleExamPdf(
                            selectedTopic,
                            kt,
                            false,
                            false,
                            settings.teacherName,
                            settings.schoolName
                          )
                        )
                      }
                      className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 transition-colors hover:border-emerald-600 hover:text-emerald-700 disabled:opacity-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
                    >
                      {pdfBusyKey === `kt-${kt.id}` ? (
                        <Loader2 className="h-3.5 w-3.5 animate-spin" />
                      ) : (
                        <Download className="h-3.5 w-3.5" />
                      )}
                      PDF
                    </button>

                    <button
                      type="button"
                      onClick={() =>
                        printSingleExamFromPack(
                          selectedTopic,
                          kt,
                          false,
                          false,
                          settings.teacherName,
                          settings.schoolName
                        )
                      }
                      className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 transition-colors hover:border-[var(--accent)] hover:text-[var(--accent)] dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
                    >
                      <Printer className="h-3.5 w-3.5" />
                      Drucken
                    </button>

                    <button
                      onClick={() => onInstantiateExam(cloneExamFresh(kt))}
                      className="ml-auto inline-flex items-center gap-1.5 rounded-xl bg-[var(--accent-soft)] px-3.5 py-2 text-xs font-semibold text-[var(--accent)] transition-colors hover:bg-[var(--accent)] hover:text-white"
                    >
                      Öffnen
                      <ArrowRight className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* SECTION 2B: WAS KOMMT IN DER KLASSENARBEIT DRAN? */}
        <section className="space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <ClipboardList className="h-5 w-5 text-[var(--accent)]" />
              <div>
                <h2 className="font-display text-lg font-semibold leading-tight">
                  Was kommt in der Klassenarbeit dran?
                </h2>
                <p className="text-xs text-slate-500">
                  Fertige Themenliste zum Anschreiben, Kopieren oder Austeilen an die Klasse
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                onClick={() => handleCopyText(topicContent.examTopics.plainText, 'examTopics')}
                className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 transition-colors hover:border-[var(--accent)] hover:text-[var(--accent)] dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
              >
                {copiedTag === 'examTopics' ? (
                  <>
                    <Check className="h-3.5 w-3.5 text-emerald-500" />
                    Kopiert!
                  </>
                ) : (
                  <>
                    <Copy className="h-3.5 w-3.5" />
                    Themenliste kopieren
                  </>
                )}
              </button>

              <button
                type="button"
                disabled={pdfBusyKey !== null}
                onClick={() =>
                  runPdfTask('topics', () =>
                    downloadTopicPackPdf(
                      selectedTopic,
                      topicContent,
                      { includeExamTopics: true },
                      settings.teacherName,
                      settings.schoolName
                    )
                  )
                }
                className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 transition-colors hover:border-emerald-600 hover:text-emerald-700 disabled:opacity-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
              >
                {pdfBusyKey === 'topics' ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                ) : (
                  <Download className="h-3.5 w-3.5" />
                )}
                PDF
              </button>

              <button
                type="button"
                onClick={() =>
                  printTopicPack(
                    selectedTopic,
                    topicContent,
                    { includeExamTopics: true },
                    settings.teacherName,
                    settings.schoolName
                  )
                }
                className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 transition-colors hover:border-[var(--accent)] hover:text-[var(--accent)] dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
              >
                <Printer className="h-3.5 w-3.5" />
                Drucken
              </button>

              <button
                onClick={handleOpenExamTopicsDoc}
                className="inline-flex items-center gap-1.5 rounded-xl bg-[var(--accent-soft)] px-3 py-1.5 text-xs font-semibold text-[var(--accent)] transition-colors hover:bg-[var(--accent)] hover:text-white"
              >
                <FileEdit className="h-3.5 w-3.5" />
                Als Info-Blatt öffnen
              </button>
            </div>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-[#141720]">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3 text-xs text-slate-500 dark:border-slate-800">
              <span>
                <strong className="text-slate-800 dark:text-slate-100">
                  {topicContent.examTopics.examTitle}
                </strong>{' '}
                · {topicContent.examTopics.gradeLevel}
              </span>
              <span className="font-medium text-slate-700 dark:text-slate-200">
                {topicContent.examTopics.durationMinutes} Min. · ca.{' '}
                {topicContent.examTopics.totalPoints} Punkte
              </span>
            </div>

            <div className="mt-4 grid grid-cols-1 gap-4 lg:grid-cols-3">
              <div className="space-y-2 lg:col-span-2">
                <div className="text-[11px] font-semibold uppercase tracking-wide text-slate-400">
                  Themenschwerpunkte der Klassenarbeit
                </div>
                {topicContent.examTopics.items.map((item) => (
                  <div
                    key={item.number}
                    className="flex items-start justify-between gap-3 rounded-xl border border-slate-200 bg-slate-50/80 px-3.5 py-2.5 dark:border-slate-800 dark:bg-slate-900/50"
                  >
                    <div className="min-w-0">
                      <div className="text-xs font-semibold text-slate-900 dark:text-white">
                        {item.number}. {item.title}
                      </div>
                      <div className="mt-0.5 text-[11px] text-slate-600 dark:text-slate-300">
                        {item.focus}
                      </div>
                    </div>
                    <div className="flex shrink-0 flex-col items-end gap-0.5 text-[11px]">
                      <span className="rounded bg-[var(--accent-soft)] px-1.5 py-0.5 font-semibold text-[var(--accent)]">
                        {item.afb}
                      </span>
                      <span className="font-medium text-slate-500">ca. {item.points} P.</span>
                    </div>
                  </div>
                ))}
              </div>

              <div className="flex flex-col justify-between gap-3 rounded-xl border border-slate-200 bg-slate-50/70 p-4 dark:border-slate-800 dark:bg-slate-900/50">
                <div>
                  <div className="text-[11px] font-semibold uppercase tracking-wide text-slate-400">
                    Checkliste für Schülerinnen &amp; Schüler
                  </div>
                  <ul className="mt-2 space-y-2 text-xs text-slate-700 dark:text-slate-200">
                    {topicContent.examTopics.checklist.map((c, idx) => (
                      <li key={idx} className="flex items-start gap-2">
                        <span className="mt-0.5 inline-block h-3.5 w-3.5 shrink-0 rounded border border-slate-400 bg-white dark:border-slate-600 dark:bg-slate-800" />
                        <span>{c}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="rounded-lg border border-amber-200 bg-amber-50/80 p-2.5 text-[11px] leading-relaxed text-amber-900 dark:border-amber-900/60 dark:bg-amber-950/40 dark:text-amber-200">
                  <strong>Lern-Tipp:</strong> {topicContent.examTopics.prepTip}
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* SECTION 3: 1 PASSENDE KLASSENARBEIT */}
        <section className="space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Award className="h-5 w-5 text-[var(--accent)]" />
              <h2 className="font-display text-lg font-semibold">
                Passende Klassenarbeit (1)
              </h2>
            </div>
            <span className="text-xs text-slate-500">
              Vollständige 45-Minuten-Klassenarbeit (AFB I–III) mit Musterlösung &amp; Erwartungshorizont
            </span>
          </div>

          {(() => {
            const ka = topicContent.klassenarbeit;
            const totalPoints = ka.tasks.reduce((sum, t) => sum + t.points, 0);
            const showSol = Boolean(openSolutions['ka_main']);

            return (
              <div className="rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-[#141720]">
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div>
                    <div className="flex flex-wrap items-center gap-2 text-xs font-medium text-slate-500">
                      <span className="rounded-md bg-[var(--accent-soft)] px-2.5 py-0.5 font-semibold text-[var(--accent)]">
                        Klassenarbeit
                      </span>
                      <span>{ka.durationMinutes} Minuten</span>
                      <span>·</span>
                      <span>{ka.tasks.length} Aufgaben (AFB I–III)</span>
                      <span>·</span>
                      <span className="font-semibold text-slate-700 dark:text-slate-200">
                        {totalPoints} Gesamtpunkte
                      </span>
                    </div>
                    <h3 className="font-display mt-1.5 text-lg font-semibold text-slate-900 dark:text-white">
                      {ka.title}
                    </h3>
                    <p className="mt-1 text-xs text-slate-500">{ka.introText}</p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      onClick={() => toggleSolution('ka_main')}
                      className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 px-3.5 py-2 text-xs font-medium text-slate-700 transition-colors hover:border-emerald-500 hover:text-emerald-600 dark:border-slate-700 dark:text-slate-300"
                    >
                      {showSol ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
                      {showSol ? 'Musterlösungen ausblenden' : 'Musterlösungen & Erwartungshorizont'}
                    </button>

                    <button
                      type="button"
                      disabled={pdfBusyKey !== null}
                      onClick={() =>
                        runPdfTask('ka', () =>
                          downloadSingleExamPdf(
                            selectedTopic,
                            ka,
                            false,
                            false,
                            settings.teacherName,
                            settings.schoolName
                          )
                        )
                      }
                      className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 transition-colors hover:border-emerald-600 hover:text-emerald-700 disabled:opacity-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
                    >
                      {pdfBusyKey === 'ka' ? (
                        <Loader2 className="h-3.5 w-3.5 animate-spin" />
                      ) : (
                        <Download className="h-3.5 w-3.5" />
                      )}
                      PDF
                    </button>

                    <button
                      type="button"
                      onClick={() =>
                        printSingleExamFromPack(
                          selectedTopic,
                          ka,
                          false,
                          false,
                          settings.teacherName,
                          settings.schoolName
                        )
                      }
                      className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 transition-colors hover:border-[var(--accent)] hover:text-[var(--accent)] dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
                    >
                      <Printer className="h-3.5 w-3.5" />
                      Drucken
                    </button>

                    <button
                      onClick={() => onInstantiateExam(cloneExamFresh(ka))}
                      className="inline-flex items-center gap-1.5 rounded-xl bg-[var(--accent)] px-4 py-2 text-xs font-semibold text-white transition-opacity hover:opacity-90"
                    >
                      Klassenarbeit öffnen &amp; bearbeiten
                      <ArrowRight className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>

                <div className="mt-4 grid grid-cols-1 gap-2.5 md:grid-cols-5">
                  {ka.tasks.map((t) => (
                    <div
                      key={t.id}
                      className="rounded-xl border border-slate-200 bg-slate-50 p-3 dark:border-slate-800 dark:bg-slate-900/60"
                    >
                      <div className="flex items-center justify-between text-[11px] text-slate-500">
                        <span className="font-semibold text-[var(--accent)]">{t.afbLevel}</span>
                        <span>{t.points} P.</span>
                      </div>
                      <div className="mt-1 text-xs font-semibold text-slate-800 dark:text-slate-100">
                        {t.number}. {t.title}
                      </div>
                    </div>
                  ))}
                </div>

                {showSol && (
                  <div className="mt-4 grid grid-cols-1 gap-3 rounded-xl border border-emerald-200 bg-emerald-50/70 p-4 text-xs md:grid-cols-2 dark:border-emerald-900/60 dark:bg-emerald-950/30">
                    {ka.tasks.map((t) => (
                      <div
                        key={t.id}
                        className="rounded-lg border border-emerald-200/70 bg-white/80 p-3 dark:border-emerald-900/40 dark:bg-slate-900/60"
                      >
                        <div className="flex items-center justify-between font-semibold text-emerald-800 dark:text-emerald-300">
                          <span>
                            Aufgabe {t.number}: {t.title}
                          </span>
                          <span>{t.points} P.</span>
                        </div>
                        <div className="mt-1 whitespace-pre-line text-slate-700 dark:text-slate-200">
                          <strong>Lösung:</strong> {t.sampleSolution}
                        </div>
                        {t.expectation && (
                          <div className="mt-1 text-[11px] text-slate-500 dark:text-slate-400">
                            <strong>Erwartung:</strong> {t.expectation}
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            );
          })()}
        </section>
        {renderPrintModal()}
      </div>
    );
  }

  // ==================== MAIN CATEGORIES & TOPICS BROWSER ====================
  return (
    <div className="mx-auto max-w-7xl space-y-6 p-6 lg:p-8">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 pb-4 dark:border-slate-800">
        <div>
          <h1 className="font-display text-2xl font-semibold">Vorlagenbibliothek nach Fächern</h1>
          <p className="text-xs text-slate-500">
            {SUBJECT_TOPIC_PACKS.length} Themen-Pakete in 8 Schulfächern (je 4 Lernarbeitsblätter, 3 Kurztests &amp; 1 Klassenarbeit inkl. Lösungen) sowie allgemeine Schulvorlagen
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => {
              setOnlyGrade6((prev) => !prev);
              if (activeTab === 'general' || activeTab === 'detective' || activeTab === 'documents') {
                setActiveTab('all_subjects');
              }
            }}
            className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-semibold transition-colors ${
              onlyGrade6
                ? 'border-[var(--accent)] bg-[var(--accent)] text-white'
                : 'border-slate-200 bg-white text-slate-700 hover:border-slate-300 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200'
            }`}
          >
            <GraduationCap className="h-3.5 w-3.5" />
            Nur Klasse 6
          </button>
          <div className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3 py-2 dark:border-slate-700 dark:bg-slate-900">
            <Search className="h-4 w-4 text-slate-400" />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Fach, Thema oder Vorlage suchen…"
              className="w-56 bg-transparent text-xs outline-none"
            />
          </div>
        </div>
      </div>

      {/* Top Subject Category Tabs */}
      <div className="flex flex-wrap gap-1.5">
        <button
          onClick={() => handleSelectTab('all_subjects')}
          className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium transition-colors ${
            activeTab === 'all_subjects'
              ? 'bg-[var(--accent)] text-white'
              : 'border border-slate-200 bg-white text-slate-700 hover:border-slate-300 dark:border-slate-800 dark:bg-[#141720] dark:text-slate-300'
          }`}
        >
          <Layers className="h-3.5 w-3.5" />
          Alle Fächer ({SUBJECT_CATEGORIES.length})
        </button>

        {SUBJECT_CATEGORIES.map((sub) => {
          const isActive = activeTab === sub.id;
          return (
            <button
              key={sub.id}
              onClick={() => handleSelectTab(sub.id)}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium transition-colors ${
                isActive
                  ? 'text-white'
                  : 'border border-slate-200 bg-white text-slate-700 hover:border-slate-300 dark:border-slate-800 dark:bg-[#141720] dark:text-slate-300'
              }`}
              style={isActive ? { backgroundColor: sub.accentHex } : undefined}
            >
              <span
                className="h-2 w-2 rounded-full"
                style={{ backgroundColor: isActive ? '#ffffff' : sub.accentHex }}
              />
              {sub.label}
            </button>
          );
        })}

        <button
          onClick={() => handleSelectTab('documents')}
          className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
            activeTab === 'documents'
              ? 'bg-sky-600 text-white'
              : 'border border-sky-300 bg-sky-50 text-sky-900 hover:bg-sky-100 dark:border-sky-700/60 dark:bg-sky-950/30 dark:text-sky-200'
          }`}
        >
          <FileText className="h-3.5 w-3.5" />
          Dokument-Vorlagen ({DOCUMENT_TEMPLATES.length})
        </button>

        <button
          onClick={() => handleSelectTab('detective')}
          className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
            activeTab === 'detective'
              ? 'bg-slate-900 text-amber-300 dark:bg-amber-500 dark:text-slate-950'
              : 'border border-amber-300 bg-amber-50 text-amber-900 hover:bg-amber-100 dark:border-amber-700/60 dark:bg-amber-950/30 dark:text-amber-200'
          }`}
        >
          <Search className="h-3.5 w-3.5" />
          Detektivrätsel (14 Fälle)
        </button>

        <button
          onClick={() => handleSelectTab('general')}
          className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium transition-colors ${
            activeTab === 'general'
              ? 'bg-[var(--accent)] text-white'
              : 'border border-slate-200 bg-white text-slate-700 hover:border-slate-300 dark:border-slate-800 dark:bg-[#141720] dark:text-slate-300'
          }`}
        >
          <FileSpreadsheet className="h-3.5 w-3.5" />
          Allgemeine Schulvorlagen
        </button>
      </div>

      {/* VIEW A: ALL SUBJECTS OVERVIEW (when 'all_subjects' & no search query & no grade 6 filter) */}
      {activeTab === 'all_subjects' && !normalizedQuery && !onlyGrade6 && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {SUBJECT_CATEGORIES.map((sub) => {
              const count = SUBJECT_TOPIC_PACKS.filter((p) => p.subject === sub.id).length;
              return (
                <button
                  key={sub.id}
                  onClick={() => handleSelectTab(sub.id)}
                  className="group flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 text-left transition-all hover:border-slate-300 hover:shadow-md dark:border-slate-800 dark:bg-[#141720]"
                  style={{ borderTopWidth: 4, borderTopColor: sub.accentHex }}
                >
                  <div>
                    <div className="flex items-center justify-between">
                      <span
                        className="inline-flex h-9 w-9 items-center justify-center rounded-xl text-white"
                        style={{ backgroundColor: sub.accentHex }}
                      >
                        <BookOpen className="h-4 w-4" />
                      </span>
                      <span className="rounded-md bg-slate-100 px-2 py-0.5 text-[11px] font-semibold text-slate-700 dark:bg-slate-800 dark:text-slate-300">
                        {count} Themen
                      </span>
                    </div>
                    <h3 className="font-display mt-3 text-lg font-semibold text-slate-900 dark:text-white">
                      {sub.label}
                    </h3>
                    <p className="mt-1 text-xs leading-relaxed text-slate-500 dark:text-slate-400">
                      {sub.tagline}
                    </p>
                  </div>

                  <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3 text-[11px] font-semibold text-slate-600 group-hover:text-[var(--accent)] dark:border-slate-800 dark:text-slate-300">
                    <span>{count * 4} AB · {count * 3} Kurztests · {count} KA</span>
                    <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
                  </div>
                </button>
              );
            })}
          </div>

          <div className="rounded-2xl border border-slate-200 bg-slate-50/70 p-4 dark:border-slate-800 dark:bg-slate-900/40">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <Sparkles className="h-4 w-4 text-[var(--accent)]" />
                <span className="text-xs font-medium text-slate-700 dark:text-slate-300">
                  Klicke oben oder auf ein Fach, um die Unterrichtsthemen inklusive aller Lernarbeitsblätter, Kurztests, Klassenarbeit und Lösungen zu öffnen.
                </span>
              </div>
              <button
                onClick={() => handleSelectTab('general')}
                className="text-xs font-semibold text-[var(--accent)] hover:underline"
              >
                Zu Stundenplänen, Elternbriefen &amp; Tabellen →
              </button>
            </div>
          </div>
          <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
            <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-sky-300/80 bg-gradient-to-r from-sky-700 to-indigo-700 p-5 text-white dark:border-sky-600/50">
              <div className="flex items-start gap-3">
                <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white/15 text-white">
                  <FileText className="h-5 w-5" />
                </span>
                <div>
                  <h3 className="font-display text-base font-semibold">
                    Dokument-Vorlagen ({DOCUMENT_TEMPLATES.length} Stück)
                  </h3>
                  <p className="mt-0.5 text-xs text-sky-100">
                    Elternbriefe, Einladungen, Ausflugszettel, Präsentationsvorbereitung (Planer, Karteikarten, Storyboard, Handout), Feedbackbögen &amp; Protokolle.
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => handleSelectTab('documents')}
                className="inline-flex items-center gap-1.5 rounded-xl bg-white px-4 py-2 text-xs font-bold text-sky-800 transition-colors hover:bg-sky-50"
              >
                Dokumente öffnen
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-amber-300/80 bg-gradient-to-r from-slate-900 to-slate-800 p-5 text-white dark:border-amber-600/50">
              <div className="flex items-start gap-3">
                <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-amber-400/20 text-amber-300">
                  <Search className="h-5 w-5" />
                </span>
                <div>
                  <h3 className="font-display text-base font-semibold">
                    Extra: Detektivrätsel-Pack (10 Kurz-Fälle + 4 Große Duplex-Fälle)
                  </h3>
                  <p className="mt-0.5 text-xs text-slate-300">
                    Kurze Fälle (½ A4-Seite, 2 pro Blatt) und große Fälle (Vorderseite Text, ganze Rückseite Fragen) — inkl. Tipp-Karten &amp; Lösungsblatt.
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => handleSelectTab('detective')}
                className="inline-flex items-center gap-1.5 rounded-xl bg-amber-400 px-4 py-2 text-xs font-bold text-slate-950 transition-colors hover:bg-amber-300"
              >
                Detektivrätsel öffnen
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        </div>
      )}

      {/* VIEW E: DOCUMENT TEMPLATES */}
      {activeTab === 'documents' && (
        <DocumentTemplatesPack
          teacherName={settings.teacherName}
          schoolName={settings.schoolName}
          onInstantiateDocument={onInstantiateDocument}
          externalQuery={query}
        />
      )}

      {/* VIEW D: STANDALONE HALF-A4 DETECTIVE RIDDLES */}
      {activeTab === 'detective' && <DetectiveRiddlesPack />}

      {/* VIEW B: TOPICS LIST FOR SELECTED SUBJECT OR SEARCH/GRADE FILTER RESULTS */}
      {((activeTab !== 'all_subjects' && activeTab !== 'general' && activeTab !== 'detective' && activeTab !== 'documents') ||
        (activeTab === 'all_subjects' && (Boolean(normalizedQuery) || onlyGrade6))) && (
        <div className="space-y-4">
          {activeTab === 'all_subjects' && onlyGrade6 && !normalizedQuery && (
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white px-5 py-4 dark:border-slate-800 dark:bg-[#141720]">
              <div className="flex items-center gap-3">
                <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-[var(--accent)] text-white">
                  <GraduationCap className="h-5 w-5" />
                </span>
                <div>
                  <h2 className="font-display text-lg font-semibold text-slate-900 dark:text-white">
                    Alle Themen für Klasse 6 (inkl. Magnetschwebebahn)
                  </h2>
                  <p className="text-xs text-slate-500">
                    Gefiltert über alle {SUBJECT_CATEGORIES.length} Fächer — jeweils mit 4 Lernarbeitsblättern, 3 Kurztests, 1 Klassenarbeit &amp; Lösungen.
                  </p>
                </div>
              </div>
              <span className="rounded-lg bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-700 dark:bg-slate-800 dark:text-slate-300">
                {matchingTopics.length} Themen-Pakete
              </span>
            </div>
          )}
          {activeTab !== 'all_subjects' && (
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white px-5 py-4 dark:border-slate-800 dark:bg-[#141720]">
              <div className="flex items-center gap-3">
                <span
                  className="inline-flex h-10 w-10 items-center justify-center rounded-xl text-white"
                  style={{
                    backgroundColor:
                      SUBJECT_CATEGORIES.find((s) => s.id === activeTab)?.accentHex ?? '#0284c7',
                  }}
                >
                  <GraduationCap className="h-5 w-5" />
                </span>
                <div>
                  <h2 className="font-display text-lg font-semibold text-slate-900 dark:text-white">
                    Fachbereich {activeTab}
                  </h2>
                  <p className="text-xs text-slate-500">
                    Wähle ein Thema aus — jedes Thema enthält 4 Lernarbeitsblätter, 3 Kurztests und 1 Klassenarbeit mit Lösungen.
                  </p>
                </div>
              </div>
              <span className="rounded-lg bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-700 dark:bg-slate-800 dark:text-slate-300">
                {matchingTopics.length} Themen-Pakete
              </span>
            </div>
          )}

          {matchingTopics.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-slate-300 p-10 text-center text-sm text-slate-500 dark:border-slate-700">
              Keine Themen für „{query}“ gefunden.
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
              {matchingTopics.map((pack) => (
                <div
                  key={pack.id}
                  onClick={() => handleOpenTopic(pack)}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      handleOpenTopic(pack);
                    }
                  }}
                  className="group flex cursor-pointer flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 transition-all hover:border-[var(--accent)] hover:shadow-md dark:border-slate-800 dark:bg-[#141720]"
                  style={{ borderLeftWidth: 4, borderLeftColor: pack.accentHex }}
                >
                  <div>
                    <div className="flex items-center justify-between gap-2 text-[11px] font-semibold">
                      <span style={{ color: pack.accentHex }}>{pack.subject}</span>
                      <span className="rounded-md bg-slate-100 px-2 py-0.5 text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                        {pack.gradeLevel}
                      </span>
                    </div>
                    <h3 className="font-display mt-2 text-base font-semibold text-slate-900 dark:text-white">
                      {pack.title}
                    </h3>
                    <div className="mt-0.5 text-xs font-medium text-slate-500">
                      {pack.subtitle}
                    </div>
                    <p className="mt-2 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                      {pack.description}
                    </p>

                    <div className="mt-3 flex flex-wrap gap-1.5 text-[11px]">
                      <span className="rounded-md bg-blue-50 px-2 py-0.5 font-medium text-blue-700 dark:bg-blue-950/50 dark:text-blue-300">
                        4 Lernarbeitsblätter
                      </span>
                      <span className="rounded-md bg-amber-50 px-2 py-0.5 font-medium text-amber-700 dark:bg-amber-950/50 dark:text-amber-300">
                        3 Kurztests
                      </span>
                      <span className="rounded-md bg-purple-50 px-2 py-0.5 font-medium text-purple-700 dark:bg-purple-950/50 dark:text-purple-300">
                        1 Klassenarbeit
                      </span>
                      <span className="rounded-md bg-emerald-50 px-2 py-0.5 font-medium text-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-300">
                        inkl. Lösungen
                      </span>
                    </div>
                  </div>

                  <div className="mt-4 flex items-center gap-2">
                    <div className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-[var(--accent-soft)] px-3 py-2 text-xs font-semibold text-[var(--accent)] transition-colors group-hover:bg-[var(--accent)] group-hover:text-white">
                      <FolderOpen className="h-3.5 w-3.5" />
                      Paket öffnen
                      <ArrowRight className="h-3.5 w-3.5" />
                    </div>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        setPrintModalState({ pack, preset: 'full' });
                      }}
                      title="Einzeln oder komplett drucken"
                      className="inline-flex shrink-0 items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 transition-colors hover:border-[var(--accent)] hover:text-[var(--accent)] dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
                    >
                      <Printer className="h-3.5 w-3.5" />
                      Drucken
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* VIEW C: GENERAL TEMPLATES */}
      {activeTab === 'general' && (
        <div className="space-y-4">
          <div className="flex flex-wrap gap-1.5">
            {GENERAL_CATEGORIES.map((c) => (
              <button
                key={c}
                onClick={() => setGeneralCat(c)}
                className={`rounded-lg px-3 py-1.5 text-xs font-medium transition-colors ${
                  generalCat === c
                    ? 'bg-[var(--accent)] text-white'
                    : 'border border-slate-200 bg-white text-slate-700 hover:border-slate-300 dark:border-slate-800 dark:bg-[#141720] dark:text-slate-300'
                }`}
              >
                {c}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {visibleGeneral.map((tpl) => (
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
                  className="mt-5 flex items-center justify-center gap-2 rounded-xl bg-[var(--accent-soft)] px-4 py-2 text-xs font-semibold text-[var(--accent)] transition-colors hover:bg-[var(--accent)] hover:text-white"
                >
                  Vorlage verwenden &amp; bearbeiten
                  <ArrowRight className="h-3.5 w-3.5" />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}
      {renderPrintModal()}
    </div>
  );
};
