import React, { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Bell, BellOff, CheckCircle2, Coffee, Flame, Pause, Play, Plus, RotateCcw, Trash2, X } from 'lucide-react';
import { useLanguage } from '../contexts/LanguageContext';
import { HabitRemindersController } from '../hooks/useHabitReminders';
import { PlannerStore } from '../hooks/usePlannerStore';
import { sendBrowserNotification } from '../utils/notifications';
import { BubbleButton, BubbleIconButton } from './BubbleButton';
import { addDays, formatReadableDate, todayKey } from '../utils/dates';

interface PomodoroFocusViewProps {
  store: PlannerStore;
  selectedDate: string;
  reminders?: HabitRemindersController;
  onOpenReminders?: () => void;
}

type TimerPhase = 'work' | 'shortBreak' | 'longBreak';

let sharedAudioCtx: AudioContext | null = null;

function playGentleChime() {
  try {
    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;
    if (!sharedAudioCtx || sharedAudioCtx.state === 'closed') {
      sharedAudioCtx = new AudioCtx();
    }
    const ctx = sharedAudioCtx;
    if (ctx.state === 'suspended') {
      void ctx.resume();
    }
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(528, ctx.currentTime);
    gain.gain.setValueAtTime(0.08, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.8);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.onended = () => {
      osc.disconnect();
      gain.disconnect();
    };
    osc.start();
    osc.stop(ctx.currentTime + 0.8);
  } catch {
    // Ignore audio errors
  }
}

