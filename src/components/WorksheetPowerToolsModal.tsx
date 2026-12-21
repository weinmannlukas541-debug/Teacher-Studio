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
} from 'lucide-react';
import { WorksheetElement } from '../types/studio';
import { uid } from '../services/storage';

type WsToolTab = 'wordSearch' | 'anagram' | 'errorText' | 'hintCard' | 'selfCheck' | 'vocabTest' | 'parentSign';

interface WorksheetPowerToolsModalProps {
  open: boolean;
  onClose: () => void;
  activePage: number;
  suggestedY: number;
  onInsertElements: (elements: WorksheetElement[]) => void;
}

function scrambleWord(word: string): string {
  const letters = word.split('');
  if (letters.length <= 2) return word;
  for (let attempt = 0; attempt < 6; attempt++) {
    for (let i = letters.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [letters[i], letters[j]] = [letters[j], letters[i]];
    }
    if (letters.join('').toLowerCase() !== word.toLowerCase()) break;
  }
  return letters.join('');
}

const COMMON_ERRORS: [RegExp, string][] = [
  [/\b[Ff]ahrrad\b/g, 'Farad'],
  [/\b[Vv]ielleicht\b/g, 'vieleicht'],
  [/\b[Ss]chule\b/g, 'Schuhle'],
  [/\b[Gg]estern\b/g, 'gestern'],
  [/\b[Ww]ieder\b/g, 'wider'],
  [/\b[Ss]chreiben\b/g, 'schreben'],
  [/\b[Mm]orgen\b/g, 'morgn'],
  [/\b[Zz]iemlich\b/g, 'zimlich'],
  [/\b[Pp]lötzlich\b/g, 'plözlich'],
  [/\b[Ee]ndlich\b/g, 'entlich'],
  [/\b[Hh]eute\b/g, 'hoite'],
  [/\b[Vv]ergessen\b/g, 'fergessen'],
  [/\b[Bb]esonders\b/g, 'besonndars'],
  [/\b[Ee]rklärt\b/g, 'erklert'],
  [/\b[Ss]prach\b/g, 'spach'],
  [/\b[Mm]ädchen\b/g, 'Mätchen'],
  [/\b[Ff]reundin\b/g, 'Froindin'],
  [/\b[Ss]ommer\b/g, 'Somer'],
  [/\b[Ww]inter\b/g, 'Winta'],
  [/\b[Ww]asser\b/g, 'Waser'],
];

