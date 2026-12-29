import React, { useRef } from 'react';
import { Sun, Moon, Download, Upload, RotateCcw, Cpu } from 'lucide-react';
import { TeacherSettings, TeacherWorkspace } from '../types/studio';
import { createInitialWorkspace } from '../services/storage';
import { downloadBlob } from '../services/exportService';
import { LlamaCppSettingsSection } from '../components/LlamaCppSettingsSection';

interface SettingsModuleProps {
  workspace: TeacherWorkspace;
  onChangeSettings: (s: TeacherSettings) => void;
  onReplaceWorkspace: (w: TeacherWorkspace) => void;
}

const ACCENT_PRESETS = [
  { name: 'Apple Blau', hex: '#0071e3' },
  { name: 'Indigo', hex: '#4f46e5' },
  { name: 'Smaragd', hex: '#059669' },
  { name: 'Bernstein', hex: '#d97706' },
  { name: 'Karmesin', hex: '#dc2626' },
  { name: 'Graphit', hex: '#334155' },
];

export const SettingsModule: React.FC<SettingsModuleProps> = ({
  workspace,
  onChangeSettings,
  onReplaceWorkspace,
}) => {
  const { settings } = workspace;
  const importRef = useRef<HTMLInputElement | null>(null);

  const exportBackup = () => {
    const json = JSON.stringify(workspace, null, 2);
    downloadBlob(
      new Blob([json], { type: 'application/json' }),
      `TeacherStudio_Backup_${new Date().toISOString().slice(0, 10)}.json`
    );
  };

  const importBackup = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(reader.result as string) as TeacherWorkspace;
        if (parsed && parsed.settings && Array.isArray(parsed.documents)) {
          onReplaceWorkspace(parsed);
        }
      } catch {
        // invalid json ignored
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  return (
    <div className="mx-auto max-w-4xl space-y-6 p-6 lg:p-8">
      <div className="border-b border-slate-200 pb-4 dark:border-slate-800">
        <h1 className="font-display text-2xl font-semibold">Einstellungen</h1>
        <p className="text-xs text-slate-500">
          Erscheinungsbild, Akzentfarben, Lehrerprofil und lokale Datensicherung
        </p>
      </div>

      {/* Appearance */}
      <div className="space-y-5 rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-[#141720]">
        <h2 className="font-display text-sm font-semibold">Darstellung & Akzentfarbe</h2>
        <div className="flex flex-wrap items-center gap-3">
          <button
            onClick={() => onChangeSettings({ ...settings, theme: 'light' })}
            className={`flex items-center gap-2 rounded-xl border px-4 py-2.5 text-xs font-medium ${
              settings.theme === 'light'
                ? 'border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent)]'
                : 'border-slate-200 dark:border-slate-700'
            }`}
          >
            <Sun className="h-4 w-4" /> Heller Modus
          </button>
          <button
            onClick={() => onChangeSettings({ ...settings, theme: 'dark' })}
            className={`flex items-center gap-2 rounded-xl border px-4 py-2.5 text-xs font-medium ${
              settings.theme === 'dark'
                ? 'border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent)]'
                : 'border-slate-200 dark:border-slate-700'
            }`}
          >
            <Moon className="h-4 w-4" /> Dunkler Modus
          </button>
        </div>

        <div>
          <div className="mb-2 text-xs text-slate-500">Akzentfarbe anpassen</div>
          <div className="flex flex-wrap items-center gap-2.5">
            {ACCENT_PRESETS.map((preset) => (
              <button
                key={preset.hex}
                onClick={() => onChangeSettings({ ...settings, accentColor: preset.hex })}
                className={`flex items-center gap-2 rounded-xl border px-3 py-2 text-xs font-medium ${
                  settings.accentColor.toLowerCase() === preset.hex
                    ? 'border-slate-900 dark:border-white'
                    : 'border-slate-200 dark:border-slate-700'
                }`}
              >
                <span style={{ backgroundColor: preset.hex }} className="h-3.5 w-3.5 rounded-full" />
                {preset.name}
              </button>
            ))}
            <label className="flex items-center gap-2 rounded-xl border border-slate-200 px-3 py-1.5 text-xs dark:border-slate-700">
              <span>Frei:</span>
              <input
                type="color"
                value={settings.accentColor}
                onChange={(e) => onChangeSettings({ ...settings, accentColor: e.target.value })}
                className="h-5 w-6 cursor-pointer border-0 bg-transparent"
              />
            </label>
          </div>
        </div>
      </div>

      {/* Teacher Profile */}
      <div className="space-y-4 rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-[#141720]">
        <h2 className="font-display text-sm font-semibold">Lehrerprofil & Schulstandards</h2>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1 block text-xs text-slate-500">Name der Lehrkraft</label>
            <input
              value={settings.teacherName}
              onChange={(e) => onChangeSettings({ ...settings, teacherName: e.target.value })}
              className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-900"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs text-slate-500">Schulname</label>
            <input
              value={settings.schoolName}
              onChange={(e) => onChangeSettings({ ...settings, schoolName: e.target.value })}
              className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-900"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs text-slate-500">Standardfach</label>
            <input
              value={settings.defaultSubject}
              onChange={(e) => onChangeSettings({ ...settings, defaultSubject: e.target.value })}
              className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-900"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs text-slate-500">Standard-Notensystem</label>
            <select
              value={settings.gradingSystem}
              onChange={(e) =>
                onChangeSettings({ ...settings, gradingSystem: e.target.value as TeacherSettings['gradingSystem'] })
              }
              className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-900"
            >
              <option value="1-6">Noten 1–6</option>
              <option value="0-15">Punkte 0–15</option>
              <option value="percent">Prozent 0–100%</option>
            </select>
          </div>
        </div>
      </div>

      {/* KI-Assistent & llama.cpp */}
      <div className="space-y-4 rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-[#141720]">
        <div className="flex items-center gap-2">
          <Cpu className="h-4 w-4 text-[var(--accent)]" />
          <div>
            <h2 className="font-display text-sm font-semibold">KI-Assistent &amp; llama.cpp</h2>
            <p className="text-xs text-slate-500">
              Verbinde deinen eigenen llama.cpp-Server und erkenne geladene Modelle automatisch
            </p>
          </div>
        </div>
        <LlamaCppSettingsSection settings={settings} onChangeSettings={onChangeSettings} />
      </div>

      {/* Data Backup */}
      <div className="space-y-4 rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-[#141720]">
        <h2 className="font-display text-sm font-semibold">Datenspeicherung & Sicherung</h2>
        <p className="text-xs text-slate-500">
          Alle Dokumente, Arbeitsblätter, Klassenarbeiten, Schülerdaten, Noten und PDFs werden automatisch lokal in Ihrem Browser (IndexedDB) gespeichert.
        </p>
        <div className="flex flex-wrap gap-3">
          <button
            onClick={exportBackup}
            className="flex items-center gap-2 rounded-xl bg-[var(--accent)] px-4 py-2 text-xs font-medium text-white"
          >
            <Download className="h-4 w-4" /> Vollständiges Backup exportieren (.json)
          </button>
          <button
            onClick={() => importRef.current?.click()}
            className="flex items-center gap-2 rounded-xl border border-slate-200 px-4 py-2 text-xs font-medium hover:bg-slate-50 dark:border-slate-700"
          >
            <Upload className="h-4 w-4" /> Backup wiederherstellen
          </button>
          <input ref={importRef} type="file" accept=".json" onChange={importBackup} className="hidden" />
          <button
            onClick={() => onReplaceWorkspace(createInitialWorkspace())}
            className="flex items-center gap-2 rounded-xl border border-red-200 px-4 py-2 text-xs font-medium text-red-600 hover:bg-red-50 dark:border-red-900/50"
          >
            <RotateCcw className="h-4 w-4" /> Auf Ausgangsdaten zurücksetzen
          </button>
        </div>
      </div>
    </div>
  );
};