export function PomodoroFocusView({
  store,
  selectedDate,
  reminders,
  onOpenReminders,
}: PomodoroFocusViewProps) {
  const { t } = useLanguage();
  const { subjects, sessions, pomodoroSettings, dailyStudyGoalHours } = store.state;
  const subjectMap = useMemo(() => new Map(subjects.map((s) => [s.id, s])), [subjects]);
  const today = todayKey();

  const [phase, setPhase] = useState<TimerPhase>('work');
  const [running, setRunning] = useState(false);
  const [secondsLeft, setSecondsLeft] = useState(pomodoroSettings.workMins * 60);
  const [timerSubjectId, setTimerSubjectId] = useState(subjects[0]?.id || '');
  const [timerTopic, setTimerTopic] = useState('');
  const [completedPomodoros, setCompletedPomodoros] = useState(0);

  const [workDraft, setWorkDraft] = useState(String(pomodoroSettings.workMins));
  const [shortBreakDraft, setShortBreakDraft] = useState(String(pomodoroSettings.shortBreakMins));
  const [longBreakDraft, setLongBreakDraft] = useState(String(pomodoroSettings.longBreakMins));

  useEffect(() => {
    setWorkDraft(String(pomodoroSettings.workMins));
  }, [pomodoroSettings.workMins]);

  useEffect(() => {
    setShortBreakDraft(String(pomodoroSettings.shortBreakMins));
  }, [pomodoroSettings.shortBreakMins]);

  useEffect(() => {
    setLongBreakDraft(String(pomodoroSettings.longBreakMins));
  }, [pomodoroSettings.longBreakMins]);

  const [completionModal, setCompletionModal] = useState<{
    finishedPhase: TimerPhase;
    minutes: number;
    subjectName: string;
    subjectColor: string;
    topic: string;
    sessionCount: number;
  } | null>(null);

  const [manualSubjectId, setManualSubjectId] = useState(subjects[0]?.id || '');
  const [manualTopic, setManualTopic] = useState('');
  const [manualMode, setManualMode] = useState<'Deep Work' | 'Pomodoro'>('Deep Work');
  const [manualMins, setManualMins] = useState(50);
  const [manualRating, setManualRating] = useState<1 | 2 | 3 | 4 | 5>(4);
  const [manualNotes, setManualNotes] = useState('');

  useEffect(() => {
    const firstId = subjects[0]?.id || '';
    if (!subjects.some((s) => s.id === timerSubjectId)) {
      setTimerSubjectId(firstId);
    }
    if (!subjects.some((s) => s.id === manualSubjectId)) {
      setManualSubjectId(firstId);
    }
  }, [subjects, timerSubjectId, manualSubjectId]);

  const endAtRef = useRef<number | null>(null);
  const secondsLeftRef = useRef(secondsLeft);
  secondsLeftRef.current = secondsLeft;

  const getPhaseMinutes = (p: TimerPhase) => {
    if (p === 'work') return pomodoroSettings.workMins;
    if (p === 'shortBreak') return pomodoroSettings.shortBreakMins;
    return pomodoroSettings.longBreakMins;
  };

  useEffect(() => {
    if (!running) {
      endAtRef.current = null;
      return;
    }
    endAtRef.current = Date.now() + secondsLeftRef.current * 1000;
    const id = window.setInterval(() => {
      if (endAtRef.current === null) return;
      const remaining = Math.max(0, Math.ceil((endAtRef.current - Date.now()) / 1000));
      setSecondsLeft(remaining);
    }, 250);
    return () => window.clearInterval(id);
  }, [running]);

  useEffect(() => {
    if (!running || secondsLeft > 0) return;
    endAtRef.current = null;
    setRunning(false);
    playGentleChime();

    const finishedPhase = phase;
    const mins = getPhaseMinutes(finishedPhase);
    const subj = subjectMap.get(timerSubjectId) || subjects[0];
    const resolvedTopic = timerTopic.trim() || 'Pomodoro Focus Interval';
    let nextCount = completedPomodoros;

    if (finishedPhase === 'work') {
      const now = new Date();
      const hhmm = `${String(now.getHours()).padStart(2, '0')}:${String(
        now.getMinutes()
      ).padStart(2, '0')}`;
      store.addSession({
        date: todayKey(),
        startTime: hhmm,
        durationMinutes: mins,
        mode: 'Pomodoro',
        subjectId: subj?.id || '',
        topic: resolvedTopic,
        focusRating: 4,
      });
      nextCount = completedPomodoros + 1;
      setCompletedPomodoros(nextCount);
    }

    const alertsEnabled = reminders ? reminders.settings.timerAlertsEnabled : true;
    if (alertsEnabled) {
      const subjectLabel = subj ? `${subj.code} · ${subj.name}` : 'General Study';
      const notifTitle =
        finishedPhase === 'work'
          ? `Focus Session Complete (${mins}m)`
          : finishedPhase === 'shortBreak'
          ? `Short Break Complete (${mins}m)`
          : `Long Break Complete (${mins}m)`;
      const notifBody =
        finishedPhase === 'work'
          ? `${subjectLabel} — ${resolvedTopic}. Logged to your daily progress.`
          : 'Break time is up. Ready for your next focus sprint?';
      void sendBrowserNotification({
        title: notifTitle,
        body: notifBody,
        tag: 'maloxie-pomodoro',
      });
    }

    setCompletionModal({
      finishedPhase,
      minutes: mins,
      subjectName: subj ? `${subj.code} · ${subj.name}` : 'General Study',
      subjectColor: subj?.color || '#7F011F',
      topic: resolvedTopic,
      sessionCount: nextCount,
    });
  }, [running, secondsLeft]);

  useEffect(() => {
    if (!completionModal) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setCompletionModal(null);
        switchPhase('work');
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [completionModal]);

  const switchPhase = (nextPhase: TimerPhase) => {
    setRunning(false);
    setPhase(nextPhase);
    setSecondsLeft(getPhaseMinutes(nextPhase) * 60);
  };

  const applyPreset = (work: number, shortB: number, longB: number) => {
    store.setPomodoroSettings({ workMins: work, shortBreakMins: shortB, longBreakMins: longB });
    setRunning(false);
    setPhase('work');
    setSecondsLeft(work * 60);
  };

  const handleLogCurrentEarly = () => {
    const total = getPhaseMinutes(phase) * 60;
    const elapsedMins = Math.max(1, Math.round((total - secondsLeft) / 60));
    if (phase === 'work') {
      const now = new Date();
      const hhmm = `${String(now.getHours()).padStart(2, '0')}:${String(
        now.getMinutes()
      ).padStart(2, '0')}`;
      store.addSession({
        date: todayKey(),
        startTime: hhmm,
        durationMinutes: elapsedMins,
        mode: 'Pomodoro',
        subjectId: timerSubjectId || subjects[0]?.id || '',
        topic: timerTopic.trim() || 'Pomodoro Focus Interval',
        focusRating: 4,
      });
    }
    setRunning(false);
    setSecondsLeft(getPhaseMinutes(phase) * 60);
  };

  const handleManualAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!manualTopic.trim()) return;
    const now = new Date();
    const hhmm = `${String(now.getHours()).padStart(2, '0')}:${String(
      now.getMinutes()
    ).padStart(2, '0')}`;
    store.addSession({
      date: selectedDate,
      startTime: hhmm,
      durationMinutes: manualMins,
      mode: manualMode,
      subjectId: manualSubjectId || subjects[0]?.id || '',
      topic: manualTopic.trim(),
      focusRating: manualRating,
      notes: manualNotes.trim() || undefined,
    });
    setManualTopic('');
    setManualNotes('');
  };

  const mm = String(Math.floor(secondsLeft / 60)).padStart(2, '0');
  const ss = String(secondsLeft % 60).padStart(2, '0');

  const streakDays = Array.from({ length: 28 }, (_, i) => addDays(today, i - 27));
  const todayGoalPct = Math.min(
    100,
    Math.round((store.metrics.todayHours / Math.max(0.5, dailyStudyGoalHours)) * 100)
  );

  return (
    <div className="space-y-6">
      {/* Deep Work & Streak Summary Strip */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">
        <div className="glass-wine-hero rounded-2xl px-5 py-4">
          <div className="text-xs text-[#F5EBD0]/75">Deep Work Today</div>
          <div className="mt-1 font-mono text-2xl font-bold tabular-nums text-[#F5EBD0]">
            {store.metrics.todayHours.toFixed(1)}h
          </div>
          <div className="mt-2 h-1.5 bg-black/25 rounded-full overflow-hidden">
            <div className="h-full bg-[#F5EBD0] rounded-full" style={{ width: `${todayGoalPct}%` }} />
          </div>
        </div>
        <div className="glass-board rounded-2xl px-5 py-4">
          <div className="text-xs text-[#1F1215]/60">This Week</div>
          <div className="mt-1 font-mono text-2xl font-bold tabular-nums text-[#1F1215]">
            {store.metrics.weekHours.toFixed(1)}h
          </div>
          <div className="mt-0.5 text-xs text-[#2D5F4E] font-medium">
            Monthly total: {store.metrics.monthHours.toFixed(1)}h
          </div>
        </div>
        <div className="glass-board rounded-2xl px-5 py-4">
          <div className="flex items-center justify-between text-xs text-[#1F1215]/60">
            <span>Daily Study Goal (hrs)</span>
            <span className="font-mono font-semibold text-[#7F011F] tabular-nums">
              {dailyStudyGoalHours.toFixed(1)}h
            </span>
          </div>
          <input
            type="range"
            min={0.5}
            max={12}
            step={0.5}
            value={dailyStudyGoalHours}
            onChange={(e) => store.setDailyStudyGoalHours(Number(e.target.value))}
            className="mt-3 w-full accent-[#7F011F]"
            aria-label="Daily study goal in hours"
          />
        </div>
        <div className="glass-board rounded-2xl px-5 py-4">
          <div className="flex items-center justify-between text-xs text-[#1F1215]/60">
            <span className="inline-flex items-center gap-1">
              <Flame className="h-3.5 w-3.5 text-[#7F011F]" />
              Study Streak
            </span>
            <span className="font-mono text-[#2D5F4E]">Best: {store.metrics.longestStreak}d</span>
          </div>
          <div className="mt-1 font-mono text-2xl font-bold tabular-nums text-[#1F1215]">
            {store.metrics.streak} days
          </div>
        </div>
      </div>

      {/* Timer + Manual Focus Logger */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        {/* Pomodoro Timer */}
        <section className="xl:col-span-6 glass-board rounded-2xl p-6 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 className="font-display text-base font-semibold text-[#1F1215]">
                Pomodoro Timer
              </h3>
              <p className="text-xs text-[#1F1215]/60">
                25/5, 50/10, or custom intervals · Auto-logs completed focus blocks.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-1.5 text-xs">
              {reminders && (
                <BubbleButton
                  tone={reminders.settings.timerAlertsEnabled ? 'sage' : 'glass'}
                  size="xs"
                  onClick={() => {
                    if (onOpenReminders && reminders.permission !== 'granted') {
                      onOpenReminders();
                    } else {
                      void reminders.toggleTimerAlerts(!reminders.settings.timerAlertsEnabled);
                    }
                  }}
                  className="text-xs font-medium"
                  aria-label="Toggle Pomodoro timer notifications"
                >
                  {reminders.settings.timerAlertsEnabled ? (
                    <Bell className="h-3.5 w-3.5" />
                  ) : (
                    <BellOff className="h-3.5 w-3.5" />
                  )}
                  <span>{reminders.settings.timerAlertsEnabled ? 'Alerts On' : 'Alerts Off'}</span>
                </BubbleButton>
              )}
              <BubbleButton
                tone={pomodoroSettings.workMins === 25 ? 'wine' : 'glass'}
                size="xs"
                onClick={() => applyPreset(25, 5, 15)}
                className="text-xs font-semibold font-mono"
              >
                25/5
              </BubbleButton>
              <BubbleButton
                tone={pomodoroSettings.workMins === 50 ? 'wine' : 'glass'}
                size="xs"
                onClick={() => applyPreset(50, 10, 20)}
                className="text-xs font-semibold font-mono"
              >
                50/10
              </BubbleButton>
            </div>
          </div>

          <div className="flex items-center gap-1.5 flex-wrap">
            {(
              [
                { id: 'work', label: `Focus (${pomodoroSettings.workMins}m)` },
                { id: 'shortBreak', label: `Short Break (${pomodoroSettings.shortBreakMins}m)` },
                { id: 'longBreak', label: `Long Break (${pomodoroSettings.longBreakMins}m)` },
              ] as const
            ).map((tab) => (
              <BubbleButton
                key={tab.id}
                tone={phase === tab.id ? 'wine' : 'glass'}
                size="xs"
                onClick={() => switchPhase(tab.id)}
                className="flex-1 text-xs font-medium"
              >
                {tab.label}
              </BubbleButton>
            ))}
          </div>

          {/* Clock Display */}
          <div className="py-7 glass-wine-hero rounded-2xl text-center space-y-4">
            <div className="font-mono text-6xl font-bold tracking-tight tabular-nums text-[#F5EBD0]">
              {mm}:{ss}
            </div>
            <div className="text-xs text-[#F5EBD0]/75">
              Session #{completedPomodoros + 1} · {phase === 'work' ? 'Deep Focus' : 'Recovery Break'}
            </div>

            <div className="flex flex-wrap items-center justify-center gap-3 pt-1">
              <BubbleButton
                tone="sand"
                size="md"
                onClick={() => {
                  if (!running && secondsLeft === 0) {
                    const freshSeconds = getPhaseMinutes(phase) * 60;
                    secondsLeftRef.current = freshSeconds;
                    setSecondsLeft(freshSeconds);
                  }
                  setRunning((r) => !r);
                }}
                className="text-sm font-semibold"
              >
                {running ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
                {running ? 'Pause' : 'Start Timer'}
              </BubbleButton>
              <BubbleButton
                tone="wine-glass"
                size="sm"
                onClick={() => {
                  setRunning(false);
                  setSecondsLeft(getPhaseMinutes(phase) * 60);
                }}
                className="text-xs font-medium"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                Reset
              </BubbleButton>
              {phase === 'work' && secondsLeft < getPhaseMinutes('work') * 60 && (
                <BubbleButton
                  tone="sage"
                  size="sm"
                  onClick={handleLogCurrentEarly}
                  className="text-xs font-semibold"
                >
                  Complete & Log
                </BubbleButton>
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-[#1F1215]/70 mb-1">Subject</label>
              <select
                value={timerSubjectId}
                onChange={(e) => setTimerSubjectId(e.target.value)}
                className="w-full px-3 py-2 text-xs bg-white/80 border border-[#7F011F]/15 rounded-xl"
              >
                {subjects.length === 0 ? (
                  <option value="">{t.examples.generalSubject}</option>
                ) : (
                  subjects.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.code} · {s.name}
                    </option>
                  ))
                )}
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-[#1F1215]/70 mb-1">Focus Topic</label>
              <input
                type="text"
                value={timerTopic}
                onChange={(e) => setTimerTopic(e.target.value)}
                placeholder="What are you working on?"
                className="w-full px-3 py-2 text-xs bg-white/80 border border-[#7F011F]/15 rounded-xl"
              />
            </div>
          </div>

          <div className="grid grid-cols-3 gap-3 pt-2 border-t border-[#7F011F]/10">
            <div>
              <label className="block text-[11px] text-[#1F1215]/60 mb-1">Custom Focus (m)</label>
              <input
                type="number"
                inputMode="numeric"
                min={1}
                max={180}
                value={workDraft}
                onChange={(e) => {
                  const raw = e.target.value;
                  setWorkDraft(raw);
                  if (raw.trim() === '') return;
                  const parsed = Math.round(Number(raw));
                  if (!Number.isFinite(parsed) || parsed < 1) return;
                  const clamped = Math.min(180, parsed);
                  store.setPomodoroSettings({ ...pomodoroSettings, workMins: clamped });
                  if (phase === 'work' && !running) setSecondsLeft(clamped * 60);
                }}
                onBlur={() => {
                  const parsed = Math.round(Number(workDraft));
                  const clamped =
                    workDraft.trim() === '' || !Number.isFinite(parsed) || parsed < 1
                      ? pomodoroSettings.workMins
                      : Math.min(180, parsed);
                  setWorkDraft(String(clamped));
                  if (clamped !== pomodoroSettings.workMins) {
                    store.setPomodoroSettings({ ...pomodoroSettings, workMins: clamped });
                  }
                  if (phase === 'work' && !running) setSecondsLeft(clamped * 60);
                }}
                className="w-full px-2.5 py-1.5 text-xs font-mono bg-white/80 border border-[#7F011F]/15 rounded-xl"
              />
            </div>
            <div>
              <label className="block text-[11px] text-[#1F1215]/60 mb-1">Short Break (m)</label>
              <input
                type="number"
                inputMode="numeric"
                min={1}
                max={60}
                value={shortBreakDraft}
                onChange={(e) => {
                  const raw = e.target.value;
                  setShortBreakDraft(raw);
                  if (raw.trim() === '') return;
                  const parsed = Math.round(Number(raw));
                  if (!Number.isFinite(parsed) || parsed < 1) return;
                  const clamped = Math.min(60, parsed);
                  store.setPomodoroSettings({ ...pomodoroSettings, shortBreakMins: clamped });
                  if (phase === 'shortBreak' && !running) setSecondsLeft(clamped * 60);
                }}
                onBlur={() => {
                  const parsed = Math.round(Number(shortBreakDraft));
                  const clamped =
                    shortBreakDraft.trim() === '' || !Number.isFinite(parsed) || parsed < 1
                      ? pomodoroSettings.shortBreakMins
                      : Math.min(60, parsed);
                  setShortBreakDraft(String(clamped));
                  if (clamped !== pomodoroSettings.shortBreakMins) {
                    store.setPomodoroSettings({ ...pomodoroSettings, shortBreakMins: clamped });
                  }
                  if (phase === 'shortBreak' && !running) setSecondsLeft(clamped * 60);
                }}
                className="w-full px-2.5 py-1.5 text-xs font-mono bg-white/80 border border-[#7F011F]/15 rounded-xl"
              />
            </div>
            <div>
              <label className="block text-[11px] text-[#1F1215]/60 mb-1">Long Break (m)</label>
              <input
                type="number"
                inputMode="numeric"
                min={1}
                max={90}
                value={longBreakDraft}
                onChange={(e) => {
                  const raw = e.target.value;
                  setLongBreakDraft(raw);
                  if (raw.trim() === '') return;
                  const parsed = Math.round(Number(raw));
                  if (!Number.isFinite(parsed) || parsed < 1) return;
                  const clamped = Math.min(90, parsed);
                  store.setPomodoroSettings({ ...pomodoroSettings, longBreakMins: clamped });
                  if (phase === 'longBreak' && !running) setSecondsLeft(clamped * 60);
                }}
                onBlur={() => {
                  const parsed = Math.round(Number(longBreakDraft));
                  const clamped =
                    longBreakDraft.trim() === '' || !Number.isFinite(parsed) || parsed < 1
                      ? pomodoroSettings.longBreakMins
                      : Math.min(90, parsed);
                  setLongBreakDraft(String(clamped));
                  if (clamped !== pomodoroSettings.longBreakMins) {
                    store.setPomodoroSettings({ ...pomodoroSettings, longBreakMins: clamped });
                  }
                  if (phase === 'longBreak' && !running) setSecondsLeft(clamped * 60);
                }}
                className="w-full px-2.5 py-1.5 text-xs font-mono bg-white/80 border border-[#7F011F]/15 rounded-xl"
              />
            </div>
          </div>
        </section>

        {/* Right: Manual Focus Session Tracker + 28-Day Streak Strip */}
        <div className="xl:col-span-6 space-y-6">
          <section className="glass-board rounded-2xl p-5 space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="font-display text-base font-semibold text-[#1F1215]">
                28-Day Study Consistency
              </h3>
              <span className="text-xs text-[#2D5F4E] font-medium">
                Target: {dailyStudyGoalHours.toFixed(1)}h/day
              </span>
            </div>
            <div className="grid grid-cols-14 gap-1.5">
              {streakDays.map((day) => {
                const mins = store.metrics.minsByDate.get(day) || 0;
                const hrs = mins / 60;
                let shade = 'bg-[#7F011F]/10';
                if (hrs > 0 && hrs < 1.5) shade = 'bg-[#2D5F4E]/35';
                else if (hrs >= 1.5 && hrs < 3.5) shade = 'bg-[#2D5F4E]/70';
                else if (hrs >= 3.5) shade = 'bg-[#7F011F]';
                return (
                  <div
                    key={day}
                    title={`${formatReadableDate(day)}: ${hrs.toFixed(1)}h`}
                    className={`h-6 rounded-[5px] ${shade} ${
                      day === today ? 'ring-2 ring-[#7F011F] ring-offset-1 ring-offset-[#F5EBD0]' : ''
                    }`}
                  />
                );
              })}
            </div>
            <div className="flex items-center justify-between text-[11px] text-[#1F1215]/50">
              <span>4 weeks ago</span>
              <span>Today</span>
            </div>
          </section>

          <section className="glass-board rounded-2xl p-5 space-y-4">
            <h3 className="font-display text-base font-semibold text-[#1F1215]">
              Log Focus Session
            </h3>
            <form onSubmit={handleManualAdd} className="space-y-3">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <select
                  value={manualSubjectId}
                  onChange={(e) => setManualSubjectId(e.target.value)}
                  className="px-3 py-2 text-xs bg-white/80 border border-[#7F011F]/15 rounded-xl"
                >
                  {subjects.length === 0 ? (
                    <option value="">{t.examples.generalSubject}</option>
                  ) : (
                    subjects.map((s) => (
                      <option key={s.id} value={s.id}>
                        {s.code} · {s.name}
                      </option>
                    ))
                  )}
                </select>
                <div className="flex gap-2">
                  <select
                    value={manualMode}
                    onChange={(e) => setManualMode(e.target.value as 'Deep Work' | 'Pomodoro')}
                    className="flex-1 px-2.5 py-2 text-xs bg-white/80 border border-[#7F011F]/15 rounded-xl"
                  >
                    <option value="Deep Work">Deep Work</option>
                    <option value="Pomodoro">Pomodoro</option>
                  </select>
                  <input
                    type="number"
                    min={5}
                    max={480}
                    value={manualMins}
                    onChange={(e) => setManualMins(Number(e.target.value))}
                    className="w-24 px-2.5 py-2 text-xs font-mono bg-white/80 border border-[#7F011F]/15 rounded-xl"
                    placeholder="Mins"
                  />
                </div>
              </div>

              <input
                type="text"
                value={manualTopic}
                onChange={(e) => setManualTopic(e.target.value)}
                placeholder="Topic or task completed..."
                className="w-full px-3 py-2 text-xs bg-white/80 border border-[#7F011F]/15 rounded-xl focus:outline-none focus:border-[#7F011F]"
              />

              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-1.5 text-xs">
                  <span className="text-[#1F1215]/70">Focus quality:</span>
                  {([1, 2, 3, 4, 5] as const).map((r) => (
                    <BubbleButton
                      key={r}
                      tone={manualRating === r ? 'sage' : 'glass'}
                      size="xs"
                      radius={10}
                      onClick={() => setManualRating(r)}
                      style={{ minHeight: '2.1em', minWidth: '2.1em', padding: '0 0.45em' }}
                      className="font-mono text-xs tabular-nums"
                    >
                      {r}
                    </BubbleButton>
                  ))}
                </div>
                <BubbleButton
                  type="submit"
                  tone="wine"
                  size="sm"
                  className="text-xs font-semibold"
                >
                  <Plus className="h-3.5 w-3.5" />
                  Record Session
                </BubbleButton>
              </div>
            </form>
          </section>
        </div>
      </div>

      {/* Pomodoro & Focus Session Log Table */}
      <section className="glass-board rounded-2xl overflow-hidden">
        <div className="px-5 py-4 border-b border-[#7F011F]/10 flex items-center justify-between">
          <h3 className="font-display text-base font-semibold text-[#1F1215]">
            Pomodoro & Focus Session Log
          </h3>
          <span className="text-xs font-mono text-[#2D5F4E] tabular-nums font-medium">
            {sessions.length} sessions recorded
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-[#7F011F]/5 border-b border-[#7F011F]/10 text-[#1F1215]/70">
                <th className="px-5 py-3 font-semibold">Date & Time</th>
                <th className="px-4 py-3 font-semibold">Subject</th>
                <th className="px-4 py-3 font-semibold">Topic</th>
                <th className="px-4 py-3 font-semibold">Mode</th>
                <th className="px-4 py-3 font-semibold text-right">Duration</th>
                <th className="px-4 py-3 font-semibold text-right">Focus</th>
                <th className="px-4 py-3 font-semibold text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#7F011F]/10">
              {sessions.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-5 py-8 text-center text-[#1F1215]/45">
                    No study sessions logged yet. Start the Pomodoro timer or record a deep work session above.
                  </td>
                </tr>
              ) : (
                sessions.map((s) => {
                  const subj = subjectMap.get(s.subjectId);
                  return (
                    <tr key={s.id} className="hover:bg-white/45">
                      <td className="px-5 py-3 font-mono tabular-nums text-[#1F1215]/70 whitespace-nowrap">
                        {formatReadableDate(s.date)} · {s.startTime}
                      </td>
                      <td className="px-4 py-3 whitespace-nowrap">
                        {subj ? (
                          <span className="inline-flex items-center gap-1.5 text-[#1F1215] font-medium">
                            <span
                              className="inline-block h-2 w-2 rounded-[2px]"
                              style={{ backgroundColor: subj.color }}
                            />
                            {subj.code}
                          </span>
                        ) : (
                          'General'
                        )}
                      </td>
                      <td className="px-4 py-3 text-[#1F1215] font-medium">{s.topic}</td>
                      <td className="px-4 py-3 text-[#2D5F4E] font-medium">{s.mode}</td>
                      <td className="px-4 py-3 text-right font-mono tabular-nums text-[#1F1215]">
                        {s.durationMinutes}m
                      </td>
                      <td className="px-4 py-3 text-right font-mono tabular-nums text-[#7F011F] font-semibold">
                        {s.focusRating}/5
                      </td>
                      <td className="px-4 py-3 text-right">
                        <button
                          type="button"
                          onClick={() => store.deleteSession(s.id)}
                          className="p-1 text-[#1F1215]/40 hover:text-[#7F011F]"
                          aria-label="Delete session"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </section>

      {/* Timer Completion Pop-Up Modal */}
      <AnimatePresence>
        {completionModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="fixed inset-0 z-50 no-print flex items-center justify-center p-4 bg-[#1F1215]/55 backdrop-blur-sm"
            onClick={() => {
              setCompletionModal(null);
              switchPhase('work');
            }}
            role="dialog"
            aria-modal="true"
            aria-labelledby="timer-complete-title"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.94, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 8 }}
              transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
              onClick={(e) => e.stopPropagation()}
              className="glass-board rounded-2xl max-w-md w-full overflow-hidden shadow-2xl border border-white/70"
            >
              <div
                className={`px-6 py-5 flex items-start justify-between gap-4 ${
                  completionModal.finishedPhase === 'work'
                    ? 'glass-wine-hero'
                    : 'bg-[#2D5F4E] text-[#F5EBD0]'
                }`}
              >
                <div className="flex items-start gap-3">
                  <div className="mt-0.5 p-2 rounded-xl bg-white/15 shrink-0">
                    {completionModal.finishedPhase === 'work' ? (
                      <CheckCircle2 className="h-5 w-5 text-[#F5EBD0]" />
                    ) : (
                      <Coffee className="h-5 w-5 text-[#F5EBD0]" />
                    )}
                  </div>
                  <div>
                    <div className="text-xs font-mono text-[#F5EBD0]/80 tabular-nums">
                      {completionModal.minutes} min interval finished
                    </div>
                    <h3
                      id="timer-complete-title"
                      className="font-display text-xl font-bold text-[#F5EBD0] mt-0.5"
                    >
                      {completionModal.finishedPhase === 'work'
                        ? 'Focus Session Complete'
                        : completionModal.finishedPhase === 'shortBreak'
                        ? 'Short Break Complete'
                        : 'Long Break Complete'}
                    </h3>
                  </div>
                </div>
                <BubbleIconButton
                  tone="wine-glass"
                  size="xs"
                  onClick={() => {
                    setCompletionModal(null);
                    switchPhase('work');
                  }}
                  aria-label="Close timer completion popup"
                >
                  <X className="h-3.5 w-3.5" />
                </BubbleIconButton>
              </div>

              <div className="p-6 space-y-5">
                {completionModal.finishedPhase === 'work' ? (
                  <div className="space-y-3">
                    <div className="glass-subcard rounded-xl p-4 space-y-2">
                      <div className="flex items-center justify-between gap-2 text-xs text-[#1F1215]/65">
                        <span className="inline-flex items-center gap-1.5 font-medium text-[#1F1215]">
                          <span
                            className="inline-block h-2 w-2 rounded-[2px]"
                            style={{ backgroundColor: completionModal.subjectColor }}
                          />
                          {completionModal.subjectName}
                        </span>
                        <span className="font-mono tabular-nums text-[#2D5F4E] font-semibold">
                          Session #{completionModal.sessionCount}
                        </span>
                      </div>
                      <div className="text-sm font-semibold text-[#1F1215]">
                        {completionModal.topic}
                      </div>
                      <div className="text-xs text-[#1F1215]/60">
                        Automatically recorded to your study log and daily progress.
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center justify-end gap-2.5 pt-1">
                      <BubbleButton
                        tone="glass"
                        size="sm"
                        onClick={() => {
                          setCompletionModal(null);
                          switchPhase('work');
                        }}
                        className="text-xs font-medium"
                      >
                        Dismiss
                      </BubbleButton>
                      <BubbleButton
                        tone="wine"
                        size="sm"
                        onClick={() => {
                          setCompletionModal(null);
                          setPhase('work');
                          setSecondsLeft(pomodoroSettings.workMins * 60);
                          setRunning(true);
                        }}
                        className="text-xs font-semibold"
                      >
                        <Play className="h-3.5 w-3.5" />
                        Focus Again ({pomodoroSettings.workMins}m)
                      </BubbleButton>
                      {(() => {
                        const isLong = completionModal.sessionCount % 4 === 0;
                        const nextBreakPhase: TimerPhase = isLong ? 'longBreak' : 'shortBreak';
                        const breakMins = isLong
                          ? pomodoroSettings.longBreakMins
                          : pomodoroSettings.shortBreakMins;
                        return (
                          <BubbleButton
                            tone="sage"
                            size="sm"
                            onClick={() => {
                              setCompletionModal(null);
                              setPhase(nextBreakPhase);
                              setSecondsLeft(breakMins * 60);
                              setRunning(true);
                            }}
                            className="text-xs font-semibold"
                          >
                            <Coffee className="h-3.5 w-3.5" />
                            Start {isLong ? 'Long' : 'Short'} Break ({breakMins}m)
                          </BubbleButton>
                        );
                      })()}
                    </div>
                  </div>
                ) : (
                  <div className="space-y-4">
                    <p className="text-sm text-[#1F1215]/80">
                      Your recovery break is over. Ready to jump back into your next deep focus block?
                    </p>
                    <div className="flex flex-wrap items-center justify-end gap-2.5">
                      <BubbleButton
                        tone="glass"
                        size="sm"
                        onClick={() => {
                          setCompletionModal(null);
                          switchPhase('work');
                        }}
                        className="text-xs font-medium"
                      >
                        Dismiss
                      </BubbleButton>
                      <BubbleButton
                        tone="wine"
                        size="sm"
                        onClick={() => {
                          setCompletionModal(null);
                          setPhase('work');
                          setSecondsLeft(pomodoroSettings.workMins * 60);
                          setRunning(true);
                        }}
                        className="text-xs font-semibold"
                      >
                        <Play className="h-3.5 w-3.5" />
                        Start Focus ({pomodoroSettings.workMins}m)
                      </BubbleButton>
                    </div>
                  </div>
                )}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
