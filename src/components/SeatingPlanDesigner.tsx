import React, { useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import {
  Download,
  Eraser,
  Eye,
  Grid,
  Plus,
  Printer,
  RotateCcw,
  RotateCw,
  Shuffle,
  SortAsc,
  Trash2,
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

interface SeatingPlanDesignerProps {
  activeClass: SchoolClass;
  students: Student[];
  teacherName?: string;
  onUpdateClass: (updater: (c: SchoolClass) => SchoolClass) => void;
}

const LEVEL_COLORS: Record<Student['learningLevel'], { bg: string; border: string; text: string; short: string }> = {
  Förderbedarf: { bg: '#fef2f2', border: '#ef4444', text: '#991b1b', short: 'Förd.' },
  Basis: { bg: '#f0f9ff', border: '#0ea5e9', text: '#075985', short: 'Basis' },
  Fortgeschritten: { bg: '#ecfdf5', border: '#10b981', text: '#065f46', short: 'Fortg.' },
  Exzellent: { bg: '#f5f3ff', border: '#8b5cf6', text: '#5b21b6', short: 'Exz.' },
};

function snap(val: number, enabled: boolean): number {
  if (!enabled) return Math.round(val);
  return Math.round(val / GRID_STEP) * GRID_STEP;
}

function clamp(val: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, val));
}

function makeDefaultRoomItems(): SeatingRoomItem[] {
  return [
    {
      id: uid('rm'),
      kind: 'board',
      label: 'Tafel / Whiteboard',
      x: 280,
      y: 16,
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
      height: 320,
      rotationDeg: 0,
    },
    {
      id: uid('rm'),
      kind: 'door',
      label: 'Tür',
      x: 968,
      y: 480,
      width: 24,
      height: 84,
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
      width: 150,
      height: 58,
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
      width: 196,
      height: 68,
      rotationDeg: 0,
      seatIds: seatIds ? seatIds.slice(0, 2) : [null, null],
      seatNotes: [undefined, undefined],
    };
  }
  if (kind === 'group4') {
    return {
      id: uid('dsk'),
      kind,
      x,
      y,
      width: 210,
      height: 126,
      rotationDeg: 0,
      seatIds: seatIds ? seatIds.slice(0, 4) : [null, null, null, null],
      seatNotes: [undefined, undefined, undefined, undefined],
    };
  }
  return {
    id: uid('dsk'),
    kind: 'single',
    x,
    y,
    width: 112,
    height: 68,
    rotationDeg: 0,
    seatIds: seatIds ? seatIds.slice(0, 1) : [null],
    seatNotes: [undefined],
  };
}

function totalSeatCount(desks: SeatingDesk[]): number {
  return desks.reduce((acc, d) => acc + d.seatIds.length, 0);
}

