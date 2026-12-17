import React from 'react';
import { Coffee, Palette, Plus, Trash2 } from 'lucide-react';
import { TimetableCellData, TimetableConfig } from '../types/studio';

export const TIMETABLE_THEMES: Record<
  TimetableConfig['themeId'],
  {
    name: string;
    bgColor: string;
    headerBgColor: string;
    headerTextColor: string;
    accentColor: string;
    cellStyle: TimetableConfig['cellStyle'];
    cardRadius: number;
  }
> = {
  modern: {
    name: 'Modern Klassisch',
    bgColor: '#ffffff',
    headerBgColor: '#0f172a',
    headerTextColor: '#ffffff',
    accentColor: '#0284c7',
    cellStyle: 'cards',
    cardRadius: 10,
  },
  pastel: {
    name: 'Sonnenschein Pastell',
    bgColor: '#fffdf7',
    headerBgColor: '#fef3c7',
    headerTextColor: '#78350f',
    accentColor: '#d97706',
    cellStyle: 'cards',
    cardRadius: 14,
  },
  colorful: {
    name: 'Grundschule Farbenfroh',
    bgColor: '#f8fafc',
    headerBgColor: '#2563eb',
    headerTextColor: '#ffffff',
    accentColor: '#16a34a',
    cellStyle: 'cards',
    cardRadius: 12,
  },
  nordic: {
    name: 'Nordisch Klar',
    bgColor: '#ffffff',
    headerBgColor: '#f1f5f9',
    headerTextColor: '#0f172a',
    accentColor: '#334155',
    cellStyle: 'grid',
    cardRadius: 4,
  },
  botanical: {
    name: 'Botanik Salbei',
    bgColor: '#f7faf7',
    headerBgColor: '#14532d',
    headerTextColor: '#f0fdf4',
    accentColor: '#15803d',
    cellStyle: 'cards',
    cardRadius: 12,
  },
  chalkboard: {
    name: 'Tafel & Kreide',
    bgColor: '#1e293b',
    headerBgColor: '#0f172a',
    headerTextColor: '#f8fafc',
    accentColor: '#38bdf8',
    cellStyle: 'cards',
    cardRadius: 8,
  },
};

export const SUBJECT_COLOR_PALETTE: { label: string; bg: string; text: string }[] = [
  { label: 'Mathematik', bg: '#dbeafe', text: '#1e3a8a' },
  { label: 'Deutsch', bg: '#fee2e2', text: '#7f1d1d' },
  { label: 'Englisch', bg: '#ede9fe', text: '#4c1d95' },
  { label: 'Biologie', bg: '#dcfce7', text: '#14532d' },
  { label: 'Sachunterricht', bg: '#d1fae5', text: '#065f46' },
  { label: 'Physik', bg: '#fef3c7', text: '#78350f' },
  { label: 'Chemie', bg: '#ccfbf1', text: '#115e59' },
  { label: 'Geschichte', bg: '#ffedd5', text: '#7c2d12' },
  { label: 'Geografie', bg: '#e0f2fe', text: '#0c4a6e' },
  { label: 'Sport', bg: '#fce7f3', text: '#831843' },
  { label: 'Kunst', bg: '#fae8ff', text: '#701a75' },
  { label: 'Musik', bg: '#fef9c3', text: '#713f12' },
  { label: 'Religion / Ethik', bg: '#f1f5f9', text: '#334155' },
  { label: 'Informatik', bg: '#cffafe', text: '#155e75' },
];

export function getAutoSubjectColor(subject: string): { bg: string; text: string } {
  const s = subject.trim().toLowerCase();
  if (!s) return { bg: '#f8fafc', text: '#64748b' };
  const match = SUBJECT_COLOR_PALETTE.find(
    (item) =>
      s.includes(item.label.toLowerCase().slice(0, 4)) ||
      (item.label === 'Mathematik' && s.startsWith('mat')) ||
      (item.label === 'Geografie' && (s.includes('erd') || s.includes('geo'))) ||
      (item.label === 'Religion / Ethik' && (s.includes('rel') || s.includes('eth')))
  );
  if (match) return { bg: match.bg, text: match.text };
  return { bg: '#f1f5f9', text: '#0f172a' };
}

