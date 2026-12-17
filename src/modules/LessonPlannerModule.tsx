import React, { useEffect, useRef, useState } from 'react';
import {
  Plus,
  Trash2,
  Download,
  FileText,
  Clock,
  CheckCircle2,
  ArrowRight,
  BookOpen,
  ArrowLeft,
} from 'lucide-react';
import { DocumentProject, LessonPhase, LessonPlan, TeacherSettings } from '../types/studio';
import { uid } from '../services/storage';
import { exportElementsToPdf, exportStructuredDocx } from '../services/exportService';

interface LessonPlannerModuleProps {
  lessons: LessonPlan[];
  settings: TeacherSettings;
  selectedId?: string;
  onSelectId: (id: string) => void;
  onChangeLessons: (list: LessonPlan[]) => void;
  onExportAsDocument: (doc: DocumentProject) => void;
  pendingInsert?: { kind: string; content: string; nonce: number } | null;
}

export const LessonPlannerModule: React.FC<LessonPlannerModuleProps> = ({
  lessons,
  settings,
  selectedId,
  onSelectId,
  onChangeLessons,
  onExportAsDocument,
  pendingInsert,
}) => {
  const activePlan = selectedId ? lessons.find((l) => l.id === selectedId) : undefined;
  const [scopeFilter, setScopeFilter] = useState<'Alle' | LessonPlan['scope']>('Alle');
  const [viewTab, setViewTab] = useState<'plan' | 'curriculum'>('plan');
  const [newObj, setNewObj] = useState('');
  const printRef = useRef<HTMLDivElement | null>(null);

  const updatePlan = (updater: (p: LessonPlan) => LessonPlan) => {
    if (!activePlan) return;
    const updated = updater({ ...activePlan, updatedAt: new Date().toISOString() });
    onChangeLessons(lessons.map((l) => (l.id === activePlan.id ? updated : l)));
  };

  useEffect(() => {
    if (!pendingInsert || !activePlan) return;
    updatePlan((p) => ({
      ...p,
      notes: `${p.notes ? p.notes + '\n\n' : ''}${pendingInsert.content}`,
    }));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pendingInsert?.nonce]);

  const createPlan = () => {
    const lp: LessonPlan = {
      id: uid('lp'),
      title: 'Neue Unterrichtsplanung',
      subject: settings.defaultSubject || 'Mathematik',
      gradeLevel: 'Klasse 8',
      topic: 'Neues Thema',
      unitTitle: 'Unterrichtseinheit',
      scope: 'Stunde',
      date: new Date().toISOString().slice(0, 10),
      durationMin: 45,
      objectives: ['Die Schülerinnen und Schüler können…'],
      phases: [
        {
          id: uid('ph'),
          durationMin: 10,
          phaseName: 'Einstieg',
          activity: 'Problemstellung vorstellen',
          socialForm: 'Plenum',
          materials: 'Tafel / Beamer',
        },
        {
          id: uid('ph'),
          durationMin: 25,
          phaseName: 'Erarbeitung',
          activity: 'Aufgaben in Gruppen lösen',
          socialForm: 'Gruppenarbeit',
          materials: 'Arbeitsblatt',
        },
        {
          id: uid('ph'),
          durationMin: 10,
          phaseName: 'Sicherung',
          activity: 'Ergebnisse präsentieren',
          socialForm: 'Plenum',
          materials: 'Dokumentenkamera',
        },
      ],
      homework: '',
      curriculumRef: '',
      notes: '',
      updatedAt: new Date().toISOString(),
    };
    onChangeLessons([lp, ...lessons]);
    onSelectId(lp.id);
    setViewTab('plan');
  };

  const exportToDocModule = () => {
    if (!activePlan) return;
    const phasesRows = activePlan.phases
      .map(
        (ph) =>
          `<tr><td>${ph.durationMin} Min.</td><td><strong>${ph.phaseName}</strong></td><td>${ph.activity}</td><td>${ph.socialForm}</td><td>${ph.materials}</td></tr>`
      )
      .join('');
    const html = `
      <h1>Unterrichtsentwurf: ${activePlan.title}</h1>
      <p><strong>Fach:</strong> ${activePlan.subject} · <strong>Klasse:</strong> ${activePlan.gradeLevel} · <strong>Datum:</strong> ${activePlan.date} · <strong>Dauer:</strong> ${activePlan.durationMin} Min.</p>
      <p><strong>Einheit:</strong> ${activePlan.unitTitle} · <strong>Thema:</strong> ${activePlan.topic}</p>
      <h2>Lernziele</h2>
      <ul>${activePlan.objectives.map((o) => `<li>${o}</li>`).join('')}</ul>
      <h2>Verlaufsplan</h2>
      <table><tbody><tr><th>Zeit</th><th>Phase</th><th>Aktivität</th><th>Sozialform</th><th>Material</th></tr>${phasesRows}</tbody></table>
      <h2>Hausaufgaben &amp; Notizen</h2>
      <p><strong>Hausaufgaben:</strong> ${activePlan.homework || '—'}</p>
      <p>${activePlan.notes || ''}</p>
    `;
    onExportAsDocument({
      id: uid('doc'),
      title: `Entwurf: ${activePlan.title}`,
      paperFormat: 'A4',
      customWidthMm: 210,
      customHeightMm: 297,
      marginsMm: { top: 20, right: 20, bottom: 20, left: 20 },
      headerText: `${settings.schoolName} · Unterrichtsplanung ${activePlan.subject}`,
      footerText: activePlan.curriculumRef || '',
      showPageNumbers: true,
      pageBgColor: '#ffffff',
      borderStyle: 'none',
      pages: [{ id: uid('pg'), html }],
      floatingItems: [],
      updatedAt: new Date().toISOString(),
    });
  };

  const filtered = scopeFilter === 'Alle' ? lessons : lessons.filter((l) => l.scope === scopeFilter);
  const plannedPhaseMinutes = activePlan ? activePlan.phases.reduce((s, p) => s + (Number(p.durationMin) || 0), 0) : 0;

  return (
    <div className="print-shell flex h-full overflow-hidden">
      {/* Left Plan List */}
      {activePlan && (
        <div className="no-print flex w-64 shrink-0 flex-col border-r border-slate-200 bg-white dark:border-slate-800 dark:bg-[#141720]">
        <div className="flex items-center justify-between border-b border-slate-200 px-4 py-3 dark:border-slate-800">
          <span className="font-display text-xs font-semibold">Unterrichtsplanung</span>
          <button
            onClick={createPlan}
            className="flex items-center gap-1 rounded-lg bg-[var(--accent)] px-2.5 py-1.5 text-xs font-medium text-white"
          >
            <Plus className="h-3.5 w-3.5" /> Neu
          </button>
        </div>

        <div className="flex gap-1 border-b border-slate-100 p-2 dark:border-slate-800">
          {(['Alle', 'Stunde', 'Woche', 'Monat', 'Jahr'] as const).map((sc) => (
            <button
              key={sc}
              onClick={() => setScopeFilter(sc)}
              className={`flex-1 rounded-md py-1 text-[11px] font-medium ${
                scopeFilter === sc ? 'bg-[var(--accent-soft)] text-[var(--accent)]' : 'text-slate-500 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              {sc}
            </button>
          ))}
        </div>

        <div className="flex-1 space-y-1 overflow-y-auto p-2">
          {filtered.length === 0 && (
            <p className="p-3 text-center text-[11px] text-slate-500">Keine Unterrichtsplanung vorhanden.</p>
          )}
          {filtered.map((lp) => (
            <div
              key={lp.id}
              onClick={() => {
                onSelectId(lp.id);
                setViewTab('plan');
              }}
              className={`group flex cursor-pointer items-center justify-between rounded-xl px-3 py-2.5 text-xs ${
                lp.id === activePlan?.id
                  ? 'bg-[var(--accent-soft)] font-semibold text-[var(--accent)]'
                  : 'text-slate-700 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800'
              }`}
            >
              <div className="min-w-0 pr-2">
                <div className="truncate">{lp.title}</div>
                <div className="text-[11px] font-normal text-slate-500">
                  {lp.scope} · {lp.subject} · {lp.gradeLevel}
                </div>
              </div>
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  const rem = lessons.filter((x) => x.id !== lp.id);
                  onChangeLessons(rem);
                  if (activePlan?.id === lp.id) onSelectId('');
                }}
                className="hidden text-red-500 group-hover:block"
              >
                <Trash2 className="h-3.5 w-3.5" />
              </button>
            </div>
          ))}
        </div>
        </div>
      )}

      {/* Main Content */}
      {activePlan ? (
        <div className="print-shell flex flex-1 flex-col overflow-hidden">
          <div className="no-print flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 bg-white px-5 py-2.5 dark:border-slate-800 dark:bg-[#141720]">
            <div className="flex items-center gap-2">
              <button
                onClick={() => onSelectId('')}
                className="flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
                title="Zur Planungs-Auswahl"
              >
                <ArrowLeft className="h-3.5 w-3.5" /> Alle
              </button>
              <div className="flex items-center gap-1 rounded-xl bg-slate-100 p-1 dark:bg-slate-800">
              <button
                onClick={() => setViewTab('plan')}
                className={`rounded-lg px-3 py-1.5 text-xs font-medium ${
                  viewTab === 'plan' ? 'bg-white text-slate-900 shadow-xs dark:bg-slate-700 dark:text-white' : 'text-slate-600 dark:text-slate-300'
                }`}
              >
                Unterrichtsentwurf
              </button>
              <button
                onClick={() => setViewTab('curriculum')}
                className={`rounded-lg px-3 py-1.5 text-xs font-medium ${
                  viewTab === 'curriculum' ? 'bg-white text-slate-900 shadow-xs dark:bg-slate-700 dark:text-white' : 'text-slate-600 dark:text-slate-300'
                }`}
              >
                Lehrplan- & Jahresübersicht
              </button>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={exportToDocModule}
                className="flex items-center gap-1.5 rounded-lg border border-[var(--accent)] px-3 py-1.5 text-xs font-medium text-[var(--accent)] hover:bg-[var(--accent-soft)]"
              >
                <FileText className="h-3.5 w-3.5" />
                Als Dokument öffnen
                <ArrowRight className="h-3 w-3" />
              </button>
              <button
                onClick={() =>
                  exportStructuredDocx(
                    activePlan.title,
                    [
                      {
                        heading: 'Rahmendaten',
                        paragraphs: [
                          `Fach: ${activePlan.subject} | Klasse: ${activePlan.gradeLevel} | Thema: ${activePlan.topic}`,
                          `Einheit: ${activePlan.unitTitle} | Lehrplan: ${activePlan.curriculumRef}`,
                        ],
                      },
                      { heading: 'Lernziele', paragraphs: activePlan.objectives },
                      {
                        heading: 'Unterrichtsphasen',
                        paragraphs: activePlan.phases.map(
                          (ph) => `${ph.durationMin} Min. — ${ph.phaseName} (${ph.socialForm}): ${ph.activity} [Material: ${ph.materials}]`
                        ),
                      },
                      { heading: 'Hausaufgaben & Notizen', paragraphs: [activePlan.homework, activePlan.notes] },
                    ],
                    activePlan.title
                  )
                }
                className="rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-medium dark:border-slate-700"
              >
                DOCX
              </button>
              <button
                onClick={() => {
                  if (printRef.current) {
                    exportElementsToPdf([printRef.current], activePlan.title, 'portrait', 'a4', { marginMm: 10 });
                  }
                }}
                className="flex items-center gap-1 rounded-lg bg-[var(--accent)] px-3 py-1.5 text-xs font-medium text-white"
              >
                <Download className="h-3.5 w-3.5" /> PDF
              </button>
            </div>
          </div>

          {viewTab === 'plan' ? (
            <div className="print-scroll-area flex-1 overflow-y-auto p-6">
              <div ref={printRef} className="print-flow-page mx-auto max-w-5xl space-y-6 rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-[#141720]">
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                  <div className="sm:col-span-2">
                    <label className="mb-1 block text-xs text-slate-500">Titel der Stunde / Planung</label>
                    <input
                      value={activePlan.title}
                      onChange={(e) => updatePlan((p) => ({ ...p, title: e.target.value }))}
                      className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm font-semibold dark:border-slate-700 dark:bg-slate-900 dark:text-white"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs text-slate-500">Planungszeitraum</label>
                    <select
                      value={activePlan.scope}
                      onChange={(e) => updatePlan((p) => ({ ...p, scope: e.target.value as LessonPlan['scope'] }))}
                      className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-900 dark:text-white"
                    >
                      <option value="Stunde">Stundenplanung</option>
                      <option value="Woche">Wochenplanung</option>
                      <option value="Monat">Monatsplanung</option>
                      <option value="Jahr">Jahresplanung</option>
                    </select>
                  </div>
                  <div>
                    <label className="mb-1 block text-xs text-slate-500">Fach</label>
                    <input
                      value={activePlan.subject}
                      onChange={(e) => updatePlan((p) => ({ ...p, subject: e.target.value }))}
                      className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-900 dark:text-white"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs text-slate-500">Klassenstufe</label>
                    <input
                      value={activePlan.gradeLevel}
                      onChange={(e) => updatePlan((p) => ({ ...p, gradeLevel: e.target.value }))}
                      className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-900 dark:text-white"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className="mb-1 block text-xs text-slate-500">Datum</label>
                      <input
                        type="date"
                        value={activePlan.date}
                        onChange={(e) => updatePlan((p) => ({ ...p, date: e.target.value }))}
                        className="w-full rounded-xl border border-slate-200 px-2.5 py-2 text-xs dark:border-slate-700 dark:bg-slate-900 dark:text-white"
                      />
                    </div>
                    <div>
                      <label className="mb-1 block text-xs text-slate-500">Dauer (Min.)</label>
                      <input
                        type="number"
                        value={activePlan.durationMin}
                        onChange={(e) => updatePlan((p) => ({ ...p, durationMin: Number(e.target.value) || 45 }))}
                        className="w-full rounded-xl border border-slate-200 px-2.5 py-2 text-xs dark:border-slate-700 dark:bg-slate-900 dark:text-white"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="mb-1 block text-xs text-slate-500">Unterrichtseinheit</label>
                    <input
                      value={activePlan.unitTitle}
                      onChange={(e) => updatePlan((p) => ({ ...p, unitTitle: e.target.value }))}
                      className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-900 dark:text-white"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs text-slate-500">Unterrichtsthema</label>
                    <input
                      value={activePlan.topic}
                      onChange={(e) => updatePlan((p) => ({ ...p, topic: e.target.value }))}
                      className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-900 dark:text-white"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs text-slate-500">Lehrplanbezug</label>
                    <input
                      value={activePlan.curriculumRef}
                      onChange={(e) => updatePlan((p) => ({ ...p, curriculumRef: e.target.value }))}
                      className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-900 dark:text-white"
                    />
                  </div>
                </div>

                {/* Learning Objectives */}
                <div className="border-t border-slate-200 pt-5 dark:border-slate-800">
                  <h3 className="font-display mb-2 text-sm font-semibold">Lernziele</h3>
                  <div className="space-y-2">
                    {activePlan.objectives.map((obj, idx) => (
                      <div key={idx} className="flex items-center gap-2">
                        <CheckCircle2 className="h-4 w-4 shrink-0 text-[var(--accent)]" />
                        <input
                          value={obj}
                          onChange={(e) =>
                            updatePlan((p) => ({
                              ...p,
                              objectives: p.objectives.map((o, i) => (i === idx ? e.target.value : o)),
                            }))
                          }
                          className="flex-1 rounded-lg border border-slate-200 px-3 py-1.5 text-xs dark:border-slate-700 dark:bg-slate-900"
                        />
                        <button
                          onClick={() =>
                            updatePlan((p) => ({ ...p, objectives: p.objectives.filter((_, i) => i !== idx) }))
                          }
                          className="p-1 text-slate-400 hover:text-red-600"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    ))}
                    <div className="flex gap-2">
                      <input
                        value={newObj}
                        onChange={(e) => setNewObj(e.target.value)}
                        placeholder="Neues Lernziel hinzufügen…"
                        className="flex-1 rounded-lg border border-slate-200 px-3 py-1.5 text-xs dark:border-slate-700 dark:bg-slate-900"
                      />
                      <button
                        onClick={() => {
                          if (!newObj.trim()) return;
                          updatePlan((p) => ({ ...p, objectives: [...p.objectives, newObj.trim()] }));
                          setNewObj('');
                        }}
                        className="rounded-lg bg-slate-900 px-3 py-1.5 text-xs font-medium text-white dark:bg-slate-100 dark:text-slate-900"
                      >
                        Hinzufügen
                      </button>
                    </div>
                  </div>
                </div>

                {/* Lesson Phases */}
                <div className="border-t border-slate-200 pt-5 dark:border-slate-800">
                  <div className="mb-3 flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <h3 className="font-display text-sm font-semibold">Unterrichtsphasen & Zeitplanung</h3>
                      <span className="flex items-center gap-1 font-mono-tabular text-xs text-slate-500">
                        <Clock className="h-3.5 w-3.5" />
                        {plannedPhaseMinutes} / {activePlan.durationMin} Min. verplant
                      </span>
                    </div>
                    <button
                      onClick={() =>
                        updatePlan((p) => ({
                          ...p,
                          phases: [
                            ...p.phases,
                            {
                              id: uid('ph'),
                              durationMin: 10,
                              phaseName: 'Vertiefung',
                              activity: '',
                              socialForm: 'Partnerarbeit',
                              materials: '',
                            },
                          ],
                        }))
                      }
                      className="flex items-center gap-1 rounded-lg bg-[var(--accent)] px-3 py-1.5 text-xs font-medium text-white"
                    >
                      <Plus className="h-3.5 w-3.5" /> Phase
                    </button>
                  </div>

                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-xs">
                      <thead>
                        <tr className="border-b border-slate-200 text-slate-500 dark:border-slate-800">
                          <th className="w-20 py-2 pr-2">Zeit (Min)</th>
                          <th className="w-32 py-2 pr-2">Phase</th>
                          <th className="py-2 pr-2">Lehrer-/Schüleraktivität</th>
                          <th className="w-36 py-2 pr-2">Sozialform</th>
                          <th className="w-40 py-2 pr-2">Materialien</th>
                          <th className="w-8" />
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                        {activePlan.phases.map((ph) => (
                          <tr key={ph.id}>
                            <td className="py-2 pr-2">
                              <input
                                type="number"
                                min={1}
                                value={ph.durationMin}
                                onChange={(e) =>
                                  updatePlan((p) => ({
                                    ...p,
                                    phases: p.phases.map((x) =>
                                      x.id === ph.id ? { ...x, durationMin: Number(e.target.value) || 0 } : x
                                    ),
                                  }))
                                }
                                className="font-mono-tabular w-16 rounded border border-slate-200 px-2 py-1 dark:border-slate-700 dark:bg-slate-900"
                              />
                            </td>
                            <td className="py-2 pr-2">
                              <input
                                value={ph.phaseName}
                                onChange={(e) =>
                                  updatePlan((p) => ({
                                    ...p,
                                    phases: p.phases.map((x) => (x.id === ph.id ? { ...x, phaseName: e.target.value } : x)),
                                  }))
                                }
                                className="w-full rounded border border-slate-200 px-2 py-1 font-medium dark:border-slate-700 dark:bg-slate-900"
                              />
                            </td>
                            <td className="py-2 pr-2">
                              <textarea
                                rows={2}
                                value={ph.activity}
                                onChange={(e) =>
                                  updatePlan((p) => ({
                                    ...p,
                                    phases: p.phases.map((x) => (x.id === ph.id ? { ...x, activity: e.target.value } : x)),
                                  }))
                                }
                                className="w-full rounded border border-slate-200 px-2 py-1 dark:border-slate-700 dark:bg-slate-900"
                              />
                            </td>
                            <td className="py-2 pr-2">
                              <select
                                value={ph.socialForm}
                                onChange={(e) =>
                                  updatePlan((p) => ({
                                    ...p,
                                    phases: p.phases.map((x) =>
                                      x.id === ph.id ? { ...x, socialForm: e.target.value as LessonPhase['socialForm'] } : x
                                    ),
                                  }))
                                }
                                className="w-full rounded border border-slate-200 bg-white px-2 py-1 dark:border-slate-700 dark:bg-slate-900"
                              >
                                <option value="Plenum">Plenum</option>
                                <option value="Einzelarbeit">Einzelarbeit</option>
                                <option value="Partnerarbeit">Partnerarbeit</option>
                                <option value="Gruppenarbeit">Gruppenarbeit</option>
                                <option value="Stationen">Stationen</option>
                              </select>
                            </td>
                            <td className="py-2 pr-2">
                              <input
                                value={ph.materials}
                                onChange={(e) =>
                                  updatePlan((p) => ({
                                    ...p,
                                    phases: p.phases.map((x) => (x.id === ph.id ? { ...x, materials: e.target.value } : x)),
                                  }))
                                }
                                className="w-full rounded border border-slate-200 px-2 py-1 dark:border-slate-700 dark:bg-slate-900"
                              />
                            </td>
                            <td className="py-2 text-right">
                              <button
                                onClick={() =>
                                  updatePlan((p) => ({ ...p, phases: p.phases.filter((x) => x.id !== ph.id) }))
                                }
                                className="text-slate-400 hover:text-red-600"
                              >
                                <Trash2 className="h-3.5 w-3.5" />
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>

                {/* Homework & Notes */}
                <div className="grid grid-cols-1 gap-4 border-t border-slate-200 pt-5 md:grid-cols-2 dark:border-slate-800">
                  <div>
                    <label className="mb-1 block text-xs font-medium text-slate-600 dark:text-slate-400">
                      Hausaufgaben
                    </label>
                    <textarea
                      rows={3}
                      value={activePlan.homework}
                      onChange={(e) => updatePlan((p) => ({ ...p, homework: e.target.value }))}
                      className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs dark:border-slate-700 dark:bg-slate-900"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-medium text-slate-600 dark:text-slate-400">
                      Didaktische Notizen & Differenzierung
                    </label>
                    <textarea
                      rows={3}
                      value={activePlan.notes}
                      onChange={(e) => updatePlan((p) => ({ ...p, notes: e.target.value }))}
                      className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs dark:border-slate-700 dark:bg-slate-900"
                    />
                  </div>
                </div>
              </div>
            </div>
          ) : (
            <div className="flex-1 overflow-y-auto p-6">
              <div className="mx-auto max-w-5xl rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-[#141720]">
                <h2 className="font-display mb-4 text-base font-semibold">Lehrplan- & Einheitenübersicht</h2>
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="border-b border-slate-200 text-slate-500 dark:border-slate-800">
                      <th className="py-2">Datum</th>
                      <th className="py-2">Umfang</th>
                      <th className="py-2">Fach / Klasse</th>
                      <th className="py-2">Einheit</th>
                      <th className="py-2">Thema</th>
                      <th className="py-2">Lehrplan</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                    {lessons.map((l) => (
                      <tr
                        key={l.id}
                        onClick={() => {
                          onSelectId(l.id);
                          setViewTab('plan');
                        }}
                        className="cursor-pointer hover:bg-slate-50 dark:hover:bg-slate-800/50"
                      >
                        <td className="font-mono-tabular py-2.5">{l.date}</td>
                        <td className="py-2.5">{l.scope}</td>
                        <td className="py-2.5">{l.subject} · {l.gradeLevel}</td>
                        <td className="py-2.5 font-medium">{l.unitTitle}</td>
                        <td className="py-2.5">{l.topic}</td>
                        <td className="py-2.5 text-slate-500">{l.curriculumRef}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      ) : lessons.length === 0 ? (
        <div className="flex flex-1 items-center justify-center p-8">
          <div className="max-w-md rounded-2xl border border-dashed border-slate-300 bg-white p-8 text-center dark:border-slate-700 dark:bg-[#141720]">
            <BookOpen className="mx-auto mb-3 h-9 w-9 text-[var(--accent)]" />
            <h3 className="font-display text-base font-semibold text-slate-900 dark:text-white">
              Noch keine Unterrichtsplanung vorhanden
            </h3>
            <p className="mt-1.5 text-xs text-slate-500">
              Planen Sie Einzelstunden, Wochen, Einheiten oder ganze Schuljahre mit Lernzielen, Verlaufsphasen und direktem Export als Dokument oder PDF.
            </p>
            <button
              onClick={createPlan}
              className="mt-5 inline-flex items-center gap-1.5 rounded-xl bg-[var(--accent)] px-4 py-2 text-xs font-medium text-white hover:bg-[var(--accent-hover)]"
            >
              <Plus className="h-4 w-4" /> Erste Stunde planen
            </button>
          </div>
        </div>
      ) : (
        <div className="flex-1 overflow-y-auto bg-[var(--surface-canvas)] p-8">
          <div className="mx-auto max-w-6xl">
            <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
              <div>
                <h2 className="font-display text-xl font-bold tracking-tight text-slate-900 dark:text-white">
                  Unterrichtsplanung auswählen
                </h2>
                <p className="mt-1 text-xs text-slate-500">
                  Wählen Sie eine Unterrichtsplanung zum Bearbeiten aus oder legen Sie eine neue an. ({lessons.length} gespeichert)
                </p>
              </div>
              <button
                onClick={createPlan}
                className="inline-flex items-center gap-1.5 rounded-xl bg-[var(--accent)] px-4 py-2 text-xs font-semibold text-white hover:bg-[var(--accent-hover)]"
              >
                <Plus className="h-4 w-4" /> Neue Planung
              </button>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {filtered.map((lp) => (
                <div
                  key={lp.id}
                  onClick={() => {
                    onSelectId(lp.id);
                    setViewTab('plan');
                  }}
                  className="group flex cursor-pointer flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 shadow-xs transition-all hover:-translate-y-0.5 hover:border-[var(--accent)] hover:shadow-md dark:border-slate-800 dark:bg-[#141720]"
                >
                  <div>
                    <div className="mb-2 flex items-center justify-between text-[11px] text-slate-500">
                      <span className="rounded-md bg-[var(--accent-soft)] px-2 py-0.5 font-semibold text-[var(--accent)]">
                        {lp.scope}
                      </span>
                      <span>{lp.date}</span>
                    </div>
                    <h3 className="font-display line-clamp-1 text-sm font-semibold text-slate-900 group-hover:text-[var(--accent)] dark:text-white">
                      {lp.title}
                    </h3>
                    <p className="mt-1 text-xs text-slate-500">
                      {lp.subject} · {lp.gradeLevel} · {lp.durationMin} Min.
                    </p>
                    <p className="mt-2 line-clamp-1 text-[11px] text-slate-400">
                      {lp.phases.length} Phasen · {lp.topic}
                    </p>
                  </div>
                  <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3 dark:border-slate-800">
                    <span className="text-xs font-semibold text-[var(--accent)]">Öffnen &amp; bearbeiten →</span>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        onChangeLessons(lessons.filter((x) => x.id !== lp.id));
                      }}
                      className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-red-600 dark:hover:bg-slate-800"
                      title="Löschen"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