function buildPresetDesks(
  preset: 'singleRows' | 'doubleRows' | 'uShape' | 'groups4' | 'circle',
  existingStudentIds: string[]
): SeatingDesk[] {
  const desks: SeatingDesk[] = [makeDesk('teacher', 425, 76)];
  let cursor = 0;
  const take = (): string | null => {
    if (cursor < existingStudentIds.length) {
      const id = existingStudentIds[cursor];
      cursor++;
      return id;
    }
    return null;
  };

  if (preset === 'singleRows') {
    const cols = 6;
    const rows = 4;
    const startX = 96;
    const startY = 180;
    const gapX = 140;
    const gapY = 104;
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        desks.push(makeDesk('single', startX + c * gapX, startY + r * gapY, [take()]));
      }
    }
  } else if (preset === 'doubleRows') {
    const cols = 3;
    const rows = 4;
    const startX = 112;
    const startY = 182;
    const gapX = 290;
    const gapY = 104;
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        desks.push(makeDesk('double', startX + c * gapX, startY + r * gapY, [take(), take()]));
      }
    }
  } else if (preset === 'uShape') {
    // Left vertical leg (3 doubles rotated or singles stacked)
    for (let r = 0; r < 4; r++) {
      desks.push(makeDesk('single', 86, 170 + r * 92, [take()]));
    }
    for (let r = 0; r < 4; r++) {
      desks.push(makeDesk('single', 214, 170 + r * 92, [take()]));
    }
    // Bottom horizontal leg
    for (let c = 0; c < 4; c++) {
      desks.push(makeDesk('single', 350 + c * 124, 496, [take()]));
    }
    // Right vertical leg
    for (let r = 0; r < 4; r++) {
      desks.push(makeDesk('single', 676, 170 + r * 92, [take()]));
    }
    for (let r = 0; r < 4; r++) {
      desks.push(makeDesk('single', 804, 170 + r * 92, [take()]));
    }
  } else if (preset === 'groups4') {
    const positions = [
      { x: 100, y: 185 },
      { x: 395, y: 185 },
      { x: 690, y: 185 },
      { x: 100, y: 385 },
      { x: 395, y: 385 },
      { x: 690, y: 385 },
    ];
    for (const pos of positions) {
      desks.push(makeDesk('group4', pos.x, pos.y, [take(), take(), take(), take()]));
    }
  } else if (preset === 'circle') {
    const count = Math.max(12, Math.min(24, existingStudentIds.length || 16));
    const cx = ROOM_W / 2;
    const cy = 355;
    const rx = 380;
    const ry = 195;
    for (let i = 0; i < count; i++) {
      const angle = Math.PI * (0.08 + (i / Math.max(1, count - 1)) * 0.84);
      const x = cx - Math.cos(angle) * rx - 56;
      const y = cy + Math.sin(angle) * ry - 34;
      desks.push(makeDesk('single', Math.round(x), Math.round(y), [take()]));
    }
  }

  return desks;
}

