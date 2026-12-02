import React, { useState } from 'react';
import { Plus, Trash2, Clock, CheckSquare, CalendarDays, Bell } from 'lucide-react';
import { CalendarEvent, SchoolClass, TeacherTask } from '../types/studio';
import { uid } from '../services/storage';

interface CalendarAndTasksModuleProps {
  mode: 'calendar' | 'tasks';
  events: CalendarEvent[];
  tasks: TeacherTask[];
  classes: SchoolClass[];
  onChangeEvents: (e: CalendarEvent[]) => void;
  onChangeTasks: (t: TeacherTask[]) => void;
}

export const CalendarAndTasksModule: React.FC<CalendarAndTasksModuleProps> = ({
  mode,
  events,
  tasks,
  classes,
  onChangeEvents,
  onChangeTasks,
}) => {
  const [calView, setCalView] = useState<'Tag' | 'Woche' | 'Monat'>('Monat');
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().slice(0, 10));
  const [evTitle, setEvTitle] = useState('');
  const [evType, setEvType] = useState<CalendarEvent['type']>('Unterricht');
  const [evStart, setEvStart] = useState('08:00');
  const [evEnd, setEvEnd] = useState('08:45');
  const [evClassId, setEvClassId] = useState('');
  const [evReminder, setEvReminder] = useState(15);

  const [taskTitle, setTaskTitle] = useState('');
  const [taskDue, setTaskDue] = useState(new Date().toISOString().slice(0, 10));
  const [taskPriority, setTaskPriority] = useState<TeacherTask['priority']>('mittel');
  const [taskRecurrence, setTaskRecurrence] = useState<TeacherTask['recurrence']>('keine');
  const [newCheckItemByTask, setNewCheckItemByTask] = useState<Record<string, string>>({});

  const addEvent = (e: React.FormEvent) => {
    e.preventDefault();
    if (!evTitle.trim()) return;
    const ev: CalendarEvent = {
      id: uid('ev'),
      title: evTitle.trim(),
      date: selectedDate,
      startTime: evStart,
      endTime: evEnd,
      type: evType,
      classId: evClassId || undefined,
      reminderMinutes: evReminder,
      notes: '',
    };
    onChangeEvents([...events, ev]);
    setEvTitle('');
  };

  const addTask = (e: React.FormEvent) => {
    e.preventDefault();
    if (!taskTitle.trim()) return;
    const t: TeacherTask = {
      id: uid('tsk'),
      title: taskTitle.trim(),
      completed: false,
      dueDate: taskDue,
      priority: taskPriority,
      recurrence: taskRecurrence,
      checklist: [],
    };
    onChangeTasks([t, ...tasks]);
    setTaskTitle('');
  };

  if (mode === 'tasks') {
    return (
      <div className="mx-auto max-w-5xl space-y-6 p-6 lg:p-8">
        <div className="border-b border-slate-200 pb-4 dark:border-slate-800">
          <h1 className="font-display text-2xl font-semibold">Aufgaben & Checklisten</h1>
          <p className="text-xs text-slate-500">
            Unterrichtsvorbereitung, Abgabetermine, Checklisten und wiederkehrende Aufgaben
          </p>
        </div>

        <form onSubmit={addTask} className="grid grid-cols-1 gap-3 rounded-2xl border border-slate-200 bg-white p-4 sm:grid-cols-5 dark:border-slate-800 dark:bg-[#141720]">
          <input
            value={taskTitle}
            onChange={(e) => setTaskTitle(e.target.value)}
            placeholder="Neue Aufgabe formulieren…"
            required
            className="sm:col-span-2 rounded-xl border border-slate-200 px-3 py-2 text-xs dark:border-slate-700 dark:bg-slate-900"
          />
          <input
            type="date"
            value={taskDue}
            onChange={(e) => setTaskDue(e.target.value)}
            className="rounded-xl border border-slate-200 px-3 py-2 text-xs dark:border-slate-700 dark:bg-slate-900"
          />
          <div className="flex gap-1.5">
            <select
              value={taskPriority}
              onChange={(e) => setTaskPriority(e.target.value as TeacherTask['priority'])}
              className="flex-1 rounded-xl border border-slate-200 bg-white px-2 py-2 text-xs dark:border-slate-700 dark:bg-slate-900"
            >
              <option value="hoch">Hoch</option>
              <option value="mittel">Mittel</option>
              <option value="niedrig">Niedrig</option>
            </select>
            <select
              value={taskRecurrence}
              onChange={(e) => setTaskRecurrence(e.target.value as TeacherTask['recurrence'])}
              className="flex-1 rounded-xl border border-slate-200 bg-white px-2 py-2 text-xs dark:border-slate-700 dark:bg-slate-900"
            >
              <option value="keine">Einmalig</option>
              <option value="täglich">Täglich</option>
              <option value="wöchentlich">Wöchentlich</option>
              <option value="monatlich">Monatlich</option>
            </select>
          </div>
          <button type="submit" className="flex items-center justify-center gap-1.5 rounded-xl bg-[var(--accent)] px-4 py-2 text-xs font-medium text-white">
            <Plus className="h-4 w-4" /> Hinzufügen
          </button>
        </form>

        <div className="space-y-3">
          {tasks.map((task) => (
            <div key={task.id} className="rounded-2xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-[#141720]">
              <div className="flex items-center justify-between gap-3">
                <label className="flex cursor-pointer items-center gap-3">
                  <input
                    type="checkbox"
                    checked={task.completed}
                    onChange={() =>
                      onChangeTasks(tasks.map((t) => (t.id === task.id ? { ...t, completed: !t.completed } : t)))
                    }
                    className="h-4 w-4 rounded accent-[var(--accent)]"
                  />
                  <div>
                    <div className={`text-sm font-medium ${task.completed ? 'line-through text-slate-400' : ''}`}>
                      {task.title}
                    </div>
                    <div className="text-xs text-slate-500">
                      Fällig: <span className="font-mono-tabular">{task.dueDate}</span> · Priorität {task.priority}
                      {task.recurrence !== 'keine' ? ` · Wiederholung: ${task.recurrence}` : ''}
                    </div>
                  </div>
                </label>
                <button
                  onClick={() => onChangeTasks(tasks.filter((t) => t.id !== task.id))}
                  className="rounded p-1.5 text-slate-400 hover:text-red-600"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>

              {/* Checklist */}
              <div className="mt-3 space-y-1.5 pl-7">
                {task.checklist.map((ck) => (
                  <label key={ck.id} className="flex cursor-pointer items-center gap-2 text-xs text-slate-600 dark:text-slate-300">
                    <input
                      type="checkbox"
                      checked={ck.done}
                      onChange={() =>
                        onChangeTasks(
                          tasks.map((t) =>
                            t.id === task.id
                              ? {
                                  ...t,
                                  checklist: t.checklist.map((c) => (c.id === ck.id ? { ...c, done: !c.done } : c)),
                                }
                              : t
                          )
                        )
                      }
                      className="rounded accent-[var(--accent)]"
                    />
                    <span className={ck.done ? 'line-through text-slate-400' : ''}>{ck.text}</span>
                  </label>
                ))}
                <div className="flex gap-2 pt-1">
                  <input
                    value={newCheckItemByTask[task.id] || ''}
                    onChange={(e) => setNewCheckItemByTask((prev) => ({ ...prev, [task.id]: e.target.value }))}
                    placeholder="Unterpunkt zur Checkliste…"
                    className="flex-1 rounded-lg border border-slate-200 px-2.5 py-1 text-xs dark:border-slate-700 dark:bg-slate-900"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      const txt = (newCheckItemByTask[task.id] || '').trim();
                      if (!txt) return;
                      onChangeTasks(
                        tasks.map((t) =>
                          t.id === task.id
                            ? { ...t, checklist: [...t.checklist, { id: uid('ck'), text: txt, done: false }] }
                            : t
                        )
                      );
                      setNewCheckItemByTask((prev) => ({ ...prev, [task.id]: '' }));
                    }}
                    className="rounded-lg border border-slate-200 px-2.5 py-1 text-xs hover:bg-slate-50 dark:border-slate-700"
                  >
                    <CheckSquare className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  // mode === 'calendar'
  const baseDate = new Date(selectedDate + 'T12:00:00');
  const year = baseDate.getFullYear();
  const month = baseDate.getMonth();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const firstWeekday = (new Date(year, month, 1).getDay() + 6) % 7; // Monday=0

  const dayEvents = events.filter((e) => e.date === selectedDate).sort((a, b) => a.startTime.localeCompare(b.startTime));

  return (
    <div className="mx-auto max-w-7xl space-y-6 p-6 lg:p-8">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 pb-4 dark:border-slate-800">
        <div>
          <h1 className="font-display text-2xl font-semibold">Schulkalender & Termine</h1>
          <p className="text-xs text-slate-500">Unterricht, Klassenarbeiten, Konferenzen und Erinnerungen</p>
        </div>
        <div className="flex items-center gap-2">
          <div className="flex rounded-xl bg-slate-100 p-1 dark:bg-slate-800">
            {(['Tag', 'Woche', 'Monat'] as const).map((v) => (
              <button
                key={v}
                onClick={() => setCalView(v)}
                className={`rounded-lg px-3 py-1.5 text-xs font-medium ${
                  calView === v ? 'bg-white text-slate-900 shadow-xs dark:bg-slate-700 dark:text-white' : 'text-slate-600 dark:text-slate-300'
                }`}
              >
                {v}
              </button>
            ))}
          </div>
          <input
            type="date"
            value={selectedDate}
            onChange={(e) => setSelectedDate(e.target.value)}
            className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs dark:border-slate-700 dark:bg-slate-900"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2 rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-[#141720]">
          {calView === 'Monat' && (
            <>
              <div className="mb-3 flex items-center justify-between">
                <h2 className="font-display text-sm font-semibold">
                  {baseDate.toLocaleDateString('de-DE', { month: 'long', year: 'numeric' })}
                </h2>
              </div>
              <div className="grid grid-cols-7 gap-1.5 text-center text-[11px] font-semibold text-slate-500 pb-2">
                {['Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa', 'So'].map((d) => (
                  <div key={d}>{d}</div>
                ))}
              </div>
              <div className="grid grid-cols-7 gap-1.5">
                {Array.from({ length: firstWeekday }).map((_, i) => (
                  <div key={`empty-${i}`} className="h-20 rounded-xl bg-slate-50/50 dark:bg-slate-900/30" />
                ))}
                {Array.from({ length: daysInMonth }).map((_, idx) => {
                  const dayNum = idx + 1;
                  const iso = `${year}-${String(month + 1).padStart(2, '0')}-${String(dayNum).padStart(2, '0')}`;
                  const evs = events.filter((e) => e.date === iso);
                  const active = iso === selectedDate;
                  return (
                    <div
                      key={iso}
                      onClick={() => setSelectedDate(iso)}
                      className={`h-20 cursor-pointer overflow-hidden rounded-xl border p-1.5 text-left transition-colors ${
                        active
                          ? 'border-[var(--accent)] bg-[var(--accent-soft)]'
                          : 'border-slate-100 hover:border-slate-300 dark:border-slate-800'
                      }`}
                    >
                      <div className="font-mono-tabular text-[11px] font-semibold">{dayNum}</div>
                      <div className="mt-1 space-y-0.5">
                        {evs.slice(0, 2).map((ev) => (
                          <div key={ev.id} className="truncate rounded bg-[var(--accent)]/15 px-1 py-0.5 text-[10px] font-medium text-[var(--accent)]">
                            {ev.startTime} {ev.title}
                          </div>
                        ))}
                        {evs.length > 2 && <div className="text-[10px] text-slate-500">+{evs.length - 2} weitere</div>}
                      </div>
                    </div>
                  );
                })}
              </div>
            </>
          )}

          {calView === 'Woche' && (
            <div className="space-y-3">
              <h2 className="font-display text-sm font-semibold">Wochenansicht ab {selectedDate}</h2>
              {Array.from({ length: 7 }).map((_, i) => {
                const d = new Date(baseDate.getTime() + i * 86400000);
                const iso = d.toISOString().slice(0, 10);
                const list = events.filter((e) => e.date === iso);
                return (
                  <div key={iso} className="rounded-xl border border-slate-200 p-3 dark:border-slate-800">
                    <div className="mb-1 text-xs font-semibold">
                      {d.toLocaleDateString('de-DE', { weekday: 'long', day: '2-digit', month: '2-digit' })}
                    </div>
                    {list.length === 0 ? (
                      <div className="text-xs text-slate-400">Keine Termine</div>
                    ) : (
                      list.map((ev) => (
                        <div key={ev.id} className="text-xs text-slate-700 dark:text-slate-300">
                          <span className="font-mono-tabular font-semibold">{ev.startTime}–{ev.endTime}</span> · {ev.title} ({ev.type})
                        </div>
                      ))
                    )}
                  </div>
                );
              })}
            </div>
          )}

          {calView === 'Tag' && (
            <div className="space-y-3">
              <h2 className="font-display text-sm font-semibold">
                Tagesplan · {baseDate.toLocaleDateString('de-DE', { weekday: 'long', day: '2-digit', month: 'long' })}
              </h2>
              {dayEvents.length === 0 ? (
                <p className="py-10 text-center text-xs text-slate-500">Für diesen Tag liegen keine Termine vor.</p>
              ) : (
                dayEvents.map((ev) => (
                  <div key={ev.id} className="flex items-center justify-between rounded-xl border border-slate-200 p-3.5 dark:border-slate-800">
                    <div>
                      <div className="text-sm font-semibold">{ev.title}</div>
                      <div className="mt-0.5 flex items-center gap-3 text-xs text-slate-500">
                        <span className="font-mono-tabular">{ev.startTime}–{ev.endTime}</span>
                        <span>· {ev.type}</span>
                        <span>· Erinnerung {ev.reminderMinutes} Min. vorher</span>
                      </div>
                    </div>
                    <button onClick={() => onChangeEvents(events.filter((x) => x.id !== ev.id))} className="text-slate-400 hover:text-red-600">
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                ))
              )}
            </div>
          )}
        </div>

        {/* Right: Add Event & Selected Day Agenda */}
        <div className="space-y-5">
          <form onSubmit={addEvent} className="space-y-3 rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-[#141720]">
            <h3 className="font-display flex items-center gap-2 text-sm font-semibold">
              <CalendarDays className="h-4 w-4 text-[var(--accent)]" />
              Termin für {selectedDate}
            </h3>
            <input
              value={evTitle}
              onChange={(e) => setEvTitle(e.target.value)}
              placeholder="Titel (z.B. Klassenarbeit 8b)…"
              required
              className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs dark:border-slate-700 dark:bg-slate-900"
            />
            <div className="grid grid-cols-2 gap-2">
              <select
                value={evType}
                onChange={(e) => setEvType(e.target.value as CalendarEvent['type'])}
                className="rounded-xl border border-slate-200 bg-white px-2.5 py-2 text-xs dark:border-slate-700 dark:bg-slate-900"
              >
                <option value="Unterricht">Unterricht</option>
                <option value="Klassenarbeit">Klassenarbeit</option>
                <option value="Termin">Termin</option>
                <option value="Erinnerung">Erinnerung</option>
              </select>
              <select
                value={evClassId}
                onChange={(e) => setEvClassId(e.target.value)}
                className="rounded-xl border border-slate-200 bg-white px-2.5 py-2 text-xs dark:border-slate-700 dark:bg-slate-900"
              >
                <option value="">Ohne Klasse</option>
                {classes.map((c) => (
                  <option key={c.id} value={c.id}>Klasse {c.name}</option>
                ))}
              </select>
            </div>
            <div className="grid grid-cols-3 gap-2">
              <input type="time" value={evStart} onChange={(e) => setEvStart(e.target.value)} className="rounded-lg border border-slate-200 px-2 py-1.5 text-xs dark:border-slate-700 dark:bg-slate-900" />
              <input type="time" value={evEnd} onChange={(e) => setEvEnd(e.target.value)} className="rounded-lg border border-slate-200 px-2 py-1.5 text-xs dark:border-slate-700 dark:bg-slate-900" />
              <select value={evReminder} onChange={(e) => setEvReminder(Number(e.target.value))} className="rounded-lg border border-slate-200 bg-white px-1.5 py-1.5 text-xs dark:border-slate-700 dark:bg-slate-900">
                <option value={15}>15 Min.</option>
                <option value={30}>30 Min.</option>
                <option value={60}>60 Min.</option>
              </select>
            </div>
            <button type="submit" className="w-full rounded-xl bg-[var(--accent)] py-2 text-xs font-medium text-white">
              Termin speichern
            </button>
          </form>

          <div className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-[#141720]">
            <h3 className="font-display mb-3 text-sm font-semibold">Termine am {selectedDate}</h3>
            <div className="space-y-2">
              {dayEvents.length === 0 && <p className="text-xs text-slate-500">Keine Einträge für diesen Tag.</p>}
              {dayEvents.map((ev) => (
                <div key={ev.id} className="flex items-start justify-between rounded-xl border border-slate-100 p-3 dark:border-slate-800">
                  <div>
                    <div className="text-xs font-semibold">{ev.title}</div>
                    <div className="mt-1 flex items-center gap-2 text-[11px] text-slate-500">
                      <Clock className="h-3 w-3" /> {ev.startTime}–{ev.endTime} · <Bell className="h-3 w-3" /> {ev.reminderMinutes}m
                    </div>
                  </div>
                  <button onClick={() => onChangeEvents(events.filter((x) => x.id !== ev.id))} className="text-slate-400 hover:text-red-600">
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
