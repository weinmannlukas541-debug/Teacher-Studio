import React, { useMemo, useState } from 'react';
import {
  X,
  Plus,
  Sparkles,
  Grid3x3,
  Shuffle,
  Lightbulb,
  CheckSquare,
  AlertCircle,
  BookA,
  PenLine,
  Search,
  Type,
  AlignLeft,
  BookOpen,
  ListChecks,
  Calculator,
  Triangle,
  Ruler,
  Percent,
  Hash,
  Puzzle,
  LayoutGrid,
  Network,
  GitCompare,
  Scale,
  CreditCard,
  GitCommitHorizontal,
  MessageSquare,
  QrCode,
  RefreshCw,
} from 'lucide-react';
import { WorksheetElement } from '../types/studio';
import { uid } from '../services/storage';
import {
  buildDominoSvg,
  buildMathPyramidSvg,
  buildMemorySvg,
  buildMiniCrosswordSvg,
  buildOrthoCloze,
  convertTextToSyllables,
  generateMentalMathTasks,
  generateNumberSequences,
  generateUnitConversions,
  svgToDataUrl,
} from '../data/worksheetToolGenerators';
import {
  EXTRA_TOOLS_META,
  ExtendedToolCategory,
  ExtraWsToolId,
} from '../data/extraWorksheetTools';

type WsToolId =
  // Deutsch & Sprache
  | 'syllables'
  | 'sentenceBuilder'
  | 'readingComp'
  | 'wordTypes'
  | 'orthoCloze'
  | 'errorText'
  | 'vocabTest'
  | 'anagram'
  // Mathematik & Zahlen
  | 'mentalMath'
  | 'mathPyramid'
  | 'unitConvert'
  | 'fracPctTable'
  | 'numberSequence'
  // Rätsel & Spiele
  | 'crossword'
  | 'domino'
  | 'memoryCards'
  | 'bingo'
  | 'wordSearch'
  // Struktur & Methode
  | 'mindmap'
  | 'vennDiagram'
  | 'proContra'
  | 'profileCard'
  | 'timeline'
  // Bewertung & Orga
  | 'exitTicket'
  | 'qrLinkBox'
  | 'hintCard'
  | 'selfCheck'
  | 'parentSign'
  | ExtraWsToolId;

type ToolCategory = ExtendedToolCategory;

interface ToolMeta {
  id: WsToolId;
  category: ToolCategory;
  label: string;
  hint: string;
  icon: React.ComponentType<{ className?: string }>;
  isNew?: boolean;
}

const TOOL_LIST: ToolMeta[] = [
  // Deutsch & Sprache (5 new + 3 existing)
  { id: 'syllables', category: 'Deutsch & Sprache', label: 'Silben-Lesetext', hint: 'Wörter mit Silbenpunkten trennen', icon: Type, isNew: true },
  { id: 'sentenceBuilder', category: 'Deutsch & Sprache', label: 'Satzbau-Puzzle', hint: 'Gemischte Satzbausteine + Lösung', icon: Shuffle, isNew: true },
  { id: 'readingComp', category: 'Deutsch & Sprache', label: 'Leseverständnis-Box', hint: 'Text + W-Fragen + Schreiblinien', icon: BookOpen, isNew: true },
  { id: 'wordTypes', category: 'Deutsch & Sprache', label: 'Wortarten-Sortierung', hint: 'Nomen, Verb & Adjektiv ordnen', icon: ListChecks, isNew: true },
  { id: 'orthoCloze', category: 'Deutsch & Sprache', label: 'Rechtschreib-Lücken', hint: 'ie/i, ss/ß und d/t üben', icon: AlignLeft, isNew: true },
  { id: 'errorText', category: 'Deutsch & Sprache', label: 'Fehlertext-Detektiv', hint: 'Eingebaute Fehler korrigieren', icon: AlertCircle },
  { id: 'vocabTest', category: 'Deutsch & Sprache', label: 'Vokabel-Check', hint: 'Gemischte Übersetzungstabelle', icon: BookA },
  { id: 'anagram', category: 'Deutsch & Sprache', label: 'Schüttelwörter', hint: 'Wörtersalat zum Entschlüsseln', icon: Shuffle },

  // Mathematik & Zahlen (5 new)
  { id: 'mentalMath', category: 'Mathematik & Zahlen', label: 'Kopfrechen-Reihe', hint: 'Zufallsaufgaben +, −, ·, :', icon: Calculator, isNew: true },
  { id: 'mathPyramid', category: 'Mathematik & Zahlen', label: 'Rechenpyramide', hint: 'Zahlenmauer (3/4 Reihen) als SVG', icon: Triangle, isNew: true },
  { id: 'unitConvert', category: 'Mathematik & Zahlen', label: 'Einheiten-Umrechner', hint: 'Längen, Masse, Zeit & Geld', icon: Ruler, isNew: true },
  { id: 'fracPctTable', category: 'Mathematik & Zahlen', label: 'Bruch- & Prozent-Tabelle', hint: 'Bruch · Dezimal · Prozent', icon: Percent, isNew: true },
  { id: 'numberSequence', category: 'Mathematik & Zahlen', label: 'Zahlenreihen', hint: 'Logische Folgen fortsetzen', icon: Hash, isNew: true },

  // Rätsel & Spiele (4 new + 1 existing)
  { id: 'crossword', category: 'Rätsel & Spiele', label: 'Mini-Kreuzworträtsel', hint: 'Gitter + Hinweise + Lösung', icon: Puzzle, isNew: true },
  { id: 'domino', category: 'Rätsel & Spiele', label: 'Domino-Karten', hint: 'Ausschneidbare Begriffsketten', icon: LayoutGrid, isNew: true },
  { id: 'memoryCards', category: 'Rätsel & Spiele', label: 'Memory-Paarkarten', hint: 'Lernkarten im Schnittraster', icon: Grid3x3, isNew: true },
  { id: 'bingo', category: 'Rätsel & Spiele', label: 'Bingo-Spielfeld', hint: '3×3 oder 4×4 Unterrichts-Bingo', icon: Grid3x3, isNew: true },
  { id: 'wordSearch', category: 'Rätsel & Spiele', label: 'Suchsel', hint: 'Versteckte Begriffe im Gitter', icon: Grid3x3 },

  // Struktur & Methode (5 new)
  { id: 'mindmap', category: 'Struktur & Methode', label: 'Mindmap-Vorlage', hint: 'Zentralbegriff + Hauptäste', icon: Network, isNew: true },
  { id: 'vennDiagram', category: 'Struktur & Methode', label: 'Venn-Diagramm', hint: 'Zwei Themen vergleichen', icon: GitCompare, isNew: true },
  { id: 'proContra', category: 'Struktur & Methode', label: 'Pro- & Contra-Waage', hint: 'Vorteile & Nachteile sammeln', icon: Scale, isNew: true },
  { id: 'profileCard', category: 'Struktur & Methode', label: 'Steckbrief-Vorlage', hint: 'Tier, Person, Land oder Epoche', icon: CreditCard, isNew: true },
  { id: 'timeline', category: 'Struktur & Methode', label: 'Zeitstrahl / Ablauf', hint: 'Chronologische Schritte ordnen', icon: GitCommitHorizontal, isNew: true },

  // Bewertung & Orga (2 new + 3 existing)
  { id: 'exitTicket', category: 'Bewertung & Orga', label: 'Exit-Ticket (3-2-1)', hint: 'Kurze Stunden-Reflexion', icon: MessageSquare, isNew: true },
  { id: 'qrLinkBox', category: 'Bewertung & Orga', label: 'QR-Code-Link-Box', hint: 'Selbstkontrolle / Erklärvideo', icon: QrCode, isNew: true },
  { id: 'hintCard', category: 'Bewertung & Orga', label: 'Tipp- & Niveau-Box', hint: 'Differenzierung ★ / ★★ / ★★★', icon: Lightbulb },
  { id: 'selfCheck', category: 'Bewertung & Orga', label: 'Selbsteinschätzung', hint: 'Ich-kann-Ankreuztabelle', icon: CheckSquare },
  { id: 'parentSign', category: 'Bewertung & Orga', label: 'Unterschriftsfeld', hint: 'Rückmeldefeld für Eltern', icon: PenLine },
  ...EXTRA_TOOLS_META.map((t) => ({
    id: t.id,
    category: t.category,
    label: t.label,
    hint: t.hint,
    icon: t.icon,
    isNew: true,
  })),
];

