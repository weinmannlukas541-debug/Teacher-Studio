import React, { useMemo, useRef, useState } from 'react';
import { Plus, X, Shuffle } from 'lucide-react';

export interface ClozeSegment {
  type: 'text' | 'gap';
  text?: string;
  gapIndex?: number; // 1-based
  answer?: string;
}

/**
 * Parses cloze text containing tokens like [[1:Wort]], [[1]], or legacy ____
 */
export function parseClozeSegments(rawText: string, words: string[] = []): ClozeSegment[] {
  const segments: ClozeSegment[] = [];
  const tokenRegex = /\[\[(\d+)(?::([^\]]*))?\]\]|____+/g;
  let lastIdx = 0;
  let autoCounter = 0;

  let match: RegExpExecArray | null;
  while ((match = tokenRegex.exec(rawText)) !== null) {
    if (match.index > lastIdx) {
      segments.push({ type: 'text', text: rawText.slice(lastIdx, match.index) });
    }
    if (match[1]) {
      const num = parseInt(match[1], 10);
      autoCounter = Math.max(autoCounter, num);
      const explicitWord = (match[2] || '').trim();
      const mappedWord = explicitWord || words[num - 1] || '';
      segments.push({ type: 'gap', gapIndex: num, answer: mappedWord });
    } else {
      autoCounter += 1;
      const mappedWord = words[autoCounter - 1] || '';
      segments.push({ type: 'gap', gapIndex: autoCounter, answer: mappedWord });
    }
    lastIdx = match.index + match[0].length;
  }

  if (lastIdx < rawText.length) {
    segments.push({ type: 'text', text: rawText.slice(lastIdx) });
  }
  return segments;
}

export function getDisplayWordBank(words: string[], shuffle = false): string[] {
  const cleaned = words.map((w) => w.trim()).filter(Boolean);
  if (!shuffle) return cleaned;
  // Deterministic pseudo-shuffle based on string contents so rendering stays stable
  return [...cleaned].sort((a, b) => {
    const ha = a.split('').reduce((acc, ch) => acc + ch.charCodeAt(0) * 13, 0) % 97;
    const hb = b.split('').reduce((acc, ch) => acc + ch.charCodeAt(0) * 13, 0) % 97;
    return ha - hb || a.localeCompare(b);
  });
}

interface ClozeRendererProps {
  text: string;
  words?: string[];
  showWordBank?: boolean;
  shuffleWordBank?: boolean;
  showGapNumbers?: boolean;
  gapStyle?: 'line' | 'box';
  showAnswers?: boolean;
  fontSize?: number;
}

export const ClozeRenderer: React.FC<ClozeRendererProps> = ({
  text,
  words = [],
  showWordBank = true,
  shuffleWordBank = false,
  showGapNumbers = true,
  gapStyle = 'line',
  showAnswers = false,
  fontSize = 12,
}) => {
  const segments = useMemo(() => parseClozeSegments(text, words), [text, words]);
  const bankWords = useMemo(() => getDisplayWordBank(words, shuffleWordBank), [words, shuffleWordBank]);

  return (
    <div className="space-y-2" style={{ fontSize: `${fontSize}px` }}>
      {showWordBank && bankWords.length > 0 && !showAnswers && (
        <div className="rounded-lg border border-slate-300 bg-slate-50 px-2.5 py-1.5 text-[0.9em] text-slate-700">
          <span className="font-semibold">Wortkasten: </span>
          {bankWords.map((w, idx) => (
            <span key={`${w}-${idx}`}>
              <span className="font-medium">{w}</span>
              {idx < bankWords.length - 1 ? <span className="mx-1.5 text-slate-400">·</span> : null}
            </span>
          ))}
        </div>
      )}
      <div className="whitespace-pre-wrap leading-loose">
        {segments.map((seg, i) => {
          if (seg.type === 'text') {
            return <span key={i}>{seg.text}</span>;
          }
          if (showAnswers) {
            return (
              <span
                key={i}
                className="mx-1 inline-block rounded border border-emerald-400 bg-emerald-50 px-2 py-0.5 font-semibold text-emerald-900"
              >
                {showGapNumbers ? `(${seg.gapIndex}) ` : ''}
                {seg.answer || '________'}
              </span>
            );
          }
          if (gapStyle === 'box') {
            return (
              <span
                key={i}
                className="mx-1 inline-flex min-w-[92px] items-center justify-center rounded border border-slate-400 bg-slate-50/70 px-2 py-0.5 text-[0.85em] text-slate-400"
              >
                {showGapNumbers ? `(${seg.gapIndex})` : '\u00A0'}
              </span>
            );
          }
          return (
            <span
              key={i}
              className="mx-1 inline-block min-w-[96px] border-b-2 border-slate-700 text-center text-[0.8em] text-slate-500"
            >
              {showGapNumbers ? `(${seg.gapIndex})` : '\u00A0'}
            </span>
          );
        })}
      </div>
    </div>
  );
};

