import React, { useEffect, useState } from 'react';
import { X, Wand2, Loader2, AlertCircle, Check, Plus, RefreshCw, Sparkles } from 'lucide-react';
import { TeacherSettings, WorksheetElement, WorksheetElementType, WorksheetProject } from '../types/studio';
import { uid } from '../services/storage';
import { callLlamaWorksheet, getLlamaConfigFromSettings } from '../services/llamaCppClient';

export interface AiWorksheetTaskPayload {
  targetElementId?: string;
  taskType: string;
  title: string;
  content: string;
  points?: number;
  difficulty?: 'Leicht' | 'Mittel' | 'Anspruchsvoll';
  latex?: string;
  options?: string[];
  correctIndex?: number;
  clozeWords?: string[];
  trueFalseItems?: { statement: string; isTrue: boolean }[];
  matchingPairs?: { left: string; right: string }[];
  orderingItems?: string[];
  sentenceWords?: string[];
  sentenceSolution?: string;
  vocabPairs?: { term: string; translation: string }[];
  solutionText: string;
}

export interface AiWorksheetResponse {
  summary: string;
  suggestedTitle?: string;
  learningObjectives?: string[];
  tasks: AiWorksheetTaskPayload[];
}

interface WorksheetAiModalProps {
  open: boolean;
  onClose: () => void;
  worksheet: WorksheetProject;
  selectedElement: WorksheetElement | null;
  initialAction?: string;
  activePage: number;
  onAppendTasks: (tasks: WorksheetElement[], newTitle?: string, objectives?: string[]) => void;
  onReplaceElement: (targetId: string, updated: Partial<WorksheetElement>) => void;
  onApplySolutions: (patches: { targetElementId: string; solutionText: string }[]) => void;
  onCreateNewWorksheet: (ws: WorksheetProject) => void;
  settings?: TeacherSettings;
}

const AI_ACTIONS = [
  { id: 'generate_worksheet', label: 'Arbeitsblatt aus Thema erstellen', needsSelected: false },
  { id: 'add_tasks', label: 'Zusätzliche Aufgaben ergänzen', needsSelected: false },
  { id: 'improve_worksheet', label: 'Bestehendes Arbeitsblatt verbessern', needsSelected: false },
  { id: 'generate_solutions', label: 'Musterlösungen für Aufgaben erstellen', needsSelected: false },
  { id: 'simplify_text', label: 'Text sprachsensibel vereinfachen', needsSelected: true },
  { id: 'proofread', label: 'Rechtschreibung & Grammatik korrigieren', needsSelected: true },
  { id: 'rephrase_task', label: 'Aufgabe schülergerecht umformulieren', needsSelected: true },
  { id: 'make_easier', label: 'Aufgabe einfacher gestalten', needsSelected: true },
  { id: 'make_harder', label: 'Aufgabe anspruchsvoller gestalten', needsSelected: true },
];

const VALID_TYPES = new Set<WorksheetElementType>([
  'taskBox',
  'infoBox',
  'multipleChoice',
  'fillBlank',
  'trueFalse',
  'matching',
  'calcBox',
  'wordProblem',
  'freeAnswer',
  'ordering',
  'sentenceBuilder',
  'vocabList',
]);