const CATEGORIES: ToolCategory[] = [
  'Deutsch & Sprache',
  'Mathematik & Zahlen',
  'Englisch & Sprachen',
  'Rätsel & Spiele',
  'Sachunterricht & MINT',
  'Struktur & Methode',
  'Bewertung & Orga',
];

const COMMON_ERRORS: [RegExp, string][] = [
  [/\b[Ff]ahrrad\b/g, 'Farad'],
  [/\b[Vv]ielleicht\b/g, 'vieleicht'],
  [/\b[Ss]chule\b/g, 'Schuhle'],
  [/\b[Ww]ieder\b/g, 'wider'],
  [/\b[Ss]chreiben\b/g, 'schreben'],
  [/\b[Zz]iemlich\b/g, 'zimlich'],
  [/\b[Pp]lötzlich\b/g, 'plözlich'],
  [/\b[Ee]ndlich\b/g, 'entlich'],
  [/\b[Hh]eute\b/g, 'hoite'],
  [/\b[Vv]ergessen\b/g, 'fergessen'],
  [/\b[Ee]rklärt\b/g, 'erklert'],
  [/\b[Ww]asser\b/g, 'Waser'],
];

function scrambleWord(word: string): string {
  const letters = word.split('');
  if (letters.length <= 2) return word;
  for (let a = 0; a < 6; a++) {
    for (let i = letters.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [letters[i], letters[j]] = [letters[j], letters[i]];
    }
    if (letters.join('').toLowerCase() !== word.toLowerCase()) break;
  }
  return letters.join('');
}

interface WorksheetPowerToolsModalProps {
  open: boolean;
  onClose: () => void;
  activePage: number;
  suggestedY: number;
  onInsertElements: (elements: WorksheetElement[]) => void;
}

