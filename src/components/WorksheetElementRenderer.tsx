import React from 'react';
import { Check, Lock } from 'lucide-react';
import { WorksheetElement, WorksheetProject } from '../types/studio';
import { MathFormula } from './MathFormula';
import { ClozeRenderer, parseClozeSegments } from './ClozeTextBuilder';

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

  if (el.type === 'image') {
    return (
      <div className="flex h-full flex-col">
        {el.title && <div className="mb-1 text-xs font-semibold">{el.title}</div>}
        {el.imageUrl ? (
          <img
            src={el.imageUrl}
            alt={el.content || 'Bild'}
            className="min-h-0 flex-1 w-full object-contain"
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
