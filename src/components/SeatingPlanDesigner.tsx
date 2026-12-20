import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import {
  AlertTriangle,
  ArrowLeftRight,
  Copy,
  Download,
  Eraser,
  Eye,
  Grid,
  GripHorizontal,
  Minus,
  Plus,
  Printer,
  RotateCcw,
  RotateCw,
  Shuffle,
  SortAsc,
  Trash2,
  Undo2,
  User,
  Users,
  X,
} from 'lucide-react';
import {
  SchoolClass,
  SeatingDesk,
  SeatingDeskKind,
  SeatingPlanConfig,
  SeatingRoomItem,
  Student,
} from '../types/studio';
import { uid } from '../services/storage';
import { exportElementsToPdf } from '../services/exportService';

const ROOM_W = 1000;
const ROOM_H = 620;
const GRID_STEP = 20;
const PRINT_SHEET_W_PX = 1046; // ~277mm at 96dpi
const PRINT_SHEET_H_PX = 702; // ~186mm at 96dpi
const PRINT_ROOM_SCALE = 0.85; // 850x527px -> zero clipping on A4 landscape with header+footer
const DRAG_DATA_KEY = 'application/x-ts-seating-student';
const MAX_HISTORY = 25;

interface SeatingPlanDesignerProps {
  activeClass: SchoolClass;
  students: Student[];
  teacherName?: string;
  onUpdateClass: (updater: (c: SchoolClass) => SchoolClass) => void;
}

interface DragStudentPayload {
  studentId: string;
  fromDeskId?: string;
  fromSlotIdx?: number;
}

const LEVEL_COLORS: Record<
  Student['learningLevel'],
  { bg: string; border: string; text: string; short: string }
> = {
  Förderbedarf: { bg: '#fef2f2', border: '#ef4444', text: '#991b1b', short: 'Förd.' },
  Basis: { bg: '#f0f9ff', border: '#0ea5e9', text: '#075985', short: 'Basis' },
  Fortgeschritten: { bg: '#ecfdf5', border: '#10b981', text: '#065f46', short: 'Fortg.' },
  Exzellent: { bg: '#f5f3ff', border: '#8b5cf6', text: '#5b21b6', short: 'Exz.' },
};

const DESK_TINTS = [
  { label: 'Standard', value: '' },
  { label: 'Blau', value: '#dbeafe' },
  { label: 'Grün', value: '#d1fae5' },
  { label: 'Gelb', value: '#fef3c7' },
  { label: 'Rosa', value: '#ffe4e6' },
  { label: 'Violett', value: '#ede9fe' },
];

function snap(val: number, enabled: boolean): number {
  if (!enabled) return Math.round(val);
  return Math.round(val / GRID_STEP) * GRID_STEP;
}

function clamp(val: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, val));
}

function normalizeAngle(deg: number): number {
  return ((Math.round(deg) % 360) + 360) % 360;
}

/**
 * Returns the visual bounding box half-extents of a rotated rectangle so items
 * cannot be dragged outside the room even when rotated 45° or 90°.
 */
function getClampedPosition(
  x: number,
  y: number,
  w: number,
  h: number,
  rotationDeg = 0,
  margin = 6
): { x: number; y: number } {
  const rad = (rotationDeg * Math.PI) / 180;
  const cos = Math.abs(Math.cos(rad));
  const sin = Math.abs(Math.sin(rad));
  const bbW = w * cos + h * sin;
  const bbH = w * sin + h * cos;
  const padX = (bbW - w) / 2;
  const padY = (bbH - h) / 2;
  const minX = margin + padX;
  const maxX = Math.max(minX, ROOM_W - w - margin - padX);
  const minY = margin + padY;
  const maxY = Math.max(minY, ROOM_H - h - margin - padY);
  return {
    x: clamp(x, minX, maxX),
    y: clamp(y, minY, maxY),
  };
}

function makeDefaultRoomItems(): SeatingRoomItem[] {
  return [
    {
      id: uid('rm'),
      kind: 'board',
      label: 'Tafel / Whiteboard',
      x: 280,
      y: 12,
      width: 440,
      height: 34,
      rotationDeg: 0,
    },
    {
      id: uid('rm'),
      kind: 'window',
      label: 'Fensterfront',
      x: 8,
      y: 140,
      width: 24,
      height: 340,
      rotationDeg: 0,
    },
    {
      id: uid('rm'),
      kind: 'door',
      label: 'Tür',
      x: 968,
      y: 492,
      width: 24,
      height: 88,
      rotationDeg: 0,
    },
  ];
}

function makeDesk(
  kind: SeatingDeskKind,
  x: number,
  y: number,
  seatIds?: (string | null)[]
): SeatingDesk {
  if (kind === 'teacher') {
    return {
      id: uid('dsk'),
      kind,
      x,
      y,
      width: 152,
      height: 54,
      rotationDeg: 0,
      label: 'Lehrerpult',
      seatIds: [],
      seatNotes: [],
    };
  }
  if (kind === 'double') {
    return {
      id: uid('dsk'),
      kind,
      x,
      y,
      width: 212,
      height: 78,
      rotationDeg: 0,
      seatIds: seatIds ? [seatIds[0] ?? null, seatIds[1] ?? null] : [null, null],
      seatNotes: [undefined, undefined],
    };
  }
  if (kind === 'group4') {
    return {
      id: uid('dsk'),
      kind,
      x,
      y,
      width: 224,
      height: 138,
      rotationDeg: 0,
      seatIds: seatIds
        ? [seatIds[0] ?? null, seatIds[1] ?? null, seatIds[2] ?? null, seatIds[3] ?? null]
        : [null, null, null, null],
      seatNotes: [undefined, undefined, undefined, undefined],
    };
  }
  return {
    id: uid('dsk'),
    kind: 'single',
    x,
    y,
    width: 112,
    height: 76,
    rotationDeg: 0,
    seatIds: seatIds ? [seatIds[0] ?? null] : [null],
    seatNotes: [undefined],
  };
}

function totalSeatCount(desks: SeatingDesk[]): number {
  return desks.reduce((acc, d) => acc + (d.kind === 'teacher' ? 0 : d.seatIds.length), 0);
}

/**
 * Generates mathematically overlap-free layouts inside 1000x620 room bounds,
 * automatically expanding capacity when a class has more students than default seats.
 */
function buildPresetDesks(
  preset: 'singleRows' | 'doubleRows' | 'uShape' | 'groups4' | 'circle',
  existingStudentIds: string[]
): SeatingDesk[] {
  const desks: SeatingDesk[] = [makeDesk('teacher', 424, 62)];
  let cursor = 0;
  const take = (): string | null => {
    if (cursor < existingStudentIds.length) {
      return existingStudentIds[cursor++];
    }
    return null;
  };
  const needed = Math.max(0, existingStudentIds.length);

  if (preset === 'singleRows') {
    const cols = 6;
    const rows = Math.max(4, Math.ceil(needed / cols));
    const deskW = 112;
    const deskH = 76;
    const availW = 880;
    const availH = 460;
    const gapX = Math.max(deskW + 14, Math.floor((availW - deskW) / Math.max(1, cols - 1)));
    const gapY = Math.max(deskH + 10, Math.floor((availH - deskH) / Math.max(1, rows - 1)));
    const totalW = (cols - 1) * gapX + deskW;
    const startX = Math.round((ROOM_W - totalW) / 2);
    const startY = 142;

    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const d = makeDesk('single', startX + c * gapX, startY + r * gapY, [take()]);
        desks.push({ ...d, height: Math.min(deskH, Math.max(58, gapY - 12)) });
      }
    }
  } else if (preset === 'doubleRows') {
    const cols = 3;
    const seatsPerRow = cols * 2;
    const rows = Math.max(4, Math.ceil(needed / seatsPerRow));
    const deskW = 212;
    const deskH = 78;
    const gapX = 296;
    const availH = 460;
    const gapY = Math.max(deskH + 10, Math.floor((availH - deskH) / Math.max(1, rows - 1)));
    const totalW = (cols - 1) * gapX + deskW;
    const startX = Math.round((ROOM_W - totalW) / 2);
    const startY = 144;

    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const d = makeDesk('double', startX + c * gapX, startY + r * gapY, [take(), take()]);
        desks.push({ ...d, height: Math.min(deskH, Math.max(60, gapY - 12)) });
      }
    }
  } else if (preset === 'uShape') {
    // Guaranteed zero-overlap U-shape:
    // Left vertical leg: x = 58 (w=112 -> right=170)
    // Right vertical leg: x = 830 (w=112 -> right=942)
    // Bottom horizontal leg: 5 desks at x = 198, 324, 450, 576, 702 (w=112 -> last right=814 < 830!)
    // Vertical legs stop at y = 414 + 74 = 488 < 514 (bottom leg y)!
    const sideRows = 4;
    for (let r = 0; r < sideRows; r++) {
      desks.push(makeDesk('single', 58, 152 + r * 86, [take()]));
    }
    const bottomXs = [198, 324, 450, 576, 702];
    for (const bx of bottomXs) {
      desks.push(makeDesk('single', bx, 514, [take()]));
    }
    for (let r = sideRows - 1; r >= 0; r--) {
      desks.push(makeDesk('single', 830, 152 + r * 86, [take()]));
    }
    // If class has more than 13 students, add a clean inner U row with zero overlap
    if (needed > 13) {
      for (let r = 0; r < 3; r++) {
        desks.push(makeDesk('single', 198, 162 + r * 86, [take()]));
      }
      for (const bx of [324, 450, 576]) {
        desks.push(makeDesk('single', bx, 418, [take()]));
      }
      for (let r = 2; r >= 0; r--) {
        desks.push(makeDesk('single', 690, 162 + r * 86, [take()]));
      }
    }
    // Still more? Add center-front pair so every student has a desk
    if (needed > 22) {
      desks.push(makeDesk('double', 394, 248, [take(), take()]));
      if (needed > 24) {
        desks.push(makeDesk('double', 394, 336, [take(), take()]));
      }
      if (needed > 26) {
        desks.push(makeDesk('double', 394, 160, [take(), take()]));
      }
    }
  } else if (preset === 'groups4') {
    const basePositions = [
      { x: 64, y: 158 },
      { x: 388, y: 158 },
      { x: 712, y: 158 },
      { x: 64, y: 344 },
      { x: 388, y: 344 },
      { x: 712, y: 344 },
    ];
    const groupsNeeded = Math.max(6, Math.ceil(needed / 4));
    for (let i = 0; i < basePositions.length; i++) {
      desks.push(
        makeDesk('group4', basePositions[i].x, basePositions[i].y, [take(), take(), take(), take()])
      );
    }
    if (groupsNeeded > 6) {
      // Extra row at bottom (compact height so it fits inside ROOM_H)
      const extraXs = [150, 626];
      for (let i = 6; i < groupsNeeded; i++) {
        const x = extraXs[(i - 6) % extraXs.length];
        const d = makeDesk('group4', x, 496, [take(), take(), take(), take()]);
        desks.push({ ...d, height: 112 });
      }
    }
  } else if (preset === 'circle') {
    // Non-overlapping semicircular amphitheater (1 arc for <=12, 2 concentric arcs for >12)
    const count = Math.max(12, Math.min(30, needed || 12));
    const outerCount = count <= 12 ? count : Math.ceil(count * 0.58);
    const innerCount = count - outerCount;
    const cx = ROOM_W / 2;

    const placeArc = (n: number, rx: number, ry: number, cy: number) => {
      for (let i = 0; i < n; i++) {
        const t = n === 1 ? 0.5 : i / (n - 1);
        const angle = Math.PI * (0.04 + t * 0.92);
        const x = clamp(Math.round(cx - Math.cos(angle) * rx - 52), 48, ROOM_W - 156);
        const y = clamp(Math.round(cy + Math.sin(angle) * ry - 34), 140, ROOM_H - 84);
        const d = makeDesk('single', x, y, [take()]);
        desks.push({ ...d, width: 104, height: 68 });
      }
    };

    if (innerCount > 0) {
      placeArc(outerCount, 392, 250, 290);
      placeArc(innerCount, 240, 155, 225);
    } else {
      placeArc(outerCount, 385, 225, 270);
    }
  }

  return desks;
}

