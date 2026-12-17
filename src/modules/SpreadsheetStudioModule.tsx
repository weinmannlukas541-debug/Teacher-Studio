import React, { useRef, useState } from 'react';
import * as XLSX from 'xlsx';
import {
  Plus,
  Trash2,
  Bold,
  Italic,
  Underline,
  AlignLeft,
  AlignCenter,
  AlignRight,
  ArrowUpDown,
  BarChart3,
  Download,
  Upload,
  Combine,
  Split,
  Printer,
  Filter,
  Table2,
  ArrowLeft,
  Palette,
  Grid2x2,
} from 'lucide-react';
import {
  CellStyle,
  PaperFormat,
  SpreadsheetCell,
  SpreadsheetProject,
  SpreadsheetSheet,
} from '../types/studio';
import { uid } from '../services/storage';
import { colIndexToLetter, evaluateCell, formatCellDisplay } from '../services/formulaEngine';
import { exportElementsToPdf, exportSpreadsheetToCsv, exportSpreadsheetToXlsx } from '../services/exportService';
import { MultiUpPrintModal } from '../components/MultiUpPrintModal';

interface SpreadsheetStudioModuleProps {
  spreadsheets: SpreadsheetProject[];
  selectedId?: string;
  onSelectId: (id: string) => void;
  onChangeSpreadsheets: (list: SpreadsheetProject[]) => void;
}

