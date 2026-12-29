import React, { useEffect, useMemo, useRef, useState } from 'react';
import { X, Plus, Trash2, Upload, Sparkles } from 'lucide-react';
import { MediaItem, WorksheetElement, WorksheetElementType, WorksheetLabelPoint } from '../types/studio';
import { uid } from '../services/storage';
import { ClozeTextBuilder } from './ClozeTextBuilder';
import { WorksheetElementRenderer } from './WorksheetElementRenderer';

import { buildMiniCrosswordSvg } from '../data/worksheetToolGenerators';

interface WorksheetTaskGeneratorModalProps {
  open: boolean;
  onClose: () => void;
  nextTaskNumber: number;
  activePage: number;
  suggestedY: number;
  pageWidth: number;
  media: MediaItem[];
  onInsertElement: (el: WorksheetElement) => void;
}

type GeneratorPresetKey =
  | WorksheetElementType
  | 'defineTerms'
  | 'analyzeText'
  | 'labelDiagram'
  | 'crossword'
  | 'errorHunt'
  | 'customTask';

const GENERATOR_TYPES: {
  id: GeneratorPresetKey;
  type: WorksheetElementType;
  label: string;
  hint: string;
}[] = [
  { id: 'multipleChoice', type: 'multipleChoice', label: 'Multiple Choice', hint: 'Einfach- oder Mehrfachauswahl mit Lösung' },
  { id: 'trueFalse', type: 'trueFalse', label: 'Richtig oder Falsch', hint: 'Aussagenliste zum Ankreuzen' },
  { id: 'fillBlank', type: 'fillBlank', label: 'Lückentext', hint: 'Wortkasten + Lücken per Klick' },
  { id: 'matching', type: 'matching', label: 'Zuordnungsaufgabe', hint: 'Begriffe & Definitionen verknüpfen' },
  { id: 'defineTerms', type: 'freeAnswer', label: 'Begriffe erklären', hint: 'Fachbegriffe in eigenen Worten definieren' },
  { id: 'table', type: 'table', label: 'Tabelle ausfüllen', hint: 'Ausfüll- oder Auswertungstabelle' },
  { id: 'analyzeText', type: 'freeAnswer', label: 'Texte analysieren', hint: 'Quellentext + Leitfragen & Linien' },
  { id: 'calcBox', type: 'calcBox', label: 'Rechenaufgaben', hint: 'Mathe-/Sachrechnen mit Kästchen/Formel' },
  { id: 'wordProblem', type: 'wordProblem', label: 'Textaufgaben', hint: 'Sachtext + Formel + Antwortlinien' },
  { id: 'labelDiagram', type: 'labeling', label: 'Schaubilder beschriften', hint: 'Grafik/Schema mit Nummernpunkten' },
  { id: 'labeling', type: 'labeling', label: 'Bilder beschriften', hint: 'Bild mit Nummernpunkten beschriften' },
  { id: 'ordering', type: 'ordering', label: 'Reihenfolgen sortieren', hint: 'Schritte gemischt darstellen & ordnen' },
  { id: 'mindmap', type: 'mindmap', label: 'Mindmaps vervollständigen', hint: 'Zentralbegriff + Äste zum Ausfüllen' },
  { id: 'crossword', type: 'image', label: 'Kreuzworträtsel', hint: 'Automatisches SVG-Rätsel mit Hinweisen' },
  { id: 'wordSearch', type: 'wordSearch', label: 'Wortsuchrätsel', hint: 'Suchsel mit eigenen Begriffen' },
  { id: 'errorHunt', type: 'taskBox', label: 'Fehlersuche', hint: 'Fehler im Text finden & korrigieren' },
  { id: 'sentenceBuilder', type: 'sentenceBuilder', label: 'Satzbau-Aufgaben', hint: 'Satzbausteine zum Zusammensetzen' },
  { id: 'chart', type: 'chart', label: 'Diagramme auswerten', hint: 'Balkendiagramm mit eigenen Werten' },
  { id: 'freeAnswer', type: 'freeAnswer', label: 'Freie Schreibaufgaben', hint: 'Offene Frage mit Schreiblinien' },
  { id: 'customTask', type: 'taskBox', label: 'Eigene Aufgabe erstellen', hint: 'Frei gestaltbarer Aufgabenrahmen' },
  { id: 'image', type: 'image', label: 'Bild mit Aufgabe', hint: 'Abbildung + Arbeitsauftrag' },
  { id: 'vocabList', type: 'vocabList', label: 'Vokabelaufgabe', hint: 'Begriff- und Übersetzungstabelle' },
];

