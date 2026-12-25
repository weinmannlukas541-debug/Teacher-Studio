import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Trash2 } from 'lucide-react';
import {
  BoardPage,
  BoardPaperStyle,
  BoardStroke,
  BoardTextNote,
  BoardTool,
  getBoardVirtualSize,
  InkPoint,
  LaserPoint,
} from '../types/classroomBoard';

interface ClassroomInkCanvasProps {
  page: BoardPage;
  backgroundHtml: string;
  tool: BoardTool;
  color: string;
  strokeSize: number;
  penOnlyMode: boolean;
  readOnly?: boolean;
  hideCursor?: boolean;
  zoom?: number;
  externalLaser?: LaserPoint[];
  onCommitStrokes: (nextStrokes: BoardStroke[]) => void;
  onUpdateTextNotes: (nextNotes: BoardTextNote[]) => void;
  onLaserUpdate?: (points: LaserPoint[]) => void;
}

function getPaperStyleCss(paper: BoardPaperStyle, hasBackgroundContent: boolean): React.CSSProperties {
  if (hasBackgroundContent) {
    return { backgroundColor: '#ffffff' };
  }
  switch (paper) {
    case 'lined':
      return {
        backgroundColor: '#fffdf7',
        backgroundImage:
          'linear-gradient(to right, rgba(220,38,38,0.22) 1px, transparent 1px), repeating-linear-gradient(to bottom, transparent 0px, transparent 35px, rgba(100,116,139,0.28) 35px, rgba(100,116,139,0.28) 36px)',
        backgroundPosition: '68px 0, 0 0',
        backgroundRepeat: 'no-repeat, repeat',
      };
    case 'grid':
      return {
        backgroundColor: '#ffffff',
        backgroundImage:
          'linear-gradient(to right, rgba(100,116,139,0.22) 1px, transparent 1px), linear-gradient(to bottom, rgba(100,116,139,0.22) 1px, transparent 1px)',
        backgroundSize: '28px 28px',
      };
    case 'dots':
      return {
        backgroundColor: '#fcfcfd',
        backgroundImage: 'radial-gradient(rgba(100,116,139,0.36) 1.3px, transparent 1.3px)',
        backgroundSize: '26px 26px',
      };
    case 'chalkGreen':
      return {
        backgroundColor: '#1f4e3d',
        backgroundImage:
          'radial-gradient(circle at 25% 20%, rgba(255,255,255,0.06), transparent 55%), radial-gradient(circle at 75% 80%, rgba(0,0,0,0.14), transparent 60%)',
      };
    case 'darkSlate':
      return {
        backgroundColor: '#0f172a',
        backgroundImage:
          'linear-gradient(to right, rgba(148,163,184,0.08) 1px, transparent 1px), linear-gradient(to bottom, rgba(148,163,184,0.08) 1px, transparent 1px)',
        backgroundSize: '36px 36px',
      };
    default:
      return { backgroundColor: '#ffffff' };
  }
}

