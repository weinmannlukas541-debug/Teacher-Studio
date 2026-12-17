import React, { useEffect, useState } from 'react';
import { Check, Lock, Star, Smile } from 'lucide-react';
import QRCode from 'qrcode';
import { WorksheetElement, WorksheetProject } from '../types/studio';
import { MathFormula } from './MathFormula';
import { ClozeRenderer, parseClozeSegments } from './ClozeTextBuilder';

function scrambleWordDeterministic(word: string): string {
  const clean = word.trim();
  if (clean.length <= 1) return clean;
  const chars = clean.split('');
  // Deterministic Fisher-Yates using character code sum seed
  let seed = chars.reduce((acc, c, i) => acc + c.charCodeAt(0) * (i + 3), 17);
  for (let i = chars.length - 1; i > 0; i--) {
    seed = (seed * 1103515245 + 12345) & 0x7fffffff;
    const j = seed % (i + 1);
    const tmp = chars[i];
    chars[i] = chars[j];
    chars[j] = tmp;
  }
  const res = chars.join('');
  return res.toLowerCase() === clean.toLowerCase() ? chars.reverse().join('') : res;
}

function buildWordSearchGrid(
  rawWords: string[],
  rawSize = 10
): { grid: string[][]; solutionMask: Set<string>; placedWords: string[] } {
  const size = Math.max(6, Math.min(14, rawSize || 10));
  const words = rawWords
    .map((w) => w.trim().toUpperCase().replace(/[^A-ZÄÖÜß]/g, ''))
    .filter((w) => w.length >= 2 && w.length <= size);

  const grid: string[][] = Array.from({ length: size }, () => Array.from({ length: size }, () => ''));
  const solutionMask = new Set<string>();
  const placedWords: string[] = [];

  words.forEach((word, wIdx) => {
    const horizontal = wIdx % 2 === 0;
    let placed = false;
    for (let attempt = 0; attempt < size * size && !placed; attempt++) {
      const r = (wIdx * 3 + attempt) % size;
      const c = (wIdx * 5 + Math.floor(attempt / size) * 2 + attempt) % size;
      if (horizontal) {
        if (c + word.length > size) continue;
        let ok = true;
        for (let k = 0; k < word.length; k++) {
          if (grid[r][c + k] && grid[r][c + k] !== word[k]) {
            ok = false;
            break;
          }
        }
        if (ok) {
          for (let k = 0; k < word.length; k++) {
            grid[r][c + k] = word[k];
            solutionMask.add(`${r}-${c + k}`);
          }
          placedWords.push(word);
          placed = true;
        }
      } else {
        if (r + word.length > size) continue;
        let ok = true;
        for (let k = 0; k < word.length; k++) {
          if (grid[r + k][c] && grid[r + k][c] !== word[k]) {
            ok = false;
            break;
          }
        }
        if (ok) {
          for (let k = 0; k < word.length; k++) {
            grid[r + k][c] = word[k];
            solutionMask.add(`${r + k}-${c}`);
          }
          placedWords.push(word);
          placed = true;
        }
      }
    }
  });

  const alphabet = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
  for (let r = 0; r < size; r++) {
    for (let c = 0; c < size; c++) {
      if (!grid[r][c]) {
        const charIdx = (r * 7 + c * 13 + size * 3) % alphabet.length;
        grid[r][c] = alphabet[charIdx];
      }
    }
  }

  return { grid, solutionMask, placedWords };
}

const QrCodePreview: React.FC<{ url: string }> = ({ url }) => {
  const [dataUrl, setDataUrl] = useState<string>('');

  useEffect(() => {
    let active = true;
    const target = (url || 'https://example.org').trim();
    QRCode.toDataURL(target, {
      width: 140,
      margin: 1,
      color: { dark: '#0f172a', light: '#ffffff' },
    })
      .then((res) => {
        if (active) setDataUrl(res);
      })
      .catch(() => {
        if (active) setDataUrl('');
      });
    return () => {
      active = false;
    };
  }, [url]);

  if (!dataUrl) {
    return (
      <div className="flex h-20 w-20 shrink-0 items-center justify-center rounded border border-slate-300 bg-slate-50 text-[10px] text-slate-400">
        QR…
      </div>
    );
  }

  return (
    <img
      src={dataUrl}
      alt={`QR-Code für ${url}`}
      className="h-20 w-20 shrink-0 rounded border border-slate-200 bg-white p-0.5 object-contain"
    />
  );
};

export function getAutoSolutionSummary(el: WorksheetElement): string {
  if (el.solutionText && el.solutionText.trim()) return el.solutionText.trim();

  if (el.type === 'multipleChoice' && el.options && el.options.length > 0) {
    if (el.multiSelect && el.correctIndices && el.correctIndices.length > 0) {
      return el.correctIndices.map((idx) => el.options?.[idx]).filter(Boolean).join('; ');
    }
    if (typeof el.correctIndex === 'number' && el.options[el.correctIndex]) {
      return el.options[el.correctIndex];
    }
  }

  if (el.type === 'fillBlank') {
    const segs = parseClozeSegments(el.content, el.clozeWords || []);
    const gaps = segs.filter((s) => s.type === 'gap');
    if (gaps.length > 0) {
      return gaps.map((g) => `(${g.gapIndex}) ${g.answer || '—'}`).join(' · ');
    }
  }

  if (el.type === 'trueFalse' && el.trueFalseItems && el.trueFalseItems.length > 0) {
    return el.trueFalseItems
      .map((tf, i) => `${i + 1}. ${tf.isTrue ? 'Wahr' : 'Falsch'} (${tf.statement})`)
      .join('\n');
  }

  if (el.type === 'matching' && el.matchingPairs && el.matchingPairs.length > 0) {
    return el.matchingPairs.map((p) => `${p.left} -> ${p.right}`).join('\n');
  }

  if (el.type === 'ordering' && el.orderingItems && el.orderingItems.length > 0) {
    return el.orderingItems.map((item, i) => `${i + 1}. ${item}`).join('\n');
  }

  if (el.type === 'sentenceBuilder') {
    if (el.sentenceSolution) return el.sentenceSolution;
    if (el.sentenceWords && el.sentenceWords.length > 0) return el.sentenceWords.join(' ');
  }

  if (el.type === 'labeling' && el.labelingPoints && el.labelingPoints.length > 0) {
    return el.labelingPoints
      .slice()
      .sort((a, b) => a.num - b.num)
      .map((pt) => `${pt.num}: ${pt.answer || '—'}`)
      .join(' · ');
  }

  if (el.type === 'vocabList' && el.vocabPairs && el.vocabPairs.length > 0) {
    return el.vocabPairs.map((vp) => `${vp.term} = ${vp.translation}`).join('\n');
  }

  if (el.type === 'formula' && el.latex) {
    return el.latex;
  }

  if (el.type === 'clockFace') {
    const hh = String(el.clockHour ?? 9).padStart(2, '0');
    const mm = String(el.clockMinute ?? 15).padStart(2, '0');
    return `Uhrzeit: ${hh}:${mm} Uhr`;
  }

  if (el.type === 'fractionBar') {
    return `Bruch: ${el.fractionNum ?? 3} / ${el.fractionDen ?? 4}`;
  }

  if (el.type === 'wordSearch' && el.wordSearchWords?.length) {
    return `Suchwörter: ${el.wordSearchWords.join(', ')}`;
  }

  if (el.type === 'anagram' && el.anagramWords?.length) {
    return el.anagramWords.map((w) => `${scrambleWordDeterministic(w)} → ${w}`).join(' · ');
  }

  if (el.type === 'qrLinkBox' && el.qrUrl) {
    return el.qrUrl;
  }

  return '';
}