export const WorksheetAiModal: React.FC<WorksheetAiModalProps> = ({
  open,
  onClose,
  worksheet,
  selectedElement,
  initialAction = 'generate_worksheet',
  activePage,
  onAppendTasks,
  onReplaceElement,
  onApplySolutions,
  onCreateNewWorksheet,
  settings,
}) => {
  const llamaConfig = getLlamaConfigFromSettings(settings);
  const [action, setAction] = useState(initialAction);
  const [topic, setTopic] = useState(worksheet.title || '');
  const [subject, setSubject] = useState(worksheet.subject || 'Allgemein');
  const [gradeLevel, setGradeLevel] = useState(worksheet.gradeLevel || 'Klasse 7');
  const [learningLevel, setLearningLevel] = useState('Basis');
  const [taskCount, setTaskCount] = useState(4);
  const [instructions, setInstructions] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [preview, setPreview] = useState<AiWorksheetResponse | null>(null);

  useEffect(() => {
    if (open) {
      setAction(initialAction);
      setTopic(worksheet.title || '');
      setSubject(worksheet.subject || 'Allgemein');
      setGradeLevel(worksheet.gradeLevel || 'Klasse 7');
      setError(null);
      setPreview(null);
    }
  }, [open, initialAction, worksheet.title, worksheet.subject, worksheet.gradeLevel]);

  if (!open) return null;

  const mapPayloadToElement = (
    item: AiWorksheetTaskPayload,
    index: number,
    baseTaskNum: number,
    pageWidth: number
  ): WorksheetElement => {
    const type: WorksheetElementType = VALID_TYPES.has(item.taskType as WorksheetElementType)
      ? (item.taskType as WorksheetElementType)
      : 'taskBox';
    const width = Math.max(460, pageWidth - 80);
    const height =
      type === 'multipleChoice' || type === 'fillBlank' || type === 'matching' || type === 'ordering'
        ? 170
        : type === 'wordProblem' || type === 'freeAnswer'
        ? 185
        : 145;

    return {
      id: uid('wse'),
      type,
      page: activePage,
      x: 40,
      y: 80 + index * 195,
      width,
      height,
      title: item.title || 'Aufgabe',
      content: item.content || '',
      taskNumber: baseTaskNum + index,
      showTaskNumber: type !== 'infoBox',
      points: item.points ?? (type === 'infoBox' ? 0 : 4),
      showPoints: type !== 'infoBox',
      difficulty: item.difficulty || 'Mittel',
      bgColor: type === 'infoBox' ? '#eff6ff' : 'transparent',
      borderColor: type === 'infoBox' ? '#3b82f6' : '#cbd5e1',
      borderWidth: 1,
      borderStyle: 'solid',
      borderRadius: 8,
      paddingPx: 12,
      fontSize: 12,
      fontFamily: 'DM Sans',
      latex: item.latex,
      options: item.options,
      correctIndex: item.correctIndex,
      clozeWords: item.clozeWords,
      showWordBank: type === 'fillBlank' ? true : undefined,
      shuffleWordBank: type === 'fillBlank' ? true : undefined,
      showGapNumbers: type === 'fillBlank' ? true : undefined,
      trueFalseItems: item.trueFalseItems,
      matchingPairs: item.matchingPairs,
      orderingItems: item.orderingItems,
      sentenceWords: item.sentenceWords,
      sentenceSolution: item.sentenceSolution,
      vocabPairs: item.vocabPairs,
      lineCount: type === 'freeAnswer' || type === 'wordProblem' ? 4 : undefined,
      solutionText: item.solutionText,
    };
  };

  const runAi = async () => {
    setLoading(true);
    setError(null);
    try {
      const apiAction =
        action === 'make_easier' || action === 'make_harder' ? 'adjust_difficulty' : action;
      const direction = action === 'make_easier' ? 'einfacher' : action === 'make_harder' ? 'schwieriger' : undefined;

      const payload = {
        action: apiAction,
        subject,
        gradeLevel,
        topic,
        learningLevel,
        direction,
        taskCount,
        instructions,
        worksheetTitle: worksheet.title,
        elementsSummary: worksheet.elements.map((e) => ({
          id: e.id,
          type: e.type,
          title: e.title,
          content: e.content,
          taskNumber: e.taskNumber,
          points: e.points,
        })),
        targetElement: selectedElement
          ? {
              id: selectedElement.id,
              type: selectedElement.type,
              title: selectedElement.title,
              content: selectedElement.content,
              latex: selectedElement.latex,
              points: selectedElement.points,
            }
          : undefined,
      };

      if (llamaConfig) {
        const llamaRes = (await callLlamaWorksheet(llamaConfig, payload)) as AiWorksheetResponse;
        setPreview({
          summary: llamaRes.summary || 'Vorschlag von lokalem llama.cpp-Modell',
          suggestedTitle: llamaRes.suggestedTitle,
          learningObjectives: llamaRes.learningObjectives,
          tasks: Array.isArray(llamaRes.tasks) ? llamaRes.tasks : [],
        });
        return;
      }

      const res = await fetch('/api/ai/worksheet', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'KI-Anfrage fehlgeschlagen.');
      }
      setPreview(data as AiWorksheetResponse);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Verbindungsfehler zum KI-Dienst.');
    } finally {
      setLoading(false);
    }
  };

  const pageWidth = worksheet.orientation === 'landscape' ? 1123 : 794;
  const nextTaskNum = worksheet.elements.filter((e) => e.taskNumber || e.showTaskNumber).length + 1;

  const canApplySolutions =
    preview && preview.tasks.some((t) => Boolean(t.targetElementId && t.solutionText));
  const canReplaceSelected =
    Boolean(selectedElement) && preview && preview.tasks.length === 1 && !canApplySolutions;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-xs">
      <div className="flex max-h-[90vh] w-full max-w-4xl flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl dark:border-slate-800 dark:bg-[#141720]">
        <div className="flex items-center justify-between border-b border-slate-200 px-6 py-4 dark:border-slate-800">
          <div className="flex items-center gap-2.5">
            <Wand2 className="h-4 w-4 text-[var(--accent)]" />
            <div>
              <h2 className="font-display text-base font-semibold">KI-Arbeitsblatt-Assistent</h2>
              <p className="text-xs text-slate-500">
                {llamaConfig ? `llama.cpp · ${llamaConfig.model || 'Standardmodell'}` : 'Standard-KI'} · Vorschau vor Übernahme · Bestehende Inhalte werden niemals ungefragt überschrieben
              </p>
            </div>
          </div>
          <button onClick={onClose} className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800">
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="grid flex-1 grid-cols-1 overflow-hidden lg:grid-cols-12">
          {/* Prompt / Action Config */}
          <div className="space-y-3.5 overflow-y-auto border-r border-slate-200 p-5 lg:col-span-5 dark:border-slate-800">
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-600 dark:text-slate-400">
                KI-Funktion auswählen
              </label>
              <select
                value={action}
                onChange={(e) => setAction(e.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-medium dark:border-slate-700 dark:bg-slate-900"
              >
                {AI_ACTIONS.map((a) => (
                  <option
                    key={a.id}
                    value={a.id}
                    disabled={a.needsSelected && !selectedElement}
                  >
                    {a.label}
                    {a.needsSelected && !selectedElement ? ' (Element markieren)' : ''}
                  </option>
                ))}
              </select>
            </div>

            {selectedElement && (
              <div className="rounded-xl border border-slate-200 bg-slate-50 p-2.5 text-[11px] dark:border-slate-800 dark:bg-slate-900/50">
                <span className="font-semibold text-slate-700 dark:text-slate-300">
                  Markiertes Element:
                </span>{' '}
                {selectedElement.title || selectedElement.type} — &bdquo;
                {selectedElement.content.slice(0, 80)}&ldquo;
              </div>
            )}

            <div className="grid grid-cols-2 gap-2.5">
              <div>
                <label className="mb-1 block text-[11px] text-slate-500">Fach</label>
                <input
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  className="w-full rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs dark:border-slate-700 dark:bg-slate-900"
                />
              </div>
              <div>
                <label className="mb-1 block text-[11px] text-slate-500">Klassenstufe</label>
                <input
                  value={gradeLevel}
                  onChange={(e) => setGradeLevel(e.target.value)}
                  className="w-full rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs dark:border-slate-700 dark:bg-slate-900"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              <div>
                <label className="mb-1 block text-[11px] text-slate-500">Lernniveau</label>
                <select
                  value={learningLevel}
                  onChange={(e) => setLearningLevel(e.target.value)}
                  className="w-full rounded-lg border border-slate-200 bg-white px-2 py-1.5 text-xs dark:border-slate-700 dark:bg-slate-900"
                >
                  <option value="Förderbedarf">Förderbedarf</option>
                  <option value="Basis">Basis</option>
                  <option value="Fortgeschritten">Fortgeschritten</option>
                  <option value="Exzellent">Exzellent</option>
                </select>
              </div>
              <div>
                <label className="mb-1 block text-[11px] text-slate-500">Anzahl Aufgaben</label>
                <input
                  type="number"
                  min={1}
                  max={10}
                  value={taskCount}
                  onChange={(e) => setTaskCount(Number(e.target.value) || 4)}
                  className="w-full rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs dark:border-slate-700 dark:bg-slate-900"
                />
              </div>
            </div>

            <div>
              <label className="mb-1 block text-[11px] text-slate-500">Thema / Inhalt</label>
              <input
                value={topic}
                onChange={(e) => setTopic(e.target.value)}
                placeholder="z.B. Bruchrechnung, Fotosynthese, Klimazonen…"
                className="w-full rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs dark:border-slate-700 dark:bg-slate-900"
              />
            </div>

            <div>
              <label className="mb-1 block text-[11px] text-slate-500">
                Spezifische Wünsche (Aufgabentypen, Sprache, Fokus)
              </label>
              <textarea
                rows={3}
                value={instructions}
                onChange={(e) => setInstructions(e.target.value)}
                placeholder="z.B. Mischung aus Lückentext, Multiple Choice und Textaufgabe mit Musterlösung…"
                className="w-full rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs dark:border-slate-700 dark:bg-slate-900"
              />
            </div>

            <button
              type="button"
              onClick={runAi}
              disabled={loading}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-[var(--accent)] px-4 py-2.5 text-xs font-semibold text-white hover:bg-[var(--accent-hover)] disabled:opacity-60"
            >
              {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Sparkles className="h-4 w-4" />}
              {loading ? 'KI erstellt Vorschau…' : 'Vorschlag mit KI generieren'}
            </button>

            {error && (
              <div className="flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 p-3 text-xs text-red-700 dark:border-red-900/50 dark:bg-red-950/30 dark:text-red-300">
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                <span>{error}</span>
              </div>
            )}
          </div>

          {/* Structured Preview & Confirmation */}
          <div className="flex flex-col overflow-hidden bg-slate-50/60 p-5 lg:col-span-7 dark:bg-slate-950/60">
            <div className="mb-3 flex items-center justify-between">
              <span className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                Vorschau der KI-Ergebnisse (Erst prüfen, dann übernehmen)
              </span>
            </div>

            {!preview ? (
              <div className="flex flex-1 flex-col items-center justify-center rounded-xl border border-dashed border-slate-300 p-8 text-center text-xs text-slate-500 dark:border-slate-700">
                Wählen Sie links eine Aktion aus und klicken Sie auf &bdquo;Vorschlag mit KI generieren&ldquo;.
                Sie sehen jeden Entwurf zuerst hier zur Kontrolle.
              </div>
            ) : (
              <>
                <div className="flex-1 space-y-3 overflow-y-auto pr-1">
                  <div className="rounded-xl border border-slate-200 bg-white p-3.5 text-xs dark:border-slate-800 dark:bg-slate-900">
                    <div className="font-semibold text-slate-900 dark:text-white">Zusammenfassung</div>
                    <p className="mt-1 text-slate-600 dark:text-slate-300">{preview.summary}</p>
                    {preview.suggestedTitle && (
                      <div className="mt-2 text-[11px] text-[var(--accent)]">
                        Vorgeschlagener Titel: {preview.suggestedTitle}
                      </div>
                    )}
                    {preview.learningObjectives && preview.learningObjectives.length > 0 && (
                      <div className="mt-2 text-[11px] text-slate-600 dark:text-slate-400">
                        Lernziele: {preview.learningObjectives.join(' · ')}
                      </div>
                    )}
                  </div>

                  {preview.tasks.map((t, idx) => (
                    <div
                      key={idx}
                      className="rounded-xl border border-slate-200 bg-white p-3.5 text-xs dark:border-slate-800 dark:bg-slate-900"
                    >
                      <div className="flex items-center justify-between gap-2 font-semibold">
                        <span>
                          {t.title || `Vorschlag ${idx + 1}`}
                          {t.difficulty ? ` · ${t.difficulty}` : ''}
                        </span>
                        <span className="font-mono-tabular text-[11px] text-slate-500">
                          {t.taskType} · {t.points ?? 4} P.
                        </span>
                      </div>
                      <p className="mt-1.5 whitespace-pre-wrap text-slate-700 dark:text-slate-300">
                        {t.content}
                      </p>
                      {t.options && t.options.length > 0 && (
                        <ul className="mt-1.5 list-disc pl-4 text-[11px] text-slate-600 dark:text-slate-400">
                          {t.options.map((o, i) => (
                            <li key={i}>{o}</li>
                          ))}
                        </ul>
                      )}
                      {t.solutionText && (
                        <div className="mt-2 rounded-lg border border-emerald-200 bg-emerald-50 px-2.5 py-1.5 text-[11px] text-emerald-900 dark:border-emerald-900/40 dark:bg-emerald-950/30 dark:text-emerald-200">
                          <span className="font-semibold">Musterlösung: </span>
                          {t.solutionText}
                        </div>
                      )}
                    </div>
                  ))}
                </div>

                {/* Confirmation Action Bar */}
                <div className="mt-4 flex flex-wrap items-center justify-end gap-2 border-t border-slate-200 pt-3 dark:border-slate-800">
                  <button
                    type="button"
                    onClick={() => setPreview(null)}
                    className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
                  >
                    Verwerfen
                  </button>

                  {canApplySolutions && (
                    <button
                      type="button"
                      onClick={() => {
                        const patches = preview.tasks
                          .filter((t) => t.targetElementId && t.solutionText)
                          .map((t) => ({
                            targetElementId: t.targetElementId!,
                            solutionText: t.solutionText,
                          }));
                        onApplySolutions(patches);
                        onClose();
                      }}
                      className="flex items-center gap-1.5 rounded-xl bg-emerald-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-emerald-700"
                    >
                      <Check className="h-3.5 w-3.5" />
                      Lösungen übernehmen ({preview.tasks.length})
                    </button>
                  )}

                  {canReplaceSelected && selectedElement && (
                    <button
                      type="button"
                      onClick={() => {
                        const t = preview.tasks[0];
                        onReplaceElement(selectedElement.id, {
                          title: t.title || selectedElement.title,
                          content: t.content || selectedElement.content,
                          difficulty: t.difficulty || selectedElement.difficulty,
                          points: t.points ?? selectedElement.points,
                          latex: t.latex ?? selectedElement.latex,
                          options: t.options ?? selectedElement.options,
                          clozeWords: t.clozeWords ?? selectedElement.clozeWords,
                          solutionText: t.solutionText ?? selectedElement.solutionText,
                        });
                        onClose();
                      }}
                      className="flex items-center gap-1.5 rounded-xl border border-[var(--accent)] bg-white px-3.5 py-2 text-xs font-semibold text-[var(--accent)] hover:bg-[var(--accent-soft)] dark:bg-slate-900"
                    >
                      <RefreshCw className="h-3.5 w-3.5" />
                      Markiertes Element ersetzen
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={() => {
                      const mapped = preview.tasks.map((t, i) =>
                        mapPayloadToElement(t, i, nextTaskNum, pageWidth)
                      );
                      onAppendTasks(mapped, preview.suggestedTitle, preview.learningObjectives);
                      onClose();
                    }}
                    className="flex items-center gap-1.5 rounded-xl bg-[var(--accent)] px-3.5 py-2 text-xs font-semibold text-white hover:bg-[var(--accent-hover)]"
                  >
                    <Plus className="h-3.5 w-3.5" />
                    Als neue Bausteine hinzufügen
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      const headerEls: WorksheetElement[] = [
                        {
                          id: uid('wse'),
                          type: 'headerBanner',
                          page: 1,
                          x: 40,
                          y: 34,
                          width: 714,
                          height: 76,
                          title: preview.suggestedTitle || topic || 'KI-Arbeitsblatt',
                          content: `${subject} · ${gradeLevel} · ${learningLevel}`,
                          bgColor: '#0f172a',
                          textColor: '#ffffff',
                          borderRadius: 10,
                          paddingPx: 14,
                        },
                        {
                          id: uid('wse'),
                          type: 'nameDate',
                          page: 1,
                          x: 40,
                          y: 120,
                          width: 714,
                          height: 38,
                          content: 'Name: __________________________   Klasse: ________   Datum: ____________',
                        },
                      ];
                      const taskEls = preview.tasks.map((t, i) => {
                        const page = Math.floor(i / 3) + 1;
                        const rowIdx = i % 3;
                        const el = mapPayloadToElement(t, i, 1, 794);
                        return { ...el, page, y: (page === 1 ? 180 : 60) + rowIdx * 230 };
                      });
                      const maxPage = Math.max(1, ...taskEls.map((e) => e.page));
                      onCreateNewWorksheet({
                        id: uid('ws'),
                        title: preview.suggestedTitle || topic || 'KI-Arbeitsblatt',
                        subject,
                        gradeLevel,
                        pageCount: maxPage,
                        orientation: 'portrait',
                        showPointsGlobal: true,
                        showHeaderFooter: true,
                        showPageNumbers: true,
                        learningObjectives: preview.learningObjectives,
                        elements: [...headerEls, ...taskEls],
                        updatedAt: new Date().toISOString(),
                      });
                      onClose();
                    }}
                    className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
                  >
                    Neues Blatt anlegen
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