function drawSingleStroke(ctx: CanvasRenderingContext2D, stroke: BoardStroke) {
  const pts = stroke.points;
  if (!pts.length) return;

  ctx.save();
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.strokeStyle = stroke.color;
  ctx.fillStyle = stroke.color;
  ctx.globalAlpha = stroke.opacity;

  if (stroke.tool === 'highlighter') {
    ctx.globalCompositeOperation = 'multiply';
  }

  // Geometric shapes
  if (
    stroke.tool === 'line' ||
    stroke.tool === 'arrow' ||
    stroke.tool === 'rect' ||
    stroke.tool === 'circle'
  ) {
    const start = pts[0];
    const end = pts[pts.length - 1];
    ctx.lineWidth = stroke.size;
    ctx.beginPath();
    if (stroke.tool === 'line') {
      ctx.moveTo(start.x, start.y);
      ctx.lineTo(end.x, end.y);
      ctx.stroke();
    } else if (stroke.tool === 'arrow') {
      ctx.moveTo(start.x, start.y);
      ctx.lineTo(end.x, end.y);
      ctx.stroke();
      const angle = Math.atan2(end.y - start.y, end.x - start.x);
      const headLen = Math.max(12, stroke.size * 4.2);
      ctx.beginPath();
      ctx.moveTo(end.x, end.y);
      ctx.lineTo(end.x - headLen * Math.cos(angle - Math.PI / 6), end.y - headLen * Math.sin(angle - Math.PI / 6));
      ctx.lineTo(end.x - headLen * Math.cos(angle + Math.PI / 6), end.y - headLen * Math.sin(angle + Math.PI / 6));
      ctx.closePath();
      ctx.fill();
    } else if (stroke.tool === 'rect') {
      ctx.strokeRect(start.x, start.y, end.x - start.x, end.y - start.y);
    } else if (stroke.tool === 'circle') {
      const rx = Math.abs(end.x - start.x) / 2;
      const ry = Math.abs(end.y - start.y) / 2;
      const cx = (start.x + end.x) / 2;
      const cy = (start.y + end.y) / 2;
      ctx.ellipse(cx, cy, Math.max(1, rx), Math.max(1, ry), 0, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.restore();
    return;
  }

  // Single dot
  if (pts.length === 1) {
    const r = Math.max(1, (stroke.size * (stroke.tool === 'pen' ? 0.55 + pts[0].p * 0.65 : 1)) / 2);
    ctx.beginPath();
    ctx.arc(pts[0].x, pts[0].y, r, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
    return;
  }

  // Variable-pressure smooth fountain pen
  if (stroke.tool === 'pen') {
    for (let i = 1; i < pts.length; i++) {
      const prev = pts[i - 1];
      const curr = pts[i];
      const pAvg = (prev.p + curr.p) / 2;
      ctx.lineWidth = Math.max(0.8, stroke.size * (0.48 + pAvg * 0.85));
      ctx.beginPath();
      if (i < pts.length - 1) {
        const next = pts[i + 1];
        const mx1 = (prev.x + curr.x) / 2;
        const my1 = (prev.y + curr.y) / 2;
        const mx2 = (curr.x + next.x) / 2;
        const my2 = (curr.y + next.y) / 2;
        ctx.moveTo(mx1, my1);
        ctx.quadraticCurveTo(curr.x, curr.y, mx2, my2);
      } else {
        ctx.moveTo(prev.x, prev.y);
        ctx.lineTo(curr.x, curr.y);
      }
      ctx.stroke();
    }
    ctx.restore();
    return;
  }

  // Marker & Highlighter (uniform smooth path)
  ctx.lineWidth = stroke.size;
  ctx.beginPath();
  ctx.moveTo(pts[0].x, pts[0].y);
  for (let i = 1; i < pts.length - 1; i++) {
    const mx = (pts[i].x + pts[i + 1].x) / 2;
    const my = (pts[i].y + pts[i + 1].y) / 2;
    ctx.quadraticCurveTo(pts[i].x, pts[i].y, mx, my);
  }
  const last = pts[pts.length - 1];
  ctx.lineTo(last.x, last.y);
  ctx.stroke();
  ctx.restore();
}

function pointToSegmentDistSq(
  px: number,
  py: number,
  x1: number,
  y1: number,
  x2: number,
  y2: number
): number {
  const dx = x2 - x1;
  const dy = y2 - y1;
  if (dx === 0 && dy === 0) return (px - x1) ** 2 + (py - y1) ** 2;
  const t = Math.max(0, Math.min(1, ((px - x1) * dx + (py - y1) * dy) / (dx * dx + dy * dy)));
  const projX = x1 + t * dx;
  const projY = y1 + t * dy;
  return (px - projX) ** 2 + (py - projY) ** 2;
}

function strokeHitTest(stroke: BoardStroke, px: number, py: number, radius: number): boolean {
  const rSq = (radius + stroke.size / 2) ** 2;
  const pts = stroke.points;
  if (!pts.length) return false;
  if (pts.length === 1) return (px - pts[0].x) ** 2 + (py - pts[0].y) ** 2 <= rSq;

  if (stroke.tool === 'rect') {
    const x1 = Math.min(pts[0].x, pts[pts.length - 1].x);
    const x2 = Math.max(pts[0].x, pts[pts.length - 1].x);
    const y1 = Math.min(pts[0].y, pts[pts.length - 1].y);
    const y2 = Math.max(pts[0].y, pts[pts.length - 1].y);
    return (
      pointToSegmentDistSq(px, py, x1, y1, x2, y1) <= rSq ||
      pointToSegmentDistSq(px, py, x2, y1, x2, y2) <= rSq ||
      pointToSegmentDistSq(px, py, x2, y2, x1, y2) <= rSq ||
      pointToSegmentDistSq(px, py, x1, y2, x1, y1) <= rSq
    );
  }
  if (stroke.tool === 'circle') {
    const a = pts[0];
    const b = pts[pts.length - 1];
    const rx = Math.max(1, Math.abs(b.x - a.x) / 2);
    const ry = Math.max(1, Math.abs(b.y - a.y) / 2);
    const cx = (a.x + b.x) / 2;
    const cy = (a.y + b.y) / 2;
    const norm = Math.sqrt(((px - cx) / rx) ** 2 + ((py - cy) / ry) ** 2);
    return Math.abs(norm - 1) * Math.min(rx, ry) <= radius + stroke.size;
  }

  for (let i = 1; i < pts.length; i++) {
    if (pointToSegmentDistSq(px, py, pts[i - 1].x, pts[i - 1].y, pts[i].x, pts[i].y) <= rSq) {
      return true;
    }
  }
  return false;
}

export const ClassroomInkCanvas: React.FC<ClassroomInkCanvasProps> = ({
  page,
  backgroundHtml,
  tool,
  color,
  strokeSize,
  penOnlyMode,
  readOnly = false,
  hideCursor = false,
  zoom = 1,
  externalLaser,
  onCommitStrokes,
  onUpdateTextNotes,
  onLaserUpdate,
}) => {
  const { w: virtualW, h: virtualH } = getBoardVirtualSize(page.orientation);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const laserCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const activeStrokeRef = useRef<BoardStroke | null>(null);
  const isDrawingRef = useRef(false);
  const activePointerIdRef = useRef<number | null>(null);
  const laserTrailRef = useRef<LaserPoint[]>([]);
  const [editingNoteId, setEditingNoteId] = useState<string | null>(null);

  const strokesRef = useRef<BoardStroke[]>(page.strokes);
  useEffect(() => {
    strokesRef.current = page.strokes;
  }, [page.strokes]);

  const redrawMain = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    const dpr = canvas.width / virtualW;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    for (const s of strokesRef.current) {
      drawSingleStroke(ctx, s);
    }
    if (activeStrokeRef.current) {
      drawSingleStroke(ctx, activeStrokeRef.current);
    }
  }, [virtualW]);

  // Size HiDPI canvases
  useEffect(() => {
    const scale = Math.min(2, window.devicePixelRatio || 1);
    const canvas = canvasRef.current;
    const lCanvas = laserCanvasRef.current;
    if (canvas) {
      canvas.width = Math.round(virtualW * scale);
      canvas.height = Math.round(virtualH * scale);
    }
    if (lCanvas) {
      lCanvas.width = Math.round(virtualW * scale);
      lCanvas.height = Math.round(virtualH * scale);
    }
    redrawMain();
  }, [virtualW, virtualH, redrawMain]);

  useEffect(() => {
    redrawMain();
  }, [page.strokes, page.id, redrawMain]);

  // Laser animation loop (fades out cleanly!)
  useEffect(() => {
    let raf = 0;
    const renderLaser = () => {
      const lCanvas = laserCanvasRef.current;
      if (!lCanvas) return;
      const ctx = lCanvas.getContext('2d');
      if (!ctx) return;
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.clearRect(0, 0, lCanvas.width, lCanvas.height);

      const now = Date.now();
      const source = externalLaser && externalLaser.length ? externalLaser : laserTrailRef.current;
      const alive = source.filter((pt) => now - pt.t < 750);
      if (!externalLaser) laserTrailRef.current = alive;

      if (alive.length > 0) {
        const dpr = lCanvas.width / virtualW;
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';
        for (let i = 1; i < alive.length; i++) {
          const age = (now - alive[i].t) / 750;
          const alpha = Math.max(0, 1 - age);
          ctx.strokeStyle = `rgba(239, 68, 68, ${alpha * 0.85})`;
          ctx.lineWidth = Math.max(2, 9 * (1 - age));
          ctx.beginPath();
          ctx.moveTo(alive[i - 1].x, alive[i - 1].y);
          ctx.lineTo(alive[i].x, alive[i].y);
          ctx.stroke();
        }
        const head = alive[alive.length - 1];
        const headAge = (now - head.t) / 750;
        if (headAge < 0.95) {
          ctx.fillStyle = `rgba(239, 68, 68, ${1 - headAge})`;
          ctx.beginPath();
          ctx.arc(head.x, head.y, 7.5, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = `rgba(255, 255, 255, ${1 - headAge})`;
          ctx.beginPath();
          ctx.arc(head.x, head.y, 3, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      if (alive.length > 0) {
        raf = requestAnimationFrame(renderLaser);
      }
    };
    if ((externalLaser && externalLaser.length > 0) || laserTrailRef.current.length > 0) {
      raf = requestAnimationFrame(renderLaser);
    }
    return () => cancelAnimationFrame(raf);
  }, [externalLaser, virtualW]);

  const toVirtualPoint = (e: React.PointerEvent<HTMLCanvasElement>): InkPoint => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * virtualW;
    const y = ((e.clientY - rect.top) / rect.height) * virtualH;
    const p = e.pointerType === 'pen' && e.pressure > 0 ? Math.min(1, Math.max(0.12, e.pressure)) : 0.55;
    return { x, y, p };
  };

  const kickLaserLoop = useCallback(() => {
    const lCanvas = laserCanvasRef.current;
    if (!lCanvas) return;
    const step = () => {
      const ctx = lCanvas.getContext('2d');
      if (!ctx) return;
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.clearRect(0, 0, lCanvas.width, lCanvas.height);
      const now = Date.now();
      const alive = laserTrailRef.current.filter((pt) => now - pt.t < 750);
      laserTrailRef.current = alive;
      if (alive.length > 0) {
        const dpr = lCanvas.width / virtualW;
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';
        for (let i = 1; i < alive.length; i++) {
          const age = (now - alive[i].t) / 750;
          const alpha = Math.max(0, 1 - age);
          ctx.strokeStyle = `rgba(239, 68, 68, ${alpha * 0.85})`;
          ctx.lineWidth = Math.max(2, 9 * (1 - age));
          ctx.beginPath();
          ctx.moveTo(alive[i - 1].x, alive[i - 1].y);
          ctx.lineTo(alive[i].x, alive[i].y);
          ctx.stroke();
        }
        const head = alive[alive.length - 1];
        ctx.fillStyle = 'rgba(239, 68, 68, 0.95)';
        ctx.beginPath();
        ctx.arc(head.x, head.y, 7.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.arc(head.x, head.y, 3, 0, Math.PI * 2);
        ctx.fill();
        requestAnimationFrame(step);
      }
    };
    requestAnimationFrame(step);
  }, [virtualW]);

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (readOnly) return;
    // Palm rejection on iPad: ignore touch when penOnlyMode is enabled
    if (penOnlyMode && e.pointerType === 'touch') return;
    if (e.button !== 0 && e.pointerType === 'mouse') return;

    e.preventDefault();
    const pt = toVirtualPoint(e);

    if (tool === 'text') {
      const id = `note-${Date.now()}`;
      const newNote: BoardTextNote = {
        id,
        x: Math.max(20, Math.min(virtualW - 220, pt.x)),
        y: Math.max(20, Math.min(virtualH - 60, pt.y)),
        text: '',
        color: color,
        fontSize: Math.max(16, Math.round(strokeSize * 5)),
      };
      onUpdateTextNotes([...page.textNotes, newNote]);
      setEditingNoteId(id);
      return;
    }

    e.currentTarget.setPointerCapture(e.pointerId);
    activePointerIdRef.current = e.pointerId;
    isDrawingRef.current = true;

    if (tool === 'laser') {
      laserTrailRef.current = [{ x: pt.x, y: pt.y, t: Date.now() }];
      kickLaserLoop();
      onLaserUpdate?.(laserTrailRef.current);
      return;
    }

    if (tool === 'eraser') {
      const radius = Math.max(14, strokeSize * 4);
      const filtered = strokesRef.current.filter((s) => !strokeHitTest(s, pt.x, pt.y, radius));
      if (filtered.length !== strokesRef.current.length) {
        strokesRef.current = filtered;
        redrawMain();
        onCommitStrokes(filtered);
      }
      return;
    }

    const effectiveSize =
      tool === 'highlighter' ? Math.max(16, strokeSize * 4.8) : tool === 'marker' ? strokeSize * 1.8 : strokeSize;
    const effectiveOpacity = tool === 'highlighter' ? 0.38 : 1;

    activeStrokeRef.current = {
      id: `s-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      tool,
      color,
      size: effectiveSize,
      opacity: effectiveOpacity,
      points: [pt],
    };
    redrawMain();
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (readOnly || !isDrawingRef.current || activePointerIdRef.current !== e.pointerId) return;
    if (penOnlyMode && e.pointerType === 'touch') return;

    e.preventDefault();
    const pt = toVirtualPoint(e);

    if (tool === 'laser') {
      const now = Date.now();
      const next = [...laserTrailRef.current.filter((p) => now - p.t < 700), { x: pt.x, y: pt.y, t: now }];
      laserTrailRef.current = next;
      onLaserUpdate?.(next);
      return;
    }

    if (tool === 'eraser') {
      const radius = Math.max(14, strokeSize * 4);
      const filtered = strokesRef.current.filter((s) => !strokeHitTest(s, pt.x, pt.y, radius));
      if (filtered.length !== strokesRef.current.length) {
        strokesRef.current = filtered;
        redrawMain();
        onCommitStrokes(filtered);
      }
      return;
    }

    const current = activeStrokeRef.current;
    if (!current) return;

    if (
      current.tool === 'line' ||
      current.tool === 'arrow' ||
      current.tool === 'rect' ||
      current.tool === 'circle'
    ) {
      current.points = [current.points[0], pt];
    } else {
      const last = current.points[current.points.length - 1];
      if ((pt.x - last.x) ** 2 + (pt.y - last.y) ** 2 >= 2.2) {
        current.points.push(pt);
      }
    }
    redrawMain();
  };

  const finishStroke = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!isDrawingRef.current || activePointerIdRef.current !== e.pointerId) return;
    isDrawingRef.current = false;
    activePointerIdRef.current = null;

    if (tool === 'laser') {
      onLaserUpdate?.([]);
      return;
    }

    const finished = activeStrokeRef.current;
    activeStrokeRef.current = null;
    if (finished) {
      const next = [...strokesRef.current, finished];
      strokesRef.current = next;
      redrawMain();
      onCommitStrokes(next);
    }
  };

  const hasContent = backgroundHtml.trim().length > 0;
  const paperCss = getPaperStyleCss(page.paper, hasContent);

  const cursorClass = hideCursor
    ? 'cursor-none'
    : readOnly
    ? 'cursor-default'
    : tool === 'eraser'
    ? 'cursor-cell'
    : tool === 'text'
    ? 'cursor-text'
    : 'cursor-crosshair';

  return (
    <div
      className={`relative overflow-hidden shadow-2xl ${hideCursor ? 'rounded-none' : 'rounded-xl'}`}
      style={{
        width: `${virtualW}px`,
        height: `${virtualH}px`,
        transform: zoom !== 1 ? `scale(${zoom})` : undefined,
        transformOrigin: 'top center',
        ...paperCss,
      }}
    >
      {/* Background Document / Book / Workbook Layer (non-interactive!) */}
      {hasContent && (
        <div
          className="pointer-events-none absolute inset-0 overflow-hidden select-none"
          dangerouslySetInnerHTML={{ __html: backgroundHtml }}
        />
      )}

      {/* Main Vector Ink Layer */}
      <canvas
        ref={canvasRef}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={finishStroke}
        onPointerCancel={finishStroke}
        className={`absolute inset-0 h-full w-full ${cursorClass}`}
        style={{ touchAction: 'none' }}
      />

      {/* Ephemeral Laser Pointer Layer */}
      <canvas
        ref={laserCanvasRef}
        className="pointer-events-none absolute inset-0 h-full w-full"
      />

      {/* Typed Text Notes Layer */}
      {page.textNotes.map((note) => {
        const isEditing = !readOnly && editingNoteId === note.id;
        return (
          <div
            key={note.id}
            style={{
              left: `${note.x}px`,
              top: `${note.y}px`,
              color: note.color,
              fontSize: `${note.fontSize}px`,
            }}
            className="absolute z-10 min-w-[80px] max-w-[460px]"
          >
            {isEditing ? (
              <div className="flex items-start gap-1 rounded-lg border border-sky-400 bg-white/95 p-1.5 shadow-lg">
                <textarea
                  autoFocus
                  rows={2}
                  value={note.text}
                  onChange={(e) =>
                    onUpdateTextNotes(
                      page.textNotes.map((n) => (n.id === note.id ? { ...n, text: e.target.value } : n))
                    )
                  }
                  onBlur={() => {
                    if (!note.text.trim()) {
                      onUpdateTextNotes(page.textNotes.filter((n) => n.id !== note.id));
                    }
                    setEditingNoteId(null);
                  }}
                  style={{ color: note.color, fontSize: `${note.fontSize}px` }}
                  className="min-w-[160px] resize bg-transparent font-medium leading-snug outline-none"
                  placeholder="Text tippen …"
                />
                <button
                  type="button"
                  onMouseDown={(ev) => {
                    ev.preventDefault();
                    onUpdateTextNotes(page.textNotes.filter((n) => n.id !== note.id));
                    setEditingNoteId(null);
                  }}
                  className="rounded p-1 text-red-500 hover:bg-red-50"
                  title="Text löschen"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            ) : (
              <div
                onClick={() => !readOnly && setEditingNoteId(note.id)}
                className={`whitespace-pre-wrap font-semibold leading-snug ${
                  readOnly ? 'pointer-events-none select-none' : 'cursor-pointer rounded px-1 hover:ring-1 hover:ring-sky-400/60'
                }`}
              >
                {note.text}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
};
