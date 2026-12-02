import React, { useState } from 'react';
import {
  FileText,
  LayoutGrid,
  ClipboardCheck,
  Table2,
  Presentation,
  BookOpen,
  Users,
  Award,
  CalendarDays,
  CheckSquare,
  FilePlus2,
  FolderPlus,
  Trash2,
  ArrowRight,
  Clock,
  FileUp,
} from 'lucide-react';
import { ModuleId, TeacherWorkspace } from '../types/studio';
import { uid } from '../services/storage';

interface DashboardModuleProps {
  workspace: TeacherWorkspace;
  onNavigate: (mod: ModuleId) => void;
  onUpdateWorkspace: (updater: (prev: TeacherWorkspace) => TeacherWorkspace) => void;
  onOpenProject: (mod: ModuleId, projectId: string) => void;
}

export const DashboardModule: React.FC<DashboardModuleProps> = ({
  workspace,
  onNavigate,
  onUpdateWorkspace,
  onOpenProject,
}) => {
  const [newFolderName, setNewFolderName] = useState('');
  const todayStr = new Date().toISOString().slice(0, 10);

  const todayEvents = workspace.events.filter((e) => e.date >= todayStr).sort((a, b) => a.date.localeCompare(b.date)).slice(0, 5);
  const openTasks = workspace.tasks.filter((t) => !t.completed).slice(0, 5);

  const recentItems = [
    ...workspace.documents.map((d) => ({ id: d.id, title: d.title, kind: 'Dokument', mod: 'documents' as ModuleId, updatedAt: d.updatedAt })),
    ...workspace.worksheets.map((w) => ({ id: w.id, title: w.title, kind: 'Arbeitsblatt', mod: 'worksheets' as ModuleId, updatedAt: w.updatedAt })),
    ...workspace.exams.map((e) => ({ id: e.id, title: e.title, kind: e.examType, mod: 'exams' as ModuleId, updatedAt: e.updatedAt })),
    ...workspace.spreadsheets.map((s) => ({ id: s.id, title: s.title, kind: 'Tabelle', mod: 'spreadsheets' as ModuleId, updatedAt: s.updatedAt })),
    ...workspace.presentations.map((p) => ({ id: p.id, title: p.title, kind: 'Präsentation', mod: 'presentations' as ModuleId, updatedAt: p.updatedAt })),
    ...workspace.lessons.map((l) => ({ id: l.id, title: l.title, kind: 'Unterricht', mod: 'lessons' as ModuleId, updatedAt: l.updatedAt })),
    ...workspace.pdfs.map((p) => ({ id: p.id, title: p.title, kind: 'PDF-Projekt', mod: 'pdf' as ModuleId, updatedAt: p.updatedAt })),
  ]
    .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt))
    .slice(0, 8);

  const createFolder = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newFolderName.trim()) return;
    onUpdateWorkspace((prev) => ({
      ...prev,
      folders: [
        ...prev.folders,
        {
          id: uid('fld'),
          name: newFolderName.trim(),
          module: 'all',
          createdAt: todayStr,
        },
      ],
    }));
    setNewFolderName('');
  };

  const quickActions: { label: string; desc: string; mod: ModuleId; icon: React.ComponentType<{ className?: string }> }[] = [
    { label: 'Neues Dokument', desc: 'Texte, Elternbriefe, Handouts', mod: 'documents', icon: FileText },
    { label: 'Arbeitsblatt gestalten', desc: 'Aufgaben, Lückentexte, Formeln', mod: 'worksheets', icon: LayoutGrid },
    { label: 'Klassenarbeit / Test', desc: 'Mit Notenschlüssel & Lösung', mod: 'exams', icon: ClipboardCheck },
    { label: 'Neue Tabelle', desc: 'Formeln, Notenlisten, Diagramme', mod: 'spreadsheets', icon: Table2 },
    { label: 'Präsentation', desc: 'Folien & Vortragsmodus', mod: 'presentations', icon: Presentation },
    { label: 'PDF bearbeiten / OCR', desc: 'Importieren, markieren, teilen', mod: 'pdf', icon: FileUp },
  ];

  return (
    <div className="mx-auto max-w-7xl space-y-8 p-6 lg:p-8">
      {/* Header Greeting */}
      <div className="flex flex-col justify-between gap-4 border-b border-slate-200 pb-6 sm:flex-row sm:items-end dark:border-slate-800">
        <div>
          <p className="text-xs font-medium text-slate-500">
            {workspace.settings.schoolName} · {workspace.settings.defaultSubject}
          </p>
          <h1 className="font-display mt-1 text-2xl font-semibold tracking-tight text-slate-900 sm:text-3xl dark:text-white">
            Willkommen, {workspace.settings.teacherName}
          </h1>
        </div>
        <div className="flex flex-wrap items-center gap-6 text-sm">
          <div>
            <div className="text-xs text-slate-500">Klassen</div>
            <div className="font-mono-tabular text-lg font-semibold text-slate-900 dark:text-white">
              {workspace.classes.length}
            </div>
          </div>
          <div className="h-8 w-px bg-slate-200 dark:bg-slate-800" />
          <div>
            <div className="text-xs text-slate-500">Schülerinnen & Schüler</div>
            <div className="font-mono-tabular text-lg font-semibold text-slate-900 dark:text-white">
              {workspace.students.length}
            </div>
          </div>
          <div className="h-8 w-px bg-slate-200 dark:bg-slate-800" />
          <div>
            <div className="text-xs text-slate-500">Materialien</div>
            <div className="font-mono-tabular text-lg font-semibold text-slate-900 dark:text-white">
              {workspace.documents.length +
                workspace.worksheets.length +
                workspace.exams.length +
                workspace.presentations.length +
                workspace.spreadsheets.length}
            </div>
          </div>
          <button
            onClick={() => onNavigate('templates')}
            className="flex items-center gap-2 rounded-xl bg-[var(--accent)] px-4 py-2 text-xs font-medium text-white whitespace-nowrap hover:bg-[var(--accent-hover)]"
          >
            <FilePlus2 className="h-4 w-4" />
            Vorlagenbibliothek öffnen
          </button>
        </div>
      </div>

      {/* Quick Launch Studios */}
      <section>
        <h2 className="font-display mb-3 text-sm font-semibold text-slate-800 dark:text-slate-200">
          Studios direkt starten
        </h2>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {quickActions.map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.mod}
                onClick={() => onNavigate(item.mod)}
                className="group flex items-center justify-between rounded-2xl border border-slate-200 bg-white p-4 text-left transition-all hover:border-[var(--accent)] dark:border-slate-800 dark:bg-[#141720]"
              >
                <div className="flex items-center gap-3.5">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[var(--accent-soft)] text-[var(--accent)]">
                    <Icon className="h-5 w-5" />
                  </div>
                  <div>
                    <div className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                      {item.label}
                    </div>
                    <div className="text-xs text-slate-500">{item.desc}</div>
                  </div>
                </div>
                <ArrowRight className="h-4 w-4 text-slate-400 transition-transform group-hover:translate-x-0.5 group-hover:text-[var(--accent)]" />
              </button>
            );
          })}
        </div>
      </section>

      {/* Main Split: Recent Materials + Schedule & Tasks */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Recent Projects */}
        <div className="rounded-2xl border border-slate-200 bg-white p-5 lg:col-span-2 dark:border-slate-800 dark:bg-[#141720]">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="font-display text-sm font-semibold text-slate-900 dark:text-slate-100">
              Zuletzt bearbeitete Projekte
            </h2>
            <span className="text-xs text-slate-500">Automatisch lokal gespeichert</span>
          </div>

          {recentItems.length === 0 ? (
            <div className="py-10 text-center text-sm text-slate-500">
              Noch keine Projekte vorhanden. Starten Sie oben ein Studio.
            </div>
          ) : (
            <div className="divide-y divide-slate-100 dark:divide-slate-800/80">
              {recentItems.map((item) => (
                <button
                  key={`${item.mod}-${item.id}`}
                  onClick={() => onOpenProject(item.mod, item.id)}
                  className="flex w-full items-center justify-between py-3 text-left transition-colors hover:bg-slate-50/70 dark:hover:bg-slate-800/40 px-2 rounded-lg"
                >
                  <div className="min-w-0 pr-4">
                    <div className="truncate text-sm font-medium text-slate-900 dark:text-slate-100">
                      {item.title}
                    </div>
                    <div className="text-xs text-slate-500">
                      {item.kind} · Aktualisiert am{' '}
                      <span className="font-mono-tabular">
                        {new Date(item.updatedAt).toLocaleDateString('de-DE')}
                      </span>
                    </div>
                  </div>
                  <span className="text-xs font-medium text-[var(--accent)] whitespace-nowrap">
                    Öffnen
                  </span>
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Right Column: Calendar & Tasks */}
        <div className="space-y-6">
          <div className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-[#141720]">
            <div className="mb-3 flex items-center justify-between">
              <h2 className="font-display flex items-center gap-2 text-sm font-semibold text-slate-900 dark:text-slate-100">
                <CalendarDays className="h-4 w-4 text-[var(--accent)]" />
                Nächste Termine
              </h2>
              <button
                onClick={() => onNavigate('calendar')}
                className="text-xs font-medium text-[var(--accent)] hover:underline"
              >
                Kalender
              </button>
            </div>
            <div className="space-y-2.5">
              {todayEvents.length === 0 && (
                <p className="text-xs text-slate-500">Keine anstehenden Termine eingetragen.</p>
              )}
              {todayEvents.map((ev) => (
                <div
                  key={ev.id}
                  className="rounded-xl border border-slate-100 bg-slate-50/70 p-3 dark:border-slate-800 dark:bg-slate-900/50"
                >
                  <div className="text-xs font-medium text-slate-900 dark:text-slate-100">
                    {ev.title}
                  </div>
                  <div className="mt-1 flex items-center gap-2 text-xs text-slate-500">
                    <Clock className="h-3 w-3" />
                    <span className="font-mono-tabular">
                      {new Date(ev.date).toLocaleDateString('de-DE')} · {ev.startTime}–{ev.endTime}
                    </span>
                    <span>· {ev.type}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-[#141720]">
            <div className="mb-3 flex items-center justify-between">
              <h2 className="font-display flex items-center gap-2 text-sm font-semibold text-slate-900 dark:text-slate-100">
                <CheckSquare className="h-4 w-4 text-[var(--accent)]" />
                Offene Aufgaben
              </h2>
              <button
                onClick={() => onNavigate('tasks')}
                className="text-xs font-medium text-[var(--accent)] hover:underline"
              >
                Alle Aufgaben
              </button>
            </div>
            <div className="space-y-2">
              {openTasks.length === 0 && (
                <p className="text-xs text-slate-500">Alle Aufgaben erledigt.</p>
              )}
              {openTasks.map((task) => (
                <label
                  key={task.id}
                  className="flex cursor-pointer items-start gap-2.5 rounded-lg p-1.5 hover:bg-slate-50 dark:hover:bg-slate-800/50"
                >
                  <input
                    type="checkbox"
                    checked={task.completed}
                    onChange={() =>
                      onUpdateWorkspace((prev) => ({
                        ...prev,
                        tasks: prev.tasks.map((t) =>
                          t.id === task.id ? { ...t, completed: !t.completed } : t
                        ),
                      }))
                    }
                    className="mt-0.5 rounded accent-[var(--accent)]"
                  />
                  <div className="min-w-0">
                    <div className="text-xs font-medium text-slate-800 dark:text-slate-200">
                      {task.title}
                    </div>
                    <div className="text-[11px] text-slate-500">
                      Fällig: <span className="font-mono-tabular">{task.dueDate}</span> · Priorität {task.priority}
                    </div>
                  </div>
                </label>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Folders & Organization + Shortcuts to Admin Modules */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="rounded-2xl border border-slate-200 bg-white p-5 lg:col-span-2 dark:border-slate-800 dark:bg-[#141720]">
          <h2 className="font-display mb-3 text-sm font-semibold text-slate-900 dark:text-slate-100">
            Ordner & Organisation
          </h2>
          <form onSubmit={createFolder} className="mb-4 flex gap-2">
            <input
              value={newFolderName}
              onChange={(e) => setNewFolderName(e.target.value)}
              placeholder="Neuen Ordner anlegen (z.B. Physik 9a, Abi 2027)…"
              className="flex-1 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-sm text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
            />
            <button
              type="submit"
              className="flex items-center gap-2 rounded-xl bg-slate-900 px-4 py-2 text-xs font-medium text-white hover:bg-slate-800 dark:bg-slate-100 dark:text-slate-900"
            >
              <FolderPlus className="h-4 w-4" />
              Ordner erstellen
            </button>
          </form>
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
            {workspace.folders.map((f) => (
              <div
                key={f.id}
                className="flex items-center justify-between rounded-xl border border-slate-200 px-3.5 py-2.5 dark:border-slate-800"
              >
                <div>
                  <div className="text-sm font-medium text-slate-800 dark:text-slate-200">
                    {f.name}
                  </div>
                  <div className="text-xs text-slate-500">Erstellt {f.createdAt}</div>
                </div>
                <button
                  onClick={() =>
                    onUpdateWorkspace((prev) => ({
                      ...prev,
                      folders: prev.folders.filter((x) => x.id !== f.id),
                    }))
                  }
                  className="rounded-lg p-1.5 text-slate-400 hover:bg-red-50 hover:text-red-600 dark:hover:bg-red-950/30"
                  title="Ordner löschen"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            ))}
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-[#141720]">
          <h2 className="font-display mb-3 text-sm font-semibold text-slate-900 dark:text-slate-100">
            Schulorganisation
          </h2>
          <div className="space-y-2">
            <button
              onClick={() => onNavigate('lessons')}
              className="flex w-full items-center justify-between rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm font-medium text-slate-800 hover:border-[var(--accent)] dark:border-slate-800 dark:text-slate-200"
            >
              <span className="flex items-center gap-2.5">
                <BookOpen className="h-4 w-4 text-[var(--accent)]" />
                Unterrichtsplanung
              </span>
              <span className="font-mono-tabular text-xs text-slate-500">{workspace.lessons.length}</span>
            </button>
            <button
              onClick={() => onNavigate('classes')}
              className="flex w-full items-center justify-between rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm font-medium text-slate-800 hover:border-[var(--accent)] dark:border-slate-800 dark:text-slate-200"
            >
              <span className="flex items-center gap-2.5">
                <Users className="h-4 w-4 text-[var(--accent)]" />
                Klassen & Sitzpläne
              </span>
              <span className="font-mono-tabular text-xs text-slate-500">{workspace.classes.length}</span>
            </button>
            <button
              onClick={() => onNavigate('grades')}
              className="flex w-full items-center justify-between rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm font-medium text-slate-800 hover:border-[var(--accent)] dark:border-slate-800 dark:text-slate-200"
            >
              <span className="flex items-center gap-2.5">
                <Award className="h-4 w-4 text-[var(--accent)]" />
                Notenbuch
              </span>
              <span className="font-mono-tabular text-xs text-slate-500">{workspace.grades.length}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
