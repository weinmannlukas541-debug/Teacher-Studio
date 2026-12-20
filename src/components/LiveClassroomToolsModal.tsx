import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Check,
  Copy,
  Dices,
  Maximize2,
  Mic,
  MicOff,
  Minimize2,
  Pause,
  Play,
  RotateCcw,
  Save,
  Shuffle,
  Timer,
  TrafficCone,
  Users,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import { SchoolClass, Student, StudentGroup } from '../types/studio';
import { uid } from '../services/storage';

type LiveTab = 'timer' | 'noise' | 'picker' | 'groups';

interface LiveClassroomToolsModalProps {
  open: boolean;
  onClose: () => void;
  classes: SchoolClass[];
  students: Student[];
  onSaveGroupsToClass?: (classId: string, groups: StudentGroup[]) => void;
}

const GROUP_COLORS = [
  '#2563eb',
  '#059669',
  '#d97706',
  '#9333ea',
  '#e11d48',
  '#0891b2',
  '#4f46e5',
  '#65a30d',
  '#ea580c',
  '#0d9488',
];

function playTone(freq: number, durationSec = 0.25, count = 1) {
  try {
    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    for (let i = 0; i < count; i++) {
      const start = ctx.currentTime + i * (durationSec + 0.12);
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, start);
      gain.gain.setValueAtTime(0.001, start);
      gain.gain.exponentialRampToValueAtTime(0.18, start + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.001, start + durationSec);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(start);
      osc.stop(start + durationSec + 0.02);
    }
    window.setTimeout(() => ctx.close().catch(() => {}), count * (durationSec + 0.2) * 1000 + 200);
  } catch {
    // Ignore audio errors if blocked
  }
}

