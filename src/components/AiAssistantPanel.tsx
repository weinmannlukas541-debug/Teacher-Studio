import React, { useState } from 'react';
import { X, Wand2, Copy, Check, ArrowDownToLine, Loader2, AlertCircle, Settings2 } from 'lucide-react';
import { ModuleId, TeacherSettings } from '../types/studio';
import { callLlamaAssist, getLlamaConfigFromSettings } from '../services/llamaCppClient';
import { LlamaCppSettingsSection } from './LlamaCppSettingsSection';

interface AiAssistantPanelProps {
  open: boolean;
  onClose: () => void;
  activeModule: ModuleId;
  defaultSubject: string;
  contextPreview?: string;
  settings?: TeacherSettings;
  onChangeSettings?: (s: TeacherSettings) => void;
  onApplySuggestion: (text: string) => void;
}

const PRESET_TASKS = [
  'Arbeitsblatt vorschlagen',
  'Aufgaben formulieren',
  'Klassenarbeit vorbereiten',
  'Musterlösung erstellen',
  'Text vereinfachen (Sprachsensibel)',
  'Aufgaben differenzieren (3 Niveaus)',
  'Unterrichtsideen liefern',
  'Lernziele formulieren',
  'Erwartungshorizont vorbereiten',
];

export const AiAssistantPanel: React.FC<AiAssistantPanelProps> = ({
  open,
  onClose,
  activeModule,
  defaultSubject,
  contextPreview,
  settings,
  onChangeSettings,
  onApplySuggestion,
}) => {
  const [taskType, setTaskType] = useState(PRESET_TASKS[0]);
  const [subject, setSubject] = useState(defaultSubject || 'Mathematik');
  const [gradeLevel, setGradeLevel] = useState('Klasse 8');
  const [topic, setTopic] = useState('');
  const [instructions, setInstructions] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState('');
  const [copied, setCopied] = useState(false);
  const [showSettings, setShowSettings] = useState(false);

  if (!open) return null;

  const llamaConfig = getLlamaConfigFromSettings(settings);

  const handleGenerate = async () => {
    setLoading(true);
    setError(null);
    try {
      if (llamaConfig) {
        const suggestion = await callLlamaAssist(llamaConfig, {
          taskType,
          subject,
          gradeLevel,
          topic,
          instructions,
          contextText: contextPreview,
        });
        setResult(suggestion || '');
        return;
      }

      const res = await fetch('/api/ai/assist', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          taskType,
          subject,
          gradeLevel,
          topic,
          instructions,
          contextText: contextPreview,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'KI-Anfrage fehlgeschlagen.');
      }
      setResult(data.suggestion || '');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Verbindungsfehler zum KI-Dienst.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <aside className="fixed inset-y-0 right-0 z-40 flex w-full max-w-md flex-col border-l border-slate-200 bg-white shadow-2xl dark:border-slate-800 dark:bg-[#141720]">
      <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4 dark:border-slate-800">
        <div className="flex items-center gap-2.5">
          <Wand2 className="h-4 w-4 text-[var(--accent)]" />
          <div>
            <h2 className="font-display text-sm font-semibold text-slate-900 dark:text-slate-100">
              KI-Unterrichtsassistent
            </h2>
            <p className="text-xs text-slate-500">
              {llamaConfig
                ? `llama.cpp · ${llamaConfig.model || 'Standardmodell'}`
                : 'Standard-KI · Ändert Inhalte nie ungefragt'}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-1">
          {settings && onChangeSettings && (
            <button
              onClick={() => setShowSettings((v) => !v)}
              className={`rounded-lg p-1.5 transition-colors ${
                showSettings
                  ? 'bg-[var(--accent-soft)] text-[var(--accent)]'
                  : 'text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800'
              }`}
              title="KI-Anbieter & llama.cpp Einstellungen"
              aria-label="KI-Einstellungen"
            >
              <Settings2 className="h-4 w-4" />
            </button>
          )}
          <button
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800"
            aria-label="Assistent schließen"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      </div>

      <div className="flex-1 space-y-4 overflow-y-auto p-5">
        {showSettings && settings && onChangeSettings && (
          <div className="rounded-xl border border-slate-200 bg-white p-3 dark:border-slate-700 dark:bg-slate-900">
            <div className="mb-2 text-xs font-semibold text-slate-700 dark:text-slate-200">
              KI-Verbindung (llama.cpp)
            </div>
            <LlamaCppSettingsSection
              settings={settings}
              onChangeSettings={onChangeSettings}
              compact
            />
          </div>
        )}
        <div>
          <label className="mb-1.5 block text-xs font-medium text-slate-600 dark:text-slate-400">
            Aufgabentyp
          </label>
          <select
            value={taskType}
            onChange={(e) => setTaskType(e.target.value)}
            className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
          >
            {PRESET_TASKS.map((t) => (
              <option key={t} value={t}>
                {t}
              </option>
            ))}
          </select>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="mb-1 block text-xs font-medium text-slate-600 dark:text-slate-400">
              Fach
            </label>
            <input
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-slate-600 dark:text-slate-400">
              Klassenstufe
            </label>
            <input
              value={gradeLevel}
              onChange={(e) => setGradeLevel(e.target.value)}
              className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
            />
          </div>
        </div>

        <div>
          <label className="mb-1 block text-xs font-medium text-slate-600 dark:text-slate-400">
            Thema / Unterrichtsinhalt
          </label>
          <input
            value={topic}
            onChange={(e) => setTopic(e.target.value)}
            placeholder="z.B. Bruchrechnung, Weimarer Republik, Fotosynthese..."
            className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
          />
        </div>

        <div>
          <label className="mb-1 block text-xs font-medium text-slate-600 dark:text-slate-400">
            Anweisungen & Differenzierungswünsche
          </label>
          <textarea
            value={instructions}
            onChange={(e) => setInstructions(e.target.value)}
            rows={3}
            placeholder="z.B. 3 Aufgaben mit steigendem Anforderungsbereich inklusive Lösungen..."
            className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
          />
        </div>

        <button
          onClick={handleGenerate}
          disabled={loading}
          className="flex w-full items-center justify-center gap-2 rounded-xl bg-[var(--accent)] px-4 py-2.5 text-sm font-medium text-white hover:bg-[var(--accent-hover)] disabled:opacity-60"
        >
          {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Wand2 className="h-4 w-4" />}
          {loading ? 'Entwurf wird erstellt…' : 'Vorschlag generieren'}
        </button>

        {error && (
          <div className="flex items-start gap-2.5 rounded-xl border border-red-200 bg-red-50 p-3 text-xs text-red-700 dark:border-red-900/50 dark:bg-red-950/30 dark:text-red-300">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {result && (
          <div className="space-y-2.5 rounded-xl border border-slate-200 bg-slate-50 p-4 dark:border-slate-800 dark:bg-slate-900/70">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-slate-600 dark:text-slate-400">
                Vorschlag (zur Prüfung)
              </span>
              <button
                onClick={() => {
                  navigator.clipboard.writeText(result);
                  setCopied(true);
                  setTimeout(() => setCopied(false), 1500);
                }}
                className="flex items-center gap-1 text-xs text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white"
              >
                {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                {copied ? 'Kopiert' : 'Kopieren'}
              </button>
            </div>
            <pre className="max-h-72 overflow-y-auto whitespace-pre-wrap font-sans text-xs leading-relaxed text-slate-800 dark:text-slate-200">
              {result}
            </pre>
            {['documents', 'worksheets', 'exams', 'presentations', 'lessons'].includes(activeModule) && (
              <button
                onClick={() => onApplySuggestion(result)}
                className="flex w-full items-center justify-center gap-2 rounded-lg border border-[var(--accent)] bg-white px-3 py-2 text-xs font-medium text-[var(--accent)] hover:bg-[var(--accent-soft)] dark:bg-slate-900"
              >
                <ArrowDownToLine className="h-3.5 w-3.5" />
                Vorschlag in aktuelles Modul übernehmen
              </button>
            )}
          </div>
        )}
      </div>
    </aside>
  );
};