function createInitialPlanFromClass(cls: SchoolClass, classStudentIds: string[]): SeatingPlanConfig {
  const existingOrder: string[] = [];
  const legacySeats = cls.seats || {};
  const cols = Math.max(2, Math.min(8, cls.seatCols || 6));
  const rows = Math.max(2, Math.min(6, cls.seatRows || 4));
  const desks: SeatingDesk[] = [makeDesk('teacher', 425, 72)];

  const gapX = Math.min(144, Math.floor((ROOM_W - 140) / cols));
  const gapY = Math.min(108, Math.floor((ROOM_H - 210) / rows));
  const startX = Math.round((ROOM_W - (cols * gapX - (gapX - 112))) / 2);
  const startY = 172;

  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const stuId = legacySeats[`${r}:${c}`] || null;
      if (stuId && classStudentIds.includes(stuId)) {
        existingOrder.push(stuId);
      }
      desks.push(
        makeDesk(
          'single',
          startX + c * gapX,
          startY + r * gapY,
          [stuId && classStudentIds.includes(stuId) ? stuId : null]
        )
      );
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

  const plan: SeatingPlanConfig = useMemo(() => {
    if (activeClass.seatingPlan && Array.isArray(activeClass.seatingPlan.desks)) {
      return activeClass.seatingPlan;
    }
    return createInitialPlanFromClass(
      activeClass,
      classStudents.map((s) => s.id)
    );
  }, [activeClass, classStudents]);

  const studentById = useMemo(() => {
    const map = new Map<string, Student>();
    classStudents.forEach((s) => map.set(s.id, s));
    return map;
  }, [classStudents]);

  const seatedIds = useMemo(() => {
    const set = new Set<string>();
    plan.desks.forEach((d) =>
      d.seatIds.forEach((id) => {
        if (id && studentById.has(id)) set.add(id);
      })
    );
    return set;
  }, [plan.desks, studentById]);

  const unassignedStudents = useMemo(
    () => classStudents.filter((s) => !seatedIds.has(s.id)),
    [classStudents, seatedIds]
  );

  const [selected, setSelected] = useState<{ kind: 'desk' | 'room'; id: string } | null>(null);
  const [editingSeat, setEditingSeat] = useState<{ deskId: string; slotIdx: number } | null>(null);
  const [dragStudent, setDragStudent] = useState<{ studentId: string; fromDeskId?: string; fromSlotIdx?: number } | null>(null);
  const [dropTarget, setDropTarget] = useState<string | null>(null);
  const [isPrinting, setIsPrinting] = useState(false);

  const containerRef = useRef<HTMLDivElement | null>(null);
  const exportRef = useRef<HTMLDivElement | null>(null);
  const [scale, setScale] = useState(0.85);

  const dragItemRef = useRef<{
    kind: 'desk' | 'room';
    id: string;
    startClientX: number;
    startClientY: number;
    origX: number;
    origY: number;
  } | null>(null);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const update = () => {
      const availW = el.clientWidth - 16;
      const next = Math.max(0.42, Math.min(1.0, availW / ROOM_W));
      setScale(next);
    };
    update();
    const ro = new ResizeObserver(update);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  useEffect(() => {
    const handleMove = (e: PointerEvent) => {
      const info = dragItemRef.current;
      if (!info) return;
      const dx = (e.clientX - info.startClientX) / scale;
      const dy = (e.clientY - info.startClientY) / scale;
      const nx = snap(info.origX + dx, plan.snapToGrid);
      const ny = snap(info.origY + dy, plan.snapToGrid);

      if (info.kind === 'desk') {
        updatePlan((prev) => ({
          ...prev,
          desks: prev.desks.map((d) =>
            d.id === info.id
              ? {
                  ...d,
                  x: clamp(nx, 8, ROOM_W - d.width - 8),
                  y: clamp(ny, 8, ROOM_H - d.height - 8),
                }
              : d
          ),
        }));
      } else {
        updatePlan((prev) => ({
          ...prev,
          roomItems: prev.roomItems.map((ri) =>
            ri.id === info.id
              ? {
                  ...ri,
                  x: clamp(nx, 4, ROOM_W - ri.width - 4),
                  y: clamp(ny, 4, ROOM_H - ri.height - 4),
                }
              : ri
          ),
        }));
      }
    };

    const handleUp = () => {
      dragItemRef.current = null;
    };

    window.addEventListener('pointermove', handleMove);
    window.addEventListener('pointerup', handleUp);
    return () => {
      window.removeEventListener('pointermove', handleMove);
      window.removeEventListener('pointerup', handleUp);
    };
  });

  const updatePlan = (updater: (prev: SeatingPlanConfig) => SeatingPlanConfig) => {
    onUpdateClass((cls) => {
      const base =
        cls.seatingPlan && Array.isArray(cls.seatingPlan.desks)
          ? cls.seatingPlan
          : createInitialPlanFromClass(cls, classStudents.map((s) => s.id));
      const nextPlan = { ...updater(base), updatedAt: new Date().toISOString() };
      return {
        ...cls,
        seats: syncLegacySeats(nextPlan.desks),
        seatingPlan: nextPlan,
      };
    });
  };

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
    updatePlan((prev) => ({
      ...prev,
      presetName: label,
      desks: nextDesks,
      roomItems: prev.roomItems.length ? prev.roomItems : makeDefaultRoomItems(),
    }));
    setSelected(null);
    setEditingSeat(null);
  };

  const addDesk = (kind: SeatingDeskKind) => {
    const offset = (plan.desks.length % 5) * 24;
    const desk = makeDesk(kind, 380 + offset, 250 + offset);
    updatePlan((prev) => ({ ...prev, desks: [...prev.desks, desk] }));
    setSelected({ kind: 'desk', id: desk.id });
  };

  const addRoomItem = (kind: 'door' | 'window') => {
    const ri: SeatingRoomItem = {
      id: uid('rm'),
      kind,
      label: kind === 'door' ? 'Tür' : 'Fenster',
      x: kind === 'door' ? 950 : 12,
      y: 220,
      width: 24,
      height: kind === 'door' ? 84 : 180,
      rotationDeg: 0,
    };
    updatePlan((prev) => ({ ...prev, roomItems: [...prev.roomItems, ri] }));
    setSelected({ kind: 'room', id: ri.id });
  };

  const rotateSelected = (delta: number) => {
    if (!selected) return;
    if (selected.kind === 'desk') {
      updatePlan((prev) => ({
        ...prev,
        desks: prev.desks.map((d) =>
          d.id === selected.id ? { ...d, rotationDeg: ((d.rotationDeg || 0) + delta) % 360 } : d
        ),
      }));
    } else {
      updatePlan((prev) => ({
        ...prev,
        roomItems: prev.roomItems.map((ri) =>
          ri.id === selected.id ? { ...ri, rotationDeg: ((ri.rotationDeg || 0) + delta) % 360 } : ri
        ),
      }));
    }
  };

  const deleteSelected = () => {
    if (!selected) return;
    if (selected.kind === 'desk') {
      updatePlan((prev) => ({ ...prev, desks: prev.desks.filter((d) => d.id !== selected.id) }));
    } else {
      updatePlan((prev) => ({ ...prev, roomItems: prev.roomItems.filter((r) => r.id !== selected.id) }));
    }
    setSelected(null);
    setEditingSeat(null);
  };

  const assignStudentToSeat = (deskId: string, slotIdx: number, studentId: string | null) => {
    updatePlan((prev) => {
      const nextDesks = prev.desks.map((d) => ({
        ...d,
        seatIds: [...d.seatIds],
      }));
      if (studentId) {
        nextDesks.forEach((d) => {
          d.seatIds = d.seatIds.map((id) => (id === studentId ? null : id));
        });
      }
      const target = nextDesks.find((d) => d.id === deskId);
      if (target && slotIdx < target.seatIds.length) {
        target.seatIds[slotIdx] = studentId;
      }
      return { ...prev, desks: nextDesks };
    });
  };

  const swapOrDropStudent = (targetDeskId: string, targetSlotIdx: number) => {
    if (!dragStudent) return;
    updatePlan((prev) => {
      const nextDesks = prev.desks.map((d) => ({ ...d, seatIds: [...d.seatIds] }));
      const targetDesk = nextDesks.find((d) => d.id === targetDeskId);
      if (!targetDesk || targetSlotIdx >= targetDesk.seatIds.length) return prev;

      const existingAtTarget = targetDesk.seatIds[targetSlotIdx];

      // Clear student from previous spot
      nextDesks.forEach((d) => {
        d.seatIds = d.seatIds.map((id) => (id === dragStudent.studentId ? null : id));
      });

      // Swap back if dragging from another seat
      if (dragStudent.fromDeskId !== undefined && dragStudent.fromSlotIdx !== undefined && existingAtTarget) {
        const srcDesk = nextDesks.find((d) => d.id === dragStudent.fromDeskId);
        if (srcDesk && dragStudent.fromSlotIdx < srcDesk.seatIds.length) {
          srcDesk.seatIds[dragStudent.fromSlotIdx] = existingAtTarget;
        }
      }

      targetDesk.seatIds[targetSlotIdx] = dragStudent.studentId;
      return { ...prev, desks: nextDesks };
    });
    setDragStudent(null);
    setDropTarget(null);
  };

  const setSeatNote = (deskId: string, slotIdx: number, note: string) => {
    updatePlan((prev) => ({
      ...prev,
      desks: prev.desks.map((d) => {
        if (d.id !== deskId) return d;
        const nextNotes = [...(d.seatNotes || d.seatIds.map(() => undefined))];
        nextNotes[slotIdx] = note.trim() ? note : undefined;
        return { ...d, seatNotes: nextNotes };
      }),
    }));
  };

  const shuffleStudents = () => {
    const shuffled = [...classStudents].sort(() => Math.random() - 0.5).map((s) => s.id);
    let idx = 0;
    updatePlan((prev) => ({
      ...prev,
      desks: prev.desks.map((d) => {
        if (d.kind === 'teacher') return d;
        return {
          ...d,
          seatIds: d.seatIds.map(() => (idx < shuffled.length ? shuffled[idx++] : null)),
        };
      }),
    }));
  };

  const sortAlphabetically = () => {
    const sorted = [...classStudents]
      .sort((a, b) => a.firstName.localeCompare(b.firstName, 'de'))
      .map((s) => s.id);
    let idx = 0;
    updatePlan((prev) => ({
      ...prev,
      desks: prev.desks.map((d) => {
        if (d.kind === 'teacher') return d;
        return {
          ...d,
          seatIds: d.seatIds.map(() => (idx < sorted.length ? sorted[idx++] : null)),
        };
      }),
    }));
  };

  const clearAllSeats = () => {
    updatePlan((prev) => ({
      ...prev,
      desks: prev.desks.map((d) =>
        d.kind === 'teacher' ? d : { ...d, seatIds: d.seatIds.map(() => null) }
      ),
    }));
  };

  const handlePrintA4 = () => {
    setSelected(null);
    setEditingSeat(null);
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
    }, 120);
  };

  const handleExportPdf = async () => {
    setSelected(null);
    setEditingSeat(null);
    if (!exportRef.current) return;
    await exportElementsToPdf([exportRef.current], `Sitzplan_${activeClass.name}`, 'landscape', 'a4', {
      marginMm: 8,
    });
  };

  // Precompute global seat numbers
  const seatNumberMap = useMemo(() => {
    const map = new Map<string, number>();
    let n = 1;
    plan.desks.forEach((d) => {
      if (d.kind === 'teacher') return;
      d.seatIds.forEach((_, idx) => {
        map.set(`${d.id}:${idx}`, n++);
      });
    });
    return map;
  }, [plan.desks]);

  const formatStudentLabel = (stu: Student): { primary: string; secondary?: string } => {
    if (plan.showLastNames) {
      return { primary: stu.firstName, secondary: stu.lastName };
    }
    return { primary: stu.firstName };
  };

  const renderSeatSlot = (
    desk: SeatingDesk,
    slotIdx: number,
    interactive: boolean
  ) => {
    const stuId = desk.seatIds[slotIdx];
    const stu = stuId ? studentById.get(stuId) : undefined;
    const seatNo = seatNumberMap.get(`${desk.id}:${slotIdx}`);
    const note = desk.seatNotes?.[slotIdx];
    const targetKey = `${desk.id}:${slotIdx}`;
    const isDrop = dropTarget === targetKey;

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
        bg = '#eff6ff';
        border = '#3b82f6';
        text = '#1e3a8a';
      }
    } else if (plan.colorMode === 'print') {
      bg = '#f8fafc';
      border = '#94a3b8';
    }

    const counterRotate =
      plan.perspective === 'student' ? 'rotate(180deg)' : undefined;

    return (
      <div
        key={slotIdx}
        draggable={interactive && Boolean(stu)}
        onDragStart={(e) => {
          if (!interactive || !stu) return;
          e.stopPropagation();
          setDragStudent({ studentId: stu.id, fromDeskId: desk.id, fromSlotIdx: slotIdx });
          e.dataTransfer.effectAllowed = 'move';
        }}
        onDragEnd={() => {
          setDragStudent(null);
          setDropTarget(null);
        }}
        onDragOver={(e) => {
          if (!interactive) return;
          e.preventDefault();
          e.stopPropagation();
          setDropTarget(targetKey);
        }}
        onDragLeave={() => {
          if (dropTarget === targetKey) setDropTarget(null);
        }}
        onDrop={(e) => {
          if (!interactive) return;
          e.preventDefault();
          e.stopPropagation();
          swapOrDropStudent(desk.id, slotIdx);
        }}
        onClick={(e) => {
          if (!interactive) return;
          e.stopPropagation();
          setEditingSeat({ deskId: desk.id, slotIdx });
          setSelected({ kind: 'desk', id: desk.id });
        }}
        style={{
          backgroundColor: isDrop ? '#dbeafe' : bg,
          borderColor: isDrop ? '#0071e3' : border,
          color: text,
          transform: counterRotate,
        }}
        className={`relative flex h-full min-h-[42px] flex-1 flex-col items-center justify-center rounded-lg border px-1.5 py-1 text-center transition-colors ${
          interactive ? 'cursor-pointer hover:brightness-95' : ''
        } ${isDrop ? 'ring-2 ring-[var(--accent)]' : ''}`}
      >
        {plan.showSeatNumbers && seatNo && (
          <span className="absolute left-1 top-0.5 text-[8px] font-mono opacity-55">
            {seatNo}
          </span>
        )}
        {stu ? (
          <>
            <span className="max-w-full truncate text-[11px] font-semibold leading-tight">
              {formatStudentLabel(stu).primary}
            </span>
            {formatStudentLabel(stu).secondary && (
              <span className="max-w-full truncate text-[9.5px] opacity-80 leading-tight">
                {formatStudentLabel(stu).secondary}
              </span>
            )}
            {plan.showLevelBadge && (
              <span className="mt-0.5 rounded bg-white/80 px-1 text-[8px] font-bold uppercase tracking-wide text-slate-700">
                {LEVEL_COLORS[stu.learningLevel].short}
              </span>
            )}
            {note && (
              <span className="mt-0.5 max-w-full truncate text-[8px] italic opacity-70">
                {note}
              </span>
            )}
          </>
        ) : (
          <span className="text-[10px] text-slate-400">Frei</span>
        )}
      </div>
    );
  };

  const renderRoomStage = (interactive: boolean) => (
    <div
      onClick={() => {
        if (interactive) {
          setSelected(null);
          setEditingSeat(null);
        }
      }}
      style={{
        width: ROOM_W,
        height: ROOM_H,
        transform: plan.perspective === 'student' ? 'rotate(180deg)' : undefined,
        backgroundImage:
          interactive && plan.snapToGrid
            ? `radial-gradient(rgba(100,116,139,0.25) 1px, transparent 1px)`
            : undefined,
        backgroundSize: interactive && plan.snapToGrid ? `${GRID_STEP}px ${GRID_STEP}px` : undefined,
      }}
      className={`relative shrink-0 overflow-hidden rounded-2xl border-2 border-slate-300 bg-slate-50/90 shadow-xs ${
        plan.colorMode === 'print' ? 'bg-white border-slate-800' : ''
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
            } ${isSel ? 'ring-2 ring-[var(--accent)] ring-offset-1' : ''}`}
          >
            <span
              style={{
                writingMode: isVertical ? 'vertical-rl' : undefined,
                transform: plan.perspective === 'student' ? 'rotate(180deg)' : undefined,
              }}
              className="whitespace-nowrap px-1"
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

        return (
          <div
            key={desk.id}
            onPointerDown={(e) => {
              if (!interactive) return;
              e.stopPropagation();
              setSelected({ kind: 'desk', id: desk.id });
              dragItemRef.current = {
                kind: 'desk',
                id: desk.id,
                startClientX: e.clientX,
                startClientY: e.clientY,
                origX: desk.x,
                origY: desk.y,
              };
            }}
            style={{
              left: desk.x,
              top: desk.y,
              width: desk.width,
              height: desk.height,
              transform: `rotate(${desk.rotationDeg || 0}deg)`,
            }}
            className={`absolute flex select-none flex-col rounded-xl border-2 p-1.5 shadow-sm transition-shadow ${
              isTeacher
                ? 'border-amber-700 bg-amber-100 text-amber-950 justify-center items-center'
                : plan.colorMode === 'print'
                ? 'border-slate-700 bg-slate-100'
                : 'border-slate-300 bg-slate-200/80'
            } ${interactive ? 'cursor-move' : ''} ${
              isSel ? 'ring-2 ring-[var(--accent)] ring-offset-1 z-20' : 'z-10'
            }`}
          >
            {isTeacher ? (
              <span
                style={{
                  transform: plan.perspective === 'student' ? 'rotate(180deg)' : undefined,
                }}
                className="text-xs font-bold tracking-wide"
              >
                {desk.label || 'Lehrerpult'}
              </span>
            ) : desk.kind === 'group4' ? (
              <div className="grid h-full w-full grid-cols-2 grid-rows-2 gap-1">
                {[0, 1, 2, 3].map((slotIdx) => renderSeatSlot(desk, slotIdx, interactive))}
              </div>
            ) : (
              <div className="flex h-full w-full gap-1">
                {desk.seatIds.map((_, slotIdx) => renderSeatSlot(desk, slotIdx, interactive))}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );

  const editingDesk = editingSeat ? plan.desks.find((d) => d.id === editingSeat.deskId) : null;
  const totalSeats = totalSeatCount(plan.desks);

  const printSheetMarkup = (
    <div
      className="flex flex-col justify-between bg-white text-slate-900"
      style={{ width: '277mm', minHeight: '186mm', padding: '4mm 6mm' }}
    >
      <div className="mb-3 flex items-end justify-between border-b-2 border-slate-800 pb-2">
        <div>
          <div className="text-[10px] font-semibold uppercase tracking-widest text-slate-500">
            Sitzplan · {activeClass.subject} · {activeClass.room || 'Klassenraum'}
          </div>
          <h1 className="font-display text-2xl font-bold text-slate-900">
            Klasse {activeClass.name}
          </h1>
        </div>
        <div className="text-right text-[11px] text-slate-600">
          <div>
            Perspektive: <strong>{plan.perspective === 'teacher' ? 'Lehrersicht' : 'Schülersicht'}</strong>
          </div>
          <div>
            {teacherName ? `${teacherName} · ` : ''}Stand: {new Date().toLocaleDateString('de-DE')}
          </div>
        </div>
      </div>

      <div className="flex flex-1 items-center justify-center overflow-hidden">
        <div
          style={{
            width: ROOM_W * 0.99,
            height: ROOM_H * 0.99,
            transform: 'scale(0.99)',
            transformOrigin: 'center center',
          }}
        >
          {renderRoomStage(false)}
        </div>
      </div>

      <div className="mt-2 flex items-center justify-between border-t border-slate-300 pt-1.5 text-[10px] text-slate-600">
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
            <span>{plan.note || `Belegt: ${seatedIds.size} von ${classStudents.length} Schülern (${totalSeats} Plätze)`}</span>
          )}
        </div>
        <span>Erstellt mit Teacher Studio</span>
      </div>
    </div>
  );

  return (
    <div className="mx-auto max-w-[1380px] space-y-4">
      {/* Top Toolbar: Presets & Export */}
      <div className="no-print flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white p-3.5 dark:border-slate-800 dark:bg-[#141720]">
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

        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={shuffleStudents}
            className="flex items-center gap-1.5 rounded-xl border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-700 hover:border-[var(--accent)] hover:text-[var(--accent)] dark:border-slate-700 dark:text-slate-200"
            title="Alle Schüler der Klasse zufällig auf freie Plätze mischen"
          >
            <Shuffle className="h-3.5 w-3.5" /> Mischen
          </button>
          <button
            onClick={sortAlphabetically}
            className="flex items-center gap-1.5 rounded-xl border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200"
            title="Alphabetisch nach Vorname setzen"
          >
            <SortAsc className="h-3.5 w-3.5" /> A–Z
          </button>
          <button
            onClick={clearAllSeats}
            className="flex items-center gap-1.5 rounded-xl border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-700 hover:border-red-400 hover:text-red-600 dark:border-slate-700 dark:text-slate-200"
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
            className="flex items-center gap-1.5 rounded-xl bg-[var(--accent)] px-3.5 py-1.5 text-xs font-semibold text-white hover:opacity-90"
          >
            <Download className="h-3.5 w-3.5" /> Als PDF
          </button>
        </div>
      </div>

      {/* Secondary Controls: Add Desks + Design + Perspective */}
      <div className="no-print flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white px-3.5 py-2.5 text-xs dark:border-slate-800 dark:bg-[#141720]">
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

          {selected && (
            <div className="ml-2 flex items-center gap-1 border-l border-slate-200 pl-2 dark:border-slate-700">
              <button
                onClick={() => rotateSelected(-45)}
                className="rounded-lg border border-slate-200 p-1 hover:bg-slate-50 dark:border-slate-700"
                title="45° links drehen"
              >
                <RotateCcw className="h-3.5 w-3.5" />
              </button>
              <button
                onClick={() => rotateSelected(45)}
                className="rounded-lg border border-slate-200 p-1 hover:bg-slate-50 dark:border-slate-700"
                title="45° rechts drehen"
              >
                <RotateCw className="h-3.5 w-3.5" />
              </button>
              <button
                onClick={deleteSelected}
                className="rounded-lg border border-red-200 p-1 text-red-600 hover:bg-red-50 dark:border-red-900/50"
                title="Markiertes Element löschen"
              >
                <Trash2 className="h-3.5 w-3.5" />
              </button>
            </div>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <select
            value={plan.colorMode}
            onChange={(e) =>
              updatePlan((prev) => ({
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
              updatePlan((prev) => ({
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
            onClick={() => updatePlan((prev) => ({ ...prev, snapToGrid: !prev.snapToGrid }))}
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
              onChange={(e) => updatePlan((prev) => ({ ...prev, showLastNames: e.target.checked }))}
              className="rounded accent-[var(--accent)]"
            />
            Nachname
          </label>
          <label className="flex cursor-pointer items-center gap-1 text-slate-600 dark:text-slate-300">
            <input
              type="checkbox"
              checked={plan.showSeatNumbers}
              onChange={(e) => updatePlan((prev) => ({ ...prev, showSeatNumbers: e.target.checked }))}
              className="rounded accent-[var(--accent)]"
            />
            Nr.
          </label>
          <label className="flex cursor-pointer items-center gap-1 text-slate-600 dark:text-slate-300">
            <input
              type="checkbox"
              checked={plan.showLevelBadge}
              onChange={(e) => updatePlan((prev) => ({ ...prev, showLevelBadge: e.target.checked }))}
              className="rounded accent-[var(--accent)]"
            />
            Niveau
          </label>
        </div>
      </div>

      {/* Main Workspace: Student Pool + Room Canvas */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-[240px_1fr]">
        {/* Left Unassigned Student Sidebar */}
        <aside className="no-print flex flex-col rounded-2xl border border-slate-200 bg-white p-3.5 dark:border-slate-800 dark:bg-[#141720]">
          <div className="mb-2 flex items-center justify-between">
            <span className="flex items-center gap-1.5 text-xs font-semibold text-slate-900 dark:text-white">
              <Users className="h-3.5 w-3.5 text-[var(--accent)]" />
              Ohne Platz ({unassignedStudents.length})
            </span>
            <span className="text-[11px] text-slate-500">
              {seatedIds.size}/{totalSeats}
            </span>
          </div>
          <p className="mb-2.5 text-[11px] leading-snug text-slate-500">
            Ziehe einen Schüler per Drag-and-drop auf einen Platz – oder klicke einen Platz an.
          </p>

          <div
            onDragOver={(e) => e.preventDefault()}
            onDrop={() => {
              if (dragStudent && dragStudent.fromDeskId !== undefined && dragStudent.fromSlotIdx !== undefined) {
                assignStudentToSeat(dragStudent.fromDeskId, dragStudent.fromSlotIdx, null);
              }
              setDragStudent(null);
              setDropTarget(null);
            }}
            className="flex-1 space-y-1.5 overflow-y-auto max-h-[420px] pr-1"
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
                    onDragStart={() => setDragStudent({ studentId: stu.id })}
                    onDragEnd={() => {
                      setDragStudent(null);
                      setDropTarget(null);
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
              onChange={(e) => updatePlan((prev) => ({ ...prev, note: e.target.value }))}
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
          <div className="mb-2 flex w-full items-center justify-between px-1 text-[11px] text-slate-500">
            <span>
              Tische &amp; Raumelemente frei verschieben · Perspektive:{' '}
              <strong className="text-slate-700 dark:text-slate-200">
                {plan.perspective === 'teacher' ? 'Lehrersicht' : 'Schülersicht'}
              </strong>
            </span>
            <span className="font-mono-tabular">
              {activeClass.room || 'Raum'} · {plan.desks.filter((d) => d.kind !== 'teacher').length} Tische · {totalSeats} Plätze
            </span>
          </div>

          <div
            style={{
              width: ROOM_W * scale,
              height: ROOM_H * scale,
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
                  Platz {seatNumberMap.get(`${editingDesk.id}:${editingSeat.slotIdx}`)} bearbeiten:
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
                  {classStudents.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.firstName} {s.lastName}
                    </option>
                  ))}
                </select>
                <input
                  value={editingDesk.seatNotes?.[editingSeat.slotIdx] || ''}
                  onChange={(e) => setSeatNote(editingDesk.id, editingSeat.slotIdx, e.target.value)}
                  placeholder="Kurze Notiz (z. B. Brille)"
                  className="w-44 rounded-lg border border-slate-300 bg-white px-2.5 py-1 text-xs dark:border-slate-700 dark:bg-slate-900"
                />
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
      <div className="pointer-events-none fixed -left-[9999px] top-0">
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
