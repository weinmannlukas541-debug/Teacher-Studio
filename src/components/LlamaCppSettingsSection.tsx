import React, { useState } from 'react';
import {
  Cpu,
  RefreshCw,
  CheckCircle2,
  AlertCircle,
  Sparkles,
  Server,
  KeyRound,
} from 'lucide-react';
import { TeacherSettings } from '../types/studio';
import {
  fetchLlamaModels,
  getSessionLlamaApiKey,
  LlamaModelInfo,
  setSessionLlamaApiKey,
} from '../services/llamaCppClient';

interface LlamaCppSettingsSectionProps {
  settings: TeacherSettings;
  onChangeSettings: (s: TeacherSettings) => void;
  compact?: boolean;
}

export const LlamaCppSettingsSection: React.FC<LlamaCppSettingsSectionProps> = ({
  settings,
  onChangeSettings,
  compact = false,
}) => {
  const [models, setModels] = useState<LlamaModelInfo[]>([]);
  const [checking, setChecking] = useState(false);
  const [status, setStatus] = useState<'idle' | 'ok' | 'error'>('idle');
  const [statusMessage, setStatusMessage] = useState('');
  const [apiKeyInput, setApiKeyInput] = useState(getSessionLlamaApiKey());

  const provider = settings.aiProvider || 'default';
  const baseUrl = settings.llamaBaseUrl ?? 'http://localhost:8080';
  const selectedModel = settings.llamaModel || '';
  const temperature = typeof settings.llamaTemperature === 'number' ? settings.llamaTemperature : 0.7;

  const handleTestAndDetect = async () => {
    setChecking(true);
    setStatus('idle');
    setStatusMessage('');
    try {
      const { baseUrl: normalized, models: detected } = await fetchLlamaModels(baseUrl, apiKeyInput);
      setModels(detected);

      const nextModel =
        detected.length > 0 && !detected.some((m) => m.id === selectedModel)
          ? detected[0].id
          : selectedModel;

      onChangeSettings({
        ...settings,
        llamaBaseUrl: normalized,
        llamaModel: nextModel,
      });

      setStatus('ok');
      setStatusMessage(
        detected.length > 0
          ? `Verbunden! ${detected.length} Modell${detected.length === 1 ? '' : 'e'} erkannt.`
          : 'Verbunden, aber der Server hat keine Modellliste gemeldet (Standardmodell wird genutzt).'
      );
    } catch (err) {
      setModels([]);
      setStatus('error');
      setStatusMessage(err instanceof Error ? err.message : 'Verbindung fehlgeschlagen.');
    } finally {
      setChecking(false);
    }
  };

  return (
    <div className={compact ? 'space-y-3' : 'space-y-4'}>
      {/* Provider Selection */}
      <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
        <button
          type="button"
          onClick={() => onChangeSettings({ ...settings, aiProvider: 'default' })}
          className={`flex items-start gap-2.5 rounded-xl border p-3 text-left transition-colors ${
            provider === 'default'
              ? 'border-[var(--accent)] bg-[var(--accent-soft)]'
              : 'border-slate-200 hover:border-slate-300 dark:border-slate-700'
          }`}
        >
          <Sparkles className="mt-0.5 h-4 w-4 shrink-0 text-[var(--accent)]" />
          <div>
            <div className="text-xs font-semibold text-slate-900 dark:text-white">Standard-KI</div>
            <div className="text-[11px] text-slate-500">Integrierter Cloud-KI-Dienst</div>
          </div>
        </button>

        <button
          type="button"
          onClick={() =>
            onChangeSettings({
              ...settings,
              aiProvider: 'llama_cpp',
              llamaBaseUrl: settings.llamaBaseUrl || 'http://localhost:8080',
            })
          }
          className={`flex items-start gap-2.5 rounded-xl border p-3 text-left transition-colors ${
            provider === 'llama_cpp'
              ? 'border-[var(--accent)] bg-[var(--accent-soft)]'
              : 'border-slate-200 hover:border-slate-300 dark:border-slate-700'
          }`}
        >
          <Cpu className="mt-0.5 h-4 w-4 shrink-0 text-[var(--accent)]" />
          <div>
            <div className="text-xs font-semibold text-slate-900 dark:text-white">llama.cpp (Lokal)</div>
            <div className="text-[11px] text-slate-500">Eigener llama-server mit Modellerkennung</div>
          </div>
        </button>
      </div>

      {/* llama.cpp Connection Config */}
      {provider === 'llama_cpp' && (
        <div className="space-y-3.5 rounded-xl border border-slate-200 bg-slate-50/70 p-4 dark:border-slate-700 dark:bg-slate-900/50">
          <div>
            <label className="mb-1 flex items-center gap-1.5 text-xs font-medium text-slate-700 dark:text-slate-300">
              <Server className="h-3.5 w-3.5 text-slate-400" />
              llama.cpp Server-URL
            </label>
            <div className="flex flex-wrap gap-2">
              <input
                type="url"
                value={baseUrl}
                onChange={(e) => onChangeSettings({ ...settings, llamaBaseUrl: e.target.value })}
                placeholder="http://localhost:8080"
                className="min-w-[200px] flex-1 rounded-xl border border-slate-200 bg-white px-3 py-2 font-mono-tabular text-xs dark:border-slate-700 dark:bg-slate-900 dark:text-white"
              />
              <button
                type="button"
                onClick={handleTestAndDetect}
                disabled={checking}
                className="flex items-center gap-1.5 rounded-xl bg-[var(--accent)] px-3.5 py-2 text-xs font-semibold text-white hover:bg-[var(--accent-hover)] disabled:opacity-60"
              >
                <RefreshCw className={`h-3.5 w-3.5 ${checking ? 'animate-spin' : ''}`} />
                {checking ? 'Suche Modelle…' : 'Verbinden & Modelle erkennen'}
              </button>
            </div>
            <div className="mt-1.5 flex flex-wrap gap-1.5">
              {['http://localhost:8080', 'http://127.0.0.1:8080', 'http://localhost:8081'].map((preset) => (
                <button
                  key={preset}
                  type="button"
                  onClick={() => onChangeSettings({ ...settings, llamaBaseUrl: preset })}
                  className="rounded-md border border-slate-200 bg-white px-2 py-0.5 font-mono-tabular text-[10px] text-slate-600 hover:border-[var(--accent)] hover:text-[var(--accent)] dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300"
                >
                  {preset}
                </button>
              ))}
            </div>
          </div>

          {/* Connection feedback */}
          {status !== 'idle' && (
            <div
              className={`flex items-start gap-2 rounded-xl border p-2.5 text-xs ${
                status === 'ok'
                  ? 'border-emerald-200 bg-emerald-50 text-emerald-800 dark:border-emerald-900/50 dark:bg-emerald-950/30 dark:text-emerald-200'
                  : 'border-red-200 bg-red-50 text-red-700 dark:border-red-900/50 dark:bg-red-950/30 dark:text-red-300'
              }`}
            >
              {status === 'ok' ? (
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
              ) : (
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
              )}
              <span>{statusMessage}</span>
            </div>
          )}

          {/* Detected Models Picker */}
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-medium text-slate-700 dark:text-slate-300">
                Erkanntes Modell {models.length > 0 ? `(${models.length})` : ''}
              </label>
              {models.length > 0 ? (
                <select
                  value={selectedModel}
                  onChange={(e) => onChangeSettings({ ...settings, llamaModel: e.target.value })}
                  className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs dark:border-slate-700 dark:bg-slate-900 dark:text-white"
                >
                  {models.map((m) => (
                    <option key={m.id} value={m.id}>
                      {m.id}
                      {m.contextLength ? ` (${Math.round(m.contextLength / 1024)}k ctx)` : ''}
                    </option>
                  ))}
                </select>
              ) : (
                <input
                  value={selectedModel}
                  onChange={(e) => onChangeSettings({ ...settings, llamaModel: e.target.value })}
                  placeholder="Wird automatisch erkannt oder hier eingeben"
                  className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs dark:border-slate-700 dark:bg-slate-900 dark:text-white"
                />
              )}
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium text-slate-700 dark:text-slate-300">
                Kreativität / Temperatur ({temperature.toFixed(1)})
              </label>
              <input
                type="range"
                min={0}
                max={1.2}
                step={0.1}
                value={temperature}
                onChange={(e) =>
                  onChangeSettings({ ...settings, llamaTemperature: Number(e.target.value) })
                }
                className="mt-2.5 w-full accent-[var(--accent)]"
              />
            </div>
          </div>

          {/* Optional Session-only Bearer Key */}
          <div>
            <label className="mb-1 flex items-center gap-1.5 text-xs font-medium text-slate-600 dark:text-slate-400">
              <KeyRound className="h-3.5 w-3.5" />
              API-Key (optional · nur für diese Sitzung im Speicher)
            </label>
            <input
              type="password"
              value={apiKeyInput}
              onChange={(e) => {
                setApiKeyInput(e.target.value);
                setSessionLlamaApiKey(e.target.value);
              }}
              placeholder="Leer lassen, falls llama-server ohne Passwort läuft"
              className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs dark:border-slate-700 dark:bg-slate-900 dark:text-white"
            />
          </div>

          {!compact && (
            <div className="rounded-lg border border-slate-200 bg-white p-3 text-[11px] leading-relaxed text-slate-600 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300">
              <div className="mb-1 font-semibold text-slate-800 dark:text-slate-100">
                Hinweis zum Starten von llama.cpp
              </div>
              Starte deinen lokalen Server z. B. mit:{' '}
              <code className="rounded bg-slate-100 px-1.5 py-0.5 font-mono-tabular text-[11px] dark:bg-slate-800">
                llama-server -m modell.gguf --port 8080
              </code>
              . Die Verbindung erfolgt direkt aus deinem Browser zu deinem Server (es werden keine lokalen Zugangsdaten an Dritte gesendet). Bei einer HTTPS-Domain muss dein Server ggf. ebenfalls über HTTPS erreichbar sein.
            </div>
          )}
        </div>
      )}
    </div>
  );
};
