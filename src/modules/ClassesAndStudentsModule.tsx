import React, { useRef, useState } from 'react';
import {
  Plus,
  Trash2,
  Users,
  Grid3X3,
  CheckSquare,
  Download,
  Shuffle,
  ShieldCheck,
  Search,
  UserPlus,
} from 'lucide-react';
import { GradeEntry, SchoolClass, Student } from '../types/studio';
import { uid } from '../services/storage';
import { exportElementsToPdf } from '../services/exportService';

interface ClassesAndStudentsModuleProps {
  mode: 'classes' | 'students';
  classes: SchoolClass[];
  students: Student[];
  grades: GradeEntry[];
  onChangeClasses: (c: SchoolClass[]) => void;
  onChangeStudents: (s: Student[]) => void;
}

export const ClassesAndStudentsModule: React.FC<ClassesAndStudentsModuleProps> = ({
  mode,
  classes,
  students,
  grades,
  onChangeClasses,
  onChangeStudents,
}) => {
  const [selectedClassId, setSelectedClassId] = useState(classes[0]?.id || '');
  const [classTab, setClassTab] = useState<'list' | 'seating' | 'attendance' | 'groups'>('list');
  const [attendanceDate, setAttendanceDate] = useState(new Date().toISOString().slice(0, 10));
  const [selectedStudentId, setSelectedStudentId] = useState(students[0]?.id || '');
  const [searchQuery, setSearchQuery] = useState('');
  const [newClassName, setNewClassName] = useState('');
  const [newClassSubject, setNewClassSubject] = useState('Mathematik');
  const [newGroupName, setNewGroupName] = useState('');
  const [dragStudentId, setDragStudentId] = useState<string | null>(null);

  const seatingRef = useRef<HTMLDivElement | null>(null);

  const activeClass = classes.find((c) => c.id === selectedClassId) || classes[0];
  const classStudents = students.filter((s) => s.classId === activeClass?.id);

  const updateClass = (updater: (c: SchoolClass) => SchoolClass) => {
    if (!activeClass) return;
    onChangeClasses(classes.map((c) => (c.id === activeClass.id ? updater(c) : c)));
  };

  const addClass = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newClassName.trim()) return;
    const cls: SchoolClass = {
      id: uid('cls'),
      name: newClassName.trim(),
      subject: newClassSubject.trim() || 'Allgemein',
      gradeLevel: `Klasse ${newClassName.trim()}`,
      room: 'Raum 101',
      seatCols: 6,
      seatRows: 4,
      seats: {},
      groups: [],
      attendance: {},
    };
    onChangeClasses([...classes, cls]);
    setSelectedClassId(cls.id);
    setNewClassName('');
  };

  const addStudent = (classId: string) => {
    const st: Student = {
      id: uid('stu'),
      firstName: 'Vorname',
      lastName: 'Nachname',
      classId,
      email: '',
      parentContact: '',
      learningLevel: 'Basis',
      progressNote: '',
      remarks: '',
    };
    onChangeStudents([...students, st]);
    setSelectedStudentId(st.id);
  };

  const randomizeSeating = () => {
    if (!activeClass) return;
    const shuffled = [...classStudents].sort(() => Math.random() - 0.5);
    const nextSeats: Record<string, string> = {};
    let idx = 0;
    for (let r = 0; r < activeClass.seatRows; r++) {
      for (let c = 0; c < activeClass.seatCols; c++) {
        if (idx < shuffled.length) {
          nextSeats[`${r}:${c}`] = shuffled[idx].id;
          idx++;
        }
      }
    }
    updateClass((c) => ({ ...c, seats: nextSeats }));
  };

  const getAbsenceStats = (studentId: string) => {
    const cls = classes.find((c) => c.id === students.find((s) => s.id === studentId)?.classId);
    if (!cls) return { fehlend: 0, verspaetet: 0 };
    let fehlend = 0;
    let verspaetet = 0;
    Object.values(cls.attendance).forEach((dayMap) => {
      if (dayMap[studentId] === 'fehlend') fehlend++;
      if (dayMap[studentId] === 'verspätet') verspaetet++;
    });
    return { fehlend, verspaetet };
  };

  const filteredStudents = students.filter((s) =>
    `${s.firstName} ${s.lastName}`.toLowerCase().includes(searchQuery.toLowerCase())
  );
  const activeStudent = students.find((s) => s.id === selectedStudentId) || filteredStudents[0] || students[0];

  if (mode === 'students') {
    const stuGrades = activeStudent ? grades.filter((g) => g.studentId === activeStudent.id) : [];
    const avg =
      stuGrades.length > 0
        ? (
            stuGrades.reduce((acc, g) => acc + g.gradeValue * g.weight, 0) /
            Math.max(1, stuGrades.reduce((acc, g) => acc + g.weight, 0))
          ).toFixed(2)
        : '—';
    const abs = activeStudent ? getAbsenceStats(activeStudent.id) : { fehlend: 0, verspaetet: 0 };

    return (
      <div className="flex h-full overflow-hidden">
        <div className="flex w-72 shrink-0 flex-col border-r border-slate-200 bg-white dark:border-slate-800 dark:bg-[#141720]">
          <div className="flex items-center justify-between border-b border-slate-200 px-4 py-3 dark:border-slate-800">
            <span className="font-display text-xs font-semibold">Schüler ({students.length})</span>
            <button
              onClick={() => addStudent(activeClass?.id || '')}
              className="flex items-center gap-1 rounded-lg bg-[var(--accent)] px-2.5 py-1.5 text-xs font-medium text-white"
            >
              <UserPlus className="h-3.5 w-3.5" /> Neu
            </button>
          </div>
          <div className="border-b border-slate-100 p-2.5 dark:border-slate-800">
            <div className="flex items-center gap-2 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 dark:border-slate-700 dark:bg-slate-900">
              <Search className="h-3.5 w-3.5 text-slate-400" />
              <input
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Schüler suchen…"
                className="w-full bg-transparent text-xs outline-none"
              />
            </div>
          </div>
          <div className="flex-1 space-y-1 overflow-y-auto p-2">
            {filteredStudents.length === 0 && (
              <p className="p-3 text-center text-[11px] text-slate-500">Noch keine Schüler angelegt.</p>
            )}
            {filteredStudents.map((st) => {
              const cls = classes.find((c) => c.id === st.classId);
              return (
                <div
                  key={st.id}
                  onClick={() => setSelectedStudentId(st.id)}
                  className={`cursor-pointer rounded-xl px-3 py-2.5 text-xs ${
                    st.id === activeStudent?.id
                      ? 'bg-[var(--accent-soft)] font-semibold text-[var(--accent)]'
                      : 'text-slate-700 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800'
                  }`}
                >
                  <div>{st.firstName} {st.lastName}</div>
                  <div className="text-[11px] font-normal text-slate-500">
                    Klasse {cls?.name || '—'} · {st.learningLevel}
                  </div>
                </div>
              );
            })}
          </div>
          <div className="flex items-center gap-2 border-t border-slate-200 bg-slate-50 px-3 py-2.5 text-[11px] text-slate-500 dark:border-slate-800 dark:bg-slate-900">
            <ShieldCheck className="h-4 w-4 shrink-0 text-emerald-600" />
            <span>Schülerdaten werden ausschließlich lokal im Browser gespeichert.</span>
          </div>
        </div>

        {activeStudent ? (
          <div className="flex-1 overflow-y-auto p-6">
            <div className="mx-auto max-w-4xl space-y-6">
              <div className="flex items-center justify-between rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-[#141720]">
                <div>
                  <h2 className="font-display text-xl font-semibold text-slate-900 dark:text-white">
                    {activeStudent.firstName} {activeStudent.lastName}
                  </h2>
                  <p className="text-xs text-slate-500">
                    Klasse {classes.find((c) => c.id === activeStudent.classId)?.name} · Lernstand: {activeStudent.learningLevel}
                  </p>
                </div>
                <div className="flex items-center gap-6 text-right">
                  <div>
                    <div className="text-[11px] text-slate-500">Notenschnitt</div>
                    <div className="font-mono-tabular text-lg font-semibold text-slate-900 dark:text-white">{avg}</div>
                  </div>
                  <div>
                    <div className="text-[11px] text-slate-500">Fehltage / Verspätungen</div>
                    <div className="font-mono-tabular text-lg font-semibold text-slate-900 dark:text-white">
                      {abs.fehlend} / {abs.verspaetet}
                    </div>
                  </div>
                  <button
                    onClick={() => onChangeStudents(students.filter((s) => s.id !== activeStudent.id))}
                    className="rounded-lg border border-red-200 p-2 text-red-600 hover:bg-red-50 dark:border-red-900/50"
                    title="Schüler entfernen"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>

              <div className="rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-[#141720]">
                <h3 className="font-display mb-4 text-sm font-semibold">Stammdaten & Lernfortschritt</h3>
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label className="mb-1 block text-xs text-slate-500">Vorname</label>
                    <input
                      value={activeStudent.firstName}
                      onChange={(e) =>
                        onChangeStudents(students.map((s) => (s.id === activeStudent.id ? { ...s, firstName: e.target.value } : s)))
                      }
                      className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-900"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs text-slate-500">Nachname</label>
                    <input
                      value={activeStudent.lastName}
                      onChange={(e) =>
                        onChangeStudents(students.map((s) => (s.id === activeStudent.id ? { ...s, lastName: e.target.value } : s)))
                      }
                      className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-900"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs text-slate-500">Klasse</label>
                    <select
                      value={activeStudent.classId}
                      onChange={(e) =>
                        onChangeStudents(students.map((s) => (s.id === activeStudent.id ? { ...s, classId: e.target.value } : s)))
                      }
                      className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-900"
                    >
                      {classes.map((c) => (
                        <option key={c.id} value={c.id}>{c.name} ({c.subject})</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="mb-1 block text-xs text-slate-500">Lernniveau</label>
                    <select
                      value={activeStudent.learningLevel}
                      onChange={(e) =>
                        onChangeStudents(
                          students.map((s) =>
                            s.id === activeStudent.id
                              ? { ...s, learningLevel: e.target.value as Student['learningLevel'] }
                              : s
                          )
                        )
                      }
                      className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-900"
                    >
                      <option value="Förderbedarf">Förderbedarf</option>
                      <option value="Basis">Basis</option>
                      <option value="Fortgeschritten">Fortgeschritten</option>
                      <option value="Exzellent">Exzellent</option>
                    </select>
                  </div>
                  <div>
                    <label className="mb-1 block text-xs text-slate-500">E-Mail</label>
                    <input
                      value={activeStudent.email}
                      onChange={(e) =>
                        onChangeStudents(students.map((s) => (s.id === activeStudent.id ? { ...s, email: e.target.value } : s)))
                      }
                      className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-900"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs text-slate-500">Elternkontakt</label>
                    <input
                      value={activeStudent.parentContact}
                      onChange={(e) =>
                        onChangeStudents(students.map((s) => (s.id === activeStudent.id ? { ...s, parentContact: e.target.value } : s)))
                      }
                      className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-900"
                    />
                  </div>
                </div>
                <div className="mt-4 space-y-3">
                  <div>
                    <label className="mb-1 block text-xs text-slate-500">Lernfortschritt & Förderhinweise</label>
                    <textarea
                      rows={3}
                      value={activeStudent.progressNote}
                      onChange={(e) =>
                        onChangeStudents(students.map((s) => (s.id === activeStudent.id ? { ...s, progressNote: e.target.value } : s)))
                      }
                      className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-900"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs text-slate-500">Bemerkungen</label>
                    <input
                      value={activeStudent.remarks}
                      onChange={(e) =>
                        onChangeStudents(students.map((s) => (s.id === activeStudent.id ? { ...s, remarks: e.target.value } : s)))
                      }
                      className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-900"
                    />
                  </div>
                </div>
              </div>

              <div className="rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-[#141720]">
                <h3 className="font-display mb-3 text-sm font-semibold">Notenübersicht</h3>
                {stuGrades.length === 0 ? (
                  <p className="text-xs text-slate-500">Noch keine Noten für diesen Schüler eingetragen.</p>
                ) : (
                  <table className="w-full text-left text-xs">
                    <thead>
                      <tr className="border-b border-slate-200 text-slate-500 dark:border-slate-800">
                        <th className="py-2">Datum</th>
                        <th className="py-2">Leistung</th>
                        <th className="py-2">Kategorie</th>
                        <th className="py-2 text-right">Gewicht</th>
                        <th className="py-2 text-right">Note</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                      {stuGrades.map((g) => (
                        <tr key={g.id}>
                          <td className="font-mono-tabular py-2">{g.date}</td>
                          <td className="py-2 font-medium">{g.title}</td>
                          <td className="py-2">{g.category}</td>
                          <td className="font-mono-tabular py-2 text-right">×{g.weight}</td>
                          <td className="font-mono-tabular py-2 text-right font-semibold">{g.gradeValue.toFixed(1)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                )}
              </div>
            </div>
          </div>
        ) : (
          <div className="flex flex-1 items-center justify-center p-8">
            <div className="max-w-md rounded-2xl border border-dashed border-slate-300 bg-white p-8 text-center dark:border-slate-700 dark:bg-[#141720]">
              <UserPlus className="mx-auto mb-3 h-9 w-9 text-[var(--accent)]" />
              <h3 className="font-display text-base font-semibold text-slate-900 dark:text-white">
                Noch keine Schüler eingetragen
              </h3>
              <p className="mt-1.5 text-xs text-slate-500">
                Legen Sie Schülerinnen und Schüler an, um Lernstand, Förderhinweise, Fehlzeiten und Noten übersichtlich zu verwalten.
              </p>
              <button
                onClick={() => addStudent(activeClass?.id || '')}
                className="mt-5 inline-flex items-center gap-1.5 rounded-xl bg-[var(--accent)] px-4 py-2 text-xs font-medium text-white"
              >
                <Plus className="h-4 w-4" /> Ersten Schüler hinzufügen
              </button>
            </div>
          </div>
        )}
      </div>
    );
  }

  // mode === 'classes'
  return (
    <div className="print-shell flex h-full overflow-hidden">
      {/* Left Class List */}
      <div className="no-print flex w-64 shrink-0 flex-col border-r border-slate-200 bg-white dark:border-slate-800 dark:bg-[#141720]">
        <div className="border-b border-slate-200 p-3 dark:border-slate-800">
          <div className="font-display mb-2 text-xs font-semibold">Klassen ({classes.length})</div>
          <form onSubmit={addClass} className="space-y-1.5">
            <input
              value={newClassName}
              onChange={(e) => setNewClassName(e.target.value)}
              placeholder="Klasse (z.B. 10c)"
              className="w-full rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs dark:border-slate-700 dark:bg-slate-900"
            />
            <div className="flex gap-1.5">
              <input
                value={newClassSubject}
                onChange={(e) => setNewClassSubject(e.target.value)}
                placeholder="Fach"
                className="flex-1 rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs dark:border-slate-700 dark:bg-slate-900"
              />
              <button
                type="submit"
                className="rounded-lg bg-[var(--accent)] px-3 py-1.5 text-xs font-medium text-white"
              >
                +
              </button>
            </div>
          </form>
        </div>
        <div className="flex-1 space-y-1 overflow-y-auto p-2">
          {classes.map((cls) => (
            <div
              key={cls.id}
              onClick={() => setSelectedClassId(cls.id)}
              className={`group flex cursor-pointer items-center justify-between rounded-xl px-3 py-2.5 text-xs ${
                cls.id === activeClass?.id
                  ? 'bg-[var(--accent-soft)] font-semibold text-[var(--accent)]'
                  : 'text-slate-700 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800'
              }`}
            >
              <div>
                <div>Klasse {cls.name}</div>
                <div className="text-[11px] font-normal text-slate-500">
                  {cls.subject} · {students.filter((s) => s.classId === cls.id).length} Schüler
                </div>
              </div>
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  onChangeClasses(classes.filter((c) => c.id !== cls.id));
                }}
                className="hidden text-red-500 group-hover:block"
              >
                <Trash2 className="h-3.5 w-3.5" />
              </button>
            </div>
          ))}
        </div>
      </div>

      {/* Main Class Area */}
      {activeClass ? (
        <div className="print-shell flex flex-1 flex-col overflow-hidden">
          <div className="no-print flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 bg-white px-5 py-3 dark:border-slate-800 dark:bg-[#141720]">
            <div>
              <h2 className="font-display text-base font-semibold">
                Klasse {activeClass.name} · {activeClass.subject}
              </h2>
              <p className="text-xs text-slate-500">
                {activeClass.room} · {classStudents.length} Schülerinnen und Schüler
              </p>
            </div>
            <div className="flex items-center gap-1 rounded-xl bg-slate-100 p-1 dark:bg-slate-800">
              {[
                { id: 'list', label: 'Klassenliste', icon: Users },
                { id: 'seating', label: 'Sitzplan', icon: Grid3X3 },
                { id: 'attendance', label: 'Anwesenheit', icon: CheckSquare },
                { id: 'groups', label: 'Gruppen', icon: Users },
              ].map((t) => {
                const Icon = t.icon;
                return (
                  <button
                    key={t.id}
                    onClick={() => setClassTab(t.id as typeof classTab)}
                    className={`flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium ${
                      classTab === t.id ? 'bg-white text-slate-900 shadow-xs dark:bg-slate-700 dark:text-white' : 'text-slate-600 dark:text-slate-300'
                    }`}
                  >
                    <Icon className="h-3.5 w-3.5" />
                    {t.label}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="print-scroll-area flex-1 overflow-y-auto p-6">
            {classTab === 'list' && (
              <div className="mx-auto max-w-4xl space-y-4 rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-[#141720]">
                <div className="flex items-center justify-between">
                  <h3 className="font-display text-sm font-semibold">Klassenliste</h3>
                  <button
                    onClick={() => addStudent(activeClass.id)}
                    className="flex items-center gap-1.5 rounded-lg bg-[var(--accent)] px-3 py-1.5 text-xs font-medium text-white"
                  >
                    <Plus className="h-3.5 w-3.5" /> Schüler hinzufügen
                  </button>
                </div>
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="border-b border-slate-200 text-slate-500 dark:border-slate-800">
                      <th className="py-2">Nr.</th>
                      <th className="py-2">Vorname</th>
                      <th className="py-2">Nachname</th>
                      <th className="py-2">Lernniveau</th>
                      <th className="py-2">Bemerkung</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                    {classStudents.map((st, i) => (
                      <tr key={st.id}>
                        <td className="font-mono-tabular py-2 text-slate-400">{i + 1}</td>
                        <td className="py-2 pr-2">
                          <input
                            value={st.firstName}
                            onChange={(e) =>
                              onChangeStudents(students.map((x) => (x.id === st.id ? { ...x, firstName: e.target.value } : x)))
                            }
                            className="w-full rounded border border-slate-200 px-2 py-1 dark:border-slate-700 dark:bg-slate-900"
                          />
                        </td>
                        <td className="py-2 pr-2">
                          <input
                            value={st.lastName}
                            onChange={(e) =>
                              onChangeStudents(students.map((x) => (x.id === st.id ? { ...x, lastName: e.target.value } : x)))
                            }
                            className="w-full rounded border border-slate-200 px-2 py-1 dark:border-slate-700 dark:bg-slate-900"
                          />
                        </td>
                        <td className="py-2 pr-2">{st.learningLevel}</td>
                        <td className="py-2 text-slate-500">{st.remarks || '—'}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}

            {classTab === 'seating' && (
              <div className="mx-auto max-w-5xl space-y-4">
                <div className="no-print flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-[#141720]">
                  <div className="flex items-center gap-3 text-xs">
                    <label>
                      Reihen:
                      <input
                        type="number"
                        min={2}
                        max={8}
                        value={activeClass.seatRows}
                        onChange={(e) => updateClass((c) => ({ ...c, seatRows: Number(e.target.value) || 4 }))}
                        className="ml-1.5 w-14 rounded border border-slate-200 px-2 py-1 dark:border-slate-700 dark:bg-slate-900"
                      />
                    </label>
                    <label>
                      Spalten:
                      <input
                        type="number"
                        min={2}
                        max={10}
                        value={activeClass.seatCols}
                        onChange={(e) => updateClass((c) => ({ ...c, seatCols: Number(e.target.value) || 6 }))}
                        className="ml-1.5 w-14 rounded border border-slate-200 px-2 py-1 dark:border-slate-700 dark:bg-slate-900"
                      />
                    </label>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={randomizeSeating}
                      className="flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium hover:bg-slate-50 dark:border-slate-700"
                    >
                      <Shuffle className="h-3.5 w-3.5" /> Zufällig verteilen
                    </button>
                    <button
                      onClick={() =>
                        seatingRef.current &&
                        exportElementsToPdf([seatingRef.current], `Sitzplan ${activeClass.name}`, 'landscape', 'a4', {
                          marginMm: 10,
                        })
                      }
                      className="flex items-center gap-1.5 rounded-lg bg-[var(--accent)] px-3 py-1.5 text-xs font-medium text-white"
                    >
                      <Download className="h-3.5 w-3.5" /> Sitzplan PDF
                    </button>
                  </div>
                </div>

                <div ref={seatingRef} className="print-flow-page rounded-2xl border border-slate-200 bg-white p-6 text-slate-900 dark:border-slate-800 dark:bg-[#141720] dark:text-white">
                  <div className="mb-6 rounded-xl border border-slate-300 bg-slate-100 py-2 text-center text-xs font-semibold text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200">
                    Tafel / Lehrerpult — Klasse {activeClass.name} ({activeClass.room})
                  </div>
                  <div
                    style={{ gridTemplateColumns: `repeat(${activeClass.seatCols}, minmax(0, 1fr))` }}
                    className="grid gap-3"
                  >
                    {Array.from({ length: activeClass.seatRows }).map((_, r) =>
                      Array.from({ length: activeClass.seatCols }).map((__, c) => {
                        const key = `${r}:${c}`;
                        const stuId = activeClass.seats[key];
                        const stu = students.find((s) => s.id === stuId);
                        return (
                          <div
                            key={key}
                            draggable={Boolean(stu)}
                            onDragStart={() => stu && setDragStudentId(stu.id)}
                            onDragOver={(e) => e.preventDefault()}
                            onDrop={() => {
                              if (!dragStudentId) return;
                              updateClass((cls) => {
                                const next = { ...cls.seats };
                                Object.keys(next).forEach((k) => {
                                  if (next[k] === dragStudentId) delete next[k];
                                });
                                next[key] = dragStudentId;
                                return { ...cls, seats: next };
                              });
                              setDragStudentId(null);
                            }}
                            className="flex h-20 flex-col justify-between rounded-xl border border-slate-200 bg-slate-50 p-2.5 text-xs dark:border-slate-700 dark:bg-slate-900"
                          >
                            <select
                              value={stuId || ''}
                              onChange={(e) => {
                                const val = e.target.value;
                                updateClass((cls) => {
                                  const next = { ...cls.seats };
                                  if (!val) delete next[key];
                                  else next[key] = val;
                                  return { ...cls, seats: next };
                                });
                              }}
                              className="w-full bg-transparent text-xs font-medium outline-none"
                            >
                              <option value="">Freier Platz</option>
                              {classStudents.map((s) => (
                                <option key={s.id} value={s.id}>
                                  {s.firstName} {s.lastName}
                                </option>
                              ))}
                            </select>
                            <span className="font-mono-tabular text-[10px] text-slate-400">
                              Platz {r + 1}.{c + 1}
                            </span>
                          </div>
                        );
                      })
                    )}
                  </div>
                </div>
              </div>
            )}

            {classTab === 'attendance' && (
              <div className="mx-auto max-w-4xl space-y-4 rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-[#141720]">
                <div className="flex items-center justify-between">
                  <h3 className="font-display text-sm font-semibold">Anwesenheit & Fehlzeiten</h3>
                  <input
                    type="date"
                    value={attendanceDate}
                    onChange={(e) => setAttendanceDate(e.target.value)}
                    className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs dark:border-slate-700 dark:bg-slate-900"
                  />
                </div>
                <div className="divide-y divide-slate-100 dark:divide-slate-800">
                  {classStudents.map((st) => {
                    const status = activeClass.attendance[attendanceDate]?.[st.id] || 'anwesend';
                    return (
                      <div key={st.id} className="flex items-center justify-between py-3 text-xs">
                        <span className="font-medium">{st.firstName} {st.lastName}</span>
                        <div className="flex gap-1.5">
                          {(['anwesend', 'fehlend', 'verspätet', 'entschuldigt'] as const).map((opt) => (
                            <button
                              key={opt}
                              onClick={() =>
                                updateClass((c) => ({
                                  ...c,
                                  attendance: {
                                    ...c.attendance,
                                    [attendanceDate]: {
                                      ...(c.attendance[attendanceDate] || {}),
                                      [st.id]: opt,
                                    },
                                  },
                                }))
                              }
                              className={`rounded-lg border px-2.5 py-1 capitalize ${
                                status === opt
                                  ? opt === 'anwesend'
                                    ? 'border-emerald-500 bg-emerald-50 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-300'
                                    : opt === 'fehlend'
                                    ? 'border-red-500 bg-red-50 text-red-700 dark:bg-red-950/40 dark:text-red-300'
                                    : 'border-amber-500 bg-amber-50 text-amber-700 dark:bg-amber-950/40 dark:text-amber-300'
                                  : 'border-slate-200 text-slate-600 dark:border-slate-700 dark:text-slate-400'
                              }`}
                            >
                              {opt}
                            </button>
                          ))}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {classTab === 'groups' && (
              <div className="mx-auto max-w-4xl space-y-4">
                <div className="flex gap-2 rounded-2xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-[#141720]">
                  <input
                    value={newGroupName}
                    onChange={(e) => setNewGroupName(e.target.value)}
                    placeholder="Neue Gruppe (z.B. Projektgruppe Klima)…"
                    className="flex-1 rounded-xl border border-slate-200 px-3 py-2 text-xs dark:border-slate-700 dark:bg-slate-900"
                  />
                  <button
                    onClick={() => {
                      if (!newGroupName.trim()) return;
                      updateClass((c) => ({
                        ...c,
                        groups: [
                          ...c.groups,
                          { id: uid('grp'), name: newGroupName.trim(), color: '#0071e3', studentIds: [] },
                        ],
                      }));
                      setNewGroupName('');
                    }}
                    className="rounded-xl bg-[var(--accent)] px-4 py-2 text-xs font-medium text-white"
                  >
                    Gruppe erstellen
                  </button>
                </div>

                <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                  {activeClass.groups.map((grp) => (
                    <div key={grp.id} className="rounded-2xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-[#141720]">
                      <div className="mb-3 flex items-center justify-between">
                        <h4 className="font-display text-sm font-semibold">{grp.name}</h4>
                        <button
                          onClick={() =>
                            updateClass((c) => ({ ...c, groups: c.groups.filter((g) => g.id !== grp.id) }))
                          }
                          className="text-slate-400 hover:text-red-600"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                      <div className="space-y-1.5">
                        {classStudents.map((st) => {
                          const inGroup = grp.studentIds.includes(st.id);
                          return (
                            <label key={st.id} className="flex cursor-pointer items-center gap-2 text-xs">
                              <input
                                type="checkbox"
                                checked={inGroup}
                                onChange={() =>
                                  updateClass((c) => ({
                                    ...c,
                                    groups: c.groups.map((g) =>
                                      g.id === grp.id
                                        ? {
                                            ...g,
                                            studentIds: inGroup
                                              ? g.studentIds.filter((id) => id !== st.id)
                                              : [...g.studentIds, st.id],
                                          }
                                        : g
                                    ),
                                  }))
                                }
                                className="rounded accent-[var(--accent)]"
                              />
                              <span>{st.firstName} {st.lastName}</span>
                            </label>
                          );
                        })}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      ) : (
        <div className="flex flex-1 items-center justify-center p-8">
          <div className="max-w-md rounded-2xl border border-dashed border-slate-300 bg-white p-8 text-center dark:border-slate-700 dark:bg-[#141720]">
            <Users className="mx-auto mb-3 h-9 w-9 text-[var(--accent)]" />
            <h3 className="font-display text-base font-semibold text-slate-900 dark:text-white">
              Noch keine Klasse angelegt
            </h3>
            <p className="mt-1.5 text-xs text-slate-500">
              Geben Sie links oben eine Klasse (z. B. 8a) und ein Fach ein, um Klassenlisten, Sitzpläne, Anwesenheit und Gruppen zu verwalten.
            </p>
          </div>
        </div>
      )}
    </div>
  );
};
