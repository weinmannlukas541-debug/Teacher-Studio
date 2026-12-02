import { SpreadsheetCell } from '../types/studio';

export function colIndexToLetter(index: number): string {
  let result = '';
  let n = index;
  while (n >= 0) {
    result = String.fromCharCode((n % 26) + 65) + result;
    n = Math.floor(n / 26) - 1;
  }
  return result;
}

export function letterToColIndex(letters: string): number {
  let res = 0;
  const upper = letters.toUpperCase();
  for (let i = 0; i < upper.length; i++) {
    res = res * 26 + (upper.charCodeAt(i) - 64);
  }
  return res - 1;
}

export function parseCellRef(ref: string): { row: number; col: number } | null {
  const match = ref.trim().match(/^([A-Za-z]+)(\d+)$/);
  if (!match) return null;
  const col = letterToColIndex(match[1]);
  const row = parseInt(match[2], 10) - 1;
  if (row < 0 || col < 0) return null;
  return { row, col };
}

function expandRange(startRef: string, endRef: string): { row: number; col: number }[] {
  const start = parseCellRef(startRef);
  const end = parseCellRef(endRef);
  if (!start || !end) return [];
  const r1 = Math.min(start.row, end.row);
  const r2 = Math.max(start.row, end.row);
  const c1 = Math.min(start.col, end.col);
  const c2 = Math.max(start.col, end.col);
  const coords: { row: number; col: number }[] = [];
  for (let r = r1; r <= r2; r++) {
    for (let c = c1; c <= c2; c++) {
      coords.push({ row: r, col: c });
    }
  }
  return coords;
}

export function evaluateCell(
  key: string,
  cells: Record<string, SpreadsheetCell>,
  visited = new Set<string>()
): string | number {
  const cell = cells[key];
  if (!cell) return '';
  const raw = (cell.raw ?? '').trim();
  if (!raw.startsWith('=')) {
    const num = Number(raw.replace(',', '.'));
    if (raw !== '' && !Number.isNaN(num) && /^-?\d+([.,]\d+)?$/.test(raw)) {
      return num;
    }
    return raw;
  }

  if (visited.has(key)) return '#ZIRK!';
  visited.add(key);

  const expr = raw.slice(1).trim();

  try {
    const val = evaluateFormulaExpression(expr, cells, visited);
    visited.delete(key);
    return val;
  } catch {
    visited.delete(key);
    return '#FEHLER!';
  }
}

function getNumericValuesFromArgs(
  argStr: string,
  cells: Record<string, SpreadsheetCell>,
  visited: Set<string>
): number[] {
  const parts = splitTopLevelArgs(argStr);
  const nums: number[] = [];
  for (const part of parts) {
    const trimmed = part.trim();
    if (trimmed.includes(':')) {
      const [s, e] = trimmed.split(':');
      const coords = expandRange(s, e);
      for (const { row, col } of coords) {
        const v = evaluateCell(`${row}:${col}`, cells, new Set(visited));
        if (typeof v === 'number' && !Number.isNaN(v)) {
          nums.push(v);
        }
      }
    } else {
      const v = evaluateFormulaExpression(trimmed, cells, visited);
      if (typeof v === 'number' && !Number.isNaN(v)) {
        nums.push(v);
      }
    }
  }
  return nums;
}

function splitTopLevelArgs(str: string): string[] {
  const args: string[] = [];
  let depth = 0;
  let current = '';
  for (let i = 0; i < str.length; i++) {
    const ch = str[i];
    if (ch === '(') depth++;
    else if (ch === ')') depth--;
    if ((ch === ';' || ch === ',') && depth === 0) {
      args.push(current);
      current = '';
    } else {
      current += ch;
    }
  }
  if (current.length > 0) args.push(current);
  return args;
}