export const WorksheetPowerToolsModal: React.FC<WorksheetPowerToolsModalProps> = ({
  open,
  onClose,
  activePage,
  suggestedY,
  onInsertElements,
}) => {
  const [tab, setTab] = useState<WsToolTab>('wordSearch');

  // 1. Word search
  const [wsWordsInput, setWsWordsInput] = useState('PHOTOSYNTHESE, KLIMAWANDEL, SAUERSTOFF, SONNE, WASSER, BLATT');
  const [wsSize, setWsSize] = useState(12);

  // 2. Anagram / Schüttelwörter
  const [anagramInput, setAnagramInput] = useState('Schule, Fahrrad, Geschichte, Freiheit, Experiment, Energie');
  const [anagramHint, setAnagramHint] = useState(true);

  // 3. Error text
  const [errorSource, setErrorSource] = useState(
    'Gestern fuhren wir mit dem Fahrrad zur Schule. Vielleicht regnet es heute wieder. Plötzlich erklärte die Lehrerin ein neues Experiment mit Wasser. Endlich haben alle alles verstanden und niemand hat etwas vergessen.'
  );
  const [errorCount, setErrorCount] = useState(5);

  // 4. Differentiated hint card
  const [hintLevel, setHintLevel] = useState<'Leicht' | 'Mittel' | 'Anspruchsvoll'>('Leicht');
  const [hintTitle, setHintTitle] = useState('Tipp- & Hilfekasten');
  const [hintBody, setHintBody] = useState(
    '1. Markiere wichtige Schlüsselwörter im Text.\n2. Lies die Aufgabenstellung ein zweites Mal genau.\n3. Nutze die Formel oder den Merksatz von Seite 1.'
  );

  // 5. Self-check ("Ich kann …")
  const [selfCheckTitle, setSelfCheckTitle] = useState('Selbsteinschätzung: Das kann ich jetzt');
  const [selfCheckItems, setSelfCheckItems] = useState(
    'Ich kann die wichtigsten Fachbegriffe erklären.\nIch kann die Aufgaben selbstständig lösen.\nIch kann meine Ergebnisse überprüfen und begründen.'
  );

  // 6. Quick vocab test
  const [vocabInput, setVocabInput] = useState(
    'environment = Umwelt\ndiscover = entdecken\nimportant = wichtig\njourney = Reise\nhealthy = gesund\nexplain = erklären'
  );
  const [vocabShuffle, setVocabShuffle] = useState(true);
  const [vocabHideRight, setVocabHideRight] = useState(true);

  // 7. Parent signature box
  const [signText, setSignText] = useState('Gesehen und zur Kenntnis genommen (Erziehungsberechtigte):');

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

  if (!open) return null;

  const insertSingle = (el: WorksheetElement) => {
    onInsertElements([el]);
    onClose();
  };

  const handleInsertWordSearch = () => {
    const words = wsWordsInput
      .split(/[\s,;\n]+/)
      .map((w) => w.trim().toUpperCase())
      .filter((w) => w.length >= 2)
      .slice(0, 14);
    if (words.length === 0) return;

    insertSingle({
      id: uid('wse'),
      type: 'wordSearch',
      page: activePage,
      x: 50,
      y: suggestedY,
      width: 680,
      height: 360,
      title: 'Suchsel: Finde die versteckten Fachbegriffe',
      content: `Finde alle ${words.length} Begriffe waagerecht oder senkrecht im Buchstabengitter.`,
      wordSearchWords: words,
      wordSearchSize: wsSize,
      showPoints: true,
      points: words.length,
      borderColor: '#cbd5e1',
      borderWidth: 1,
      borderStyle: 'solid',
      borderRadius: 8,
      bgColor: '#ffffff',
      paddingPx: 12,
    });
  };

  const handleInsertAnagram = () => {
    const words = anagramInput
      .split(/[\s,;\n]+/)
      .map((w) => w.trim())
      .filter((w) => w.length >= 3)
      .slice(0, 14);
    if (words.length === 0) return;

    const hintLine = anagramHint
      ? 'Sortiere die Buchstaben in die richtige Reihenfolge und schreibe das Lösungswort dahinter.'
      : 'Entschlüssle alle Schüttelwörter.';

    insertSingle({
      id: uid('wse'),
      type: 'anagram',
      page: activePage,
      x: 50,
      y: suggestedY,
      width: 680,
      height: Math.max(160, 75 + words.length * 26),
      title: 'Wörtersalat / Schüttelwörter',
      content: hintLine,
      anagramWords: words,
      solutionText: words.map((w, i) => `${i + 1}. ${scrambleWord(w)} → ${w}`).join('\n'),
      showPoints: true,
      points: words.length,
      borderColor: '#cbd5e1',
      borderWidth: 1,
      borderStyle: 'solid',
      borderRadius: 8,
      bgColor: '#ffffff',
      paddingPx: 12,
    });
  };

  const handleInsertErrorText = () => {
    insertSingle({
      id: uid('wse'),
      type: 'freeAnswer',
      page: activePage,
      x: 50,
      y: suggestedY,
      width: 680,
      height: 230,
      title: `Fehlertext-Detektiv (Finde die ${errorPreview.changes.length} Fehler!)`,
      content: `Unterstreiche alle Fehler im Text und schreibe die richtige Schreibung darunter:\n\n„${errorPreview.text}“`,
      solutionText:
        errorPreview.changes.length > 0
          ? `Korrekturen:\n${errorPreview.changes.join('\n')}\n\nRichtiger Text:\n${errorSource}`
          : errorSource,
      lineCount: 4,
      showPoints: true,
      points: Math.max(2, errorPreview.changes.length),
      borderColor: '#cbd5e1',
      borderWidth: 1,
      borderStyle: 'solid',
      borderRadius: 8,
      bgColor: '#fffbeb',
      paddingPx: 14,
    });
  };

  const handleInsertHintCard = () => {
    const stars = hintLevel === 'Leicht' ? '★☆☆' : hintLevel === 'Mittel' ? '★★☆' : '★★★';
    const bg = hintLevel === 'Leicht' ? '#f0fdf4' : hintLevel === 'Mittel' ? '#eff6ff' : '#fff7ed';
    const border = hintLevel === 'Leicht' ? '#86efac' : hintLevel === 'Mittel' ? '#93c5fd' : '#fdba74';

    insertSingle({
      id: uid('wse'),
      type: 'infoBox',
      page: activePage,
      x: 50,
      y: suggestedY,
      width: 680,
      height: 120,
      title: `${stars} ${hintTitle} (${hintLevel})`,
      content: hintBody,
      difficulty: hintLevel,
      bgColor: bg,
      borderColor: border,
      borderWidth: 1.5,
      borderStyle: 'dashed',
      borderRadius: 10,
      paddingPx: 14,
    });
  };

  const handleInsertSelfCheck = () => {
    const list = selfCheckItems
      .split('\n')
      .map((s) => s.trim())
      .filter(Boolean);
    if (list.length === 0) return;

    const rows = [
      ['Lernziel / Aussage', 'Kann ich sicher', 'Übe ich noch', 'Brauche Hilfe'],
      ...list.map((line) => [line, '☐', '☐', '☐']),
    ];

    insertSingle({
      id: uid('wse'),
      type: 'table',
      page: activePage,
      x: 50,
      y: suggestedY,
      width: 680,
      height: Math.max(120, 56 + list.length * 36),
      title: selfCheckTitle,
      content: 'Kreuze ehrlich an, wie sicher du dich bei jedem Punkt fühlst.',
      tableData: rows,
      bgColor: '#f8fafc',
      borderColor: '#cbd5e1',
      borderWidth: 1,
      borderStyle: 'solid',
      borderRadius: 8,
      paddingPx: 10,
    });
  };

  const handleInsertVocabTest = () => {
    const parsed = vocabInput
      .split('\n')
      .map((line) => {
        const parts = line.split(/[=;:→]/);
        if (parts.length < 2) return null;
        return { term: parts[0].trim(), translation: parts.slice(1).join(' ').trim() };
      })
      .filter((x): x is { term: string; translation: string } => Boolean(x && x.term && x.translation));
    if (parsed.length === 0) return;

    const list = vocabShuffle ? [...parsed].sort(() => Math.random() - 0.5) : parsed;
    const rows = [
      ['Begriff / Vokabel', 'Übersetzung', '✓'],
      ...list.map((v) => [vocabHideRight ? v.term : '', vocabHideRight ? '' : v.translation, '']),
    ];

    insertSingle({
      id: uid('wse'),
      type: 'table',
      page: activePage,
      x: 50,
      y: suggestedY,
      width: 680,
      height: Math.max(140, 56 + list.length * 32),
      title: 'Vokabel-Kurzcheck',
      content: vocabHideRight ? 'Übersetze die Begriffe ins Deutsche.' : 'Schreibe den passenden Fachbegriff / die Fremdsprache auf.',
      tableData: rows,
      solutionText: list.map((v) => `${v.term} = ${v.translation}`).join('\n'),
      showPoints: true,
      points: list.length,
      bgColor: '#ffffff',
      borderColor: '#cbd5e1',
      borderWidth: 1,
      borderStyle: 'solid',
      borderRadius: 8,
      paddingPx: 10,
    });
  };

  const handleInsertParentSign = () => {
    insertSingle({
      id: uid('wse'),
      type: 'text',
      page: activePage,
      x: 50,
      y: suggestedY,
      width: 680,
      height: 76,
      title: 'Unterschrifts- & Rückmeldefeld',
      content: `${signText}\n\nDatum: _______________          Unterschrift: ________________________________________`,
      bgColor: '#f8fafc',
      borderColor: '#94a3b8',
      borderWidth: 1,
      borderStyle: 'dashed',
      borderRadius: 8,
      paddingPx: 12,
      fontSize: 11,
    });
  };

  const tabs: { id: WsToolTab; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
    { id: 'wordSearch', label: 'Suchsel', icon: Grid3x3 },
    { id: 'anagram', label: 'Schüttelwörter', icon: Shuffle },
    { id: 'errorText', label: 'Fehlertext', icon: AlertCircle },
    { id: 'vocabTest', label: 'Vokabel-Check', icon: BookA },
    { id: 'hintCard', label: 'Tipp- & Niveau-Box', icon: Lightbulb },
    { id: 'selfCheck', label: 'Selbsteinschätzung', icon: CheckSquare },
    { id: 'parentSign', label: 'Unterschriftsfeld', icon: PenLine },
  ];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4 backdrop-blur-xs">
      <div className="flex max-h-[88vh] w-full max-w-4xl flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl dark:border-slate-800 dark:bg-[#141720]">
        <div className="flex items-center justify-between border-b border-slate-200 px-5 py-3.5 dark:border-slate-800">
          <div className="flex items-center gap-2">
            <Sparkles className="h-4 w-4 text-[var(--accent)]" />
            <div>
              <h2 className="font-display text-base font-semibold text-slate-900 dark:text-white">
                Arbeitsblatt-Werkstatt
              </h2>
              <p className="text-xs text-slate-500">
                Rätsel, Differenzierung, Fehlertexte &amp; Check-Boxen mit einem Klick direkt auf Seite {activePage} einfügen.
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

        <div className="flex flex-wrap gap-1.5 border-b border-slate-200 bg-slate-50/70 px-5 py-2.5 dark:border-slate-800 dark:bg-slate-900/40">
          {tabs.map((t) => {
            const Icon = t.icon;
            return (
              <button
                key={t.id}
                onClick={() => setTab(t.id)}
                className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium whitespace-nowrap transition-colors ${
                  tab === t.id
                    ? 'bg-[var(--accent)] text-white'
                    : 'bg-white text-slate-700 hover:bg-slate-100 dark:bg-slate-800 dark:text-slate-200'
                }`}
              >
                <Icon className="h-3.5 w-3.5" />
                {t.label}
              </button>
            );
          })}
        </div>

        <div className="flex-1 space-y-4 overflow-y-auto p-5 text-xs">
          {tab === 'wordSearch' && (
            <>
              <div>
                <label className="mb-1 block font-medium">Suchwörter (Komma, Leerzeichen oder Zeilenumbruch)</label>
                <textarea
                  rows={3}
                  value={wsWordsInput}
                  onChange={(e) => setWsWordsInput(e.target.value)}
                  className="w-full rounded-lg border border-slate-200 px-3 py-2 dark:border-slate-700 dark:bg-slate-900"
                />
              </div>
              <div>
                <label className="mb-1 flex justify-between font-medium">
                  <span>Gittergröße</span>
                  <span className="font-mono-tabular text-slate-500">{wsSize} × {wsSize}</span>
                </label>
                <input
                  type="range"
                  min={8}
                  max={16}
                  value={wsSize}
                  onChange={(e) => setWsSize(Number(e.target.value))}
                  className="w-full accent-[var(--accent)]"
                />
              </div>
              <button
                onClick={handleInsertWordSearch}
                className="inline-flex items-center gap-1.5 rounded-xl bg-[var(--accent)] px-4 py-2 font-semibold text-white hover:bg-[var(--accent-hover)]"
              >
                <Plus className="h-4 w-4" /> Suchsel ins Arbeitsblatt einfügen
              </button>
            </>
          )}

          {tab === 'anagram' && (
            <>
              <div>
                <label className="mb-1 block font-medium">Begriffe für Schüttelwörter</label>
                <textarea
                  rows={3}
                  value={anagramInput}
                  onChange={(e) => setAnagramInput(e.target.value)}
                  className="w-full rounded-lg border border-slate-200 px-3 py-2 dark:border-slate-700 dark:bg-slate-900"
                />
              </div>
              <label className="flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={anagramHint}
                  onChange={(e) => setAnagramHint(e.target.checked)}
                  className="h-4 w-4 accent-[var(--accent)]"
                />
                <span>Ausführliche Aufgabenstellung einblenden</span>
              </label>
              <button
                onClick={handleInsertAnagram}
                className="inline-flex items-center gap-1.5 rounded-xl bg-[var(--accent)] px-4 py-2 font-semibold text-white hover:bg-[var(--accent-hover)]"
              >
                <Plus className="h-4 w-4" /> Schüttelwörter einfügen
              </button>
            </>
          )}

          {tab === 'errorText' && (
            <>
              <div>
                <label className="mb-1 block font-medium">Fehlerfreier Ausgangstext</label>
                <textarea
                  rows={3}
                  value={errorSource}
                  onChange={(e) => setErrorSource(e.target.value)}
                  className="w-full rounded-lg border border-slate-200 px-3 py-2 dark:border-slate-700 dark:bg-slate-900"
                />
              </div>
              <div>
                <label className="mb-1 flex justify-between font-medium">
                  <span>Maximale Anzahl eingebauter Rechtschreibfehler</span>
                  <span className="font-mono-tabular text-slate-500">{errorCount}</span>
                </label>
                <input
                  type="range"
                  min={1}
                  max={10}
                  value={errorCount}
                  onChange={(e) => setErrorCount(Number(e.target.value))}
                  className="w-full accent-[var(--accent)]"
                />
              </div>
              <div className="rounded-xl border border-amber-200 bg-amber-50 p-3 dark:border-amber-900/40 dark:bg-amber-950/30">
                <div className="font-semibold text-amber-900 dark:text-amber-200">
                  Vorschau ({errorPreview.changes.length} Fehler eingebaut):
                </div>
                <p className="mt-1 leading-relaxed text-slate-800 dark:text-slate-200">
                  {errorPreview.text}
                </p>
                {errorPreview.changes.length > 0 && (
                  <p className="mt-2 text-[11px] text-amber-800 dark:text-amber-300">
                    Lösungen (werden automatisch im Lösungsblatt gespeichert): {errorPreview.changes.join(' · ')}
                  </p>
                )}
              </div>
              <button
                onClick={handleInsertErrorText}
                className="inline-flex items-center gap-1.5 rounded-xl bg-[var(--accent)] px-4 py-2 font-semibold text-white hover:bg-[var(--accent-hover)]"
              >
                <Plus className="h-4 w-4" /> Fehlertext mit Lösung einfügen
              </button>
            </>
          )}

          {tab === 'vocabTest' && (
            <>
              <div>
                <label className="mb-1 block font-medium">Vokabelpaare (je Zeile: Wort = Übersetzung)</label>
                <textarea
                  rows={5}
                  value={vocabInput}
                  onChange={(e) => setVocabInput(e.target.value)}
                  className="font-mono w-full rounded-lg border border-slate-200 px-3 py-2 text-xs dark:border-slate-700 dark:bg-slate-900"
                />
              </div>
              <div className="flex flex-wrap gap-5">
                <label className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={vocabShuffle}
                    onChange={(e) => setVocabShuffle(e.target.checked)}
                    className="h-4 w-4 accent-[var(--accent)]"
                  />
                  <span>Reihenfolge zufällig mischen</span>
                </label>
                <label className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={vocabHideRight}
                    onChange={(e) => setVocabHideRight(e.target.checked)}
                    className="h-4 w-4 accent-[var(--accent)]"
                  />
                  <span>Rechte Spalte abfragen (sonst linke)</span>
                </label>
              </div>
              <button
                onClick={handleInsertVocabTest}
                className="inline-flex items-center gap-1.5 rounded-xl bg-[var(--accent)] px-4 py-2 font-semibold text-white hover:bg-[var(--accent-hover)]"
              >
                <Plus className="h-4 w-4" /> Vokabel-Check mit Lösung einfügen
              </button>
            </>
          )}

          {tab === 'hintCard' && (
            <>
              <div>
                <label className="mb-1.5 block font-medium">Niveaustufe (Differenzierung)</label>
                <div className="grid grid-cols-3 gap-2">
                  {(['Leicht', 'Mittel', 'Anspruchsvoll'] as const).map((lv) => (
                    <button
                      key={lv}
                      onClick={() => setHintLevel(lv)}
                      className={`rounded-lg py-2 font-semibold ${
                        hintLevel === lv
                          ? 'bg-[var(--accent)] text-white'
                          : 'border border-slate-200 dark:border-slate-700'
                      }`}
                    >
                      {lv === 'Leicht' ? '★☆☆ Leicht' : lv === 'Mittel' ? '★★☆ Mittel' : '★★★ Anspruchsvoll'}
                    </button>
                  ))}
                </div>
              </div>
              <div>
                <label className="mb-1 block font-medium">Überschrift</label>
                <input
                  value={hintTitle}
                  onChange={(e) => setHintTitle(e.target.value)}
                  className="w-full rounded-lg border border-slate-200 px-3 py-1.5 dark:border-slate-700 dark:bg-slate-900"
                />
              </div>
              <div>
                <label className="mb-1 block font-medium">Hilfetext / Tipp</label>
                <textarea
                  rows={3}
                  value={hintBody}
                  onChange={(e) => setHintBody(e.target.value)}
                  className="w-full rounded-lg border border-slate-200 px-3 py-2 dark:border-slate-700 dark:bg-slate-900"
                />
              </div>
              <button
                onClick={handleInsertHintCard}
                className="inline-flex items-center gap-1.5 rounded-xl bg-[var(--accent)] px-4 py-2 font-semibold text-white hover:bg-[var(--accent-hover)]"
              >
                <Plus className="h-4 w-4" /> Tipp-Box einfügen
              </button>
            </>
          )}

          {tab === 'selfCheck' && (
            <>
              <div>
                <label className="mb-1 block font-medium">Überschrift</label>
                <input
                  value={selfCheckTitle}
                  onChange={(e) => setSelfCheckTitle(e.target.value)}
                  className="w-full rounded-lg border border-slate-200 px-3 py-1.5 dark:border-slate-700 dark:bg-slate-900"
                />
              </div>
              <div>
                <label className="mb-1 block font-medium">Aussagen (eine pro Zeile)</label>
                <textarea
                  rows={4}
                  value={selfCheckItems}
                  onChange={(e) => setSelfCheckItems(e.target.value)}
                  className="w-full rounded-lg border border-slate-200 px-3 py-2 dark:border-slate-700 dark:bg-slate-900"
                />
              </div>
              <button
                onClick={handleInsertSelfCheck}
                className="inline-flex items-center gap-1.5 rounded-xl bg-[var(--accent)] px-4 py-2 font-semibold text-white hover:bg-[var(--accent-hover)]"
              >
                <Plus className="h-4 w-4" /> Selbsteinschätzung einfügen
              </button>
            </>
          )}

          {tab === 'parentSign' && (
            <>
              <div>
                <label className="mb-1 block font-medium">Hinweis über der Unterschriftslinie</label>
                <input
                  value={signText}
                  onChange={(e) => setSignText(e.target.value)}
                  className="w-full rounded-lg border border-slate-200 px-3 py-2 dark:border-slate-700 dark:bg-slate-900"
                />
              </div>
              <button
                onClick={handleInsertParentSign}
                className="inline-flex items-center gap-1.5 rounded-xl bg-[var(--accent)] px-4 py-2 font-semibold text-white hover:bg-[var(--accent-hover)]"
              >
                <Plus className="h-4 w-4" /> Unterschriftsfeld einfügen
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );
};