function createInitialPlanFromClass(cls: SchoolClass, classStudentIds: string[]): SeatingPlanConfig {
  const legacySeats = cls.seats || {};
  const cols = Math.max(2, Math.min(8, cls.seatCols || 6));
  const rows = Math.max(2, Math.min(6, cls.seatRows || 4));
  const desks: SeatingDesk[] = [makeDesk('teacher', 424, 62)];

  const gapX = Math.min(146, Math.floor((ROOM_W - 140) / cols));
  const gapY = Math.min(108, Math.floor((ROOM_H - 190) / rows));
  const totalW = (cols - 1) * gapX + 112;
  const startX = Math.round((ROOM_W - totalW) / 2);
  const startY = 148;

  const validSet = new Set(classStudentIds);
  const used = new Set<string>();

  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const stuId = legacySeats[`${r}:${c}`] || null;
      const cleanId = stuId && validSet.has(stuId) && !used.has(stuId) ? stuId : null;
      if (cleanId) used.add(cleanId);
      desks.push(makeDesk('single', startX + c * gapX, startY + r * gapY, [cleanId]));
    }
  }

  return {
    presetName: 'Reihen (Einzel)',
    desks,
    roomItems: makeDefaultRoomItems(),
    colorMode: 'standard',
    showSeatNumbers: true,
    showLastNames: true,
    showLevelBadge: false,
    perspective: 'teacher',
    snapToGrid: true,
    note: '',
    updatedAt: new Date().toISOString(),
  };
}

function syncLegacySeats(desks: SeatingDesk[]): Record<string, string> {
  const next: Record<string, string> = {};
  let idx = 0;
  for (const desk of desks) {
    if (desk.kind === 'teacher') continue;
    for (const sId of desk.seatIds) {
      if (sId) {
        const r = Math.floor(idx / 6);
        const c = idx % 6;
        next[`${r}:${c}`] = sId;
      }
      idx++;
    }
  }
  return next;
}