function evaluateFormulaExpression(
  expr: string,
  cells: Record<string, SpreadsheetCell>,
  visited: Set<string>
): string | number {
  let work = expr.trim();

  // Handle top-level WENN / IF
  const ifMatch = work.match(/^(WENN|IF)\((.*)\)$/i);
  if (ifMatch) {
    const args = splitTopLevelArgs(ifMatch[2]);
    if (args.length >= 2) {
      const cond = evaluateCondition(args[0], cells, visited);
      const chosen = cond ? args[1] : (args[2] ?? '""');
      return evaluateFormulaExpression(chosen.replace(/^"|"$/g, ''), cells, visited);
    }
  }

  // Replace aggregate function calls recursively from innermost
  const fnRegex = /(SUMME|SUM|MITTELWERT|AVERAGE|AVG|MIN|MAX|ANZAHL|COUNT|RUNDEN|ROUND)\(([^()]*)\)/gi;
  let guard = 0;
  while (fnRegex.test(work) && guard < 20) {
    guard++;
    work = work.replace(fnRegex, (_full, fnName: string, args: string) => {
      const upper = fnName.toUpperCase();
      if (upper === 'RUNDEN' || upper === 'ROUND') {
        const parts = splitTopLevelArgs(args);
        const val = Number(evaluateFormulaExpression(parts[0] || '0', cells, visited)) || 0;
        const digits = Number(parts[1] ?? 0) || 0;
        const factor = Math.pow(10, digits);
        return String(Math.round(val * factor) / factor);
      }
      const nums = getNumericValuesFromArgs(args, cells, visited);
      if (nums.length === 0) return '0';
      if (upper === 'SUMME' || upper === 'SUM') {
        return String(nums.reduce((a, b) => a + b, 0));
      }
      if (upper === 'MITTELWERT' || upper === 'AVERAGE' || upper === 'AVG') {
        return String(nums.reduce((a, b) => a + b, 0) / nums.length);
      }
      if (upper === 'MIN') {
        return String(Math.min(...nums));
      }
      if (upper === 'MAX') {
        return String(Math.max(...nums));
      }
      if (upper === 'ANZAHL' || upper === 'COUNT') {
        return String(nums.length);
      }
      return '0';
    });
  }

  // Replace single cell references (e.g., B2)
  work = work.replace(/\b([A-Za-z]{1,3}\d{1,4})\b/g, (match) => {
    const coord = parseCellRef(match);
    if (!coord) return match;
    const v = evaluateCell(`${coord.row}:${coord.col}`, cells, new Set(visited));
    if (v === '' || v === undefined) return '0';
    if (typeof v === 'number') return String(v);
    const num = Number(String(v).replace(',', '.'));
    return Number.isNaN(num) ? `"${String(v)}"` : String(num);
  });

  // Replace German decimals and percentage suffix
  work = work.replace(/(\d+),(\d+)/g, '$1.$2');
  work = work.replace(/(\d+(?:\.\d+)?)%/g, '($1/100)');

  // Safe arithmetic evaluation (only numbers, operators, parentheses, spaces)
  if (/^[0-9+\-*/().\s]+$/.test(work)) {
    const result = Function(`"use strict"; return (${work});`)();
    if (typeof result === 'number' && !Number.isNaN(result) && Number.isFinite(result)) {
      return Math.round(result * 10000) / 10000;
    }
  }

  // Quoted string literal
  if (/^".*"$/.test(work)) {
    return work.slice(1, -1);
  }

  const numeric = Number(work);
  if (!Number.isNaN(numeric) && work !== '') return numeric;

  return work;
}

function evaluateCondition(
  condStr: string,
  cells: Record<string, SpreadsheetCell>,
  visited: Set<string>
): boolean {
  const ops = ['>=', '<=', '<>', '!=', '=', '>', '<'];
  for (const op of ops) {
    const idx = condStr.indexOf(op);
    if (idx !== -1) {
      const leftRaw = condStr.slice(0, idx).trim();
      const rightRaw = condStr.slice(idx + op.length).trim();
      const left = evaluateFormulaExpression(leftRaw, cells, visited);
      const right = evaluateFormulaExpression(rightRaw, cells, visited);
      const lNum = Number(left);
      const rNum = Number(right);
      const bothNum = !Number.isNaN(lNum) && !Number.isNaN(rNum) && left !== '' && right !== '';
      if (op === '>=') return bothNum ? lNum >= rNum : String(left) >= String(right);
      if (op === '<=') return bothNum ? lNum <= rNum : String(left) <= String(right);
      if (op === '<>' || op === '!=') return bothNum ? lNum !== rNum : String(left) !== String(right);
      if (op === '=') return bothNum ? lNum === rNum : String(left) === String(right);
      if (op === '>') return bothNum ? lNum > rNum : String(left) > String(right);
      if (op === '<') return bothNum ? lNum < rNum : String(left) < String(right);
    }
  }
  return false;
}

export function formatCellDisplay(val: string | number, numberFormat?: 'general' | 'percent' | 'decimal2'): string {
  if (val === '' || val === undefined) return '';
  if (typeof val === 'number') {
    if (numberFormat === 'percent') {
      return `${(val * 100).toFixed(1).replace('.', ',')} %`;
    }
    if (numberFormat === 'decimal2') {
      return val.toFixed(2).replace('.', ',');
    }
    return String(Math.round(val * 100) / 100).replace('.', ',');
  }
  return String(val);
}
