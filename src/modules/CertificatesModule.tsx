import React, { useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import {
  ArrowDown,
  ArrowLeft,
  ArrowUp,
  Award,
  BookOpen,
  CheckCircle2,
  Copy,
  Download,
  FilePlus2,
  GraduationCap,
  Image as ImageIcon,
  Plus,
  Printer,
  RefreshCw,
  ScrollText,
  Search,
  Sparkles,
  Trash2,
  Users,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import {
  CertificateProject,
  CertificateSubjectGrade,
  CertificateTemplateStyle,
  CertificateType,
  GradeEntry,
  MediaItem,
  SchoolClass,
  Student,
  TeacherSettings,
} from '../types/studio';
import { uid } from '../services/storage';
import { exportElementsToPdf } from '../services/exportService';

interface CertificatesModuleProps {
  certificates: CertificateProject[];
  classes: SchoolClass[];
  students: Student[];
  grades: GradeEntry[];
  media: MediaItem[];
  settings: TeacherSettings;
  selectedId?: string;
  onSelectId: (id?: string) => void;
  onChangeCertificates: (certs: CertificateProject[]) => void;
}

const CERTIFICATE_TYPES: CertificateType[] = [
  'Halbjahreszeugnis',
  'Jahreszeugnis',
  'Zwischenbericht',
  'Abgangszeugnis',
  'Abschlusszeugnis',
  'Förder- & Entwicklungsbericht',
];

const TEMPLATE_STYLES: { id: CertificateTemplateStyle; label: string; desc: string }[] = [
  { id: 'classic', label: 'Klassisch Amtlich', desc: 'Traditionelle Serif-Schrift & Doppellinie' },
  { id: 'modern', label: 'Modern Schlicht', desc: 'Klares Raster & dezenter Akzentbalken' },
  { id: 'primary', label: 'Grundschule / Verbal', desc: 'Freundlicher Aufbau mit Raum für Texte' },
  { id: 'formal', label: 'Feierlich / Urkunde', desc: 'Schmuckrahmen für Abschluss & Ehrung' },
];

const SUBJECT_PRESETS: Record<string, string[]> = {
  sek1: [
    'Deutsch',
    'Mathematik',
    'Englisch',
    'Biologie',
    'Physik',
    'Chemie',
    'Geschichte',
    'Geografie',
    'Politik / Wirtschaft',
    'Informatik',
    'Sport',
    'Kunst',
    'Musik',
    'Ethik / Religion',
  ],
  grundschule: [
    'Deutsch (Lesen & Schreiben)',
    'Mathematik',
    'Sachunterricht',
    'Englisch',
    'Kunst',
    'Musik',
    'Sport',
    'Werken / Textil',
    'Religion / Ethik',
  ],
  oberstufe: [
    'Deutsch (LK)',
    'Mathematik (LK)',
    'Englisch (GK)',
    'Physik (GK)',
    'Geschichte (GK)',
    'Biologie (GK)',
    'Informatik (GK)',
    'Sport (GK)',
    'Kunst / Musik (GK)',
  ],
};

const GRADE_OPTIONS_1_6 = [
  '1',
  '1-',
  '2+',
  '2',
  '2-',
  '3+',
  '3',
  '3-',
  '4+',
  '4',
  '4-',
  '5+',
  '5',
  '5-',
  '6',
  'sehr gut',
  'gut',
  'befriedigend',
  'ausreichend',
  'mangelhaft',
  'ungenügend',
  'teilgenommen',
  'mit Erfolg teilgenommen',
  'befreit',
  '—',
];

const GRADE_OPTIONS_0_15 = [
  '15',
  '14',
  '13',
  '12',
  '11',
  '10',
  '09',
  '08',
  '07',
  '06',
  '05',
  '04',
  '03',
  '02',
  '01',
  '00',
  'befreit',
  'teilgenommen',
  '—',
];

const BEHAVIOR_OPTIONS = [
  'sehr gut',
  'gut',
  'befriedigend',
  'ausreichend',
  'entspricht den Erwartungen in vollem Umfang',
  'entspricht den Erwartungen',
  'entspricht den Erwartungen mit Einschränkungen',
];

const REMARK_SNIPPETS = [
  'Beteiligt sich aufmerksam, zuverlässig und konstruktiv am Unterricht.',
  'Zeigt eine sehr erfreuliche Leistungsentwicklung und arbeitet sorgfältig und selbstständig.',
  'Bringt sich durch hilfsbereites und respektvolles Verhalten positiv in die Klassengemeinschaft ein.',
  'Sollte Hausaufgaben und Unterrichtsmaterialien künftig noch regelmäßiger vorbereiten.',
  'Durch verstärkte mündliche Mitarbeit und regelmäßiges Wiederholen sind noch bessere Leistungen möglich.',
  'Engagierte sich zusätzlich in einer Arbeitsgemeinschaft (AG) / im Schulleben.',
  'Empfehlung zur Teilnahme an der Lernzeit / Fördergruppe in Mathematik oder Deutsch.',
];

const PROMOTION_SNIPPETS = [
  'wird in die nächste Klassenstufe versetzt.',
  'wird mit sehr gutem Erfolg in die nächste Klassenstufe versetzt.',
  'wird auf Probe in die nächste Klassenstufe versetzt.',
  'hat das Klassenziel erreicht.',
  'Die Versetzungsentscheidung erfolgt am Ende des Schuljahres.',
  'hat den Ersten Allgemeinbildenden / Mittleren Schulabschluss erworben.',
];

const ACCENT_PRESETS = ['#1e3a5f', '#0071e3', '#0f766e', '#7c2d12', '#4c1d95', '#334155'];

function formatDateGerman(isoDate: string): string {
  if (!isoDate) return '';
  const parts = isoDate.split('-');
  if (parts.length !== 3) return isoDate;
  return `${parts[2]}.${parts[1]}.${parts[0]}`;
}

function parseNumericGrade(raw: string): number | null {
  const cleaned = raw.trim().toLowerCase();
  if (!cleaned || cleaned === '—' || cleaned === 'befreit' || cleaned.includes('teilgenommen')) {
    return null;
  }
  const wordMap: Record<string, number> = {
    'sehr gut': 1,
    gut: 2,
    befriedigend: 3,
    ausreichend: 4,
    mangelhaft: 5,
    ungenügend: 6,
  };
  if (wordMap[cleaned] !== undefined) return wordMap[cleaned];

  const match = cleaned.replace(',', '.').match(/^(\d+(?:\.\d+)?)([+-])?$/);
  if (!match) return null;
  let val = Number(match[1]);
  if (Number.isNaN(val)) return null;
  if (match[2] === '+') val -= 0.25;
  if (match[2] === '-') val += 0.25;
  return val;
}

function computeAverage(subjects: CertificateSubjectGrade[]): string | null {
  const nums = subjects.map((s) => parseNumericGrade(s.grade)).filter((n): n is number => n !== null);
  if (nums.length === 0) return null;
  const avg = nums.reduce((a, b) => a + b, 0) / nums.length;
  return avg.toFixed(2).replace('.', ',');
}

function getCurrentSchoolYear(): string {
  const now = new Date();
  const y = now.getFullYear();
  return now.getMonth() >= 7 ? `${y}/${y + 1}` : `${y - 1}/${y}`;
}

function createEmptyCertificate(
  settings: TeacherSettings,
  preset: 'sek1' | 'grundschule' | 'oberstufe' = 'sek1',
  style: CertificateTemplateStyle = 'classic'
): CertificateProject {
  const nowIso = new Date().toISOString();
  const today = nowIso.slice(0, 10);
  const subjects: CertificateSubjectGrade[] = (SUBJECT_PRESETS[preset] || SUBJECT_PRESETS.sek1).map(
    (subject) => ({
      id: uid('csg'),
      subject,
      grade: preset === 'grundschule' ? '' : settings.gradingSystem === '0-15' ? '10' : '2',
      remark: '',
    })
  );

  return {
    id: uid('cert'),
    certificateType: preset === 'grundschule' ? 'Förder- & Entwicklungsbericht' : 'Halbjahreszeugnis',
    templateStyle: preset === 'grundschule' ? 'primary' : style,
    accentColor: preset === 'grundschule' ? '#0f766e' : '#1e3a5f',
    federalState: 'Bundesrepublik Deutschland',
    schoolName: settings.schoolName || 'Meine Schule',
    schoolSubtitle: preset === 'grundschule' ? 'Grundschule' : 'Allgemeinbildende Schule',
    schoolYear: getCurrentSchoolYear(),
    semester: '1. Halbjahr',
    studentName: '',
    birthDate: '',
    birthPlace: '',
    className: '',
    gradeSystem:
      preset === 'grundschule'
        ? 'wort'
        : settings.gradingSystem === '0-15'
        ? '0-15'
        : '1-6',
    showAverage: preset !== 'grundschule',
    showGradeScale: true,
    showStampArea: true,
    showBehavior: true,
    showAttendance: true,
    showPromotion: false,
    showParentSignature: true,
    subjects,
    behaviorItems: [
      { id: uid('cbh'), label: 'Arbeitsverhalten & Mitarbeit', value: 'gut' },
      { id: uid('cbh'), label: 'Zuverlässigkeit & Sorgfalt', value: 'gut' },
      { id: uid('cbh'), label: 'Sozialverhalten', value: 'sehr gut' },
    ],
    daysAbsent: '0',
    daysUnexcused: '0',
    hoursAbsent: '0',
    hoursUnexcused: '0',
    lateCount: '0',
    remarks: '',
    promotionNote: 'wird in die nächste Klassenstufe versetzt.',
    issuePlace: '',
    issueDate: today,
    principalLabel: 'Schulleitung',
    principalName: '',
    teacherLabel: 'Klassenlehrkraft',
    teacherName: settings.teacherName || '',
    updatedAt: nowIso,
  };
}

function getStudentGradeAveragesBySubject(
  studentId: string,
  allGrades: GradeEntry[]
): Record<string, string> {
  const grouped: Record<string, { sum: number; weight: number }> = {};
  for (const g of allGrades) {
    if (g.studentId !== studentId) continue;
    const key = g.subject.trim();
    if (!key) continue;
    const w = g.weight > 0 ? g.weight : 1;
    if (!grouped[key]) grouped[key] = { sum: 0, weight: 0 };
    grouped[key].sum += g.gradeValue * w;
    grouped[key].weight += w;
  }
  const result: Record<string, string> = {};
  for (const [sub, val] of Object.entries(grouped)) {
    const avg = val.sum / val.weight;
    const rounded = Math.round(avg);
    result[sub.toLowerCase()] = String(rounded);
  }
  return result;
}

function getStudentAttendanceStats(studentId: string, cls?: SchoolClass) {
  let absent = 0;
  let excused = 0;
  let late = 0;
  if (cls?.attendance) {
    for (const dayRecord of Object.values(cls.attendance)) {
      const status = dayRecord[studentId];
      if (status === 'fehlend') absent += 1;
      else if (status === 'entschuldigt') excused += 1;
      else if (status === 'verspätet') late += 1;
    }
  }
  return {
    totalDays: String(absent + excused),
    unexcusedDays: String(absent),
    lateCount: String(late),
  };
}

/* ==================== PRINTABLE A4 CERTIFICATE PAPER ==================== */
const CertificatePaper: React.FC<{ cert: CertificateProject; className?: string }> = ({
  cert,
  className = '',
}) => {
  const avg = useMemo(() => computeAverage(cert.subjects), [cert.subjects]);
  const isClassic = cert.templateStyle === 'classic';
  const isModern = cert.templateStyle === 'modern';
  const isPrimary = cert.templateStyle === 'primary';
  const isFormal = cert.templateStyle === 'formal';

  const outerBorderStyle: React.CSSProperties = isFormal
    ? {
        border: `6px double ${cert.accentColor}`,
        padding: '10px',
      }
    : isClassic
    ? {
        border: `2px solid ${cert.accentColor}`,
        padding: '6px',
      }
    : {};

  const innerBorderStyle: React.CSSProperties =
    isClassic || isFormal
      ? {
          border: `1px solid ${cert.accentColor}`,
        }
      : {};

  const fontFamily =
    isClassic || isFormal
      ? 'Georgia, "Times New Roman", serif'
      : 'var(--font-body), "DM Sans", sans-serif';

  const gradeColLabel =
    cert.gradeSystem === '0-15'
      ? 'Punkte'
      : cert.gradeSystem === 'wort'
      ? 'Bewertung / Lernstand'
      : 'Note';

  return (
    <div
      className={`bg-white text-slate-900 ${className}`}
      style={{
        width: '794px',
        minHeight: '1123px',
        padding: isModern ? '0' : '28px',
        fontFamily,
        boxSizing: 'border-box',
        display: 'flex',
        flexDirection: 'column',
      }}
    >
      {/* Top accent bar for modern style */}
      {isModern && (
        <div
          style={{
            height: '12px',
            backgroundColor: cert.accentColor,
            width: '100%',
          }}
        />
      )}

      <div
        style={{
          flex: 1,
          display: 'flex',
          flexDirection: 'column',
          ...outerBorderStyle,
          ...(isModern ? { padding: '32px 42px 30px 42px' } : {}),
        }}
      >
        <div
          style={{
            flex: 1,
            display: 'flex',
            flexDirection: 'column',
            padding: isClassic || isFormal ? '26px 34px 22px 34px' : isPrimary ? '18px 24px' : '0',
            borderRadius: isPrimary ? '16px' : '0',
            border: isPrimary ? `2px solid ${cert.accentColor}35` : innerBorderStyle.border,
          }}
        >
          {/* Header */}
          <div
            className={`flex items-start justify-between gap-4 ${
              isClassic || isFormal ? 'border-b pb-4' : 'pb-4'
            }`}
            style={{
              borderColor: isClassic || isFormal ? `${cert.accentColor}66` : undefined,
              borderBottom:
                isModern || isPrimary ? `2px solid ${cert.accentColor}` : undefined,
            }}
          >
            <div className="flex items-center gap-3.5">
              {cert.schoolLogoUrl ? (
                <img
                  src={cert.schoolLogoUrl}
                  alt="Schullogo"
                  className="h-14 w-14 object-contain"
                />
              ) : (
                <div
                  className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full border-2 text-xs font-bold"
                  style={{
                    borderColor: cert.accentColor,
                    color: cert.accentColor,
                    backgroundColor: isPrimary ? `${cert.accentColor}12` : '#ffffff',
                  }}
                >
                  <GraduationCap className="h-6 w-6" />
                </div>
              )}
              <div>
                {cert.federalState && (
                  <div className="text-[10px] font-semibold uppercase tracking-[0.14em] text-slate-500">
                    {cert.federalState}
                  </div>
                )}
                <div
                  className="text-lg font-bold leading-tight"
                  style={{ color: cert.accentColor }}
                >
                  {cert.schoolName || 'Schulname'}
                </div>
                {cert.schoolSubtitle && (
                  <div className="text-xs text-slate-600">{cert.schoolSubtitle}</div>
                )}
              </div>
            </div>

            <div className="text-right text-xs text-slate-600">
              <div className="font-semibold text-slate-900">
                Schuljahr {cert.schoolYear || '2026/2027'}
              </div>
              <div>{cert.semester}</div>
            </div>
          </div>

          {/* Certificate Title */}
          <div
            className={`mt-5 text-center ${
              isPrimary ? 'rounded-xl px-4 py-3' : 'py-1'
            }`}
            style={
              isPrimary
                ? { backgroundColor: `${cert.accentColor}12` }
                : undefined
            }
          >
            <h1
              className="font-bold uppercase tracking-[0.16em]"
              style={{
                fontSize: isFormal ? '30px' : '26px',
                color: cert.accentColor,
              }}
            >
              {cert.certificateType}
            </h1>
            <div className="mt-1 text-xs text-slate-600">
              für das Schuljahr {cert.schoolYear} · {cert.semester}
            </div>
          </div>

          {/* Student Info Box */}
          <div
            className="mt-5 grid grid-cols-12 gap-x-4 gap-y-2 rounded-lg px-4 py-3 text-[12px]"
            style={{
              backgroundColor: isModern || isPrimary ? `${cert.accentColor}09` : '#f8fafc',
              border: `1px solid ${cert.accentColor}30`,
            }}
          >
            <div className="col-span-7">
              <span className="text-[10px] font-semibold uppercase tracking-wide text-slate-500">
                Vor- und Nachname
              </span>
              <div className="text-[15px] font-bold text-slate-900">
                {cert.studentName || '____________________________'}
              </div>
            </div>
            <div className="col-span-5">
              <span className="text-[10px] font-semibold uppercase tracking-wide text-slate-500">
                Klasse / Jahrgangsstufe
              </span>
              <div className="text-[15px] font-bold text-slate-900">
                {cert.className || '________'}
              </div>
            </div>
            <div className="col-span-7">
              <span className="text-[10px] font-semibold uppercase tracking-wide text-slate-500">
                geboren am
              </span>
              <span className="ml-2 font-medium text-slate-800">
                {cert.birthDate ? formatDateGerman(cert.birthDate) : '____________'}
              </span>
            </div>
            <div className="col-span-5">
              <span className="text-[10px] font-semibold uppercase tracking-wide text-slate-500">
                in
              </span>
              <span className="ml-2 font-medium text-slate-800">
                {cert.birthPlace || '____________'}
              </span>
            </div>
          </div>

          {/* Subject Grades Table */}
          <div className="mt-5">
            <div
              className="mb-1.5 flex items-center justify-between text-[11px] font-bold uppercase tracking-wider"
              style={{ color: cert.accentColor }}
            >
              <span>Leistungen in den Fächern</span>
              {cert.showAverage && avg && (
                <span className="rounded px-2 py-0.5 text-[11px]" style={{ backgroundColor: `${cert.accentColor}14` }}>
                  Durchschnitt: Ø {avg}
                </span>
              )}
            </div>

            <table className="w-full border-collapse text-[12px]">
              <thead>
                <tr
                  style={{
                    backgroundColor: isModern || isPrimary ? cert.accentColor : `${cert.accentColor}15`,
                    color: isModern || isPrimary ? '#ffffff' : cert.accentColor,
                  }}
                >
                  <th
                    className="border px-3 py-1.5 text-left font-bold"
                    style={{ borderColor: `${cert.accentColor}40`, width: cert.gradeSystem === 'wort' ? '34%' : '46%' }}
                  >
                    Unterrichtsfach
                  </th>
                  <th
                    className="border px-3 py-1.5 text-center font-bold"
                    style={{ borderColor: `${cert.accentColor}40`, width: cert.gradeSystem === 'wort' ? '66%' : '20%' }}
                  >
                    {gradeColLabel}
                  </th>
                  {cert.gradeSystem !== 'wort' && (
                    <th
                      className="border px-3 py-1.5 text-left font-bold"
                      style={{ borderColor: `${cert.accentColor}40`, width: '34%' }}
                    >
                      Hinweis / Bemerkung
                    </th>
                  )}
                </tr>
              </thead>
              <tbody>
                {cert.subjects.map((row, idx) => (
                  <tr
                    key={row.id}
                    style={{
                      backgroundColor: idx % 2 === 1 ? '#f8fafc' : '#ffffff',
                    }}
                  >
                    <td
                      className="border px-3 py-1.5 font-medium text-slate-900"
                      style={{ borderColor: '#cbd5e1' }}
                    >
                      {row.subject || '—'}
                    </td>
                    <td
                      className={`border px-3 py-1.5 font-bold text-slate-900 ${
                        cert.gradeSystem === 'wort' ? 'text-left font-normal' : 'text-center tabular-nums'
                      }`}
                      style={{ borderColor: '#cbd5e1' }}
                    >
                      {cert.gradeSystem === 'wort' ? row.remark || row.grade || '—' : row.grade || '—'}
                    </td>
                    {cert.gradeSystem !== 'wort' && (
                      <td
                        className="border px-3 py-1.5 text-[11px] text-slate-600"
                        style={{ borderColor: '#cbd5e1' }}
                      >
                        {row.remark || ''}
                      </td>
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Behavior & Attendance side by side */}
          {(cert.showBehavior || cert.showAttendance) && (
            <div className="mt-4 grid grid-cols-12 gap-4 text-[11.5px]">
              {cert.showBehavior && cert.behaviorItems.length > 0 && (
                <div className={cert.showAttendance ? 'col-span-7' : 'col-span-12'}>
                  <div
                    className="mb-1 text-[10.5px] font-bold uppercase tracking-wider"
                    style={{ color: cert.accentColor }}
                  >
                    Arbeits- und Sozialverhalten
                  </div>
                  <div
                    className="divide-y divide-slate-200 rounded border border-slate-300 bg-white"
                  >
                    {cert.behaviorItems.map((b) => (
                      <div key={b.id} className="flex items-center justify-between gap-2 px-3 py-1.5">
                        <span className="font-medium text-slate-700">{b.label}</span>
                        <span className="text-right font-semibold text-slate-900">
                          {b.value || '—'}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {cert.showAttendance && (
                <div className={cert.showBehavior && cert.behaviorItems.length > 0 ? 'col-span-5' : 'col-span-12'}>
                  <div
                    className="mb-1 text-[10.5px] font-bold uppercase tracking-wider"
                    style={{ color: cert.accentColor }}
                  >
                    Fehlzeiten
                  </div>
                  <div className="space-y-1 rounded border border-slate-300 bg-white px-3 py-2 text-[11.5px]">
                    <div className="flex justify-between gap-2">
                      <span className="text-slate-600">Versäumte Tage:</span>
                      <span className="font-semibold tabular-nums">
                        {cert.daysAbsent || '0'}{' '}
                        <span className="font-normal text-slate-500">
                          (unentsch.: {cert.daysUnexcused || '0'})
                        </span>
                      </span>
                    </div>
                    <div className="flex justify-between gap-2">
                      <span className="text-slate-600">Versäumte Std.:</span>
                      <span className="font-semibold tabular-nums">
                        {cert.hoursAbsent || '0'}{' '}
                        <span className="font-normal text-slate-500">
                          (unentsch.: {cert.hoursUnexcused || '0'})
                        </span>
                      </span>
                    </div>
                    <div className="flex justify-between gap-2">
                      <span className="text-slate-600">Verspätungen:</span>
                      <span className="font-semibold tabular-nums">{cert.lateCount || '0'}</span>
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Remarks / Verbal Evaluation */}
          <div className="mt-4">
            <div
              className="mb-1 text-[10.5px] font-bold uppercase tracking-wider"
              style={{ color: cert.accentColor }}
            >
              Bemerkungen / Lernentwicklung
            </div>
            <div
              className="min-h-[68px] whitespace-pre-line rounded border border-slate-300 bg-white px-3.5 py-2.5 text-[11.5px] leading-relaxed text-slate-800"
            >
              {cert.remarks || 'Keine besonderen Bemerkungen.'}
            </div>
          </div>

          {/* Promotion Note */}
          {cert.showPromotion && cert.promotionNote && (
            <div
              className="mt-3.5 rounded-lg border px-4 py-2 text-center text-[12.5px] font-bold"
              style={{
                borderColor: cert.accentColor,
                backgroundColor: `${cert.accentColor}0e`,
                color: cert.accentColor,
              }}
            >
              {cert.studentName ? `${cert.studentName} ` : 'Die Schülerin / Der Schüler '}
              {cert.promotionNote}
            </div>
          )}

          {/* Footer Area: Place/Date + Signatures + Stamp */}
          <div className="mt-auto pt-6">
            <div className="text-[11.5px] font-medium text-slate-700">
              {cert.issuePlace ? `${cert.issuePlace}, den ` : 'Ort, den '}
              {cert.issueDate ? formatDateGerman(cert.issueDate) : '____________'}
            </div>

            <div className="mt-8 grid grid-cols-12 items-end gap-4 text-[10.5px] text-slate-600">
              <div className={cert.showStampArea ? 'col-span-4' : 'col-span-6'}>
                <div className="h-px bg-slate-500" />
                <div className="mt-1 font-semibold text-slate-800">{cert.principalLabel}</div>
                {cert.principalName && <div className="text-[10px]">{cert.principalName}</div>}
              </div>

              {cert.showStampArea && (
                <div className="col-span-4 flex flex-col items-center">
                  <div
                    className="flex h-16 w-16 items-center justify-center rounded-full border border-dashed text-[9px] uppercase tracking-wider text-slate-400"
                    style={{ borderColor: `${cert.accentColor}70` }}
                  >
                    Siegel
                  </div>
                </div>
              )}

              <div className={cert.showStampArea ? 'col-span-4' : 'col-span-6'}>
                <div className="h-px bg-slate-500" />
                <div className="mt-1 font-semibold text-slate-800">{cert.teacherLabel}</div>
                {cert.teacherName && <div className="text-[10px]">{cert.teacherName}</div>}
              </div>
            </div>

            {cert.showParentSignature && (
              <div className="mt-5 grid grid-cols-12 items-end gap-4 text-[10.5px] text-slate-600">
                <div className="col-span-6">
                  <span className="text-slate-500">Kenntnisnahme der Erziehungsberechtigten:</span>
                </div>
                <div className="col-span-6">
                  <div className="h-px bg-slate-400" />
                  <div className="mt-1 text-[10px] text-slate-500">Datum / Unterschrift</div>
                </div>
              </div>
            )}

            {cert.showGradeScale && cert.gradeSystem !== 'wort' && (
              <div className="mt-4 border-t border-slate-200 pt-2 text-center text-[9.5px] text-slate-500">
                {cert.gradeSystem === '0-15'
                  ? 'Punkteskala: 15–13 = sehr gut · 12–10 = gut · 09–07 = befriedigend · 06–04 = ausreichend · 03–01 = mangelhaft · 00 = ungenügend'
                  : 'Notenstufen: 1 = sehr gut · 2 = gut · 3 = befriedigend · 4 = ausreichend · 5 = mangelhaft · 6 = ungenügend'}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

/* ==================== MAIN MODULE ==================== */
export const CertificatesModule: React.FC<CertificatesModuleProps> = ({
  certificates,
  classes,
  students,
  grades,
  media,
  settings,
  selectedId,
  onSelectId,
  onChangeCertificates,
}) => {
  const [query, setQuery] = useState('');
  const [classFilter, setClassFilter] = useState('all');
  const [editorTab, setEditorTab] = useState<'basis' | 'noten' | 'verhalten' | 'design'>('basis');
  const [zoom, setZoom] = useState(0.76);
  const [exporting, setExporting] = useState(false);
  const [printingPortal, setPrintingPortal] = useState(false);
  const [newSubjectName, setNewSubjectName] = useState('');
  const [batchModalOpen, setBatchModalOpen] = useState(false);
  const [batchClassId, setBatchClassId] = useState(classes[0]?.id || '');
  const [batchType, setBatchType] = useState<CertificateType>('Halbjahreszeugnis');
  const [batchStyle, setBatchStyle] = useState<CertificateTemplateStyle>('classic');
  const [toastMsg, setToastMsg] = useState('');

  const printRef = useRef<HTMLDivElement | null>(null);
  const logoInputRef = useRef<HTMLInputElement | null>(null);

  const activeCert = certificates.find((c) => c.id === selectedId);

  const flashToast = (msg: string) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(''), 2600);
  };

  const updateActive = (patch: Partial<CertificateProject>) => {
    if (!activeCert) return;
    const updated: CertificateProject = {
      ...activeCert,
      ...patch,
      updatedAt: new Date().toISOString(),
    };
    onChangeCertificates(certificates.map((c) => (c.id === activeCert.id ? updated : c)));
  };

  const handleCreateSingle = (
    preset: 'sek1' | 'grundschule' | 'oberstufe' = 'sek1',
    style: CertificateTemplateStyle = 'classic'
  ) => {
    const fresh = createEmptyCertificate(settings, preset, style);
    onChangeCertificates([fresh, ...certificates]);
    onSelectId(fresh.id);
    setEditorTab('basis');
  };

  const handleDuplicate = (cert: CertificateProject) => {
    const copy: CertificateProject = {
      ...cert,
      id: uid('cert'),
      studentName: cert.studentName ? `${cert.studentName} (Kopie)` : 'Kopie',
      subjects: cert.subjects.map((s) => ({ ...s, id: uid('csg') })),
      behaviorItems: cert.behaviorItems.map((b) => ({ ...b, id: uid('cbh') })),
      updatedAt: new Date().toISOString(),
    };
    onChangeCertificates([copy, ...certificates]);
    flashToast('Zeugnis dupliziert.');
  };

  const handleDelete = (id: string) => {
    onChangeCertificates(certificates.filter((c) => c.id !== id));
    if (selectedId === id) onSelectId(undefined);
  };

  const handleApplyStudent = (stuId: string) => {
    if (!activeCert) return;
    const stu = students.find((s) => s.id === stuId);
    if (!stu) {
      updateActive({ studentId: undefined });
      return;
    }
    const cls = classes.find((c) => c.id === stu.classId);
    const avgBySub = getStudentGradeAveragesBySubject(stu.id, grades);
    const att = getStudentAttendanceStats(stu.id, cls);

    const updatedSubjects = activeCert.subjects.map((row) => {
      const matched = avgBySub[row.subject.trim().toLowerCase()];
      return matched ? { ...row, grade: matched } : row;
    });

    updateActive({
      studentId: stu.id,
      classId: stu.classId,
      studentName: `${stu.firstName} ${stu.lastName}`.trim(),
      className: cls?.name || activeCert.className,
      subjects: updatedSubjects,
      daysAbsent: att.totalDays,
      daysUnexcused: att.unexcusedDays,
      lateCount: att.lateCount,
    });
    flashToast('Schülerdaten, Durchschnittsnoten & Fehlzeiten übernommen.');
  };

  const handleSyncGradesFromGradebook = () => {
    if (!activeCert || !activeCert.studentId) {
      flashToast('Bitte zuerst oben eine/n Schüler/in auswählen.');
      return;
    }
    const avgBySub = getStudentGradeAveragesBySubject(activeCert.studentId, grades);
    let updatedCount = 0;
    const nextSubjects = [...activeCert.subjects];

    for (const [subLower, gradeVal] of Object.entries(avgBySub)) {
      const idx = nextSubjects.findIndex((s) => s.subject.trim().toLowerCase() === subLower);
      if (idx >= 0) {
        nextSubjects[idx] = { ...nextSubjects[idx], grade: gradeVal };
        updatedCount += 1;
      } else {
        const properName =
          grades.find((g) => g.studentId === activeCert.studentId && g.subject.toLowerCase() === subLower)
            ?.subject || subLower;
        nextSubjects.push({ id: uid('csg'), subject: properName, grade: gradeVal, remark: '' });
        updatedCount += 1;
      }
    }

    if (updatedCount === 0) {
      flashToast('Keine Noteneinträge im Notenbuch für diese/n Schüler/in gefunden.');
    } else {
      updateActive({ subjects: nextSubjects });
      flashToast(`${updatedCount} Fachnoten aus dem Notenbuch übernommen.`);
    }
  };

  const handleSyncAttendance = () => {
    if (!activeCert || !activeCert.studentId) {
      flashToast('Bitte zuerst eine/n Schüler/in auswählen.');
      return;
    }
    const cls = classes.find((c) => c.id === activeCert.classId);
    const att = getStudentAttendanceStats(activeCert.studentId, cls);
    updateActive({
      daysAbsent: att.totalDays,
      daysUnexcused: att.unexcusedDays,
      lateCount: att.lateCount,
    });
    flashToast('Fehlzeiten aus der Anwesenheitsliste aktualisiert.');
  };

  const handleBatchGenerateForClass = () => {
    const cls = classes.find((c) => c.id === batchClassId);
    if (!cls) return;
    const classStudents = students.filter((s) => s.classId === cls.id);
    if (classStudents.length === 0) {
      flashToast('Diese Klasse hat noch keine Schüler/innen.');
      return;
    }
    const created: CertificateProject[] = classStudents.map((stu) => {
      const base = createEmptyCertificate(settings, 'sek1', batchStyle);
      const avgBySub = getStudentGradeAveragesBySubject(stu.id, grades);
      const att = getStudentAttendanceStats(stu.id, cls);
      return {
        ...base,
        certificateType: batchType,
        studentId: stu.id,
        classId: cls.id,
        studentName: `${stu.firstName} ${stu.lastName}`.trim(),
        className: cls.name,
        subjects: base.subjects.map((row) => {
          const matched = avgBySub[row.subject.trim().toLowerCase()];
          return matched ? { ...row, grade: matched } : row;
        }),
        daysAbsent: att.totalDays,
        daysUnexcused: att.unexcusedDays,
        lateCount: att.lateCount,
      };
    });
    onChangeCertificates([...created, ...certificates]);
    setBatchModalOpen(false);
    flashToast(`${created.length} Zeugnisse für Klasse ${cls.name} erstellt.`);
  };

  const handleExportPdf = async () => {
    if (!activeCert || !printRef.current) return;
    setExporting(true);
    try {
      const safeName = (activeCert.studentName || 'Zeugnis').replace(/[^\wäöüÄÖÜß-]+/g, '_');
      await exportElementsToPdf(
        [printRef.current],
        `${activeCert.certificateType}_${safeName}`,
        'portrait',
        'a4',
        { marginMm: 0 }
      );
      flashToast('Zeugnis als DIN-A4-PDF gespeichert.');
    } finally {
      setExporting(false);
    }
  };

  const handlePrint = () => {
    if (!activeCert) return;
    setPrintingPortal(true);
    document.body.classList.add('printing-custom-job');
    setTimeout(() => {
      window.print();
      setTimeout(() => {
        document.body.classList.remove('printing-custom-job');
        setPrintingPortal(false);
      }, 300);
    }, 120);
  };

  const handlePrintBooklet = () => {
    if (!activeCert) return;
    const esc = (s: string) =>
      String(s || '')
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;');

    const accent = activeCert.accentColor || '#1e3a5f';
    const avg = computeAverage(activeCert.subjects);
    const splitIdx = Math.ceil(activeCert.subjects.length / 2);
    const leftSubjects = activeCert.subjects.slice(0, Math.max(splitIdx, Math.min(8, activeCert.subjects.length)));
    const rightSubjects = activeCert.subjects.slice(leftSubjects.length);

    const renderSubjectRows = (rows: CertificateSubjectGrade[]) =>
      rows
        .map(
          (s) => `
          <tr>
            <td class="bk-sub-name">${esc(s.subject)}</td>
            <td class="bk-sub-grade">${esc(s.grade || '—')}</td>
            ${activeCert.gradeSystem === 'wort' || s.remark ? `<td class="bk-sub-rem">${esc(s.remark || '')}</td>` : ''}
          </tr>`
        )
        .join('');

    const hasRemarks =
      activeCert.gradeSystem === 'wort' || activeCert.subjects.some((s) => Boolean(s.remark));

    const behaviorHtml =
      activeCert.showBehavior && activeCert.behaviorItems.length > 0
        ? `<div class="bk-block">
            <div class="bk-sec-title">Arbeits- &amp; Sozialverhalten</div>
            <table class="bk-tbl">
              <tbody>
                ${activeCert.behaviorItems
                  .map(
                    (b) => `<tr><td class="bk-sub-name">${esc(b.label)}</td><td class="bk-sub-grade">${esc(b.value || '—')}</td></tr>`
                  )
                  .join('')}
              </tbody>
            </table>
          </div>`
        : '';

    const logoHtml = activeCert.schoolLogoUrl
      ? `<img src="${esc(activeCert.schoolLogoUrl)}" alt="" class="bk-logo" />`
      : `<div class="bk-crest">&#9733;</div>`;

    const html = `<!doctype html>
<html lang="de">
<head>
<meta charset="utf-8" />
<title>Falt-Zeugnis (A4 Buch) – ${esc(activeCert.studentName || activeCert.certificateType)}</title>
<style>
  @page { size: A4 landscape; margin: 0; }
  * { box-sizing: border-box; -webkit-print-color-adjust: exact !important; print-color-adjust: exact !important; }
  html, body {
    margin: 0; padding: 0;
    font-family: Georgia, "Times New Roman", serif;
    color: #0f172a; background: #fff;
  }
  .bk-sheet {
    position: relative;
    width: 297mm;
    height: 210mm;
    display: grid;
    grid-template-columns: 148.5mm 148.5mm;
    page-break-after: always;
    overflow: hidden;
  }
  .bk-sheet:last-child { page-break-after: auto; }
  .bk-fold {
    position: absolute;
    left: 148.5mm;
    top: 4mm;
    bottom: 4mm;
    border-left: 0.7px dashed #94a3b8;
    pointer-events: none;
  }
  .bk-fold-lbl {
    position: absolute;
    left: 148.5mm;
    top: 2mm;
    transform: translateX(-50%);
    font-family: Arial, sans-serif;
    font-size: 6pt;
    color: #94a3b8;
    background: #fff;
    padding: 0 2mm;
    letter-spacing: 0.08em;
  }
  .bk-half {
    width: 148.5mm;
    height: 210mm;
    padding: 12mm 13mm 10mm;
    display: flex;
    flex-direction: column;
    position: relative;
  }
  .bk-frame {
    flex: 1;
    border: 2px solid ${accent};
    outline: 0.8px solid ${accent};
    outline-offset: -2.2mm;
    padding: 9mm 9mm 7mm;
    display: flex;
    flex-direction: column;
    justify-content: space-between;
    text-align: center;
  }
  .bk-state {
    font-family: Arial, sans-serif;
    font-size: 7.5pt;
    letter-spacing: 0.14em;
    text-transform: uppercase;
    color: #475569;
  }
  .bk-school-name {
    font-size: 16pt;
    font-weight: 700;
    color: ${accent};
    margin: 2mm 0 1mm;
  }
  .bk-school-sub { font-size: 9pt; color: #334155; }
  .bk-logo { width: 18mm; height: 18mm; object-fit: contain; margin: 4mm auto; }
  .bk-crest {
    width: 16mm; height: 16mm; margin: 4mm auto;
    border: 1.8px solid ${accent}; border-radius: 50%;
    display: flex; align-items: center; justify-content: center;
    font-size: 16pt; color: ${accent};
  }
  .bk-title {
    font-size: 22pt;
    font-weight: 700;
    color: #0f172a;
    margin: 2mm 0 1.5mm;
    letter-spacing: 0.02em;
  }
  .bk-year {
    font-family: Arial, sans-serif;
    font-size: 9.5pt;
    font-weight: 700;
    color: ${accent};
  }
  .bk-student-card {
    border: 1.2px solid ${accent};
    border-radius: 2mm;
    padding: 4mm 5mm;
    margin: 3mm 0;
    text-align: left;
    background: #f8fafc;
  }
  .bk-st-lbl {
    font-family: Arial, sans-serif;
    font-size: 6.5pt;
    text-transform: uppercase;
    letter-spacing: 0.1em;
    color: #64748b;
  }
  .bk-st-name { font-size: 15pt; font-weight: 700; margin: 0.8mm 0 2.5mm; color: #0f172a; }
  .bk-st-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 2mm 4mm; font-size: 8.5pt; }
  .bk-cover-foot {
    font-family: Arial, sans-serif;
    font-size: 7.5pt;
    color: #475569;
    border-top: 0.7px solid #cbd5e1;
    padding-top: 2.5mm;
  }

  /* Inner pages & back page */
  .bk-head {
    border-bottom: 1.5px solid ${accent};
    padding-bottom: 2mm;
    margin-bottom: 3.5mm;
    display: flex;
    justify-content: space-between;
    align-items: baseline;
  }
  .bk-head-title { font-size: 11.5pt; font-weight: 700; color: ${accent}; }
  .bk-head-sub { font-family: Arial, sans-serif; font-size: 7.2pt; color: #64748b; }
  .bk-sec-title {
    font-family: Arial, sans-serif;
    font-size: 7.8pt;
    font-weight: 700;
    text-transform: uppercase;
    letter-spacing: 0.08em;
    color: ${accent};
    margin: 0 0 1.6mm;
  }
  .bk-block { margin-bottom: 4mm; }
  table.bk-tbl { width: 100%; border-collapse: collapse; font-size: 9pt; }
  table.bk-tbl th, table.bk-tbl td {
    border-bottom: 0.7px solid #cbd5e1;
    padding: 2.1mm 2mm;
    text-align: left;
    vertical-align: middle;
  }
  table.bk-tbl th {
    font-family: Arial, sans-serif;
    font-size: 6.8pt;
    text-transform: uppercase;
    letter-spacing: 0.06em;
    color: #475569;
    border-bottom: 1.2px solid #0f172a;
    background: #f8fafc;
  }
  .bk-sub-name { font-weight: 600; color: #0f172a; }
  .bk-sub-grade { text-align: center !important; font-weight: 700; width: 22mm; }
  .bk-sub-rem { font-size: 7.8pt; color: #334155; }
  .bk-avg-box {
    border: 1.3px solid ${accent};
    border-radius: 2mm;
    padding: 2.8mm 4mm;
    display: flex;
    justify-content: space-between;
    align-items: center;
    background: #f8fafc;
    margin: 2mm 0 4mm;
    font-family: Arial, sans-serif;
    font-size: 9pt;
  }
  .bk-remarks {
    border: 0.8px solid #cbd5e1;
    border-radius: 2mm;
    padding: 3mm 3.5mm;
    font-size: 8.6pt;
    line-height: 1.48;
    white-space: pre-wrap;
    min-height: 32mm;
  }
  .bk-att-grid {
    display: grid;
    grid-template-columns: repeat(3, 1fr);
    gap: 2mm;
    font-family: Arial, sans-serif;
    font-size: 7.6pt;
  }
  .bk-att-cell {
    border: 0.8px solid #cbd5e1;
    border-radius: 1.5mm;
    padding: 2mm 2.5mm;
    text-align: center;
  }
  .bk-att-val { font-size: 11pt; font-weight: 700; margin-top: 0.5mm; }
  .bk-promo {
    border-left: 3px solid ${accent};
    background: #f8fafc;
    padding: 2.6mm 3.5mm;
    font-size: 8.8pt;
    line-height: 1.4;
  }
  .bk-signs {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 6mm 7mm;
    margin-top: auto;
    padding-top: 5mm;
    font-family: Arial, sans-serif;
    font-size: 7.5pt;
    color: #334155;
  }
  .bk-sign-line { border-top: 0.9px solid #0f172a; padding-top: 1.2mm; }
  .bk-seal-row {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-top: 4mm;
    font-family: Arial, sans-serif;
    font-size: 7.4pt;
    color: #475569;
  }
  .bk-seal {
    width: 22mm; height: 22mm;
    border: 0.9px dashed #94a3b8;
    border-radius: 50%;
    display: flex; align-items: center; justify-content: center;
    font-size: 6.2pt; text-align: center; color: #94a3b8;
  }
  .bk-scale {
    margin-top: 3mm;
    font-family: Arial, sans-serif;
    font-size: 6.8pt;
    color: #475569;
    border-top: 0.7px solid #e2e8f0;
    padding-top: 1.8mm;
    line-height: 1.35;
  }
  .bk-pgnum {
    margin-top: 2mm;
    font-family: Arial, sans-serif;
    font-size: 6.8pt;
    color: #94a3b8;
    display: flex;
    justify-content: space-between;
  }
</style>
</head>
<body>
  <!-- BOGEN 1: AUSSENSEITE (Links = Seite 4 Rückseite | Rechts = Seite 1 Vorderblatt) -->
  <section class="bk-sheet">
    <div class="bk-fold"></div>
    <div class="bk-fold-lbl">FALTEN</div>

    <!-- SEITE 4: RÜCKSEITE -->
    <div class="bk-half">
      <div class="bk-head">
        <span class="bk-head-title">Vermerke &amp; Unterschriften</span>
        <span class="bk-head-sub">${esc(activeCert.studentName)} · ${esc(activeCert.className)}</span>
      </div>

      ${activeCert.showAttendance ? `
      <div class="bk-block">
        <div class="bk-sec-title">Versäumnisse / Fehlzeiten</div>
        <div class="bk-att-grid">
          <div class="bk-att-cell"><div>Fehltage</div><div class="bk-att-val">${esc(activeCert.daysAbsent || '0')}</div><div>unentsch.: ${esc(activeCert.daysUnexcused || '0')}</div></div>
          <div class="bk-att-cell"><div>Fehlstunden</div><div class="bk-att-val">${esc(activeCert.hoursAbsent || '0')}</div><div>unentsch.: ${esc(activeCert.hoursUnexcused || '0')}</div></div>
          <div class="bk-att-cell"><div>Verspätungen</div><div class="bk-att-val">${esc(activeCert.lateCount || '0')}</div><div>&nbsp;</div></div>
        </div>
      </div>` : ''}

      ${activeCert.showPromotion ? `
      <div class="bk-block">
        <div class="bk-sec-title">Versetzungs- / Abschlussvermerk</div>
        <div class="bk-promo">${esc(activeCert.promotionNote || '__________________________________________________')}</div>
      </div>` : ''}

      <div class="bk-block" style="font-family:Arial,sans-serif;font-size:8.4pt;">
        <strong>Ausgestellt:</strong> ${esc(activeCert.issuePlace || 'Ort')}, den ${esc(activeCert.issueDate || '____________')}
      </div>

      <div class="bk-signs">
        <div class="bk-sign-line">${esc(activeCert.principalLabel || 'Schulleitung')}${activeCert.principalName ? `<br/>(${esc(activeCert.principalName)})` : ''}</div>
        <div class="bk-sign-line">${esc(activeCert.teacherLabel || 'Klassenleitung')}${activeCert.teacherName ? `<br/>(${esc(activeCert.teacherName)})` : ''}</div>
        ${activeCert.showParentSignature ? `<div class="bk-sign-line" style="grid-column:span 2;margin-top:3mm;">Kenntnisnahme der Erziehungsberechtigten / Datum</div>` : ''}
      </div>

      <div class="bk-seal-row">
        <span>Beidseitig drucken · Kurze Kante wenden · In der Mitte falten</span>
        ${activeCert.showStampArea ? `<div class="bk-seal">Schul-<br/>siegel</div>` : ''}
      </div>

      ${activeCert.showGradeScale ? `
      <div class="bk-scale">
        <strong>Notenstufen:</strong> 1 = sehr gut · 2 = gut · 3 = befriedigend · 4 = ausreichend · 5 = mangelhaft · 6 = ungenügend
      </div>` : ''}

      <div class="bk-pgnum"><span>Seite 4 von 4 · Rückseite</span><span>${esc(activeCert.schoolName)}</span></div>
    </div>

    <!-- SEITE 1: VORDERBLATT / DECKBLATT -->
    <div class="bk-half">
      <div class="bk-frame">
        <div>
          <div class="bk-state">${esc(activeCert.federalState || 'Bundesrepublik Deutschland')}</div>
          <div class="bk-school-name">${esc(activeCert.schoolName || 'Schule')}</div>
          <div class="bk-school-sub">${esc(activeCert.schoolSubtitle || '')}</div>
        </div>

        <div>
          ${logoHtml}
          <div class="bk-title">${esc(activeCert.certificateType)}</div>
          <div class="bk-year">Schuljahr ${esc(activeCert.schoolYear)}${activeCert.semester ? ` · ${esc(activeCert.semester)}` : ''}</div>
        </div>

        <div class="bk-student-card">
          <div class="bk-st-lbl">Zeugnis für</div>
          <div class="bk-st-name">${esc(activeCert.studentName || '______________________')}</div>
          <div class="bk-st-grid">
            <div><span class="bk-st-lbl">Klasse</span><br/><strong>${esc(activeCert.className || '______')}</strong></div>
            <div><span class="bk-st-lbl">Geburtsdatum</span><br/><strong>${esc(activeCert.birthDate || '__________')}</strong></div>
            <div style="grid-column:span 2;"><span class="bk-st-lbl">Geburtsort</span><br/><strong>${esc(activeCert.birthPlace || '________________')}</strong></div>
          </div>
        </div>

        <div class="bk-cover-foot">
          ${esc(activeCert.issuePlace || 'Ort')}, den ${esc(activeCert.issueDate || '____________')} &nbsp;·&nbsp; Seite 1 (Vorderblatt)
        </div>
      </div>
    </div>
  </section>

  <!-- BOGEN 2: INNENSEITE (Links = Seite 2 | Rechts = Seite 3) -->
  <section class="bk-sheet">
    <div class="bk-fold"></div>
    <div class="bk-fold-lbl">FALTEN</div>

    <!-- SEITE 2: INNEN LINKS -->
    <div class="bk-half">
      <div class="bk-head">
        <span class="bk-head-title">Leistungen (Teil 1)</span>
        <span class="bk-head-sub">${esc(activeCert.certificateType)} · ${esc(activeCert.schoolYear)}</span>
      </div>

      <div class="bk-block">
        <div class="bk-sec-title">Unterrichtsfächer</div>
        <table class="bk-tbl">
          <thead>
            <tr>
              <th>Fach</th>
              <th style="text-align:center;width:22mm;">Note</th>
              ${hasRemarks ? `<th>Bemerkung</th>` : ''}
            </tr>
          </thead>
          <tbody>${renderSubjectRows(leftSubjects)}</tbody>
        </table>
      </div>

      ${behaviorHtml}

      <div class="bk-pgnum" style="margin-top:auto;"><span>Seite 2 von 4</span><span>${esc(activeCert.studentName)}</span></div>
    </div>

    <!-- SEITE 3: INNEN RECHTS -->
    <div class="bk-half">
      <div class="bk-head">
        <span class="bk-head-title">Leistungen (Teil 2) &amp; Bemerkungen</span>
        <span class="bk-head-sub">Klasse ${esc(activeCert.className)}</span>
      </div>

      ${rightSubjects.length > 0 ? `
      <div class="bk-block">
        <div class="bk-sec-title">Weitere Fächer</div>
        <table class="bk-tbl">
          <thead>
            <tr>
              <th>Fach</th>
              <th style="text-align:center;width:22mm;">Note</th>
              ${hasRemarks ? `<th>Bemerkung</th>` : ''}
            </tr>
          </thead>
          <tbody>${renderSubjectRows(rightSubjects)}</tbody>
        </table>
      </div>` : ''}

      ${activeCert.showAverage && avg ? `
      <div class="bk-avg-box">
        <strong>Zeugnisdurchschnitt (errechnet)</strong>
        <strong style="font-size:13pt;color:${accent};">Ø ${esc(avg)}</strong>
      </div>` : ''}

      <div class="bk-block" style="flex:1;display:flex;flex-direction:column;">
        <div class="bk-sec-title">Bemerkungen / Lernentwicklung</div>
        <div class="bk-remarks" style="flex:1;">${esc(activeCert.remarks || '')}</div>
      </div>

      <div class="bk-pgnum"><span>Seite 3 von 4</span><span>${esc(activeCert.schoolYear)}</span></div>
    </div>
  </section>
</body>
</html>`;

    const iframe = document.createElement('iframe');
    iframe.style.position = 'fixed';
    iframe.style.width = '0';
    iframe.style.height = '0';
    iframe.style.border = '0';
    document.body.appendChild(iframe);
    const doc = iframe.contentWindow?.document;
    if (!doc) {
      document.body.removeChild(iframe);
      return;
    }
    doc.open();
    doc.write(html);
    doc.close();
    window.setTimeout(() => {
      try {
        iframe.contentWindow?.focus();
        iframe.contentWindow?.print();
      } finally {
        window.setTimeout(() => {
          if (document.body.contains(iframe)) document.body.removeChild(iframe);
        }, 1200);
      }
    }, 180);
  };

  const handleLogoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !activeCert) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        updateActive({ schoolLogoUrl: reader.result });
      }
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  const filteredCerts = useMemo(() => {
    const q = query.trim().toLowerCase();
    return certificates.filter((c) => {
      if (classFilter !== 'all' && c.className !== classFilter) return false;
      if (!q) return true;
      return (
        c.studentName.toLowerCase().includes(q) ||
        c.className.toLowerCase().includes(q) ||
        c.certificateType.toLowerCase().includes(q) ||
        c.schoolYear.toLowerCase().includes(q)
      );
    });
  }, [certificates, query, classFilter]);

  const classOptions = useMemo(() => {
    const set = new Set<string>();
    certificates.forEach((c) => {
      if (c.className.trim()) set.add(c.className.trim());
    });
    return Array.from(set).sort();
  }, [certificates]);

  /* ==================== LIST / OVERVIEW ==================== */
  if (!activeCert) {
    return (
      <div className="mx-auto max-w-7xl space-y-6 p-6 lg:p-8">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 pb-5 dark:border-slate-800">
          <div>
            <h1 className="font-display text-2xl font-semibold text-slate-900 dark:text-white">
              Zeugnis-Studio
            </h1>
            <p className="text-xs text-slate-500">
              Halbjahres-, Jahres-, Abgangs- und Verbalzeugnisse gestalten, aus Notenbuch &amp; Klassen befüllen und als A4-PDF drucken
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {classes.length > 0 && (
              <button
                onClick={() => {
                  setBatchClassId(classes[0].id);
                  setBatchModalOpen(true);
                }}
                className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 hover:border-[var(--accent)] hover:text-[var(--accent)] dark:border-slate-700 dark:bg-[#141720] dark:text-slate-200"
              >
                <Users className="h-4 w-4" />
                Ganze Klasse erstellen
              </button>
            )}
            <button
              onClick={() => handleCreateSingle('sek1', 'classic')}
              className="inline-flex items-center gap-2 rounded-xl bg-[var(--accent)] px-4 py-2 text-xs font-semibold text-white hover:opacity-90"
            >
              <FilePlus2 className="h-4 w-4" />
              Neues Zeugnis erstellen
            </button>
          </div>
        </div>

        {toastMsg && (
          <div className="flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-xs font-medium text-emerald-800 dark:border-emerald-900 dark:bg-emerald-950/40 dark:text-emerald-300">
            <CheckCircle2 className="h-4 w-4" />
            {toastMsg}
          </div>
        )}

        {/* Quick-Start Design Presets */}
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {[
            {
              title: 'Klassisch Amtlich (Sek I)',
              desc: 'Noten 1–6, Doppellinie, Siegel, Verhalten & Fehlzeiten',
              accent: '#1e3a5f',
              preset: 'sek1' as const,
              style: 'classic' as const,
            },
            {
              title: 'Modern Schlicht',
              desc: 'Klare Linien, Akzentbalken, Durchschnitt & Bemerkungen',
              accent: '#0071e3',
              preset: 'sek1' as const,
              style: 'modern' as const,
            },
            {
              title: 'Grundschule / Verbalzeugnis',
              desc: 'Mit Raum für Lernentwicklungsberichte statt reiner Ziffern',
              accent: '#0f766e',
              preset: 'grundschule' as const,
              style: 'primary' as const,
            },
            {
              title: 'Abschluss / Urkunden-Design',
              desc: 'Feierlicher Doppelrahmen für Oberstufe oder Abschlusszeugnisse',
              accent: '#4c1d95',
              preset: 'oberstufe' as const,
              style: 'formal' as const,
            },
          ].map((card) => (
            <button
              key={card.title}
              onClick={() => handleCreateSingle(card.preset, card.style)}
              className="group flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-4 text-left transition-all hover:border-[var(--accent)] hover:shadow-md dark:border-slate-800 dark:bg-[#141720]"
              style={{ borderTopWidth: 4, borderTopColor: card.accent }}
            >
              <div>
                <div className="flex items-center gap-2 text-xs font-semibold" style={{ color: card.accent }}>
                  <ScrollText className="h-4 w-4" />
                  Sofort starten
                </div>
                <div className="font-display mt-1.5 text-sm font-semibold text-slate-900 dark:text-white">
                  {card.title}
                </div>
                <p className="mt-1 text-[11px] leading-relaxed text-slate-500">{card.desc}</p>
              </div>
            </button>
          ))}
        </div>

        {/* Search & Filter */}
        {certificates.length > 0 && (
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3 py-2 dark:border-slate-700 dark:bg-slate-900">
              <Search className="h-4 w-4 text-slate-400" />
              <input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Name, Klasse oder Art suchen…"
                className="w-56 bg-transparent text-xs outline-none"
              />
            </div>
            {classOptions.length > 0 && (
              <select
                value={classFilter}
                onChange={(e) => setClassFilter(e.target.value)}
                className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs dark:border-slate-700 dark:bg-slate-900"
              >
                <option value="all">Alle Klassen</option>
                {classOptions.map((c) => (
                  <option key={c} value={c}>
                    Klasse {c}
                  </option>
                ))}
              </select>
            )}
          </div>
        )}

        {/* Saved Certificates Grid */}
        {filteredCerts.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-slate-300 bg-white/50 p-10 text-center dark:border-slate-700 dark:bg-[#141720]/40">
            <Award className="mx-auto h-9 w-9 text-slate-300 dark:text-slate-600" />
            <h3 className="font-display mt-3 text-base font-semibold text-slate-800 dark:text-slate-100">
              Noch keine Zeugnisse erstellt
            </h3>
            <p className="mt-1 text-xs text-slate-500">
              Wähle oben eine Zeugnis-Vorlage aus oder erstelle direkt für eine ganze Klasse Zeugnisse aus deinem Notenbuch.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {filteredCerts.map((cert) => {
              const avg = computeAverage(cert.subjects);
              return (
                <div
                  key={cert.id}
                  className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 transition-all hover:border-[var(--accent)] hover:shadow-md dark:border-slate-800 dark:bg-[#141720]"
                  style={{ borderLeftWidth: 4, borderLeftColor: cert.accentColor }}
                >
                  <div>
                    <div className="flex items-center justify-between text-[11px] font-medium text-slate-500">
                      <span style={{ color: cert.accentColor }} className="font-semibold">
                        {cert.certificateType}
                      </span>
                      <span>{cert.schoolYear}</span>
                    </div>
                    <h3 className="font-display mt-1.5 text-base font-semibold text-slate-900 dark:text-white">
                      {cert.studentName || 'Unbenannte/r Schüler/in'}
                    </h3>
                    <div className="mt-0.5 text-xs text-slate-500">
                      {cert.className ? `Klasse ${cert.className}` : 'Keine Klasse'} · {cert.semester}
                      {avg ? ` · Ø ${avg}` : ''}
                    </div>
                  </div>

                  <div className="mt-4 flex items-center gap-2">
                    <button
                      onClick={() => onSelectId(cert.id)}
                      className="flex-1 rounded-xl bg-[var(--accent-soft)] px-3 py-2 text-xs font-semibold text-[var(--accent)] hover:bg-[var(--accent)] hover:text-white"
                    >
                      Öffnen &amp; bearbeiten
                    </button>
                    <button
                      onClick={() => handleDuplicate(cert)}
                      className="rounded-xl border border-slate-200 p-2 text-slate-500 hover:border-slate-300 hover:text-slate-900 dark:border-slate-700"
                      title="Duplizieren"
                    >
                      <Copy className="h-3.5 w-3.5" />
                    </button>
                    <button
                      onClick={() => handleDelete(cert.id)}
                      className="rounded-xl border border-slate-200 p-2 text-slate-500 hover:border-rose-300 hover:text-rose-600 dark:border-slate-700"
                      title="Löschen"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* Batch Generate Modal */}
        {batchModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4 backdrop-blur-xs">
            <div className="w-full max-w-md space-y-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-xl dark:border-slate-800 dark:bg-[#141720]">
              <h2 className="font-display text-lg font-semibold">Zeugnisse für ganze Klasse erstellen</h2>
              <p className="text-xs text-slate-500">
                Für jede/n Schüler/in der ausgewählten Klasse wird ein eigenes Zeugnis mit Namen, Durchschnittsnoten und Fehlzeiten angelegt.
              </p>

              <div className="space-y-3 text-xs">
                <label className="block space-y-1">
                  <span className="font-medium text-slate-700 dark:text-slate-300">Klasse</span>
                  <select
                    value={batchClassId}
                    onChange={(e) => setBatchClassId(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 dark:border-slate-700 dark:bg-slate-900"
                  >
                    {classes.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.name} ({students.filter((s) => s.classId === c.id).length} Schüler)
                      </option>
                    ))}
                  </select>
                </label>

                <label className="block space-y-1">
                  <span className="font-medium text-slate-700 dark:text-slate-300">Zeugnisart</span>
                  <select
                    value={batchType}
                    onChange={(e) => setBatchType(e.target.value as CertificateType)}
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 dark:border-slate-700 dark:bg-slate-900"
                  >
                    {CERTIFICATE_TYPES.map((t) => (
                      <option key={t} value={t}>
                        {t}
                      </option>
                    ))}
                  </select>
                </label>

                <label className="block space-y-1">
                  <span className="font-medium text-slate-700 dark:text-slate-300">Design-Vorlage</span>
                  <select
                    value={batchStyle}
                    onChange={(e) => setBatchStyle(e.target.value as CertificateTemplateStyle)}
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 dark:border-slate-700 dark:bg-slate-900"
                  >
                    {TEMPLATE_STYLES.map((st) => (
                      <option key={st.id} value={st.id}>
                        {st.label}
                      </option>
                    ))}
                  </select>
                </label>
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  onClick={() => setBatchModalOpen(false)}
                  className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-medium dark:border-slate-700"
                >
                  Abbrechen
                </button>
                <button
                  onClick={handleBatchGenerateForClass}
                  className="rounded-xl bg-[var(--accent)] px-4 py-2 text-xs font-semibold text-white hover:opacity-90"
                >
                  Alle Zeugnisse anlegen
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    );
  }

  /* ==================== EDITOR VIEW ==================== */
  const gradeOptions =
    activeCert.gradeSystem === '0-15' ? GRADE_OPTIONS_0_15 : GRADE_OPTIONS_1_6;

  const moveSubject = (idx: number, dir: -1 | 1) => {
    const nextIdx = idx + dir;
    if (nextIdx < 0 || nextIdx >= activeCert.subjects.length) return;
    const copy = [...activeCert.subjects];
    [copy[idx], copy[nextIdx]] = [copy[nextIdx], copy[idx]];
    updateActive({ subjects: copy });
  };

  return (
    <div className="flex h-full flex-col overflow-hidden">
      {/* Top Toolbar */}
      <div className="no-print flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 bg-white px-4 py-2.5 dark:border-slate-800 dark:bg-[#141720]">
        <div className="flex items-center gap-2.5 min-w-0">
          <button
            onClick={() => onSelectId(undefined)}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 px-3 py-1.5 text-xs font-medium hover:bg-slate-50 dark:border-slate-700 dark:hover:bg-slate-800"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Alle Zeugnisse
          </button>
          <div className="truncate text-sm font-semibold text-slate-900 dark:text-white">
            {activeCert.certificateType} — {activeCert.studentName || 'Unbenannt'}
          </div>
          {toastMsg && (
            <span className="hidden md:inline-flex items-center gap-1 rounded-lg bg-emerald-50 px-2.5 py-1 text-[11px] font-medium text-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-300">
              <CheckCircle2 className="h-3 w-3" />
              {toastMsg}
            </span>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="flex items-center gap-1 rounded-xl border border-slate-200 px-1.5 py-1 dark:border-slate-700">
            <button
              onClick={() => setZoom((z) => Math.max(0.45, Number((z - 0.1).toFixed(2))))}
              className="rounded p-1 hover:bg-slate-100 dark:hover:bg-slate-800"
              title="Verkleinern"
            >
              <ZoomOut className="h-3.5 w-3.5" />
            </button>
            <span className="w-10 text-center text-[11px] font-medium tabular-nums">
              {Math.round(zoom * 100)}%
            </span>
            <button
              onClick={() => setZoom((z) => Math.min(1.2, Number((z + 0.1).toFixed(2))))}
              className="rounded p-1 hover:bg-slate-100 dark:hover:bg-slate-800"
              title="Vergrößern"
            >
              <ZoomIn className="h-3.5 w-3.5" />
            </button>
          </div>

          <button
            onClick={handlePrintBooklet}
            title="Druckt ein echtes 4-seitiges Falt-Zeugnis auf A4 Querformat (beidseitig drucken, kurze Kante wenden, in der Mitte falten)"
            className="inline-flex items-center gap-1.5 rounded-xl border border-indigo-300 bg-indigo-50 px-3 py-1.5 text-xs font-semibold text-indigo-800 hover:bg-indigo-100 dark:border-indigo-700/60 dark:bg-indigo-950/40 dark:text-indigo-200"
          >
            <BookOpen className="h-3.5 w-3.5" />
            Falt-Zeugnis (A4 → Buch)
          </button>

          <button
            onClick={handlePrint}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:border-[var(--accent)] hover:text-[var(--accent)] dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
          >
            <Printer className="h-3.5 w-3.5" />
            Drucken
          </button>

          <button
            onClick={handleExportPdf}
            disabled={exporting}
            className="inline-flex items-center gap-1.5 rounded-xl bg-[var(--accent)] px-3.5 py-1.5 text-xs font-semibold text-white hover:opacity-90 disabled:opacity-60"
          >
            <Download className="h-3.5 w-3.5" />
            {exporting ? 'Exportiere…' : 'Als PDF speichern'}
          </button>
        </div>
      </div>

      {/* Split Workspace */}
      <div className="flex min-h-0 flex-1 overflow-hidden">
        {/* Left Inspector */}
        <div className="no-print flex w-full max-w-[430px] shrink-0 flex-col border-r border-slate-200 bg-white dark:border-slate-800 dark:bg-[#141720]">
          {/* Section Tabs */}
          <div className="grid grid-cols-4 border-b border-slate-200 text-[11px] font-semibold dark:border-slate-800">
            {[
              { id: 'basis', label: 'Stammdaten' },
              { id: 'noten', label: 'Noten' },
              { id: 'verhalten', label: 'Verhalten' },
              { id: 'design', label: 'Design' },
            ].map((t) => (
              <button
                key={t.id}
                onClick={() => setEditorTab(t.id as typeof editorTab)}
                className={`border-b-2 py-2.5 transition-colors ${
                  editorTab === t.id
                    ? 'border-[var(--accent)] text-[var(--accent)]'
                    : 'border-transparent text-slate-500 hover:text-slate-800 dark:hover:text-slate-200'
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>

          <div className="flex-1 space-y-4 overflow-y-auto p-4 text-xs">
            {/* TAB: STAMMDATEN */}
            {editorTab === 'basis' && (
              <>
                {students.length > 0 && (
                  <div className="space-y-1.5 rounded-xl border border-blue-200 bg-blue-50/60 p-3 dark:border-blue-900/50 dark:bg-blue-950/30">
                    <div className="text-[11px] font-semibold text-blue-800 dark:text-blue-300">
                      Aus Schülerliste übernehmen
                    </div>
                    <select
                      value={activeCert.studentId || ''}
                      onChange={(e) => handleApplyStudent(e.target.value)}
                      className="w-full rounded-lg border border-blue-200 bg-white px-2.5 py-1.5 text-xs dark:border-slate-700 dark:bg-slate-900"
                    >
                      <option value="">— Schüler/in wählen —</option>
                      {students.map((s) => {
                        const cls = classes.find((c) => c.id === s.classId);
                        return (
                          <option key={s.id} value={s.id}>
                            {s.firstName} {s.lastName} {cls ? `(${cls.name})` : ''}
                          </option>
                        );
                      })}
                    </select>
                  </div>
                )}

                <div className="grid grid-cols-2 gap-2.5">
                  <label className="col-span-2 space-y-1">
                    <span className="font-medium text-slate-600 dark:text-slate-300">Zeugnisart</span>
                    <select
                      value={activeCert.certificateType}
                      onChange={(e) => updateActive({ certificateType: e.target.value as CertificateType })}
                      className="w-full rounded-lg border border-slate-200 px-2.5 py-1.5 dark:border-slate-700 dark:bg-slate-900"
                    >
                      {CERTIFICATE_TYPES.map((t) => (
                        <option key={t} value={t}>
                          {t}
                        </option>
                      ))}
                    </select>
                  </label>

                  <label className="col-span-2 space-y-1">
                    <span className="font-medium text-slate-600 dark:text-slate-300">Vor- und Nachname</span>
                    <input
                      value={activeCert.studentName}
                      onChange={(e) => updateActive({ studentName: e.target.value })}
                      placeholder="z. B. Lena Schneider"
                      className="w-full rounded-lg border border-slate-200 px-2.5 py-1.5 dark:border-slate-700 dark:bg-slate-900"
                    />
                  </label>

                  <label className="space-y-1">
                    <span className="font-medium text-slate-600 dark:text-slate-300">Klasse</span>
                    <input
                      value={activeCert.className}
                      onChange={(e) => updateActive({ className: e.target.value })}
                      placeholder="z. B. 6b"
                      className="w-full rounded-lg border border-slate-200 px-2.5 py-1.5 dark:border-slate-700 dark:bg-slate-900"
                    />
                  </label>

                  <label className="space-y-1">
                    <span className="font-medium text-slate-600 dark:text-slate-300">Schuljahr</span>
                    <input
                      value={activeCert.schoolYear}
                      onChange={(e) => updateActive({ schoolYear: e.target.value })}
                      placeholder="2026/2027"
                      className="w-full rounded-lg border border-slate-200 px-2.5 py-1.5 dark:border-slate-700 dark:bg-slate-900"
                    />
                  </label>

                  <label className="space-y-1">
                    <span className="font-medium text-slate-600 dark:text-slate-300">Geburtsdatum</span>
                    <input
                      type="date"
                      value={activeCert.birthDate}
                      onChange={(e) => updateActive({ birthDate: e.target.value })}
                      className="w-full rounded-lg border border-slate-200 px-2.5 py-1.5 dark:border-slate-700 dark:bg-slate-900"
                    />
                  </label>

                  <label className="space-y-1">
                    <span className="font-medium text-slate-600 dark:text-slate-300">Geburtsort</span>
                    <input
                      value={activeCert.birthPlace}
                      onChange={(e) => updateActive({ birthPlace: e.target.value })}
                      placeholder="z. B. München"
                      className="w-full rounded-lg border border-slate-200 px-2.5 py-1.5 dark:border-slate-700 dark:bg-slate-900"
                    />
                  </label>

                  <label className="col-span-2 space-y-1">
                    <span className="font-medium text-slate-600 dark:text-slate-300">Halbjahr / Zeitraum</span>
                    <input
                      value={activeCert.semester}
                      onChange={(e) => updateActive({ semester: e.target.value })}
                      placeholder="1. Halbjahr / 2. Halbjahr / Gesamtjahr"
                      className="w-full rounded-lg border border-slate-200 px-2.5 py-1.5 dark:border-slate-700 dark:bg-slate-900"
                    />
                  </label>
                </div>

                <hr className="border-slate-200 dark:border-slate-800" />

                <div className="space-y-2.5">
                  <div className="font-semibold text-slate-700 dark:text-slate-200">Schuldaten &amp; Logo</div>
                  <label className="block space-y-1">
                    <span className="text-slate-500">Bundesland / Träger</span>
                    <input
                      value={activeCert.federalState}
                      onChange={(e) => updateActive({ federalState: e.target.value })}
                      className="w-full rounded-lg border border-slate-200 px-2.5 py-1.5 dark:border-slate-700 dark:bg-slate-900"
                    />
                  </label>
                  <label className="block space-y-1">
                    <span className="text-slate-500">Schulname</span>
                    <input
                      value={activeCert.schoolName}
                      onChange={(e) => updateActive({ schoolName: e.target.value })}
                      className="w-full rounded-lg border border-slate-200 px-2.5 py-1.5 dark:border-slate-700 dark:bg-slate-900"
                    />
                  </label>
                  <label className="block space-y-1">
                    <span className="text-slate-500">Schulform / Zusatzzeile</span>
                    <input
                      value={activeCert.schoolSubtitle}
                      onChange={(e) => updateActive({ schoolSubtitle: e.target.value })}
                      className="w-full rounded-lg border border-slate-200 px-2.5 py-1.5 dark:border-slate-700 dark:bg-slate-900"
                    />
                  </label>

                  <div className="flex flex-wrap items-center gap-2">
                    <input
                      ref={logoInputRef}
                      type="file"
                      accept="image/*"
                      onChange={handleLogoUpload}
                      className="hidden"
                    />
                    <button
                      type="button"
                      onClick={() => logoInputRef.current?.click()}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-2.5 py-1.5 font-medium hover:border-[var(--accent)] dark:border-slate-700"
                    >
                      <ImageIcon className="h-3.5 w-3.5" />
                      Schullogo hochladen
                    </button>
                    {activeCert.schoolLogoUrl && (
                      <button
                        type="button"
                        onClick={() => updateActive({ schoolLogoUrl: undefined })}
                        className="text-rose-600 hover:underline"
                      >
                        Entfernen
                      </button>
                    )}
                  </div>
                  {media.length > 0 && (
                    <div className="flex gap-1.5 overflow-x-auto pt-1">
                      {media.slice(0, 6).map((m) => (
                        <button
                          key={m.id}
                          type="button"
                          onClick={() => updateActive({ schoolLogoUrl: m.dataUrl })}
                          className="h-9 w-9 shrink-0 overflow-hidden rounded-lg border border-slate-200 hover:border-[var(--accent)] dark:border-slate-700"
                          title={`Aus Medien nutzen: ${m.name}`}
                        >
                          <img src={m.dataUrl} alt={m.name} className="h-full w-full object-contain" />
                        </button>
                      ))}
                    </div>
                  )}
                </div>

                <hr className="border-slate-200 dark:border-slate-800" />

                <div className="grid grid-cols-2 gap-2.5">
                  <label className="space-y-1">
                    <span className="text-slate-500">Ausgabeort</span>
                    <input
                      value={activeCert.issuePlace}
                      onChange={(e) => updateActive({ issuePlace: e.target.value })}
                      placeholder="z. B. Berlin"
                      className="w-full rounded-lg border border-slate-200 px-2.5 py-1.5 dark:border-slate-700 dark:bg-slate-900"
                    />
                  </label>
                  <label className="space-y-1">
                    <span className="text-slate-500">Ausgabedatum</span>
                    <input
                      type="date"
                      value={activeCert.issueDate}
                      onChange={(e) => updateActive({ issueDate: e.target.value })}
                      className="w-full rounded-lg border border-slate-200 px-2.5 py-1.5 dark:border-slate-700 dark:bg-slate-900"
                    />
                  </label>
                  <label className="space-y-1">
                    <span className="text-slate-500">Schulleitung (Name)</span>
                    <input
                      value={activeCert.principalName}
                      onChange={(e) => updateActive({ principalName: e.target.value })}
                      placeholder="Optional"
                      className="w-full rounded-lg border border-slate-200 px-2.5 py-1.5 dark:border-slate-700 dark:bg-slate-900"
                    />
                  </label>
                  <label className="space-y-1">
                    <span className="text-slate-500">Klassenlehrkraft</span>
                    <input
                      value={activeCert.teacherName}
                      onChange={(e) => updateActive({ teacherName: e.target.value })}
                      className="w-full rounded-lg border border-slate-200 px-2.5 py-1.5 dark:border-slate-700 dark:bg-slate-900"
                    />
                  </label>
                </div>
              </>
            )}

            {/* TAB: NOTEN & FÄCHER */}
            {editorTab === 'noten' && (
              <>
                <div className="space-y-2">
                  <label className="block space-y-1">
                    <span className="font-medium text-slate-600 dark:text-slate-300">Bewertungssystem</span>
                    <select
                      value={activeCert.gradeSystem}
                      onChange={(e) =>
                        updateActive({ gradeSystem: e.target.value as CertificateProject['gradeSystem'] })
                      }
                      className="w-full rounded-lg border border-slate-200 px-2.5 py-1.5 dark:border-slate-700 dark:bg-slate-900"
                    >
                      <option value="1-6">Noten 1–6 (Sek I / klassisch)</option>
                      <option value="0-15">Punkte 0–15 (Oberstufe)</option>
                      <option value="wort">Wortgutachten / Lernstand (Grundschule)</option>
                    </select>
                  </label>

                  <div className="flex flex-wrap gap-1.5">
                    <button
                      type="button"
                      onClick={handleSyncGradesFromGradebook}
                      className="inline-flex items-center gap-1.5 rounded-lg bg-[var(--accent-soft)] px-2.5 py-1.5 font-semibold text-[var(--accent)] hover:bg-[var(--accent)] hover:text-white"
                    >
                      <RefreshCw className="h-3 w-3" />
                      Aus Notenbuch aktualisieren
                    </button>
                  </div>

                  <div className="flex flex-wrap gap-1 text-[10.5px]">
                    <span className="w-full text-slate-400">Fächerset ersetzen:</span>
                    {[
                      { k: 'grundschule', label: 'Grundschule' },
                      { k: 'sek1', label: 'Sek I' },
                      { k: 'oberstufe', label: 'Oberstufe' },
                    ].map((p) => (
                      <button
                        key={p.k}
                        type="button"
                        onClick={() =>
                          updateActive({
                            subjects: SUBJECT_PRESETS[p.k].map((subject) => ({
                              id: uid('csg'),
                              subject,
                              grade: p.k === 'grundschule' ? '' : activeCert.gradeSystem === '0-15' ? '10' : '2',
                              remark: '',
                            })),
                          })
                        }
                        className="rounded-md border border-slate-200 px-2 py-0.5 font-medium hover:border-[var(--accent)] dark:border-slate-700"
                      >
                        {p.label}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Subject rows */}
                <div className="space-y-2">
                  {activeCert.subjects.map((row, idx) => (
                    <div
                      key={row.id}
                      className="space-y-1.5 rounded-xl border border-slate-200 bg-slate-50/70 p-2.5 dark:border-slate-800 dark:bg-slate-900/50"
                    >
                      <div className="flex items-center gap-1.5">
                        <input
                          value={row.subject}
                          onChange={(e) => {
                            const next = [...activeCert.subjects];
                            next[idx] = { ...row, subject: e.target.value };
                            updateActive({ subjects: next });
                          }}
                          className="min-w-0 flex-1 rounded-lg border border-slate-200 bg-white px-2 py-1 font-medium dark:border-slate-700 dark:bg-slate-900"
                        />

                        {activeCert.gradeSystem !== 'wort' && (
                          <input
                            list="cert-grade-options"
                            value={row.grade}
                            onChange={(e) => {
                              const next = [...activeCert.subjects];
                              next[idx] = { ...row, grade: e.target.value };
                              updateActive({ subjects: next });
                            }}
                            className="w-20 rounded-lg border border-slate-200 bg-white px-2 py-1 text-center font-bold tabular-nums dark:border-slate-700 dark:bg-slate-900"
                          />
                        )}

                        <button
                          type="button"
                          onClick={() => moveSubject(idx, -1)}
                          className="rounded p-1 text-slate-400 hover:text-slate-700"
                          title="Nach oben"
                        >
                          <ArrowUp className="h-3 w-3" />
                        </button>
                        <button
                          type="button"
                          onClick={() => moveSubject(idx, 1)}
                          className="rounded p-1 text-slate-400 hover:text-slate-700"
                          title="Nach unten"
                        >
                          <ArrowDown className="h-3 w-3" />
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            updateActive({
                              subjects: activeCert.subjects.filter((s) => s.id !== row.id),
                            })
                          }
                          className="rounded p-1 text-slate-400 hover:text-rose-600"
                          title="Fach entfernen"
                        >
                          <Trash2 className="h-3 w-3" />
                        </button>
                      </div>

                      <input
                        value={row.remark || ''}
                        onChange={(e) => {
                          const next = [...activeCert.subjects];
                          next[idx] = { ...row, remark: e.target.value };
                          updateActive({ subjects: next });
                        }}
                        placeholder={
                          activeCert.gradeSystem === 'wort'
                            ? 'Lernstandsbeschreibung eintragen…'
                            : 'Optionaler Hinweis (z. B. Kursniveau)'
                        }
                        className="w-full rounded-lg border border-slate-200 bg-white px-2 py-1 text-[11px] text-slate-600 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300"
                      />
                    </div>
                  ))}
                  <datalist id="cert-grade-options">
                    {gradeOptions.map((g) => (
                      <option key={g} value={g} />
                    ))}
                  </datalist>
                </div>

                {/* Add subject */}
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    if (!newSubjectName.trim()) return;
                    updateActive({
                      subjects: [
                        ...activeCert.subjects,
                        {
                          id: uid('csg'),
                          subject: newSubjectName.trim(),
                          grade: activeCert.gradeSystem === 'wort' ? '' : activeCert.gradeSystem === '0-15' ? '10' : '2',
                          remark: '',
                        },
                      ],
                    });
                    setNewSubjectName('');
                  }}
                  className="flex gap-1.5"
                >
                  <input
                    value={newSubjectName}
                    onChange={(e) => setNewSubjectName(e.target.value)}
                    placeholder="Neues Fach (z. B. Französisch)…"
                    className="flex-1 rounded-lg border border-slate-200 px-2.5 py-1.5 dark:border-slate-700 dark:bg-slate-900"
                  />
                  <button
                    type="submit"
                    className="inline-flex items-center gap-1 rounded-lg bg-[var(--accent)] px-3 py-1.5 font-semibold text-white"
                  >
                    <Plus className="h-3.5 w-3.5" />
                    Hinzu
                  </button>
                </form>
              </>
            )}

            {/* TAB: VERHALTEN, FEHLZEITEN & BEMERKUNGEN */}
            {editorTab === 'verhalten' && (
              <>
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="font-semibold text-slate-700 dark:text-slate-200">
                      Arbeits- &amp; Sozialverhalten
                    </span>
                    <label className="inline-flex items-center gap-1.5 text-[11px]">
                      <input
                        type="checkbox"
                        checked={activeCert.showBehavior}
                        onChange={(e) => updateActive({ showBehavior: e.target.checked })}
                      />
                      Anzeigen
                    </label>
                  </div>

                  {activeCert.behaviorItems.map((b, idx) => (
                    <div key={b.id} className="flex items-center gap-1.5">
                      <input
                        value={b.label}
                        onChange={(e) => {
                          const next = [...activeCert.behaviorItems];
                          next[idx] = { ...b, label: e.target.value };
                          updateActive({ behaviorItems: next });
                        }}
                        className="flex-1 rounded-lg border border-slate-200 px-2 py-1.5 dark:border-slate-700 dark:bg-slate-900"
                      />
                      <input
                        list="cert-behavior-options"
                        value={b.value}
                        onChange={(e) => {
                          const next = [...activeCert.behaviorItems];
                          next[idx] = { ...b, value: e.target.value };
                          updateActive({ behaviorItems: next });
                        }}
                        className="w-28 rounded-lg border border-slate-200 px-2 py-1.5 dark:border-slate-700 dark:bg-slate-900"
                      />
                      <button
                        type="button"
                        onClick={() =>
                          updateActive({
                            behaviorItems: activeCert.behaviorItems.filter((x) => x.id !== b.id),
                          })
                        }
                        className="rounded p-1 text-slate-400 hover:text-rose-600"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  ))}
                  <datalist id="cert-behavior-options">
                    {BEHAVIOR_OPTIONS.map((v) => (
                      <option key={v} value={v} />
                    ))}
                  </datalist>
                  <button
                    type="button"
                    onClick={() =>
                      updateActive({
                        behaviorItems: [
                          ...activeCert.behaviorItems,
                          { id: uid('cbh'), label: 'Neues Merkmal', value: 'gut' },
                        ],
                      })
                    }
                    className="inline-flex items-center gap-1 text-[11px] font-semibold text-[var(--accent)] hover:underline"
                  >
                    <Plus className="h-3 w-3" />
                    Verhaltensmerkmal hinzufügen
                  </button>
                </div>

                <hr className="border-slate-200 dark:border-slate-800" />

                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="font-semibold text-slate-700 dark:text-slate-200">Fehlzeiten</span>
                    <label className="inline-flex items-center gap-1.5 text-[11px]">
                      <input
                        type="checkbox"
                        checked={activeCert.showAttendance}
                        onChange={(e) => updateActive({ showAttendance: e.target.checked })}
                      />
                      Anzeigen
                    </label>
                  </div>

                  <button
                    type="button"
                    onClick={handleSyncAttendance}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-[var(--accent-soft)] px-2.5 py-1.5 text-[11px] font-semibold text-[var(--accent)] hover:bg-[var(--accent)] hover:text-white"
                  >
                    <RefreshCw className="h-3 w-3" />
                    Aus Anwesenheit übernehmen
                  </button>

                  <div className="grid grid-cols-2 gap-2">
                    <label className="space-y-1">
                      <span className="text-[11px] text-slate-500">Fehltage gesamt</span>
                      <input
                        value={activeCert.daysAbsent}
                        onChange={(e) => updateActive({ daysAbsent: e.target.value })}
                        className="w-full rounded-lg border border-slate-200 px-2 py-1 dark:border-slate-700 dark:bg-slate-900"
                      />
                    </label>
                    <label className="space-y-1">
                      <span className="text-[11px] text-slate-500">davon unentschuldigt</span>
                      <input
                        value={activeCert.daysUnexcused}
                        onChange={(e) => updateActive({ daysUnexcused: e.target.value })}
                        className="w-full rounded-lg border border-slate-200 px-2 py-1 dark:border-slate-700 dark:bg-slate-900"
                      />
                    </label>
                    <label className="space-y-1">
                      <span className="text-[11px] text-slate-500">Fehlstunden gesamt</span>
                      <input
                        value={activeCert.hoursAbsent}
                        onChange={(e) => updateActive({ hoursAbsent: e.target.value })}
                        className="w-full rounded-lg border border-slate-200 px-2 py-1 dark:border-slate-700 dark:bg-slate-900"
                      />
                    </label>
                    <label className="space-y-1">
                      <span className="text-[11px] text-slate-500">davon unentschuldigt</span>
                      <input
                        value={activeCert.hoursUnexcused}
                        onChange={(e) => updateActive({ hoursUnexcused: e.target.value })}
                        className="w-full rounded-lg border border-slate-200 px-2 py-1 dark:border-slate-700 dark:bg-slate-900"
                      />
                    </label>
                    <label className="col-span-2 space-y-1">
                      <span className="text-[11px] text-slate-500">Verspätungen</span>
                      <input
                        value={activeCert.lateCount}
                        onChange={(e) => updateActive({ lateCount: e.target.value })}
                        className="w-full rounded-lg border border-slate-200 px-2 py-1 dark:border-slate-700 dark:bg-slate-900"
                      />
                    </label>
                  </div>
                </div>

                <hr className="border-slate-200 dark:border-slate-800" />

                <div className="space-y-2">
                  <span className="font-semibold text-slate-700 dark:text-slate-200">
                    Bemerkungen / Zeugnisformulierungen
                  </span>
                  <textarea
                    rows={4}
                    value={activeCert.remarks}
                    onChange={(e) => updateActive({ remarks: e.target.value })}
                    placeholder="Individuelle pädagogische Würdigung, AG-Teilnahme, Hinweise…"
                    className="w-full rounded-lg border border-slate-200 p-2.5 text-xs leading-relaxed dark:border-slate-700 dark:bg-slate-900"
                  />
                  <div className="space-y-1">
                    <div className="flex items-center gap-1 text-[10.5px] font-semibold text-slate-500">
                      <Sparkles className="h-3 w-3" />
                      Textbausteine per Klick anfügen:
                    </div>
                    <div className="flex flex-col gap-1">
                      {REMARK_SNIPPETS.map((sn, i) => (
                        <button
                          key={i}
                          type="button"
                          onClick={() =>
                            updateActive({
                              remarks: activeCert.remarks
                                ? `${activeCert.remarks.trim()}\n${sn}`
                                : sn,
                            })
                          }
                          className="rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-left text-[11px] text-slate-700 hover:border-[var(--accent)] hover:text-[var(--accent)] dark:border-slate-800 dark:bg-slate-900/60 dark:text-slate-300"
                        >
                          + {sn}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                <hr className="border-slate-200 dark:border-slate-800" />

                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="font-semibold text-slate-700 dark:text-slate-200">
                      Versetzungsvermerk
                    </span>
                    <label className="inline-flex items-center gap-1.5 text-[11px]">
                      <input
                        type="checkbox"
                        checked={activeCert.showPromotion}
                        onChange={(e) => updateActive({ showPromotion: e.target.checked })}
                      />
                      Anzeigen
                    </label>
                  </div>
                  <input
                    value={activeCert.promotionNote}
                    onChange={(e) => updateActive({ promotionNote: e.target.value })}
                    className="w-full rounded-lg border border-slate-200 px-2.5 py-1.5 dark:border-slate-700 dark:bg-slate-900"
                  />
                  <div className="flex flex-wrap gap-1">
                    {PROMOTION_SNIPPETS.map((sn, i) => (
                      <button
                        key={i}
                        type="button"
                        onClick={() => updateActive({ promotionNote: sn, showPromotion: true })}
                        className="rounded-md border border-slate-200 px-2 py-0.5 text-[10px] hover:border-[var(--accent)] dark:border-slate-700"
                      >
                        {sn}
                      </button>
                    ))}
                  </div>
                </div>
              </>
            )}

            {/* TAB: DESIGN & OPTIONEN */}
            {editorTab === 'design' && (
              <>
                <div className="space-y-2">
                  <span className="font-semibold text-slate-700 dark:text-slate-200">
                    Zeugnis-Layout wählen
                  </span>
                  <div className="grid grid-cols-1 gap-2">
                    {TEMPLATE_STYLES.map((st) => (
                      <button
                        key={st.id}
                        type="button"
                        onClick={() => updateActive({ templateStyle: st.id })}
                        className={`rounded-xl border p-3 text-left transition-colors ${
                          activeCert.templateStyle === st.id
                            ? 'border-[var(--accent)] bg-[var(--accent-soft)]'
                            : 'border-slate-200 hover:border-slate-300 dark:border-slate-700'
                        }`}
                      >
                        <div className="font-semibold text-slate-900 dark:text-white">{st.label}</div>
                        <div className="text-[11px] text-slate-500">{st.desc}</div>
                      </button>
                    ))}
                  </div>
                </div>

                <div className="space-y-2">
                  <span className="font-semibold text-slate-700 dark:text-slate-200">Akzentfarbe</span>
                  <div className="flex flex-wrap items-center gap-2">
                    {ACCENT_PRESETS.map((hex) => (
                      <button
                        key={hex}
                        type="button"
                        onClick={() => updateActive({ accentColor: hex })}
                        className={`h-7 w-7 rounded-full border-2 transition-transform hover:scale-110 ${
                          activeCert.accentColor === hex ? 'border-slate-900 dark:border-white' : 'border-transparent'
                        }`}
                        style={{ backgroundColor: hex }}
                      />
                    ))}
                    <input
                      type="color"
                      value={activeCert.accentColor}
                      onChange={(e) => updateActive({ accentColor: e.target.value })}
                      className="h-7 w-9 cursor-pointer rounded border border-slate-200"
                    />
                  </div>
                </div>

                <hr className="border-slate-200 dark:border-slate-800" />

                <div className="space-y-2">
                  <span className="font-semibold text-slate-700 dark:text-slate-200">
                    Sichtbare Bereiche
                  </span>
                  {[
                    { key: 'showAverage', label: 'Durchschnittsnote (Ø) automatisch anzeigen' },
                    { key: 'showGradeScale', label: 'Notenskala / Punkteskala in der Fußzeile' },
                    { key: 'showStampArea', label: 'Feld für Dienstsiegel / Schulstempel' },
                    { key: 'showParentSignature', label: 'Unterschrift Erziehungsberechtigte' },
                    { key: 'showBehavior', label: 'Arbeits- und Sozialverhalten' },
                    { key: 'showAttendance', label: 'Fehlzeiten & Verspätungen' },
                    { key: 'showPromotion', label: 'Versetzungsvermerk / Abschlusszeile' },
                  ].map((opt) => (
                    <label key={opt.key} className="flex items-center gap-2 py-0.5 text-slate-700 dark:text-slate-300">
                      <input
                        type="checkbox"
                        checked={Boolean(activeCert[opt.key as keyof CertificateProject])}
                        onChange={(e) =>
                          updateActive({ [opt.key]: e.target.checked } as Partial<CertificateProject>)
                        }
                      />
                      {opt.label}
                    </label>
                  ))}
                </div>
              </>
            )}
          </div>
        </div>

        {/* Right Live A4 Preview */}
        <div className="flex-1 overflow-auto bg-slate-200/70 p-6 dark:bg-[#0b0d12]">
          <div className="mx-auto flex justify-center">
            <div
              className="origin-top shadow-2xl transition-transform duration-150"
              style={{
                width: `${794 * zoom}px`,
                minHeight: `${1123 * zoom}px`,
              }}
            >
              <div
                style={{
                  transform: `scale(${zoom})`,
                  transformOrigin: 'top left',
                  width: '794px',
                }}
              >
                <div ref={printRef} className="print-only-page">
                  <CertificatePaper cert={activeCert} />
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Dedicated clean print portal */}
      {printingPortal &&
        createPortal(
          <div className="fixed inset-0 z-[9999] bg-white">
            <style>{`@page { size: A4 portrait; margin: 0; }`}</style>
            <CertificatePaper cert={activeCert} />
          </div>,
          document.body
        )}
    </div>
  );
};
