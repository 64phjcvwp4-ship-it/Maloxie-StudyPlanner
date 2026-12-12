import React, { useEffect, useMemo, useRef, useState } from 'react';
import { motion } from 'motion/react';
import {
  Check,
  ChevronLeft,
  ChevronRight,
  Copy,
  GripVertical,
  Plus,
} from 'lucide-react';
import { useLanguage } from '../contexts/LanguageContext';
import { PlannerStore } from '../hooks/usePlannerStore';
import { BubbleButton, BubbleIconButton } from './BubbleButton';
import { Priority } from '../types/planner';
import {
  addDays,
  formatHourLabel,
  formatReadableDate,
  getMondayOfWeek,
  getWeekDays,
  todayKey,
} from '../utils/dates';
import { buildWeeklyPlannerTsv, copyTextToClipboard } from '../utils/sheets';

interface WeeklyPlannerViewProps {
  store: PlannerStore;
  selectedDate: string;
  onSelectDate: (date: string) => void;
  onJumpToDaily: (date: string) => void;
  onOpenPrint: (mode: 'daily' | 'weekly') => void;
}

export function WeeklyPlannerView({
  store,
  selectedDate,
  onSelectDate,
  onJumpToDaily,
  onOpenPrint,
}: WeeklyPlannerViewProps) {
  const { subjects, tasks, timeBlocks, goals } = store.state;
  const { locale, t } = useLanguage();
  const subjectMap = useMemo(() => new Map(subjects.map((s) => [s.id, s])), [subjects]);
  const monday = getMondayOfWeek(selectedDate);
  const weekDays = getWeekDays(monday);
  const today = todayKey();

  const [subjectFilter, setSubjectFilter] = useState<string>('All');
  const [dragDay, setDragDay] = useState<string | null>(null);
  const [copiedWeek, setCopiedWeek] = useState(false);
  const copyTimerRef = useRef<number | null>(null);

  const [quickTaskDay, setQuickTaskDay] = useState<string | null>(null);
  const [quickTitle, setQuickTitle] = useState('');
  const [quickSubject, setQuickSubject] = useState(subjects[0]?.id || '');
  const [quickPriority, setQuickPriority] = useState<Priority>('Medium');

  useEffect(() => {
    return () => {
      if (copyTimerRef.current !== null) {
        window.clearTimeout(copyTimerRef.current);
      }
    };
  }, []);

  useEffect(() => {
    const firstId = subjects[0]?.id || '';
    if (!subjects.some((s) => s.id === quickSubject)) {
      setQuickSubject(firstId);
    }
    if (subjectFilter !== 'All' && !subjects.some((s) => s.id === subjectFilter)) {
      setSubjectFilter('All');
    }
  }, [subjects, quickSubject, subjectFilter]);

  const unscheduledTasks = tasks.filter((t) => {
    if (t.scheduledDate) return false;
    if (subjectFilter !== 'All' && t.subjectId !== subjectFilter) return false;
    return true;
  });

  const weeklyGoals = goals.filter((g) => g.scope === 'Weekly');

  const handleCopyWeekForSheets = async () => {
    const tsv = buildWeeklyPlannerTsv(monday, timeBlocks, tasks, subjects);
    const ok = await copyTextToClipboard(tsv);
    if (ok) {
      setCopiedWeek(true);
      if (copyTimerRef.current !== null) {
        window.clearTimeout(copyTimerRef.current);
      }
      copyTimerRef.current = window.setTimeout(() => setCopiedWeek(false), 2000);
    }
  };

  const handleDropTaskOnDay = (e: React.DragEvent, dayKey: string) => {
    e.preventDefault();
    setDragDay(null);
    const taskId = e.dataTransfer.getData('text/task-id');
    const blockId = e.dataTransfer.getData('text/block-id');
    if (taskId) {
      store.updateTaskSchedule(taskId, dayKey);
    } else if (blockId) {
      const existing = timeBlocks.find((b) => b.id === blockId);
      if (existing) {
        store.moveTimeBlock(blockId, dayKey, existing.startHour);
      }
    }
  };

  const handleQuickAddTask = (e: React.FormEvent, dayKey: string) => {
    e.preventDefault();
    if (!quickTitle.trim()) return;
    store.addTask({
      title: quickTitle.trim(),
      subjectId: quickSubject || subjects[0]?.id || '',
      priority: quickPriority,
      dueDate: dayKey,
      scheduledDate: dayKey,
      estimatedMinutes: 45,
      completed: false,
    });
    setQuickTitle('');
    setQuickTaskDay(null);
  };

  return (
    <div className="space-y-5">
      {/* Header Bar */}
      <div className="glass-board rounded-2xl px-5 py-4 flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-1.5">
            <BubbleIconButton
              tone="glass"
              size="xs"
              onClick={() => onSelectDate(addDays(monday, -7))}
              className="text-[#7F011F]"
              aria-label="Previous week"
            >
              <ChevronLeft className="h-4 w-4" />
            </BubbleIconButton>
            <BubbleButton
              tone="sand"
              size="xs"
              onClick={() => onSelectDate(todayKey())}
              className="text-xs font-semibold"
            >
              {t.weekly.thisWeek}
            </BubbleButton>
            <BubbleIconButton
              tone="glass"
              size="xs"
              onClick={() => onSelectDate(addDays(monday, 7))}
              className="text-[#7F011F]"
              aria-label="Next week"
            >
              <ChevronRight className="h-4 w-4" />
            </BubbleIconButton>
          </div>
          <div>
            <h2 className="font-display text-lg font-bold text-[#1F1215]">
              {t.weekly.weekOf} {formatReadableDate(monday, locale)}
            </h2>
            <p className="text-xs text-[#1F1215]/60">
              {t.weekly.subtitle}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <select
            value={subjectFilter}
            onChange={(e) => setSubjectFilter(e.target.value)}
            className="px-3 py-2 text-xs bg-white/80 border border-[#7F011F]/15 rounded-xl"
            aria-label="Filter week by subject"
          >
            <option value="All">{t.weekly.allSubjects}</option>
            {subjects.map((s) => (
              <option key={s.id} value={s.id}>
                {s.code} · {s.name}
              </option>
            ))}
          </select>

          <BubbleButton
            tone="sage"
            size="sm"
            onClick={handleCopyWeekForSheets}
            className="text-xs font-semibold"
          >
            {copiedWeek ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
            {copiedWeek ? t.weekly.copiedWeek : t.weekly.copyWeek}
          </BubbleButton>
        </div>
      </div>

      {/* Weekly Goals Strip */}
      {weeklyGoals.length > 0 && (
        <div className="glass-wine-hero rounded-2xl px-5 py-3.5 flex flex-wrap items-center gap-x-6 gap-y-2">
          <span className="text-xs font-semibold text-[#F5EBD0]">{t.weekly.weeklyGoals}</span>
          {weeklyGoals.map((g) => (
            <label key={g.id} className="inline-flex items-center gap-2 text-xs cursor-pointer">
              <input
                type="checkbox"
                checked={g.completed}
                onChange={() => store.toggleGoal(g.id)}
                className="h-3.5 w-3.5 rounded accent-[#F5EBD0]"
              />
              <span className={g.completed ? 'line-through text-[#F5EBD0]/50' : 'text-[#F5EBD0]'}>
                {g.title}
              </span>
              <span className="font-mono text-[#F5EBD0]/75 tabular-nums">{g.progress}%</span>
            </label>
          ))}
        </div>
      )}

      {/* Unscheduled Task Tray for Dragging */}
      <div className="glass-board rounded-2xl px-5 py-4">
        <div className="flex items-center justify-between mb-3">
          <h3 className="font-display text-sm font-semibold text-[#1F1215]">
            {t.weekly.unscheduledBacklog} ({unscheduledTasks.length})
          </h3>
          <span className="text-xs text-[#1F1215]/50">{t.weekly.dragHint}</span>
        </div>
        {unscheduledTasks.length === 0 ? (
          <p className="text-xs text-[#1F1215]/45">
            {t.weekly.allAssigned}
          </p>
        ) : (
          <div className="flex flex-wrap gap-2">
            {unscheduledTasks.map((t) => {
              const subj = subjectMap.get(t.subjectId);
              return (
                <div
                  key={t.id}
                  draggable
                  onDragStart={(e) => e.dataTransfer.setData('text/task-id', t.id)}
                  className="inline-flex items-center gap-2 px-3 py-1.5 glass-subcard rounded-xl text-xs cursor-grab active:cursor-grabbing hover:border-[#7F011F]/35"
                >
                  <GripVertical className="h-3.5 w-3.5 text-[#1F1215]/35" />
                  {subj && (
                    <span
                      className="inline-block h-2 w-2 rounded-[2px]"
                      style={{ backgroundColor: subj.color }}
                    />
                  )}
                  <span className="font-medium text-[#1F1215]">{t.title}</span>
                  <span className="text-[#1F1215]/40">·</span>
                  <span className="text-[#7F011F] font-medium">{t.priority}</span>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* 7-Day Planner Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-7 gap-3.5">
        {weekDays.map((day) => {
          const isToday = day === today;
          const isDrop = dragDay === day;
          const dayBlocks = timeBlocks
            .filter(
              (b) =>
                b.date === day &&
                (subjectFilter === 'All' || b.subjectId === subjectFilter)
            )
            .sort((a, b) => a.startHour - b.startHour);

          const dayTasks = tasks.filter(
            (t) =>
              t.scheduledDate === day &&
              (subjectFilter === 'All' || t.subjectId === subjectFilter)
          );

          const dayStudyHours = ((store.metrics.minsByDate.get(day) || 0) / 60).toFixed(1);

          return (
            <motion.div
              key={day}
              whileHover={{ y: -2 }}
              transition={{ duration: 0.15 }}
              onDragOver={(e) => {
                e.preventDefault();
                setDragDay(day);
              }}
              onDragLeave={() => setDragDay(null)}
              onDrop={(e) => handleDropTaskOnDay(e, day)}
              className={`min-w-0 overflow-hidden rounded-2xl flex flex-col min-h-[320px] transition-colors ${
                isDrop
                  ? 'glass-board ring-2 ring-[#7F011F] bg-[#7F011F]/10'
                  : isToday
                  ? 'glass-board ring-2 ring-[#7F011F]'
                  : 'glass-board'
              }`}
            >
              {/* Day Header */}
              <div
                className={`px-3.5 py-3 border-b flex items-center justify-between gap-2 rounded-t-2xl ${
                  isToday
                    ? 'bg-[#7F011F] text-[#F5EBD0] border-[#7F011F]'
                    : 'border-[#7F011F]/10'
                }`}
              >
                <button
                  type="button"
                  onClick={() => onJumpToDaily(day)}
                  className="min-w-0 flex-1 text-left transition-colors"
                >
                  <div className={`text-xs font-semibold truncate ${isToday ? 'text-[#F5EBD0]' : 'text-[#1F1215]'}`}>
                    {formatReadableDate(day)}
                  </div>
                  <div
                    className={`text-[11px] font-mono tabular-nums truncate ${
                      isToday ? 'text-[#F5EBD0]/80' : 'text-[#2D5F4E]'
                    }`}
                  >
                    {isToday ? 'Today · ' : ''}
                    {dayStudyHours}h logged
                  </div>
                </button>
                <BubbleIconButton
                  tone={isToday ? 'wine-glass' : 'glass'}
                  size="xs"
                  onClick={() => setQuickTaskDay(quickTaskDay === day ? null : day)}
                  className={isToday ? '' : 'text-[#7F011F]'}
                  aria-label={`Add task to ${day}`}
                >
                  <Plus className="h-3.5 w-3.5" />
                </BubbleIconButton>
              </div>

              {/* Quick Add Form for Day */}
              {quickTaskDay === day && (
                <form
                  onSubmit={(e) => handleQuickAddTask(e, day)}
                  className="p-2.5 bg-[#F5EBD0]/70 border-b border-[#7F011F]/10 space-y-1.5"
                >
                  <input
                    type="text"
                    value={quickTitle}
                    onChange={(e) => setQuickTitle(e.target.value)}
                    placeholder="Task title..."
                    className="w-full px-2 py-1.5 text-xs bg-white border border-[#7F011F]/15 rounded-lg"
                    autoFocus
                  />
                  <div className="flex gap-1">
                    <select
                      value={quickSubject}
                      onChange={(e) => setQuickSubject(e.target.value)}
                      className="flex-1 px-1.5 py-1 text-[11px] bg-white border border-[#7F011F]/15 rounded-lg"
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
                    <select
                      value={quickPriority}
                      onChange={(e) => setQuickPriority(e.target.value as Priority)}
                      className="px-1.5 py-1 text-[11px] bg-white border border-[#7F011F]/15 rounded-lg"
                    >
                      <option value="High">High</option>
                      <option value="Medium">Med</option>
                      <option value="Low">Low</option>
                    </select>
                  </div>
                  <BubbleButton
                    type="submit"
                    tone="wine"
                    size="xs"
                    className="w-full justify-center text-xs font-semibold"
                  >
                    Add to Day
                  </BubbleButton>
                </form>
              )}

              {/* Day Items */}
              <div className="p-3 space-y-2 flex-1 min-w-0">
                {dayBlocks.map((b) => {
                  const subj = subjectMap.get(b.subjectId);
                  return (
                    <div
                      key={b.id}
                      draggable
                      onDragStart={(e) => e.dataTransfer.setData('text/block-id', b.id)}
                      className={`p-2.5 rounded-xl text-xs cursor-grab border min-w-0 overflow-hidden ${
                        b.isBreak
                          ? 'bg-[#2D5F4E]/10 border-[#2D5F4E]/25'
                          : 'glass-subcard'
                      }`}
                    >
                      <div className="flex flex-wrap items-center justify-between gap-x-2 gap-y-0.5 text-[11px] text-[#7F011F] font-mono tabular-nums">
                        <span className="whitespace-nowrap">{formatHourLabel(b.startHour)}</span>
                        <span className="whitespace-nowrap">{b.durationHours}h</span>
                      </div>
                      <label className="mt-1.5 flex items-start gap-2 cursor-pointer min-w-0">
                        <input
                          type="checkbox"
                          checked={b.completed}
                          onChange={() => store.toggleTimeBlock(b.id)}
                          className="mt-0.5 h-3.5 w-3.5 rounded accent-[#2D5F4E] shrink-0"
                        />
                        <span
                          className={`min-w-0 flex-1 break-words leading-snug ${
                            b.completed ? 'line-through text-[#1F1215]/45' : 'font-medium text-[#1F1215]'
                          }`}
                        >
                          {b.title}
                        </span>
                      </label>
                      {subj && !b.isBreak && (
                        <div className="mt-1.5 flex items-center gap-1.5 text-[11px] text-[#1F1215]/60 min-w-0">
                          <span
                            className="inline-block h-1.5 w-1.5 rounded-[2px] shrink-0"
                            style={{ backgroundColor: subj.color }}
                          />
                          <span className="truncate">{subj.code}</span>
                        </div>
                      )}
                    </div>
                  );
                })}

                {dayTasks.map((t) => {
                  const subj = subjectMap.get(t.subjectId);
                  return (
                    <div
                      key={t.id}
                      draggable
                      onDragStart={(e) => e.dataTransfer.setData('text/task-id', t.id)}
                      className="p-2.5 glass-subcard rounded-xl text-xs cursor-grab min-w-0 overflow-hidden"
                    >
                      <label className="flex items-start gap-2 cursor-pointer min-w-0">
                        <input
                          type="checkbox"
                          checked={t.completed}
                          onChange={() => store.toggleTask(t.id)}
                          className="mt-0.5 h-3.5 w-3.5 rounded accent-[#2D5F4E] shrink-0"
                        />
                        <span
                          className={`min-w-0 flex-1 break-words leading-snug ${
                            t.completed ? 'line-through text-[#1F1215]/45' : 'text-[#1F1215]'
                          }`}
                        >
                          {t.title}
                        </span>
                      </label>
                      <div className="mt-1.5 flex flex-wrap items-center gap-x-1.5 gap-y-0.5 text-[11px] text-[#1F1215]/60">
                        <span className={t.priority === 'High' ? 'text-[#7F011F] font-semibold' : ''}>
                          {t.priority}
                        </span>
                        {subj && (
                          <>
                            <span>·</span>
                            <span className="whitespace-nowrap">{subj.code}</span>
                          </>
                        )}
                      </div>
                    </div>
                  );
                })}

                {dayBlocks.length === 0 && dayTasks.length === 0 && (
                  <div className="h-full min-h-[120px] flex items-center justify-center text-[11px] text-[#1F1215]/35 text-center px-2">
                    Drop tasks here
                  </div>
                )}
              </div>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
}