export const SpreadsheetStudioModule: React.FC<SpreadsheetStudioModuleProps> = ({
  spreadsheets,
  selectedId,
  onSelectId,
  onChangeSpreadsheets,
}) => {
  const activeProj = selectedId ? spreadsheets.find((s) => s.id === selectedId) : undefined;
  const activeSheet = activeProj?.sheets.find((sh) => sh.id === activeProj.activeSheetId) || activeProj?.sheets[0];

  const [selectedCell, setSelectedCell] = useState<{ row: number; col: number }>({ row: 0, col: 0 });
  const [editingKey, setEditingKey] = useState<string | null>(null);
  const [filterQuery, setFilterQuery] = useState('');
  const [showChartPanel, setShowChartPanel] = useState(false);
  const [showDesignPanel, setShowDesignPanel] = useState(false);
  const [showMultiUpModal, setShowMultiUpModal] = useState(false);

  const printTableRef = useRef<HTMLDivElement | null>(null);
  const importInputRef = useRef<HTMLInputElement | null>(null);

  const updateProject = (updater: (proj: SpreadsheetProject) => SpreadsheetProject) => {
    if (!activeProj) return;
    const updated = updater({ ...activeProj, updatedAt: new Date().toISOString() });
    onChangeSpreadsheets(spreadsheets.map((p) => (p.id === activeProj.id ? updated : p)));
  };

  const updateSheet = (updater: (sh: SpreadsheetSheet) => SpreadsheetSheet) => {
    if (!activeProj || !activeSheet) return;
    updateProject((proj) => ({
      ...proj,
      sheets: proj.sheets.map((sh) => (sh.id === activeSheet.id ? updater(sh) : sh)),
    }));
  };

  const createProject = () => {
    const shId = uid('sh');
    const p: SpreadsheetProject = {
      id: uid('ss'),
      title: 'Neue Tabelle',
      activeSheetId: shId,
      sheets: [
        {
          id: shId,
          name: 'Blatt 1',
          rows: 25,
          cols: 10,
          colWidths: {},
          rowHeights: {},
          cells: {},
        },
      ],
      updatedAt: new Date().toISOString(),
    };
    onChangeSpreadsheets([p, ...spreadsheets]);
    onSelectId(p.id);
  };

  const selectedKey = `${selectedCell.row}:${selectedCell.col}`;
  const currentCellObj: SpreadsheetCell = activeSheet?.cells[selectedKey] || { raw: '' };

  const setCellRaw = (row: number, col: number, raw: string) => {
    const key = `${row}:${col}`;
    updateSheet((sh) => ({
      ...sh,
      cells: {
        ...sh.cells,
        [key]: { ...sh.cells[key], raw },
      },
    }));
  };

  const updateSelectedStyle = (patch: Partial<CellStyle>) => {
    updateSheet((sh) => {
      const existing = sh.cells[selectedKey] || { raw: '' };
      return {
        ...sh,
        cells: {
          ...sh.cells,
          [selectedKey]: {
            ...existing,
            style: { ...existing.style, ...patch },
          },
        },
      };
    });
  };

  const mergeWithRight = () => {
    if (!activeSheet) return;
    const nextCol = selectedCell.col + 1;
    if (nextCol >= activeSheet.cols) return;
    const cur = activeSheet.cells[selectedKey] || { raw: '' };
    const span = (cur.colSpan || 1) + 1;
    updateSheet((sh) => ({
      ...sh,
      cells: {
        ...sh.cells,
        [selectedKey]: { ...cur, colSpan: span },
        [`${selectedCell.row}:${selectedCell.col + span - 1}`]: {
          raw: '',
          mergedInto: selectedKey,
        },
      },
    }));
  };

  const unmergeCell = () => {
    if (!activeSheet) return;
    const cur = activeSheet.cells[selectedKey];
    if (!cur?.colSpan) return;
    updateSheet((sh) => {
      const nextCells = { ...sh.cells };
      for (let c = selectedCell.col + 1; c < selectedCell.col + (cur.colSpan || 1); c++) {
        delete nextCells[`${selectedCell.row}:${c}`];
      }
      nextCells[selectedKey] = { ...cur, colSpan: undefined };
      return { ...sh, cells: nextCells };
    });
  };

  const sortBySelectedColumn = (asc: boolean) => {
    if (!activeSheet) return;
    const col = selectedCell.col;
    const rowData: { r: number; sortVal: string | number; rowCells: Record<number, SpreadsheetCell> }[] = [];
    for (let r = 1; r < activeSheet.rows; r++) {
      const rowCells: Record<number, SpreadsheetCell> = {};
      let hasAny = false;
      for (let c = 0; c < activeSheet.cols; c++) {
        const cell = activeSheet.cells[`${r}:${c}`];
        if (cell && cell.raw) hasAny = true;
        if (cell) rowCells[c] = cell;
      }
      if (hasAny) {
        const val = evaluateCell(`${r}:${col}`, activeSheet.cells);
        rowData.push({ r, sortVal: val, rowCells });
      }
    }
    rowData.sort((a, b) => {
      const av = a.sortVal;
      const bv = b.sortVal;
      if (typeof av === 'number' && typeof bv === 'number') return asc ? av - bv : bv - av;
      return asc ? String(av).localeCompare(String(bv)) : String(bv).localeCompare(String(av));
    });
    updateSheet((sh) => {
      const nextCells = { ...sh.cells };
      for (let r = 1; r < sh.rows; r++) {
        for (let c = 0; c < sh.cols; c++) {
          delete nextCells[`${r}:${c}`];
        }
      }
      rowData.forEach((item, idx) => {
        const targetRow = idx + 1;
        Object.entries(item.rowCells).forEach(([cStr, cell]) => {
          nextCells[`${targetRow}:${cStr}`] = cell;
        });
      });
      return { ...sh, cells: nextCells };
    });
  };

  const handleImportXlsx = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const wb = XLSX.read(reader.result, { type: 'array' });
      const newSheets: SpreadsheetSheet[] = wb.SheetNames.map((name) => {
        const ws = wb.Sheets[name];
        const aoa = XLSX.utils.sheet_to_json<(string | number)[]>(ws, { header: 1 });
        const cells: Record<string, SpreadsheetCell> = {};
        aoa.forEach((row, r) => {
          row.forEach((val, c) => {
            if (val !== undefined && val !== null && String(val) !== '') {
              cells[`${r}:${c}`] = { raw: String(val), style: r === 0 ? { bold: true, bgColor: '#f1f5f9' } : undefined };
            }
          });
        });
        return {
          id: uid('sh'),
          name,
          rows: Math.max(20, aoa.length + 5),
          cols: Math.max(8, Math.max(0, ...aoa.map((r) => r.length)) + 2),
          colWidths: {},
          rowHeights: {},
          cells,
        };
      });
      if (newSheets.length > 0) {
        const proj: SpreadsheetProject = {
          id: uid('ss'),
          title: file.name.replace(/\.(xlsx|xls|csv)$/i, ''),
          activeSheetId: newSheets[0].id,
          sheets: newSheets,
          updatedAt: new Date().toISOString(),
        };
        onChangeSpreadsheets([proj, ...spreadsheets]);
        onSelectId(proj.id);
      }
    };
    reader.readAsArrayBuffer(file);
    e.target.value = '';
  };

  const chartSeries = (() => {
    if (!activeSheet?.chart?.enabled) return [];
    const { labelCol, valueCol, startRow, endRow } = activeSheet.chart;
    const pts: { label: string; value: number }[] = [];
    for (let r = startRow; r <= endRow; r++) {
      const lbl = String(evaluateCell(`${r}:${labelCol}`, activeSheet.cells) || `Z${r + 1}`);
      const val = Number(evaluateCell(`${r}:${valueCol}`, activeSheet.cells)) || 0;
      pts.push({ label: lbl, value: val });
    }
    return pts;
  })();

  return (
    <div className="print-shell flex h-full overflow-hidden">
      <input ref={importInputRef} type="file" accept=".xlsx,.xls,.csv" onChange={handleImportXlsx} className="hidden" />
      {/* Left Spreadsheet Project List */}
      {activeProj && (
        <div className="no-print flex w-60 shrink-0 flex-col border-r border-slate-200 bg-white dark:border-slate-800 dark:bg-[#141720]">
        <div className="flex items-center justify-between border-b border-slate-200 px-4 py-3 dark:border-slate-800">
          <span className="font-display text-xs font-semibold text-slate-700 dark:text-slate-300">
            Tabellen ({spreadsheets.length})
          </span>
          <button
            onClick={createProject}
            className="flex items-center gap-1 rounded-lg bg-[var(--accent)] px-2.5 py-1.5 text-xs font-medium text-white hover:bg-[var(--accent-hover)]"
          >
            <Plus className="h-3.5 w-3.5" /> Neu
          </button>
        </div>
        <div className="border-b border-slate-100 p-2 dark:border-slate-800">
          <button
            onClick={() => importInputRef.current?.click()}
            className="flex w-full items-center justify-center gap-1.5 rounded-lg border border-slate-200 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
          >
            <Upload className="h-3.5 w-3.5" /> XLSX / CSV importieren
          </button>
        </div>
        <div className="flex-1 space-y-1 overflow-y-auto p-2">
          {spreadsheets.length === 0 && (
            <p className="p-3 text-center text-[11px] text-slate-500">Noch keine Tabelle angelegt.</p>
          )}
          {spreadsheets.map((p) => (
            <div
              key={p.id}
              onClick={() => onSelectId(p.id)}
              className={`group flex cursor-pointer items-center justify-between rounded-xl px-3 py-2 text-xs ${
                p.id === activeProj?.id
                  ? 'bg-[var(--accent-soft)] font-semibold text-[var(--accent)]'
                  : 'text-slate-700 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800'
              }`}
            >
              <span className="truncate">{p.title}</span>
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  const rem = spreadsheets.filter((x) => x.id !== p.id);
                  onChangeSpreadsheets(rem);
                  if (activeProj?.id === p.id) onSelectId('');
                }}
                className="hidden text-slate-400 hover:text-red-600 group-hover:block"
              >
                <Trash2 className="h-3.5 w-3.5" />
              </button>
            </div>
          ))}
        </div>
        </div>
      )}

      {activeProj && activeSheet ? (
        <div className="print-shell flex flex-1 flex-col overflow-hidden">
          {/* Toolbar */}
          <div className="no-print flex flex-wrap items-center gap-1.5 border-b border-slate-200 bg-white px-4 py-2 dark:border-slate-800 dark:bg-[#141720]">
            <button
              onClick={() => onSelectId('')}
              className="mr-1 flex items-center gap-1 rounded-lg border border-slate-200 px-2 py-1 text-xs font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
              title="Zur Tabellen-Auswahl"
            >
              <ArrowLeft className="h-3.5 w-3.5" /> Alle
            </button>
            <input
              value={activeProj.title}
              onChange={(e) => updateProject((p) => ({ ...p, title: e.target.value }))}
              className="mr-2 w-48 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs font-semibold text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-white"
            />
            <button onClick={() => updateSelectedStyle({ bold: !currentCellObj.style?.bold })} className={`rounded p-1.5 ${currentCellObj.style?.bold ? 'bg-slate-200 dark:bg-slate-700' : 'hover:bg-slate-100 dark:hover:bg-slate-800'}`} title="Fett">
              <Bold className="h-3.5 w-3.5" />
            </button>
            <button onClick={() => updateSelectedStyle({ italic: !currentCellObj.style?.italic })} className={`rounded p-1.5 ${currentCellObj.style?.italic ? 'bg-slate-200 dark:bg-slate-700' : 'hover:bg-slate-100 dark:hover:bg-slate-800'}`} title="Kursiv">
              <Italic className="h-3.5 w-3.5" />
            </button>
            <button onClick={() => updateSelectedStyle({ underline: !currentCellObj.style?.underline })} className={`rounded p-1.5 ${currentCellObj.style?.underline ? 'bg-slate-200 dark:bg-slate-700' : 'hover:bg-slate-100 dark:hover:bg-slate-800'}`} title="Unterstrichen">
              <Underline className="h-3.5 w-3.5" />
            </button>
            <button onClick={() => updateSelectedStyle({ align: 'left' })} className="rounded p-1.5 hover:bg-slate-100 dark:hover:bg-slate-800" title="Links">
              <AlignLeft className="h-3.5 w-3.5" />
            </button>
            <button onClick={() => updateSelectedStyle({ align: 'center' })} className="rounded p-1.5 hover:bg-slate-100 dark:hover:bg-slate-800" title="Mitte">
              <AlignCenter className="h-3.5 w-3.5" />
            </button>
            <button onClick={() => updateSelectedStyle({ align: 'right' })} className="rounded p-1.5 hover:bg-slate-100 dark:hover:bg-slate-800" title="Rechts">
              <AlignRight className="h-3.5 w-3.5" />
            </button>

            <input
              type="color"
              title="Zellhintergrund"
              value={currentCellObj.style?.bgColor || '#ffffff'}
              onChange={(e) => updateSelectedStyle({ bgColor: e.target.value })}
              className="h-6 w-6 cursor-pointer rounded border border-slate-200"
            />
            <input
              type="color"
              title="Textfarbe"
              value={currentCellObj.style?.textColor || '#0f172a'}
              onChange={(e) => updateSelectedStyle({ textColor: e.target.value })}
              className="h-6 w-6 cursor-pointer rounded border border-slate-200"
            />
            <select
              value={currentCellObj.style?.numberFormat || 'general'}
              onChange={(e) => updateSelectedStyle({ numberFormat: e.target.value as CellStyle['numberFormat'] })}
              className="rounded-lg border border-slate-200 bg-white px-2 py-1 text-xs dark:border-slate-700 dark:bg-slate-900 dark:text-white"
            >
              <option value="general">Standard</option>
              <option value="decimal2">0,00</option>
              <option value="percent">Prozent %</option>
            </select>

            <button onClick={mergeWithRight} className="flex items-center gap-1 rounded-lg border border-slate-200 px-2 py-1 text-xs hover:bg-slate-50 dark:border-slate-700" title="Zellen verbinden">
              <Combine className="h-3.5 w-3.5" /> Verbinden
            </button>
            <button onClick={unmergeCell} className="rounded-lg border border-slate-200 p-1 hover:bg-slate-50 dark:border-slate-700" title="Verbindung aufheben">
              <Split className="h-3.5 w-3.5" />
            </button>
            <button onClick={() => sortBySelectedColumn(true)} className="flex items-center gap-1 rounded-lg border border-slate-200 px-2 py-1 text-xs hover:bg-slate-50 dark:border-slate-700">
              <ArrowUpDown className="h-3.5 w-3.5" /> Sortieren A–Z
            </button>

            <div className="flex items-center gap-1 rounded-lg border border-slate-200 px-2 py-1 dark:border-slate-700">
              <Filter className="h-3.5 w-3.5 text-slate-400" />
              <input
                value={filterQuery}
                onChange={(e) => setFilterQuery(e.target.value)}
                placeholder="Zeilen filtern…"
                className="w-24 bg-transparent text-xs outline-none"
              />
            </div>

            <button
              onClick={() => {
                setShowDesignPanel((v) => !v);
                setShowChartPanel(false);
              }}
              className={`flex items-center gap-1 rounded-lg border px-2.5 py-1 text-xs font-medium ${
                showDesignPanel
                  ? 'border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent)]'
                  : 'border-slate-200 dark:border-slate-700'
              }`}
            >
              <Palette className="h-3.5 w-3.5" /> Design &amp; Größe
            </button>

            <button
              onClick={() => {
                setShowChartPanel((v) => !v);
                setShowDesignPanel(false);
              }}
              className={`flex items-center gap-1 rounded-lg border px-2.5 py-1 text-xs font-medium ${
                showChartPanel
                  ? 'border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent)]'
                  : 'border-slate-200 dark:border-slate-700'
              }`}
            >
              <BarChart3 className="h-3.5 w-3.5" /> Diagramm
            </button>

            <div className="ml-auto flex items-center gap-1.5">
              <button
                onClick={() => setShowMultiUpModal(true)}
                className="flex items-center gap-1.5 rounded-lg border border-[var(--accent)] bg-[var(--accent-soft)] px-2.5 py-1 text-xs font-semibold text-[var(--accent)] hover:bg-[var(--accent)] hover:text-white transition-colors"
                title="Tabelle mehrfach (z. B. 6×) auf 1 A4-Blatt drucken"
              >
                <Grid2x2 className="h-3.5 w-3.5" /> Mehrfach (6× A4)
              </button>
              <button
                onClick={() => exportSpreadsheetToXlsx(activeProj.sheets, activeProj.title)}
                className="rounded-lg border border-slate-200 px-2.5 py-1 text-xs font-medium hover:bg-slate-50 dark:border-slate-700"
              >
                XLSX
              </button>
              <button
                onClick={() => exportSpreadsheetToCsv(activeSheet, activeProj.title)}
                className="rounded-lg border border-slate-200 px-2.5 py-1 text-xs font-medium hover:bg-slate-50 dark:border-slate-700"
              >
                CSV
              </button>
              <button
                onClick={() => {
                  if (printTableRef.current) {
                    const d = activeSheet.design;
                    const orient = d?.orientation || 'landscape';
                    const fmt =
                      d?.paperFormat === 'A5' ? 'a5' : d?.paperFormat === 'A3' ? 'a3' : 'a4';
                    const customMm =
                      d?.paperFormat === 'custom' || d?.paperFormat === 'A6' || d?.paperFormat === 'card'
                        ? {
                            width: d?.customWidthMm || (d?.paperFormat === 'A6' ? 105 : 95),
                            height: d?.customHeightMm || (d?.paperFormat === 'A6' ? 148 : 85),
                          }
                        : undefined;
                    exportElementsToPdf([printTableRef.current], activeProj.title, orient, fmt, {
                      marginMm: 8,
                      customFormatMm: customMm,
                    });
                  }
                }}
                className="flex items-center gap-1 rounded-lg bg-[var(--accent)] px-3 py-1 text-xs font-medium text-white hover:bg-[var(--accent-hover)]"
              >
                <Download className="h-3.5 w-3.5" /> PDF
              </button>
              <button onClick={() => window.print()} className="rounded-lg border border-slate-200 p-1.5 dark:border-slate-700">
                <Printer className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>

          {/* Formula Bar */}
          <div className="no-print flex items-center gap-3 border-b border-slate-200 bg-slate-50 px-4 py-1.5 dark:border-slate-800 dark:bg-[#0f1219]">
            <span className="font-mono-tabular w-14 rounded border border-slate-200 bg-white px-2 py-1 text-center text-xs font-semibold text-slate-700 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200">
              {colIndexToLetter(selectedCell.col)}
              {selectedCell.row + 1}
            </span>
            <span className="font-mono-tabular text-xs font-semibold text-slate-400">fx</span>
            <input
              value={currentCellObj.raw}
              onChange={(e) => setCellRaw(selectedCell.row, selectedCell.col, e.target.value)}
              placeholder="Wert oder Formel eingeben (z.B. =SUMME(B2:D2), =MITTELWERT(B2:B5), =WENN(E2>=6;&quot;Gut&quot;;&quot;Üben&quot;))"
              className="font-mono-tabular flex-1 rounded-lg border border-slate-200 bg-white px-3 py-1 text-xs text-slate-900 outline-none focus:border-[var(--accent)] dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
            />
            <button
              onClick={() => updateSheet((sh) => ({ ...sh, rows: sh.rows + 10 }))}
              className="rounded border border-slate-200 bg-white px-2 py-1 text-[11px] text-slate-600 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300"
            >
              +10 Zeilen
            </button>
            <button
              onClick={() => updateSheet((sh) => ({ ...sh, cols: sh.cols + 4 }))}
              className="rounded border border-slate-200 bg-white px-2 py-1 text-[11px] text-slate-600 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300"
            >
              +4 Spalten
            </button>
          </div>

          {/* Grid + Optional Live Chart / Design Panel */}
          <div className="print-shell flex flex-1 overflow-hidden">
            <div ref={printTableRef} className="print-scroll-area print-flow-page flex-1 overflow-auto bg-white dark:bg-[#141720]">
              {activeSheet.design?.showPrintHeader && (
                <div
                  style={{
                    backgroundColor: activeSheet.design.accentColor || '#0284c7',
                    color: '#ffffff',
                  }}
                  className="mb-3 flex items-center justify-between px-4 py-2.5"
                >
                  <div>
                    <div className="font-display text-sm font-bold">{activeProj.title}</div>
                    {activeSheet.design.subtitle && (
                      <div className="text-[11px] opacity-90">{activeSheet.design.subtitle}</div>
                    )}
                  </div>
                  <span className="text-[11px] font-medium opacity-85">{activeSheet.name}</span>
                </div>
              )}
              <table
                style={{ fontSize: `${activeSheet.design?.fontSizePt || 12}px` }}
                className="border-collapse"
              >
                <thead className="sticky top-0 z-10 bg-slate-100 print:static dark:bg-slate-900">
                  <tr>
                    <th className="w-11 border border-slate-300 bg-slate-100 px-2 py-1.5 text-center font-mono-tabular text-[11px] text-slate-500 dark:border-slate-700 dark:bg-slate-900">
                      #
                    </th>
                    {Array.from({ length: activeSheet.cols }).map((_, c) => {
                      const w = activeSheet.colWidths[c] || 110;
                      return (
                        <th
                          key={c}
                          style={{ width: `${w}px`, minWidth: `${w}px` }}
                          className="relative border border-slate-300 px-2 py-1.5 text-center font-mono-tabular text-[11px] font-semibold text-slate-600 dark:border-slate-700 dark:text-slate-300"
                        >
                          {colIndexToLetter(c)}
                          <div
                            onMouseDown={(e) => {
                              const sx = e.clientX;
                              const sw = w;
                              const onMove = (m: MouseEvent) => {
                                updateSheet((sh) => ({
                                  ...sh,
                                  colWidths: { ...sh.colWidths, [c]: Math.max(52, sw + (m.clientX - sx)) },
                                }));
                              };
                              const onUp = () => {
                                window.removeEventListener('mousemove', onMove);
                                window.removeEventListener('mouseup', onUp);
                              };
                              window.addEventListener('mousemove', onMove);
                              window.addEventListener('mouseup', onUp);
                            }}
                            className="absolute right-0 top-0 h-full w-1.5 cursor-col-resize hover:bg-[var(--accent)]"
                          />
                        </th>
                      );
                    })}
                  </tr>
                </thead>
                <tbody>
                  {Array.from({ length: activeSheet.rows }).map((_, r) => {
                    if (filterQuery.trim() && r > 0) {
                      const rowMatches = Array.from({ length: activeSheet.cols }).some((__, c) =>
                        String(evaluateCell(`${r}:${c}`, activeSheet.cells))
                          .toLowerCase()
                          .includes(filterQuery.toLowerCase())
                      );
                      if (!rowMatches) return null;
                    }
                    const rh = activeSheet.rowHeights[r] || 30;
                    return (
                      <tr key={r} style={{ height: `${rh}px` }}>
                        <td className="border border-slate-300 bg-slate-50 px-2 text-center font-mono-tabular text-[11px] text-slate-500 dark:border-slate-700 dark:bg-slate-900">
                          {r + 1}
                        </td>
                        {Array.from({ length: activeSheet.cols }).map((__, c) => {
                          const key = `${r}:${c}`;
                          const cell = activeSheet.cells[key];
                          if (cell?.mergedInto) return null;
                          const isSel = selectedCell.row === r && selectedCell.col === c;
                          const isEditing = editingKey === key;
                          const evaluated = evaluateCell(key, activeSheet.cells);
                          const display = formatCellDisplay(evaluated, cell?.style?.numberFormat);

                          return (
                            <td
                              key={c}
                              colSpan={cell?.colSpan || 1}
                              onClick={() => setSelectedCell({ row: r, col: c })}
                              onDoubleClick={() => setEditingKey(key)}
                              style={{
                                backgroundColor: cell?.style?.bgColor || undefined,
                                color: cell?.style?.textColor || undefined,
                                textAlign: cell?.style?.align || (typeof evaluated === 'number' ? 'right' : 'left'),
                                fontWeight: cell?.style?.bold ? 700 : 400,
                                fontStyle: cell?.style?.italic ? 'italic' : 'normal',
                                textDecoration: cell?.style?.underline ? 'underline' : 'none',
                              }}
                              className={`print-clean border border-slate-200 px-2 py-1 font-mono-tabular dark:border-slate-800 ${
                                isSel ? 'ring-2 ring-inset ring-[var(--accent)]' : ''
                              }`}
                            >
                              {isEditing ? (
                                <input
                                  autoFocus
                                  value={cell?.raw ?? ''}
                                  onChange={(e) => setCellRaw(r, c, e.target.value)}
                                  onBlur={() => setEditingKey(null)}
                                  onKeyDown={(e) => {
                                    if (e.key === 'Enter' || e.key === 'Tab') {
                                      e.preventDefault();
                                      setEditingKey(null);
                                      setSelectedCell({ row: Math.min(activeSheet.rows - 1, r + 1), col: c });
                                    }
                                  }}
                                  className="w-full bg-transparent text-xs outline-none"
                                />
                              ) : (
                                <span className="block truncate">{display}</span>
                              )}
                            </td>
                          );
                        })}
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {showDesignPanel && (
              <div className="no-print w-80 shrink-0 space-y-4 overflow-y-auto border-l border-slate-200 bg-white p-4 text-xs dark:border-slate-800 dark:bg-[#141720]">
                <h3 className="font-display text-xs font-semibold text-slate-900 dark:text-white">
                  Tabellen-Design &amp; Größe
                </h3>

                <div>
                  <label className="mb-1.5 block text-[11px] text-slate-500">Farbstil anwenden</label>
                  <div className="grid grid-cols-2 gap-1.5">
                    {(
                      [
                        { id: 'standard', label: 'Standard', accent: '#334155', headerBg: '#e2e8f0', zebra: '#f8fafc' },
                        { id: 'pastel', label: 'Pastell', accent: '#d97706', headerBg: '#fef3c7', zebra: '#fffbeb' },
                        { id: 'modern', label: 'Modern Blau', accent: '#0284c7', headerBg: '#dbeafe', zebra: '#f0f9ff' },
                        { id: 'sage', label: 'Salbei Grün', accent: '#15803d', headerBg: '#dcfce7', zebra: '#f0fdf4' },
                      ] as const
                    ).map((theme) => (
                      <button
                        key={theme.id}
                        type="button"
                        onClick={() => {
                          updateSheet((sh) => {
                            const nextCells = { ...sh.cells };
                            for (let r = 0; r < sh.rows; r++) {
                              for (let c = 0; c < sh.cols; c++) {
                                const k = `${r}:${c}`;
                                const cell = nextCells[k];
                                if (!cell || !cell.raw) continue;
                                if (r === 0) {
                                  nextCells[k] = {
                                    ...cell,
                                    style: { ...cell.style, bold: true, bgColor: theme.headerBg, textColor: '#0f172a' },
                                  };
                                } else if (r % 2 === 1) {
                                  nextCells[k] = {
                                    ...cell,
                                    style: { ...cell.style, bgColor: theme.zebra },
                                  };
                                }
                              }
                            }
                            return {
                              ...sh,
                              cells: nextCells,
                              design: {
                                ...sh.design,
                                themeId: theme.id,
                                accentColor: theme.accent,
                              },
                            };
                          });
                        }}
                        className={`flex items-center gap-1.5 rounded-lg border px-2 py-1.5 text-left text-[11px] font-medium ${
                          activeSheet.design?.themeId === theme.id
                            ? 'border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent)]'
                            : 'border-slate-200 dark:border-slate-700'
                        }`}
                      >
                        <span className="h-3 w-3 rounded-full" style={{ backgroundColor: theme.accent }} />
                        <span>{theme.label}</span>
                      </button>
                    ))}
                  </div>
                </div>

                <label className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={Boolean(activeSheet.design?.showPrintHeader)}
                    onChange={(e) =>
                      updateSheet((sh) => ({
                        ...sh,
                        design: { ...sh.design, showPrintHeader: e.target.checked },
                      }))
                    }
                    className="rounded accent-[var(--accent)]"
                  />
                  Titel-Banner über Tabelle anzeigen
                </label>

                {activeSheet.design?.showPrintHeader && (
                  <div className="grid grid-cols-3 gap-2">
                    <div className="col-span-2">
                      <label className="mb-0.5 block text-[11px] text-slate-500">Untertitel</label>
                      <input
                        value={activeSheet.design?.subtitle || ''}
                        onChange={(e) =>
                          updateSheet((sh) => ({
                            ...sh,
                            design: { ...sh.design, subtitle: e.target.value },
                          }))
                        }
                        placeholder="z. B. Klasse 6b"
                        className="w-full rounded-lg border border-slate-200 px-2 py-1 text-xs dark:border-slate-700 dark:bg-slate-900"
                      />
                    </div>
                    <div>
                      <label className="mb-0.5 block text-[11px] text-slate-500">Farbe</label>
                      <input
                        type="color"
                        value={activeSheet.design?.accentColor || '#0284c7'}
                        onChange={(e) =>
                          updateSheet((sh) => ({
                            ...sh,
                            design: { ...sh.design, accentColor: e.target.value },
                          }))
                        }
                        className="h-7 w-full rounded border border-slate-200"
                      />
                    </div>
                  </div>
                )}

                <div>
                  <label className="mb-1 block text-[11px] text-slate-500">
                    Schriftgröße ({activeSheet.design?.fontSizePt || 12} px)
                  </label>
                  <input
                    type="range"
                    min={9}
                    max={16}
                    value={activeSheet.design?.fontSizePt || 12}
                    onChange={(e) =>
                      updateSheet((sh) => ({
                        ...sh,
                        design: { ...sh.design, fontSizePt: Number(e.target.value) },
                      }))
                    }
                    className="w-full accent-[var(--accent)]"
                  />
                </div>

                <div className="space-y-2 border-t border-slate-200 pt-3 dark:border-slate-800">
                  <div className="font-semibold text-slate-800 dark:text-slate-100">
                    Druck- &amp; Zielgröße
                  </div>
                  <div className="grid grid-cols-2 gap-1.5">
                    {(
                      [
                        { id: 'A4', label: 'DIN A4', w: 297, h: 210 },
                        { id: 'A5', label: 'DIN A5', w: 210, h: 148 },
                        { id: 'A6', label: 'DIN A6', w: 148, h: 105 },
                        { id: 'card', label: 'Kärtchen 95×65', w: 95, h: 65 },
                        { id: 'custom', label: 'Freie mm', w: activeSheet.design?.customWidthMm || 210, h: activeSheet.design?.customHeightMm || 148 },
                      ] as const
                    ).map((fmt) => (
                      <button
                        key={fmt.id}
                        type="button"
                        onClick={() =>
                          updateSheet((sh) => ({
                            ...sh,
                            design: {
                              ...sh.design,
                              paperFormat: fmt.id as PaperFormat,
                              orientation: fmt.w > fmt.h ? 'landscape' : 'portrait',
                              customWidthMm: fmt.w,
                              customHeightMm: fmt.h,
                            },
                          }))
                        }
                        className={`rounded-lg border px-2 py-1.5 text-[11px] font-medium ${
                          (activeSheet.design?.paperFormat || 'A4') === fmt.id
                            ? 'border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent)]'
                            : 'border-slate-200 dark:border-slate-700'
                        }`}
                      >
                        {fmt.label}
                      </button>
                    ))}
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className="mb-0.5 block text-[10px] text-slate-500">Breite (mm)</label>
                      <input
                        type="number"
                        min={40}
                        max={420}
                        value={activeSheet.design?.customWidthMm || 297}
                        onChange={(e) =>
                          updateSheet((sh) => ({
                            ...sh,
                            design: {
                              ...sh.design,
                              paperFormat: 'custom',
                              customWidthMm: Number(e.target.value) || 297,
                            },
                          }))
                        }
                        className="w-full rounded border border-slate-200 px-2 py-1 font-mono-tabular text-xs dark:border-slate-700 dark:bg-slate-900"
                      />
                    </div>
                    <div>
                      <label className="mb-0.5 block text-[10px] text-slate-500">Höhe (mm)</label>
                      <input
                        type="number"
                        min={40}
                        max={420}
                        value={activeSheet.design?.customHeightMm || 210}
                        onChange={(e) =>
                          updateSheet((sh) => ({
                            ...sh,
                            design: {
                              ...sh.design,
                              paperFormat: 'custom',
                              customHeightMm: Number(e.target.value) || 210,
                            },
                          }))
                        }
                        className="w-full rounded border border-slate-200 px-2 py-1 font-mono-tabular text-xs dark:border-slate-700 dark:bg-slate-900"
                      />
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => setShowMultiUpModal(true)}
                    className="flex w-full items-center justify-center gap-1.5 rounded-xl bg-[var(--accent-soft)] px-3 py-2 text-xs font-semibold text-[var(--accent)] hover:bg-[var(--accent)] hover:text-white transition-colors"
                  >
                    <Grid2x2 className="h-3.5 w-3.5" />
                    Auf A4 verteilen (z. B. 6×)
                  </button>
                </div>
              </div>
            )}

            {showChartPanel && (
              <div className="no-print w-80 shrink-0 space-y-4 overflow-y-auto border-l border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-[#141720]">
                <div className="flex items-center justify-between">
                  <h3 className="font-display text-xs font-semibold">Tabellen-Diagramm</h3>
                  <label className="flex items-center gap-1.5 text-xs">
                    <input
                      type="checkbox"
                      checked={Boolean(activeSheet.chart?.enabled)}
                      onChange={(e) =>
                        updateSheet((sh) => ({
                          ...sh,
                          chart: {
                            enabled: e.target.checked,
                            type: sh.chart?.type || 'bar',
                            title: sh.chart?.title || 'Auswertung',
                            labelCol: sh.chart?.labelCol ?? 0,
                            valueCol: sh.chart?.valueCol ?? 1,
                            startRow: sh.chart?.startRow ?? 1,
                            endRow: sh.chart?.endRow ?? 5,
                          },
                        }))
                      }
                    />
                    Aktiv
                  </label>
                </div>

                {activeSheet.chart?.enabled && (
                  <>
                    <div className="grid grid-cols-2 gap-2 text-xs">
                      <div>
                        <label className="mb-1 block text-[11px] text-slate-500">Beschriftung Spalte</label>
                        <input
                          type="number"
                          min={0}
                          value={activeSheet.chart.labelCol}
                          onChange={(e) =>
                            updateSheet((sh) => ({
                              ...sh,
                              chart: { ...sh.chart!, labelCol: Number(e.target.value) || 0 },
                            }))
                          }
                          className="w-full rounded border border-slate-200 px-2 py-1 dark:border-slate-700 dark:bg-slate-900"
                        />
                      </div>
                      <div>
                        <label className="mb-1 block text-[11px] text-slate-500">Werte Spalte</label>
                        <input
                          type="number"
                          min={0}
                          value={activeSheet.chart.valueCol}
                          onChange={(e) =>
                            updateSheet((sh) => ({
                              ...sh,
                              chart: { ...sh.chart!, valueCol: Number(e.target.value) || 0 },
                            }))
                          }
                          className="w-full rounded border border-slate-200 px-2 py-1 dark:border-slate-700 dark:bg-slate-900"
                        />
                      </div>
                      <div>
                        <label className="mb-1 block text-[11px] text-slate-500">Ab Zeile (0-basiert)</label>
                        <input
                          type="number"
                          min={0}
                          value={activeSheet.chart.startRow}
                          onChange={(e) =>
                            updateSheet((sh) => ({
                              ...sh,
                              chart: { ...sh.chart!, startRow: Number(e.target.value) || 0 },
                            }))
                          }
                          className="w-full rounded border border-slate-200 px-2 py-1 dark:border-slate-700 dark:bg-slate-900"
                        />
                      </div>
                      <div>
                        <label className="mb-1 block text-[11px] text-slate-500">Bis Zeile</label>
                        <input
                          type="number"
                          min={0}
                          value={activeSheet.chart.endRow}
                          onChange={(e) =>
                            updateSheet((sh) => ({
                              ...sh,
                              chart: { ...sh.chart!, endRow: Number(e.target.value) || 1 },
                            }))
                          }
                          className="w-full rounded border border-slate-200 px-2 py-1 dark:border-slate-700 dark:bg-slate-900"
                        />
                      </div>
                    </div>
                    <div className="rounded-xl border border-slate-200 bg-slate-50 p-3 dark:border-slate-800 dark:bg-slate-900">
                      <div className="mb-2 text-xs font-semibold">{activeSheet.chart.title}</div>
                      <div className="space-y-2">
                        {(() => {
                          const maxV = Math.max(1, ...chartSeries.map((s) => s.value));
                          return chartSeries.map((pt, i) => (
                            <div key={i} className="space-y-0.5">
                              <div className="flex justify-between text-[11px]">
                                <span className="truncate">{pt.label}</span>
                                <span className="font-mono-tabular font-semibold">{pt.value}</span>
                              </div>
                              <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800">
                                <div
                                  style={{ width: `${Math.min(100, Math.round((pt.value / maxV) * 100))}%` }}
                                  className="h-full rounded-full bg-[var(--accent)]"
                                />
                              </div>
                            </div>
                          ));
                        })()}
                      </div>
                    </div>
                  </>
                )}
              </div>
            )}
          </div>

          {/* Bottom Sheet Tabs */}
          <div className="no-print flex items-center gap-1 border-t border-slate-200 bg-slate-50 px-4 py-1.5 dark:border-slate-800 dark:bg-[#0f1219]">
            {activeProj.sheets.map((sh) => (
              <button
                key={sh.id}
                onClick={() => updateProject((p) => ({ ...p, activeSheetId: sh.id }))}
                className={`rounded-lg px-3 py-1 text-xs font-medium ${
                  sh.id === activeSheet.id
                    ? 'bg-white text-[var(--accent)] shadow-xs dark:bg-slate-800'
                    : 'text-slate-600 hover:text-slate-900 dark:text-slate-400'
                }`}
              >
                {sh.name}
              </button>
            ))}
            <button
              onClick={() => {
                const newSh: SpreadsheetSheet = {
                  id: uid('sh'),
                  name: `Blatt ${activeProj.sheets.length + 1}`,
                  rows: 20,
                  cols: 8,
                  colWidths: {},
                  rowHeights: {},
                  cells: {},
                };
                updateProject((p) => ({
                  ...p,
                  activeSheetId: newSh.id,
                  sheets: [...p.sheets, newSh],
                }));
              }}
              className="rounded-lg px-2 py-1 text-xs font-medium text-[var(--accent)] hover:bg-white/60"
            >
              + Tabellenblatt
            </button>
          </div>

          <MultiUpPrintModal
            open={showMultiUpModal}
            onClose={() => setShowMultiUpModal(false)}
            title={activeProj.title}
            itemWidthMm={activeSheet.design?.customWidthMm || 297}
            itemHeightMm={activeSheet.design?.customHeightMm || 210}
            getSourceElement={() => printTableRef.current}
          />
        </div>
      ) : spreadsheets.length === 0 ? (
        <div className="flex flex-1 items-center justify-center p-8">
          <div className="max-w-md rounded-2xl border border-dashed border-slate-300 bg-white p-8 text-center dark:border-slate-700 dark:bg-[#141720]">
            <Table2 className="mx-auto mb-3 h-9 w-9 text-[var(--accent)]" />
            <h3 className="font-display text-base font-semibold text-slate-900 dark:text-white">
              Noch keine Tabelle erstellt
            </h3>
            <p className="mt-1.5 text-xs text-slate-500">
              Erstellen Sie Notenlisten, Anwesenheitsübersichten oder Bewertungsbögen mit Formeln (SUMME, MITTELWERT, MIN, MAX, WENN), Diagrammen und XLSX/PDF-Export.
            </p>
            <div className="mt-5 flex justify-center gap-2">
              <button
                onClick={createProject}
                className="inline-flex items-center gap-1.5 rounded-xl bg-[var(--accent)] px-4 py-2 text-xs font-medium text-white hover:bg-[var(--accent-hover)]"
              >
                <Plus className="h-4 w-4" /> Neue Tabelle erstellen
              </button>
              <button
                onClick={() => importInputRef.current?.click()}
                className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 px-4 py-2 text-xs font-medium dark:border-slate-700"
              >
                <Upload className="h-4 w-4" /> Importieren
              </button>
            </div>
          </div>
        </div>
      ) : (
        <div className="flex-1 overflow-y-auto bg-[var(--surface-canvas)] p-8">
          <div className="mx-auto max-w-6xl">
            <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
              <div>
                <h2 className="font-display text-xl font-bold tracking-tight text-slate-900 dark:text-white">
                  Tabelle auswählen
                </h2>
                <p className="mt-1 text-xs text-slate-500">
                  Wählen Sie eine gespeicherte Tabelle zum Bearbeiten aus oder erstellen bzw. importieren Sie eine neue. ({spreadsheets.length} gespeichert)
                </p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => importInputRef.current?.click()}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-[#141720] dark:text-slate-200"
                >
                  <Upload className="h-4 w-4" /> XLSX / CSV importieren
                </button>
                <button
                  onClick={createProject}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-[var(--accent)] px-4 py-2 text-xs font-semibold text-white hover:bg-[var(--accent-hover)]"
                >
                  <Plus className="h-4 w-4" /> Neue Tabelle
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {spreadsheets.map((p) => (
                <div
                  key={p.id}
                  onClick={() => onSelectId(p.id)}
                  className="group flex cursor-pointer flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 shadow-xs transition-all hover:-translate-y-0.5 hover:border-[var(--accent)] hover:shadow-md dark:border-slate-800 dark:bg-[#141720]"
                >
                  <div>
                    <div className="mb-3 flex items-center justify-between text-[11px] text-slate-500">
                      <span className="rounded-md bg-slate-100 px-2 py-0.5 font-medium dark:bg-slate-800">
                        {p.sheets.length} {p.sheets.length === 1 ? 'Tabellenblatt' : 'Tabellenblätter'}
                      </span>
                      <span>{new Date(p.updatedAt).toLocaleDateString('de-DE')}</span>
                    </div>
                    <h3 className="font-display line-clamp-1 text-sm font-semibold text-slate-900 group-hover:text-[var(--accent)] dark:text-white">
                      {p.title}
                    </h3>
                  </div>
                  <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3 dark:border-slate-800">
                    <span className="text-xs font-semibold text-[var(--accent)]">Öffnen &amp; bearbeiten →</span>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        onChangeSpreadsheets(spreadsheets.filter((x) => x.id !== p.id));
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