export function createDefaultTimetableConfig(
  teacherName = 'Lehrkraft',
  classLabel = 'Klasse 6b'
): TimetableConfig {
  const theme = TIMETABLE_THEMES.pastel;
  return {
    title: 'Stundenplan',
    subtitle: `${classLabel} · Klassenleitung: ${teacherName}`,
    classLabel,
    schoolYear: 'Schuljahr 2026/27',
    themeId: 'pastel',
    accentColor: theme.accentColor,
    bgColor: theme.bgColor,
    headerBgColor: theme.headerBgColor,
    headerTextColor: theme.headerTextColor,
    cardRadius: theme.cardRadius,
    cellStyle: theme.cellStyle,
    fontFamily: 'Plus Jakarta Sans',
    fontSizeScale: 1,
    days: ['Montag', 'Dienstag', 'Mittwoch', 'Donnerstag', 'Freitag'],
    periods: [
      { id: 'p1', label: '1. Std.', timeRange: '08:00 – 08:45' },
      { id: 'p2', label: '2. Std.', timeRange: '08:50 – 09:35' },
      { id: 'p3', label: '3. Std.', timeRange: '09:55 – 10:40' },
      { id: 'p4', label: '4. Std.', timeRange: '10:45 – 11:30' },
      { id: 'p5', label: '5. Std.', timeRange: '11:50 – 12:35' },
      { id: 'p6', label: '6. Std.', timeRange: '12:40 – 13:25' },
    ],
    breakAfterPeriods: [1, 3],
    breakLabel: 'Große Pause',
    showTimes: true,
    showRooms: true,
    showTeachers: false,
    footerNote: 'Änderungen vorbehalten · Bitte Materialien am Vorabend packen.',
    cells: {
      '0:0': { subject: 'Deutsch', room: 'R 204' },
      '0:1': { subject: 'Mathematik', room: 'R 204' },
      '0:2': { subject: 'Englisch', room: 'R 204' },
      '0:3': { subject: 'Biologie', room: 'Bio 1' },
      '0:4': { subject: 'Deutsch', room: 'R 204' },
      '1:0': { subject: 'Deutsch', room: 'R 204' },
      '1:1': { subject: 'Mathematik', room: 'R 204' },
      '1:2': { subject: 'Geografie', room: 'R 108' },
      '1:3': { subject: 'Englisch', room: 'R 204' },
      '1:4': { subject: 'Mathematik', room: 'R 204' },
      '2:0': { subject: 'Sport', room: 'Halle A' },
      '2:1': { subject: 'Englisch', room: 'R 204' },
      '2:2': { subject: 'Mathematik', room: 'R 204' },
      '2:3': { subject: 'Geschichte', room: 'R 204' },
      '2:4': { subject: 'Kunst', room: 'Ku 2' },
      '3:0': { subject: 'Sport', room: 'Halle A' },
      '3:1': { subject: 'Musik', room: 'Mu 1' },
      '3:2': { subject: 'Biologie', room: 'Bio 1' },
      '3:3': { subject: 'Deutsch', room: 'R 204' },
      '3:4': { subject: 'Kunst', room: 'Ku 2' },
      '4:0': { subject: 'Mathematik', room: 'R 204' },
      '4:1': { subject: 'Religion / Ethik', room: 'R 112' },
      '4:2': { subject: 'Deutsch', room: 'R 204' },
      '4:3': { subject: 'Informatik', room: 'PC 1' },
      '4:4': { subject: 'Klassenrat', room: 'R 204' },
      '5:0': { subject: 'Geschichte', room: 'R 204' },
      '5:1': { subject: 'Geografie', room: 'R 108' },
      '5:2': { subject: 'Englisch', room: 'R 204' },
      '5:3': { subject: '', room: '' },
      '5:4': { subject: '', room: '' },
    },
  };
}

interface TimetableCanvasProps {
  config: TimetableConfig;
  widthMm: number;
  heightMm: number;
  selectedCellKey: string | null;
  onSelectCell: (key: string) => void;
}

