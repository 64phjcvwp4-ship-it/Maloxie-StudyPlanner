import React, { useEffect, useMemo, useRef, useState } from 'react';
import { motion } from 'motion/react';
import {
  ArrowUpRight,
  BookOpen,
  Check,
  ChevronLeft,
  ChevronRight,
  Coffee,
  Copy,
  GripVertical,
  Play,
  Plus,
  Sparkles,
  Trash2,
  X,
} from 'lucide-react';
import { useLanguage } from '../contexts/LanguageContext';
import { PlannerStore } from '../hooks/usePlannerStore';
import { BubbleButton, BubbleIconButton } from './BubbleButton';
import { NavSection, Priority, Task, TimeBlock } from '../types/planner';
import {
  addDays,
  formatFullDate,
  formatHourLabel,
  formatReadableDate,
  parseDateKey,
  todayKey,
} from '../utils/dates';
import { getGreetingForWindow } from '../utils/onboarding';
import { buildDailyScheduleTsv, copyTextToClipboard } from '../utils/sheets';

interface TodayDailyViewProps {
  store: PlannerStore;
  selectedDate: string;
  onSelectDate: (date: string) => void;
  onNavigate: (section: NavSection) => void;
  studentName?: string;
  onOpenOnboarding?: () => void;
}

const HOURS = Array.from({ length: 17 }, (_, i) => i + 6); // 06:00 .. 22:00

function priorityColorClass(p: Priority): string {
  if (p === 'High') return 'text-[#7F011F] font-semibold';
  if (p === 'Medium') return 'text-[#9A5B13] font-medium';
  return 'text-[#2D5F4E] font-medium';
}

