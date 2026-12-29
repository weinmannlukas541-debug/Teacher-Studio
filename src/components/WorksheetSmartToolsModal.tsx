import React, { useMemo, useState } from 'react';
import {
  X,
  Wand2,
  Sparkles,
  CheckCircle2,
  Layers,
  Award,
  Shuffle,
  ClipboardList,
  CopyPlus,
  Plus,
} from 'lucide-react';
import { WorksheetElement, WorksheetProject } from '../types/studio';
import {
  countMissingSolutions,
  generateDifferentiatedTasks,
  generateSolutionsForWorksheet,
  generateTopicTaskPack,
  generateWorksheetRubricElement,
  shuffleWorksheetTasks,
} from '../services/worksheetSmartTools';

interface WorksheetSmartToolsModalProps {
  open: boolean;
  onClose: () => void;
  worksheet: WorksheetProject;
  activePage: number;
  suggestedY: number;
  pageWidth: number;
  onUpdateWorksheet: (updater: (ws: WorksheetProject) => WorksheetProject) => void;
  onInsertElements: (els: WorksheetElement[]) => void;
  onBeautify: () => void;
  onCreateVariantB: () => void;
}

type ToolTab = 'generator' | 'diff' | 'solutions' | 'points' | 'polish';

export const WorksheetSmartToolsModal: React.FC<WorksheetSmartToolsModalProps> = ({
  open,
  onClose,
  worksheet,
  activePage,
  suggestedY,
  pageWidth,
  onUpdateWorksheet,
  onInsertElements,
  onBeautify,
  onCreateVariantB,
}) => {
  const [tab, setTab] = useState<ToolTab>('generator');
  const [subject, setSubject] = useState(worksheet.subject || 'Mathematik');
  const [gradeLevel, setGradeLevel] = useState(worksheet.gradeLevel || 'Klasse 6');
  const [topic, setTopic] = useState(worksheet.title || 'Bruchrechnung');
  const [difficulty, setDifficulty] = useState<'Leicht' | 'Mittel' | 'Anspruchsvoll'>('Mittel');
  const [count, setCount] = useState(4);
  const [diffLevel, setDiffLevel] = useState<'Leicht' | 'Mittel' | 'Anspruchsvoll' | 'alle'>('alle');
  const [statusMsg, setStatusMsg] = useState<string>('');

  const missingSolutions = useMemo(() => countMissingSolutions(worksheet), [worksheet]);

  const pointTasks = useMemo(
    () =>
      worksheet.elements
        .filter(
          (e) =>
            Boolean(e.taskNumber) ||
            Boolean(e.showTaskNumber) ||
            (typeof e.points === 'number' && e.points > 0) ||
            [
              'taskBox',
              'multipleChoice',
              'fillBlank',
              'trueFalse',
              'matching',
              'ordering',
              'sentenceBuilder',
              'freeAnswer',
              'calcBox',
              'wordProblem',
              'vocabList',
              'labeling',
            ].includes(e.type)
        )
        .sort((a, b) => a.page - b.page || a.y - b.y),
    [worksheet.elements]
  );

  const totalPoints = useMemo(
    () => worksheet.elements.reduce((s, el) => s + (Number(el.points) || 0), 0),
    [worksheet.elements]
  );

  if (!open) return null;

  const nextTaskNum =
    worksheet.elements.filter((e) => e.taskNumber || e.showTaskNumber).length + 1;

  const notify = (msg: string) => {
    setStatusMsg(msg);
    setTimeout(() => setStatusMsg(''), 3500);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4 backdrop-blur-xs">
      <div className="flex max-h-[90vh] w-full max-w-4xl flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl dark:border-slate-800 dark:bg-[#141720]">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-200 px-6 py-4 dark:border-slate-800">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[var(--accent-soft)] text-[var(--accent)]">
              <Wand2 className="h-4.5 w-4.5" />
            </div>
            <div>
              <h2 className="font-display text-base font-semibold text-slate-900 dark:text-white">
                Intelligente Arbeitsblatt-Werkzeuge
              </h2>
              <p className="text-xs text-slate-500">
                Aufgaben-Generator, Differenzierung, Musterlösungen, Punkteverteilung, Bewertungsraster &amp; Verschönern
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Tabs */}
        <div className="flex flex-wrap items-center gap-1.5 border-b border-slate-200 bg-slate-50 px-6 py-2 dark:border-slate-800 dark:bg-slate-900/50">
          {(
            [
              { id: 'generator', label: 'Aufgaben-Generator', icon: Sparkles },
              { id: 'diff', label: 'Differenzierung', icon: Layers },
              { id: 'solutions', label: `Lösungsgenerator${missingSolutions > 0 ? ` (${missingSolutions})` : ''}`, icon: CheckCircle2 },
              { id: 'points', label: `Punkte & Raster (${totalPoints} P.)`, icon: Award },
              { id: 'polish', label: 'Mischen & Verschönern', icon: Shuffle },
            ] as const
          ).map((t) => {
            const Icon = t.icon;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => setTab(t.id)}
                className={`flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-semibold transition-colors ${
                  tab === t.id
                    ? 'bg-white text-[var(--accent)] shadow-xs ring-1 ring-slate-200 dark:bg-slate-800 dark:ring-slate-700'
                    : 'text-slate-600 hover:text-slate-900 dark:text-slate-300'
                }`}
              >
                <Icon className="h-3.5 w-3.5" />
                {t.label}
              </button>
            );
          })}
        </div>

        {/* Status Toast */}
        {statusMsg && (
          <div className="border-b border-emerald-200 bg-emerald-50 px-6 py-2 text-xs font-medium text-emerald-800 dark:border-emerald-900/50 dark:bg-emerald-950/40 dark:text-emerald-200">
            {statusMsg}
          </div>
        )}

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-6 text-xs">
          {tab === 'generator' && (
            <div className="space-y-4">
              <p className="text-slate-600 dark:text-slate-300">
                Erstellt automatisch passende Aufgabenbausteine (inkl. Punkten &amp; Musterlösungen) für Fach, Klassenstufe, Schwierigkeitsgrad und Thema.
              </p>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block font-medium text-slate-600 dark:text-slate-300">Fach</label>
                  <input
                    value={subject}
                    onChange={(e) => setSubject(e.target.value)}
                    placeholder="z. B. Mathematik, Deutsch, Biologie"
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 dark:border-slate-700 dark:bg-slate-900"
                  />
                </div>
                <div>
                  <label className="mb-1 block font-medium text-slate-600 dark:text-slate-300">Klassenstufe</label>
                  <input
                    value={gradeLevel}
                    onChange={(e) => setGradeLevel(e.target.value)}
                    placeholder="z. B. Klasse 5, Klasse 8"
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 dark:border-slate-700 dark:bg-slate-900"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="mb-1 block font-medium text-slate-600 dark:text-slate-300">Thema</label>
                  <input
                    value={topic}
                    onChange={(e) => setTopic(e.target.value)}
                    placeholder="z. B. Brüche, Wortarten, Photosynthese, Französische Revolution"
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 dark:border-slate-700 dark:bg-slate-900"
                  />
                </div>
                <div>
                  <label className="mb-1 block font-medium text-slate-600 dark:text-slate-300">Schwierigkeitsgrad</label>
                  <select
                    value={difficulty}
                    onChange={(e) => setDifficulty(e.target.value as 'Leicht' | 'Mittel' | 'Anspruchsvoll')}
                    className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 dark:border-slate-700 dark:bg-slate-900"
                  >
                    <option value="Leicht">★ Leicht (Basis)</option>
                    <option value="Mittel">★★ Mittel (Standard)</option>
                    <option value="Anspruchsvoll">★★★ Anspruchsvoll (Profi)</option>
                  </select>
                </div>
                <div>
                  <label className="mb-1 block font-medium text-slate-600 dark:text-slate-300">Anzahl Aufgaben</label>
                  <select
                    value={count}
                    onChange={(e) => setCount(Number(e.target.value))}
                    className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 dark:border-slate-700 dark:bg-slate-900"
                  >
                    <option value={2}>2 Aufgaben</option>
                    <option value={3}>3 Aufgaben</option>
                    <option value={4}>4 Aufgaben</option>
                    <option value={5}>5 Aufgaben (Komplett-Set)</option>
                  </select>
                </div>
              </div>
              <button
                type="button"
                onClick={() => {
                  const els = generateTopicTaskPack({
                    subject,
                    gradeLevel,
                    topic,
                    difficulty,
                    count,
                    page: activePage,
                    startY: suggestedY,
                    pageWidth,
                    startTaskNumber: nextTaskNum,
                  });
                  onInsertElements(els);
                  notify(`${els.length} Aufgaben zu „${topic}“ eingefügt.`);
                  onClose();
                }}
                className="flex items-center gap-1.5 rounded-xl bg-[var(--accent)] px-4 py-2.5 text-xs font-semibold text-white hover:bg-[var(--accent-hover)]"
              >
                <Plus className="h-4 w-4" />
                {count} Aufgaben auf Seite {activePage} einfügen
              </button>
            </div>
          )}

          {tab === 'diff' && (
            <div className="space-y-4">
              <p className="text-slate-600 dark:text-slate-300">
                Erstellt differenzierte Aufgaben in drei Niveaustufen (★ Basis, ★★ Standard, ★★★ Profi) zum selben Thema – farblich klar gekennzeichnet und sofort druckbar.
              </p>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block font-medium text-slate-600 dark:text-slate-300">Fach</label>
                  <input
                    value={subject}
                    onChange={(e) => setSubject(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 dark:border-slate-700 dark:bg-slate-900"
                  />
                </div>
                <div>
                  <label className="mb-1 block font-medium text-slate-600 dark:text-slate-300">Klassenstufe</label>
                  <input
                    value={gradeLevel}
                    onChange={(e) => setGradeLevel(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 dark:border-slate-700 dark:bg-slate-900"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="mb-1 block font-medium text-slate-600 dark:text-slate-300">Gemeinsames Thema</label>
                  <input
                    value={topic}
                    onChange={(e) => setTopic(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 dark:border-slate-700 dark:bg-slate-900"
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                {(
                  [
                    { id: 'alle', label: 'Alle 3 Niveaus', desc: '★ + ★★ + ★★★' },
                    { id: 'Leicht', label: '★ Basis', desc: 'Mit Hilfestellung' },
                    { id: 'Mittel', label: '★★ Standard', desc: 'Selbstständig' },
                    { id: 'Anspruchsvoll', label: '★★★ Profi', desc: 'Transfer & Urteil' },
                  ] as const
                ).map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setDiffLevel(opt.id)}
                    className={`rounded-xl border p-3 text-left transition-colors ${
                      diffLevel === opt.id
                        ? 'border-[var(--accent)] bg-[var(--accent-soft)]'
                        : 'border-slate-200 hover:border-slate-300 dark:border-slate-700'
                    }`}
                  >
                    <div className="font-semibold text-slate-900 dark:text-white">{opt.label}</div>
                    <div className="text-[11px] text-slate-500">{opt.desc}</div>
                  </button>
                ))}
              </div>
              <button
                type="button"
                onClick={() => {
                  const els = generateDifferentiatedTasks({
                    subject,
                    gradeLevel,
                    topic,
                    level: diffLevel,
                    page: activePage,
                    startY: suggestedY,
                    pageWidth,
                    startTaskNumber: nextTaskNum,
                  });
                  onInsertElements(els);
                  notify(`${els.length} differenzierte Aufgaben eingefügt.`);
                  onClose();
                }}
                className="flex items-center gap-1.5 rounded-xl bg-[var(--accent)] px-4 py-2.5 text-xs font-semibold text-white hover:bg-[var(--accent-hover)]"
              >
                <Layers className="h-4 w-4" />
                Differenzierte Aufgaben einfügen
              </button>
            </div>
          )}

          {tab === 'solutions' && (
            <div className="space-y-4">
              <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4 dark:border-slate-700 dark:bg-slate-900/50">
                <div className="font-display text-sm font-semibold text-slate-900 dark:text-white">
                  Automatischer Lösungsgenerator
                </div>
                <p className="mt-1 text-slate-600 dark:text-slate-300">
                  Prüft alle Aufgaben auf deinem Arbeitsblatt (Multiple Choice, Richtig/Falsch, Lückentext, Zuordnung, Reihenfolge, Satzbau, Vokabeln, Rechenaufgaben, Diagramme, Beschriftungen u. v. m.) und ergänzt fehlende Musterlösungen für das Lösungsblatt. Bereits eingetragene Lösungen bleiben unangetastet!
                </p>
                <div className="mt-3 flex flex-wrap items-center gap-3">
                  <span className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 font-medium dark:border-slate-700 dark:bg-slate-800">
                    Fehlende Musterlösungen: <strong>{missingSolutions}</strong>
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      const res = generateSolutionsForWorksheet(worksheet);
                      onUpdateWorksheet(() => res.updated);
                      notify(
                        res.filledCount > 0
                          ? `${res.filledCount} Musterlösungen automatisch erstellt!`
                          : 'Alle Aufgaben haben bereits eine Musterlösung.'
                      );
                    }}
                    className="flex items-center gap-1.5 rounded-xl bg-emerald-600 px-4 py-2 text-xs font-semibold text-white hover:bg-emerald-700"
                  >
                    <CheckCircle2 className="h-4 w-4" />
                    Musterlösungen jetzt ergänzen
                  </button>
                </div>
              </div>
            </div>
          )}

          {tab === 'points' && (
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h3 className="font-display text-sm font-semibold">Punkteverteilung</h3>
                  <p className="text-slate-500">
                    Gesamtpunktzahl wird automatisch berechnet: <strong className="text-slate-900 dark:text-white">{totalPoints} Punkte</strong>
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      onUpdateWorksheet((ws) => ({
                        ...ws,
                        showPointsGlobal: true,
                        elements: ws.elements.map((el) =>
                          pointTasks.some((p) => p.id === el.id)
                            ? { ...el, points: 4, showPoints: true }
                            : el
                        ),
                      }));
                      notify('Alle Aufgaben auf 4 Punkte gesetzt.');
                    }}
                    className="rounded-xl border border-slate-200 px-3 py-1.5 font-medium hover:border-[var(--accent)] dark:border-slate-700"
                  >
                    Alle je 4 P.
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      const rubric = generateWorksheetRubricElement(
                        worksheet,
                        activePage,
                        suggestedY,
                        pageWidth
                      );
                      onInsertElements([rubric]);
                      notify('Bewertungsraster passend zur Gesamtpunktzahl eingefügt.');
                      onClose();
                    }}
                    className="flex items-center gap-1.5 rounded-xl bg-[var(--accent)] px-3.5 py-1.5 font-semibold text-white hover:bg-[var(--accent-hover)]"
                  >
                    <ClipboardList className="h-3.5 w-3.5" />
                    Bewertungsraster einfügen
                  </button>
                </div>
              </div>

              {pointTasks.length === 0 ? (
                <div className="rounded-xl border border-dashed border-slate-300 p-6 text-center text-slate-500">
                  Noch keine Aufgaben auf dem Arbeitsblatt vorhanden.
                </div>
              ) : (
                <div className="max-h-72 overflow-y-auto rounded-xl border border-slate-200 dark:border-slate-700">
                  <table className="w-full text-left text-xs">
                    <thead className="sticky top-0 border-b border-slate-200 bg-slate-50 dark:border-slate-700 dark:bg-slate-800">
                      <tr>
                        <th className="px-3 py-2 font-semibold">Nr.</th>
                        <th className="px-3 py-2 font-semibold">Aufgabe</th>
                        <th className="px-3 py-2 font-semibold">Seite</th>
                        <th className="px-3 py-2 font-semibold">Punkte</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                      {pointTasks.map((el) => (
                        <tr key={el.id}>
                          <td className="px-3 py-2 font-mono-tabular font-semibold">
                            {el.taskNumber ? `${el.taskNumber}.` : '–'}
                          </td>
                          <td className="px-3 py-2 truncate max-w-[260px]">
                            {el.title || el.content.slice(0, 48) || el.type}
                          </td>
                          <td className="px-3 py-2 text-slate-500">S. {el.page}</td>
                          <td className="px-3 py-2">
                            <input
                              type="number"
                              min={0}
                              max={100}
                              value={el.points ?? 0}
                              onChange={(e) => {
                                const pts = Math.max(0, Number(e.target.value) || 0);
                                onUpdateWorksheet((ws) => ({
                                  ...ws,
                                  showPointsGlobal: true,
                                  elements: ws.elements.map((item) =>
                                    item.id === el.id ? { ...item, points: pts, showPoints: pts > 0 } : item
                                  ),
                                }));
                              }}
                              className="w-16 rounded-lg border border-slate-200 px-2 py-1 font-mono-tabular dark:border-slate-700 dark:bg-slate-900"
                            />
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}

          {tab === 'polish' && (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              <div className="flex flex-col justify-between rounded-2xl border border-slate-200 p-4 dark:border-slate-700">
                <div>
                  <Sparkles className="mb-2 h-5 w-5 text-amber-500" />
                  <h3 className="font-display text-sm font-semibold">Arbeitsblatt verschönern</h3>
                  <p className="mt-1 text-slate-500">
                    Harmonisiert Schriftarten, Rahmen, Rundungen, Abstände und Ausrichtung auf allen Seiten – <strong>ohne</strong> Aufgaben oder Texte zu verändern.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    onBeautify();
                    notify('Arbeitsblatt optisch verschönert!');
                  }}
                  className="mt-4 w-full rounded-xl bg-[var(--accent)] px-3 py-2 font-semibold text-white hover:bg-[var(--accent-hover)]"
                >
                  Jetzt verschönern
                </button>
              </div>

              <div className="flex flex-col justify-between rounded-2xl border border-slate-200 p-4 dark:border-slate-700">
                <div>
                  <Shuffle className="mb-2 h-5 w-5 text-sky-500" />
                  <h3 className="font-display text-sm font-semibold">Aufgaben mischen</h3>
                  <p className="mt-1 text-slate-500">
                    Sortiert alle Aufgabenblöcke auf Seite {activePage} zufällig neu (Titel &amp; Kopf bleiben oben), mischt MC-Antworten &amp; nummeriert neu.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    onUpdateWorksheet((ws) => shuffleWorksheetTasks(ws, activePage));
                    notify(`Aufgaben auf Seite ${activePage} neu gemischt & nummeriert.`);
                  }}
                  className="mt-4 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 font-semibold text-slate-800 hover:border-[var(--accent)] hover:text-[var(--accent)] dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                >
                  Aufgaben mischen
                </button>
              </div>

              <div className="flex flex-col justify-between rounded-2xl border border-slate-200 p-4 dark:border-slate-700">
                <div>
                  <CopyPlus className="mb-2 h-5 w-5 text-violet-500" />
                  <h3 className="font-display text-sm font-semibold">Gruppe B erstellen</h3>
                  <p className="mt-1 text-slate-500">
                    Dupliziert das gesamte Arbeitsblatt als neue Datei mit Wasserzeichen „GRUPPE B“ und gemischten Antwortoptionen.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    onCreateVariantB();
                    onClose();
                  }}
                  className="mt-4 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 font-semibold text-slate-800 hover:border-[var(--accent)] hover:text-[var(--accent)] dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                >
                  Gruppe B erzeugen
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