export function getShuffledOrderingIndices(items: string[], customOrder?: number[]): number[] {
  if (customOrder && customOrder.length === items.length) return customOrder;
  const indices = items.map((_, i) => i);
  if (indices.length <= 1) return indices;
  // Deterministic scramble so student view never equals 1..N unless impossible
  const seeded = [...indices].sort((a, b) => {
    const ha = ((items[a]?.length || 1) * 31 + a * 17) % 53;
    const hb = ((items[b]?.length || 1) * 31 + b * 17) % 53;
    return ha - hb || b - a;
  });
  const isUnchanged = seeded.every((v, idx) => v === idx);
  if (isUnchanged) {
    const first = seeded.shift();
    if (first !== undefined) seeded.push(first);
  }
  return seeded;
}

interface WorksheetElementRendererProps {
  el: WorksheetElement;
  worksheet: WorksheetProject;
  totalPoints: number;
  showSolutions?: boolean;
  onLabelImageClick?: (xPct: number, yPct: number) => void;
}

export const WorksheetElementRenderer: React.FC<WorksheetElementRendererProps> = ({
  el,
  worksheet,
  totalPoints,
  showSolutions = false,
  onLabelImageClick,
}) => {
  const showPts = Boolean(
    worksheet.showPointsGlobal !== false &&
      el.showPoints !== false &&
      ((el.points !== undefined && el.points > 0) || el.showPoints === true)
  );
  const showNum = Boolean(el.showTaskNumber && el.taskNumber);
  const hasHeader = showPts || showNum || Boolean(el.title) || Boolean(el.difficulty);

  const renderHeader = () => {
    if (!hasHeader) return null;
    return (
      <div className="mb-1.5 flex items-center justify-between gap-2 text-xs font-semibold">
        <span className="truncate">
          {showNum ? `Aufgabe ${el.taskNumber}` : ''}
          {showNum && el.title ? ' · ' : ''}
          {el.title || ''}
          {el.difficulty ? (
            <span className="ml-2 text-[10px] font-medium text-slate-500">
              · {el.difficulty}
            </span>
          ) : null}
        </span>
        <span className="flex shrink-0 items-center gap-1.5">
          {el.locked && (
            <Lock className="no-print h-3 w-3 text-slate-400" aria-label="Gesperrt" />
          )}
          {showPts && (
            <span className="font-mono-tabular rounded bg-slate-100 px-1.5 py-0.5 text-[11px] font-semibold text-slate-700">
              {el.points ?? 0} {el.points === 1 ? 'Punkt' : 'Punkte'}
            </span>
          )}
        </span>
      </div>
    );
  };

  const renderSolutionCallout = () => {
    if (!showSolutions || !el.solutionText?.trim()) return null;
    return (
      <div className="mt-2 rounded-md border border-emerald-300 bg-emerald-50/90 px-2.5 py-1.5 text-[11px] text-emerald-950">
        <span className="font-semibold">Musterlösung: </span>
        <span className="whitespace-pre-wrap">{el.solutionText}</span>
      </div>
    );
  };

  const textStyle: React.CSSProperties = {
    fontSize: el.fontSize ? `${el.fontSize}px` : undefined,
    fontStyle: el.fontStyle || 'normal',
    textDecoration: el.textDecoration || 'none',
    lineHeight: el.lineHeight || 1.5,
  };

  if (el.type === 'title') {
    return (
      <div
        className="font-display font-bold tracking-tight"
        style={{ ...textStyle, fontSize: `${el.fontSize || 22}px` }}
      >
        {el.content}
      </div>
    );
  }

  if (el.type === 'subtitle') {
    return (
      <div
        className="font-display font-semibold text-slate-600"
        style={{ ...textStyle, fontSize: `${el.fontSize || 16}px` }}
      >
        {el.content}
      </div>
    );
  }

  if (el.type === 'headerBanner') {
    return (
      <div className="flex h-full flex-col justify-center">
        <div className="text-[11px] opacity-80">{el.content}</div>
        <div className="font-display text-lg font-bold">{el.title || worksheet.title}</div>
      </div>
    );
  }

  if (el.type === 'nameDate') {
    return (
      <div className="flex h-full items-center rounded border border-slate-300 bg-slate-50 px-3 text-xs font-medium">
        {el.content}
      </div>
    );
  }

  if (el.type === 'divider') {
    return (
      <div className="flex h-full items-center">
        <div
          className="w-full"
          style={{
            borderTop: `${el.borderWidth || 2}px ${el.borderStyle === 'dashed' ? 'dashed' : 'solid'} ${
              el.borderColor || '#94a3b8'
            }`,
          }}
        />
      </div>
    );
  }

  if (el.type === 'shape') {
    const kind = el.shapeKind || 'rect';
    if (kind === 'circle') {
      return (
        <div
          className="flex h-full w-full items-center justify-center rounded-full border-2 text-center text-xs font-medium"
          style={{
            borderColor: el.borderColor || '#334155',
            backgroundColor: el.bgColor && el.bgColor !== 'transparent' ? el.bgColor : '#f8fafc',
            color: el.textColor || '#0f172a',
          }}
        >
          {el.content}
        </div>
      );
    }
    if (kind === 'arrow') {
      return (
        <div className="flex h-full w-full items-center gap-1 px-1">
          <div
            className="h-0.5 flex-1"
            style={{ backgroundColor: el.borderColor || '#0f172a' }}
          />
          <div
            className="h-0 w-0 border-y-[6px] border-l-[10px] border-y-transparent"
            style={{ borderLeftColor: el.borderColor || '#0f172a' }}
          />
          {el.content && <span className="ml-1 text-[11px] font-medium">{el.content}</span>}
        </div>
      );
    }
    if (kind === 'line') {
      return (
        <div className="flex h-full w-full items-center">
          <div
            className="w-full"
            style={{
              borderTop: `${el.borderWidth || 2}px ${el.borderStyle === 'dashed' ? 'dashed' : 'solid'} ${
                el.borderColor || '#0f172a'
              }`,
            }}
          />
        </div>
      );
    }
    return (
      <div
        className={`flex h-full w-full items-center justify-center border p-2 text-center text-xs ${
          kind === 'callout' ? 'border-2 shadow-xs' : ''
        }`}
        style={{
          borderRadius: kind === 'rounded' || kind === 'callout' ? '14px' : '2px',
          borderColor: el.borderColor || '#475569',
          backgroundColor: el.bgColor && el.bgColor !== 'transparent' ? el.bgColor : '#f8fafc',
          color: el.textColor || '#0f172a',
          ...textStyle,
        }}
      >
        {el.content}
      </div>
    );
  }

  if (
    el.type === 'taskBox' ||
    el.type === 'infoBox' ||
    el.type === 'calcBox' ||
    el.type === 'text' ||
    el.type === 'pointsBox' ||
    el.type === 'rubric' ||
    el.type === 'wordProblem'
  ) {
    return (
      <div className="flex h-full flex-col">
        {renderHeader()}
        <div className="whitespace-pre-wrap" style={{ ...textStyle, fontSize: `${el.fontSize || 12}px` }}>
          {el.type === 'pointsBox'
            ? el.content.replace('{{TOTAL}}', String(totalPoints))
            : el.content}
        </div>
        {el.type === 'wordProblem' && el.latex && (
          <div className="my-1.5 text-center">
            <MathFormula latex={el.latex} />
          </div>
        )}
        {el.type === 'wordProblem' && (el.lineCount || 0) > 0 && (
          <div className="mt-2 flex flex-1 flex-col justify-evenly">
            {Array.from({ length: el.lineCount || 3 }).map((_, i) => (
              <div key={i} className="border-b border-slate-300 pt-3" />
            ))}
          </div>
        )}
        {renderSolutionCallout()}
      </div>
    );
  }

  if (el.type === 'fillBlank') {
    return (
      <div className="h-full overflow-hidden">
        {renderHeader()}
        <ClozeRenderer
          text={el.content}
          words={el.clozeWords || []}
          showWordBank={el.showWordBank !== false}
          shuffleWordBank={Boolean(el.shuffleWordBank)}
          showGapNumbers={el.showGapNumbers !== false}
          gapStyle={el.gapStyle || 'line'}
          showAnswers={showSolutions}
          fontSize={el.fontSize || 12}
        />
      </div>
    );
  }

  if (el.type === 'writingLines' || el.type === 'freeAnswer') {
    return (
      <div className="flex h-full flex-col">
        {renderHeader()}
        {el.content && (
          <div className="mb-1.5 whitespace-pre-wrap text-xs" style={textStyle}>
            {el.content}
          </div>
        )}
        {!showSolutions ? (
          <div className="flex flex-1 flex-col justify-evenly">
            {Array.from({ length: el.lineCount || 5 }).map((_, i) => (
              <div key={i} className="border-b border-slate-300" />
            ))}
          </div>
        ) : (
          renderSolutionCallout()
        )}
      </div>
    );
  }

  if (el.type === 'gridBox') {
    return (
      <div className="flex h-full flex-col">
        {renderHeader()}
        {el.content && <div className="mb-1 text-xs">{el.content}</div>}
        <div
          className="flex-1 rounded border border-slate-300"
          style={{
            backgroundImage:
              'linear-gradient(to right, #e2e8f0 1px, transparent 1px), linear-gradient(to bottom, #e2e8f0 1px, transparent 1px)',
            backgroundSize: `${el.gridSizePx || 18}px ${el.gridSizePx || 18}px`,
          }}
        />
        {renderSolutionCallout()}
      </div>
    );
  }

  if (el.type === 'drawingArea') {
    return (
      <div className="flex h-full flex-col">
        {renderHeader()}
        {el.content && <div className="mb-1 text-xs">{el.content}</div>}
        <div className="flex-1 rounded border border-dashed border-slate-400 bg-slate-50/40" />
        {renderSolutionCallout()}
      </div>
    );
  }

  if (el.type === 'formula') {
    return (
      <div className="flex h-full flex-col justify-center">
        {renderHeader()}
        {el.content && <div className="mb-1 text-xs">{el.content}</div>}
        <div className="text-center text-base">
          <MathFormula latex={el.latex || 'f(x)=x'} displayMode />
        </div>
        {renderSolutionCallout()}
      </div>
    );
  }

  if (el.type === 'multipleChoice') {
    const correctSet = new Set<number>(
      el.multiSelect && el.correctIndices && el.correctIndices.length > 0
        ? el.correctIndices
        : typeof el.correctIndex === 'number'
        ? [el.correctIndex]
        : []
    );
    return (
      <div>
        {renderHeader()}
        {el.content && (
          <div className="mb-1.5 text-xs font-medium" style={textStyle}>
            {el.content}
          </div>
        )}
        <div className="space-y-1 text-xs">
          {(el.options || []).map((opt, idx) => {
            const isCorrect = showSolutions && correctSet.has(idx);
            return (
              <div
                key={idx}
                className={`flex items-center gap-2 rounded px-1 py-0.5 ${
                  isCorrect ? 'bg-emerald-50 font-semibold text-emerald-900' : ''
                }`}
              >
                <span
                  className={`inline-flex h-3.5 w-3.5 shrink-0 items-center justify-center border ${
                    isCorrect ? 'border-emerald-600 bg-emerald-600 text-white' : 'border-slate-500'
                  } ${el.multiSelect ? 'rounded-xs' : 'rounded-full'}`}
                >
                  {isCorrect && <Check className="h-2.5 w-2.5" />}
                </span>
                <span>{opt}</span>
              </div>
            );
          })}
        </div>
        {renderSolutionCallout()}
      </div>
    );
  }

  if (el.type === 'trueFalse') {
    return (
      <div>
        {renderHeader()}
        {el.content && <div className="mb-1 text-xs">{el.content}</div>}
        <div className="space-y-1 text-xs">
          {(el.trueFalseItems || []).map((tf, idx) => (
            <div
              key={idx}
              className="flex items-center justify-between gap-2 border-b border-slate-100 pb-0.5"
            >
              <span className="truncate">{tf.statement}</span>
              {showSolutions ? (
                <span className="shrink-0 font-semibold text-emerald-700">
                  {tf.isTrue ? '[x] Wahr  [ ] Falsch' : '[ ] Wahr  [x] Falsch'}
                </span>
              ) : (
                <span className="shrink-0 text-[11px] text-slate-600">[ ] Wahr  [ ] Falsch</span>
              )}
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (el.type === 'matching') {
    const pairs = el.matchingPairs || [];
    const rightItems = showSolutions
      ? pairs.map((p) => p.right)
      : getShuffledOrderingIndices(pairs.map((p) => p.right)).map((idx) => pairs[idx]?.right || '');

    return (
      <div>
        {renderHeader()}
        {el.content && <div className="mb-1.5 text-xs">{el.content}</div>}
        <div className="space-y-1.5 text-xs">
          {pairs.map((pair, idx) => (
            <div key={idx} className="flex items-center justify-between gap-3">
              <span className="rounded border border-slate-300 px-2 py-0.5">{pair.left}</span>
              <span
                className={`flex-1 border-b ${
                  showSolutions ? 'border-emerald-500 text-center text-[10px] font-semibold text-emerald-700' : 'border-dotted border-slate-400'
                }`}
              >
                {showSolutions ? 'gehört zusammen' : ''}
              </span>
              <span
                className={`rounded border px-2 py-0.5 ${
                  showSolutions ? 'border-emerald-400 bg-emerald-50 font-medium text-emerald-900' : 'border-slate-300'
                }`}
              >
                {rightItems[idx] ?? pair.right}
              </span>
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (el.type === 'ordering') {
    const items = el.orderingItems || [];
    const order = showSolutions
      ? items.map((_, i) => i)
      : getShuffledOrderingIndices(items, el.orderingDisplayOrder);

    return (
      <div>
        {renderHeader()}
        {el.content && <div className="mb-1.5 text-xs">{el.content}</div>}
        <div className="space-y-1.5 text-xs">
          {order.map((origIdx, dispIdx) => (
            <div key={dispIdx} className="flex items-center gap-2">
              <span
                className={`inline-flex h-6 w-7 shrink-0 items-center justify-center rounded border text-[11px] font-semibold ${
                  showSolutions
                    ? 'border-emerald-500 bg-emerald-50 text-emerald-800'
                    : 'border-slate-400 bg-slate-50 text-slate-400'
                }`}
              >
                {showSolutions ? origIdx + 1 : ''}
              </span>
              <span className="flex-1 rounded border border-slate-200 px-2 py-1">
                {items[origIdx]}
              </span>
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (el.type === 'sentenceBuilder') {
    const words = el.sentenceWords || [];
    return (
      <div className="flex h-full flex-col">
        {renderHeader()}
        {el.content && <div className="mb-1.5 text-xs">{el.content}</div>}
        <div className="mb-2 flex flex-wrap gap-1.5">
          {words.map((w, idx) => (
            <span
              key={idx}
              className="rounded border border-slate-300 bg-slate-50 px-2 py-0.5 text-xs font-medium text-slate-800"
            >
              {w}
            </span>
          ))}
        </div>
        {showSolutions ? (
          <div className="rounded border border-emerald-400 bg-emerald-50 px-2.5 py-1.5 text-xs font-semibold text-emerald-900">
            Lösungssatz: {el.sentenceSolution || el.solutionText || words.join(' ')}
          </div>
        ) : (
          <div className="mt-auto space-y-3 pt-1">
            {Array.from({ length: el.lineCount || 2 }).map((_, i) => (
              <div key={i} className="border-b border-slate-400 pt-3" />
            ))}
          </div>
        )}
      </div>
    );
  }

  if (el.type === 'labeling') {
    const pts = (el.labelingPoints || []).slice().sort((a, b) => a.num - b.num);
    return (
      <div className="flex h-full flex-col">
        {renderHeader()}
        {el.content && <div className="mb-1.5 text-xs">{el.content}</div>}
        <div
          onClick={(ev) => {
            if (!onLabelImageClick) return;
            const rect = ev.currentTarget.getBoundingClientRect();
            const xPct = Math.max(4, Math.min(96, Math.round(((ev.clientX - rect.left) / rect.width) * 100)));
            const yPct = Math.max(4, Math.min(96, Math.round(((ev.clientY - rect.top) / rect.height) * 100)));
            onLabelImageClick(xPct, yPct);
          }}
          className={`relative min-h-[120px] flex-1 overflow-hidden rounded border border-slate-300 bg-slate-50 ${
            onLabelImageClick ? 'cursor-crosshair' : ''
          }`}
        >
          {el.imageUrl ? (
            <img src={el.imageUrl} alt={el.title || 'Beschriftungsgrafik'} className="h-full w-full object-contain" />
          ) : (
            <div className="flex h-full min-h-[110px] items-center justify-center text-[11px] text-slate-400">
              Grafik / Abbildung im Inspektor hinterlegen
            </div>
          )}
          {pts.map((pt) => (
            <div
              key={pt.id}
              style={{ left: `${pt.xPct}%`, top: `${pt.yPct}%` }}
              className="absolute -translate-x-1/2 -translate-y-1/2 flex h-5 w-5 items-center justify-center rounded-full border-2 border-white bg-slate-900 text-[10px] font-bold text-white shadow-sm"
            >
              {pt.num}
            </div>
          ))}
        </div>
        {pts.length > 0 && (
          <div className="mt-2 grid grid-cols-2 gap-1.5 text-xs">
            {pts.map((pt) => (
              <div key={pt.id} className="flex items-center gap-1.5">
                <span className="font-mono-tabular font-semibold">{pt.num}.</span>
                {showSolutions ? (
                  <span className="flex-1 rounded border border-emerald-400 bg-emerald-50 px-1.5 py-0.5 font-semibold text-emerald-900">
                    {pt.answer || '—'}
                  </span>
                ) : (
                  <span className="flex-1 border-b border-slate-400 pt-3" />
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    );
  }

  if (el.type === 'checklist') {
    return (
      <div>
        {renderHeader()}
        <div className="space-y-1 text-xs">
          {(el.checklistItems || []).map((item, idx) => (
            <div key={idx} className="flex items-center gap-2">
              <span className="inline-flex h-3.5 w-3.5 items-center justify-center rounded-xs border border-slate-500">
                <Check className="h-2.5 w-2.5 opacity-0" />
              </span>
              <span>{item}</span>
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (el.type === 'timeline') {
    return (
      <div className="flex h-full flex-col justify-center">
        {renderHeader()}
        <div className="mt-1 flex items-start justify-between gap-2 border-t-2 border-slate-700 pt-2">
          {(el.timelineSteps || []).map((st, idx) => (
            <div key={idx} className="flex-1 text-center text-[11px]">
              <div className="font-semibold">{st.label}</div>
              <div className="text-slate-600">{st.detail}</div>
            </div>
          ))}
        </div>
        {renderSolutionCallout()}
      </div>
    );
  }

  if (el.type === 'vocabList') {
    return (
      <div>
        {renderHeader()}
        <table className="w-full border-collapse text-xs">
          <thead>
            <tr className="bg-slate-100">
              <th className="border border-slate-300 px-2 py-1 text-left">Begriff / Vokabel</th>
              <th className="border border-slate-300 px-2 py-1 text-left">Bedeutung</th>
            </tr>
          </thead>
          <tbody>
            {(el.vocabPairs || []).map((vp, idx) => (
              <tr key={idx}>
                <td className="border border-slate-300 px-2 py-1">{vp.term}</td>
                <td className="border border-slate-300 px-2 py-1">
                  {vp.translation}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    );
  }

  if (el.type === 'table' && el.tableData) {
    return (
      <div className="flex h-full flex-col">
        {renderHeader()}
        <table className="w-full flex-1 border-collapse text-xs">
          <tbody>
            {el.tableData.map((row, rIdx) => (
              <tr key={rIdx}>
                {row.map((cell, cIdx) => (
                  <td
                    key={cIdx}
                    className={`border border-slate-400 px-2 py-1 ${rIdx === 0 ? 'bg-slate-100 font-semibold' : ''}`}
                  >
                    {cell}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
        {renderSolutionCallout()}
      </div>
    );
  }

  if (el.type === 'chart' && el.chartData) {
    const maxV = Math.max(1, ...el.chartData.map((d) => d.value));
    return (
      <div className="flex h-full flex-col">
        {renderHeader()}
        <div className="flex flex-1 items-end gap-3 border-b border-l border-slate-400 px-3 pt-3">
          {el.chartData.map((d, idx) => (
            <div key={idx} className="flex h-full flex-1 flex-col items-center justify-end gap-1">
              <span className="font-mono-tabular text-[10px] text-slate-600">{d.value}</span>
              <div
                style={{ height: `${Math.round((d.value / maxV) * 75)}%` }}
                className="w-full rounded-t bg-[var(--accent)]"
              />
              <span className="text-[10px] text-slate-600">{d.label}</span>
            </div>
          ))}
        </div>
        {renderSolutionCallout()}
      </div>
    );
  }

  if (el.type === 'speechBubble') {
    const tailRight = el.bubbleTail === 'right';
    return (
      <div className="flex h-full flex-col justify-between">
        <div className="relative flex-1 rounded-2xl border-2 border-slate-700 bg-white px-3.5 py-2.5 text-xs shadow-xs">
          {el.speakerName && (
            <div className="mb-1 text-[11px] font-bold text-[var(--accent)]">{el.speakerName}:</div>
          )}
          <div className="whitespace-pre-wrap" style={textStyle}>
            {el.content}
          </div>
          <div
            className={`absolute -bottom-2.5 h-4 w-4 rotate-45 border-b-2 border-r-2 border-slate-700 bg-white ${
              tailRight ? 'right-6' : 'left-6'
            }`}
          />
        </div>
        <div className="h-2.5" />
      </div>
    );
  }

  if (el.type === 'clockFace') {
    const hour = el.clockHour ?? 9;
    const minute = el.clockMinute ?? 15;
    const showHands = !el.clockEmpty || showSolutions;
    const minAngle = minute * 6;
    const hourAngle = ((hour % 12) + minute / 60) * 30;
    return (
      <div className="flex h-full flex-col items-center">
        {renderHeader()}
        {el.content && <div className="mb-1 text-center text-xs">{el.content}</div>}
        <svg viewBox="0 0 120 120" className="min-h-0 w-full max-w-[140px] flex-1">
          <circle cx="60" cy="60" r="54" fill="#ffffff" stroke="#1e293b" strokeWidth="2.5" />
          {Array.from({ length: 12 }).map((_, i) => {
            const deg = (i + 1) * 30;
            const rad = ((deg - 90) * Math.PI) / 180;
            const x1 = 60 + Math.cos(rad) * 48;
            const y1 = 60 + Math.sin(rad) * 48;
            const x2 = 60 + Math.cos(rad) * 52;
            const y2 = 60 + Math.sin(rad) * 52;
            const tx = 60 + Math.cos(rad) * 39;
            const ty = 60 + Math.sin(rad) * 39 + 3;
            return (
              <g key={i}>
                <line x1={x1} y1={y1} x2={x2} y2={y2} stroke="#334155" strokeWidth="1.8" />
                <text
                  x={tx}
                  y={ty}
                  textAnchor="middle"
                  fontSize="8.5"
                  fontWeight="600"
                  fill="#0f172a"
                >
                  {i + 1}
                </text>
              </g>
            );
          })}
          {showHands && (
            <>
              <line
                x1="60"
                y1="60"
                x2={60 + Math.cos(((hourAngle - 90) * Math.PI) / 180) * 26}
                y2={60 + Math.sin(((hourAngle - 90) * Math.PI) / 180) * 26}
                stroke={el.clockEmpty && showSolutions ? '#059669' : '#0f172a'}
                strokeWidth="3.2"
                strokeLinecap="round"
              />
              <line
                x1="60"
                y1="60"
                x2={60 + Math.cos(((minAngle - 90) * Math.PI) / 180) * 40}
                y2={60 + Math.sin(((minAngle - 90) * Math.PI) / 180) * 40}
                stroke={el.clockEmpty && showSolutions ? '#059669' : '#334155'}
                strokeWidth="2"
                strokeLinecap="round"
              />
            </>
          )}
          <circle cx="60" cy="60" r="2.8" fill="#0f172a" />
        </svg>
        <div className="mt-1 text-center text-xs font-medium">
          {showSolutions ? (
            <span className="rounded bg-emerald-50 px-2 py-0.5 font-semibold text-emerald-800">
              {String(hour).padStart(2, '0')}:{String(minute).padStart(2, '0')} Uhr
            </span>
          ) : (
            <span>____ : ____ Uhr</span>
          )}
        </div>
      </div>
    );
  }

  if (el.type === 'coordinateSystem') {
    const minX = el.coordMinX ?? -5;
    const maxX = el.coordMaxX ?? 5;
    const minY = el.coordMinY ?? -5;
    const maxY = el.coordMaxY ?? 5;
    const cols = Math.max(2, maxX - minX);
    const rows = Math.max(2, maxY - minY);
    const pad = 20;
    const w = 220;
    const h = 220;
    const innerW = w - pad * 2;
    const innerH = h - pad * 2;
    const toX = (vx: number) => pad + ((vx - minX) / cols) * innerW;
    const toY = (vy: number) => pad + ((maxY - vy) / rows) * innerH;
    const originX = minX <= 0 && maxX >= 0 ? toX(0) : toX(minX);
    const originY = minY <= 0 && maxY >= 0 ? toY(0) : toY(minY);

    return (
      <div className="flex h-full flex-col">
        {renderHeader()}
        {el.content && <div className="mb-1 text-xs">{el.content}</div>}
        <div className="flex min-h-0 flex-1 items-center justify-center">
          <svg viewBox={`0 0 ${w} ${h}`} className="h-full w-full max-h-[260px]">
            {Array.from({ length: cols + 1 }).map((_, idx) => {
              const val = minX + idx;
              const px = toX(val);
              return (
                <g key={`x-${val}`}>
                  <line x1={px} y1={pad} x2={px} y2={h - pad} stroke="#cbd5e1" strokeWidth="0.7" />
                  {val !== 0 && (
                    <text x={px} y={originY + 10} fontSize="7" textAnchor="middle" fill="#64748b">
                      {val}
                    </text>
                  )}
                </g>
              );
            })}
            {Array.from({ length: rows + 1 }).map((_, idx) => {
              const val = minY + idx;
              const py = toY(val);
              return (
                <g key={`y-${val}`}>
                  <line x1={pad} y1={py} x2={w - pad} y2={py} stroke="#cbd5e1" strokeWidth="0.7" />
                  {val !== 0 && (
                    <text x={originX - 8} y={py + 2.5} fontSize="7" textAnchor="end" fill="#64748b">
                      {val}
                    </text>
                  )}
                </g>
              );
            })}
            <line x1={pad - 6} y1={originY} x2={w - pad + 8} y2={originY} stroke="#0f172a" strokeWidth="1.5" />
            <line x1={originX} y1={h - pad + 6} x2={originX} y2={pad - 8} stroke="#0f172a" strokeWidth="1.5" />
            <text x={w - pad + 11} y={originY + 3} fontSize="8" fontWeight="bold" fill="#0f172a">
              x
            </text>
            <text x={originX + 6} y={pad - 6} fontSize="8" fontWeight="bold" fill="#0f172a">
              y
            </text>
          </svg>
        </div>
      </div>
    );
  }

  if (el.type === 'numberLine') {
    const min = el.numberLineMin ?? 0;
    const max = el.numberLineMax ?? 10;
    const step = Math.max(1, el.numberLineStep ?? 1);
    const ticks: number[] = [];
    for (let v = min; v <= max && ticks.length < 25; v += step) {
      ticks.push(v);
    }
    return (
      <div className="flex h-full flex-col justify-center">
        {renderHeader()}
        {el.content && <div className="mb-2 text-xs">{el.content}</div>}
        <div className="relative px-2 py-4">
          <div className="relative h-0.5 w-full bg-slate-800">
            <div className="absolute -right-1 -top-[4px] h-0 w-0 border-y-[5px] border-l-[8px] border-y-transparent border-l-slate-800" />
          </div>
          <div className="mt-0 flex justify-between">
            {ticks.map((val, idx) => {
              const isEdge = idx === 0 || idx === ticks.length - 1;
              const hide = el.numberLineHideValues && !isEdge && !showSolutions;
              const solvedHide = el.numberLineHideValues && !isEdge && showSolutions;
              return (
                <div key={val} className="flex flex-col items-center">
                  <div className="-mt-2 h-3.5 w-0.5 bg-slate-800" />
                  {hide ? (
                    <span className="mt-1.5 inline-block h-5 w-7 rounded border border-slate-400 bg-white" />
                  ) : (
                    <span
                      className={`mt-1 text-[11px] font-mono-tabular font-semibold ${
                        solvedHide ? 'rounded bg-emerald-100 px-1.5 text-emerald-900' : 'text-slate-700'
                      }`}
                    >
                      {val}
                    </span>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>
    );
  }

  if (el.type === 'fractionBar') {
    const den = Math.max(1, Math.min(16, el.fractionDen ?? 4));
    const num = Math.max(0, Math.min(den, el.fractionNum ?? 3));
    const showFilled = !el.fractionEmpty || showSolutions;
    return (
      <div className="flex h-full flex-col justify-center">
        {renderHeader()}
        {el.content && <div className="mb-1.5 text-xs">{el.content}</div>}
        <div className="flex items-center gap-4">
          <div className="flex h-9 flex-1 overflow-hidden rounded border-2 border-slate-800">
            {Array.from({ length: den }).map((_, i) => {
              const filled = showFilled && i < num;
              return (
                <div
                  key={i}
                  className={`flex-1 border-r border-slate-800 last:border-r-0 ${
                    filled
                      ? el.fractionEmpty && showSolutions
                        ? 'bg-emerald-500/70'
                        : 'bg-[var(--accent)]/75'
                      : 'bg-white'
                  }`}
                />
              );
            })}
          </div>
          <div className="flex flex-col items-center text-xs font-bold font-mono-tabular">
            {el.fractionEmpty && !showSolutions ? (
              <>
                <span className="w-6 border-b border-slate-800 text-center">&nbsp;</span>
                <span className="text-center">{den}</span>
              </>
            ) : (
              <>
                <span className="w-6 border-b border-slate-800 text-center">{num}</span>
                <span className="text-center">{den}</span>
              </>
            )}
          </div>
        </div>
      </div>
    );
  }

  if (el.type === 'trafficLight') {
    return (
      <div className="flex h-full items-center gap-3">
        <div className="flex shrink-0 flex-col gap-1.5 rounded-xl border-2 border-slate-700 bg-slate-100 p-1.5">
          <span className="h-4 w-4 rounded-full border border-red-700 bg-red-500/25" />
          <span className="h-4 w-4 rounded-full border border-amber-600 bg-amber-400/25" />
          <span className="h-4 w-4 rounded-full border border-emerald-700 bg-emerald-500/25" />
        </div>
        <div className="flex-1 text-xs">
          <div className="font-semibold">{el.title || 'Selbsteinschätzung'}</div>
          <div className="mt-0.5 text-slate-600">{el.content || 'Male die passende Ampel an:'}</div>
          <div className="mt-1.5 space-y-0.5 text-[11px] text-slate-500">
            <div>Rot: Ich brauche noch Hilfe · Gelb: Teilweise sicher · Grün: Sicher</div>
          </div>
        </div>
      </div>
    );
  }

  if (el.type === 'ratingScale') {
    const max = Math.max(3, Math.min(6, el.ratingMax ?? 5));
    const useSmileys = el.ratingStyle === 'smileys';
    return (
      <div className="flex h-full flex-col justify-center">
        {renderHeader()}
        {el.content && <div className="mb-1.5 text-xs">{el.content}</div>}
        <div className="flex items-center justify-between gap-2 px-2">
          {Array.from({ length: max }).map((_, idx) => (
            <div key={idx} className="flex flex-col items-center gap-1 text-[10px] text-slate-500">
              {useSmileys ? (
                <Smile className="h-6 w-6 text-slate-600" />
              ) : (
                <Star className="h-6 w-6 text-slate-600" />
              )}
              <span>{idx + 1}</span>
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (el.type === 'wordSearch') {
    const words = el.wordSearchWords || ['SONNE', 'MOND', 'STERN'];
    const { grid, solutionMask } = buildWordSearchGrid(words, el.wordSearchSize || 10);
    return (
      <div className="flex h-full flex-col">
        {renderHeader()}
        {el.content && <div className="mb-1.5 text-xs">{el.content}</div>}
        <div className="flex flex-1 items-start gap-4">
          <table className="border-collapse font-mono-tabular text-[11px] font-semibold">
            <tbody>
              {grid.map((row, rIdx) => (
                <tr key={rIdx}>
                  {row.map((letter, cIdx) => {
                    const hit = showSolutions && solutionMask.has(`${rIdx}-${cIdx}`);
                    return (
                      <td
                        key={cIdx}
                        className={`h-5 w-5 border border-slate-300 text-center ${
                          hit ? 'bg-emerald-200 font-bold text-emerald-950' : 'text-slate-800'
                        }`}
                      >
                        {letter}
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
          <div className="flex-1 text-xs">
            <div className="mb-1 font-semibold text-slate-600">Gesuchte Wörter:</div>
            <div className="flex flex-wrap gap-1.5">
              {words.map((w, i) => (
                <span key={i} className="rounded border border-slate-300 bg-slate-50 px-1.5 py-0.5 text-[11px]">
                  {w}
                </span>
              ))}
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (el.type === 'anagram') {
    const words = el.anagramWords || ['PHOTOSYNTHESE', 'ATMOSPHAERE', 'CHLOROPHYLL'];
    return (
      <div className="flex h-full flex-col">
        {renderHeader()}
        {el.content && <div className="mb-1.5 text-xs">{el.content}</div>}
        <div className="space-y-1.5 text-xs">
          {words.map((w, i) => (
            <div key={i} className="flex items-center gap-3">
              <span className="w-40 rounded border border-slate-300 bg-slate-50 px-2 py-0.5 font-mono-tabular font-semibold tracking-wider text-slate-800">
                {scrambleWordDeterministic(w).toUpperCase()}
              </span>
              <span className="text-slate-400">→</span>
              {showSolutions ? (
                <span className="flex-1 rounded border border-emerald-400 bg-emerald-50 px-2 py-0.5 font-semibold text-emerald-900">
                  {w}
                </span>
              ) : (
                <span className="flex-1 border-b border-slate-400 pt-3" />
              )}
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (el.type === 'mindmap') {
    const branches = el.mindmapBranches || ['Aspekt 1', 'Aspekt 2', 'Aspekt 3', 'Aspekt 4'];
    const leftBranches = branches.filter((_, i) => i % 2 === 0);
    const rightBranches = branches.filter((_, i) => i % 2 === 1);
    return (
      <div className="flex h-full flex-col">
        {renderHeader()}
        <div className="grid flex-1 grid-cols-3 items-center gap-3 py-1 text-xs">
          <div className="space-y-2.5">
            {leftBranches.map((b, i) => (
              <div key={i} className="flex items-center">
                <div className="flex-1 rounded-lg border border-slate-400 bg-white px-2 py-1.5 text-center">
                  {b || '__________'}
                </div>
                <div className="h-0.5 w-4 bg-slate-500" />
              </div>
            ))}
          </div>
          <div className="flex items-center justify-center">
            <div className="rounded-2xl border-2 border-slate-800 bg-[var(--accent-soft)] px-3 py-3 text-center font-display text-xs font-bold text-slate-900">
              {el.mindmapCenter || el.title || 'Zentrales Thema'}
            </div>
          </div>
          <div className="space-y-2.5">
            {rightBranches.map((b, i) => (
              <div key={i} className="flex items-center">
                <div className="h-0.5 w-4 bg-slate-500" />
                <div className="flex-1 rounded-lg border border-slate-400 bg-white px-2 py-1.5 text-center">
                  {b || '__________'}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (el.type === 'vennDiagram') {
    return (
      <div className="flex h-full flex-col">
        {renderHeader()}
        {el.content && <div className="mb-1 text-xs">{el.content}</div>}
        <div className="relative flex flex-1 items-center justify-center">
          <div className="relative flex h-40 w-full max-w-[420px] items-center justify-center">
            <div className="absolute left-4 top-2 flex h-36 w-[56%] flex-col rounded-full border-2 border-slate-700 bg-sky-50/40 p-4 text-left">
              <span className="text-[11px] font-bold text-slate-800">{el.vennLeftTitle || 'Thema A'}</span>
            </div>
            <div className="absolute right-4 top-2 flex h-36 w-[56%] flex-col rounded-full border-2 border-slate-700 bg-amber-50/40 p-4 text-right">
              <span className="text-[11px] font-bold text-slate-800">{el.vennRightTitle || 'Thema B'}</span>
            </div>
            <div className="relative z-10 text-center text-[10px] font-semibold text-slate-600">
              {el.vennCenterTitle || 'Gemeinsam'}
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (el.type === 'proContra') {
    const pros = el.proItems || ['', '', ''];
    const contras = el.contraItems || ['', '', ''];
    return (
      <div className="flex h-full flex-col">
        {renderHeader()}
        {el.content && <div className="mb-1.5 text-xs">{el.content}</div>}
        <div className="grid flex-1 grid-cols-2 gap-0 overflow-hidden rounded border border-slate-400 text-xs">
          <div className="border-r border-slate-400">
            <div className="border-b border-slate-400 bg-emerald-50 px-2.5 py-1 font-semibold text-emerald-900">
              + Pro (Vorteile)
            </div>
            <div className="space-y-2 p-2">
              {pros.map((p, i) => (
                <div key={i} className="min-h-[18px] border-b border-slate-200 pb-0.5">
                  {p || '• '}
                </div>
              ))}
            </div>
          </div>
          <div>
            <div className="border-b border-slate-400 bg-rose-50 px-2.5 py-1 font-semibold text-rose-900">
              − Contra (Nachteile)
            </div>
            <div className="space-y-2 p-2">
              {contras.map((c, i) => (
                <div key={i} className="min-h-[18px] border-b border-slate-200 pb-0.5">
                  {c || '• '}
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (el.type === 'profileCard') {
    const fields = el.profileFields || [
      { label: 'Name / Begriff', value: '' },
      { label: 'Herkunft / Zeitraum', value: '' },
      { label: 'Besonderes Merkmal', value: '' },
      { label: 'Bedeutung', value: '' },
    ];
    return (
      <div className="flex h-full flex-col">
        <div className="mb-2 border-b-2 border-slate-800 pb-1 font-display text-sm font-bold">
          {el.title || 'Steckbrief'}
        </div>
        <div className="flex flex-1 gap-3 text-xs">
          <div className="flex h-24 w-20 shrink-0 items-center justify-center rounded border border-dashed border-slate-400 bg-slate-50 text-center text-[10px] text-slate-400">
            {el.imageUrl ? (
              <img src={el.imageUrl} alt={el.title || 'Bild'} className="h-full w-full object-cover" />
            ) : (
              'Skizze /\nBild'
            )}
          </div>
          <div className="flex-1 space-y-2">
            {fields.map((f, i) => (
              <div key={i} className="flex items-baseline gap-2">
                <span className="shrink-0 font-semibold text-slate-700">{f.label}:</span>
                {f.value ? (
                  <span className="flex-1 border-b border-slate-300 pb-0.5">{f.value}</span>
                ) : (
                  <span className="flex-1 border-b border-slate-400 pt-3" />
                )}
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (el.type === 'qrLinkBox') {
    const qrTarget = el.qrUrl || 'https://de.wikipedia.org';
    return (
      <div className="flex h-full items-center gap-3">
        <QrCodePreview url={qrTarget} />
        <div className="min-w-0 flex-1 text-xs">
          <div className="font-semibold text-slate-900">{el.title || 'Digitaler Link / QR-Code'}</div>
          {el.content && <div className="mt-0.5 text-slate-600">{el.content}</div>}
          <div className="mt-1 truncate font-mono-tabular text-[10px] text-slate-500">{qrTarget}</div>
        </div>
      </div>
    );
  }

  if (el.type === 'image') {
    return (
      <div className="flex h-full flex-col">
        {el.title && <div className="mb-1 text-xs font-semibold">{el.title}</div>}
        {el.imageUrl ? (
          <img
            src={el.imageUrl}
            alt={el.content || 'Bild'}
            className={`min-h-0 w-full flex-1 ${
              el.imageFit === 'cover' ? 'object-cover' : 'object-contain'
            }`}
          />
        ) : (
          <div className="flex flex-1 items-center justify-center rounded border border-dashed border-slate-300 text-xs text-slate-400">
            Bild fehlt
          </div>
        )}
        {el.content && el.content !== 'Bild' && !/\.(png|jpe?g|webp|svg)$/i.test(el.content) && (
          <div className="mt-1.5 text-xs text-slate-700">{el.content}</div>
        )}
        {renderSolutionCallout()}
      </div>
    );
  }

  return null;
};