export function TodayDailyView({
  store,
  selectedDate,
  onSelectDate,
  onNavigate,
  studentName,
  onOpenOnboarding,
}: TodayDailyViewProps) {
  const { subjects, tasks, timeBlocks, breaks, assignments } = store.state;
  const { locale, t } = useLanguage();
  const subjectMap = useMemo(() => new Map(subjects.map((s) => [s.id, s])), [subjects]);
  const dailyEntry = store.getDailyEntry(selectedDate);

  const [copiedDay, setCopiedDay] = useState(false);
  const copyTimerRef = useRef<number | null>(null);
  const [dragOverHour, setDragOverHour] = useState<number | null>(null);

  // Quick Add Time Block state
  const [blockTitle, setBlockTitle] = useState('');
  const [blockHour, setBlockHour] = useState<number>(9);
  const [blockDuration, setBlockDuration] = useState<number>(1);
  const [blockSubjectId, setBlockSubjectId] = useState<string>(subjects[0]?.id || '');
  const [blockPriority, setBlockPriority] = useState<Priority>('High');
  const [blockIsBreak, setBlockIsBreak] = useState(false);

  // Quick Add Task state
  const [taskTitle, setTaskTitle] = useState('');
  const [taskPriority, setTaskPriority] = useState<Priority>('High');
  const [taskSubjectId, setTaskSubjectId] = useState<string>(subjects[0]?.id || '');
  const [taskMins] = useState<number>(45);
  const [priorityFilter, setPriorityFilter] = useState<'All' | Priority>('All');
  const [subjectFilter, setSubjectFilter] = useState<string>('All');

  // Top 3 input
  const [top3Input, setTop3Input] = useState('');

  // Break quick input
  const [breakActivity, setBreakActivity] = useState('');
  const [breakTime, setBreakTime] = useState('15:00');
  const [breakDuration, setBreakDuration] = useState(15);

  useEffect(() => {
    return () => {
      if (copyTimerRef.current !== null) {
        window.clearTimeout(copyTimerRef.current);
      }
    };
  }, []);

  useEffect(() => {
    const firstId = subjects[0]?.id || '';
    if (!subjects.some((s) => s.id === blockSubjectId)) {
      setBlockSubjectId(firstId);
    }
    if (!subjects.some((s) => s.id === taskSubjectId)) {
      setTaskSubjectId(firstId);
    }
    if (subjectFilter !== 'All' && !subjects.some((s) => s.id === subjectFilter)) {
      setSubjectFilter('All');
    }
  }, [subjects, blockSubjectId, taskSubjectId, subjectFilter]);

  const [guideDismissed, setGuideDismissed] = useState<boolean>(() => {
    try {
      return localStorage.getItem('maloxie-quickstart-dismissed') === '1';
    } catch {
      return false;
    }
  });

  const isNewUserWorkspace =
    subjects.length === 0 &&
    tasks.length === 0 &&
    timeBlocks.length === 0 &&
    store.state.sessions.length === 0;

  const dismissGuide = () => {
    setGuideDismissed(true);
    try {
      localStorage.setItem('maloxie-quickstart-dismissed', '1');
    } catch {
      // Ignore storage errors
    }
  };

  const dayBlocks = timeBlocks
    .filter((b) => b.date === selectedDate)
    .sort((a, b) => a.startHour - b.startHour);

  const dayBreaks = breaks.filter((b) => b.date === selectedDate);
  const daySessionsMins = store.metrics.minsByDate.get(selectedDate) || 0;
  const dayHoursNum = daySessionsMins / 60;
  const dayHours = dayHoursNum.toFixed(1);
  const goalHours = store.state.dailyStudyGoalHours;
  const goalPct = Math.min(100, Math.round((dayHoursNum / Math.max(0.5, goalHours)) * 100));

  const parsedSelected = parseDateKey(selectedDate);
  const dayBigNum = String(parsedSelected.getDate()).padStart(2, '0');
  const dayWeekday = parsedSelected.toLocaleDateString(locale, { weekday: 'long' });
  const dayMonthYear = parsedSelected.toLocaleDateString(locale, {
    month: 'long',
    year: 'numeric',
  });

  const filteredTasks = tasks.filter((t) => {
    if (priorityFilter !== 'All' && t.priority !== priorityFilter) return false;
    if (subjectFilter !== 'All' && t.subjectId !== subjectFilter) return false;
    return true;
  });

  const handleAddTop3 = (e: React.FormEvent) => {
    e.preventDefault();
    if (!top3Input.trim() || dailyEntry.top3.length >= 3) return;
    store.upsertDailyEntry(selectedDate, (entry) => ({
      ...entry,
      top3: [
        ...entry.top3,
        { id: `top3-${Date.now()}`, text: top3Input.trim(), done: false },
      ],
    }));
    setTop3Input('');
  };

  const handleToggleTop3 = (id: string) => {
    store.upsertDailyEntry(selectedDate, (entry) => ({
      ...entry,
      top3: entry.top3.map((item) =>
        item.id === id ? { ...item, done: !item.done } : item
      ),
    }));
  };

  const handleDeleteTop3 = (id: string) => {
    store.upsertDailyEntry(selectedDate, (entry) => ({
      ...entry,
      top3: entry.top3.filter((item) => item.id !== id),
    }));
  };

  const handleSetEnergy = (period: 'morning' | 'afternoon' | 'evening', level: number) => {
    store.upsertDailyEntry(selectedDate, (entry) => ({
      ...entry,
      energy: { ...entry.energy, [period]: level },
    }));
  };

  const handleAddBlock = (e: React.FormEvent) => {
    e.preventDefault();
    if (!blockTitle.trim()) return;
    store.addTimeBlock({
      date: selectedDate,
      startHour: blockHour,
      durationHours: blockDuration,
      title: blockTitle.trim(),
      subjectId: blockSubjectId || subjects[0]?.id || '',
      priority: blockPriority,
      completed: false,
      isBreak: blockIsBreak,
    });
    setBlockTitle('');
  };

  const handleAddTask = (e: React.FormEvent) => {
    e.preventDefault();
    if (!taskTitle.trim()) return;
    store.addTask({
      title: taskTitle.trim(),
      subjectId: taskSubjectId || subjects[0]?.id || '',
      priority: taskPriority,
      dueDate: selectedDate,
      estimatedMinutes: taskMins,
      completed: false,
    });
    setTaskTitle('');
  };

  const handleAddBreak = (e: React.FormEvent) => {
    e.preventDefault();
    if (!breakActivity.trim()) return;
    store.addBreak({
      date: selectedDate,
      time: breakTime,
      durationMinutes: breakDuration,
      activity: breakActivity.trim(),
      completed: false,
    });
    setBreakActivity('');
  };

  const handleDropOnHour = (e: React.DragEvent, hour: number) => {
    e.preventDefault();
    setDragOverHour(null);
    const taskId = e.dataTransfer.getData('text/task-id');
    const blockId = e.dataTransfer.getData('text/block-id');

    if (taskId) {
      const task = tasks.find((t) => t.id === taskId);
      if (!task) return;
      store.updateTaskSchedule(task.id, selectedDate, hour);
      store.addTimeBlock({
        date: selectedDate,
        startHour: hour,
        durationHours: Math.max(0.5, Math.round((task.estimatedMinutes / 60) * 2) / 2),
        title: task.title,
        subjectId: task.subjectId,
        priority: task.priority,
        completed: task.completed,
      });
    } else if (blockId) {
      store.moveTimeBlock(blockId, selectedDate, hour);
    }
  };

  const handleCopyDaySheets = async () => {
    const tsv = buildDailyScheduleTsv(selectedDate, timeBlocks, subjects);
    const ok = await copyTextToClipboard(tsv);
    if (ok) {
      setCopiedDay(true);
      if (copyTimerRef.current !== null) {
        window.clearTimeout(copyTimerRef.current);
      }
      copyTimerRef.current = window.setTimeout(() => setCopiedDay(false), 2000);
    }
  };

  const top3DoneCount = dailyEntry.top3.filter((i) => i.done).length;
  const scheduledHours = dayBlocks
    .filter((b) => !b.isBreak)
    .reduce((acc, b) => acc + b.durationHours, 0);
  const completedTasksCount = tasks.filter((t) => t.completed).length;

  // SVG Ring math
  const ringRadius = 46;
  const ringCircumference = 2 * Math.PI * ringRadius;
  const ringOffset = ringCircumference - (goalPct / 100) * ringCircumference;

  return (
    <div className="space-y-6">
      {/* New-User Quick-Start Visual Guide */}
      {isNewUserWorkspace && !guideDismissed && (
        <motion.section
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.25 }}
          className="glass-board rounded-2xl p-5 border border-[#7F011F]/20 space-y-4"
        >
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div className="flex items-start gap-3">
              <div className="h-9 w-9 rounded-xl bg-[#7F011F]/10 text-[#7F011F] flex items-center justify-center shrink-0">
                <Sparkles className="h-4.5 w-4.5" />
              </div>
              <div>
                <h2 className="font-display text-base font-bold text-[#1F1215]">
                  {t.examples.quickStartTitle}
                </h2>
                <p className="text-xs text-[#1F1215]/70 mt-0.5">
                  {t.examples.quickStartDesc}
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={dismissGuide}
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs text-[#1F1215]/55 hover:text-[#7F011F] hover:bg-[#7F011F]/5 transition-colors"
            >
              <X className="h-3.5 w-3.5" />
              <span>{t.examples.dismissGuide}</span>
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            <div className="rounded-xl border border-dashed border-[#7F011F]/25 bg-white/50 p-3.5 space-y-1.5">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-semibold text-[#7F011F]">{t.examples.step1Title}</span>
                <span className="text-[10px] font-mono uppercase tracking-wider px-1.5 py-0.5 rounded bg-[#7F011F]/10 text-[#7F011F]">
                  {t.examples.badge}
                </span>
              </div>
              <div className="text-xs font-medium text-[#1F1215]/80 font-mono">
                {t.examples.step1Example}
              </div>
            </div>

            <div className="rounded-xl border border-dashed border-[#7F011F]/25 bg-white/50 p-3.5 space-y-1.5">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-semibold text-[#2D5F4E]">{t.examples.step2Title}</span>
                <span className="text-[10px] font-mono uppercase tracking-wider px-1.5 py-0.5 rounded bg-[#2D5F4E]/10 text-[#2D5F4E]">
                  {t.examples.badge}
                </span>
              </div>
              <div className="text-xs font-medium text-[#1F1215]/80">
                {t.examples.step2Example}
              </div>
            </div>

            <div className="rounded-xl border border-dashed border-[#7F011F]/25 bg-white/50 p-3.5 space-y-1.5">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-semibold text-[#9A5B13]">{t.examples.step3Title}</span>
                <span className="text-[10px] font-mono uppercase tracking-wider px-1.5 py-0.5 rounded bg-[#9A5B13]/10 text-[#9A5B13]">
                  {t.examples.badge}
                </span>
              </div>
              <div className="text-xs font-medium text-[#1F1215]/80 font-mono">
                {t.examples.step3Example}
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            {onOpenOnboarding && (
              <BubbleButton
                tone="wine"
                size="sm"
                onClick={onOpenOnboarding}
                className="text-xs font-semibold"
              >
                <Sparkles className="h-3.5 w-3.5" />
                Start guided setup
              </BubbleButton>
            )}
            <BubbleButton
              tone={onOpenOnboarding ? 'glass' : 'wine'}
              size="sm"
              onClick={() => onNavigate('academics')}
              className="text-xs font-semibold"
            >
              <BookOpen className="h-3.5 w-3.5" />
              {t.examples.addFirstSubject}
            </BubbleButton>
            <BubbleButton
              tone="glass"
              size="sm"
              onClick={() => store.resetToSeed()}
              className="text-xs font-medium text-[#1F1215]/80"
            >
              {t.examples.loadSampleData}
            </BubbleButton>
          </div>
        </motion.section>
      )}

      {/* Row 1: Glassy Bento Hero (Left Wine Red Hero + Right Light Sand Calendar Agenda Board) */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 items-stretch">
        {/* Wine Red Hero Board */}
        <motion.section
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.25 }}
          className="xl:col-span-7 glass-wine-hero rounded-2xl p-6 flex flex-col justify-between gap-6"
        >
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-6">
            <div className="space-y-2 max-w-md">
              <div className="text-xs font-medium text-[#F5EBD0]/75 flex flex-wrap items-center gap-2">
                {studentName?.trim() && (
                  <>
                    <span className="text-[#F5EBD0]/90 font-semibold">
                      {getGreetingForWindow()}, {studentName.trim()}
                    </span>
                    <span aria-hidden="true" className="text-[#F5EBD0]/45">·</span>
                  </>
                )}
                <span>{formatFullDate(selectedDate, locale)}</span>
              </div>
              <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-[#F5EBD0] leading-tight">
                {t.daily.youreAt}{' '}
                <span className="font-mono tabular-nums">{dayHours}h</span> {t.daily.ofWord}{' '}
                <span className="font-mono tabular-nums">{goalHours.toFixed(1)}h</span> {t.daily.todayWord}
              </h2>
              <p className="text-xs text-[#F5EBD0]/80">
                {scheduledHours.toFixed(1)}h {t.daily.timeBlockedSummary} · {dayBlocks.filter((b) => b.completed).length}/{dayBlocks.length} {t.daily.blocksFinished}
              </p>
            </div>

            {/* Circular Goal Ring */}
            <div className="relative h-28 w-28 shrink-0 self-start sm:self-center">
              <svg className="h-28 w-28 -rotate-90" viewBox="0 0 112 112" aria-label={`${t.daily.dailyGoal} ${goalPct}%`}>
                <circle
                  cx="56"
                  cy="56"
                  r={ringRadius}
                  fill="none"
                  stroke="rgba(245, 235, 208, 0.18)"
                  strokeWidth="9"
                />
                <circle
                  cx="56"
                  cy="56"
                  r={ringRadius}
                  fill="none"
                  stroke="#F5EBD0"
                  strokeWidth="9"
                  strokeLinecap="round"
                  strokeDasharray={ringCircumference}
                  strokeDashoffset={ringOffset}
                  className="transition-all duration-500"
                />
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center">
                <span className="font-mono text-xl font-bold tabular-nums text-[#F5EBD0]">
                  {goalPct}%
                </span>
                <span className="text-[10px] text-[#F5EBD0]/75">{t.daily.dailyGoal}</span>
              </div>
            </div>
          </div>

          {/* 3 Mini Sub-Tiles + Action Row */}
          <div className="space-y-4">
            <div className="grid grid-cols-3 gap-3">
              <div className="rounded-xl bg-white/10 border border-[#F5EBD0]/15 px-3.5 py-2.5">
                <div className="font-mono text-lg font-semibold tabular-nums text-[#F5EBD0]">
                  {scheduledHours.toFixed(1)}h
                </div>
                <div className="text-[11px] text-[#F5EBD0]/75">{t.daily.timeBlocked}</div>
              </div>
              <div className="rounded-xl bg-white/10 border border-[#F5EBD0]/15 px-3.5 py-2.5">
                <div className="font-mono text-lg font-semibold tabular-nums text-[#F5EBD0]">
                  {top3DoneCount}/{Math.max(dailyEntry.top3.length, 3)}
                </div>
                <div className="text-[11px] text-[#F5EBD0]/75">{t.daily.top3Done}</div>
              </div>
              <div className="rounded-xl bg-white/10 border border-[#F5EBD0]/15 px-3.5 py-2.5">
                <div className="font-mono text-lg font-semibold tabular-nums text-[#F5EBD0]">
                  {store.metrics.streak}d
                </div>
                <div className="text-[11px] text-[#F5EBD0]/75">{t.daily.activeStreak}</div>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              <BubbleButton
                tone="sand"
                size="sm"
                onClick={() => onNavigate('sessions')}
                className="text-xs font-semibold"
              >
                <Play className="h-3.5 w-3.5" />
                {t.daily.startFocusTimer}
              </BubbleButton>
              <BubbleButton
                tone="wine-glass"
                size="sm"
                onClick={handleCopyDaySheets}
                className="text-xs font-medium"
              >
                {copiedDay ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                {copiedDay ? t.daily.copiedDay : t.daily.copyDay}
              </BubbleButton>
            </div>
          </div>
        </motion.section>

        {/* Right: Glass Calendar & Upcoming Agenda Board */}
        <motion.section
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.25, delay: 0.05 }}
          className="xl:col-span-5 glass-board rounded-2xl p-6 flex flex-col justify-between gap-4"
        >
          <div className="flex flex-wrap items-start justify-between gap-3 pb-4 border-b border-[#7F011F]/10">
            <div className="flex items-baseline gap-3">
              <span className="font-display text-4xl font-bold tabular-nums text-[#7F011F]">
                {dayBigNum}
              </span>
              <div>
                <div className="font-display text-sm font-semibold text-[#1F1215]">
                  {dayWeekday}
                </div>
                <div className="text-xs text-[#1F1215]/60">{dayMonthYear}</div>
              </div>
            </div>

            <div className="flex items-center gap-1.5">
              <div className="flex items-center gap-1.5">
                <BubbleIconButton
                  tone="glass"
                  size="xs"
                  onClick={() => onSelectDate(addDays(selectedDate, -1))}
                  className="text-[#7F011F]"
                  aria-label="Previous day"
                >
                  <ChevronLeft className="h-3.5 w-3.5" />
                </BubbleIconButton>
                <BubbleButton
                  tone="sand"
                  size="xs"
                  onClick={() => onSelectDate(todayKey())}
                  className="text-xs font-semibold"
                >
                  {t.daily.todayBtn}
                </BubbleButton>
                <BubbleIconButton
                  tone="glass"
                  size="xs"
                  onClick={() => onSelectDate(addDays(selectedDate, 1))}
                  className="text-[#7F011F]"
                  aria-label="Next day"
                >
                  <ChevronRight className="h-3.5 w-3.5" />
                </BubbleIconButton>
              </div>
              <input
                type="date"
                value={selectedDate}
                onChange={(e) => e.target.value && onSelectDate(e.target.value)}
                className="px-2.5 py-1.5 text-xs font-mono border border-[#7F011F]/15 rounded-xl bg-white/70 text-[#1F1215]"
                aria-label="Jump to date"
              />
            </div>
          </div>

          <div className="space-y-2 flex-1">
            <div className="text-xs font-semibold text-[#1F1215]/65">
              {t.daily.todaysAgenda}
            </div>
            {dayBlocks.length === 0 && assignments.filter((a) => a.dueDate === selectedDate).length === 0 ? (
              <div className="space-y-2.5 pt-1">
                <p className="text-xs text-[#1F1215]/55">
                  {t.daily.noScheduledBlocks} ({formatReadableDate(selectedDate, locale)})
                </p>
                <div className="rounded-xl border border-dashed border-[#7F011F]/25 bg-white/45 px-3 py-2.5 flex items-center justify-between gap-2 opacity-85">
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5 font-mono text-[11px] text-[#7F011F]/80">
                      <span className="px-1.5 py-0.5 rounded bg-[#7F011F]/10 text-[10px] font-semibold uppercase">
                        {t.examples.badge}
                      </span>
                      <span>{t.examples.agendaExampleMeta}</span>
                    </div>
                    <div className="truncate text-xs font-medium text-[#1F1215]/75 mt-0.5">
                      {t.examples.agendaExampleTitle}
                    </div>
                  </div>
                  <span className="text-[11px] font-mono text-[#2D5F4E]/80 shrink-0">
                    {t.examples.agendaExampleTag}
                  </span>
                </div>
              </div>
            ) : (
              <div className="space-y-2">
                {dayBlocks.slice(0, 4).map((b) => {
                  const subj = subjectMap.get(b.subjectId);
                  return (
                    <div
                      key={b.id}
                      className="flex items-center justify-between gap-2 px-3 py-2 rounded-xl glass-subcard text-xs"
                    >
                      <div className="min-w-0">
                        <div className="font-mono text-[11px] text-[#7F011F] font-medium tabular-nums">
                          {formatHourLabel(b.startHour)} · {b.durationHours}h
                        </div>
                        <div className={`truncate ${b.completed ? 'line-through text-[#1F1215]/45' : 'font-medium text-[#1F1215]'}`}>
                          {b.title}
                        </div>
                      </div>
                      <span className="text-[11px] font-mono text-[#2D5F4E] shrink-0">
                        {b.isBreak ? t.daily.breakLabel : subj?.code || ''}
                      </span>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </motion.section>
      </div>

      {/* Row 2: 4-Column Glass KPI Board Row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <motion.div
          whileHover={{ y: -3 }}
          transition={{ duration: 0.16 }}
          className="glass-board rounded-2xl p-5 flex flex-col justify-between gap-4"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-[#1F1215]/65">{t.daily.deepWorkToday}</span>
            <BubbleIconButton
              tone="glass"
              size="xs"
              onClick={() => onNavigate('sessions')}
              className="text-[#7F011F]"
              aria-label="Open Pomodoro and Deep Work"
            >
              <ArrowUpRight className="h-3.5 w-3.5" />
            </BubbleIconButton>
          </div>
          <div>
            <div className="font-display text-3xl font-bold font-mono tabular-nums text-[#1F1215]">
              {dayHours}h
            </div>
            <div className="mt-1 text-xs font-medium text-[#2D5F4E]">
              {goalPct}% of {goalHours.toFixed(1)}h daily target
            </div>
          </div>
        </motion.div>

        <motion.div
          whileHover={{ y: -3 }}
          transition={{ duration: 0.16 }}
          className="glass-board rounded-2xl p-5 flex flex-col justify-between gap-4"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-[#1F1215]/65">Weekly Focus Hours</span>
            <BubbleIconButton
              tone="glass"
              size="xs"
              onClick={() => onNavigate('weekly')}
              className="text-[#7F011F]"
              aria-label="Open Weekly Planner"
            >
              <ArrowUpRight className="h-3.5 w-3.5" />
            </BubbleIconButton>
          </div>
          <div>
            <div className="font-display text-3xl font-bold font-mono tabular-nums text-[#1F1215]">
              {store.metrics.weekHours.toFixed(1)}h
            </div>
            <div className="mt-1 text-xs font-medium text-[#2D5F4E]">
              {store.metrics.monthHours.toFixed(1)}h logged this month
            </div>
          </div>
        </motion.div>

        {/* Highlighted Wine Red KPI Board (matching video's highlighted card) */}
        <motion.div
          whileHover={{ y: -3 }}
          transition={{ duration: 0.16 }}
          className="glass-wine-hero rounded-2xl p-5 flex flex-col justify-between gap-4"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-[#F5EBD0]/85">Tasks Completed</span>
            <BubbleIconButton
              tone="wine-glass"
              size="xs"
              onClick={() => onNavigate('academics')}
              aria-label="Open Academics"
            >
              <ArrowUpRight className="h-3.5 w-3.5" />
            </BubbleIconButton>
          </div>
          <div>
            <div className="font-display text-3xl font-bold font-mono tabular-nums text-[#F5EBD0]">
              {completedTasksCount}/{tasks.length}
            </div>
            <div className="mt-1 text-xs font-medium text-[#F5EBD0]/80">
              {tasks.filter((t) => !t.completed && t.priority === 'High').length} high-priority open
            </div>
          </div>
        </motion.div>

        <motion.div
          whileHover={{ y: -3 }}
          transition={{ duration: 0.16 }}
          className="glass-board rounded-2xl p-5 flex flex-col justify-between gap-4"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-[#1F1215]/65">Study Streak</span>
            <BubbleIconButton
              tone="glass"
              size="xs"
              onClick={() => onNavigate('sessions')}
              className="text-[#7F011F]"
              aria-label="View Streak History"
            >
              <ArrowUpRight className="h-3.5 w-3.5" />
            </BubbleIconButton>
          </div>
          <div>
            <div className="font-display text-3xl font-bold font-mono tabular-nums text-[#1F1215]">
              {store.metrics.streak}d
            </div>
            <div className="mt-1 text-xs font-medium text-[#2D5F4E]">
              Longest streak: {store.metrics.longestStreak} days
            </div>
          </div>
        </motion.div>
      </div>

      {/* Row 3: Daily Time-Blocked Schedule (Left 7 cols) + Top 3 / Tasks / Energy (Right 5 cols) */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        {/* Left: Hourly Time-Blocked Schedule */}
        <section className="xl:col-span-7 min-w-0 glass-board rounded-2xl overflow-hidden">
          <div className="px-5 py-4 border-b border-[#7F011F]/10 flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 className="font-display text-base font-semibold text-[#1F1215]">
                Daily Time-Blocked Schedule
              </h3>
              <p className="text-xs text-[#1F1215]/60">
                Drag tasks from the priority queue onto any hour slot, or add a block below.
              </p>
            </div>
          </div>

          {/* Inline Add Time Block Form */}
          <form
            onSubmit={handleAddBlock}
            className="px-5 py-3 bg-[#F5EBD0]/45 border-b border-[#7F011F]/10 grid grid-cols-1 sm:grid-cols-12 gap-2"
          >
            <input
              type="text"
              value={blockTitle}
              onChange={(e) => setBlockTitle(e.target.value)}
              placeholder={t.examples.blockPlaceholder}
              className="sm:col-span-4 px-3 py-2 text-xs bg-white/85 border border-[#7F011F]/15 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#7F011F]/20 focus:border-[#7F011F]"
            />
            <select
              value={blockHour}
              onChange={(e) => setBlockHour(Number(e.target.value))}
              className="sm:col-span-2 px-2 py-2 text-xs bg-white/85 border border-[#7F011F]/15 rounded-xl font-mono"
              aria-label="Start hour"
            >
              {HOURS.map((h) => (
                <option key={h} value={h}>
                  {formatHourLabel(h)}
                </option>
              ))}
            </select>
            <select
              value={blockDuration}
              onChange={(e) => setBlockDuration(Number(e.target.value))}
              className="sm:col-span-2 px-2 py-2 text-xs bg-white/85 border border-[#7F011F]/15 rounded-xl font-mono"
              aria-label="Duration"
            >
              <option value={0.5}>0.5h</option>
              <option value={1}>1.0h</option>
              <option value={1.5}>1.5h</option>
              <option value={2}>2.0h</option>
              <option value={3}>3.0h</option>
            </select>
            <select
              value={blockSubjectId}
              onChange={(e) => setBlockSubjectId(e.target.value)}
              className="sm:col-span-2 px-2 py-2 text-xs bg-white/85 border border-[#7F011F]/15 rounded-xl"
              aria-label="Subject"
            >
              {subjects.length === 0 ? (
                <option value="">{t.examples.generalSubject}</option>
              ) : (
                subjects.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.code}
                  </option>
                ))
              )}
            </select>
            <div className="sm:col-span-2 flex items-center gap-1.5">
              <BubbleIconButton
                tone={blockIsBreak ? 'sage' : 'glass'}
                size="sm"
                onClick={() => setBlockIsBreak((v) => !v)}
                title="Toggle break block"
                aria-label="Toggle break block"
              >
                <Coffee className="h-3.5 w-3.5" />
              </BubbleIconButton>
              <BubbleButton
                type="submit"
                tone="wine"
                size="sm"
                className="flex-1 text-xs font-semibold"
              >
                <Plus className="h-3.5 w-3.5" />
                Add
              </BubbleButton>
            </div>
          </form>

          {/* Hour Slots */}
          {dayBlocks.length === 0 && (
            <div className="px-5 py-2.5 bg-[#7F011F]/5 border-b border-[#7F011F]/10 text-xs text-[#1F1215]/70 flex items-center gap-2">
              <span className="px-1.5 py-0.5 rounded bg-[#7F011F]/10 text-[#7F011F] font-mono text-[10px] font-semibold uppercase shrink-0">
                {t.examples.badge}
              </span>
              <span>{t.examples.scheduleExampleHint}</span>
            </div>
          )}
          <div className="divide-y divide-[#7F011F]/10">
            {HOURS.map((hr) => {
              const slotBlocks: TimeBlock[] = dayBlocks.filter(
                (b) => Math.floor(b.startHour) === hr
              );
              const isDropTarget = dragOverHour === hr;

              return (
                <div
                  key={hr}
                  onDragOver={(e) => {
                    e.preventDefault();
                    setDragOverHour(hr);
                  }}
                  onDragLeave={() => setDragOverHour(null)}
                  onDrop={(e) => handleDropOnHour(e, hr)}
                  className={`flex min-h-[52px] transition-colors ${
                    isDropTarget ? 'bg-[#7F011F]/10' : 'hover:bg-white/40'
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => setBlockHour(hr)}
                    title="Click to set form start hour"
                    className="w-16 sm:w-24 shrink-0 px-2 sm:px-4 py-3 text-left font-mono text-[11px] sm:text-xs tabular-nums text-[#1F1215]/50 hover:text-[#7F011F] border-r border-[#7F011F]/10"
                  >
                    {formatHourLabel(hr)}
                  </button>

                  <div className="flex-1 min-w-0 px-2.5 sm:px-3 py-2 space-y-1.5">
                    {slotBlocks.length === 0 ? (
                      dayBlocks.length === 0 && !isDropTarget && (hr === 9 || hr === 11) ? (
                        <div className="pointer-events-none flex items-center justify-between gap-3 px-3 py-2 rounded-xl border border-dashed border-[#7F011F]/25 bg-white/40 opacity-75">
                          <div className="min-w-0">
                            <div className="text-xs font-medium text-[#1F1215]/80 truncate">
                              {hr === 9
                                ? t.examples.scheduleExampleTitle
                                : `${t.daily.breakLabel}: ${t.examples.scheduleExampleBreak}`}
                            </div>
                            <div className="flex items-center gap-2 text-[11px] text-[#1F1215]/55 font-mono">
                              <span>{hr === 9 ? `${t.examples.subjectsEmptyCode} · 09:00 (1.5h)` : '11:00 (0.5h)'}</span>
                            </div>
                          </div>
                          <span className="px-1.5 py-0.5 rounded bg-[#7F011F]/10 text-[#7F011F] font-mono text-[10px] font-semibold uppercase shrink-0">
                            {t.examples.badge}
                          </span>
                        </div>
                      ) : (
                        <div className="h-full flex items-center text-xs text-[#1F1215]/30 select-none">
                          {isDropTarget ? 'Drop here to schedule at ' + formatHourLabel(hr) : ''}
                        </div>
                      )
                    ) : (
                      slotBlocks.map((b) => {
                        const subj = subjectMap.get(b.subjectId);
                        return (
                          <div
                            key={b.id}
                            draggable
                            onDragStart={(e) => e.dataTransfer.setData('text/block-id', b.id)}
                            className={`flex items-center justify-between gap-3 px-3 py-2 rounded-xl border transition-colors ${
                              b.isBreak
                                ? 'bg-[#2D5F4E]/10 border-[#2D5F4E]/25'
                                : 'glass-subcard'
                            }`}
                          >
                            <div className="flex items-center gap-2 sm:gap-2.5 flex-1 min-w-0">
                              <GripVertical className="h-3.5 w-3.5 text-[#1F1215]/30 cursor-grab shrink-0" />
                              <input
                                type="checkbox"
                                checked={b.completed}
                                onChange={() => store.toggleTimeBlock(b.id)}
                                className="h-4 w-4 rounded border-[#7F011F]/30 accent-[#7F011F] shrink-0"
                                aria-label={`Mark ${b.title} complete`}
                              />
                              <div className="flex-1 min-w-0">
                                <div
                                  className={`text-sm truncate ${
                                    b.completed
                                      ? 'line-through text-[#1F1215]/45'
                                      : 'font-medium text-[#1F1215]'
                                  }`}
                                >
                                  {b.isBreak ? `Break: ${b.title}` : b.title}
                                </div>
                                <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-[#1F1215]/60">
                                  {subj && !b.isBreak && (
                                    <>
                                      <span className="inline-flex items-center gap-1.5">
                                        <span
                                          className="inline-block h-2 w-2 rounded-[2px]"
                                          style={{ backgroundColor: subj.color }}
                                        />
                                        <span>{subj.code}</span>
                                      </span>
                                      <span aria-hidden="true">·</span>
                                    </>
                                  )}
                                  <span className="font-mono tabular-nums">
                                    {formatHourLabel(b.startHour)} ({b.durationHours}h)
                                  </span>
                                  {!b.isBreak && (
                                    <>
                                      <span aria-hidden="true">·</span>
                                      <span className={priorityColorClass(b.priority)}>
                                        {b.priority}
                                      </span>
                                    </>
                                  )}
                                </div>
                              </div>
                            </div>

                            <button
                              type="button"
                              onClick={() => store.deleteTimeBlock(b.id)}
                              className="p-1.5 text-[#1F1215]/40 hover:text-[#7F011F] rounded transition-colors shrink-0"
                              aria-label="Delete time block"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        );
                      })
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* Right Column: Top 3 Priorities + Draggable Task Queue + Energy & Breaks */}
        <div className="xl:col-span-5 min-w-0 space-y-6">
          {/* Top 3 Priorities */}
          <section className="glass-board rounded-2xl p-5 space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="font-display text-base font-semibold text-[#1F1215]">
                  Top 3 Priorities Today
                </h3>
                <p className="text-xs text-[#1F1215]/60">
                  The three outcomes that define a successful study day.
                </p>
              </div>
              <span className="font-mono text-xs tabular-nums text-[#7F011F] font-semibold">
                {top3DoneCount}/3
              </span>
            </div>

            <ul className="divide-y divide-[#7F011F]/10">
              {dailyEntry.top3.length === 0 ? (
                <li className="py-2.5 space-y-2">
                  <div className="text-xs text-[#1F1215]/50">
                    No top priorities set for {formatReadableDate(selectedDate, locale)}. Add up to 3 below.
                  </div>
                  <div className="space-y-1.5">
                    {[t.examples.top3Example1, t.examples.top3Example2, t.examples.top3Example3].map(
                      (ex, idx) => (
                        <div
                          key={ex}
                          className="flex items-center justify-between gap-2 px-2.5 py-1.5 rounded-lg border border-dashed border-[#7F011F]/20 bg-white/40 text-xs text-[#1F1215]/65"
                        >
                          <span className="truncate">
                            <span className="font-mono text-[#7F011F]/70 mr-1.5 font-semibold">
                              0{idx + 1}.
                            </span>
                            {ex}
                          </span>
                          <span className="text-[10px] font-mono uppercase px-1.5 py-0.5 rounded bg-[#7F011F]/10 text-[#7F011F] shrink-0">
                            {t.examples.badge}
                          </span>
                        </div>
                      )
                    )}
                  </div>
                </li>
              ) : (
                dailyEntry.top3.map((item, index) => (
                  <li key={item.id} className="py-2.5 flex items-center justify-between gap-3">
                    <label className="flex items-start gap-2.5 cursor-pointer flex-1 min-w-0">
                      <input
                        type="checkbox"
                        checked={item.done}
                        onChange={() => handleToggleTop3(item.id)}
                        className="mt-0.5 h-4 w-4 rounded accent-[#2D5F4E]"
                      />
                      <span
                        className={`text-sm ${
                          item.done ? 'line-through text-[#1F1215]/45' : 'text-[#1F1215]'
                        }`}
                      >
                        <span className="font-mono text-xs text-[#7F011F] mr-1.5 font-semibold">
                          0{index + 1}.
                        </span>
                        {item.text}
                      </span>
                    </label>
                    <button
                      type="button"
                      onClick={() => handleDeleteTop3(item.id)}
                      className="p-1 text-[#1F1215]/40 hover:text-[#7F011F]"
                      aria-label="Remove priority"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </li>
                ))
              )}
            </ul>

            {dailyEntry.top3.length < 3 && (
              <form onSubmit={handleAddTop3} className="flex gap-2">
                <input
                  type="text"
                  value={top3Input}
                  onChange={(e) => setTop3Input(e.target.value)}
                  placeholder={t.examples.top3Placeholder}
                  className="flex-1 px-3 py-2 text-xs bg-white/80 border border-[#7F011F]/15 rounded-xl focus:outline-none focus:border-[#7F011F]"
                />
                <BubbleButton
                  type="submit"
                  tone="wine"
                  size="sm"
                  className="text-xs font-semibold"
                >
                  Add
                </BubbleButton>
              </form>
            )}
          </section>

          {/* Priority Task Queue (Draggable into Schedule) */}
          <section className="glass-board rounded-2xl p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h3 className="font-display text-base font-semibold text-[#1F1215]">
                  Priority Task Queue
                </h3>
                <p className="text-xs text-[#1F1215]/60">
                  Drag any task onto an hour slot to time-block it.
                </p>
              </div>
              <select
                value={subjectFilter}
                onChange={(e) => setSubjectFilter(e.target.value)}
                className="px-2.5 py-1.5 text-xs bg-white/80 border border-[#7F011F]/15 rounded-xl"
                aria-label="Filter tasks by subject"
              >
                <option value="All">All Subjects</option>
                {subjects.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.code}
                  </option>
                ))}
              </select>
            </div>

            <div className="flex items-center gap-1.5 flex-wrap">
              {(['All', 'High', 'Medium', 'Low'] as const).map((level) => (
                <BubbleButton
                  key={level}
                  tone={priorityFilter === level ? 'wine' : 'glass'}
                  size="xs"
                  onClick={() => setPriorityFilter(level)}
                  className="flex-1 text-xs font-medium"
                >
                  {level}
                </BubbleButton>
              ))}
            </div>

            <form onSubmit={handleAddTask} className="grid grid-cols-12 gap-2">
              <input
                type="text"
                value={taskTitle}
                onChange={(e) => setTaskTitle(e.target.value)}
                placeholder={t.examples.taskPlaceholder}
                className="col-span-12 sm:col-span-6 px-3 py-2 text-xs bg-white/80 border border-[#7F011F]/15 rounded-xl focus:outline-none focus:border-[#7F011F]"
              />
              <select
                value={taskPriority}
                onChange={(e) => setTaskPriority(e.target.value as Priority)}
                className="col-span-4 sm:col-span-2 px-2 py-2 text-xs bg-white/80 border border-[#7F011F]/15 rounded-xl"
                aria-label="Task priority"
              >
                <option value="High">High</option>
                <option value="Medium">Med</option>
                <option value="Low">Low</option>
              </select>
              <select
                value={taskSubjectId}
                onChange={(e) => setTaskSubjectId(e.target.value)}
                className="col-span-4 sm:col-span-2 px-2 py-2 text-xs bg-white/80 border border-[#7F011F]/15 rounded-xl"
                aria-label="Task subject"
              >
                {subjects.length === 0 ? (
                  <option value="">{t.examples.generalSubject}</option>
                ) : (
                  subjects.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.code}
                    </option>
                  ))
                )}
              </select>
              <BubbleButton
                type="submit"
                tone="wine"
                size="sm"
                className="col-span-4 sm:col-span-2 text-xs font-semibold"
              >
                Add
              </BubbleButton>
            </form>

            <ul className="divide-y divide-[#7F011F]/10 max-h-[300px] overflow-y-auto">
              {filteredTasks.length === 0 ? (
                tasks.length === 0 ? (
                  <li className="py-3">
                    <div className="px-3 py-2.5 rounded-xl border border-dashed border-[#7F011F]/25 bg-white/45 flex items-center justify-between gap-2">
                      <div className="min-w-0">
                        <div className="text-xs font-medium text-[#1F1215]/80 truncate">
                          {t.examples.taskExampleTitle}
                        </div>
                        <div className="text-[11px] font-mono text-[#1F1215]/55">
                          {t.examples.taskExampleMeta}
                        </div>
                      </div>
                      <span className="text-[10px] font-mono uppercase px-1.5 py-0.5 rounded bg-[#7F011F]/10 text-[#7F011F] shrink-0">
                        {t.examples.badge}
                      </span>
                    </div>
                  </li>
                ) : (
                  <li className="py-5 text-center text-xs text-[#1F1215]/45">
                    No tasks match this filter.
                  </li>
                )
              ) : (
                filteredTasks.map((t: Task) => {
                  const subj = subjectMap.get(t.subjectId);
                  return (
                    <li
                      key={t.id}
                      draggable
                      onDragStart={(e) => e.dataTransfer.setData('text/task-id', t.id)}
                      className="py-2.5 flex items-center justify-between gap-2 group cursor-grab active:cursor-grabbing"
                    >
                      <div className="flex items-start gap-2.5 min-w-0">
                        <GripVertical className="h-4 w-4 text-[#1F1215]/30 mt-0.5 shrink-0" />
                        <input
                          type="checkbox"
                          checked={t.completed}
                          onChange={() => store.toggleTask(t.id)}
                          className="mt-0.5 h-4 w-4 rounded accent-[#2D5F4E] shrink-0"
                        />
                        <div className="min-w-0">
                          <div
                            className={`text-sm truncate ${
                              t.completed ? 'line-through text-[#1F1215]/45' : 'text-[#1F1215]'
                            }`}
                          >
                            {t.title}
                          </div>
                          <div className="flex items-center gap-1.5 text-xs text-[#1F1215]/60">
                            <span className={priorityColorClass(t.priority)}>{t.priority}</span>
                            {subj && (
                              <>
                                <span aria-hidden="true">·</span>
                                <span className="inline-flex items-center gap-1">
                                  <span
                                    className="inline-block h-2 w-2 rounded-[2px]"
                                    style={{ backgroundColor: subj.color }}
                                  />
                                  {subj.code}
                                </span>
                              </>
                            )}
                            <span aria-hidden="true">·</span>
                            <span className="font-mono tabular-nums">{t.estimatedMinutes}m</span>
                            {t.scheduledDate && (
                              <>
                                <span aria-hidden="true">·</span>
                                <span>{formatReadableDate(t.scheduledDate)}</span>
                              </>
                            )}
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center gap-1 shrink-0">
                        <BubbleButton
                          tone="sand"
                          size="xs"
                          onClick={() => {
                            store.addTimeBlock({
                              date: selectedDate,
                              startHour: blockHour,
                              durationHours: Math.max(0.5, Math.round((t.estimatedMinutes / 60) * 2) / 2),
                              title: t.title,
                              subjectId: t.subjectId,
                              priority: t.priority,
                              completed: t.completed,
                            });
                            store.updateTaskSchedule(t.id, selectedDate, blockHour);
                          }}
                          className="text-[11px] font-semibold"
                          title="Assign to selected start hour"
                        >
                          Schedule
                        </BubbleButton>
                        <button
                          type="button"
                          onClick={() => store.deleteTask(t.id)}
                          className="p-1 text-[#1F1215]/40 hover:text-[#7F011F]"
                          aria-label="Delete task"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </li>
                  );
                })
              )}
            </ul>
          </section>

          {/* Energy Level Tracker & Break Planner */}
          <section className="glass-board rounded-2xl p-5 space-y-4">
            <h3 className="font-display text-base font-semibold text-[#1F1215]">
              Energy & Break Planner
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {(['morning', 'afternoon', 'evening'] as const).map((period) => (
                <div key={period} className="space-y-1.5 min-w-0">
                  <div className="text-xs font-medium text-[#1F1215]/70 capitalize">{period}</div>
                  <div className="flex items-center gap-1">
                    {[1, 2, 3, 4, 5].map((lvl) => (
                      <BubbleButton
                        key={lvl}
                        tone={dailyEntry.energy[period] === lvl ? 'sage' : 'glass'}
                        size="xs"
                        radius={10}
                        onClick={() => handleSetEnergy(period, lvl)}
                        style={{ minHeight: '2em', padding: '0 0.35em' }}
                        className="flex-1 min-w-0 text-xs font-mono tabular-nums"
                      >
                        {lvl}
                      </BubbleButton>
                    ))}
                  </div>
                </div>
              ))}
            </div>

            <div className="pt-3 border-t border-[#7F011F]/10 space-y-2.5">
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-medium text-[#1F1215]/75">
                <span>Scheduled Breaks ({formatReadableDate(selectedDate)})</span>
                <span className="font-mono text-[#2D5F4E]">
                  {dayBreaks.filter((b) => b.completed).length}/{dayBreaks.length} taken
                </span>
              </div>

              <form onSubmit={handleAddBreak} className="grid grid-cols-12 gap-2">
                <input
                  type="time"
                  value={breakTime}
                  onChange={(e) => setBreakTime(e.target.value)}
                  aria-label="Break time"
                  className="col-span-5 sm:col-span-3 min-w-0 px-2 py-1.5 text-xs font-mono border border-[#7F011F]/15 rounded-xl bg-white/80"
                />
                <input
                  type="text"
                  value={breakActivity}
                  onChange={(e) => setBreakActivity(e.target.value)}
                  placeholder={t.examples.breakPlaceholder}
                  aria-label="Break activity"
                  className="col-span-12 sm:col-span-5 min-w-0 px-2.5 py-1.5 text-xs border border-[#7F011F]/15 rounded-xl bg-white/80 order-first sm:order-none"
                />
                <select
                  value={breakDuration}
                  onChange={(e) => setBreakDuration(Number(e.target.value))}
                  aria-label="Break duration"
                  className="col-span-4 sm:col-span-2 min-w-0 px-2 py-1.5 text-xs font-mono border border-[#7F011F]/15 rounded-xl bg-white/80"
                >
                  <option value={5}>5m</option>
                  <option value={15}>15m</option>
                  <option value={30}>30m</option>
                  <option value={45}>45m</option>
                </select>
                <BubbleButton
                  type="submit"
                  tone="sage"
                  size="sm"
                  className="col-span-3 sm:col-span-2 text-xs font-semibold"
                >
                  Add
                </BubbleButton>
              </form>

              <ul className="divide-y divide-[#7F011F]/10">
                {dayBreaks.length === 0 ? (
                  <li className="py-2">
                    <div className="px-3 py-2 rounded-xl border border-dashed border-[#2D5F4E]/25 bg-white/40 flex items-center justify-between gap-2 text-xs">
                      <div className="flex items-center gap-2 min-w-0">
                        <span className="font-mono tabular-nums text-[#7F011F]/75">15:00</span>
                        <span className="truncate text-[#1F1215]/70">{t.examples.breakExampleText}</span>
                        <span className="text-[#1F1215]/45 font-mono">(15m)</span>
                      </div>
                      <span className="text-[10px] font-mono uppercase px-1.5 py-0.5 rounded bg-[#2D5F4E]/10 text-[#2D5F4E] shrink-0">
                        {t.examples.badge}
                      </span>
                    </div>
                  </li>
                ) : (
                  dayBreaks.map((brk) => (
                    <li key={brk.id} className="py-2 flex items-center justify-between gap-2 text-xs">
                      <label className="flex items-center gap-2 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={brk.completed}
                          onChange={() => store.toggleBreak(brk.id)}
                          className="h-3.5 w-3.5 rounded accent-[#2D5F4E]"
                        />
                        <span className="font-mono tabular-nums text-[#7F011F]">{brk.time}</span>
                        <span className={brk.completed ? 'line-through text-[#1F1215]/45' : 'text-[#1F1215]'}>
                          {brk.activity}
                        </span>
                        <span className="text-[#1F1215]/45 font-mono">({brk.durationMinutes}m)</span>
                      </label>
                      <button
                        type="button"
                        onClick={() => store.deleteBreak(brk.id)}
                        className="text-[#1F1215]/40 hover:text-[#7F011F]"
                        aria-label="Remove break"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </li>
                  ))
                )}
              </ul>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