export const TimetableCanvas: React.FC<TimetableCanvasProps> = ({
  config,
  widthMm,
  heightMm,
  selectedCellKey,
  onSelectCell,
}) => {
  const isCompact = widthMm < 155 || heightMm < 155;
  const isTiny = widthMm < 110 || heightMm < 100;
  const baseScale = (isTiny ? 0.68 : isCompact ? 0.84 : 1) * (config.fontSizeScale || 1);
  const isDarkTheme = config.themeId === 'chalkboard';

  return (
    <div
      style={{
        backgroundColor: config.bgColor,
        fontFamily: config.fontFamily || 'Plus Jakarta Sans',
        padding: isTiny ? '8px' : isCompact ? '12px' : '18px',
        color: isDarkTheme ? '#f8fafc' : '#0f172a',
      }}
      className="flex h-full w-full flex-col justify-between select-none"
    >
      {/* Header Banner */}
      <div
        style={{
          backgroundColor: config.headerBgColor,
          color: config.headerTextColor,
          borderRadius: `${Math.min(14, config.cardRadius)}px`,
          padding: isTiny ? '6px 10px' : isCompact ? '8px 14px' : '12px 18px',
        }}
        className="flex items-center justify-between gap-2"
      >
        <div className="min-w-0">
          <div
            style={{ fontSize: `${Math.round(20 * baseScale)}px` }}
            className="font-display truncate font-bold leading-tight"
          >
            {config.title || 'Stundenplan'}
          </div>
          {config.subtitle && (
            <div
              style={{ fontSize: `${Math.round(11 * baseScale)}px`, opacity: 0.85 }}
              className="truncate"
            >
              {config.subtitle}
            </div>
          )}
        </div>
        {config.schoolYear && (
          <div
            style={{
              fontSize: `${Math.round(10.5 * baseScale)}px`,
              borderColor: config.headerTextColor,
            }}
            className="shrink-0 rounded-md border border-current/25 px-2 py-0.5 font-semibold"
          >
            {config.schoolYear}
          </div>
        )}
      </div>

      {/* Timetable Grid */}
      <div
        style={{
          marginTop: isTiny ? '6px' : '10px',
          gap: config.cellStyle === 'cards' ? (isTiny ? '3px' : '5px') : '0px',
        }}
        className="flex flex-1 flex-col justify-between"
      >
        {/* Day Headers */}
        <div
          style={{
            gridTemplateColumns: `${isTiny ? 42 : isCompact ? 62 : 84}px repeat(${config.days.length}, minmax(0, 1fr))`,
            gap: config.cellStyle === 'cards' ? (isTiny ? '3px' : '5px') : '0px',
          }}
          className="grid"
        >
          <div
            style={{
              fontSize: `${Math.round(10 * baseScale)}px`,
              color: isDarkTheme ? '#94a3b8' : '#64748b',
            }}
            className="flex items-center justify-center font-semibold uppercase tracking-wide"
          >
            Zeit
          </div>
          {config.days.map((day) => (
            <div
              key={day}
              style={{
                backgroundColor:
                  config.cellStyle === 'minimal' ? 'transparent' : `${config.accentColor}1a`,
                color: isDarkTheme ? '#f8fafc' : config.accentColor,
                borderRadius: config.cellStyle === 'cards' ? `${Math.max(4, config.cardRadius - 2)}px` : '0px',
                borderBottom:
                  config.cellStyle === 'minimal' ? `2px solid ${config.accentColor}` : undefined,
                border:
                  config.cellStyle === 'grid'
                    ? `1px solid ${isDarkTheme ? '#334155' : '#cbd5e1'}`
                    : undefined,
                fontSize: `${Math.round(11.5 * baseScale)}px`,
                padding: isTiny ? '2px 3px' : '5px 6px',
              }}
              className="truncate text-center font-display font-bold"
            >
              {isTiny ? day.slice(0, 2) : day}
            </div>
          ))}
        </div>

        {/* Period Rows + Optional Breaks */}
        <div
          style={{ gap: config.cellStyle === 'cards' ? (isTiny ? '3px' : '5px') : '0px' }}
          className="flex flex-1 flex-col justify-between"
        >
          {config.periods.map((period, pIdx) => (
            <React.Fragment key={period.id}>
              <div
                style={{
                  gridTemplateColumns: `${isTiny ? 42 : isCompact ? 62 : 84}px repeat(${config.days.length}, minmax(0, 1fr))`,
                  gap: config.cellStyle === 'cards' ? (isTiny ? '3px' : '5px') : '0px',
                }}
                className="grid flex-1"
              >
                {/* Period / Time Label */}
                <div
                  style={{
                    borderRadius:
                      config.cellStyle === 'cards' ? `${Math.max(4, config.cardRadius - 3)}px` : '0px',
                    border:
                      config.cellStyle === 'grid'
                        ? `1px solid ${isDarkTheme ? '#334155' : '#cbd5e1'}`
                        : undefined,
                    backgroundColor: isDarkTheme ? 'rgba(255,255,255,0.06)' : 'rgba(15,23,42,0.04)',
                    padding: isTiny ? '2px' : '4px 6px',
                  }}
                  className="flex flex-col items-center justify-center text-center"
                >
                  <span
                    style={{ fontSize: `${Math.round(10.5 * baseScale)}px` }}
                    className="font-bold leading-tight"
                  >
                    {isTiny ? `${pIdx + 1}.` : period.label}
                  </span>
                  {config.showTimes && !isTiny && (
                    <span
                      style={{
                        fontSize: `${Math.round(8.5 * baseScale)}px`,
                        opacity: 0.7,
                      }}
                      className="font-mono-tabular leading-tight"
                    >
                      {period.timeRange}
                    </span>
                  )}
                </div>

                {/* Subject Cells */}
                {config.days.map((_, dIdx) => {
                  const key = `${pIdx}:${dIdx}`;
                  const cell: TimetableCellData | undefined = config.cells[key];
                  const hasSubject = Boolean(cell?.subject?.trim());
                  const autoCol = getAutoSubjectColor(cell?.subject || '');
                  const bg = hasSubject
                    ? cell?.color || autoCol.bg
                    : isDarkTheme
                    ? 'rgba(255,255,255,0.03)'
                    : '#f8fafc';
                  const textCol = hasSubject
                    ? autoCol.text
                    : isDarkTheme
                    ? '#64748b'
                    : '#94a3b8';
                  const isSelected = selectedCellKey === key;

                  return (
                    <button
                      key={key}
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        onSelectCell(key);
                      }}
                      style={{
                        backgroundColor: config.cellStyle === 'minimal' ? 'transparent' : bg,
                        color:
                          config.cellStyle === 'minimal'
                            ? isDarkTheme
                              ? '#f8fafc'
                              : '#0f172a'
                            : textCol,
                        borderRadius:
                          config.cellStyle === 'cards' ? `${config.cardRadius}px` : '0px',
                        border:
                          config.cellStyle === 'grid'
                            ? `1px solid ${isDarkTheme ? '#334155' : '#cbd5e1'}`
                            : config.cellStyle === 'minimal'
                            ? `1px solid ${isDarkTheme ? '#334155' : '#e2e8f0'}`
                            : hasSubject
                            ? '1px solid rgba(15,23,42,0.06)'
                            : '1px dashed rgba(148,163,184,0.35)',
                        padding: isTiny ? '2px 3px' : '4px 6px',
                      }}
                      className={`flex flex-col items-center justify-center overflow-hidden text-center transition-shadow ${
                        isSelected ? 'ring-2 ring-[var(--accent)] ring-offset-1' : 'hover:brightness-95'
                      }`}
                    >
                      <span
                        style={{ fontSize: `${Math.round(11.5 * baseScale)}px` }}
                        className="w-full truncate font-semibold leading-tight"
                      >
                        {hasSubject ? cell?.subject : '—'}
                      </span>
                      {hasSubject &&
                        ((config.showRooms && cell?.room) ||
                          (config.showTeachers && cell?.teacher)) &&
                        !isTiny && (
                          <span
                            style={{ fontSize: `${Math.round(9 * baseScale)}px`, opacity: 0.8 }}
                            className="w-full truncate leading-tight"
                          >
                            {[
                              config.showRooms ? cell?.room : '',
                              config.showTeachers ? cell?.teacher : '',
                            ]
                              .filter(Boolean)
                              .join(' · ')}
                          </span>
                        )}
                    </button>
                  );
                })}
              </div>

              {config.breakAfterPeriods.includes(pIdx) && (
                <div
                  style={{
                    fontSize: `${Math.round(9.5 * baseScale)}px`,
                    backgroundColor: isDarkTheme ? 'rgba(255,255,255,0.07)' : `${config.accentColor}12`,
                    color: isDarkTheme ? '#cbd5e1' : config.accentColor,
                    borderRadius: config.cellStyle === 'cards' ? '6px' : '0px',
                    padding: isTiny ? '1px 6px' : '3px 10px',
                  }}
                  className="flex items-center justify-center gap-1.5 font-medium"
                >
                  {!isTiny && <Coffee className="h-3 w-3 opacity-75" />}
                  <span>{config.breakLabel || 'Pause'}</span>
                </div>
              )}
            </React.Fragment>
          ))}
        </div>
      </div>

      {/* Footer Note */}
      {config.footerNote && !isTiny && (
        <div
          style={{
            fontSize: `${Math.round(9.5 * baseScale)}px`,
            color: isDarkTheme ? '#94a3b8' : '#64748b',
          }}
          className="mt-2 truncate border-t border-current/10 pt-1.5 text-center"
        >
          {config.footerNote}
        </div>
      )}
    </div>
  );
};

