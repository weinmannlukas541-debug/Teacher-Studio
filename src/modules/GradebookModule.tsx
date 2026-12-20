import React, { useRef, useState } from 'react';
import { Plus, Trash2, Download, Calculator } from 'lucide-react';
import { GradeEntry, SchoolClass, Student, TeacherSettings } from '../types/studio';
import { uid } from '../services/storage';
import { exportArrayToCsv, exportElementsToPdf } from '../services/exportService';

interface GradebookModuleProps {
  classes: SchoolClass[];
  students: Student[];
  grades: GradeEntry[];
  settings: TeacherSettings;
  onChangeGrades: (g: GradeEntry[]) => void;
  onChangeSettings: (s: TeacherSettings) => void;
  onOpenGradeCalculator?: () => void;
}

export const GradebookModule: React.FC<GradebookModuleProps> = ({
  classes,
  students,
  grades,
  settings,
  onChangeGrades,
  onChangeSettings,
  onOpenGradeCalculator,
}) => {
  const [selectedClassId, setSelectedClassId] = useState(classes[0]?.id || '');
  const [studentId, setStudentId] = useState('');
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState<GradeEntry['category']>('Schriftlich');
  const [weight, setWeight] = useState(1);
  const [score, setScore] = useState(18);
  const [maxScore, setMaxScore] = useState(20);
  const [manualGrade, setManualGrade] = useState('');
  const [comment, setComment] = useState('');

  const printRef = useRef<HTMLDivElement | null>(null);
  const activeClass = classes.find((c) => c.id === selectedClassId) || classes[0];
  const classStudents = students.filter((s) => s.classId === activeClass?.id);
  const classGrades = grades.filter((g) => g.classId === activeClass?.id);

  const computeGradeFromScore = (s: number, max: number): number => {
    const pct = max > 0 ? (s / max) * 100 : 0;
    if (settings.gradingSystem === 'percent') return Math.round(pct);
    if (settings.gradingSystem === '0-15') {
      return Math.max(0, Math.min(15, Math.round((pct / 100) * 15)));
    }
    if (pct >= 87) return 1.0;
    if (pct >= 75) return 2.0;
    if (pct >= 60) return 3.0;
    if (pct >= 45) return 4.0;
    if (pct >= 25) return 5.0;
    return 6.0;
  };

  const addGrade = (e: React.FormEvent) => {
    e.preventDefault();
    const targetStu = studentId || classStudents[0]?.id;
    if (!activeClass || !targetStu || !title.trim()) return;
    const computed = manualGrade.trim()
      ? Number(manualGrade.replace(',', '.'))
      : computeGradeFromScore(score, maxScore);

    const entry: GradeEntry = {
      id: uid('gr'),
      studentId: targetStu,
      classId: activeClass.id,
      subject: activeClass.subject,
      title: title.trim(),
      category,
      weight: Number(weight) || 1,
      score,
      maxScore,
      gradeValue: Number.isNaN(computed) ? 3.0 : computed,
      date: new Date().toISOString().slice(0, 10),
      comment: comment.trim(),
    };
    onChangeGrades([entry, ...grades]);
    setTitle('');
    setManualGrade('');
    setComment('');
  };

  const getStudentAverage = (stuId: string): number | null => {
    const list = classGrades.filter((g) => g.studentId === stuId);
    if (list.length === 0) return null;
    const totalW = list.reduce((a, g) => a + g.weight, 0);
    const sum = list.reduce((a, g) => a + g.gradeValue * g.weight, 0);
    return totalW > 0 ? sum / totalW : null;
  };

  const classAvg = (() => {
    const avgs = classStudents.map((s) => getStudentAverage(s.id)).filter((v): v is number => v !== null);
    if (avgs.length === 0) return '—';
    return (avgs.reduce((a, b) => a + b, 0) / avgs.length).toFixed(2).replace('.', ',');
  })();

  const handleExportCsv = () => {
    if (!activeClass) return;
    const rows = classStudents.map((s) => {
      const avg = getStudentAverage(s.id);
      const count = classGrades.filter((g) => g.studentId === s.id).length;
      return [`${s.firstName} ${s.lastName}`, activeClass.name, activeClass.subject, count, avg !== null ? avg.toFixed(2) : '—'];
    });
    exportArrayToCsv(['Schüler/in', 'Klasse', 'Fach', 'Einträge', 'Durchschnitt'], rows, `Noten_${activeClass.name}`);
  };

  return (
    <div className="print-scroll-area mx-auto max-w-7xl space-y-6 p-6 lg:p-8">
      <div className="no-print flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 pb-5 dark:border-slate-800">
        <div>
          <h1 className="font-display text-2xl font-semibold text-slate-900 dark:text-white">
            Notenbuch & Bewertung
          </h1>
          <p className="text-xs text-slate-500">
            Gewichtete Durchschnitte, schriftliche & mündliche Leistungen, Notenschlüssel und Export
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <select
            value={activeClass?.id || ''}
            onChange={(e) => setSelectedClassId(e.target.value)}
            className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-medium dark:border-slate-700 dark:bg-slate-900"
          >
            {classes.map((c) => (
              <option key={c.id} value={c.id}>
                Klasse {c.name} · {c.subject}
              </option>
            ))}
          </select>

          <select
            value={settings.gradingSystem}
            onChange={(e) =>
              onChangeSettings({ ...settings, gradingSystem: e.target.value as TeacherSettings['gradingSystem'] })
            }
            className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-medium dark:border-slate-700 dark:bg-slate-900"
          >
            <option value="1-6">Noten 1–6 (Sek I)</option>
            <option value="0-15">Punkte 0–15 (Oberstufe)</option>
            <option value="percent">Prozent (0–100%)</option>
          </select>

          {onOpenGradeCalculator && (
            <button
              onClick={onOpenGradeCalculator}
              className="flex items-center gap-1.5 rounded-xl border border-slate-200 px-3 py-2 text-xs font-medium text-slate-700 hover:border-[var(--accent)] hover:text-[var(--accent)] dark:border-slate-700 dark:text-slate-200"
            >
              <Calculator className="h-3.5 w-3.5" /> Notenrechner
            </button>
          )}

          <button
            onClick={handleExportCsv}
            className="rounded-xl border border-slate-200 px-3 py-2 text-xs font-medium hover:bg-slate-50 dark:border-slate-700"
          >
            CSV Export
          </button>
          <button
            onClick={() =>
              printRef.current &&
              exportElementsToPdf([printRef.current], `Notenliste_${activeClass?.name || ''}`, 'portrait', 'a4', {
                marginMm: 10,
              })
            }
            className="flex items-center gap-1.5 rounded-xl bg-[var(--accent)] px-3.5 py-2 text-xs font-medium text-white"
          >
            <Download className="h-3.5 w-3.5" /> PDF Export
          </button>
        </div>
      </div>

      {(!activeClass || classStudents.length === 0) ? (
        <div className="no-print rounded-2xl border border-dashed border-slate-300 bg-white p-8 text-center dark:border-slate-700 dark:bg-[#141720]">
          <p className="text-sm font-semibold text-slate-800 dark:text-slate-100">
            {!activeClass
              ? 'Noch keine Klasse angelegt.'
              : `In Klasse ${activeClass.name} sind noch keine Schüler eingetragen.`}
          </p>
          <p className="mt-1 text-xs text-slate-500">
            Legen Sie zuerst im Bereich „Klassen“ oder „Schüler“ Ihre Lerngruppen und Schülerinnen/Schüler an, um Noten einzutragen.
          </p>
        </div>
      ) : (
      <form
        onSubmit={addGrade}
        className="no-print grid grid-cols-1 gap-3 rounded-2xl border border-slate-200 bg-white p-5 sm:grid-cols-2 lg:grid-cols-6 dark:border-slate-800 dark:bg-[#141720]"
      >
        <div>
          <label className="mb-1 block text-[11px] text-slate-500">Schüler/in</label>
          <select
            value={studentId || classStudents[0]?.id || ''}
            onChange={(e) => setStudentId(e.target.value)}
            className="w-full rounded-lg border border-slate-200 bg-white px-2.5 py-2 text-xs dark:border-slate-700 dark:bg-slate-900"
          >
            {classStudents.map((s) => (
              <option key={s.id} value={s.id}>{s.firstName} {s.lastName}</option>
            ))}
          </select>
        </div>
        <div>
          <label className="mb-1 block text-[11px] text-slate-500">Leistung / Titel</label>
          <input
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="z.B. Vokabeltest 2"
            required
            className="w-full rounded-lg border border-slate-200 px-2.5 py-2 text-xs dark:border-slate-700 dark:bg-slate-900"
          />
        </div>
        <div>
          <label className="mb-1 block text-[11px] text-slate-500">Kategorie & Gewicht</label>
          <div className="flex gap-1.5">
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value as GradeEntry['category'])}
              className="flex-1 rounded-lg border border-slate-200 bg-white px-2 py-2 text-xs dark:border-slate-700 dark:bg-slate-900"
            >
              <option value="Schriftlich">Schriftlich</option>
              <option value="Mündlich">Mündlich</option>
              <option value="Prüfung">Prüfung</option>
              <option value="Projekt">Projekt</option>
            </select>
            <input
              type="number"
              min={0.5}
              step={0.5}
              value={weight}
              onChange={(e) => setWeight(Number(e.target.value) || 1)}
              className="w-14 rounded-lg border border-slate-200 px-2 py-2 text-xs dark:border-slate-700 dark:bg-slate-900"
              title="Gewichtung"
            />
          </div>
        </div>
        <div>
          <label className="mb-1 block text-[11px] text-slate-500">Punkte (von Max.)</label>
          <div className="flex items-center gap-1">
            <input
              type="number"
              value={score}
              onChange={(e) => setScore(Number(e.target.value))}
              className="w-full rounded-lg border border-slate-200 px-2 py-2 text-xs dark:border-slate-700 dark:bg-slate-900"
            />
            <span className="text-xs text-slate-400">/</span>
            <input
              type="number"
              value={maxScore}
              onChange={(e) => setMaxScore(Number(e.target.value) || 1)}
              className="w-full rounded-lg border border-slate-200 px-2 py-2 text-xs dark:border-slate-700 dark:bg-slate-900"
            />
          </div>
        </div>
        <div>
          <label className="mb-1 block text-[11px] text-slate-500">
            Note (auto: {computeGradeFromScore(score, maxScore)})
          </label>
          <input
            value={manualGrade}
            onChange={(e) => setManualGrade(e.target.value)}
            placeholder="Optional manuell"
            className="w-full rounded-lg border border-slate-200 px-2.5 py-2 text-xs dark:border-slate-700 dark:bg-slate-900"
          />
        </div>
        <div className="flex items-end">
          <button
            type="submit"
            className="flex w-full items-center justify-center gap-1.5 rounded-lg bg-[var(--accent)] px-3 py-2 text-xs font-medium text-white hover:bg-[var(--accent-hover)]"
          >
            <Plus className="h-4 w-4" /> Note eintragen
          </button>
        </div>
      </form>
      )}

      {/* Printable Gradebook Overview */}
      <div ref={printRef} className="print-flow-page space-y-6">
        <div className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-[#141720]">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="font-display text-sm font-semibold">
              Notenübersicht · Klasse {activeClass?.name} ({activeClass?.subject})
            </h2>
            <div className="flex items-center gap-2 text-xs text-slate-500">
              <Calculator className="h-3.5 w-3.5" />
              Klassenschnitt: <span className="font-mono-tabular font-semibold text-slate-900 dark:text-white">{classAvg}</span>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-slate-200 text-slate-500 dark:border-slate-800">
                  <th className="py-2.5">Schüler/in</th>
                  <th className="py-2.5">Schriftlich</th>
                  <th className="py-2.5">Mündlich</th>
                  <th className="py-2.5">Prüfungen / Projekte</th>
                  <th className="py-2.5 text-right">Gewichteter Schnitt</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {classStudents.map((st) => {
                  const stGrades = classGrades.filter((g) => g.studentId === st.id);
                  const schriftl = stGrades.filter((g) => g.category === 'Schriftlich');
                  const muendl = stGrades.filter((g) => g.category === 'Mündlich');
                  const rest = stGrades.filter((g) => g.category === 'Prüfung' || g.category === 'Projekt');
                  const avg = getStudentAverage(st.id);

                  return (
                    <tr key={st.id} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40">
                      <td className="py-3 font-medium text-slate-900 dark:text-white">
                        {st.firstName} {st.lastName}
                      </td>
                      <td className="font-mono-tabular py-3 text-slate-600 dark:text-slate-300">
                        {schriftl.map((g) => g.gradeValue.toFixed(1)).join(', ') || '—'}
                      </td>
                      <td className="font-mono-tabular py-3 text-slate-600 dark:text-slate-300">
                        {muendl.map((g) => g.gradeValue.toFixed(1)).join(', ') || '—'}
                      </td>
                      <td className="font-mono-tabular py-3 text-slate-600 dark:text-slate-300">
                        {rest.map((g) => g.gradeValue.toFixed(1)).join(', ') || '—'}
                      </td>
                      <td className="font-mono-tabular py-3 text-right font-semibold text-[var(--accent)]">
                        {avg !== null ? avg.toFixed(2).replace('.', ',') : '—'}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>

        {/* Individual Grade Log */}
        <div className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-[#141720]">
          <h3 className="font-display mb-3 text-sm font-semibold">Einzelne Leistungsnachweise</h3>
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-slate-200 text-slate-500 dark:border-slate-800">
                <th className="py-2">Datum</th>
                <th className="py-2">Schüler/in</th>
                <th className="py-2">Leistung</th>
                <th className="py-2">Kategorie</th>
                <th className="py-2 text-right">Punkte</th>
                <th className="py-2 text-right">Gewicht</th>
                <th className="py-2 text-right">Note</th>
                <th className="w-8" />
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {classGrades.map((g) => {
                const st = students.find((s) => s.id === g.studentId);
                return (
                  <tr key={g.id}>
                    <td className="font-mono-tabular py-2">{g.date}</td>
                    <td className="py-2 font-medium">{st ? `${st.firstName} ${st.lastName}` : '—'}</td>
                    <td className="py-2">{g.title}</td>
                    <td className="py-2">{g.category}</td>
                    <td className="font-mono-tabular py-2 text-right">{g.score} / {g.maxScore}</td>
                    <td className="font-mono-tabular py-2 text-right">×{g.weight}</td>
                    <td className="font-mono-tabular py-2 text-right font-semibold">{g.gradeValue.toFixed(1)}</td>
                    <td className="no-print py-2 text-right">
                      <button
                        onClick={() => onChangeGrades(grades.filter((x) => x.id !== g.id))}
                        className="text-slate-400 hover:text-red-600"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