export const WorksheetTaskGeneratorModal: React.FC<WorksheetTaskGeneratorModalProps> = ({
  open,
  onClose,
  nextTaskNumber,
  activePage,
  suggestedY,
  pageWidth,
  media,
  onInsertElement,
}) => {
  const [activePreset, setActivePreset] = useState<GeneratorPresetKey>('multipleChoice');
  const [taskType, setTaskType] = useState<WorksheetElementType>('multipleChoice');
  const [title, setTitle] = useState('Aufgabe');
  const [content, setContent] = useState('Wähle die richtige Antwort aus.');
  const [taskNumber, setTaskNumber] = useState(nextTaskNumber);
  const [points, setPoints] = useState(4);
  const [difficulty, setDifficulty] = useState<'Leicht' | 'Mittel' | 'Anspruchsvoll'>('Mittel');
  const [solutionText, setSolutionText] = useState('');
  const [latex, setLatex] = useState('');
  const [lineCount, setLineCount] = useState(4);

  // Type-specific fields
  const [optionsText, setOptionsText] = useState('Antwort A\nAntwort B\nAntwort C\nAntwort D');
  const [correctIndex, setCorrectIndex] = useState(0);
  const [multiSelect, setMultiSelect] = useState(false);

  const [clozeWords, setClozeWords] = useState<string[]>(['Energie', 'Sonne']);
  const [clozeText, setClozeText] = useState('Pflanzen nutzen [[1:Energie]] der [[2:Sonne]], um Zucker herzustellen.');
  const [showWordBank, setShowWordBank] = useState(true);
  const [shuffleWordBank, setShuffleWordBank] = useState(true);

  const [trueFalseItems, setTrueFalseItems] = useState<{ statement: string; isTrue: boolean }[]>([
    { statement: 'Die erste Aussage ist fachlich korrekt.', isTrue: true },
    { statement: 'Die zweite Aussage enthält einen Fehler.', isTrue: false },
  ]);

  const [matchingPairs, setMatchingPairs] = useState<{ left: string; right: string }[]>([
    { left: 'Begriff 1', right: 'Erklärung 1' },
    { left: 'Begriff 2', right: 'Erklärung 2' },
    { left: 'Begriff 3', right: 'Erklärung 3' },
  ]);

  const [orderingItems, setOrderingItems] = useState<string[]>([
    'Erster Schritt im Ablauf',
    'Zweiter Schritt im Ablauf',
    'Dritter Schritt im Ablauf',
  ]);

  const [sentenceTarget, setSentenceTarget] = useState('Am Montag schreiben wir eine Klassenarbeit.');
  const [labelingImageUrl, setLabelingImageUrl] = useState('');
  const [labelingPoints, setLabelingPoints] = useState<WorksheetLabelPoint[]>([
    { id: uid('lp'), num: 1, xPct: 30, yPct: 35, answer: 'Begriff 1' },
    { id: uid('lp'), num: 2, xPct: 68, yPct: 55, answer: 'Begriff 2' },
  ]);
  const [vocabPairs, setVocabPairs] = useState<{ term: string; translation: string }[]>([
    { term: 'environment', translation: 'Umwelt' },
    { term: 'discover', translation: 'entdecken' },
  ]);
  const [tableCsv, setTableCsv] = useState('Merkmal;Beispiel;Begründung\nPunkt 1;;\nPunkt 2;;');
  const [mindmapCenter, setMindmapCenter] = useState('Hauptthema');
  const [mindmapBranchesText, setMindmapBranchesText] = useState('Ursachen\nMerkmale\nBeispiele\nFolgen');
  const [wordSearchText, setWordSearchText] = useState('SONNE\nMONAT\nSTERN\nPLANET\nWOLKE');
  const [crosswordText, setCrosswordText] = useState('SONNE;Unser nächster Stern\nMOND;Begleiter der Erde\nERDE;Unser Heimatplanet\nSTERN;Leuchtet nachts am Himmel');
  const [chartDataText, setChartDataText] = useState('Montag;12\nDienstag;18\nMittwoch;9\nDonnerstag;22');

  const fileRef = useRef<HTMLInputElement | null>(null);

  const shuffledWordsForSentence = useMemo(() => {
    const tokens = sentenceTarget.trim().split(/\s+/).filter(Boolean);
    return [...tokens].sort((a, b) => a.localeCompare(b));
  }, [sentenceTarget]);

  useEffect(() => {
    if (open) {
      setTaskNumber(nextTaskNumber);
    }
  }, [open, nextTaskNumber]);

  if (!open) return null;

  const selectType = (presetId: GeneratorPresetKey, t: WorksheetElementType) => {
    setActivePreset(presetId);
    setTaskType(t);
    if (presetId === 'defineTerms') {
      setTitle('Begriffe erklären');
      setContent('Erkläre folgende Fachbegriffe kurz und verständlich in eigenen Worten:\n1. Begriff A: \n2. Begriff B: \n3. Begriff C: ');
      setLineCount(5);
      setSolutionText('Fachlich korrekte Definitionen zu Begriff A, B und C.');
    } else if (presetId === 'analyzeText') {
      setTitle('Texte analysieren');
      setContent('Lies den Text genau. 1) Fasse die Kernaussage in 2 Sätzen zusammen. 2) Unterstreiche drei wichtige Fachbegriffe. 3) Notiere deine Meinung:');
      setLineCount(6);
      setSolutionText('Kernaussage treffen, Fachbegriffe markieren, begründete Stellungnahme.');
    } else if (presetId === 'labelDiagram') {
      setTitle('Schaubild beschriften');
      setContent('Beschrifte alle nummerierten Teile des Schaubilds mit den richtigen Fachbegriffen:');
      setLabelingImageUrl(
        `data:image/svg+xml;utf8,${encodeURIComponent(
          `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 420 220"><rect x="8" y="8" width="404" height="204" rx="12" fill="#f8fafc" stroke="#94a3b8" stroke-width="2"/><circle cx="150" cy="110" r="56" fill="#dbeafe" stroke="#2563eb" stroke-width="3"/><rect x="245" y="70" width="110" height="80" rx="8" fill="#dcfce7" stroke="#059669" stroke-width="3"/><line x1="206" y1="110" x2="245" y2="110" stroke="#334155" stroke-width="3"/></svg>`
        )}`
      );
      setLabelingPoints([
        { id: uid('lp'), num: 1, xPct: 36, yPct: 50, answer: 'Teil 1' },
        { id: uid('lp'), num: 2, xPct: 71, yPct: 50, answer: 'Teil 2' },
      ]);
    } else if (presetId === 'crossword') {
      setTitle('Kreuzworträtsel');
      setContent('Löse das Kreuzworträtsel mithilfe der Hinweise:');
    } else if (presetId === 'errorHunt') {
      setTitle('Fehlersuche');
      setContent('In diesem Text haben sich 4 Fehler eingeschlichen. Finde sie, streiche sie an und schreibe die richtige Form darunter:\n„Gestern haben wir im Untericht über die planenten geredet. die erde dreht sich um die Sone.“');
      setSolutionText('Unterricht · Planeten · Die Erde · Sonne');
      setLineCount(3);
    } else if (presetId === 'customTask') {
      setTitle('Eigene Aufgabe');
      setContent('Trage hier deine individuelle Aufgabenstellung ein:');
      setSolutionText('');
    } else if (t === 'multipleChoice') {
      setTitle('Multiple Choice');
      setContent('Kreuze die richtige Aussage an:');
    } else if (t === 'fillBlank') {
      setTitle('Lückentext');
    } else if (t === 'trueFalse') {
      setTitle('Wahr oder Falsch?');
      setContent('Entscheide bei jeder Aussage:');
    } else if (t === 'calcBox') {
      setTitle('Rechenaufgabe');
      setContent('Löse die Gleichung Schritt für Schritt:');
      setLatex('3x + 5 = 20');
      setSolutionText('3x = 15 -> x = 5');
    } else if (t === 'wordProblem') {
      setTitle('Textaufgabe');
      setContent('Lies die Situation genau durch und formuliere einen Antwortsatz:');
    } else if (t === 'freeAnswer') {
      setTitle('Begründe in eigenen Worten');
      setContent('Erkläre den Zusammenhang ausführlich.');
    } else if (t === 'matching') {
      setTitle('Zuordnung');
      setContent('Verbinde die zusammengehörigen Paare:');
    } else if (t === 'ordering') {
      setTitle('Reihenfolge bestimmen');
      setContent('Bringe die Schritte in die richtige Reihenfolge (1 bis ' + orderingItems.length + '):');
    } else if (t === 'sentenceBuilder') {
      setTitle('Satzbau');
      setContent('Bilde aus den Wortbausteinen einen korrekten Satz:');
    } else if (t === 'labeling') {
      setTitle('Abbildung beschriften');
      setContent('Trage die passenden Fachbegriffe zu den Nummern ein:');
    } else if (t === 'image') {
      setTitle('Bildanalyse / Bildaufgabe');
      setContent('Beschreibe, was auf der Abbildung zu sehen ist:');
    } else if (t === 'vocabList') {
      setTitle('Vokabeln übersetzen');
      setContent('Übersetze die Begriffe:');
    } else if (t === 'table') {
      setTitle('Tabelle vervollständigen');
      setContent('');
    } else if (t === 'mindmap') {
      setTitle('Mindmap vervollständigen');
      setContent('Ergänze zu jedem Ast mindestens zwei passende Begriffe:');
    } else if (t === 'wordSearch') {
      setTitle('Wortsuchrätsel (Suchsel)');
      setContent('Finde alle versteckten Begriffe im Buchstabengitter:');
    } else if (t === 'chart') {
      setTitle('Diagramm auswerten');
      setContent('Lies die Werte ab, bestimme Maximum/Minimum und formuliere eine Aussage:');
    }
  };

  const buildElement = (): WorksheetElement => {
    const contentWidth = Math.max(420, pageWidth - 80);
    const heightMap: Partial<Record<WorksheetElementType, number>> = {
      multipleChoice: 168,
      fillBlank: 168,
      trueFalse: 165,
      calcBox: 145,
      wordProblem: 205,
      freeAnswer: 165 + Math.max(0, (lineCount - 4) * 18),
      matching: 170,
      table: 170,
      labeling: 260,
      image: activePreset === 'crossword' ? 320 : 240,
      ordering: 180,
      sentenceBuilder: 155,
      vocabList: 165,
      mindmap: 235,
      wordSearch: 255,
      chart: 220,
      taskBox: 160,
    };

    const options = optionsText.split('\n').map((s) => s.trim()).filter(Boolean);
    const crosswordEntries = crosswordText
      .split('\n')
      .map((line) => {
        const [w, ...rest] = line.split(';');
        return { word: (w || '').trim(), clue: rest.join(';').trim() };
      })
      .filter((e) => e.word.length >= 2);
    const cwBuilt = activePreset === 'crossword' ? buildMiniCrosswordSvg(crosswordEntries, false) : null;
    const cwDataUrl = cwBuilt
      ? `data:image/svg+xml;utf8,${encodeURIComponent(cwBuilt.svg)}`
      : undefined;

    const chartData =
      taskType === 'chart'
        ? chartDataText
            .split('\n')
            .map((row) => {
              const [label, val] = row.split(';');
              return { label: (label || '').trim(), value: Number(val) || 0 };
            })
            .filter((d) => d.label)
        : undefined;

    return {
      id: uid('wse'),
      type: taskType,
      page: activePage,
      x: 40,
      y: suggestedY,
      width: contentWidth,
      height: heightMap[taskType] || 165,
      title: title.trim() || undefined,
      content: taskType === 'fillBlank' ? clozeText : content,
      taskNumber,
      showTaskNumber: true,
      points,
      showPoints: true,
      difficulty,
      bgColor: 'transparent',
      borderColor: '#cbd5e1',
      borderWidth: 1,
      borderStyle: 'solid',
      borderRadius: 8,
      paddingPx: 12,
      fontSize: 12,
      fontFamily: 'DM Sans',
      options: taskType === 'multipleChoice' ? options : undefined,
      correctIndex: taskType === 'multipleChoice' ? Math.min(correctIndex, Math.max(0, options.length - 1)) : undefined,
      multiSelect: taskType === 'multipleChoice' ? multiSelect : undefined,
      clozeWords: taskType === 'fillBlank' ? clozeWords : undefined,
      showWordBank: taskType === 'fillBlank' ? showWordBank : undefined,
      shuffleWordBank: taskType === 'fillBlank' ? shuffleWordBank : undefined,
      showGapNumbers: true,
      gapStyle: 'line',
      trueFalseItems: taskType === 'trueFalse' ? trueFalseItems : undefined,
      matchingPairs: taskType === 'matching' ? matchingPairs : undefined,
      orderingItems: taskType === 'ordering' ? orderingItems.filter(Boolean) : undefined,
      sentenceWords: taskType === 'sentenceBuilder' ? shuffledWordsForSentence : undefined,
      sentenceSolution: taskType === 'sentenceBuilder' ? sentenceTarget : undefined,
      labelingPoints: taskType === 'labeling' ? labelingPoints : undefined,
      imageUrl:
        activePreset === 'crossword'
          ? cwDataUrl
          : taskType === 'labeling' || taskType === 'image'
          ? labelingImageUrl || undefined
          : undefined,
      imageFit: activePreset === 'crossword' ? 'contain' : undefined,
      vocabPairs: taskType === 'vocabList' ? vocabPairs : undefined,
      tableData: taskType === 'table' ? tableCsv.split('\n').map((r) => r.split(';')) : undefined,
      mindmapCenter: taskType === 'mindmap' ? mindmapCenter : undefined,
      mindmapBranches:
        taskType === 'mindmap'
          ? mindmapBranchesText.split('\n').map((s) => s.trim()).filter(Boolean)
          : undefined,
      wordSearchWords:
        taskType === 'wordSearch'
          ? wordSearchText.split('\n').map((s) => s.trim().toUpperCase()).filter(Boolean)
          : undefined,
      wordSearchSize: taskType === 'wordSearch' ? 10 : undefined,
      chartData,
      latex: taskType === 'wordProblem' || taskType === 'calcBox' ? latex || undefined : undefined,
      lineCount:
        taskType === 'freeAnswer' || taskType === 'wordProblem' || taskType === 'sentenceBuilder' || activePreset === 'errorHunt'
          ? lineCount
          : undefined,
      solutionText:
        activePreset === 'crossword' && cwBuilt?.solutionText
          ? cwBuilt.solutionText
          : solutionText.trim() || undefined,
    };
  };

  const previewElement = buildElement();
  const mockSheet = {
    id: 'preview',
    title: 'Vorschau',
    subject: '',
    gradeLevel: '',
    pageCount: 1,
    showPointsGlobal: true,
    elements: [previewElement],
    updatedAt: '',
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-xs">
      <div className="flex max-h-[90vh] w-full max-w-5xl flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl dark:border-slate-800 dark:bg-[#141720]">
        <div className="flex items-center justify-between border-b border-slate-200 px-6 py-4 dark:border-slate-800">
          <div className="flex items-center gap-2">
            <Sparkles className="h-4 w-4 text-[var(--accent)]" />
            <div>
              <h2 className="font-display text-base font-semibold">Aufgabengenerator</h2>
              <p className="text-xs text-slate-500">
                Strukturierte Aufgaben inkl. Punktzahl, Niveau und Musterlösung direkt einfügen
              </p>
            </div>
          </div>
          <button onClick={onClose} className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800">
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="grid flex-1 grid-cols-1 overflow-hidden lg:grid-cols-12">
          {/* Task Types Sidebar */}
          <div className="overflow-y-auto border-r border-slate-200 bg-slate-50/60 p-3 lg:col-span-3 dark:border-slate-800 dark:bg-slate-900/40">
            <div className="mb-2 text-[11px] font-semibold uppercase tracking-wide text-slate-500">
              Aufgabentyp wählen
            </div>
            <div className="space-y-1">
              {GENERATOR_TYPES.map((gt) => (
                <button
                  key={gt.id}
                  onClick={() => selectType(gt.id, gt.type)}
                  className={`w-full rounded-xl px-3 py-2 text-left transition-colors ${
                    activePreset === gt.id
                      ? 'bg-[var(--accent-soft)] text-[var(--accent)]'
                      : 'hover:bg-white dark:hover:bg-slate-800'
                  }`}
                >
                  <div className="text-xs font-semibold">{gt.label}</div>
                  <div className="text-[11px] text-slate-500">{gt.hint}</div>
                </button>
              ))}
            </div>
          </div>

          {/* Configuration Form */}
          <div className="space-y-4 overflow-y-auto p-5 lg:col-span-5">
            <div className="grid grid-cols-3 gap-2">
              <div>
                <label className="mb-1 block text-[11px] text-slate-500">Aufgaben-Nr.</label>
                <input
                  type="number"
                  min={1}
                  value={taskNumber}
                  onChange={(e) => setTaskNumber(Number(e.target.value) || 1)}
                  className="w-full rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs dark:border-slate-700 dark:bg-slate-900"
                />
              </div>
              <div>
                <label className="mb-1 block text-[11px] text-slate-500">Punkte</label>
                <input
                  type="number"
                  min={0}
                  step={0.5}
                  value={points}
                  onChange={(e) => setPoints(Number(e.target.value) || 0)}
                  className="w-full rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs dark:border-slate-700 dark:bg-slate-900"
                />
              </div>
              <div>
                <label className="mb-1 block text-[11px] text-slate-500">Schwierigkeit</label>
                <select
                  value={difficulty}
                  onChange={(e) => setDifficulty(e.target.value as 'Leicht' | 'Mittel' | 'Anspruchsvoll')}
                  className="w-full rounded-lg border border-slate-200 bg-white px-2 py-1.5 text-xs dark:border-slate-700 dark:bg-slate-900"
                >
                  <option value="Leicht">Leicht</option>
                  <option value="Mittel">Mittel</option>
                  <option value="Anspruchsvoll">Anspruchsvoll</option>
                </select>
              </div>
            </div>

            <div>
              <label className="mb-1 block text-[11px] text-slate-500">Aufgabentitel</label>
              <input
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="w-full rounded-lg border border-slate-200 px-3 py-1.5 text-xs dark:border-slate-700 dark:bg-slate-900"
              />
            </div>

            {taskType === 'fillBlank' ? (
              <ClozeTextBuilder
                text={clozeText}
                words={clozeWords}
                showWordBank={showWordBank}
                shuffleWordBank={shuffleWordBank}
                showGapNumbers
                onChange={(p) => {
                  if (p.text !== undefined) setClozeText(p.text);
                  if (p.words !== undefined) setClozeWords(p.words);
                  if (p.showWordBank !== undefined) setShowWordBank(p.showWordBank);
                  if (p.shuffleWordBank !== undefined) setShuffleWordBank(p.shuffleWordBank);
                }}
              />
            ) : (
              <div>
                <label className="mb-1 block text-[11px] text-slate-500">Arbeitsauftrag / Fragestellung</label>
                <textarea
                  rows={3}
                  value={content}
                  onChange={(e) => setContent(e.target.value)}
                  className="w-full rounded-lg border border-slate-200 px-3 py-1.5 text-xs dark:border-slate-700 dark:bg-slate-900"
                />
              </div>
            )}

            {taskType === 'multipleChoice' && (
              <div className="space-y-2 rounded-xl border border-slate-200 p-3 dark:border-slate-800">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-medium">Antwortoptionen</span>
                  <label className="flex items-center gap-1.5 text-[11px]">
                    <input
                      type="checkbox"
                      checked={multiSelect}
                      onChange={(e) => setMultiSelect(e.target.checked)}
                      className="rounded accent-[var(--accent)]"
                    />
                    Mehrfachauswahl
                  </label>
                </div>
                <textarea
                  rows={4}
                  value={optionsText}
                  onChange={(e) => setOptionsText(e.target.value)}
                  className="w-full rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs dark:border-slate-700 dark:bg-slate-900"
                />
                <div>
                  <label className="mb-1 block text-[11px] text-slate-500">Korrekte Option für Lösungsblatt</label>
                  <select
                    value={correctIndex}
                    onChange={(e) => setCorrectIndex(Number(e.target.value))}
                    className="w-full rounded-lg border border-slate-200 bg-white px-2 py-1.5 text-xs dark:border-slate-700 dark:bg-slate-900"
                  >
                    {optionsText.split('\n').filter(Boolean).map((opt, idx) => (
                      <option key={idx} value={idx}>
                        Option {idx + 1}: {opt}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            )}

            {taskType === 'trueFalse' && (
              <div className="space-y-2 rounded-xl border border-slate-200 p-3 dark:border-slate-800">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-medium">Aussagen &amp; Lösung</span>
                  <button
                    type="button"
                    onClick={() => setTrueFalseItems((p) => [...p, { statement: 'Neue Aussage', isTrue: true }])}
                    className="text-xs font-semibold text-[var(--accent)]"
                  >
                    + Aussage
                  </button>
                </div>
                {trueFalseItems.map((tf, idx) => (
                  <div key={idx} className="flex items-center gap-1.5">
                    <input
                      value={tf.statement}
                      onChange={(e) =>
                        setTrueFalseItems((p) => p.map((x, i) => (i === idx ? { ...x, statement: e.target.value } : x)))
                      }
                      className="flex-1 rounded border border-slate-200 px-2 py-1 text-xs dark:border-slate-700 dark:bg-slate-900"
                    />
                    <select
                      value={tf.isTrue ? 'true' : 'false'}
                      onChange={(e) =>
                        setTrueFalseItems((p) =>
                          p.map((x, i) => (i === idx ? { ...x, isTrue: e.target.value === 'true' } : x))
                        )
                      }
                      className="rounded border border-slate-200 bg-white px-1.5 py-1 text-xs dark:border-slate-700 dark:bg-slate-900"
                    >
                      <option value="true">Wahr</option>
                      <option value="false">Falsch</option>
                    </select>
                    <button
                      type="button"
                      onClick={() => setTrueFalseItems((p) => p.filter((_, i) => i !== idx))}
                      className="text-slate-400 hover:text-red-500"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            )}

            {taskType === 'matching' && (
              <div className="space-y-2 rounded-xl border border-slate-200 p-3 dark:border-slate-800">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-medium">Richtige Paare (Schülerblatt mischt rechts)</span>
                  <button
                    type="button"
                    onClick={() => setMatchingPairs((p) => [...p, { left: 'Begriff', right: 'Erklärung' }])}
                    className="text-xs font-semibold text-[var(--accent)]"
                  >
                    + Paar
                  </button>
                </div>
                {matchingPairs.map((pair, idx) => (
                  <div key={idx} className="flex items-center gap-1.5">
                    <input
                      value={pair.left}
                      onChange={(e) =>
                        setMatchingPairs((p) => p.map((x, i) => (i === idx ? { ...x, left: e.target.value } : x)))
                      }
                      className="w-1/2 rounded border border-slate-200 px-2 py-1 text-xs dark:border-slate-700 dark:bg-slate-900"
                    />
                    <input
                      value={pair.right}
                      onChange={(e) =>
                        setMatchingPairs((p) => p.map((x, i) => (i === idx ? { ...x, right: e.target.value } : x)))
                      }
                      className="w-1/2 rounded border border-slate-200 px-2 py-1 text-xs dark:border-slate-700 dark:bg-slate-900"
                    />
                    <button
                      type="button"
                      onClick={() => setMatchingPairs((p) => p.filter((_, i) => i !== idx))}
                      className="text-slate-400 hover:text-red-500"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            )}

            {taskType === 'ordering' && (
              <div className="space-y-2 rounded-xl border border-slate-200 p-3 dark:border-slate-800">
                <label className="block text-xs font-medium">
                  Richtige Ziel-Reihenfolge (wird auf dem Schülerblatt gemischt)
                </label>
                <textarea
                  rows={4}
                  value={orderingItems.join('\n')}
                  onChange={(e) => setOrderingItems(e.target.value.split('\n'))}
                  className="w-full rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs dark:border-slate-700 dark:bg-slate-900"
                />
              </div>
            )}

            {taskType === 'sentenceBuilder' && (
              <div className="space-y-2 rounded-xl border border-slate-200 p-3 dark:border-slate-800">
                <label className="block text-xs font-medium">Korrekter Ziel-Satz (Wörter werden automatisch gemischt)</label>
                <input
                  value={sentenceTarget}
                  onChange={(e) => setSentenceTarget(e.target.value)}
                  className="w-full rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs dark:border-slate-700 dark:bg-slate-900"
                />
              </div>
            )}

            {(taskType === 'labeling' || taskType === 'image') && (
              <div className="space-y-2 rounded-xl border border-slate-200 p-3 dark:border-slate-800">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-medium">Bild auswählen oder hochladen</span>
                  <button
                    type="button"
                    onClick={() => fileRef.current?.click()}
                    className="flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1 text-xs hover:bg-slate-50 dark:border-slate-700"
                  >
                    <Upload className="h-3 w-3" /> Datei
                  </button>
                  <input
                    ref={fileRef}
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={(e) => {
                      const f = e.target.files?.[0];
                      if (!f) return;
                      const r = new FileReader();
                      r.onload = () => setLabelingImageUrl(r.result as string);
                      r.readAsDataURL(f);
                    }}
                  />
                </div>
                {media.length > 0 && (
                  <div className="flex gap-1.5 overflow-x-auto pb-1">
                    {media.slice(0, 6).map((m) => (
                      <button
                        key={m.id}
                        type="button"
                        onClick={() => setLabelingImageUrl(m.dataUrl)}
                        className="h-12 w-16 shrink-0 overflow-hidden rounded border border-slate-200 hover:border-[var(--accent)]"
                      >
                        <img src={m.dataUrl} alt={m.name} className="h-full w-full object-cover" />
                      </button>
                    ))}
                  </div>
                )}
                {taskType === 'labeling' && (
                  <div className="space-y-1.5 pt-1">
                    <div className="flex items-center justify-between text-[11px] text-slate-500">
                      <span>Klicke rechts in die Vorschau-Grafik, um Punkte zu setzen!</span>
                      <button
                        type="button"
                        onClick={() =>
                          setLabelingPoints((p) => [
                            ...p,
                            { id: uid('lp'), num: p.length + 1, xPct: 50, yPct: 50, answer: '' },
                          ])
                        }
                        className="font-semibold text-[var(--accent)]"
                      >
                        + Punkt
                      </button>
                    </div>
                    {labelingPoints.map((pt, idx) => (
                      <div key={pt.id} className="flex items-center gap-1.5">
                        <span className="w-5 text-center text-xs font-semibold">{pt.num}.</span>
                        <input
                          value={pt.answer}
                          onChange={(e) =>
                            setLabelingPoints((p) =>
                              p.map((x, i) => (i === idx ? { ...x, answer: e.target.value } : x))
                            )
                          }
                          placeholder="Lösungswort…"
                          className="flex-1 rounded border border-slate-200 px-2 py-1 text-xs dark:border-slate-700 dark:bg-slate-900"
                        />
                        <button
                          type="button"
                          onClick={() =>
                            setLabelingPoints((p) =>
                              p.filter((_, i) => i !== idx).map((x, k) => ({ ...x, num: k + 1 }))
                            )
                          }
                          className="text-slate-400 hover:text-red-500"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {taskType === 'vocabList' && (
              <div className="space-y-1.5 rounded-xl border border-slate-200 p-3 dark:border-slate-800">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-medium">Vokabelpaare</span>
                  <button
                    type="button"
                    onClick={() => setVocabPairs((p) => [...p, { term: 'new word', translation: 'neues Wort' }])}
                    className="text-xs font-semibold text-[var(--accent)]"
                  >
                    + Paar
                  </button>
                </div>
                {vocabPairs.map((vp, idx) => (
                  <div key={idx} className="flex items-center gap-1.5">
                    <input
                      value={vp.term}
                      onChange={(e) =>
                        setVocabPairs((p) => p.map((x, i) => (i === idx ? { ...x, term: e.target.value } : x)))
                      }
                      className="w-1/2 rounded border border-slate-200 px-2 py-1 text-xs dark:border-slate-700 dark:bg-slate-900"
                    />
                    <input
                      value={vp.translation}
                      onChange={(e) =>
                        setVocabPairs((p) => p.map((x, i) => (i === idx ? { ...x, translation: e.target.value } : x)))
                      }
                      className="w-1/2 rounded border border-slate-200 px-2 py-1 text-xs dark:border-slate-700 dark:bg-slate-900"
                    />
                  </div>
                ))}
              </div>
            )}

            {taskType === 'table' && (
              <div>
                <label className="mb-1 block text-[11px] text-slate-500">Tabellendaten (Spalten mit ; trennen)</label>
                <textarea
                  rows={4}
                  value={tableCsv}
                  onChange={(e) => setTableCsv(e.target.value)}
                  className="font-mono-tabular w-full rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs dark:border-slate-700 dark:bg-slate-900"
                />
              </div>
            )}

            {taskType === 'mindmap' && (
              <div className="space-y-2 rounded-xl border border-slate-200 p-3 dark:border-slate-800">
                <div>
                  <label className="mb-1 block text-[11px] text-slate-500">Zentralbegriff</label>
                  <input
                    value={mindmapCenter}
                    onChange={(e) => setMindmapCenter(e.target.value)}
                    className="w-full rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs dark:border-slate-700 dark:bg-slate-900"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-[11px] text-slate-500">Äste (eine Zeile pro Ast)</label>
                  <textarea
                    rows={4}
                    value={mindmapBranchesText}
                    onChange={(e) => setMindmapBranchesText(e.target.value)}
                    className="w-full rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs dark:border-slate-700 dark:bg-slate-900"
                  />
                </div>
              </div>
            )}

            {taskType === 'wordSearch' && (
              <div>
                <label className="mb-1 block text-[11px] text-slate-500">Gesuchte Wörter (ein Wort pro Zeile)</label>
                <textarea
                  rows={5}
                  value={wordSearchText}
                  onChange={(e) => setWordSearchText(e.target.value)}
                  className="font-mono-tabular w-full rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs uppercase dark:border-slate-700 dark:bg-slate-900"
                />
              </div>
            )}

            {activePreset === 'crossword' && (
              <div>
                <label className="mb-1 block text-[11px] text-slate-500">Begriffe &amp; Hinweise (WORT;Hinweis pro Zeile)</label>
                <textarea
                  rows={5}
                  value={crosswordText}
                  onChange={(e) => setCrosswordText(e.target.value)}
                  className="w-full rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs dark:border-slate-700 dark:bg-slate-900"
                />
              </div>
            )}

            {taskType === 'chart' && (
              <div>
                <label className="mb-1 block text-[11px] text-slate-500">Diagrammwerte (Bezeichnung;Wert pro Zeile)</label>
                <textarea
                  rows={4}
                  value={chartDataText}
                  onChange={(e) => setChartDataText(e.target.value)}
                  className="font-mono-tabular w-full rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs dark:border-slate-700 dark:bg-slate-900"
                />
              </div>
            )}

            {(taskType === 'calcBox' || taskType === 'wordProblem') && (
              <div>
                <label className="mb-1 block text-[11px] text-slate-500">Optionale Formel (LaTeX)</label>
                <input
                  value={latex}
                  onChange={(e) => setLatex(e.target.value)}
                  placeholder="z.B. a^2 + b^2 = c^2"
                  className="font-mono-tabular w-full rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs dark:border-slate-700 dark:bg-slate-900"
                />
              </div>
            )}

            {(taskType === 'freeAnswer' || taskType === 'wordProblem') && (
              <div>
                <label className="mb-1 block text-[11px] text-slate-500">Anzahl Antwortlinien</label>
                <input
                  type="number"
                  min={1}
                  max={15}
                  value={lineCount}
                  onChange={(e) => setLineCount(Number(e.target.value) || 4)}
                  className="w-28 rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs dark:border-slate-700 dark:bg-slate-900"
                />
              </div>
            )}

            <div>
              <label className="mb-1 block text-[11px] text-slate-500">
                Musterlösung / Lösungshinweis (nur auf dem Lösungsblatt sichtbar)
              </label>
              <textarea
                rows={2}
                value={solutionText}
                onChange={(e) => setSolutionText(e.target.value)}
                placeholder="Optionale Lösung oder Bewertungskriterien…"
                className="w-full rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs dark:border-slate-700 dark:bg-slate-900"
              />
            </div>
          </div>

          {/* Live Preview */}
          <div className="flex flex-col border-l border-slate-200 bg-slate-100/80 p-5 lg:col-span-4 dark:border-slate-800 dark:bg-slate-950">
            <div className="mb-2 text-xs font-semibold text-slate-600 dark:text-slate-400">
              Live-Vorschau (Schüleransicht)
            </div>
            <div className="flex-1 overflow-y-auto rounded-xl border border-slate-200 bg-white p-4 text-slate-900 shadow-xs">
              <WorksheetElementRenderer
                el={previewElement}
                worksheet={mockSheet}
                totalPoints={points}
                showSolutions={false}
                onLabelImageClick={
                  taskType === 'labeling'
                    ? (xPct, yPct) =>
                        setLabelingPoints((p) => [
                          ...p,
                          { id: uid('lp'), num: p.length + 1, xPct, yPct, answer: '' },
                        ])
                    : undefined
                }
              />
            </div>
            <div className="mt-4 flex justify-end gap-2">
              <button
                type="button"
                onClick={onClose}
                className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
              >
                Abbrechen
              </button>
              <button
                type="button"
                onClick={() => {
                  onInsertElement(buildElement());
                  onClose();
                }}
                className="flex items-center gap-1.5 rounded-xl bg-[var(--accent)] px-4 py-2 text-xs font-semibold text-white hover:bg-[var(--accent-hover)]"
              >
                <Plus className="h-3.5 w-3.5" /> Aufgabe einfügen
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
