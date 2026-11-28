import React, { useState } from 'react';
import { motion } from 'motion/react';
import {
  ArrowUpRight,
  Check,
  ChevronLeft,
  ChevronRight,
  Coffee,
  Copy,
  GripVertical,
  Play,
  Plus,
  Printer,
  Trash2,
} from 'lucide-react';
import { PlannerStore } from '../hooks/usePlannerStore';
import { NavSection, Priority, Task, TimeBlock } from '../types/planner';
import {
  addDays,
  formatFullDate,
  formatHourLabel,
  formatReadableDate,
  parseDateKey,
  todayKey,
} from '../utils/dates';
import { buildDailyScheduleTsv, copyTextToClipboard } from '../utils/sheets';

interface TodayDailyViewProps {
  store: PlannerStore;
  selectedDate: string;
  onSelectDate: (date: string) => void;
  onOpenPrint: (mode: 'daily' | 'weekly') => void;
  onNavigate: (section: NavSection) => void;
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
  onOpenPrint,
  onNavigate,
}: TodayDailyViewProps) {
  const { subjects, tasks, timeBlocks, breaks, assignments } = store.state;
  const subjectMap = new Map(subjects.map((s) => [s.id, s]));
  const dailyEntry = store.getDailyEntry(selectedDate);

  const [copiedDay, setCopiedDay] = useState(false);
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
  const dayWeekday = parsedSelected.toLocaleDateString('en-US', { weekday: 'long' });
  const dayMonthYear = parsedSelected.toLocaleDateString('en-US', {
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
      setTimeout(() => setCopiedDay(false), 2000);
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
              <div className="text-xs font-medium text-[#F5EBD0]/75">
                {formatFullDate(selectedDate)}
              </div>
              <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-[#F5EBD0] leading-tight">
                You&apos;re at{' '}
                <span className="font-mono tabular-nums">{dayHours}h</span> of{' '}
                <span className="font-mono tabular-nums">{goalHours.toFixed(1)}h</span> today
              </h2>
              <p className="text-xs text-[#F5EBD0]/80">
                {scheduledHours.toFixed(1)}h time-blocked · {dayBlocks.filter((b) => b.completed).length}/{dayBlocks.length} blocks finished
              </p>
            </div>

            {/* Circular Goal Ring */}
            <div className="relative h-28 w-28 shrink-0 self-start sm:self-center">
              <svg className="h-28 w-28 -rotate-90" viewBox="0 0 112 112" aria-label={`Daily goal ${goalPct}%`}>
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
                <span className="text-[10px] text-[#F5EBD0]/75">Daily goal</span>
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
                <div className="text-[11px] text-[#F5EBD0]/75">Time-blocked</div>
              </div>
              <div className="rounded-xl bg-white/10 border border-[#F5EBD0]/15 px-3.5 py-2.5">
                <div className="font-mono text-lg font-semibold tabular-nums text-[#F5EBD0]">
                  {top3DoneCount}/{Math.max(dailyEntry.top3.length, 3)}
                </div>
                <div className="text-[11px] text-[#F5EBD0]/75">Top 3 done</div>
              </div>
              <div className="rounded-xl bg-white/10 border border-[#F5EBD0]/15 px-3.5 py-2.5">
                <div className="font-mono text-lg font-semibold tabular-nums text-[#F5EBD0]">
                  {store.metrics.streak}d
                </div>
                <div className="text-[11px] text-[#F5EBD0]/75">Active streak</div>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                onClick={() => onNavigate('sessions')}
                className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-[#7F011F] bg-[#F5EBD0] rounded-xl hover:bg-white transition-colors whitespace-nowrap"
              >
                <Play className="h-3.5 w-3.5" />
                Start Focus Timer
              </button>
              <button
                type="button"
                onClick={() => onOpenPrint('daily')}
                className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium text-[#F5EBD0] bg-white/10 border border-[#F5EBD0]/25 rounded-xl hover:bg-white/20 transition-colors whitespace-nowrap"
              >
                <Printer className="h-3.5 w-3.5" />
                Print Daily Sheet
              </button>
              <button
                type="button"
                onClick={handleCopyDaySheets}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-[#F5EBD0] bg-white/10 border border-[#F5EBD0]/25 rounded-xl hover:bg-white/20 transition-colors whitespace-nowrap"
              >
                {copiedDay ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                {copiedDay ? 'Copied Day' : 'Copy Day'}
              </button>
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
              <div className="flex items-center border border-[#7F011F]/15 rounded-xl bg-white/60">
                <button
                  type="button"
                  onClick={() => onSelectDate(addDays(selectedDate, -1))}
                  className="p-1.5 text-[#1F1215]/70 hover:text-[#7F011F]"
                  aria-label="Previous day"
                >
                  <ChevronLeft className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => onSelectDate(todayKey())}
                  className="px-2.5 py-1 text-xs font-medium text-[#7F011F] border-x border-[#7F011F]/15"
                >
                  Today
                </button>
                <button
                  type="button"
                  onClick={() => onSelectDate(addDays(selectedDate, 1))}
                  className="p-1.5 text-[#1F1215]/70 hover:text-[#7F011F]"
                  aria-label="Next day"
                >
                  <ChevronRight className="h-4 w-4" />
                </button>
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
              Today&apos;s Agenda & Deadlines
            </div>
            {dayBlocks.length === 0 && assignments.filter((a) => a.dueDate === selectedDate).length === 0 ? (
              <p className="py-4 text-xs text-[#1F1215]/50">
                No scheduled blocks on {formatReadableDate(selectedDate)} yet.
              </p>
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
                        {b.isBreak ? 'Break' : subj?.code || ''}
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
            <span className="text-xs font-medium text-[#1F1215]/65">Deep Work Today</span>
            <button
              type="button"
              onClick={() => onNavigate('sessions')}
              className="h-7 w-7 rounded-full border border-[#7F011F]/15 bg-white/60 flex items-center justify-center text-[#7F011F] hover:bg-[#7F011F] hover:text-[#F5EBD0] transition-colors"
              aria-label="Open Pomodoro and Deep Work"
            >
              <ArrowUpRight className="h-3.5 w-3.5" />
            </button>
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
            <button
              type="button"
              onClick={() => onNavigate('weekly')}
              className="h-7 w-7 rounded-full border border-[#7F011F]/15 bg-white/60 flex items-center justify-center text-[#7F011F] hover:bg-[#7F011F] hover:text-[#F5EBD0] transition-colors"
              aria-label="Open Weekly Planner"
            >
              <ArrowUpRight className="h-3.5 w-3.5" />
            </button>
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
            <button
              type="button"
              onClick={() => onNavigate('academics')}
              className="h-7 w-7 rounded-full border border-[#F5EBD0]/25 bg-white/10 flex items-center justify-center text-[#F5EBD0] hover:bg-[#F5EBD0] hover:text-[#7F011F] transition-colors"
              aria-label="Open Academics"
            >
              <ArrowUpRight className="h-3.5 w-3.5" />
            </button>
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
            <button
              type="button"
              onClick={() => onNavigate('sessions')}
              className="h-7 w-7 rounded-full border border-[#7F011F]/15 bg-white/60 flex items-center justify-center text-[#7F011F] hover:bg-[#7F011F] hover:text-[#F5EBD0] transition-colors"
              aria-label="View Streak History"
            >
              <ArrowUpRight className="h-3.5 w-3.5" />
            </button>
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
        <section className="xl:col-span-7 glass-board rounded-2xl overflow-hidden">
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
              placeholder="New study or break block..."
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
              {subjects.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.code}
                </option>
              ))}
            </select>
            <div className="sm:col-span-2 flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => setBlockIsBreak((v) => !v)}
                title="Toggle break block"
                className={`p-2 rounded-xl border text-xs transition-colors ${
                  blockIsBreak
                    ? 'bg-[#2D5F4E] border-[#2D5F4E] text-[#F5EBD0]'
                    : 'bg-white/85 border-[#7F011F]/15 text-[#1F1215]/70 hover:text-[#7F011F]'
                }`}
              >
                <Coffee className="h-3.5 w-3.5" />
              </button>
              <button
                type="submit"
                className="flex-1 inline-flex items-center justify-center gap-1 px-3 py-2 text-xs font-medium text-[#F5EBD0] bg-[#7F011F] rounded-xl hover:bg-[#560015] transition-colors whitespace-nowrap"
              >
                <Plus className="h-3.5 w-3.5" />
                Add
              </button>
            </div>
          </form>

          {/* Hour Slots */}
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
                    className="w-24 shrink-0 px-4 py-3 text-left font-mono text-xs tabular-nums text-[#1F1215]/50 hover:text-[#7F011F] border-r border-[#7F011F]/10"
                  >
                    {formatHourLabel(hr)}
                  </button>

                  <div className="flex-1 px-3 py-2 space-y-1.5">
                    {slotBlocks.length === 0 ? (
                      <div className="h-full flex items-center text-xs text-[#1F1215]/30 select-none">
                        {isDropTarget ? 'Drop here to schedule at ' + formatHourLabel(hr) : ''}
                      </div>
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
                            <div className="flex items-center gap-2.5 min-w-0">
                              <GripVertical className="h-3.5 w-3.5 text-[#1F1215]/30 cursor-grab shrink-0" />
                              <input
                                type="checkbox"
                                checked={b.completed}
                                onChange={() => store.toggleTimeBlock(b.id)}
                                className="h-4 w-4 rounded border-[#7F011F]/30 accent-[#7F011F] shrink-0"
                                aria-label={`Mark ${b.title} complete`}
                              />
                              <div className="min-w-0">
                                <div
                                  className={`text-sm truncate ${
                                    b.completed
                                      ? 'line-through text-[#1F1215]/45'
                                      : 'font-medium text-[#1F1215]'
                                  }`}
                                >
                                  {b.isBreak ? `Break: ${b.title}` : b.title}
                                </div>
                                <div className="flex items-center gap-2 text-xs text-[#1F1215]/60">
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
        <div className="xl:col-span-5 space-y-6">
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
                <li className="py-3 text-xs text-[#1F1215]/45">
                  No top priorities set for {formatReadableDate(selectedDate)}. Add up to 3 below.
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
                  placeholder={`Priority #${dailyEntry.top3.length + 1}...`}
                  className="flex-1 px-3 py-2 text-xs bg-white/80 border border-[#7F011F]/15 rounded-xl focus:outline-none focus:border-[#7F011F]"
                />
                <button
                  type="submit"
                  className="px-3.5 py-2 text-xs font-medium text-[#F5EBD0] bg-[#7F011F] rounded-xl hover:bg-[#560015] whitespace-nowrap"
                >
                  Add
                </button>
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

            <div className="flex items-center gap-1 p-1 bg-[#7F011F]/10 rounded-xl">
              {(['All', 'High', 'Medium', 'Low'] as const).map((level) => (
                <button
                  key={level}
                  type="button"
                  onClick={() => setPriorityFilter(level)}
                  className={`flex-1 py-1.5 text-xs font-medium rounded-lg transition-colors ${
                    priorityFilter === level
                      ? 'bg-[#7F011F] text-[#F5EBD0] shadow-sm'
                      : 'text-[#1F1215]/70 hover:text-[#7F011F]'
                  }`}
                >
                  {level}
                </button>
              ))}
            </div>

            <form onSubmit={handleAddTask} className="grid grid-cols-12 gap-2">
              <input
                type="text"
                value={taskTitle}
                onChange={(e) => setTaskTitle(e.target.value)}
                placeholder="Add task..."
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
                {subjects.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.code}
                  </option>
                ))}
              </select>
              <button
                type="submit"
                className="col-span-4 sm:col-span-2 inline-flex items-center justify-center px-3 py-2 text-xs font-medium text-[#F5EBD0] bg-[#7F011F] rounded-xl hover:bg-[#560015]"
              >
                Add
              </button>
            </form>

            <ul className="divide-y divide-[#7F011F]/10 max-h-[300px] overflow-y-auto">
              {filteredTasks.length === 0 ? (
                <li className="py-5 text-center text-xs text-[#1F1215]/45">
                  No tasks match this filter.
                </li>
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
                        <button
                          type="button"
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
                          className="px-2 py-1 text-[11px] font-medium text-[#7F011F] hover:bg-[#7F011F]/10 rounded-lg"
                          title="Assign to selected start hour"
                        >
                          Schedule
                        </button>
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

            <div className="grid grid-cols-3 gap-3">
              {(['morning', 'afternoon', 'evening'] as const).map((period) => (
                <div key={period} className="space-y-1.5">
                  <div className="text-xs font-medium text-[#1F1215]/70 capitalize">{period}</div>
                  <div className="flex items-center gap-1">
                    {[1, 2, 3, 4, 5].map((lvl) => (
                      <button
                        key={lvl}
                        type="button"
                        onClick={() => handleSetEnergy(period, lvl)}
                        className={`flex-1 py-1.5 text-xs font-mono tabular-nums rounded-lg border transition-colors ${
                          dailyEntry.energy[period] === lvl
                            ? 'bg-[#2D5F4E] text-[#F5EBD0] border-[#2D5F4E]'
                            : 'bg-white/75 text-[#1F1215]/70 border-[#7F011F]/15 hover:bg-white'
                        }`}
                      >
                        {lvl}
                      </button>
                    ))}
                  </div>
                </div>
              ))}
            </div>

            <div className="pt-3 border-t border-[#7F011F]/10 space-y-2.5">
              <div className="flex items-center justify-between text-xs font-medium text-[#1F1215]/75">
                <span>Scheduled Breaks ({formatReadableDate(selectedDate)})</span>
                <span className="font-mono text-[#2D5F4E]">
                  {dayBreaks.filter((b) => b.completed).length}/{dayBreaks.length} taken
                </span>
              </div>

              <form onSubmit={handleAddBreak} className="flex gap-2">
                <input
                  type="time"
                  value={breakTime}
                  onChange={(e) => setBreakTime(e.target.value)}
                  className="px-2 py-1.5 text-xs font-mono border border-[#7F011F]/15 rounded-xl bg-white/80"
                />
                <input
                  type="text"
                  value={breakActivity}
                  onChange={(e) => setBreakActivity(e.target.value)}
                  placeholder="Restorative break (walk, stretch)..."
                  className="flex-1 px-2.5 py-1.5 text-xs border border-[#7F011F]/15 rounded-xl bg-white/80"
                />
                <select
                  value={breakDuration}
                  onChange={(e) => setBreakDuration(Number(e.target.value))}
                  className="px-2 py-1.5 text-xs font-mono border border-[#7F011F]/15 rounded-xl bg-white/80"
                >
                  <option value={5}>5m</option>
                  <option value={15}>15m</option>
                  <option value={30}>30m</option>
                  <option value={45}>45m</option>
                </select>
                <button
                  type="submit"
                  className="px-3 py-1.5 text-xs font-medium text-[#F5EBD0] bg-[#2D5F4E] rounded-xl hover:bg-[#21473A]"
                >
                  Add
                </button>
              </form>

              <ul className="divide-y divide-[#7F011F]/10">
                {dayBreaks.map((brk) => (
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
                ))}
              </ul>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