function formatMMSS(totalSeconds: number): string {
  const safe = Math.max(0, Math.floor(totalSeconds));
  const m = Math.floor(safe / 60);
  const s = safe % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

export const LiveClassroomToolsModal: React.FC<LiveClassroomToolsModalProps> = ({
  open,
  onClose,
  classes,
  students,
  onSaveGroupsToClass,
}) => {
  const [tab, setTab] = useState<LiveTab>('timer');
  const [fullscreen, setFullscreen] = useState(false);
  const [soundEnabled, setSoundEnabled] = useState(true);

  /* ---------- 1. TIMER ---------- */
  const [totalSeconds, setTotalSeconds] = useState(300);
  const [remainingSeconds, setRemainingSeconds] = useState(300);
  const [timerRunning, setTimerRunning] = useState(false);
  const [timerFinished, setTimerFinished] = useState(false);
  const [timerLabel, setTimerLabel] = useState('Arbeitsphase');
  const [customMin, setCustomMin] = useState('5');
  const [customSec, setCustomSec] = useState('0');

  /* ---------- 2. LÄRMAMPEL ---------- */
  const [light, setLight] = useState<'green' | 'yellow' | 'red'>('green');
  const [micActive, setMicActive] = useState(false);
  const [micError, setMicError] = useState<string | null>(null);
  const [micLevel, setMicLevel] = useState(0); // 0..100
  const [yellowThreshold, setYellowThreshold] = useState(38);
  const [redThreshold, setRedThreshold] = useState(68);
  const yellowThresholdRef = useRef(yellowThreshold);
  const redThresholdRef = useRef(redThreshold);
  const micStreamRef = useRef<MediaStream | null>(null);
  const micCtxRef = useRef<AudioContext | null>(null);
  const micRafRef = useRef<number | null>(null);
  const lastLightRef = useRef<'green' | 'yellow' | 'red'>('green');

  useEffect(() => {
    yellowThresholdRef.current = yellowThreshold;
  }, [yellowThreshold]);

  useEffect(() => {
    redThresholdRef.current = redThreshold;
  }, [redThreshold]);

  /* ---------- 3. NAMENSGENERATOR ---------- */
  const [sourceClassId, setSourceClassId] = useState<string>(classes[0]?.id || 'custom');
  const [customNamesText, setCustomNamesText] = useState('Anna\nBen\nClara\nDavid\nEmma\nFelix\nHannah\nJonas');
  const [noRepeat, setNoRepeat] = useState(true);
  const [usedNames, setUsedNames] = useState<string[]>([]);
  const [pickedName, setPickedName] = useState<string | null>(null);
  const [isSpinning, setIsSpinning] = useState(false);
  const [spinPreview, setSpinPreview] = useState<string | null>(null);

  /* ---------- 4. GRUPPEN-GENERATOR ---------- */
  const [groupMode, setGroupMode] = useState<'size' | 'count'>('size');
  const [groupSize, setGroupSize] = useState(4);
  const [groupCount, setGroupCount] = useState(4);
  const [balanceByLevel, setBalanceByLevel] = useState(true);
  const [generatedGroups, setGeneratedGroups] = useState<{ name: string; color: string; members: { id?: string; name: string }[] }[]>([]);
  const [groupsCopied, setGroupsCopied] = useState(false);
  const [groupsSavedMsg, setGroupsSavedMsg] = useState(false);

  // Sync default class id when classes load
  useEffect(() => {
    if (sourceClassId !== 'custom' && !classes.some((c) => c.id === sourceClassId)) {
      setSourceClassId(classes[0]?.id || 'custom');
    }
  }, [classes, sourceClassId]);

  // Countdown tick
  useEffect(() => {
    if (!timerRunning) return;
    const id = window.setInterval(() => {
      setRemainingSeconds((prev) => {
        if (prev <= 1) {
          setTimerRunning(false);
          setTimerFinished(true);
          if (soundEnabled) playTone(660, 0.3, 3);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [timerRunning, soundEnabled]);

  const stopMic = () => {
    if (micRafRef.current !== null) {
      cancelAnimationFrame(micRafRef.current);
      micRafRef.current = null;
    }
    if (micStreamRef.current) {
      micStreamRef.current.getTracks().forEach((t) => t.stop());
      micStreamRef.current = null;
    }
    if (micCtxRef.current) {
      micCtxRef.current.close().catch(() => {});
      micCtxRef.current = null;
    }
    setMicActive(false);
    setMicLevel(0);
  };

  useEffect(() => {
    if (!open || tab !== 'noise') {
      stopMic();
    }
    return () => {
      stopMic();
    };
  }, [open, tab]);

  const startMic = async () => {
    setMicError(null);
    if (!navigator.mediaDevices?.getUserMedia) {
      setMicError('Mikrofon-Zugriff wird in diesem Browser nicht unterstützt. Nutze die Ampel einfach manuell.');
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      micStreamRef.current = stream;
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      const ctx = new AudioCtx();
      micCtxRef.current = ctx;
      const src = ctx.createMediaStreamSource(stream);
      const analyser = ctx.createAnalyser();
      analyser.fftSize = 256;
      src.connect(analyser);
      const data = new Uint8Array(analyser.frequencyBinCount);

      setMicActive(true);
      let smoothed = 0;
      const tick = () => {
        analyser.getByteFrequencyData(data);
        const avg = data.reduce((sum, v) => sum + v, 0) / data.length;
        const normalized = Math.min(100, Math.round((avg / 110) * 100));
        smoothed = smoothed * 0.78 + normalized * 0.22;
        setMicLevel(Math.round(smoothed));

        const nextLight: 'green' | 'yellow' | 'red' =
          smoothed >= redThresholdRef.current
            ? 'red'
            : smoothed >= yellowThresholdRef.current
            ? 'yellow'
            : 'green';
        if (nextLight !== lastLightRef.current) {
          lastLightRef.current = nextLight;
          setLight(nextLight);
        }
        micRafRef.current = requestAnimationFrame(tick);
      };
      micRafRef.current = requestAnimationFrame(tick);
    } catch {
      setMicError('Mikrofon wurde nicht freigegeben. Du kannst die Lärmampel jederzeit manuell anklicken.');
      stopMic();
    }
  };

  // Update thresholds ref cleanly via effect? For simplicity, handle manual select cleanly
  useEffect(() => {
    lastLightRef.current = light;
  }, [light]);

  const activeRoster = useMemo(() => {
    if (sourceClassId !== 'custom') {
      const list = students.filter((s) => s.classId === sourceClassId);
      return list.map((s) => ({
        id: s.id,
        name: `${s.firstName} ${s.lastName}`.trim(),
        level: s.learningLevel,
      }));
    }
    return customNamesText
      .split('\n')
      .map((line) => line.trim())
      .filter(Boolean)
      .map((name, idx) => ({
        id: `custom_${idx}_${name}`,
        name,
        level: 'Basis' as Student['learningLevel'],
      }));
  }, [sourceClassId, students, customNamesText]);

  const availableNames = useMemo(() => {
    if (!noRepeat) return activeRoster.map((r) => r.name);
    const usedSet = new Set(usedNames);
    return activeRoster.map((r) => r.name).filter((n) => !usedSet.has(n));
  }, [activeRoster, noRepeat, usedNames]);

  if (!open) return null;

  const setTimerPreset = (minutes: number) => {
    const secs = Math.round(minutes * 60);
    setTimerRunning(false);
    setTimerFinished(false);
    setTotalSeconds(secs);
    setRemainingSeconds(secs);
    setCustomMin(String(Math.floor(minutes)));
    setCustomSec('0');
  };

  const applyCustomTimer = () => {
    const m = Math.max(0, parseInt(customMin || '0', 10) || 0);
    const s = Math.max(0, Math.min(59, parseInt(customSec || '0', 10) || 0));
    const total = Math.max(10, m * 60 + s);
    setTimerRunning(false);
    setTimerFinished(false);
    setTotalSeconds(total);
    setRemainingSeconds(total);
  };

  const handleManualLight = (next: 'green' | 'yellow' | 'red') => {
    setLight(next);
    if (next === 'red' && soundEnabled) playTone(440, 0.28, 1);
  };

  const pickRandomStudent = () => {
    const pool = noRepeat ? availableNames : activeRoster.map((r) => r.name);
    if (pool.length === 0 || isSpinning) return;

    const chosen = pool[Math.floor(Math.random() * pool.length)];
    setIsSpinning(true);
    setPickedName(null);

    let tickCount = 0;
    const allNames = activeRoster.map((r) => r.name);
    const interval = window.setInterval(() => {
      setSpinPreview(allNames[Math.floor(Math.random() * allNames.length)]);
      tickCount++;
      if (tickCount >= 11) {
        window.clearInterval(interval);
        setSpinPreview(null);
        setPickedName(chosen);
        setIsSpinning(false);
        if (noRepeat) {
          setUsedNames((prev) => (prev.includes(chosen) ? prev : [...prev, chosen]));
        }
        if (soundEnabled) playTone(587, 0.2, 1);
      }
    }, 75);
  };

  const buildGroups = () => {
    if (activeRoster.length === 0) return;
    const numGroups =
      groupMode === 'count'
        ? Math.max(2, Math.min(activeRoster.length, groupCount))
        : Math.max(1, Math.ceil(activeRoster.length / Math.max(2, groupSize)));

    let ordered = [...activeRoster].sort(() => Math.random() - 0.5);
    if (balanceByLevel && sourceClassId !== 'custom') {
      const rank: Record<Student['learningLevel'], number> = {
        Exzellent: 0,
        Fortgeschritten: 1,
        Basis: 2,
        Förderbedarf: 3,
      };
      ordered = ordered.sort((a, b) => rank[a.level] - rank[b.level]);
    }

    const buckets: { name: string; color: string; members: { id?: string; name: string }[] }[] =
      Array.from({ length: numGroups }, (_, idx) => ({
        name: `Gruppe ${idx + 1}`,
        color: GROUP_COLORS[idx % GROUP_COLORS.length],
        members: [],
      }));

    // Snake draft so balanced levels distribute evenly
    ordered.forEach((person, i) => {
      const round = Math.floor(i / numGroups);
      const pos = i % numGroups;
      const bucketIdx = round % 2 === 0 ? pos : numGroups - 1 - pos;
      buckets[bucketIdx].members.push({
        id: sourceClassId !== 'custom' ? person.id : undefined,
        name: person.name,
      });
    });

    setGeneratedGroups(buckets.filter((b) => b.members.length > 0));
    setGroupsSavedMsg(false);
  };

  const handleCopyGroups = async () => {
    const text = generatedGroups
      .map((g) => `${g.name}: ${g.members.map((m) => m.name).join(', ')}`)
      .join('\n');
    try {
      await navigator.clipboard?.writeText(text);
    } catch {
      // ignore
    }
    setGroupsCopied(true);
    window.setTimeout(() => setGroupsCopied(false), 1800);
  };

  const handleSaveGroups = () => {
    if (!onSaveGroupsToClass || sourceClassId === 'custom' || generatedGroups.length === 0) return;
    const mapped: StudentGroup[] = generatedGroups.map((g) => ({
      id: uid('grp'),
      name: g.name,
      color: g.color,
      studentIds: g.members.map((m) => m.id).filter((id): id is string => Boolean(id)),
    }));
    onSaveGroupsToClass(sourceClassId, mapped);
    setGroupsSavedMsg(true);
    window.setTimeout(() => setGroupsSavedMsg(false), 2500);
  };

  const pct = totalSeconds > 0 ? Math.max(0, Math.min(1, remainingSeconds / totalSeconds)) : 0;
  const ringRadius = 110;
  const ringCircumference = 2 * Math.PI * ringRadius;
  const ringColor = timerFinished
    ? '#dc2626'
    : pct < 0.2
    ? '#d97706'
    : 'var(--accent)';

  return (
    <div
      className={`no-print fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 backdrop-blur-xs ${
        fullscreen ? 'p-0' : 'p-4'
      }`}
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className={`flex flex-col overflow-hidden bg-white shadow-2xl dark:bg-[#12151e] ${
          fullscreen
            ? 'h-full w-full rounded-none'
            : 'max-h-[90vh] w-full max-w-4xl rounded-3xl border border-slate-200 dark:border-slate-800'
        }`}
      >
        {/* Header */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 px-5 py-3.5 dark:border-slate-800">
          <div className="flex items-center gap-3">
            <h2 className="font-display text-base font-bold text-slate-900 dark:text-white">
              Unterrichts-Live-Tools
            </h2>
            <div className="inline-flex rounded-xl bg-slate-100 p-1 text-xs dark:bg-slate-800">
              {[
                { id: 'timer' as const, label: 'Timer', icon: Timer },
                { id: 'noise' as const, label: 'Lärmampel', icon: TrafficCone },
                { id: 'picker' as const, label: 'Zufallsnamen', icon: Dices },
                { id: 'groups' as const, label: 'Gruppen', icon: Users },
              ].map((item) => {
                const Icon = item.icon;
                return (
                  <button
                    key={item.id}
                    onClick={() => setTab(item.id)}
                    className={`flex items-center gap-1.5 rounded-lg px-3 py-1.5 font-medium transition-colors ${
                      tab === item.id
                        ? 'bg-white text-slate-900 shadow-xs dark:bg-slate-700 dark:text-white'
                        : 'text-slate-600 hover:text-slate-900 dark:text-slate-300'
                    }`}
                  >
                    <Icon className="h-3.5 w-3.5" />
                    <span className="hidden sm:inline">{item.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="flex items-center gap-1.5">
            <button
              onClick={() => setSoundEnabled((v) => !v)}
              className="rounded-xl border border-slate-200 p-2 text-slate-600 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
              title={soundEnabled ? 'Signalton an' : 'Signalton aus'}
            >
              {soundEnabled ? <Volume2 className="h-4 w-4" /> : <VolumeX className="h-4 w-4" />}
            </button>
            <button
              onClick={() => setFullscreen((v) => !v)}
              className="flex items-center gap-1.5 rounded-xl border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-700 hover:border-[var(--accent)] hover:text-[var(--accent)] dark:border-slate-700 dark:text-slate-200"
              title="Beamer-Vollbildmodus umschalten"
            >
              {fullscreen ? <Minimize2 className="h-3.5 w-3.5" /> : <Maximize2 className="h-3.5 w-3.5" />}
              <span className="hidden sm:inline">{fullscreen ? 'Verkleinern' : 'Beamer-Vollbild'}</span>
            </button>
            <button
              onClick={onClose}
              className="rounded-xl p-2 text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800"
              aria-label="Schließen"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Content Body */}
        <div className="flex-1 overflow-y-auto p-6">
          {/* ============ TAB 1: TIMER ============ */}
          {tab === 'timer' && (
            <div className="mx-auto flex max-w-3xl flex-col items-center gap-6">
              <div className="flex flex-wrap items-center justify-center gap-2">
                {['Einzelarbeit', 'Partnerarbeit', 'Gruppenarbeit', 'Präsentation', 'Pause'].map(
                  (lbl) => (
                    <button
                      key={lbl}
                      onClick={() => setTimerLabel(lbl)}
                      className={`rounded-lg px-3 py-1 text-xs font-medium transition-colors ${
                        timerLabel === lbl
                          ? 'bg-[var(--accent-soft)] text-[var(--accent)]'
                          : 'bg-slate-100 text-slate-600 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300'
                      }`}
                    >
                      {lbl}
                    </button>
                  )
                )}
              </div>

              {/* Big Projector Ring */}
              <div className="relative flex items-center justify-center">
                <svg
                  className={fullscreen ? 'h-80 w-80 sm:h-96 sm:w-96' : 'h-64 w-64'}
                  viewBox="0 0 260 260"
                >
                  <circle
                    cx="130"
                    cy="130"
                    r={ringRadius}
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="16"
                    className="text-slate-200 dark:text-slate-800"
                  />
                  <circle
                    cx="130"
                    cy="130"
                    r={ringRadius}
                    fill="none"
                    stroke={ringColor}
                    strokeWidth="16"
                    strokeLinecap="round"
                    strokeDasharray={ringCircumference}
                    strokeDashoffset={ringCircumference * (1 - pct)}
                    transform="rotate(-90 130 130)"
                    style={{ transition: 'stroke-dashoffset 0.5s linear, stroke 0.3s ease' }}
                  />
                </svg>
                <div className="absolute flex flex-col items-center text-center">
                  <span className="text-xs font-semibold uppercase tracking-widest text-slate-500">
                    {timerLabel}
                  </span>
                  <span
                    className={`font-mono-tabular font-bold tracking-tight ${
                      fullscreen ? 'text-7xl' : 'text-5xl'
                    } ${timerFinished ? 'animate-pulse text-red-600' : 'text-slate-900 dark:text-white'}`}
                  >
                    {formatMMSS(remainingSeconds)}
                  </span>
                  {timerFinished && (
                    <span className="mt-1 rounded-full bg-red-100 px-3 py-0.5 text-xs font-bold text-red-700">
                      Zeit abgelaufen!
                    </span>
                  )}
                </div>
              </div>

              {/* Action Controls */}
              <div className="flex flex-wrap items-center justify-center gap-3">
                <button
                  onClick={() => {
                    if (remainingSeconds === 0) {
                      setRemainingSeconds(totalSeconds);
                      setTimerFinished(false);
                    }
                    setTimerRunning((v) => !v);
                  }}
                  className="inline-flex items-center gap-2 rounded-2xl bg-[var(--accent)] px-7 py-3 text-sm font-semibold text-white shadow-sm hover:opacity-90"
                >
                  {timerRunning ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
                  {timerRunning ? 'Pause' : remainingSeconds === 0 ? 'Neu starten' : 'Start'}
                </button>
                <button
                  onClick={() => {
                    setTotalSeconds((t) => t + 60);
                    setRemainingSeconds((r) => r + 60);
                    setTimerFinished(false);
                  }}
                  className="rounded-2xl border border-slate-200 px-4 py-3 text-sm font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200"
                >
                  +1 Min
                </button>
                <button
                  onClick={() => {
                    setTimerRunning(false);
                    setTimerFinished(false);
                    setRemainingSeconds(totalSeconds);
                  }}
                  className="inline-flex items-center gap-1.5 rounded-2xl border border-slate-200 px-4 py-3 text-sm font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200"
                >
                  <RotateCcw className="h-4 w-4" /> Zurücksetzen
                </button>
              </div>

              {/* Presets + Custom */}
              <div className="w-full space-y-3 rounded-2xl border border-slate-200 bg-slate-50/70 p-4 dark:border-slate-800 dark:bg-slate-900/50">
                <div className="flex flex-wrap items-center justify-center gap-2">
                  {[1, 2, 3, 5, 10, 15, 20, 30, 45].map((m) => (
                    <button
                      key={m}
                      onClick={() => setTimerPreset(m)}
                      className="rounded-xl border border-slate-200 bg-white px-3.5 py-1.5 text-xs font-semibold text-slate-700 hover:border-[var(--accent)] hover:text-[var(--accent)] dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
                    >
                      {m} Min
                    </button>
                  ))}
                </div>
                <div className="flex flex-wrap items-center justify-center gap-2 text-xs">
                  <span className="text-slate-500">Eigene Zeit:</span>
                  <input
                    type="number"
                    min={0}
                    max={120}
                    value={customMin}
                    onChange={(e) => setCustomMin(e.target.value)}
                    className="w-16 rounded-lg border border-slate-200 bg-white px-2 py-1 text-center font-mono-tabular dark:border-slate-700 dark:bg-slate-800"
                  />
                  <span>Min</span>
                  <input
                    type="number"
                    min={0}
                    max={59}
                    value={customSec}
                    onChange={(e) => setCustomSec(e.target.value)}
                    className="w-16 rounded-lg border border-slate-200 bg-white px-2 py-1 text-center font-mono-tabular dark:border-slate-700 dark:bg-slate-800"
                  />
                  <span>Sek</span>
                  <button
                    onClick={applyCustomTimer}
                    className="rounded-lg bg-slate-900 px-3 py-1 font-medium text-white dark:bg-slate-100 dark:text-slate-900"
                  >
                    Übernehmen
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* ============ TAB 2: LÄRMAMPEL ============ */}
          {tab === 'noise' && (
            <div className="mx-auto grid max-w-4xl grid-cols-1 items-center gap-8 md:grid-cols-[auto_1fr]">
              {/* Traffic Light Housing */}
              <div className="mx-auto flex flex-col items-center gap-4 rounded-[2.5rem] border-8 border-slate-700 bg-slate-900 p-6 shadow-xl">
                {[
                  { id: 'red' as const, activeBg: 'bg-red-500 shadow-[0_0_45px_rgba(239,68,68,0.85)]', offBg: 'bg-red-950/60', label: 'Ruhe' },
                  { id: 'yellow' as const, activeBg: 'bg-amber-400 shadow-[0_0_45px_rgba(251,191,36,0.8)]', offBg: 'bg-amber-950/60', label: 'Leiser' },
                  { id: 'green' as const, activeBg: 'bg-emerald-500 shadow-[0_0_45px_rgba(16,185,129,0.85)]', offBg: 'bg-emerald-950/60', label: 'Super' },
                ].map((lamp) => {
                  const active = light === lamp.id;
                  return (
                    <button
                      key={lamp.id}
                      onClick={() => handleManualLight(lamp.id)}
                      className={`h-24 w-24 rounded-full border-4 border-slate-800 transition-all duration-300 ${
                        active ? `${lamp.activeBg} scale-105` : `${lamp.offBg} opacity-50 hover:opacity-75`
                      }`}
                      aria-label={lamp.label}
                    />
                  );
                })}
              </div>

              <div className="space-y-5">
                <div
                  className={`rounded-2xl border-2 p-5 transition-colors ${
                    light === 'green'
                      ? 'border-emerald-300 bg-emerald-50 text-emerald-900 dark:border-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-200'
                      : light === 'yellow'
                      ? 'border-amber-300 bg-amber-50 text-amber-900 dark:border-amber-800 dark:bg-amber-950/40 dark:text-amber-200'
                      : 'border-red-300 bg-red-50 text-red-900 dark:border-red-800 dark:bg-red-950/40 dark:text-red-200'
                  }`}
                >
                  <div className="text-xs font-bold uppercase tracking-wider opacity-75">
                    Aktuelle Lautstärke
                  </div>
                  <h3 className="font-display mt-1 text-3xl font-bold">
                    {light === 'green'
                      ? 'Flüsterton / Prima!'
                      : light === 'yellow'
                      ? 'Bitte etwas leiser!'
                      : 'Ruhe bitte!'}
                  </h3>
                  <p className="mt-1 text-sm opacity-85">
                    {light === 'green'
                      ? 'Alle arbeiten konzentriert und in angenehmer Lautstärke.'
                      : light === 'yellow'
                      ? 'Es wird merklich lauter – achtet wieder auf eure Stimmen.'
                      : 'Sofort leise werden und kurz zur Tafel schauen.'}
                  </p>
                </div>

                {/* Microphone automation option */}
                <div className="space-y-3 rounded-2xl border border-slate-200 bg-slate-50 p-4 dark:border-slate-800 dark:bg-slate-900/60">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <div className="text-xs font-semibold text-slate-900 dark:text-white">
                        Optional: Automatik per Mikrofon
                      </div>
                      <div className="text-[11px] text-slate-500">
                        Misst die Lautstärke nur lokal im Browser (keine Aufnahme).
                      </div>
                    </div>
                    <button
                      onClick={() => (micActive ? stopMic() : startMic())}
                      className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-semibold transition-colors ${
                        micActive
                          ? 'bg-red-600 text-white hover:bg-red-700'
                          : 'bg-[var(--accent)] text-white hover:opacity-90'
                      }`}
                    >
                      {micActive ? <MicOff className="h-3.5 w-3.5" /> : <Mic className="h-3.5 w-3.5" />}
                      {micActive ? 'Mikrofon stoppen' : 'Mikrofon aktivieren'}
                    </button>
                  </div>

                  {micError && (
                    <div className="rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-xs text-amber-800 dark:border-amber-900/50 dark:bg-amber-950/30 dark:text-amber-200">
                      {micError}
                    </div>
                  )}

                  {micActive && (
                    <div className="space-y-2 pt-1">
                      <div className="h-3 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800">
                        <div
                          style={{ width: `${micLevel}%` }}
                          className={`h-full transition-all duration-150 ${
                            micLevel >= redThreshold
                              ? 'bg-red-500'
                              : micLevel >= yellowThreshold
                              ? 'bg-amber-400'
                              : 'bg-emerald-500'
                          }`}
                        />
                      </div>
                      <div className="grid grid-cols-2 gap-3 text-[11px] text-slate-600 dark:text-slate-300">
                        <label className="space-y-1">
                          <span>Schwelle Gelb: {yellowThreshold}%</span>
                          <input
                            type="range"
                            min={15}
                            max={75}
                            value={yellowThreshold}
                            onChange={(e) => setYellowThreshold(Number(e.target.value))}
                            className="w-full accent-amber-500"
                          />
                        </label>
                        <label className="space-y-1">
                          <span>Schwelle Rot: {redThreshold}%</span>
                          <input
                            type="range"
                            min={40}
                            max={95}
                            value={redThreshold}
                            onChange={(e) => setRedThreshold(Number(e.target.value))}
                            className="w-full accent-red-500"
                          />
                        </label>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* ============ TAB 3: ZUFALLS-NAMENSGENERATOR ============ */}
          {tab === 'picker' && (
            <div className="mx-auto grid max-w-4xl grid-cols-1 gap-6 md:grid-cols-[260px_1fr]">
              <div className="space-y-3 rounded-2xl border border-slate-200 bg-slate-50/70 p-4 dark:border-slate-800 dark:bg-slate-900/50">
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-200">
                  Namensquelle
                  <select
                    value={sourceClassId}
                    onChange={(e) => {
                      setSourceClassId(e.target.value);
                      setUsedNames([]);
                      setPickedName(null);
                    }}
                    className="mt-1.5 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-medium dark:border-slate-700 dark:bg-slate-800"
                  >
                    {classes.map((c) => (
                      <option key={c.id} value={c.id}>
                        Klasse {c.name} ({students.filter((s) => s.classId === c.id).length} Schüler)
                      </option>
                    ))}
                    <option value="custom">Eigene Namensliste</option>
                  </select>
                </label>

                {sourceClassId === 'custom' && (
                  <textarea
                    rows={7}
                    value={customNamesText}
                    onChange={(e) => setCustomNamesText(e.target.value)}
                    placeholder="Ein Name pro Zeile…"
                    className="w-full rounded-xl border border-slate-200 bg-white p-2.5 text-xs dark:border-slate-700 dark:bg-slate-800"
                  />
                )}

                <label className="flex cursor-pointer items-center gap-2 text-xs text-slate-700 dark:text-slate-200">
                  <input
                    type="checkbox"
                    checked={noRepeat}
                    onChange={(e) => setNoRepeat(e.target.checked)}
                    className="rounded accent-[var(--accent)]"
                  />
                  Nicht doppelt drannehmen
                </label>

                <div className="rounded-xl bg-white p-3 text-xs dark:bg-slate-800">
                  <div className="flex justify-between text-slate-500">
                    <span>Bereits dran:</span>
                    <span className="font-mono-tabular font-semibold text-slate-800 dark:text-white">
                      {usedNames.length} / {activeRoster.length}
                    </span>
                  </div>
                  <div className="mt-2 h-2 overflow-hidden rounded-full bg-slate-100 dark:bg-slate-700">
                    <div
                      style={{
                        width: `${activeRoster.length ? (usedNames.length / activeRoster.length) * 100 : 0}%`,
                      }}
                      className="h-full bg-[var(--accent)] transition-all"
                    />
                  </div>
                </div>

                <button
                  onClick={() => {
                    setUsedNames([]);
                    setPickedName(null);
                  }}
                  className="flex w-full items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
                >
                  <RotateCcw className="h-3.5 w-3.5" /> Liste zurücksetzen
                </button>
              </div>

              <div className="flex flex-col items-center justify-between gap-5 rounded-3xl border-2 border-slate-200 bg-gradient-to-br from-slate-50 to-white p-8 text-center dark:border-slate-800 dark:from-slate-900 dark:to-[#12151e]">
                <div className="text-xs font-semibold uppercase tracking-widest text-slate-400">
                  Zufällige Auswahl
                </div>

                <div className="flex min-h-[140px] w-full items-center justify-center">
                  {isSpinning && spinPreview ? (
                    <div className="font-display text-4xl font-bold text-slate-400 sm:text-5xl">
                      {spinPreview}
                    </div>
                  ) : pickedName ? (
                    <div className="font-display text-4xl font-extrabold text-[var(--accent)] sm:text-6xl">
                      {pickedName}
                    </div>
                  ) : activeRoster.length === 0 ? (
                    <div className="text-sm text-slate-500">
                      Noch keine Namen vorhanden. Wähle eine Klasse oder gib eigene Namen ein.
                    </div>
                  ) : availableNames.length === 0 ? (
                    <div className="space-y-2">
                      <div className="text-xl font-bold text-emerald-600">
                        Alle waren schon dran!
                      </div>
                      <div className="text-xs text-slate-500">
                        Klicke auf „Liste zurücksetzen“, um von vorn zu beginnen.
                      </div>
                    </div>
                  ) : (
                    <div className="text-sm text-slate-400">
                      Klicke auf „Name auslosen“, um jemanden aufzurufen.
                    </div>
                  )}
                </div>

                <button
                  disabled={
                    isSpinning ||
                    activeRoster.length === 0 ||
                    (noRepeat && availableNames.length === 0)
                  }
                  onClick={pickRandomStudent}
                  className="inline-flex items-center gap-2 rounded-2xl bg-[var(--accent)] px-8 py-3.5 text-base font-semibold text-white shadow-sm hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-45"
                >
                  <Dices className="h-5 w-5" />
                  {isSpinning ? 'Lost aus…' : 'Name auslosen'}
                </button>

                {usedNames.length > 0 && (
                  <div className="w-full border-t border-slate-200 pt-3 dark:border-slate-800">
                    <div className="mb-1.5 text-[11px] font-medium text-slate-400">
                      Zuletzt aufgerufen:
                    </div>
                    <div className="flex flex-wrap justify-center gap-1.5">
                      {usedNames.slice(-10).map((n) => (
                        <span
                          key={n}
                          className="rounded-lg bg-slate-100 px-2 py-0.5 text-[11px] text-slate-600 dark:bg-slate-800 dark:text-slate-300"
                        >
                          {n}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* ============ TAB 4: GRUPPEN-GENERATOR ============ */}
          {tab === 'groups' && (
            <div className="mx-auto max-w-5xl space-y-5">
              <div className="flex flex-wrap items-end justify-between gap-4 rounded-2xl border border-slate-200 bg-slate-50/70 p-4 dark:border-slate-800 dark:bg-slate-900/50">
                <div className="flex flex-wrap items-end gap-3">
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-200">
                    Quelle
                    <select
                      value={sourceClassId}
                      onChange={(e) => {
                        setSourceClassId(e.target.value);
                        setGeneratedGroups([]);
                      }}
                      className="mt-1 block rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-medium dark:border-slate-700 dark:bg-slate-800"
                    >
                      {classes.map((c) => (
                        <option key={c.id} value={c.id}>
                          Klasse {c.name} ({students.filter((s) => s.classId === c.id).length})
                        </option>
                      ))}
                      <option value="custom">Eigene Namensliste</option>
                    </select>
                  </label>

                  <div className="space-y-1 text-xs">
                    <span className="block font-semibold text-slate-700 dark:text-slate-200">Einteilung</span>
                    <div className="inline-flex rounded-xl border border-slate-200 bg-white p-0.5 dark:border-slate-700 dark:bg-slate-800">
                      <button
                        onClick={() => setGroupMode('size')}
                        className={`rounded-lg px-2.5 py-1 font-medium ${
                          groupMode === 'size' ? 'bg-[var(--accent)] text-white' : 'text-slate-600 dark:text-slate-300'
                        }`}
                      >
                        Gruppengröße
                      </button>
                      <button
                        onClick={() => setGroupMode('count')}
                        className={`rounded-lg px-2.5 py-1 font-medium ${
                          groupMode === 'count' ? 'bg-[var(--accent)] text-white' : 'text-slate-600 dark:text-slate-300'
                        }`}
                      >
                        Anzahl Gruppen
                      </button>
                    </div>
                  </div>

                  {groupMode === 'size' ? (
                    <label className="block text-xs font-semibold text-slate-700 dark:text-slate-200">
                      Personen/Gruppe
                      <input
                        type="number"
                        min={2}
                        max={10}
                        value={groupSize}
                        onChange={(e) => setGroupSize(Math.max(2, Number(e.target.value) || 2))}
                        className="mt-1 block w-20 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-mono-tabular dark:border-slate-700 dark:bg-slate-800"
                      />
                    </label>
                  ) : (
                    <label className="block text-xs font-semibold text-slate-700 dark:text-slate-200">
                      Anzahl Teams
                      <input
                        type="number"
                        min={2}
                        max={12}
                        value={groupCount}
                        onChange={(e) => setGroupCount(Math.max(2, Number(e.target.value) || 2))}
                        className="mt-1 block w-20 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-mono-tabular dark:border-slate-700 dark:bg-slate-800"
                      />
                    </label>
                  )}

                  {sourceClassId !== 'custom' && (
                    <label className="mb-2 flex cursor-pointer items-center gap-1.5 text-xs text-slate-700 dark:text-slate-200">
                      <input
                        type="checkbox"
                        checked={balanceByLevel}
                        onChange={(e) => setBalanceByLevel(e.target.checked)}
                        className="rounded accent-[var(--accent)]"
                      />
                      Niveau ausgleichen
                    </label>
                  )}
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <button
                    onClick={buildGroups}
                    disabled={activeRoster.length < 2}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-[var(--accent)] px-4 py-2 text-xs font-semibold text-white hover:opacity-90 disabled:opacity-45"
                  >
                    <Shuffle className="h-3.5 w-3.5" /> Gruppen bilden
                  </button>
                  {generatedGroups.length > 0 && (
                    <>
                      <button
                        onClick={handleCopyGroups}
                        className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
                      >
                        {groupsCopied ? <Check className="h-3.5 w-3.5 text-emerald-500" /> : <Copy className="h-3.5 w-3.5" />}
                        {groupsCopied ? 'Kopiert!' : 'Kopieren'}
                      </button>
                      {onSaveGroupsToClass && sourceClassId !== 'custom' && (
                        <button
                          onClick={handleSaveGroups}
                          className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-300 bg-emerald-50 px-3 py-2 text-xs font-semibold text-emerald-700 hover:bg-emerald-100 dark:border-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-300"
                        >
                          <Save className="h-3.5 w-3.5" />
                          {groupsSavedMsg ? 'Gespeichert!' : 'In Klasse speichern'}
                        </button>
                      )}
                    </>
                  )}
                </div>
              </div>

              {sourceClassId === 'custom' && (
                <textarea
                  rows={3}
                  value={customNamesText}
                  onChange={(e) => setCustomNamesText(e.target.value)}
                  placeholder="Ein Name pro Zeile…"
                  className="w-full rounded-xl border border-slate-200 bg-white p-3 text-xs dark:border-slate-700 dark:bg-slate-900"
                />
              )}

              {generatedGroups.length === 0 ? (
                <div className="rounded-2xl border border-dashed border-slate-300 p-10 text-center text-sm text-slate-500 dark:border-slate-700">
                  Wähle eine Klasse oder eigene Namen und klicke auf <strong>„Gruppen bilden“</strong>.
                </div>
              ) : (
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                  {generatedGroups.map((g, i) => (
                    <div
                      key={i}
                      style={{ borderTopColor: g.color }}
                      className="rounded-2xl border border-slate-200 border-t-4 bg-white p-4 shadow-xs dark:border-slate-800 dark:bg-[#141720]"
                    >
                      <div className="mb-2.5 flex items-center justify-between">
                        <h4 className="font-display text-base font-bold text-slate-900 dark:text-white">
                          {g.name}
                        </h4>
                        <span
                          className="rounded-md px-2 py-0.5 text-[11px] font-semibold text-white"
                          style={{ backgroundColor: g.color }}
                        >
                          {g.members.length}
                        </span>
                      </div>
                      <ul className="space-y-1.5 text-sm text-slate-700 dark:text-slate-200">
                        {g.members.map((m, mi) => (
                          <li key={mi} className="rounded-lg bg-slate-50 px-2.5 py-1.5 dark:bg-slate-900">
                            {m.name}
                          </li>
                        ))}
                      </ul>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