export const SeatingPlanDesigner: React.FC<SeatingPlanDesignerProps> = ({
  activeClass,
  students,
  teacherName,
  onUpdateClass,
}) => {
  const classStudents = useMemo(
    () => students.filter((s) => s.classId === activeClass.id),
    [students, activeClass.id]
  );

  const studentById = useMemo(() => {
    const map = new Map<string, Student>();
    classStudents.forEach((s) => map.set(s.id, s));
    return map;
  }, [classStudents]);

  const plan: SeatingPlanConfig = useMemo(() => {
    if (activeClass.seatingPlan && Array.isArray(activeClass.seatingPlan.desks)) {
      return activeClass.seatingPlan;
    }
    return createInitialPlanFromClass(
      activeClass,
      classStudents.map((s) => s.id)
    );
  }, [activeClass, classStudents]);

  // Build seat number lookup and reverse lookup studentId -> seatNumber
  const { seatNumberMap, studentSeatNoMap, seatedIds } = useMemo(() => {
    const map = new Map<string, number>();
    const stuSeatMap = new Map<string, number>();
    const set = new Set<string>();
    let n = 1;
    plan.desks.forEach((d) => {
      if (d.kind === 'teacher') return;
      d.seatIds.forEach((id, idx) => {
        map.set(`${d.id}:${idx}`, n);
        if (id && studentById.has(id) && !set.has(id)) {
          set.add(id);
          stuSeatMap.set(id, n);
        }
        n++;
      });
    });
    return { seatNumberMap: map, studentSeatNoMap: stuSeatMap, seatedIds: set };
  }, [plan.desks, studentById]);

  const unassignedStudents = useMemo(
    () => classStudents.filter((s) => !seatedIds.has(s.id)),
    [classStudents, seatedIds]
  );

  const totalSeats = totalSeatCount(plan.desks);

  // Undo history stack (scoped per class)
  const [historyByClass, setHistoryByClass] = useState<Record<string, SeatingPlanConfig[]>>({});
  const history = historyByClass[activeClass.id] || [];

  const [selected, setSelected] = useState<{ kind: 'desk' | 'room'; id: string } | null>(null);
  const [editingSeat, setEditingSeat] = useState<{ deskId: string; slotIdx: number } | null>(null);
  const [swapModeSource, setSwapModeSource] = useState<{ deskId: string; slotIdx: number } | null>(null);
  const [dropTarget, setDropTarget] = useState<string | null>(null);
  const [sidebarDropActive, setSidebarDropActive] = useState(false);
  const [isPrinting, setIsPrinting] = useState(false);
  const [isExporting, setIsExporting] = useState(false);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);

  const containerRef = useRef<HTMLDivElement | null>(null);
  const exportRef = useRef<HTMLDivElement | null>(null);
  const [scale, setScale] = useState(0.85);

  // Refs to avoid stale closures and re-binding window listeners on every pixel of drag
  const scaleRef = useRef(scale);
  const snapRef = useRef(plan.snapToGrid);
  const perspectiveRef = useRef(plan.perspective);
  const planRef = useRef(plan);
  const classIdRef = useRef(activeClass.id);
  const onUpdateClassRef = useRef(onUpdateClass);
  const classStudentIdsRef = useRef<string[]>([]);
  const dragStudentRef = useRef<DragStudentPayload | null>(null);

  useEffect(() => {
    scaleRef.current = scale;
  }, [scale]);
  useEffect(() => {
    snapRef.current = plan.snapToGrid;
  }, [plan.snapToGrid]);
  useEffect(() => {
    perspectiveRef.current = plan.perspective;
  }, [plan.perspective]);
  useEffect(() => {
    planRef.current = plan;
  }, [plan]);
  useEffect(() => {
    classIdRef.current = activeClass.id;
  }, [activeClass.id]);
  useEffect(() => {
    onUpdateClassRef.current = onUpdateClass;
  }, [onUpdateClass]);
  useEffect(() => {
    classStudentIdsRef.current = classStudents.map((s) => s.id);
  }, [classStudents]);

  // Clear local selection when switching class
  useEffect(() => {
    setSelected(null);
    setEditingSeat(null);
    setSwapModeSource(null);
    setDropTarget(null);
  }, [activeClass.id]);

  const dragItemRef = useRef<{
    kind: 'desk' | 'room';
    id: string;
    startClientX: number;
    startClientY: number;
    origX: number;
    origY: number;
    width: number;
    height: number;
    rotationDeg: number;
    moved: boolean;
    snapshotSaved: boolean;
  } | null>(null);

  const flashStatus = useCallback((msg: string) => {
    setStatusMsg(msg);
    window.setTimeout(() => {
      setStatusMsg((prev) => (prev === msg ? null : prev));
    }, 2400);
  }, []);

  const pushHistory = useCallback(
    (snapshot: SeatingPlanConfig) => {
      setHistoryByClass((prev) => {
        const list = prev[activeClass.id] || [];
        return {
          ...prev,
          [activeClass.id]: [...list.slice(-(MAX_HISTORY - 1)), snapshot],
        };
      });
    },
    [activeClass.id]
  );

  const applyPlanUpdate = useCallback(
    (updater: (prev: SeatingPlanConfig) => SeatingPlanConfig, recordUndo = true) => {
      if (recordUndo) {
        const snapshot = planRef.current;
        const targetClassId = classIdRef.current;
        setHistoryByClass((prevHist) => {
          const list = prevHist[targetClassId] || [];
          return {
            ...prevHist,
            [targetClassId]: [...list.slice(-(MAX_HISTORY - 1)), snapshot],
          };
        });
      }
      onUpdateClassRef.current((cls) => {
        const base =
          cls.seatingPlan && Array.isArray(cls.seatingPlan.desks)
            ? cls.seatingPlan
            : createInitialPlanFromClass(cls, classStudentIdsRef.current);
        const nextPlan = { ...updater(base), updatedAt: new Date().toISOString() };
        return {
          ...cls,
          seats: syncLegacySeats(nextPlan.desks),
          seatingPlan: nextPlan,
        };
      });
    },
    []
  );

  const handleUndo = useCallback(() => {
    if (history.length === 0) return;
    const previous = history[history.length - 1];
    setHistoryByClass((prev) => ({
      ...prev,
      [activeClass.id]: (prev[activeClass.id] || []).slice(0, -1),
    }));
    onUpdateClassRef.current((cls) => ({
      ...cls,
      seats: syncLegacySeats(previous.desks),
      seatingPlan: previous,
    }));
    setSelected(null);
    setEditingSeat(null);
    setSwapModeSource(null);
    flashStatus('Letzte Änderung rückgängig gemacht');
  }, [history, activeClass.id, flashStatus]);

  // Responsive canvas scaling
  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const update = () => {
      const availW = el.clientWidth - 20;
      const next = Math.max(0.38, Math.min(1.0, availW / ROOM_W));
      setScale(next);
    };
    update();
    const ro = new ResizeObserver(update);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  // Stable window pointer listeners for moving desks & room items
  useEffect(() => {
    const handleMove = (e: PointerEvent) => {
      const info = dragItemRef.current;
      if (!info) return;

      const rawDx = e.clientX - info.startClientX;
      const rawDy = e.clientY - info.startClientY;

      // 4px movement threshold prevents click jitter when just selecting a desk/item
      if (!info.moved && Math.hypot(rawDx, rawDy) < 4) return;
      info.moved = true;

      // Save undo snapshot exactly once when dragging begins
      if (!info.snapshotSaved) {
        info.snapshotSaved = true;
        const snapshot = planRef.current;
        const targetClassId = classIdRef.current;
        setHistoryByClass((prevHist) => {
          const list = prevHist[targetClassId] || [];
          return {
            ...prevHist,
            [targetClassId]: [...list.slice(-(MAX_HISTORY - 1)), snapshot],
          };
        });
      }

      // Invert delta in student view because the room stage is rotated 180°
      const sign = perspectiveRef.current === 'student' ? -1 : 1;
      const dx = (rawDx / scaleRef.current) * sign;
      const dy = (rawDy / scaleRef.current) * sign;
      const nx = snap(info.origX + dx, snapRef.current);
      const ny = snap(info.origY + dy, snapRef.current);
      const clamped = getClampedPosition(
        nx,
        ny,
        info.width,
        info.height,
        info.rotationDeg,
        info.kind === 'room' ? 4 : 8
      );

      if (info.kind === 'desk') {
        applyPlanUpdate(
          (prev) => ({
            ...prev,
            desks: prev.desks.map((d) =>
              d.id === info.id ? { ...d, x: clamped.x, y: clamped.y } : d
            ),
          }),
          false
        );
      } else {
        applyPlanUpdate(
          (prev) => ({
            ...prev,
            roomItems: prev.roomItems.map((ri) =>
              ri.id === info.id ? { ...ri, x: clamped.x, y: clamped.y } : ri
            ),
          }),
          false
        );
      }
    };

    const handleUp = () => {
      dragItemRef.current = null;
    };

    window.addEventListener('pointermove', handleMove);
    window.addEventListener('pointerup', handleUp);
    window.addEventListener('pointercancel', handleUp);
    return () => {
      window.removeEventListener('pointermove', handleMove);
      window.removeEventListener('pointerup', handleUp);
      window.removeEventListener('pointercancel', handleUp);
    };
  }, [applyPlanUpdate]);

  // Keyboard shortcuts (Escape, Delete, Arrow-key nudging, Ctrl+Z undo)
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const typing =
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'SELECT' ||
          target.isContentEditable);
      if (typing) return;

      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z') {
        if (history.length > 0) {
          e.preventDefault();
          handleUndo();
        }
        return;
      }

      if (e.key === 'Escape') {
        setSelected(null);
        setEditingSeat(null);
        setSwapModeSource(null);
        return;
      }

      if (!selected) return;

      if (e.key === 'Delete' || e.key === 'Backspace') {
        e.preventDefault();
        if (selected.kind === 'desk') {
          applyPlanUpdate((prev) => ({
            ...prev,
            desks: prev.desks.filter((d) => d.id !== selected.id),
          }));
        } else {
          applyPlanUpdate((prev) => ({
            ...prev,
            roomItems: prev.roomItems.filter((r) => r.id !== selected.id),
          }));
        }
        setSelected(null);
        setEditingSeat(null);
        setSwapModeSource(null);
        return;
      }

      if (['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown'].includes(e.key)) {
        e.preventDefault();
        const step = e.shiftKey ? 2 : 10;
        const sign = perspectiveRef.current === 'student' ? -1 : 1;
        const dx =
          e.key === 'ArrowLeft' ? -step * sign : e.key === 'ArrowRight' ? step * sign : 0;
        const dy = e.key === 'ArrowUp' ? -step * sign : e.key === 'ArrowDown' ? step * sign : 0;

        if (selected.kind === 'desk') {
          applyPlanUpdate(
            (prev) => ({
              ...prev,
              desks: prev.desks.map((d) => {
                if (d.id !== selected.id) return d;
                const pos = getClampedPosition(
                  d.x + dx,
                  d.y + dy,
                  d.width,
                  d.height,
                  d.rotationDeg || 0,
                  8
                );
                return { ...d, x: pos.x, y: pos.y };
              }),
            }),
            false
          );
        } else {
          applyPlanUpdate(
            (prev) => ({
              ...prev,
              roomItems: prev.roomItems.map((ri) => {
                if (ri.id !== selected.id) return ri;
                const pos = getClampedPosition(
                  ri.x + dx,
                  ri.y + dy,
                  ri.width,
                  ri.height,
                  ri.rotationDeg || 0,
                  4
                );
                return { ...ri, x: pos.x, y: pos.y };
              }),
            }),
            false
          );
        }
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [selected, history.length, handleUndo, applyPlanUpdate]);

  const applyPreset = (
    preset: 'singleRows' | 'doubleRows' | 'uShape' | 'groups4' | 'circle',
    label: string
  ) => {
    const seatedOrder: string[] = [];
    plan.desks.forEach((d) =>
      d.seatIds.forEach((id) => {
        if (id && studentById.has(id) && !seatedOrder.includes(id)) seatedOrder.push(id);
      })
    );
    const remaining = classStudents.map((s) => s.id).filter((id) => !seatedOrder.includes(id));
    const orderedIds = [...seatedOrder, ...remaining];
    const nextDesks = buildPresetDesks(preset, orderedIds);
    applyPlanUpdate((prev) => ({
      ...prev,
      presetName: label,
      desks: nextDesks,
      roomItems: prev.roomItems.length ? prev.roomItems : makeDefaultRoomItems(),
    }));
    setSelected(null);
    setEditingSeat(null);
    setSwapModeSource(null);
    flashStatus(`Aufstellung „${label}“ übernommen`);
  };

  const addDesk = (kind: SeatingDeskKind) => {
    const offset = (plan.desks.length % 6) * 20;
    const raw = makeDesk(kind, 380 + offset, 230 + offset);
    const pos = getClampedPosition(raw.x, raw.y, raw.width, raw.height, 0, 8);
    const desk = { ...raw, x: pos.x, y: pos.y };
    applyPlanUpdate((prev) => ({ ...prev, desks: [...prev.desks, desk] }));
    setSelected({ kind: 'desk', id: desk.id });
    setEditingSeat(null);
  };

  const addRoomItem = (kind: 'board' | 'door' | 'window') => {
    const ri: SeatingRoomItem = {
      id: uid('rm'),
      kind,
      label: kind === 'board' ? 'Smartboard' : kind === 'door' ? 'Tür' : 'Fenster',
      x: kind === 'door' ? 964 : kind === 'board' ? 320 : 8,
      y: kind === 'board' ? 12 : 220,
      width: kind === 'board' ? 360 : 24,
      height: kind === 'board' ? 34 : kind === 'door' ? 88 : 180,
      rotationDeg: 0,
    };
    applyPlanUpdate((prev) => ({ ...prev, roomItems: [...prev.roomItems, ri] }));
    setSelected({ kind: 'room', id: ri.id });
    setEditingSeat(null);
  };

  const duplicateSelected = () => {
    if (!selected) return;
    if (selected.kind === 'desk') {
      const orig = plan.desks.find((d) => d.id === selected.id);
      if (!orig) return;
      const pos = getClampedPosition(orig.x + 28, orig.y + 28, orig.width, orig.height, orig.rotationDeg || 0, 8);
      const copy: SeatingDesk = {
        ...orig,
        id: uid('dsk'),
        x: pos.x,
        y: pos.y,
        seatIds: orig.seatIds.map(() => null),
        seatNotes: orig.seatIds.map(() => undefined),
      };
      applyPlanUpdate((prev) => ({ ...prev, desks: [...prev.desks, copy] }));
      setSelected({ kind: 'desk', id: copy.id });
      flashStatus('Tisch dupliziert');
    } else {
      const orig = plan.roomItems.find((r) => r.id === selected.id);
      if (!orig) return;
      const pos = getClampedPosition(orig.x + 24, orig.y + 24, orig.width, orig.height, orig.rotationDeg || 0, 4);
      const copy: SeatingRoomItem = { ...orig, id: uid('rm'), x: pos.x, y: pos.y };
      applyPlanUpdate((prev) => ({ ...prev, roomItems: [...prev.roomItems, copy] }));
      setSelected({ kind: 'room', id: copy.id });
    }
  };

  const rotateSelected = (delta: number, absolute?: number) => {
    if (!selected) return;
    if (selected.kind === 'desk') {
      applyPlanUpdate((prev) => ({
        ...prev,
        desks: prev.desks.map((d) => {
          if (d.id !== selected.id) return d;
          const nextAngle =
            absolute !== undefined ? normalizeAngle(absolute) : normalizeAngle((d.rotationDeg || 0) + delta);
          const pos = getClampedPosition(d.x, d.y, d.width, d.height, nextAngle, 8);
          return { ...d, rotationDeg: nextAngle, x: pos.x, y: pos.y };
        }),
      }));
    } else {
      applyPlanUpdate((prev) => ({
        ...prev,
        roomItems: prev.roomItems.map((ri) => {
          if (ri.id !== selected.id) return ri;
          const nextAngle =
            absolute !== undefined ? normalizeAngle(absolute) : normalizeAngle((ri.rotationDeg || 0) + delta);
          const pos = getClampedPosition(ri.x, ri.y, ri.width, ri.height, nextAngle, 4);
          return { ...ri, rotationDeg: nextAngle, x: pos.x, y: pos.y };
        }),
      }));
    }
  };

  const resizeSelected = (dw: number, dh: number) => {
    if (!selected) return;
    if (selected.kind === 'desk') {
      applyPlanUpdate((prev) => ({
        ...prev,
        desks: prev.desks.map((d) => {
          if (d.id !== selected.id) return d;
          const minW = d.kind === 'single' ? 86 : d.kind === 'teacher' ? 100 : 156;
          const minH = d.kind === 'group4' ? 104 : 46;
          const nw = clamp(d.width + dw, minW, 500);
          const nh = clamp(d.height + dh, minH, 320);
          const pos = getClampedPosition(d.x, d.y, nw, nh, d.rotationDeg || 0, 8);
          return { ...d, width: nw, height: nh, x: pos.x, y: pos.y };
        }),
      }));
    } else {
      applyPlanUpdate((prev) => ({
        ...prev,
        roomItems: prev.roomItems.map((ri) => {
          if (ri.id !== selected.id) return ri;
          const nw = clamp(ri.width + dw, 20, 720);
          const nh = clamp(ri.height + dh, 20, 520);
          const pos = getClampedPosition(ri.x, ri.y, nw, nh, ri.rotationDeg || 0, 4);
          return { ...ri, width: nw, height: nh, x: pos.x, y: pos.y };
        }),
      }));
    }
  };

  const deleteSelected = () => {
    if (!selected) return;
    if (selected.kind === 'desk') {
      applyPlanUpdate((prev) => ({ ...prev, desks: prev.desks.filter((d) => d.id !== selected.id) }));
    } else {
      applyPlanUpdate((prev) => ({ ...prev, roomItems: prev.roomItems.filter((r) => r.id !== selected.id) }));
    }
    setSelected(null);
    setEditingSeat(null);
    setSwapModeSource(null);
  };

  const setDeskTint = (deskId: string, color: string) => {
    applyPlanUpdate((prev) => ({
      ...prev,
      desks: prev.desks.map((d) => (d.id === deskId ? { ...d, color: color || undefined } : d)),
    }));
  };

  const renameSelectedLabel = (label: string) => {
    if (!selected) return;
    if (selected.kind === 'desk') {
      applyPlanUpdate(
        (prev) => ({
          ...prev,
          desks: prev.desks.map((d) => (d.id === selected.id ? { ...d, label } : d)),
        }),
        false
      );
    } else {
      applyPlanUpdate(
        (prev) => ({
          ...prev,
          roomItems: prev.roomItems.map((r) => (r.id === selected.id ? { ...r, label } : r)),
        }),
        false
      );
    }
  };

  const assignStudentToSeat = (deskId: string, slotIdx: number, studentId: string | null) => {
    applyPlanUpdate((prev) => {
      const nextDesks = prev.desks.map((d) => ({ ...d, seatIds: [...d.seatIds] }));
      const target = nextDesks.find((d) => d.id === deskId);
      if (!target || slotIdx >= target.seatIds.length) return prev;

      const currentAtTarget = target.seatIds[slotIdx];
      if (currentAtTarget === studentId) return prev;

      if (studentId) {
        // Check if student sits elsewhere -> SWAP cleanly instead of leaving an unexpected empty seat
        let oldDesk: SeatingDesk | undefined;
        let oldSlot = -1;
        for (const d of nextDesks) {
          const found = d.seatIds.indexOf(studentId);
          if (found !== -1) {
            oldDesk = d;
            oldSlot = found;
            break;
          }
        }
        if (oldDesk && oldSlot !== -1) {
          oldDesk.seatIds[oldSlot] = currentAtTarget ?? null;
        }
      }

      target.seatIds[slotIdx] = studentId;
      return { ...prev, desks: nextDesks };
    });
  };

  const executeSeatSwap = (
    srcDeskId: string,
    srcSlotIdx: number,
    targetDeskId: string,
    targetSlotIdx: number
  ) => {
    if (srcDeskId === targetDeskId && srcSlotIdx === targetSlotIdx) return;
    applyPlanUpdate((prev) => {
      const nextDesks = prev.desks.map((d) => ({ ...d, seatIds: [...d.seatIds] }));
      const srcDesk = nextDesks.find((d) => d.id === srcDeskId);
      const targetDesk = nextDesks.find((d) => d.id === targetDeskId);
      if (!srcDesk || !targetDesk) return prev;
      if (srcSlotIdx >= srcDesk.seatIds.length || targetSlotIdx >= targetDesk.seatIds.length) {
        return prev;
      }
      const a = srcDesk.seatIds[srcSlotIdx];
      const b = targetDesk.seatIds[targetSlotIdx];
      srcDesk.seatIds[srcSlotIdx] = b;
      targetDesk.seatIds[targetSlotIdx] = a;
      return { ...prev, desks: nextDesks };
    });
  };

  const readDragPayload = (e: React.DragEvent): DragStudentPayload | null => {
    try {
      const raw = e.dataTransfer.getData(DRAG_DATA_KEY);
      if (raw) return JSON.parse(raw) as DragStudentPayload;
    } catch {
      // Fallback to ref
    }
    return dragStudentRef.current;
  };

  const handleSeatDrop = (e: React.DragEvent, targetDeskId: string, targetSlotIdx: number) => {
    e.preventDefault();
    e.stopPropagation();
    const payload = readDragPayload(e);
    setDropTarget(null);
    dragStudentRef.current = null;
    if (!payload) return;

    // Guard dropping onto exact same seat
    if (payload.fromDeskId === targetDeskId && payload.fromSlotIdx === targetSlotIdx) {
      return;
    }

    if (payload.fromDeskId !== undefined && payload.fromSlotIdx !== undefined) {
      executeSeatSwap(payload.fromDeskId, payload.fromSlotIdx, targetDeskId, targetSlotIdx);
    } else {
      assignStudentToSeat(targetDeskId, targetSlotIdx, payload.studentId);
    }
  };

  const handleSidebarDrop = (e: React.DragEvent) => {
    e.preventDefault();
    const payload = readDragPayload(e);
    setSidebarDropActive(false);
    setDropTarget(null);
    dragStudentRef.current = null;
    if (!payload || !payload.fromDeskId || payload.fromSlotIdx === undefined) return;
    assignStudentToSeat(payload.fromDeskId, payload.fromSlotIdx, null);
  };

  const setSeatNote = (deskId: string, slotIdx: number, note: string) => {
    applyPlanUpdate(
      (prev) => ({
        ...prev,
        desks: prev.desks.map((d) => {
          if (d.id !== deskId) return d;
          const nextNotes = [...(d.seatNotes || d.seatIds.map(() => undefined))];
          nextNotes[slotIdx] = note.trim() ? note : undefined;
          return { ...d, seatNotes: nextNotes };
        }),
      }),
      false
    );
  };

  const shuffleStudents = () => {
    if (classStudents.length === 0) return;
    const shuffled = [...classStudents].sort(() => Math.random() - 0.5).map((s) => s.id);
    let idx = 0;
    applyPlanUpdate((prev) => ({
      ...prev,
      desks: prev.desks.map((d) => {
        if (d.kind === 'teacher') return d;
        return {
          ...d,
          seatIds: d.seatIds.map(() => (idx < shuffled.length ? shuffled[idx++] : null)),
        };
      }),
    }));
    const leftover = Math.max(0, classStudents.length - totalSeats);
    flashStatus(
      leftover > 0
        ? `Gemischt – ${leftover} Schüler ohne freien Platz`
        : 'Alle Schüler zufällig verteilt'
    );
  };

  const sortAlphabetically = (by: 'first' | 'last') => {
    if (classStudents.length === 0) return;
    const sorted = [...classStudents]
      .sort((a, b) =>
        by === 'first'
          ? a.firstName.localeCompare(b.firstName, 'de')
          : a.lastName.localeCompare(b.lastName, 'de')
      )
      .map((s) => s.id);
    let idx = 0;
    applyPlanUpdate((prev) => ({
      ...prev,
      desks: prev.desks.map((d) => {
        if (d.kind === 'teacher') return d;
        return {
          ...d,
          seatIds: d.seatIds.map(() => (idx < sorted.length ? sorted[idx++] : null)),
        };
      }),
    }));
    flashStatus(by === 'first' ? 'Alphabetisch nach Vorname sortiert' : 'Alphabetisch nach Nachname sortiert');
  };

  const clearAllSeats = () => {
    if (seatedIds.size === 0) return;
    pushHistory(plan);
    applyPlanUpdate(
      (prev) => ({
        ...prev,
        desks: prev.desks.map((d) =>
          d.kind === 'teacher' ? d : { ...d, seatIds: d.seatIds.map(() => null) }
        ),
      }),
      false
    );
    setEditingSeat(null);
    setSwapModeSource(null);
    flashStatus('Alle Plätze geleert (Rückgängig verfügbar)');
  };

  const handlePrintA4 = () => {
    setSelected(null);
    setEditingSeat(null);
    setSwapModeSource(null);
    setIsPrinting(true);
    document.body.classList.add('printing-custom-job');
    const styleEl = document.createElement('style');
    styleEl.setAttribute('data-seating-print', '1');
    styleEl.textContent = `@page { size: A4 landscape; margin: 10mm; }`;
    document.head.appendChild(styleEl);

    window.setTimeout(() => {
      window.print();
      window.setTimeout(() => {
        document.body.classList.remove('printing-custom-job');
        styleEl.remove();
        setIsPrinting(false);
      }, 250);
    }, 140);
  };

  const handleExportPdf = async () => {
    setSelected(null);
    setEditingSeat(null);
    setSwapModeSource(null);
    if (!exportRef.current || isExporting) return;
    setIsExporting(true);
    try {
      await exportElementsToPdf(
        [exportRef.current],
        `Sitzplan_${activeClass.name}`,
        'landscape',
        'a4',
        { marginMm: 8 }
      );
      flashStatus('Sitzplan als PDF gespeichert');
    } finally {
      setIsExporting(false);
    }
  };

  const handleSeatClick = (e: React.MouseEvent, deskId: string, slotIdx: number) => {
    e.stopPropagation();
    if (swapModeSource) {
      if (swapModeSource.deskId === deskId && swapModeSource.slotIdx === slotIdx) {
        setSwapModeSource(null);
        return;
      }
      executeSeatSwap(swapModeSource.deskId, swapModeSource.slotIdx, deskId, slotIdx);
      setSwapModeSource(null);
      setEditingSeat(null);
      flashStatus('Plätze getauscht');
      return;
    }
    setEditingSeat({ deskId, slotIdx });
    setSelected({ kind: 'desk', id: deskId });
  };

  const formatStudentLabel = (stu: Student): { primary: string; secondary?: string } => {
    if (plan.showLastNames) {
      return { primary: stu.firstName, secondary: stu.lastName };
    }
    return { primary: stu.firstName };
  };

  const renderSeatSlot = (desk: SeatingDesk, slotIdx: number, interactive: boolean) => {
    const stuId = desk.seatIds[slotIdx];
    const stu = stuId ? studentById.get(stuId) : undefined;
    const seatNo = seatNumberMap.get(`${desk.id}:${slotIdx}`);
    const note = desk.seatNotes?.[slotIdx];
    const targetKey = `${desk.id}:${slotIdx}`;
    const isDrop = dropTarget === targetKey;
    const isSwapSrc =
      interactive &&
      swapModeSource?.deskId === desk.id &&
      swapModeSource?.slotIdx === slotIdx;
    const isEditingThis =
      interactive &&
      editingSeat?.deskId === desk.id &&
      editingSeat?.slotIdx === slotIdx;

    let bg = '#ffffff';
    let border = '#cbd5e1';
    let text = '#0f172a';
    if (stu) {
      if (plan.colorMode === 'level') {
        const lc = LEVEL_COLORS[stu.learningLevel];
        bg = lc.bg;
        border = lc.border;
        text = lc.text;
      } else if (plan.colorMode === 'print') {
        bg = '#ffffff';
        border = '#334155';
        text = '#0f172a';
      } else {
        bg = desk.color || '#eff6ff';
        border = desk.color ? '#64748b' : '#3b82f6';
        text = desk.color ? '#0f172a' : '#1e3a8a';
      }
    } else if (plan.colorMode === 'print') {
      bg = '#f8fafc';
      border = '#94a3b8';
    } else if (desk.color) {
      bg = '#ffffff';
      border = '#94a3b8';
    }

    // Counter-rotate seat text cleanly so names stay upright in both student perspective & rotated desks
    const counterDeg = (plan.perspective === 'student' ? 180 : 0) - (desk.rotationDeg || 0);
    const label = stu ? formatStudentLabel(stu) : null;

    return (
      <div
        key={slotIdx}
        draggable={interactive && Boolean(stu)}
        onPointerDown={(e) => {
          // CRITICAL: stop desk dragging when clicking or dragging a student slot
          if (interactive) e.stopPropagation();
        }}
        onDragStart={(e) => {
          if (!interactive || !stu) return;
          e.stopPropagation();
          const payload: DragStudentPayload = {
            studentId: stu.id,
            fromDeskId: desk.id,
            fromSlotIdx: slotIdx,
          };
          dragStudentRef.current = payload;
          e.dataTransfer.effectAllowed = 'move';
          try {
            e.dataTransfer.setData(DRAG_DATA_KEY, JSON.stringify(payload));
            e.dataTransfer.setData('text/plain', `${stu.firstName} ${stu.lastName}`);
          } catch {
            // Fallback already in ref
          }
        }}
        onDragEnd={() => {
          dragStudentRef.current = null;
          setDropTarget(null);
          setSidebarDropActive(false);
        }}
        onDragOver={(e) => {
          if (!interactive) return;
          e.preventDefault();
          e.stopPropagation();
          if (dropTarget !== targetKey) setDropTarget(targetKey);
        }}
        onDragLeave={(e) => {
          // Only clear highlight when actually leaving the slot, not entering a child span
          if (!e.currentTarget.contains(e.relatedTarget as Node | null)) {
            if (dropTarget === targetKey) setDropTarget(null);
          }
        }}
        onDrop={(e) => interactive && handleSeatDrop(e, desk.id, slotIdx)}
        onClick={(e) => interactive && handleSeatClick(e, desk.id, slotIdx)}
        style={{
          backgroundColor: isDrop ? '#bfdbfe' : bg,
          borderColor: isSwapSrc ? '#d97706' : isDrop ? '#0071e3' : isEditingThis ? '#0071e3' : border,
          color: text,
        }}
        className={`relative flex h-full min-h-[38px] flex-1 flex-col items-center justify-center overflow-hidden rounded-lg border px-1.5 py-0.5 text-center transition-colors ${
          interactive ? (stu ? 'cursor-grab active:cursor-grabbing hover:brightness-95' : 'cursor-pointer hover:bg-sky-50') : ''
        } ${isDrop ? 'ring-2 ring-[var(--accent)]' : ''} ${
          isSwapSrc ? 'ring-2 ring-amber-500 animate-pulse' : ''
        } ${isEditingThis && !isSwapSrc ? 'ring-2 ring-[var(--accent)]' : ''}`}
      >
        {plan.showSeatNumbers && seatNo && (
          <span className="pointer-events-none absolute left-1 top-0.5 font-mono text-[8px] opacity-55">
            {seatNo}
          </span>
        )}
        <div
          style={{
            transform: counterDeg !== 0 ? `rotate(${counterDeg}deg)` : undefined,
          }}
          className="pointer-events-none flex max-w-full flex-col items-center justify-center leading-tight"
        >
          {stu && label ? (
            <>
              <span className="max-w-[92px] truncate text-[11px] font-semibold">
                {label.primary}
              </span>
              {label.secondary && (
                <span className="max-w-[92px] truncate text-[9.5px] opacity-80">
                  {label.secondary}
                </span>
              )}
              {plan.showLevelBadge && (
                <span className="mt-0.5 rounded bg-white/85 px-1 text-[7.5px] font-bold uppercase tracking-wide text-slate-700">
                  {LEVEL_COLORS[stu.learningLevel].short}
                </span>
              )}
              {note && (
                <span className="mt-0.5 max-w-[90px] truncate text-[7.5px] italic opacity-75">
                  {note}
                </span>
              )}
            </>
          ) : (
            <span className="text-[10px] text-slate-400">Frei</span>
          )}
        </div>
      </div>
    );
  };

  const renderRoomStage = (interactive: boolean) => (
    <div
      onClick={() => {
        if (interactive) {
          setSelected(null);
          setEditingSeat(null);
          setSwapModeSource(null);
        }
      }}
      style={{
        width: ROOM_W,
        height: ROOM_H,
        transform: plan.perspective === 'student' ? 'rotate(180deg)' : undefined,
        backgroundImage:
          interactive && plan.snapToGrid
            ? 'radial-gradient(rgba(100,116,139,0.28) 1px, transparent 1px)'
            : undefined,
        backgroundSize:
          interactive && plan.snapToGrid ? `${GRID_STEP}px ${GRID_STEP}px` : undefined,
      }}
      className={`relative shrink-0 overflow-hidden rounded-2xl border-2 shadow-xs ${
        plan.colorMode === 'print'
          ? 'border-slate-800 bg-white'
          : 'border-slate-300 bg-slate-50'
      }`}
    >
      {/* Room structural items */}
      {plan.roomItems.map((ri) => {
        const isSel = interactive && selected?.kind === 'room' && selected.id === ri.id;
        const colors =
          ri.kind === 'board'
            ? 'border-emerald-900 bg-emerald-800 text-amber-50'
            : ri.kind === 'window'
            ? 'border-sky-400 bg-sky-100 text-sky-900'
            : 'border-amber-600 bg-amber-100 text-amber-900';

        const isVertical = ri.height > ri.width;
        const counterDeg = (plan.perspective === 'student' ? 180 : 0) - (ri.rotationDeg || 0);

        return (
          <div
            key={ri.id}
            onPointerDown={(e) => {
              if (!interactive) return;
              e.stopPropagation();
              setSelected({ kind: 'room', id: ri.id });
              setEditingSeat(null);
              dragItemRef.current = {
                kind: 'room',
                id: ri.id,
                startClientX: e.clientX,
                startClientY: e.clientY,
                origX: ri.x,
                origY: ri.y,
                width: ri.width,
                height: ri.height,
                rotationDeg: ri.rotationDeg || 0,
                moved: false,
                snapshotSaved: false,
              };
            }}
            style={{
              left: ri.x,
              top: ri.y,
              width: ri.width,
              height: ri.height,
              transform: `rotate(${ri.rotationDeg || 0}deg)`,
            }}
            className={`absolute flex select-none items-center justify-center rounded-lg border-2 text-[10px] font-bold uppercase tracking-wider shadow-xs ${colors} ${
              interactive ? 'cursor-move' : ''
            } ${isSel ? 'z-30 ring-2 ring-[var(--accent)] ring-offset-1' : 'z-10'}`}
          >
            <span
              style={{
                writingMode: isVertical ? 'vertical-rl' : undefined,
                transform: counterDeg !== 0 ? `rotate(${counterDeg}deg)` : undefined,
              }}
              className="pointer-events-none whitespace-nowrap px-1"
            >
              {ri.label}
            </span>
          </div>
        );
      })}

      {/* Desks */}
      {plan.desks.map((desk) => {
        const isSel = interactive && selected?.kind === 'desk' && selected.id === desk.id;
        const isTeacher = desk.kind === 'teacher';
        const counterDeg = (plan.perspective === 'student' ? 180 : 0) - (desk.rotationDeg || 0);

        const startDeskDrag = (e: React.PointerEvent) => {
          if (!interactive) return;
          e.stopPropagation();
          setSelected({ kind: 'desk', id: desk.id });
          if (isTeacher) setEditingSeat(null);
          dragItemRef.current = {
            kind: 'desk',
            id: desk.id,
            startClientX: e.clientX,
            startClientY: e.clientY,
            origX: desk.x,
            origY: desk.y,
            width: desk.width,
            height: desk.height,
            rotationDeg: desk.rotationDeg || 0,
            moved: false,
            snapshotSaved: false,
          };
        };

        return (
          <div
            key={desk.id}
            onPointerDown={startDeskDrag}
            style={{
              left: desk.x,
              top: desk.y,
              width: desk.width,
              height: desk.height,
              transform: `rotate(${desk.rotationDeg || 0}deg)`,
            }}
            className={`absolute flex select-none flex-col rounded-xl border-2 shadow-sm transition-shadow ${
              isTeacher
                ? 'items-center justify-center border-amber-700 bg-amber-100 px-2 text-amber-950'
                : plan.colorMode === 'print'
                ? 'border-slate-700 bg-slate-100 p-1'
                : 'border-slate-300 bg-slate-200/90 p-1'
            } ${interactive ? 'cursor-move' : ''} ${
              isSel ? 'z-30 ring-2 ring-[var(--accent)] ring-offset-1' : 'z-20'
            }`}
          >
            {isTeacher ? (
              <span
                style={{
                  transform: counterDeg !== 0 ? `rotate(${counterDeg}deg)` : undefined,
                }}
                className="pointer-events-none text-xs font-bold tracking-wide"
              >
                {desk.label || 'Lehrerpult'}
              </span>
            ) : (
              <>
                {/* Dedicated slim drag grip strip so users can ALWAYS grab & move desks without colliding with student drag */}
                {interactive && (
                  <div
                    onPointerDown={startDeskDrag}
                    title="Tisch hier anfassen & verschieben"
                    className="mb-0.5 flex h-3 w-full shrink-0 cursor-move items-center justify-center rounded text-slate-400 hover:bg-slate-300/70 hover:text-slate-700"
                  >
                    <GripHorizontal className="h-3 w-3" />
                  </div>
                )}

                {desk.kind === 'group4' ? (
                  <div className="grid min-h-0 w-full flex-1 grid-cols-2 grid-rows-2 gap-1">
                    {[0, 1, 2, 3].map((slotIdx) => renderSeatSlot(desk, slotIdx, interactive))}
                  </div>
                ) : (
                  <div className="flex min-h-0 w-full flex-1 gap-1">
                    {desk.seatIds.map((_, slotIdx) => renderSeatSlot(desk, slotIdx, interactive))}
                  </div>
                )}
              </>
            )}
          </div>
        );
      })}
    </div>
  );

  const selectedDesk =
    selected?.kind === 'desk' ? plan.desks.find((d) => d.id === selected.id) : null;
  const selectedRoomItem =
    selected?.kind === 'room' ? plan.roomItems.find((r) => r.id === selected.id) : null;
  const editingDesk = editingSeat ? plan.desks.find((d) => d.id === editingSeat.deskId) : null;

  const printSheetMarkup = (
    <div
      style={{
        width: PRINT_SHEET_W_PX,
        height: PRINT_SHEET_H_PX,
        padding: '18px 24px',
        boxSizing: 'border-box',
        backgroundColor: '#ffffff',
        color: '#0f172a',
      }}
      className="flex flex-col justify-between overflow-hidden"
    >
      <div className="flex shrink-0 items-end justify-between border-b-2 border-slate-800 pb-2">
        <div>
          <div className="text-[10px] font-semibold uppercase tracking-widest text-slate-500">
            Sitzplan · {activeClass.subject} · {activeClass.room || 'Klassenraum'}
          </div>
          <h1 className="font-display text-2xl font-bold leading-tight text-slate-900">
            Klasse {activeClass.name}
          </h1>
        </div>
        <div className="text-right text-[11px] text-slate-600">
          <div>
            Perspektive:{' '}
            <strong>{plan.perspective === 'teacher' ? 'Lehrersicht' : 'Schülersicht'}</strong>
          </div>
          <div>
            {teacherName ? `${teacherName} · ` : ''}Stand: {new Date().toLocaleDateString('de-DE')}
          </div>
        </div>
      </div>

      {/* Centered exact-scaled room stage so border + all desks fit with generous breathing room */}
      <div className="flex flex-1 items-center justify-center py-2">
        <div
          style={{
            width: Math.round(ROOM_W * PRINT_ROOM_SCALE),
            height: Math.round(ROOM_H * PRINT_ROOM_SCALE),
          }}
          className="relative shrink-0"
        >
          <div
            style={{
              width: ROOM_W,
              height: ROOM_H,
              transform: `scale(${PRINT_ROOM_SCALE})`,
              transformOrigin: 'top left',
            }}
          >
            {renderRoomStage(false)}
          </div>
        </div>
      </div>

      <div className="flex shrink-0 items-center justify-between border-t border-slate-300 pt-1.5 text-[10px] text-slate-600">
        <div>
          {plan.colorMode === 'level' ? (
            <div className="flex items-center gap-3">
              {Object.entries(LEVEL_COLORS).map(([label, lc]) => (
                <span key={label} className="inline-flex items-center gap-1">
                  <span
                    className="inline-block h-2.5 w-2.5 rounded-sm border"
                    style={{ backgroundColor: lc.bg, borderColor: lc.border }}
                  />
                  {label}
                </span>
              ))}
            </div>
          ) : (
            <span>
              {plan.note ||
                `Belegt: ${seatedIds.size} von ${classStudents.length} Schülern (${totalSeats} Plätze)`}
            </span>
          )}
        </div>
        <span>Teacher Studio</span>
      </div>
    </div>
  );

  return (
    <div className="mx-auto max-w-[1380px] space-y-3.5">
      {/* Top Toolbar: Presets + Actions + Print/PDF */}
      <div className="no-print flex flex-wrap items-center justify-between gap-2.5 rounded-2xl border border-slate-200 bg-white p-3 dark:border-slate-800 dark:bg-[#141720]">
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="mr-1 text-[11px] font-semibold uppercase tracking-wide text-slate-400">
            Aufstellung:
          </span>
          {[
            { id: 'singleRows' as const, label: 'Reihen (Einzel)' },
            { id: 'doubleRows' as const, label: 'Reihen (Doppel)' },
            { id: 'uShape' as const, label: 'U-Form' },
            { id: 'groups4' as const, label: 'Gruppen (4er)' },
            { id: 'circle' as const, label: 'Halbkreis' },
          ].map((p) => (
            <button
              key={p.id}
              onClick={() => applyPreset(p.id, p.label)}
              className={`rounded-xl border px-2.5 py-1.5 text-xs font-medium transition-colors ${
                plan.presetName === p.label
                  ? 'border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent)]'
                  : 'border-slate-200 text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800'
              }`}
            >
              {p.label}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          <button
            onClick={handleUndo}
            disabled={history.length === 0}
            className="flex items-center gap-1 rounded-xl border border-slate-200 px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40 dark:border-slate-700 dark:text-slate-200"
            title="Rückgängig (Strg+Z)"
          >
            <Undo2 className="h-3.5 w-3.5" /> Zurück
          </button>
          <button
            onClick={shuffleStudents}
            className="flex items-center gap-1.5 rounded-xl border border-slate-200 px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:border-[var(--accent)] hover:text-[var(--accent)] dark:border-slate-700 dark:text-slate-200"
            title="Alle Schüler der Klasse zufällig mischen"
          >
            <Shuffle className="h-3.5 w-3.5" /> Mischen
          </button>
          <button
            onClick={() => sortAlphabetically('first')}
            className="flex items-center gap-1 rounded-xl border border-slate-200 px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200"
            title="Alphabetisch nach Vorname setzen"
          >
            <SortAsc className="h-3.5 w-3.5" /> Vorname
          </button>
          <button
            onClick={() => sortAlphabetically('last')}
            className="flex items-center gap-1 rounded-xl border border-slate-200 px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200"
            title="Alphabetisch nach Nachname setzen"
          >
            Nachname
          </button>
          <button
            onClick={clearAllSeats}
            disabled={seatedIds.size === 0}
            className="flex items-center gap-1 rounded-xl border border-slate-200 px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:border-red-400 hover:text-red-600 disabled:opacity-40 dark:border-slate-700 dark:text-slate-200"
            title="Alle Plätze leeren (Tischaufstellung bleibt erhalten)"
          >
            <Eraser className="h-3.5 w-3.5" /> Leeren
          </button>
          <button
            onClick={handlePrintA4}
            className="flex items-center gap-1.5 rounded-xl border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-700 hover:border-[var(--accent)] hover:text-[var(--accent)] dark:border-slate-700 dark:text-slate-200"
          >
            <Printer className="h-3.5 w-3.5" /> Drucken (A4)
          </button>
          <button
            onClick={handleExportPdf}
            disabled={isExporting}
            className="flex items-center gap-1.5 rounded-xl bg-[var(--accent)] px-3.5 py-1.5 text-xs font-semibold text-white hover:opacity-90 disabled:opacity-50"
          >
            <Download className="h-3.5 w-3.5" /> {isExporting ? 'Exportiert…' : 'Als PDF'}
          </button>
        </div>
      </div>

      {/* Secondary Controls: Add Desks + Design + Perspective */}
      <div className="no-print flex flex-wrap items-center justify-between gap-2.5 rounded-2xl border border-slate-200 bg-white px-3.5 py-2.5 text-xs dark:border-slate-800 dark:bg-[#141720]">
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="mr-1 text-[11px] font-semibold uppercase tracking-wide text-slate-400">
            Hinzufügen:
          </span>
          <button
            onClick={() => addDesk('single')}
            className="inline-flex items-center gap-1 rounded-lg bg-slate-100 px-2.5 py-1 font-medium text-slate-700 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-200"
          >
            <Plus className="h-3 w-3" /> Einzeltisch
          </button>
          <button
            onClick={() => addDesk('double')}
            className="inline-flex items-center gap-1 rounded-lg bg-slate-100 px-2.5 py-1 font-medium text-slate-700 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-200"
          >
            <Plus className="h-3 w-3" /> Doppeltisch
          </button>
          <button
            onClick={() => addDesk('group4')}
            className="inline-flex items-center gap-1 rounded-lg bg-slate-100 px-2.5 py-1 font-medium text-slate-700 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-200"
          >
            <Plus className="h-3 w-3" /> 4er-Gruppe
          </button>
          <button
            onClick={() => addDesk('teacher')}
            className="inline-flex items-center gap-1 rounded-lg bg-slate-100 px-2.5 py-1 font-medium text-slate-700 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-200"
          >
            <Plus className="h-3 w-3" /> Lehrerpult
          </button>
          <button
            onClick={() => addRoomItem('board')}
            className="inline-flex items-center gap-1 rounded-lg border border-dashed border-slate-300 px-2 py-1 text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300"
          >
            + Tafel
          </button>
          <button
            onClick={() => addRoomItem('door')}
            className="inline-flex items-center gap-1 rounded-lg border border-dashed border-slate-300 px-2 py-1 text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300"
          >
            + Tür
          </button>
          <button
            onClick={() => addRoomItem('window')}
            className="inline-flex items-center gap-1 rounded-lg border border-dashed border-slate-300 px-2 py-1 text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300"
          >
            + Fenster
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <select
            value={plan.colorMode}
            onChange={(e) =>
              applyPlanUpdate((prev) => ({
                ...prev,
                colorMode: e.target.value as SeatingPlanConfig['colorMode'],
              }))
            }
            className="rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-xs font-medium dark:border-slate-700 dark:bg-slate-900"
          >
            <option value="standard">Farbe: Standard</option>
            <option value="level">Farbe: Nach Lernniveau</option>
            <option value="print">Farbe: Druckfreundlich (S/W)</option>
          </select>

          <button
            onClick={() =>
              applyPlanUpdate((prev) => ({
                ...prev,
                perspective: prev.perspective === 'teacher' ? 'student' : 'teacher',
              }))
            }
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-2.5 py-1 font-medium text-slate-700 hover:border-[var(--accent)] hover:text-[var(--accent)] dark:border-slate-700 dark:text-slate-200"
          >
            <Eye className="h-3.5 w-3.5" />
            {plan.perspective === 'teacher' ? 'Lehrersicht' : 'Schülersicht'}
          </button>

          <button
            onClick={() => applyPlanUpdate((prev) => ({ ...prev, snapToGrid: !prev.snapToGrid }))}
            className={`inline-flex items-center gap-1 rounded-lg border px-2 py-1 font-medium ${
              plan.snapToGrid
                ? 'border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent)]'
                : 'border-slate-200 text-slate-600 dark:border-slate-700 dark:text-slate-300'
            }`}
            title="Am Raster ausrichten"
          >
            <Grid className="h-3.5 w-3.5" /> Raster
          </button>

          <label className="flex cursor-pointer items-center gap-1 text-slate-600 dark:text-slate-300">
            <input
              type="checkbox"
              checked={plan.showLastNames}
              onChange={(e) =>
                applyPlanUpdate((prev) => ({ ...prev, showLastNames: e.target.checked }))
              }
              className="rounded accent-[var(--accent)]"
            />
            Nachname
          </label>
          <label className="flex cursor-pointer items-center gap-1 text-slate-600 dark:text-slate-300">
            <input
              type="checkbox"
              checked={plan.showSeatNumbers}
              onChange={(e) =>
                applyPlanUpdate((prev) => ({ ...prev, showSeatNumbers: e.target.checked }))
              }
              className="rounded accent-[var(--accent)]"
            />
            Nr.
          </label>
          <label className="flex cursor-pointer items-center gap-1 text-slate-600 dark:text-slate-300">
            <input
              type="checkbox"
              checked={plan.showLevelBadge}
              onChange={(e) =>
                applyPlanUpdate((prev) => ({ ...prev, showLevelBadge: e.target.checked }))
              }
              className="rounded accent-[var(--accent)]"
            />
            Niveau
          </label>
        </div>
      </div>

      {/* Selected Element Contextual Bar (Rotation, Size, Label, Tint, Duplicate, Delete) */}
      {(selectedDesk || selectedRoomItem) && (
        <div className="no-print flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-xs dark:border-slate-700 dark:bg-slate-900/70">
          <div className="flex flex-wrap items-center gap-2">
            <span className="font-semibold text-slate-800 dark:text-slate-100">
              {selectedDesk
                ? selectedDesk.kind === 'teacher'
                  ? 'Lehrerpult'
                  : selectedDesk.kind === 'double'
                  ? 'Doppeltisch'
                  : selectedDesk.kind === 'group4'
                  ? '4er-Gruppe'
                  : 'Einzeltisch'
                : 'Raumelement'}
            </span>

            {(selectedRoomItem || selectedDesk?.kind === 'teacher') && (
              <input
                value={(selectedRoomItem?.label ?? selectedDesk?.label) || ''}
                onChange={(e) => renameSelectedLabel(e.target.value)}
                placeholder="Bezeichnung…"
                className="w-40 rounded-lg border border-slate-300 bg-white px-2 py-1 text-xs dark:border-slate-700 dark:bg-slate-800"
              />
            )}

            <div className="flex items-center gap-1 border-l border-slate-300 pl-2 dark:border-slate-700">
              <button
                onClick={() => rotateSelected(-45)}
                className="rounded-lg border border-slate-200 bg-white p-1 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800"
                title="45° links drehen"
              >
                <RotateCcw className="h-3.5 w-3.5" />
              </button>
              <button
                onClick={() => rotateSelected(0, 0)}
                className="min-w-[40px] rounded-lg border border-slate-200 bg-white px-1.5 py-0.5 text-center font-mono text-[11px] hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800"
                title="Drehung auf 0° zurücksetzen"
              >
                {normalizeAngle(
                  (selectedDesk?.rotationDeg ?? selectedRoomItem?.rotationDeg) || 0
                )}
                °
              </button>
              <button
                onClick={() => rotateSelected(45)}
                className="rounded-lg border border-slate-200 bg-white p-1 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800"
                title="45° rechts drehen"
              >
                <RotateCw className="h-3.5 w-3.5" />
              </button>
            </div>

            <div className="flex items-center gap-1 border-l border-slate-300 pl-2 dark:border-slate-700">
              <span className="text-[11px] text-slate-500">B:</span>
              <button
                onClick={() => resizeSelected(-16, 0)}
                className="rounded border border-slate-200 bg-white p-0.5 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800"
                title="Schmaler"
              >
                <Minus className="h-3 w-3" />
              </button>
              <button
                onClick={() => resizeSelected(16, 0)}
                className="rounded border border-slate-200 bg-white p-0.5 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800"
                title="Breiter"
              >
                <Plus className="h-3 w-3" />
              </button>
              <span className="ml-1 text-[11px] text-slate-500">H:</span>
              <button
                onClick={() => resizeSelected(0, -12)}
                className="rounded border border-slate-200 bg-white p-0.5 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800"
                title="Niedriger"
              >
                <Minus className="h-3 w-3" />
              </button>
              <button
                onClick={() => resizeSelected(0, 12)}
                className="rounded border border-slate-200 bg-white p-0.5 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800"
                title="Höher"
              >
                <Plus className="h-3 w-3" />
              </button>
            </div>

            {selectedDesk && selectedDesk.kind !== 'teacher' && (
              <div className="flex items-center gap-1 border-l border-slate-300 pl-2 dark:border-slate-700">
                <span className="text-[11px] text-slate-500">Farbe:</span>
                {DESK_TINTS.map((t) => (
                  <button
                    key={t.label}
                    onClick={() => setDeskTint(selectedDesk.id, t.value)}
                    title={t.label}
                    style={{ backgroundColor: t.value || '#eff6ff' }}
                    className={`h-4 w-4 rounded-full border ${
                      (selectedDesk.color || '') === t.value
                        ? 'border-slate-900 ring-1 ring-slate-900'
                        : 'border-slate-300'
                    }`}
                  />
                ))}
              </div>
            )}
          </div>

          <div className="flex items-center gap-1.5">
            <button
              onClick={duplicateSelected}
              className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1 font-medium text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
            >
              <Copy className="h-3 w-3" /> Duplizieren
            </button>
            <button
              onClick={deleteSelected}
              className="inline-flex items-center gap-1 rounded-lg border border-red-200 bg-white px-2.5 py-1 font-medium text-red-600 hover:bg-red-50 dark:border-red-900/50 dark:bg-slate-800"
            >
              <Trash2 className="h-3 w-3" /> Löschen
            </button>
          </div>
        </div>
      )}

      {/* Main Workspace: Student Pool + Room Canvas */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-[248px_1fr]">
        {/* Left Unassigned Student Sidebar */}
        <aside className="no-print flex flex-col rounded-2xl border border-slate-200 bg-white p-3.5 dark:border-slate-800 dark:bg-[#141720]">
          <div className="mb-2 flex items-center justify-between">
            <span className="flex items-center gap-1.5 text-xs font-semibold text-slate-900 dark:text-white">
              <Users className="h-3.5 w-3.5 text-[var(--accent)]" />
              Ohne Platz ({unassignedStudents.length})
            </span>
            <span className="font-mono-tabular text-[11px] text-slate-500">
              {seatedIds.size}/{totalSeats}
            </span>
          </div>

          {classStudents.length > totalSeats && (
            <div className="mb-2 flex items-start gap-1.5 rounded-xl border border-amber-300 bg-amber-50 p-2 text-[11px] text-amber-900 dark:border-amber-800 dark:bg-amber-950/40 dark:text-amber-200">
              <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
              <span>
                Zu wenig Plätze ({totalSeats}) für {classStudents.length} Schüler – füge weitere Tische hinzu.
              </span>
            </div>
          )}

          <p className="mb-2.5 text-[11px] leading-snug text-slate-500">
            Schüler auf einen Platz ziehen oder hier ablegen zum Freigeben.
          </p>

          <div
            onDragOver={(e) => {
              e.preventDefault();
              setSidebarDropActive(true);
            }}
            onDragLeave={(e) => {
              if (!e.currentTarget.contains(e.relatedTarget as Node | null)) {
                setSidebarDropActive(false);
              }
            }}
            onDrop={handleSidebarDrop}
            className={`flex-1 space-y-1.5 overflow-y-auto rounded-xl p-1 max-h-[430px] transition-colors ${
              sidebarDropActive
                ? 'bg-[var(--accent-soft)] ring-2 ring-dashed ring-[var(--accent)]'
                : ''
            }`}
          >
            {classStudents.length === 0 ? (
              <div className="rounded-xl border border-dashed border-slate-200 p-3 text-center text-[11px] text-slate-500 dark:border-slate-700">
                Lege zuerst Schüler in der Klassenliste an.
              </div>
            ) : unassignedStudents.length === 0 ? (
              <div className="rounded-xl border border-dashed border-emerald-200 bg-emerald-50/60 p-3 text-center text-[11px] font-medium text-emerald-700 dark:border-emerald-900/50 dark:bg-emerald-950/30 dark:text-emerald-300">
                Alle Schüler sind einem Platz zugewiesen.
              </div>
            ) : (
              unassignedStudents.map((stu) => {
                const lc = LEVEL_COLORS[stu.learningLevel];
                return (
                  <div
                    key={stu.id}
                    draggable
                    onDragStart={(e) => {
                      const payload: DragStudentPayload = { studentId: stu.id };
                      dragStudentRef.current = payload;
                      e.dataTransfer.effectAllowed = 'move';
                      try {
                        e.dataTransfer.setData(DRAG_DATA_KEY, JSON.stringify(payload));
                        e.dataTransfer.setData('text/plain', `${stu.firstName} ${stu.lastName}`);
                      } catch {
                        // Ref fallback
                      }
                    }}
                    onDragEnd={() => {
                      dragStudentRef.current = null;
                      setDropTarget(null);
                      setSidebarDropActive(false);
                    }}
                    className="flex cursor-grab items-center justify-between gap-2 rounded-xl border border-slate-200 bg-slate-50 px-2.5 py-2 text-xs font-medium text-slate-800 hover:border-[var(--accent)] hover:bg-[var(--accent-soft)] active:cursor-grabbing dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
                  >
                    <span className="flex items-center gap-1.5 truncate">
                      <User className="h-3.5 w-3.5 shrink-0 text-slate-400" />
                      <span className="truncate">
                        {stu.firstName} {stu.lastName}
                      </span>
                    </span>
                    {plan.colorMode === 'level' && (
                      <span
                        className="shrink-0 rounded px-1.5 py-0.5 text-[9px] font-bold"
                        style={{ backgroundColor: lc.bg, color: lc.text }}
                      >
                        {lc.short}
                      </span>
                    )}
                  </div>
                );
              })
            )}
          </div>

          <div className="mt-3 border-t border-slate-100 pt-2.5 dark:border-slate-800">
            <label className="mb-1 block text-[11px] text-slate-500">Notiz auf Ausdruck</label>
            <input
              value={plan.note || ''}
              onChange={(e) =>
                applyPlanUpdate((prev) => ({ ...prev, note: e.target.value }), false)
              }
              placeholder="z. B. Sitzordnung bis Osterferien"
              className="w-full rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs dark:border-slate-700 dark:bg-slate-900"
            />
          </div>
        </aside>

        {/* Right Interactive Room Canvas */}
        <div
          ref={containerRef}
          className="relative flex min-h-[460px] flex-col items-center overflow-hidden rounded-2xl border border-slate-200 bg-white p-3 dark:border-slate-800 dark:bg-[#141720]"
        >
          <div className="mb-2 flex w-full flex-wrap items-center justify-between gap-2 px-1 text-[11px] text-slate-500">
            <span>
              {swapModeSource ? (
                <strong className="text-amber-600 dark:text-amber-400">
                  Tausch-Modus aktiv: Klicke jetzt den Zielplatz an (Esc zum Abbrechen)
                </strong>
              ) : statusMsg ? (
                <strong className="text-emerald-600 dark:text-emerald-400">{statusMsg}</strong>
              ) : (
                <>
                  Tische am Griff (<GripHorizontal className="inline h-3 w-3 align-text-bottom" />)
                  verschieben · Schüler ziehen zum Platzieren/Tauschen · Pfeiltasten zum Feinjustieren
                </>
              )}
            </span>
            <span className="font-mono-tabular">
              {activeClass.room || 'Raum'} ·{' '}
              {plan.desks.filter((d) => d.kind !== 'teacher').length} Tische · {totalSeats} Plätze
            </span>
          </div>

          <div
            style={{
              width: Math.round(ROOM_W * scale),
              height: Math.round(ROOM_H * scale),
            }}
            className="relative shrink-0"
          >
            <div
              style={{
                width: ROOM_W,
                height: ROOM_H,
                transform: `scale(${scale})`,
                transformOrigin: 'top left',
              }}
            >
              {renderRoomStage(true)}
            </div>
          </div>

          {/* Seat Quick Editor Bar */}
          {editingSeat && editingDesk && editingDesk.kind !== 'teacher' && (
            <div className="mt-3 flex w-full flex-wrap items-center justify-between gap-3 rounded-xl border border-[var(--accent)]/40 bg-[var(--accent-soft)]/50 px-3.5 py-2.5 text-xs">
              <div className="flex flex-wrap items-center gap-2">
                <span className="font-semibold text-slate-900 dark:text-white">
                  Platz {seatNumberMap.get(`${editingDesk.id}:${editingSeat.slotIdx}`)}:
                </span>
                <select
                  value={editingDesk.seatIds[editingSeat.slotIdx] || ''}
                  onChange={(e) =>
                    assignStudentToSeat(
                      editingDesk.id,
                      editingSeat.slotIdx,
                      e.target.value || null
                    )
                  }
                  className="rounded-lg border border-slate-300 bg-white px-2.5 py-1 text-xs font-medium dark:border-slate-700 dark:bg-slate-900"
                >
                  <option value="">— Freier Platz —</option>
                  {unassignedStudents.length > 0 && (
                    <optgroup label="Ohne Platz">
                      {unassignedStudents.map((s) => (
                        <option key={s.id} value={s.id}>
                          {s.firstName} {s.lastName}
                        </option>
                      ))}
                    </optgroup>
                  )}
                  <optgroup label="Bereits zugewiesen (tauscht Plätze)">
                    {classStudents
                      .filter((s) => seatedIds.has(s.id))
                      .map((s) => (
                        <option key={s.id} value={s.id}>
                          {s.firstName} {s.lastName} (Platz {studentSeatNoMap.get(s.id)})
                        </option>
                      ))}
                  </optgroup>
                </select>

                <input
                  value={editingDesk.seatNotes?.[editingSeat.slotIdx] || ''}
                  onChange={(e) => setSeatNote(editingDesk.id, editingSeat.slotIdx, e.target.value)}
                  placeholder="Kurze Notiz (z. B. Brille)"
                  className="w-44 rounded-lg border border-slate-300 bg-white px-2.5 py-1 text-xs dark:border-slate-700 dark:bg-slate-900"
                />

                <button
                  onClick={() => {
                    setSwapModeSource({ deskId: editingDesk.id, slotIdx: editingSeat.slotIdx });
                    setEditingSeat(null);
                  }}
                  className="inline-flex items-center gap-1 rounded-lg border border-amber-300 bg-white px-2.5 py-1 font-medium text-amber-800 hover:bg-amber-50 dark:border-amber-800 dark:bg-slate-900 dark:text-amber-300"
                  title="Diesen Platz per Klick mit einem anderen tauschen"
                >
                  <ArrowLeftRight className="h-3 w-3" /> Tauschen
                </button>

                {editingDesk.seatIds[editingSeat.slotIdx] && (
                  <button
                    onClick={() =>
                      assignStudentToSeat(editingDesk.id, editingSeat.slotIdx, null)
                    }
                    className="rounded-lg border border-red-200 bg-white px-2.5 py-1 font-medium text-red-600 hover:bg-red-50 dark:border-red-900/50 dark:bg-slate-900"
                  >
                    Freimachen
                  </button>
                )}
              </div>
              <button
                onClick={() => setEditingSeat(null)}
                className="rounded-lg p-1 text-slate-500 hover:bg-white/70"
                aria-label="Schließen"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          )}

          {/* Legend when colorMode === 'level' */}
          {plan.colorMode === 'level' && (
            <div className="mt-3 flex flex-wrap items-center justify-center gap-3 text-[11px] text-slate-600 dark:text-slate-300">
              {Object.entries(LEVEL_COLORS).map(([label, lc]) => (
                <span key={label} className="inline-flex items-center gap-1.5">
                  <span
                    className="inline-block h-3 w-3 rounded border"
                    style={{ backgroundColor: lc.bg, borderColor: lc.border }}
                  />
                  {label}
                </span>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Off-screen clean PDF capture source */}
      <div className="pointer-events-none fixed -left-[9999px] top-0 bg-white">
        <div ref={exportRef}>{printSheetMarkup}</div>
      </div>

      {/* Native A4 Landscape Print Portal */}
      {isPrinting &&
        createPortal(
          <div className="fixed inset-0 z-[9999] flex items-start justify-center bg-white">
            {printSheetMarkup}
          </div>,
          document.body
        )}
    </div>
  );
};
