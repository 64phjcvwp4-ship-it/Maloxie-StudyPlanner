import React, { useMemo, useState } from 'react';
import { ArrowRight, ChevronLeft, ChevronRight } from 'lucide-react';
import { useLanguage } from '../contexts/LanguageContext';
import { PlannerStore } from '../hooks/usePlannerStore';
import { BubbleButton, BubbleIconButton } from './BubbleButton';
import {
  formatFullDate,
  formatMonthTitle,
  getMonthGridDays,
  parseDateKey,
  todayKey,
} from '../utils/dates';

interface MonthlyCalendarViewProps {
  store: PlannerStore;
  selectedDate: string;
  onSelectDate: (date: string) => void;
  onJumpToDaily: (date: string) => void;
}

export function MonthlyCalendarView({
  store,
  selectedDate,
  onSelectDate,
  onJumpToDaily,
}: MonthlyCalendarViewProps) {
  const { locale, t } = useLanguage();
  const initialDate = parseDateKey(selectedDate);
  const [viewYear, setViewYear] = useState(initialDate.getFullYear());
  const [viewMonth, setViewMonth] = useState(initialDate.getMonth());

  const today = todayKey();
  const monthKey = `${viewYear}-${String(viewMonth + 1).padStart(2, '0')}`;
  const gridDays = useMemo(
    () => getMonthGridDays(viewYear, viewMonth),
    [viewYear, viewMonth]
  );

  const { subjects, assignments, exams, tasks, sessions, timeBlocks, dailyEntries, monthlyNotes } =
    store.state;
  const subjectMap = useMemo(() => new Map(subjects.map((s) => [s.id, s])), [subjects]);

  const monthSummary = useMemo(() => {
    const monthSessions = sessions.filter((s) => s.date.startsWith(monthKey));
    const totalMinutes = monthSessions.reduce((acc, s) => acc + s.durationMinutes, 0);
    const completedAssignments = assignments.filter(
      (a) =>
        a.dueDate.startsWith(monthKey) &&
        (a.status === 'Submitted' || a.status === 'Graded')
    ).length;
    const totalAssignments = assignments.filter((a) => a.dueDate.startsWith(monthKey)).length;
    const completedTasks = tasks.filter(
      (t) => (t.scheduledDate || t.dueDate).startsWith(monthKey) && t.completed
    ).length;

    const entriesInMonth = Object.values(dailyEntries).filter((e) =>
      e.date.startsWith(monthKey)
    );
    const avgEnergy =
      entriesInMonth.length > 0
        ? (
            entriesInMonth.reduce(
              (acc, e) => acc + (e.energy.morning + e.energy.afternoon + e.energy.evening) / 3,
              0
            ) / entriesInMonth.length
          ).toFixed(1)
        : '—';

    const bySubject = subjects.map((s) => {
      const mins = monthSessions
        .filter((sess) => sess.subjectId === s.id)
        .reduce((acc, sess) => acc + sess.durationMinutes, 0);
      return { subject: s, hours: Number((mins / 60).toFixed(1)) };
    });

    return {
      totalHours: (totalMinutes / 60).toFixed(1),
      sessionCount: monthSessions.length,
      completedAssignments,
      totalAssignments,
      completedTasks,
      avgEnergy,
      bySubject,
    };
  }, [assignments, dailyEntries, monthKey, sessions, subjects, tasks]);

  const prevMonth = () => {
    if (viewMonth === 0) {
      setViewYear((y) => y - 1);
      setViewMonth(11);
    } else {
      setViewMonth((m) => m - 1);
    }
  };

  const nextMonth = () => {
    if (viewMonth === 11) {
      setViewYear((y) => y + 1);
      setViewMonth(0);
    } else {
      setViewMonth((m) => m + 1);
    }
  };

  const selectedExams = exams.filter((e) => e.date === selectedDate);
  const selectedAssignments = assignments.filter((a) => a.dueDate === selectedDate);
  const selectedBlocks = timeBlocks.filter((b) => b.date === selectedDate);
  const selectedMins = store.metrics.minsByDate.get(selectedDate) || 0;

  return (
    <div className="space-y-6">
      {/* Month Controls */}
      <div className="glass-board rounded-2xl px-5 py-4 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-1.5">
            <BubbleIconButton
              tone="glass"
              size="xs"
              onClick={prevMonth}
              className="text-[#7F011F]"
              aria-label="Previous month"
            >
              <ChevronLeft className="h-4 w-4" />
            </BubbleIconButton>
            <BubbleButton
              tone="sand"
              size="xs"
              onClick={() => {
                const now = new Date();
                setViewYear(now.getFullYear());
                setViewMonth(now.getMonth());
                onSelectDate(today);
              }}
              className="text-xs font-semibold"
            >
              {t.monthly.currentMonth}
            </BubbleButton>
            <BubbleIconButton
              tone="glass"
              size="xs"
              onClick={nextMonth}
              className="text-[#7F011F]"
              aria-label="Next month"
            >
              <ChevronRight className="h-4 w-4" />
            </BubbleIconButton>
          </div>
          <h2 className="font-display text-lg font-bold text-[#1F1215]">
            {formatMonthTitle(viewYear, viewMonth, locale)}
          </h2>
        </div>

        <div className="text-xs text-[#2D5F4E] font-mono tabular-nums font-medium">
          {t.monthly.studyHours}: {monthSummary.totalHours}h · {monthSummary.sessionCount} {t.monthly.sessions}
        </div>
      </div>

      {/* Calendar + Selected Day Inspector */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        <div className="xl:col-span-8 glass-board rounded-2xl overflow-hidden">
          <div className="overflow-x-auto">
            <div className="min-w-[580px]">
              <div className="grid grid-cols-7 bg-[#7F011F] text-[#F5EBD0]">
                {t.monthly.weekdays.map((wd) => (
                  <div
                    key={wd}
                    className="px-3 py-2.5 text-xs font-semibold text-center"
                  >
                    {wd}
                  </div>
                ))}
              </div>

              <div className="grid grid-cols-7 divide-x divide-y divide-[#7F011F]/10">
                {gridDays.map((cell) => {
                  const isToday = cell.dateKey === today;
                  const isSelected = cell.dateKey === selectedDate;
                  const cellExams = exams.filter((e) => e.date === cell.dateKey);
                  const cellAsgns = assignments.filter((a) => a.dueDate === cell.dateKey);
                  const cellBlocks = timeBlocks.filter((b) => b.date === cell.dateKey && !b.isBreak);
                  const cellMins = store.metrics.minsByDate.get(cell.dateKey) || 0;

                  return (
                    <button
                      key={cell.dateKey}
                      type="button"
                      onClick={() => onSelectDate(cell.dateKey)}
                      className={`min-w-0 overflow-hidden min-h-[88px] sm:min-h-[104px] p-2 text-left flex flex-col justify-between transition-colors ${
                        !cell.inMonth ? 'bg-[#F5EBD0]/30 text-[#1F1215]/40' : 'bg-white/55 text-[#1F1215]'
                      } ${
                        isSelected
                          ? 'ring-2 ring-inset ring-[#7F011F] bg-[#7F011F]/10'
                          : 'hover:bg-white/80'
                      }`}
                    >
                      <div className="flex items-center justify-between w-full gap-1">
                        <span
                          className={`text-xs font-mono tabular-nums ${
                            isToday
                              ? 'px-1.5 py-0.5 bg-[#7F011F] text-[#F5EBD0] rounded-md font-semibold'
                              : 'font-medium'
                          }`}
                        >
                          {cell.dayNum}
                        </span>
                        {cellMins > 0 && (
                          <span className="text-[10px] font-mono tabular-nums text-[#2D5F4E] font-semibold">
                            {(cellMins / 60).toFixed(1)}h
                          </span>
                        )}
                      </div>

                      <div className="space-y-1 w-full min-w-0 mt-1">
                        {cellExams.map((ex) => (
                          <div
                            key={ex.id}
                            className="text-[10px] font-semibold text-[#7F011F] truncate"
                          >
                            Exam: {ex.title}
                          </div>
                        ))}
                        {cellAsgns.slice(0, 2).map((a) => (
                          <div
                            key={a.id}
                            className="text-[10px] text-[#9A5B13] truncate font-medium"
                          >
                            Due: {a.title}
                          </div>
                        ))}
                        {cellBlocks.length > 0 && cellExams.length === 0 && cellAsgns.length === 0 && (
                          <div className="text-[10px] text-[#1F1215]/55 font-mono truncate">
                            {cellBlocks.length} {cellBlocks.length === 1 ? 'block' : 'blocks'}
                          </div>
                        )}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </div>

        {/* Selected Date Inspector */}
        <aside className="xl:col-span-4 space-y-6">
          <div className="glass-board rounded-2xl p-5 space-y-4">
            <div className="flex items-start justify-between gap-2">
              <div>
                <div className="text-xs text-[#1F1215]/55">Selected Date</div>
                <h3 className="font-display text-base font-semibold text-[#1F1215]">
                  {formatFullDate(selectedDate, locale)}
                </h3>
              </div>
              <BubbleButton
                tone="wine"
                size="xs"
                onClick={() => onJumpToDaily(selectedDate)}
                className="text-xs font-semibold"
              >
                {t.monthly.jumpToDaily}
                <ArrowRight className="h-3.5 w-3.5" />
              </BubbleButton>
            </div>

            <div className="text-xs text-[#1F1215]/70 font-mono tabular-nums border-y border-[#7F011F]/10 py-2.5 flex justify-between">
              <span>Logged Study: {(selectedMins / 60).toFixed(1)}h</span>
              <span>Time Blocks: {selectedBlocks.length}</span>
            </div>

            {selectedExams.length > 0 && (
              <div className="space-y-1.5">
                <div className="text-xs font-semibold text-[#7F011F]">Exams</div>
                {selectedExams.map((ex) => (
                  <div key={ex.id} className="text-xs text-[#1F1215]">
                    {ex.title} · Prep {ex.prepProgress}%
                  </div>
                ))}
              </div>
            )}

            {selectedAssignments.length > 0 && (
              <div className="space-y-1.5">
                <div className="text-xs font-semibold text-[#9A5B13]">Assignments Due</div>
                {selectedAssignments.map((a) => (
                  <div key={a.id} className="text-xs text-[#1F1215]">
                    {a.title} · {a.status}
                  </div>
                ))}
              </div>
            )}

            <div className="space-y-1.5">
              <div className="text-xs font-semibold text-[#1F1215]/75">Scheduled Blocks</div>
              {selectedBlocks.length === 0 ? (
                <p className="text-xs text-[#1F1215]/45">No time blocks scheduled for this date.</p>
              ) : (
                <ul className="space-y-1.5">
                  {selectedBlocks.map((b) => {
                    const subj = subjectMap.get(b.subjectId);
                    return (
                      <li key={b.id} className="text-xs text-[#1F1215] flex justify-between gap-2">
                        <span className="truncate">{b.title}</span>
                        <span className="font-mono text-[#2D5F4E] shrink-0">
                          {subj?.code} · {b.durationHours}h
                        </span>
                      </li>
                    );
                  })}
                </ul>
              )}
            </div>
          </div>

          {/* Monthly Progress Summary */}
          <div className="glass-board rounded-2xl p-5 space-y-4">
            <h3 className="font-display text-base font-semibold text-[#1F1215]">
              Monthly Progress Summary
            </h3>

            <div className="grid grid-cols-2 gap-3 text-xs">
              <div className="p-3 glass-wine-hero rounded-xl">
                <div className="text-[#F5EBD0]/75">{t.monthly.studyHours}</div>
                <div className="mt-1 font-mono text-lg font-semibold tabular-nums text-[#F5EBD0]">
                  {monthSummary.totalHours}h
                </div>
              </div>
              <div className="p-3 glass-subcard rounded-xl">
                <div className="text-[#1F1215]/60">{t.monthly.avgEnergy}</div>
                <div className="mt-1 font-mono text-lg font-semibold tabular-nums text-[#2D5F4E]">
                  {monthSummary.avgEnergy}/5
                </div>
              </div>
              <div className="p-3 glass-subcard rounded-xl">
                <div className="text-[#1F1215]/60">{t.monthly.assignmentsDone}</div>
                <div className="mt-1 font-mono text-lg font-semibold tabular-nums text-[#1F1215]">
                  {monthSummary.completedAssignments}/{monthSummary.totalAssignments}
                </div>
              </div>
              <div className="p-3 glass-subcard rounded-xl">
                <div className="text-[#1F1215]/60">{t.monthly.tasksCompleted}</div>
                <div className="mt-1 font-mono text-lg font-semibold tabular-nums text-[#1F1215]">
                  {monthSummary.completedTasks}
                </div>
              </div>
            </div>

            <div className="space-y-2 pt-2 border-t border-[#7F011F]/10">
              <div className="text-xs font-medium text-[#1F1215]/70">Hours by Subject</div>
              {monthSummary.bySubject.map(({ subject, hours }) => {
                const maxH = Math.max(1, ...monthSummary.bySubject.map((x) => x.hours));
                const pct = Math.round((hours / maxH) * 100);
                return (
                  <div key={subject.id} className="space-y-1">
                    <div className="flex justify-between text-xs">
                      <span className="text-[#1F1215]/85">{subject.code} · {subject.name}</span>
                      <span className="font-mono tabular-nums text-[#1F1215]">{hours}h</span>
                    </div>
                    <div className="h-1.5 bg-[#7F011F]/10 rounded-full overflow-hidden">
                      <div
                        className="h-full rounded-full"
                        style={{ width: `${pct}%`, backgroundColor: subject.color }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="space-y-1.5 pt-2 border-t border-[#7F011F]/10">
              <label className="block text-xs font-medium text-[#1F1215]/70">
                Monthly Reflection Notes
              </label>
              <textarea
                rows={3}
                value={monthlyNotes[monthKey] || ''}
                onChange={(e) => store.saveMonthlyNote(monthKey, e.target.value)}
                placeholder="Key milestones, adjustments, and exam readiness..."
                className="w-full px-3 py-2 text-xs bg-white/75 border border-[#7F011F]/15 rounded-xl focus:outline-none focus:border-[#7F011F]"
              />
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