interface ClozeTextBuilderProps {
  text: string;
  words: string[];
  showWordBank: boolean;
  shuffleWordBank: boolean;
  showGapNumbers: boolean;
  gapStyle?: 'line' | 'box';
  onChange: (patch: {
    text?: string;
    words?: string[];
    showWordBank?: boolean;
    shuffleWordBank?: boolean;
    showGapNumbers?: boolean;
    gapStyle?: 'line' | 'box';
  }) => void;
}

export const ClozeTextBuilder: React.FC<ClozeTextBuilderProps> = ({
  text,
  words,
  showWordBank,
  shuffleWordBank,
  showGapNumbers,
  gapStyle = 'line',
  onChange,
}) => {
  const [wordInput, setWordInput] = useState('');
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);

  const existingGapCount = useMemo(() => {
    const matches = text.match(/\[\[(\d+)(?::[^\]]*)?\]\]|____+/g);
    return matches ? matches.length : 0;
  }, [text]);

  const addWordsFromInput = () => {
    const parts = wordInput
      .split(/[,;\n]+/)
      .map((s) => s.trim())
      .filter(Boolean);
    if (parts.length === 0) return;
    onChange({ words: [...words, ...parts] });
    setWordInput('');
  };

  const insertGapAtCursor = (specificWord?: string) => {
    const el = textareaRef.current;
    const nextNum = existingGapCount + 1;
    const linkedWord = specificWord ?? words[nextNum - 1];
    const token = linkedWord ? `[[${nextNum}:${linkedWord}]]` : `[[${nextNum}]]`;

    if (!el) {
      onChange({ text: `${text}${text && !text.endsWith(' ') ? ' ' : ''}${token} ` });
      return;
    }

    const start = el.selectionStart ?? text.length;
    const end = el.selectionEnd ?? text.length;
    const before = text.slice(0, start);
    const after = text.slice(end);
    const needsSpaceBefore = before.length > 0 && !/\s$/.test(before);
    const needsSpaceAfter = after.length > 0 && !/^\s/.test(after);
    const inserted = `${needsSpaceBefore ? ' ' : ''}${token}${needsSpaceAfter ? ' ' : ''}`;
    const updated = before + inserted + after;
    onChange({ text: updated });

    requestAnimationFrame(() => {
      el.focus();
      const pos = before.length + inserted.length;
      el.setSelectionRange(pos, pos);
    });
  };

  return (
    <div className="space-y-3 rounded-xl border border-slate-200 bg-slate-50/70 p-3 dark:border-slate-700 dark:bg-slate-900/50">
      <div>
        <label className="mb-1 block text-[11px] font-semibold text-slate-700 dark:text-slate-300">
          1. Vorgegebene Wörter (optional — mit Komma oder Enter hinzufügen)
        </label>
        <div className="flex gap-1.5">
          <input
            value={wordInput}
            onChange={(e) => setWordInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                e.preventDefault();
                addWordsFromInput();
              }
            }}
            placeholder="z.B. Berlin, Spree, Hauptstadt"
            className="flex-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs dark:border-slate-700 dark:bg-slate-900 dark:text-white"
          />
          <button
            type="button"
            onClick={addWordsFromInput}
            className="rounded-lg bg-slate-900 px-2.5 py-1.5 text-xs font-medium text-white hover:bg-slate-800 dark:bg-slate-100 dark:text-slate-900"
          >
            + Wort
          </button>
        </div>

        {words.length > 0 && (
          <div className="mt-2 flex flex-wrap gap-1.5">
            {words.map((w, idx) => (
              <div
                key={`${w}-${idx}`}
                className="flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2 py-1 text-[11px] dark:border-slate-700 dark:bg-slate-800"
              >
                <button
                  type="button"
                  onClick={() => insertGapAtCursor(w)}
                  title="Klicken, um dieses Wort als Lücke an der Cursor-Position einzufügen"
                  className="font-medium text-[var(--accent)] hover:underline"
                >
                  {idx + 1}. {w}
                </button>
                <button
                  type="button"
                  onClick={() => onChange({ words: words.filter((_, i) => i !== idx) })}
                  className="text-slate-400 hover:text-red-600"
                  title="Wort entfernen"
                >
                  <X className="h-3 w-3" />
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

      <div>
        <div className="mb-1 flex items-center justify-between gap-2">
          <label className="text-[11px] font-semibold text-slate-700 dark:text-slate-300">
            2. Lückentext schreiben &amp; Lücken per Klick einfügen
          </label>
          <button
            type="button"
            onClick={() => insertGapAtCursor()}
            className="flex items-center gap-1 rounded-lg bg-[var(--accent)] px-2.5 py-1 text-[11px] font-semibold text-white hover:bg-[var(--accent-hover)]"
          >
            <Plus className="h-3 w-3" />
            Lücke {existingGapCount + 1} einfügen
          </button>
        </div>
        <textarea
          ref={textareaRef}
          rows={4}
          value={text}
          onChange={(e) => onChange({ text: e.target.value })}
          placeholder="Text schreiben und an jeder gewünschten Stelle oben auf '+ Lücke einfügen' oder auf ein vorgegebenes Wort klicken…"
          className="w-full rounded-lg border border-slate-200 bg-white px-2.5 py-2 text-xs leading-relaxed dark:border-slate-700 dark:bg-slate-900 dark:text-white"
        />
      </div>

      <div className="grid grid-cols-2 gap-2 text-[11px]">
        <label className="flex items-center gap-1.5 text-slate-700 dark:text-slate-300">
          <input
            type="checkbox"
            checked={showWordBank}
            onChange={(e) => onChange({ showWordBank: e.target.checked })}
            className="rounded accent-[var(--accent)]"
          />
          Wortkasten anzeigen
        </label>
        <label className="flex items-center gap-1.5 text-slate-700 dark:text-slate-300">
          <input
            type="checkbox"
            checked={shuffleWordBank}
            onChange={(e) => onChange({ shuffleWordBank: e.target.checked })}
            className="rounded accent-[var(--accent)]"
          />
          <Shuffle className="h-3 w-3" />
          Wörter mischen
        </label>
        <label className="flex items-center gap-1.5 text-slate-700 dark:text-slate-300">
          <input
            type="checkbox"
            checked={showGapNumbers}
            onChange={(e) => onChange({ showGapNumbers: e.target.checked })}
            className="rounded accent-[var(--accent)]"
          />
          Lücken nummerieren (1), (2)
        </label>
        <select
          value={gapStyle}
          onChange={(e) => onChange({ gapStyle: e.target.value as 'line' | 'box' })}
          className="rounded border border-slate-200 bg-white px-2 py-1 text-[11px] dark:border-slate-700 dark:bg-slate-900"
        >
          <option value="line">Stil: Schreiblinie</option>
          <option value="box">Stil: Kästchen</option>
        </select>
      </div>
    </div>
  );
};