interface TimetableInspectorProps {
  config: TimetableConfig;
  selectedCellKey: string | null;
  onChange: (next: TimetableConfig) => void;
}

export const TimetableInspector: React.FC<TimetableInspectorProps> = ({
  config,
  selectedCellKey,
  onChange,
}) => {
  const update = (patch: Partial<TimetableConfig>) => onChange({ ...config, ...patch });

  const selectedCell: TimetableCellData | undefined = selectedCellKey
    ? config.cells[selectedCellKey]
    : undefined;

  const setSelectedCell = (patch: Partial<TimetableCellData>) => {
    if (!selectedCellKey) return;
    const prev = config.cells[selectedCellKey] || { subject: '' };
    const nextCell = { ...prev, ...patch };
    onChange({
      ...config,
      cells: {
        ...config.cells,
        [selectedCellKey]: nextCell,
      },
    });
  };

  const applyTheme = (themeId: TimetableConfig['themeId']) => {
    const t = TIMETABLE_THEMES[themeId];
    onChange({
      ...config,
      themeId,
      bgColor: t.bgColor,
      headerBgColor: t.headerBgColor,
      headerTextColor: t.headerTextColor,
      accentColor: t.accentColor,
      cellStyle: t.cellStyle,
      cardRadius: t.cardRadius,
    });
  };

  const cellCoords = selectedCellKey ? selectedCellKey.split(':').map(Number) : null;

  return (
    <div className="space-y-4 border-b border-slate-200 pb-4 dark:border-slate-800">
      {/* Selected Cell Editor */}
      {selectedCellKey && cellCoords ? (
        <div className="space-y-2.5 rounded-xl border border-[var(--accent)]/40 bg-[var(--accent-soft)]/40 p-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-[var(--accent)]">
              {config.days[cellCoords[1]]} · {config.periods[cellCoords[0]]?.label}
            </span>
            <button
              type="button"
              onClick={() => {
                const nextCells = { ...config.cells };
                delete nextCells[selectedCellKey];
                update({ cells: nextCells });
              }}
              className="text-slate-400 hover:text-red-600"
              title="Stunde leeren"
            >
              <Trash2 className="h-3.5 w-3.5" />
            </button>
          </div>

          <div>
            <label className="mb-1 block text-[11px] text-slate-500">Fach</label>
            <input
              value={selectedCell?.subject || ''}
              onChange={(e) => setSelectedCell({ subject: e.target.value })}
              placeholder="z. B. Mathematik"
              className="w-full rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs dark:border-slate-700 dark:bg-slate-900 dark:text-white"
            />
            <div className="mt-1.5 flex flex-wrap gap-1">
              {SUBJECT_COLOR_PALETTE.slice(0, 10).map((s) => (
                <button
                  key={s.label}
                  type="button"
                  onClick={() => setSelectedCell({ subject: s.label, color: s.bg })}
                  style={{ backgroundColor: s.bg, color: s.text }}
                  className="rounded px-1.5 py-0.5 text-[10px] font-semibold hover:brightness-95"
                >
                  {s.label}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-3 gap-1.5">
            <div>
              <label className="mb-0.5 block text-[10px] text-slate-500">Raum</label>
              <input
                value={selectedCell?.room || ''}
                onChange={(e) => setSelectedCell({ room: e.target.value })}
                placeholder="R 204"
                className="w-full rounded border border-slate-200 bg-white px-2 py-1 text-xs dark:border-slate-700 dark:bg-slate-900"
              />
            </div>
            <div>
              <label className="mb-0.5 block text-[10px] text-slate-500">Lehrkraft</label>
              <input
                value={selectedCell?.teacher || ''}
                onChange={(e) => setSelectedCell({ teacher: e.target.value })}
                placeholder="Hr. / Fr."
                className="w-full rounded border border-slate-200 bg-white px-2 py-1 text-xs dark:border-slate-700 dark:bg-slate-900"
              />
            </div>
            <div>
              <label className="mb-0.5 block text-[10px] text-slate-500">Farbe</label>
              <input
                type="color"
                value={
                  selectedCell?.color || getAutoSubjectColor(selectedCell?.subject || '').bg
                }
                onChange={(e) => setSelectedCell({ color: e.target.value })}
                className="h-7 w-full cursor-pointer rounded border border-slate-200"
              />
            </div>
          </div>
        </div>
      ) : (
        <div className="rounded-xl border border-dashed border-slate-300 p-3 text-center text-[11px] text-slate-500 dark:border-slate-700">
          Klicken Sie im Stundenplan auf ein Feld, um Fach, Raum, Lehrkraft &amp; Farbe direkt zu bearbeiten.
        </div>
      )}

      {/* Theme Picker */}
      <div>
        <div className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold text-slate-800 dark:text-slate-100">
          <Palette className="h-3.5 w-3.5 text-[var(--accent)]" />
          Stundenplan-Design wählen
        </div>
        <div className="grid grid-cols-2 gap-1.5">
          {(Object.keys(TIMETABLE_THEMES) as TimetableConfig['themeId'][]).map((id) => {
            const t = TIMETABLE_THEMES[id];
            const active = config.themeId === id;
            return (
              <button
                key={id}
                type="button"
                onClick={() => applyTheme(id)}
                className={`flex items-center gap-2 rounded-lg border px-2 py-1.5 text-left text-[11px] font-medium ${
                  active
                    ? 'border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent)]'
                    : 'border-slate-200 text-slate-700 hover:border-slate-300 dark:border-slate-700 dark:text-slate-300'
                }`}
              >
                <span
                  className="h-3.5 w-3.5 shrink-0 rounded-full border border-black/15"
                  style={{ backgroundColor: t.headerBgColor }}
                />
                <span className="truncate">{t.name}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Custom Colors & Cell Style */}
      <div className="grid grid-cols-4 gap-1.5">
        <div>
          <label className="mb-0.5 block text-[10px] text-slate-500">Blatt</label>
          <input
            type="color"
            value={config.bgColor}
            onChange={(e) => update({ bgColor: e.target.value })}
            className="h-7 w-full cursor-pointer rounded border border-slate-200"
          />
        </div>
        <div>
          <label className="mb-0.5 block text-[10px] text-slate-500">Kopf</label>
          <input
            type="color"
            value={config.headerBgColor}
            onChange={(e) => update({ headerBgColor: e.target.value })}
            className="h-7 w-full cursor-pointer rounded border border-slate-200"
          />
        </div>
        <div>
          <label className="mb-0.5 block text-[10px] text-slate-500">Kopftext</label>
          <input
            type="color"
            value={config.headerTextColor}
            onChange={(e) => update({ headerTextColor: e.target.value })}
            className="h-7 w-full cursor-pointer rounded border border-slate-200"
          />
        </div>
        <div>
          <label className="mb-0.5 block text-[10px] text-slate-500">Akzent</label>
          <input
            type="color"
            value={config.accentColor}
            onChange={(e) => update({ accentColor: e.target.value })}
            className="h-7 w-full cursor-pointer rounded border border-slate-200"
          />
        </div>
      </div>

      <div className="grid grid-cols-2 gap-2">
        <div>
          <label className="mb-1 block text-[11px] text-slate-500">Zellen-Stil</label>
          <select
            value={config.cellStyle}
            onChange={(e) => update({ cellStyle: e.target.value as TimetableConfig['cellStyle'] })}
            className="w-full rounded-lg border border-slate-200 bg-white px-2 py-1 text-xs dark:border-slate-700 dark:bg-slate-900"
          >
            <option value="cards">Farbkarten</option>
            <option value="grid">Klassisches Raster</option>
            <option value="minimal">Minimalistisch</option>
          </select>
        </div>
        <div>
          <label className="mb-1 block text-[11px] text-slate-500">Ecken-Radius ({config.cardRadius}px)</label>
          <input
            type="range"
            min={0}
            max={18}
            value={config.cardRadius}
            onChange={(e) => update({ cardRadius: Number(e.target.value) })}
            className="w-full accent-[var(--accent)]"
          />
        </div>
      </div>

      <div className="grid grid-cols-2 gap-2">
        <div>
          <label className="mb-1 block text-[11px] text-slate-500">Schriftart</label>
          <select
            value={config.fontFamily}
            onChange={(e) => update({ fontFamily: e.target.value })}
            className="w-full rounded-lg border border-slate-200 bg-white px-2 py-1 text-xs dark:border-slate-700 dark:bg-slate-900"
          >
            <option value="Plus Jakarta Sans">Plus Jakarta Sans</option>
            <option value="DM Sans">DM Sans</option>
            <option value="Outfit">Outfit</option>
            <option value="Georgia">Georgia</option>
            <option value="JetBrains Mono">Mono</option>
          </select>
        </div>
        <div>
          <label className="mb-1 block text-[11px] text-slate-500">
            Schriftgröße ({Math.round((config.fontSizeScale || 1) * 100)}%)
          </label>
          <input
            type="range"
            min={0.7}
            max={1.35}
            step={0.05}
            value={config.fontSizeScale || 1}
            onChange={(e) => update({ fontSizeScale: Number(e.target.value) })}
            className="w-full accent-[var(--accent)]"
          />
        </div>
      </div>

      {/* Text Metadata */}
      <div className="space-y-2">
        <div>
          <label className="mb-0.5 block text-[11px] text-slate-500">Überschrift</label>
          <input
            value={config.title}
            onChange={(e) => update({ title: e.target.value })}
            className="w-full rounded-lg border border-slate-200 px-2.5 py-1 text-xs dark:border-slate-700 dark:bg-slate-900"
          />
        </div>
        <div className="grid grid-cols-2 gap-2">
          <div>
            <label className="mb-0.5 block text-[11px] text-slate-500">Untertitel / Klasse</label>
            <input
              value={config.subtitle}
              onChange={(e) => update({ subtitle: e.target.value })}
              className="w-full rounded-lg border border-slate-200 px-2 py-1 text-xs dark:border-slate-700 dark:bg-slate-900"
            />
          </div>
          <div>
            <label className="mb-0.5 block text-[11px] text-slate-500">Schuljahr</label>
            <input
              value={config.schoolYear}
              onChange={(e) => update({ schoolYear: e.target.value })}
              className="w-full rounded-lg border border-slate-200 px-2 py-1 text-xs dark:border-slate-700 dark:bg-slate-900"
            />
          </div>
        </div>
        <div>
          <label className="mb-0.5 block text-[11px] text-slate-500">Fußzeile / Hinweis</label>
          <input
            value={config.footerNote}
            onChange={(e) => update({ footerNote: e.target.value })}
            className="w-full rounded-lg border border-slate-200 px-2.5 py-1 text-xs dark:border-slate-700 dark:bg-slate-900"
          />
        </div>
      </div>

      {/* Display Toggles */}
      <div className="grid grid-cols-2 gap-2 text-xs">
        <label className="flex items-center gap-1.5">
          <input
            type="checkbox"
            checked={config.showTimes}
            onChange={(e) => update({ showTimes: e.target.checked })}
            className="rounded accent-[var(--accent)]"
          />
          Uhrzeiten
        </label>
        <label className="flex items-center gap-1.5">
          <input
            type="checkbox"
            checked={config.showRooms}
            onChange={(e) => update({ showRooms: e.target.checked })}
            className="rounded accent-[var(--accent)]"
          />
          Räume
        </label>
        <label className="flex items-center gap-1.5">
          <input
            type="checkbox"
            checked={config.showTeachers}
            onChange={(e) => update({ showTeachers: e.target.checked })}
            className="rounded accent-[var(--accent)]"
          />
          Lehrkräfte
        </label>
        <label className="flex items-center gap-1.5">
          <input
            type="checkbox"
            checked={config.days.length === 6}
            onChange={(e) =>
              update({
                days: e.target.checked
                  ? ['Montag', 'Dienstag', 'Mittwoch', 'Donnerstag', 'Freitag', 'Samstag']
                  : ['Montag', 'Dienstag', 'Mittwoch', 'Donnerstag', 'Freitag'],
              })
            }
            className="rounded accent-[var(--accent)]"
          />
          + Samstag
        </label>
      </div>

      {/* Period Count & Break */}
      <div className="space-y-2 rounded-xl border border-slate-200 p-2.5 dark:border-slate-800">
        <div className="flex items-center justify-between">
          <span className="text-[11px] font-semibold text-slate-600 dark:text-slate-300">
            Schulstunden ({config.periods.length})
          </span>
          <div className="flex items-center gap-1">
            {config.periods.length > 4 && (
              <button
                type="button"
                onClick={() => update({ periods: config.periods.slice(0, -1) })}
                className="rounded border border-slate-200 px-2 py-0.5 text-[11px] hover:bg-slate-50 dark:border-slate-700"
              >
                −1
              </button>
            )}
            {config.periods.length < 10 && (
              <button
                type="button"
                onClick={() => {
                  const n = config.periods.length + 1;
                  update({
                    periods: [
                      ...config.periods,
                      { id: `p${n}`, label: `${n}. Std.`, timeRange: `${7 + n}:30 – ${8 + n}:15` },
                    ],
                  });
                }}
                className="flex items-center gap-0.5 rounded border border-slate-200 px-2 py-0.5 text-[11px] hover:bg-slate-50 dark:border-slate-700"
              >
                <Plus className="h-3 w-3" /> Std.
              </button>
            )}
          </div>
        </div>

        <div className="max-h-32 space-y-1 overflow-y-auto pr-1">
          {config.periods.map((p, idx) => (
            <div key={p.id} className="flex items-center gap-1.5 text-[11px]">
              <input
                value={p.label}
                onChange={(e) => {
                  const next = config.periods.map((item, i) =>
                    i === idx ? { ...item, label: e.target.value } : item
                  );
                  update({ periods: next });
                }}
                className="w-16 rounded border border-slate-200 px-1.5 py-0.5 dark:border-slate-700 dark:bg-slate-900"
              />
              <input
                value={p.timeRange}
                onChange={(e) => {
                  const next = config.periods.map((item, i) =>
                    i === idx ? { ...item, timeRange: e.target.value } : item
                  );
                  update({ periods: next });
                }}
                className="flex-1 rounded border border-slate-200 px-1.5 py-0.5 font-mono-tabular dark:border-slate-700 dark:bg-slate-900"
              />
              <button
                type="button"
                onClick={() => {
                  const has = config.breakAfterPeriods.includes(idx);
                  update({
                    breakAfterPeriods: has
                      ? config.breakAfterPeriods.filter((b) => b !== idx)
                      : [...config.breakAfterPeriods, idx],
                  });
                }}
                title="Pause nach dieser Stunde"
                className={`rounded px-1.5 py-0.5 ${
                  config.breakAfterPeriods.includes(idx)
                    ? 'bg-[var(--accent)] text-white'
                    : 'border border-slate-200 text-slate-400 dark:border-slate-700'
                }`}
              >
                <Coffee className="h-3 w-3" />
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