export const WorksheetPowerToolsModal: React.FC<WorksheetPowerToolsModalProps> = ({
  open,
  onClose,
  activePage,
  suggestedY,
  onInsertElements,
}) => {
  const [activeTool, setActiveTool] = useState<WsToolId>('syllables');
  const [searchQuery, setSearchQuery] = useState('');

  // Existing states
  const [wsWordsInput, setWsWordsInput] = useState('PHOTOSYNTHESE, KLIMAWANDEL, SAUERSTOFF, SONNE, WASSER, BLATT');
  const [wsSize, setWsSize] = useState(12);
  const [anagramInput, setAnagramInput] = useState('Schule, Fahrrad, Geschichte, Freiheit, Experiment, Energie');
  const [anagramHint, setAnagramHint] = useState(true);
  const [errorSource, setErrorSource] = useState(
    'Gestern fuhren wir mit dem Fahrrad zur Schule. Vielleicht regnet es heute wieder. Plötzlich erklärte die Lehrerin ein neues Experiment mit Wasser. Endlich haben alle alles verstanden und niemand hat etwas vergessen.'
  );
  const [errorCount, setErrorCount] = useState(5);
  const [hintLevel, setHintLevel] = useState<'Leicht' | 'Mittel' | 'Anspruchsvoll'>('Leicht');
  const [hintTitle, setHintTitle] = useState('Tipp- & Hilfekasten');
  const [hintBody, setHintBody] = useState(
    '1. Markiere wichtige Schlüsselwörter im Text.\n2. Lies die Aufgabenstellung ein zweites Mal genau.\n3. Nutze die Formel oder den Merksatz von Seite 1.'
  );
  const [selfCheckTitle, setSelfCheckTitle] = useState('Selbsteinschätzung: Das kann ich jetzt');
  const [selfCheckItems, setSelfCheckItems] = useState(
    'Ich kann die wichtigsten Fachbegriffe erklären.\nIch kann die Aufgaben selbstständig lösen.\nIch kann meine Ergebnisse überprüfen und begründen.'
  );
  const [vocabInput, setVocabInput] = useState(
    'environment = Umwelt\ndiscover = entdecken\nimportant = wichtig\njourney = Reise\nhealthy = gesund\nexplain = erklären'
  );
  const [vocabShuffle, setVocabShuffle] = useState(true);
  const [vocabHideRight, setVocabHideRight] = useState(true);
  const [signText, setSignText] = useState('Gesehen und zur Kenntnis genommen (Erziehungsberechtigte):');

  // New Deutsch & Sprache states
  const [syllableInput, setSyllableInput] = useState(
    'Schmetterlinge fliegen im Sommer über die Blumenwiese. Danach entdecken die Kinder im Schulgarten spannende Käfer und Sonnenblumen.'
  );
  const [sentenceInput, setSentenceInput] = useState(
    'Am kommenden Montag schreiben wir eine interessante Klassenarbeit in Mathematik.'
  );
  const [readingTitle, setReadingTitle] = useState('Lesetext: Die Honigbiene');
  const [readingText, setReadingText] = useState(
    'Honigbienen leben in großen Völkern zusammen. Eine einzige Arbeiterin besucht am Tag hunderte Blüten und sammelt dort Nektar und Pollen. Damit bestäubt sie gleichzeitig Obstbäume und viele Nutzpflanzen.'
  );
  const [readingQuestions, setReadingQuestions] = useState(
    'Wo leben Honigbienen?\nWas sammeln Arbeiterinnen auf den Blüten?\nWarum sind Bienen für uns Menschen wichtig?'
  );
  const [wordTypesInput, setWordTypesInput] = useState(
    'Hund, rennen, schnell, Schule, lachen, groß, Sonne, lesen, bunt, Baum, schreiben, leise'
  );
  const [orthoText, setOrthoText] = useState(
    'Das kleine Kind spielt gerne draußen auf der Wiese. Die große Straße ist heute ziemlich leer und niemand fährt zu schnell vorbei.'
  );
  const [orthoFocus, setOrthoFocus] = useState<'ie_i' | 's_ss' | 'dt' | 'all'>('all');

  // New Mathematik states
  const [mmOp, setMmOp] = useState<'add' | 'sub' | 'mul' | 'div' | 'mix'>('mix');
  const [mmMax, setMmMax] = useState(100);
  const [mmCount, setMmCount] = useState(12);
  const [pyrRows, setPyrRows] = useState<3 | 4>(4);
  const [pyrBase, setPyrBase] = useState('4, 7, 3, 6');
  const [unitKind, setUnitKind] = useState<'length' | 'mass' | 'time' | 'money'>('length');

  // New Rätsel & Spiele states
  const [cwEntries, setCwEntries] = useState(
    'SONNE = Unser Heimatstern\nWASSER = Lebensnotwendige Flüssigkeit\nMOND = Begleiter der Erde\nBLATT = Grüner Teil einer Pflanze\nSTERN = Leuchtet nachts am Himmel'
  );
  const [cwShowSol, setCwShowSol] = useState(false);
  const [dominoInput, setDominoInput] = useState(
    '½ = 50 %\n¼ = 25 %\n¾ = 75 %\n⅕ = 20 %\n⅒ = 10 %\n1 = 100 %'
  );
  const [memoryInput, setMemoryInput] = useState(
    'dog = Hund\ncat = Katze\nbird = Vogel\nfish = Fisch\nhorse = Pferd\nmouse = Maus'
  );
  const [bingoSize, setBingoSize] = useState<3 | 4>(3);
  const [bingoTitle, setBingoTitle] = useState('Fachbegriff-Bingo');
  const [bingoWords, setBingoWords] = useState(
    'Bruch, Winkel, Dreieck, Quadrat, Kreis, Summe, Differenz, Produkt, Quotient, Umfang, Fläche, Volumen, Radius, Gerade, Prozent, Zahl'
  );

  // New Struktur & Methode states
  const [mindmapCenter, setMindmapCenter] = useState('Wasserkreislauf');
  const [mindmapBranches, setMindmapBranches] = useState('Verdunstung, Wolkenbildung, Niederschlag, Versickerung, Flüsse, Meer');
  const [vennLeft, setVennLeft] = useState('Pflanzenzelle');
  const [vennRight, setVennRight] = useState('Tierzelle');
  const [proContraTitle, setProContraTitle] = useState('Sollte man Handys in der Schule erlauben?');
  const [proInput, setProInput] = useState('Notfall-Erreichbarkeit\nRecherche im Unterricht\n');
  const [contraInput, setContraInput] = useState('Ablenkung im Unterricht\nWeniger Gespräche in der Pause\n');
  const [profileTitle, setProfileTitle] = useState('Steckbrief');
  const [profileFieldsText, setProfileFieldsText] = useState(
    'Name / Begriff\nLebensraum / Zeitraum\nGröße / Merkmale\nErnährung / Besonderheit\nWarum ist es wichtig?'
  );
  const [timelineTitle, setTimelineTitle] = useState('Zeitstrahl: Wichtige Ereignisse');
  const [timelineStepsText, setTimelineStepsText] = useState(
    'Schritt 1 = Anfang / Auslöser\nSchritt 2 = Wichtiges Ereignis\nSchritt 3 = Wendepunkt\nSchritt 4 = Ergebnis / Folge'
  );

  // New Bewertung & Orga states
  const [exitTitle, setExitTitle] = useState('Exit-Ticket (3-2-1 Stundenabschluss)');
  const [qrTitle, setQrTitle] = useState('Selbstkontrolle & Lösung');
  const [qrUrl, setQrUrl] = useState('https://de.wikipedia.org');
  const [qrNote, setQrNote] = useState('Scanne den Code mit dem Tablet, um das Erklärvideo oder die Musterlösung zu öffnen.');

  // Extra 30 tools input map
  const [extraInputs, setExtraInputs] = useState<Record<string, string>>(() => {
    const map: Record<string, string> = {};
    EXTRA_TOOLS_META.forEach((t) => {
      if (t.defaultInput) map[t.id] = t.defaultInput;
    });
    return map;
  });

  const filteredTools = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return TOOL_LIST;
    return TOOL_LIST.filter(
      (t) =>
        t.label.toLowerCase().includes(q) ||
        t.hint.toLowerCase().includes(q) ||
        t.category.toLowerCase().includes(q)
    );
  }, [searchQuery]);

  const errorPreview = useMemo(() => {
    let text = errorSource;
    const changes: string[] = [];
    for (const [regex, typo] of COMMON_ERRORS) {
      if (changes.length >= errorCount) break;
      const match = text.match(regex);
      if (match && match[0].toLowerCase() !== typo.toLowerCase()) {
        text = text.replace(regex, typo);
        changes.push(`${typo} → ${match[0]}`);
      }
    }
    return { text, changes };
  }, [errorSource, errorCount]);

  const syllablePreview = useMemo(() => convertTextToSyllables(syllableInput), [syllableInput]);
  const orthoPreview = useMemo(() => buildOrthoCloze(orthoText, orthoFocus), [orthoText, orthoFocus]);

  const pyramidPreview = useMemo(() => {
    const vals = pyrBase
      .split(/[\s,;]+/)
      .map((n) => parseInt(n, 10))
      .filter((n) => Number.isFinite(n));
    while (vals.length < pyrRows) vals.push(Math.floor(Math.random() * 8) + 2);
    return buildMathPyramidSvg(pyrRows, vals, false);
  }, [pyrBase, pyrRows]);

  const crosswordPreview = useMemo(() => {
    const entries = cwEntries
      .split('\n')
      .map((l) => {
        const [word, ...rest] = l.split('=');
        return { word: (word || '').trim(), clue: rest.join('=').trim() };
      })
      .filter((e) => e.word.length >= 2);
    return buildMiniCrosswordSvg(entries, cwShowSol);
  }, [cwEntries, cwShowSol]);

  const dominoPreviewSvg = useMemo(() => {
    const pairs = dominoInput
      .split('\n')
      .map((l) => {
        const [left, ...rest] = l.split('=');
        return { left: (left || '').trim(), right: rest.join('=').trim() };
      })
      .filter((p) => p.left && p.right);
    return buildDominoSvg(pairs.length > 0 ? pairs : [{ left: 'A', right: 'B' }, { left: 'C', right: 'D' }]);
  }, [dominoInput]);

  if (!open) return null;

  const insert = (el: WorksheetElement) => {
    onInsertElements([el]);
    onClose();
  };

  const baseBox = {
    page: activePage,
    x: 50,
    y: suggestedY,
    width: 690,
    borderColor: '#cbd5e1',
    borderWidth: 1,
    borderStyle: 'solid' as const,
    borderRadius: 8,
    bgColor: '#ffffff',
    paddingPx: 12,
  };

  const handleInsertActive = () => {
    if (activeTool === 'syllables') {
      insert({
        ...baseBox,
        id: uid('wse'),
        type: 'infoBox',
        height: 150,
        title: 'Lesetext mit Silben-Hilfe',
        content: syllablePreview,
        bgColor: '#f0f9ff',
        borderColor: '#7dd3fc',
        fontSize: 13,
      });
    } else if (activeTool === 'sentenceBuilder') {
      const clean = sentenceInput.trim();
      const tokens = clean.split(/\s+/).filter(Boolean);
      const shuffled = [...tokens].sort(() => Math.random() - 0.5);
      insert({
        ...baseBox,
        id: uid('wse'),
        type: 'sentenceBuilder',
        height: 165,
        title: 'Satzbau-Puzzle: Ordne die Wörter',
        content: 'Setze die Satzbausteine zu einem sinnvollen deutschen Satz zusammen und schreibe ihn ordentlich auf.',
        sentenceWords: shuffled,
        sentenceSolution: clean,
        solutionText: clean,
        lineCount: 2,
        points: 3,
        showPoints: true,
      });
    } else if (activeTool === 'readingComp') {
      const qs = readingQuestions.split('\n').map((s) => s.trim()).filter(Boolean);
      insert({
        ...baseBox,
        id: uid('wse'),
        type: 'freeAnswer',
        height: 290,
        title: readingTitle,
        content: `${readingText}\n\nFragen zum Text:\n${qs.map((q, i) => `${i + 1}. ${q}`).join('\n')}`,
        lineCount: Math.max(3, qs.length + 1),
        points: qs.length * 2,
        showPoints: true,
      });
    } else if (activeTool === 'wordTypes') {
      const words = wordTypesInput.split(/[,;\n]+/).map((w) => w.trim()).filter(Boolean);
      const rows = [
        ['Nomen (mit Artikel)', 'Verben (Grundform)', 'Adjektive (Wie-Wörter)'],
        ['', '', ''],
        ['', '', ''],
        ['', '', ''],
        ['', '', ''],
      ];
      insert({
        ...baseBox,
        id: uid('wse'),
        type: 'table',
        height: 225,
        title: 'Wortarten-Sortiertabelle',
        content: `Sortiere diese Wörter richtig ein: ${words.join(' · ')}`,
        tableData: rows,
        points: words.length,
        showPoints: true,
      });
    } else if (activeTool === 'orthoCloze') {
      insert({
        ...baseBox,
        id: uid('wse'),
        type: 'freeAnswer',
        height: 210,
        title: 'Rechtschreib-Training: Lücken richtig ausfüllen',
        content: `Setze die fehlenden Buchstaben richtig ein:\n\n${orthoPreview.cloze}`,
        solutionText: orthoPreview.answers.join('\n'),
        lineCount: 2,
        points: Math.max(2, orthoPreview.answers.length),
        showPoints: true,
      });
    } else if (activeTool === 'errorText') {
      insert({
        ...baseBox,
        id: uid('wse'),
        type: 'freeAnswer',
        height: 230,
        title: `Fehlertext-Detektiv (${errorPreview.changes.length} Fehler finden!)`,
        content: `Unterstreiche alle Fehler und schreibe die richtige Form darunter:\n\n„${errorPreview.text}“`,
        solutionText: `Korrekturen:\n${errorPreview.changes.join('\n')}\n\nRichtiger Text:\n${errorSource}`,
        lineCount: 4,
        points: Math.max(2, errorPreview.changes.length),
        showPoints: true,
        bgColor: '#fffbeb',
      });
    } else if (activeTool === 'vocabTest') {
      const parsed = vocabInput
        .split('\n')
        .map((line) => {
          const p = line.split(/[=;:→]/);
          if (p.length < 2) return null;
          return { term: p[0].trim(), translation: p.slice(1).join(' ').trim() };
        })
        .filter((x): x is { term: string; translation: string } => Boolean(x && x.term && x.translation));
      if (parsed.length === 0) return;
      const list = vocabShuffle ? [...parsed].sort(() => Math.random() - 0.5) : parsed;
      insert({
        ...baseBox,
        id: uid('wse'),
        type: 'table',
        height: Math.max(140, 56 + list.length * 32),
        title: 'Vokabel-Kurzcheck',
        content: vocabHideRight ? 'Übersetze die Begriffe.' : 'Ergänze den gesuchten Begriff.',
        tableData: [
          ['Begriff / Vokabel', 'Übersetzung', '✓'],
          ...list.map((v) => [vocabHideRight ? v.term : '', vocabHideRight ? '' : v.translation, '']),
        ],
        solutionText: list.map((v) => `${v.term} = ${v.translation}`).join('\n'),
        points: list.length,
        showPoints: true,
      });
    } else if (activeTool === 'anagram') {
      const words = anagramInput.split(/[\s,;\n]+/).map((w) => w.trim()).filter((w) => w.length >= 3).slice(0, 14);
      if (words.length === 0) return;
      insert({
        ...baseBox,
        id: uid('wse'),
        type: 'anagram',
        height: Math.max(160, 75 + words.length * 26),
        title: 'Wörtersalat / Schüttelwörter',
        content: anagramHint ? 'Sortiere die Buchstaben in die richtige Reihenfolge.' : 'Entschlüssle alle Wörter.',
        anagramWords: words,
        solutionText: words.map((w, i) => `${i + 1}. ${scrambleWord(w)} → ${w}`).join('\n'),
        points: words.length,
        showPoints: true,
      });
    } else if (activeTool === 'mentalMath') {
      const gen = generateMentalMathTasks(mmOp, mmMax, mmCount);
      const half = Math.ceil(gen.tasks.length / 2);
      const rows = [
        ['Aufgabe (A)', 'Aufgabe (B)'],
        ...Array.from({ length: half }).map((_, i) => [gen.tasks[i] || '', gen.tasks[i + half] || '']),
      ];
      insert({
        ...baseBox,
        id: uid('wse'),
        type: 'table',
        height: Math.max(160, 62 + half * 34),
        title: `Kopfrechen-Training (Zahlenraum bis ${mmMax})`,
        content: 'Löse alle Aufgaben ohne Taschenrechner.',
        tableData: rows,
        solutionText: gen.solutions.join('\n'),
        points: gen.tasks.length,
        showPoints: true,
      });
    } else if (activeTool === 'mathPyramid') {
      insert({
        ...baseBox,
        id: uid('wse'),
        type: 'image',
        height: 240,
        title: 'Rechenpyramide: Zwei Steine ergeben den Stein darüber',
        content: 'Addiere immer zwei nebeneinanderliegende Zahlen.',
        imageUrl: svgToDataUrl(pyramidPreview.svg),
        imageFit: 'contain',
        solutionText: pyramidPreview.solutionText,
        points: (pyrRows * (pyrRows - 1)) / 2,
        showPoints: true,
      });
    } else if (activeTool === 'unitConvert') {
      const gen = generateUnitConversions(unitKind);
      const labelMap = { length: 'Längen', mass: 'Gewichte', time: 'Zeiten', money: 'Geld' };
      insert({
        ...baseBox,
        id: uid('wse'),
        type: 'table',
        height: 250,
        title: `Einheiten umrechnen: ${labelMap[unitKind]}`,
        content: 'Rechne sauber in die gesuchte Einheit um.',
        tableData: gen.rows,
        solutionText: gen.solution,
        points: 6,
        showPoints: true,
      });
    } else if (activeTool === 'fracPctTable') {
      insert({
        ...baseBox,
        id: uid('wse'),
        type: 'table',
        height: 260,
        title: 'Bruch, Dezimalzahl & Prozent umwandeln',
        content: 'Ergänze alle fehlenden Felder in der Tabelle.',
        tableData: [
          ['Bruch (gekürzt)', 'Dezimalzahl', 'Prozent'],
          ['1/2', '', ''],
          ['', '0,25', ''],
          ['', '', '75 %'],
          ['1/5', '', ''],
          ['', '0,1', ''],
          ['', '', '80 %'],
        ],
        solutionText: '1/2 = 0,5 = 50 % | 1/4 = 0,25 = 25 % | 3/4 = 0,75 = 75 % | 1/5 = 0,2 = 20 % | 1/10 = 0,1 = 10 % | 4/5 = 0,8 = 80 %',
        points: 12,
        showPoints: true,
      });
    } else if (activeTool === 'numberSequence') {
      const gen = generateNumberSequences();
      insert({
        ...baseBox,
        id: uid('wse'),
        type: 'table',
        height: 230,
        title: 'Zahlenreihen erkennen & fortsetzen',
        content: 'Finde die Regel heraus und trage die nächsten zwei Zahlen ein.',
        tableData: gen.rows,
        solutionText: gen.solution,
        points: 10,
        showPoints: true,
      });
    } else if (activeTool === 'crossword') {
      insert({
        ...baseBox,
        id: uid('wse'),
        type: 'image',
        height: 410,
        title: 'Mini-Kreuzworträtsel',
        content: 'Trage die gesuchten Begriffe passend in das Rätselgitter ein.',
        imageUrl: svgToDataUrl(crosswordPreview.svg),
        imageFit: 'contain',
        solutionText: crosswordPreview.solutionText,
        points: 6,
        showPoints: true,
      });
    } else if (activeTool === 'domino') {
      insert({
        ...baseBox,
        id: uid('wse'),
        type: 'image',
        height: 230,
        title: 'Domino-Lernkarten (zum Ausschneiden)',
        content: 'Schneide entlang der gestrichelten Linien aus und lege die passende Kette.',
        imageUrl: svgToDataUrl(dominoPreviewSvg),
        imageFit: 'contain',
      });
    } else if (activeTool === 'memoryCards') {
      const pairs = memoryInput
        .split('\n')
        .map((l) => {
          const [a, ...rest] = l.split('=');
          return { a: (a || '').trim(), b: rest.join('=').trim() };
        })
        .filter((p) => p.a && p.b);
      insert({
        ...baseBox,
        id: uid('wse'),
        type: 'image',
        height: 280,
        title: 'Memory-Paarkarten (zum Ausschneiden)',
        content: 'Ausschneiden, mischen und passende Paare finden.',
        imageUrl: svgToDataUrl(buildMemorySvg(pairs.length > 0 ? pairs : [{ a: 'A', b: 'B' }])),
        imageFit: 'contain',
      });
    } else if (activeTool === 'bingo') {
      const pool = bingoWords.split(/[,;\n]+/).map((w) => w.trim()).filter(Boolean);
      const needed = bingoSize * bingoSize;
      const shuffled = [...pool].sort(() => Math.random() - 0.5);
      while (shuffled.length < needed) shuffled.push('Joker');
      const rows: string[][] = [];
      for (let r = 0; r < bingoSize; r++) {
        rows.push(shuffled.slice(r * bingoSize, (r + 1) * bingoSize));
      }
      insert({
        ...baseBox,
        id: uid('wse'),
        type: 'table',
        height: bingoSize === 3 ? 210 : 255,
        title: bingoTitle,
        content: 'Streiche jeden genannten Begriff durch. Wer zuerst eine Reihe voll hat, ruft „Bingo!“.',
        tableData: rows,
      });
    } else if (activeTool === 'wordSearch') {
      const words = wsWordsInput.split(/[\s,;\n]+/).map((w) => w.trim().toUpperCase()).filter((w) => w.length >= 2).slice(0, 14);
      if (words.length === 0) return;
      insert({
        ...baseBox,
        id: uid('wse'),
        type: 'wordSearch',
        height: 360,
        title: 'Suchsel: Finde die versteckten Fachbegriffe',
        content: `Finde alle ${words.length} Begriffe im Buchstabengitter.`,
        wordSearchWords: words,
        wordSearchSize: wsSize,
        points: words.length,
        showPoints: true,
      });
    } else if (activeTool === 'mindmap') {
      const branches = mindmapBranches.split(/[,;\n]+/).map((b) => b.trim()).filter(Boolean).slice(0, 8);
      insert({
        ...baseBox,
        id: uid('wse'),
        type: 'mindmap',
        height: 290,
        title: `Mindmap: ${mindmapCenter}`,
        content: 'Ergänze Stichpunkte und Beispiele an jedem Ast.',
        mindmapCenter,
        mindmapBranches: branches,
      });
    } else if (activeTool === 'vennDiagram') {
      insert({
        ...baseBox,
        id: uid('wse'),
        type: 'vennDiagram',
        height: 250,
        title: `Vergleich: ${vennLeft} vs. ${vennRight}`,
        content: 'Trage Unterschiede außen ein und Gemeinsamkeiten in die Mitte.',
        vennLeftTitle: vennLeft,
        vennRightTitle: vennRight,
        vennCenterTitle: 'Gemeinsam',
      });
    } else if (activeTool === 'proContra') {
      insert({
        ...baseBox,
        id: uid('wse'),
        type: 'proContra',
        height: 230,
        title: proContraTitle,
        content: 'Sammle überzeugende Argumente für beide Seiten.',
        proItems: proInput.split('\n'),
        contraItems: contraInput.split('\n'),
      });
    } else if (activeTool === 'profileCard') {
      const fields = profileFieldsText
        .split('\n')
        .map((l) => l.trim())
        .filter(Boolean)
        .map((label) => ({ label, value: '' }));
      insert({
        ...baseBox,
        id: uid('wse'),
        type: 'profileCard',
        height: Math.max(190, 64 + fields.length * 32),
        title: profileTitle,
        content: '',
        profileFields: fields,
      });
    } else if (activeTool === 'timeline') {
      const steps = timelineStepsText
        .split('\n')
        .map((l) => {
          const [label, ...rest] = l.split('=');
          return { label: (label || '').trim(), detail: rest.join('=').trim() };
        })
        .filter((s) => s.label);
      insert({
        ...baseBox,
        id: uid('wse'),
        type: 'timeline',
        height: Math.max(170, 56 + steps.length * 38),
        title: timelineTitle,
        content: 'Bringe die Ereignisse in die richtige zeitliche Reihenfolge und ergänze Details.',
        timelineSteps: steps,
      });
    } else if (activeTool === 'exitTicket') {
      insert({
        ...baseBox,
        id: uid('wse'),
        type: 'table',
        height: 185,
        title: exitTitle,
        content: 'Fülle das Kärtchen in den letzten 3 Minuten der Stunde ehrlich aus.',
        tableData: [
          ['3 Dinge, die ich heute gelernt habe', '2 Dinge, die ich spannend fand', '1 Frage, die noch offen ist'],
          ['1. \n2. \n3. ', '1. \n2. ', '? '],
        ],
        bgColor: '#f8fafc',
      });
    } else if (activeTool === 'qrLinkBox') {
      insert({
        ...baseBox,
        id: uid('wse'),
        type: 'qrLinkBox',
        height: 118,
        title: qrTitle,
        content: qrNote,
        qrUrl: qrUrl.trim() || 'https://de.wikipedia.org',
      });
    } else if (activeTool === 'hintCard') {
      const stars = hintLevel === 'Leicht' ? '★☆☆' : hintLevel === 'Mittel' ? '★★☆' : '★★★';
      insert({
        ...baseBox,
        id: uid('wse'),
        type: 'infoBox',
        height: 120,
        title: `${stars} ${hintTitle} (${hintLevel})`,
        content: hintBody,
        difficulty: hintLevel,
        bgColor: hintLevel === 'Leicht' ? '#f0fdf4' : hintLevel === 'Mittel' ? '#eff6ff' : '#fff7ed',
        borderColor: hintLevel === 'Leicht' ? '#86efac' : hintLevel === 'Mittel' ? '#93c5fd' : '#fdba74',
        borderWidth: 1.5,
        borderStyle: 'dashed',
      });
    } else if (activeTool === 'selfCheck') {
      const list = selfCheckItems.split('\n').map((s) => s.trim()).filter(Boolean);
      insert({
        ...baseBox,
        id: uid('wse'),
        type: 'table',
        height: Math.max(120, 56 + list.length * 36),
        title: selfCheckTitle,
        content: 'Kreuze ehrlich an, wie sicher du dich bei jedem Punkt fühlst.',
        tableData: [
          ['Lernziel / Aussage', 'Kann ich sicher', 'Übe ich noch', 'Brauche Hilfe'],
          ...list.map((line) => [line, '☐', '☐', '☐']),
        ],
        bgColor: '#f8fafc',
      });
    } else if (activeTool === 'parentSign') {
      insert({
        ...baseBox,
        id: uid('wse'),
        type: 'text',
        height: 76,
        title: 'Unterschrifts- & Rückmeldefeld',
        content: `${signText}\n\nDatum: _______________          Unterschrift: ________________________________________`,
        bgColor: '#f8fafc',
        borderColor: '#94a3b8',
        borderStyle: 'dashed',
        fontSize: 11,
      });
    } else {
      const extra = EXTRA_TOOLS_META.find((t) => t.id === activeTool);
      if (extra) {
        insert(extra.build(baseBox, extraInputs[extra.id] || extra.defaultInput || ''));
      }
    }
  };

  const activeMeta = TOOL_LIST.find((t) => t.id === activeTool) || TOOL_LIST[0];
  const activeExtraMeta = EXTRA_TOOLS_META.find((t) => t.id === activeTool);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4 backdrop-blur-xs">
      <div className="flex h-[88vh] w-full max-w-6xl flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl dark:border-slate-800 dark:bg-[#141720]">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-200 px-5 py-3.5 dark:border-slate-800">
          <div className="flex items-center gap-2.5">
            <Sparkles className="h-4 w-4 text-[var(--accent)]" />
            <div>
              <h2 className="font-display text-base font-semibold text-slate-900 dark:text-white">
                Arbeitsblatt-Werkstatt ({TOOL_LIST.length} Tools)
              </h2>
              <p className="text-xs text-slate-500">
                Rätsel, Mathe-Generatoren, Sprach-Hilfen, Struktur-Vorlagen &amp; Reflexion — direkt auf Seite {activePage} einfügen.
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800"
            aria-label="Schließen"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Body: Left Categorized List + Right Configurator */}
        <div className="flex min-h-0 flex-1 flex-col md:flex-row">
          {/* Left Sidebar */}
          <aside className="flex w-full shrink-0 flex-col border-b border-slate-200 bg-slate-50/60 md:w-72 md:border-r md:border-b-0 dark:border-slate-800 dark:bg-slate-900/40">
            <div className="border-b border-slate-200 p-3 dark:border-slate-800">
              <div className="flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 dark:border-slate-700 dark:bg-slate-900">
                <Search className="h-3.5 w-3.5 text-slate-400" />
                <input
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Tool suchen…"
                  className="w-full bg-transparent text-xs outline-none dark:text-white"
                />
              </div>
            </div>
            <div className="flex-1 space-y-4 overflow-y-auto p-3">
              {CATEGORIES.map((cat) => {
                const items = filteredTools.filter((t) => t.category === cat);
                if (items.length === 0) return null;
                return (
                  <div key={cat}>
                    <div className="mb-1.5 px-2 text-[11px] font-semibold text-slate-500">
                      {cat} ({items.length})
                    </div>
                    <div className="space-y-0.5">
                      {items.map((tool) => {
                        const Icon = tool.icon;
                        const active = tool.id === activeTool;
                        return (
                          <button
                            key={tool.id}
                            onClick={() => setActiveTool(tool.id)}
                            className={`flex w-full items-center gap-2.5 rounded-lg px-2.5 py-2 text-left text-xs transition-colors ${
                              active
                                ? 'bg-[var(--accent)] text-white'
                                : 'text-slate-700 hover:bg-slate-200/70 dark:text-slate-200 dark:hover:bg-slate-800'
                            }`}
                          >
                            <Icon className="h-3.5 w-3.5 shrink-0" />
                            <div className="min-w-0 flex-1">
                              <div className="truncate font-medium">
                                {tool.label}
                                {tool.isNew && !active && (
                                  <span className="ml-1.5 text-[10px] font-semibold text-[var(--accent)]">neu</span>
                                )}
                              </div>
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </div>
          </aside>

          {/* Right Configurator */}
          <div className="flex min-w-0 flex-1 flex-col">
            <div className="flex-1 space-y-4 overflow-y-auto p-6 text-xs">
              <div>
                <div className="text-[11px] font-medium text-slate-500">{activeMeta.category}</div>
                <h3 className="font-display text-lg font-bold text-slate-900 dark:text-white">
                  {activeMeta.label}
                </h3>
                <p className="text-slate-500">{activeMeta.hint}</p>
              </div>

              {activeTool === 'syllables' && (
                <>
                  <div>
                    <label className="mb-1 block font-medium">Lesetext eingeben</label>
                    <textarea rows={3} value={syllableInput} onChange={(e) => setSyllableInput(e.target.value)} className="w-full rounded-lg border border-slate-200 px-3 py-2 dark:border-slate-700 dark:bg-slate-900" />
                  </div>
                  <div className="rounded-xl border border-sky-200 bg-sky-50/70 p-4 text-sm leading-relaxed text-slate-900 dark:border-sky-900 dark:bg-sky-950/30 dark:text-slate-100">
                    <div className="mb-1 text-[11px] font-semibold text-sky-700 dark:text-sky-300">Vorschau mit Silbenpunkten:</div>
                    {syllablePreview}
                  </div>
                </>
              )}

              {activeTool === 'sentenceBuilder' && (
                <div>
                  <label className="mb-1 block font-medium">Richtiger Ziel-Satz (wird automatisch gemischt)</label>
                  <textarea rows={3} value={sentenceInput} onChange={(e) => setSentenceInput(e.target.value)} className="w-full rounded-lg border border-slate-200 px-3 py-2 dark:border-slate-700 dark:bg-slate-900" />
                </div>
              )}

              {activeTool === 'readingComp' && (
                <>
                  <div>
                    <label className="mb-1 block font-medium">Überschrift</label>
                    <input value={readingTitle} onChange={(e) => setReadingTitle(e.target.value)} className="w-full rounded-lg border border-slate-200 px-3 py-1.5 dark:border-slate-700 dark:bg-slate-900" />
                  </div>
                  <div>
                    <label className="mb-1 block font-medium">Kurzer Lesetext</label>
                    <textarea rows={3} value={readingText} onChange={(e) => setReadingText(e.target.value)} className="w-full rounded-lg border border-slate-200 px-3 py-2 dark:border-slate-700 dark:bg-slate-900" />
                  </div>
                  <div>
                    <label className="mb-1 block font-medium">Fragen zum Text (eine pro Zeile)</label>
                    <textarea rows={3} value={readingQuestions} onChange={(e) => setReadingQuestions(e.target.value)} className="w-full rounded-lg border border-slate-200 px-3 py-2 dark:border-slate-700 dark:bg-slate-900" />
                  </div>
                </>
              )}

              {activeTool === 'wordTypes' && (
                <div>
                  <label className="mb-1 block font-medium">Wörter zum Sortieren (kommagetrennt)</label>
                  <textarea rows={3} value={wordTypesInput} onChange={(e) => setWordTypesInput(e.target.value)} className="w-full rounded-lg border border-slate-200 px-3 py-2 dark:border-slate-700 dark:bg-slate-900" />
                </div>
              )}

              {activeTool === 'orthoCloze' && (
                <>
                  <div>
                    <label className="mb-1 block font-medium">Schwerpunkt</label>
                    <div className="grid grid-cols-4 gap-1.5">
                      {[
                        { id: 'all', label: 'Gemischt' },
                        { id: 'ie_i', label: 'ie / i' },
                        { id: 's_ss', label: 'ss / ß' },
                        { id: 'dt', label: 'd / t Ende' },
                      ].map((f) => (
                        <button key={f.id} onClick={() => setOrthoFocus(f.id as typeof orthoFocus)} className={`rounded-lg py-1.5 font-medium ${orthoFocus === f.id ? 'bg-[var(--accent)] text-white' : 'border border-slate-200 dark:border-slate-700'}`}>
                          {f.label}
                        </button>
                      ))}
                    </div>
                  </div>
                  <div>
                    <label className="mb-1 block font-medium">Ausgangstext</label>
                    <textarea rows={3} value={orthoText} onChange={(e) => setOrthoText(e.target.value)} className="w-full rounded-lg border border-slate-200 px-3 py-2 dark:border-slate-700 dark:bg-slate-900" />
                  </div>
                  <div className="rounded-xl border border-slate-200 bg-slate-50 p-3 dark:border-slate-800 dark:bg-slate-900">
                    <div className="font-semibold">Vorschau ({orthoPreview.answers.length} Lücken):</div>
                    <p className="mt-1">{orthoPreview.cloze}</p>
                  </div>
                </>
              )}

              {activeTool === 'errorText' && (
                <>
                  <textarea rows={3} value={errorSource} onChange={(e) => setErrorSource(e.target.value)} className="w-full rounded-lg border border-slate-200 px-3 py-2 dark:border-slate-700 dark:bg-slate-900" />
                  <div>
                    <label className="mb-1 flex justify-between font-medium"><span>Max. Fehleranzahl</span><span className="font-mono-tabular">{errorCount}</span></label>
                    <input type="range" min={1} max={10} value={errorCount} onChange={(e) => setErrorCount(Number(e.target.value))} className="w-full accent-[var(--accent)]" />
                  </div>
                  <div className="rounded-xl border border-amber-200 bg-amber-50 p-3 text-slate-900 dark:border-amber-900/40 dark:bg-amber-950/30 dark:text-slate-100">
                    <div className="font-semibold">Vorschau ({errorPreview.changes.length} Fehler eingebaut):</div>
                    <p className="mt-1">{errorPreview.text}</p>
                  </div>
                </>
              )}

              {activeTool === 'vocabTest' && (
                <>
                  <textarea rows={5} value={vocabInput} onChange={(e) => setVocabInput(e.target.value)} className="font-mono w-full rounded-lg border border-slate-200 px-3 py-2 dark:border-slate-700 dark:bg-slate-900" />
                  <div className="flex flex-wrap gap-5">
                    <label className="flex items-center gap-2"><input type="checkbox" checked={vocabShuffle} onChange={(e) => setVocabShuffle(e.target.checked)} className="h-4 w-4 accent-[var(--accent)]" /> Mischen</label>
                    <label className="flex items-center gap-2"><input type="checkbox" checked={vocabHideRight} onChange={(e) => setVocabHideRight(e.target.checked)} className="h-4 w-4 accent-[var(--accent)]" /> Rechte Spalte abfragen</label>
                  </div>
                </>
              )}

              {activeTool === 'anagram' && (
                <>
                  <textarea rows={3} value={anagramInput} onChange={(e) => setAnagramInput(e.target.value)} className="w-full rounded-lg border border-slate-200 px-3 py-2 dark:border-slate-700 dark:bg-slate-900" />
                  <label className="flex items-center gap-2"><input type="checkbox" checked={anagramHint} onChange={(e) => setAnagramHint(e.target.checked)} className="h-4 w-4 accent-[var(--accent)]" /> Aufgabenstellung einblenden</label>
                </>
              )}

              {activeTool === 'mentalMath' && (
                <div className="space-y-4">
                  <div>
                    <label className="mb-1 block font-medium">Rechenart</label>
                    <div className="grid grid-cols-5 gap-1.5">
                      {[
                        { id: 'mix', label: 'Gemischt' },
                        { id: 'add', label: 'Plus (+)' },
                        { id: 'sub', label: 'Minus (−)' },
                        { id: 'mul', label: 'Mal (·)' },
                        { id: 'div', label: 'Geteilt (:)' },
                      ].map((o) => (
                        <button key={o.id} onClick={() => setMmOp(o.id as typeof mmOp)} className={`rounded-lg py-1.5 font-medium ${mmOp === o.id ? 'bg-[var(--accent)] text-white' : 'border border-slate-200 dark:border-slate-700'}`}>
                          {o.label}
                        </button>
                      ))}
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="mb-1 block font-medium">Zahlenraum</label>
                      <select value={mmMax} onChange={(e) => setMmMax(Number(e.target.value))} className="w-full rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 dark:border-slate-700 dark:bg-slate-900">
                        <option value={20}>Bis 20</option>
                        <option value={100}>Bis 100</option>
                        <option value={1000}>Bis 1 000</option>
                      </select>
                    </div>
                    <div>
                      <label className="mb-1 block font-medium">Anzahl Aufgaben</label>
                      <select value={mmCount} onChange={(e) => setMmCount(Number(e.target.value))} className="w-full rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 dark:border-slate-700 dark:bg-slate-900">
                        {[6, 8, 10, 12, 16, 20].map((n) => <option key={n} value={n}>{n} Aufgaben</option>)}
                      </select>
                    </div>
                  </div>
                </div>
              )}

              {activeTool === 'mathPyramid' && (
                <>
                  <div className="flex flex-wrap items-center gap-3">
                    <button onClick={() => setPyrRows(3)} className={`rounded-lg px-3 py-1.5 font-medium ${pyrRows === 3 ? 'bg-[var(--accent)] text-white' : 'border border-slate-200 dark:border-slate-700'}`}>3 Reihen</button>
                    <button onClick={() => setPyrRows(4)} className={`rounded-lg px-3 py-1.5 font-medium ${pyrRows === 4 ? 'bg-[var(--accent)] text-white' : 'border border-slate-200 dark:border-slate-700'}`}>4 Reihen</button>
                    <input value={pyrBase} onChange={(e) => setPyrBase(e.target.value)} placeholder="4, 7, 3, 6" className="w-40 rounded-lg border border-slate-200 px-3 py-1.5 dark:border-slate-700 dark:bg-slate-900" />
                    <button onClick={() => setPyrBase(Array.from({ length: pyrRows }, () => Math.floor(Math.random() * 12) + 2).join(', '))} className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-3 py-1.5 hover:bg-slate-50 dark:border-slate-700">
                      <RefreshCw className="h-3.5 w-3.5" /> Zufall
                    </button>
                  </div>
                  <div className="flex justify-center rounded-xl border border-slate-200 bg-white p-4">
                    <img src={svgToDataUrl(pyramidPreview.svg)} alt="Rechenpyramide" className="max-h-56 w-auto" />
                  </div>
                </>
              )}

              {activeTool === 'unitConvert' && (
                <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                  {[
                    { id: 'length', label: 'Längen (mm–km)' },
                    { id: 'mass', label: 'Gewichte (g–t)' },
                    { id: 'time', label: 'Zeiten (s–Wochen)' },
                    { id: 'money', label: 'Geld (ct–€)' },
                  ].map((u) => (
                    <button key={u.id} onClick={() => setUnitKind(u.id as typeof unitKind)} className={`rounded-lg py-2.5 font-medium ${unitKind === u.id ? 'bg-[var(--accent)] text-white' : 'border border-slate-200 dark:border-slate-700'}`}>
                      {u.label}
                    </button>
                  ))}
                </div>
              )}

              {activeTool === 'fracPctTable' && (
                <p className="rounded-xl border border-slate-200 bg-slate-50 p-4 text-slate-700 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300">
                  Erzeugt eine druckfertige Lücken-Tabelle mit den 6 wichtigsten Werten (1/2, 1/4, 3/4, 1/5, 1/10, 4/5) zum Umrechnen zwischen Bruch, Dezimalzahl und Prozent — inklusive automatischer Lösung.
                </p>
              )}

              {activeTool === 'numberSequence' && (
                <p className="rounded-xl border border-slate-200 bg-slate-50 p-4 text-slate-700 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300">
                  Erzeugt 5 abwechslungsreiche Zahlenreihen (Addition, Subtraktion, Verdopplung, Quadratzahlen und Fibonacci-Prinzip) zum Fortsetzen inklusive vollständiger Lösung.
                </p>
              )}

              {activeTool === 'crossword' && (
                <>
                  <textarea rows={4} value={cwEntries} onChange={(e) => setCwEntries(e.target.value)} placeholder="BEGRIFF = Hinweis" className="font-mono w-full rounded-lg border border-slate-200 px-3 py-2 dark:border-slate-700 dark:bg-slate-900" />
                  <label className="flex items-center gap-2"><input type="checkbox" checked={cwShowSol} onChange={(e) => setCwShowSol(e.target.checked)} className="h-4 w-4 accent-[var(--accent)]" /> Lösungsbuchstaben in Vorschau zeigen</label>
                  <div className="flex justify-center overflow-auto rounded-xl border border-slate-200 bg-white p-3">
                    <img src={svgToDataUrl(crosswordPreview.svg)} alt="Mini-Kreuzworträtsel" className="max-h-72 w-auto" />
                  </div>
                </>
              )}

              {activeTool === 'domino' && (
                <>
                  <textarea rows={4} value={dominoInput} onChange={(e) => setDominoInput(e.target.value)} className="font-mono w-full rounded-lg border border-slate-200 px-3 py-2 dark:border-slate-700 dark:bg-slate-900" />
                  <div className="flex justify-center rounded-xl border border-slate-200 bg-white p-3">
                    <img src={svgToDataUrl(dominoPreviewSvg)} alt="Domino" className="max-h-56 w-auto" />
                  </div>
                </>
              )}

              {activeTool === 'memoryCards' && (
                <textarea rows={5} value={memoryInput} onChange={(e) => setMemoryInput(e.target.value)} placeholder="Begriff = Partnerkarte (je Zeile ein Paar)" className="font-mono w-full rounded-lg border border-slate-200 px-3 py-2 dark:border-slate-700 dark:bg-slate-900" />
              )}

              {activeTool === 'bingo' && (
                <>
                  <div className="flex flex-wrap gap-3">
                    <input value={bingoTitle} onChange={(e) => setBingoTitle(e.target.value)} className="flex-1 rounded-lg border border-slate-200 px-3 py-1.5 dark:border-slate-700 dark:bg-slate-900" />
                    <button onClick={() => setBingoSize(3)} className={`rounded-lg px-3 py-1.5 font-medium ${bingoSize === 3 ? 'bg-[var(--accent)] text-white' : 'border border-slate-200 dark:border-slate-700'}`}>3×3</button>
                    <button onClick={() => setBingoSize(4)} className={`rounded-lg px-3 py-1.5 font-medium ${bingoSize === 4 ? 'bg-[var(--accent)] text-white' : 'border border-slate-200 dark:border-slate-700'}`}>4×4</button>
                  </div>
                  <textarea rows={3} value={bingoWords} onChange={(e) => setBingoWords(e.target.value)} className="w-full rounded-lg border border-slate-200 px-3 py-2 dark:border-slate-700 dark:bg-slate-900" />
                </>
              )}

              {activeTool === 'wordSearch' && (
                <>
                  <textarea rows={3} value={wsWordsInput} onChange={(e) => setWsWordsInput(e.target.value)} className="w-full rounded-lg border border-slate-200 px-3 py-2 dark:border-slate-700 dark:bg-slate-900" />
                  <div>
                    <label className="mb-1 flex justify-between font-medium"><span>Gittergröße</span><span className="font-mono-tabular">{wsSize} × {wsSize}</span></label>
                    <input type="range" min={8} max={16} value={wsSize} onChange={(e) => setWsSize(Number(e.target.value))} className="w-full accent-[var(--accent)]" />
                  </div>
                </>
              )}

              {activeTool === 'mindmap' && (
                <>
                  <input value={mindmapCenter} onChange={(e) => setMindmapCenter(e.target.value)} placeholder="Zentralbegriff" className="w-full rounded-lg border border-slate-200 px-3 py-1.5 dark:border-slate-700 dark:bg-slate-900" />
                  <textarea rows={3} value={mindmapBranches} onChange={(e) => setMindmapBranches(e.target.value)} placeholder="Äste kommagetrennt" className="w-full rounded-lg border border-slate-200 px-3 py-2 dark:border-slate-700 dark:bg-slate-900" />
                </>
              )}

              {activeTool === 'vennDiagram' && (
                <div className="grid grid-cols-2 gap-3">
                  <input value={vennLeft} onChange={(e) => setVennLeft(e.target.value)} placeholder="Linkes Thema" className="rounded-lg border border-slate-200 px-3 py-2 dark:border-slate-700 dark:bg-slate-900" />
                  <input value={vennRight} onChange={(e) => setVennRight(e.target.value)} placeholder="Rechtes Thema" className="rounded-lg border border-slate-200 px-3 py-2 dark:border-slate-700 dark:bg-slate-900" />
                </div>
              )}

              {activeTool === 'proContra' && (
                <>
                  <input value={proContraTitle} onChange={(e) => setProContraTitle(e.target.value)} placeholder="Streitfrage" className="w-full rounded-lg border border-slate-200 px-3 py-1.5 dark:border-slate-700 dark:bg-slate-900" />
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="mb-1 block font-medium text-emerald-700">Pro-Argumente (optional)</label>
                      <textarea rows={3} value={proInput} onChange={(e) => setProInput(e.target.value)} className="w-full rounded-lg border border-slate-200 px-3 py-2 dark:border-slate-700 dark:bg-slate-900" />
                    </div>
                    <div>
                      <label className="mb-1 block font-medium text-rose-700">Contra-Argumente (optional)</label>
                      <textarea rows={3} value={contraInput} onChange={(e) => setContraInput(e.target.value)} className="w-full rounded-lg border border-slate-200 px-3 py-2 dark:border-slate-700 dark:bg-slate-900" />
                    </div>
                  </div>
                </>
              )}

              {activeTool === 'profileCard' && (
                <>
                  <input value={profileTitle} onChange={(e) => setProfileTitle(e.target.value)} className="w-full rounded-lg border border-slate-200 px-3 py-1.5 dark:border-slate-700 dark:bg-slate-900" />
                  <textarea rows={5} value={profileFieldsText} onChange={(e) => setProfileFieldsText(e.target.value)} className="w-full rounded-lg border border-slate-200 px-3 py-2 dark:border-slate-700 dark:bg-slate-900" />
                </>
              )}

              {activeTool === 'timeline' && (
                <>
                  <input value={timelineTitle} onChange={(e) => setTimelineTitle(e.target.value)} className="w-full rounded-lg border border-slate-200 px-3 py-1.5 dark:border-slate-700 dark:bg-slate-900" />
                  <textarea rows={4} value={timelineStepsText} onChange={(e) => setTimelineStepsText(e.target.value)} placeholder="Jahr/Schritt = Beschreibung" className="w-full rounded-lg border border-slate-200 px-3 py-2 dark:border-slate-700 dark:bg-slate-900" />
                </>
              )}

              {activeTool === 'exitTicket' && (
                <input value={exitTitle} onChange={(e) => setExitTitle(e.target.value)} className="w-full rounded-lg border border-slate-200 px-3 py-2 dark:border-slate-700 dark:bg-slate-900" />
              )}

              {activeTool === 'qrLinkBox' && (
                <>
                  <input value={qrTitle} onChange={(e) => setQrTitle(e.target.value)} placeholder="Überschrift" className="w-full rounded-lg border border-slate-200 px-3 py-1.5 dark:border-slate-700 dark:bg-slate-900" />
                  <input value={qrUrl} onChange={(e) => setQrUrl(e.target.value)} placeholder="https://…" className="w-full rounded-lg border border-slate-200 px-3 py-1.5 dark:border-slate-700 dark:bg-slate-900" />
                  <textarea rows={2} value={qrNote} onChange={(e) => setQrNote(e.target.value)} placeholder="Kurzer Hinweis" className="w-full rounded-lg border border-slate-200 px-3 py-2 dark:border-slate-700 dark:bg-slate-900" />
                </>
              )}

              {activeTool === 'hintCard' && (
                <>
                  <div className="grid grid-cols-3 gap-2">
                    {(['Leicht', 'Mittel', 'Anspruchsvoll'] as const).map((lv) => (
                      <button key={lv} onClick={() => setHintLevel(lv)} className={`rounded-lg py-2 font-semibold ${hintLevel === lv ? 'bg-[var(--accent)] text-white' : 'border border-slate-200 dark:border-slate-700'}`}>
                        {lv === 'Leicht' ? '★☆☆ Leicht' : lv === 'Mittel' ? '★★☆ Mittel' : '★★★ Schwer'}
                      </button>
                    ))}
                  </div>
                  <input value={hintTitle} onChange={(e) => setHintTitle(e.target.value)} className="w-full rounded-lg border border-slate-200 px-3 py-1.5 dark:border-slate-700 dark:bg-slate-900" />
                  <textarea rows={3} value={hintBody} onChange={(e) => setHintBody(e.target.value)} className="w-full rounded-lg border border-slate-200 px-3 py-2 dark:border-slate-700 dark:bg-slate-900" />
                </>
              )}

              {activeTool === 'selfCheck' && (
                <>
                  <input value={selfCheckTitle} onChange={(e) => setSelfCheckTitle(e.target.value)} className="w-full rounded-lg border border-slate-200 px-3 py-1.5 dark:border-slate-700 dark:bg-slate-900" />
                  <textarea rows={4} value={selfCheckItems} onChange={(e) => setSelfCheckItems(e.target.value)} className="w-full rounded-lg border border-slate-200 px-3 py-2 dark:border-slate-700 dark:bg-slate-900" />
                </>
              )}

              {activeTool === 'parentSign' && (
                <input value={signText} onChange={(e) => setSignText(e.target.value)} className="w-full rounded-lg border border-slate-200 px-3 py-2 dark:border-slate-700 dark:bg-slate-900" />
              )}

              {activeExtraMeta && (
                <div className="space-y-4">
                  <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 text-slate-700 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300">
                    {activeExtraMeta.previewNote}
                  </div>
                  {activeExtraMeta.inputLabel && (
                    <div>
                      <label className="mb-1 block font-medium text-slate-700 dark:text-slate-200">
                        {activeExtraMeta.inputLabel}
                      </label>
                      {(activeExtraMeta.inputRows || 1) > 1 ? (
                        <textarea
                          rows={activeExtraMeta.inputRows}
                          value={extraInputs[activeExtraMeta.id] ?? ''}
                          onChange={(e) =>
                            setExtraInputs((p) => ({ ...p, [activeExtraMeta.id]: e.target.value }))
                          }
                          className="w-full rounded-lg border border-slate-200 px-3 py-2 dark:border-slate-700 dark:bg-slate-900"
                        />
                      ) : (
                        <input
                          value={extraInputs[activeExtraMeta.id] ?? ''}
                          onChange={(e) =>
                            setExtraInputs((p) => ({ ...p, [activeExtraMeta.id]: e.target.value }))
                          }
                          className="w-full rounded-lg border border-slate-200 px-3 py-2 dark:border-slate-700 dark:bg-slate-900"
                        />
                      )}
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Action Footer */}
            <div className="flex items-center justify-between border-t border-slate-200 bg-slate-50/70 px-6 py-3 dark:border-slate-800 dark:bg-slate-900/40">
              <span className="text-xs text-slate-500">
                Wird editierbar auf Seite {activePage} eingefügt.
              </span>
              <button
                onClick={handleInsertActive}
                className="inline-flex items-center gap-1.5 rounded-xl bg-[var(--accent)] px-5 py-2 text-xs font-semibold text-white hover:bg-[var(--accent-hover)]"
              >
                <Plus className="h-4 w-4" /> Ins Arbeitsblatt einfügen
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
