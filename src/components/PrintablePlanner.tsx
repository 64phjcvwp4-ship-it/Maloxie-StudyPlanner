import React from 'react';
import { Printer, X } from 'lucide-react';
import { PlannerStore } from '../hooks/usePlannerStore';
import {
  formatFullDate,
  formatHourLabel,
  formatReadableDate,
  getMondayOfWeek,
  getWeekDays,
} from '../utils/dates';

interface PrintablePlannerProps {
  mode: 'daily' | 'weekly';
  selectedDate: string;
  store: PlannerStore;
  previewOpen: boolean;
  onClosePreview: () => void;
  onChangeMode: (mode: 'daily' | 'weekly') => void;
}

export function PrintablePlanner({
  mode,
  selectedDate,
  store,
  previewOpen,
  onClosePreview,
  onChangeMode,
}: PrintablePlannerProps) {
  const { subjects, timeBlocks, tasks, breaks, goals } = store.state;
  const subjectMap = new Map(subjects.map((s) => [s.id, s]));
  const monday = getMondayOfWeek(selectedDate);
  const weekDays = getWeekDays(monday);
  const dailyEntry = store.getDailyEntry(selectedDate);

  const dayBlocks = timeBlocks
    .filter((b) => b.date === selectedDate)
    .sort((a, b) => a.startHour - b.startHour);

  const dayTasks = tasks.filter(
    (t) => t.scheduledDate === selectedDate || (!t.scheduledDate && t.dueDate === selectedDate)
  );
  const dayBreaks = breaks.filter((b) => b.date === selectedDate);
  const weeklyGoals = goals.filter((g) => g.scope === 'Weekly');

  const triggerBrowserPrint = () => {
    window.print();
  };

  const sheetContent = (
    <div className="bg-white text-black p-6 md:p-8 max-w-4xl mx-auto">
      {/* Header */}
      <div className="flex items-center justify-between pb-4 border-b-2 border-black mb-5">
        <div className="flex items-center gap-3">
          <img
            src="/assets/maloxie-logo.png"
            alt="Maloxie"
            className="h-7 w-auto object-contain"
          />
          <div>
            <div className="font-display text-lg font-bold tracking-tight">
              Maloxie Study Sheet
            </div>
            <div className="text-xs text-slate-600">
              {mode === 'daily'
                ? `Daily Time-Blocked Plan · ${formatFullDate(selectedDate)}`
                : `Weekly Overview · Week of ${formatReadableDate(monday)}`}
            </div>
          </div>
        </div>
        <div className="text-right text-xs font-mono tabular-nums text-slate-700">
          <div>Daily Goal: {store.state.dailyStudyGoalHours} hrs</div>
          <div>Streak: {store.metrics.streak} days</div>
        </div>
      </div>

      {mode === 'daily' ? (
        <div className="grid grid-cols-12 gap-6">
          {/* Left: Hourly Schedule */}
          <div className="col-span-7">
            <h3 className="font-display text-sm font-bold uppercase tracking-wider border-b border-slate-300 pb-1 mb-3">
              Time-Blocked Schedule
            </h3>
            <div className="divide-y divide-slate-200 border border-slate-300">
              {Array.from({ length: 15 }, (_, idx) => idx + 7).map((hr) => {
                const slotBlocks = dayBlocks.filter(
                  (b) => Math.floor(b.startHour) === hr
                );
                return (
                  <div key={hr} className="flex min-h-[34px] text-xs">
                    <div className="w-20 shrink-0 px-2 py-1.5 font-mono tabular-nums border-r border-slate-200 text-slate-600 bg-slate-50">
                      {formatHourLabel(hr)}
                    </div>
                    <div className="flex-1 px-2.5 py-1.5">
                      {slotBlocks.map((b) => {
                        const subj = subjectMap.get(b.subjectId);
                        return (
                          <div key={b.id} className="flex items-center justify-between gap-2">
                            <span className={b.completed ? 'line-through text-slate-500' : 'font-medium'}>
                              {b.isBreak ? `[Break] ${b.title}` : b.title}
                            </span>
                            <span className="text-[11px] font-mono text-slate-500 whitespace-nowrap">
                              {subj?.code || ''} · {b.durationHours}h
                            </span>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Right: Top 3, Tasks, Energy, Breaks, Notes */}
          <div className="col-span-5 space-y-5">
            <div>
              <h3 className="font-display text-sm font-bold uppercase tracking-wider border-b border-slate-300 pb-1 mb-2.5">
                Top 3 Priorities
              </h3>
              <ol className="space-y-2 text-xs">
                {[0, 1, 2].map((i) => {
                  const item = dailyEntry.top3[i];
                  return (
                    <li key={i} className="flex items-start gap-2 border-b border-slate-200 pb-1.5 min-h-[24px]">
                      <span className="inline-block w-3.5 h-3.5 border border-black mt-0.5 shrink-0" />
                      <span>{item ? item.text : ''}</span>
                    </li>
                  );
                })}
              </ol>
            </div>

            <div>
              <h3 className="font-display text-sm font-bold uppercase tracking-wider border-b border-slate-300 pb-1 mb-2.5">
                Task Checklist
              </h3>
              <ul className="space-y-1.5 text-xs">
                {dayTasks.length === 0 ? (
                  [0, 1, 2, 3].map((n) => (
                    <li key={n} className="flex items-center gap-2 border-b border-slate-200 pb-1.5 min-h-[22px]">
                      <span className="inline-block w-3.5 h-3.5 border border-black shrink-0" />
                    </li>
                  ))
                ) : (
                  dayTasks.map((t) => {
                    const subj = subjectMap.get(t.subjectId);
                    return (
                      <li key={t.id} className="flex items-start justify-between gap-2 border-b border-slate-200 pb-1.5">
                        <div className="flex items-start gap-2">
                          <span className="inline-block w-3.5 h-3.5 border border-black mt-0.5 shrink-0" />
                          <span className={t.completed ? 'line-through text-slate-500' : ''}>{t.title}</span>
                        </div>
                        <span className="text-[11px] font-mono text-slate-500 shrink-0">
                          {subj?.code} · {t.priority}
                        </span>
                      </li>
                    );
                  })
                )}
              </ul>
            </div>

            <div>
              <h3 className="font-display text-sm font-bold uppercase tracking-wider border-b border-slate-300 pb-1 mb-2">
                Energy & Breaks
              </h3>
              <div className="grid grid-cols-3 gap-2 text-xs mb-3 font-mono tabular-nums">
                <div className="border border-slate-300 p-1.5">AM: {dailyEntry.energy.morning}/5</div>
                <div className="border border-slate-300 p-1.5">PM: {dailyEntry.energy.afternoon}/5</div>
                <div className="border border-slate-300 p-1.5">EVE: {dailyEntry.energy.evening}/5</div>
              </div>
              <ul className="space-y-1 text-xs">
                {dayBreaks.map((brk) => (
                  <li key={brk.id} className="flex items-center gap-2">
                    <span className="inline-block w-3 h-3 border border-black shrink-0" />
                    <span className="font-mono">{brk.time}</span>
                    <span>{brk.activity}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <h3 className="font-display text-sm font-bold uppercase tracking-wider border-b border-slate-300 pb-1 mb-2">
                Notes & Recall Prompts
              </h3>
              <div className="space-y-4 pt-2">
                {[0, 1, 2, 3, 4].map((line) => (
                  <div key={line} className="border-b border-slate-300 h-4" />
                ))}
              </div>
            </div>
          </div>
        </div>
      ) : (
        <div className="space-y-5">
          {weeklyGoals.length > 0 && (
            <div className="border border-slate-300 p-3">
              <div className="font-display text-xs font-bold uppercase tracking-wider mb-1.5">
                Weekly Goals
              </div>
              <div className="grid grid-cols-2 gap-2 text-xs">
                {weeklyGoals.map((g) => (
                  <div key={g.id} className="flex items-center gap-2">
                    <span className="inline-block w-3 h-3 border border-black shrink-0" />
                    <span>{g.title}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          <div className="grid grid-cols-7 border-t border-l border-slate-300">
            {weekDays.map((day) => {
              const dBlocks = timeBlocks
                .filter((b) => b.date === day)
                .sort((a, b) => a.startHour - b.startHour);
              const dTasks = tasks.filter((t) => (t.scheduledDate || t.dueDate) === day);
              return (
                <div
                  key={day}
                  className="border-r border-b border-slate-300 min-h-[260px] p-2 text-[11px] flex flex-col justify-between"
                >
                  <div>
                    <div className="font-display font-bold border-b border-slate-200 pb-1 mb-2">
                      {formatReadableDate(day)}
                    </div>
                    <div className="space-y-1.5">
                      {dBlocks.map((b) => (
                        <div key={b.id} className="pb-1 border-b border-slate-100">
                          <div className="font-mono text-[10px] text-slate-600">
                            {formatHourLabel(b.startHour)} ({b.durationHours}h)
                          </div>
                          <div className={b.completed ? 'line-through text-slate-500' : 'font-medium'}>
                            {b.title}
                          </div>
                        </div>
                      ))}
                      {dTasks.map((t) => (
                        <div key={t.id} className="flex items-start gap-1">
                          <span className="inline-block w-2.5 h-2.5 border border-black mt-0.5 shrink-0" />
                          <span className={t.completed ? 'line-through text-slate-500' : ''}>
                            {t.title}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          <div className="grid grid-cols-2 gap-4 pt-2">
            <div className="border border-slate-300 p-3 min-h-[90px]">
              <div className="font-display text-xs font-bold uppercase tracking-wider mb-1">
                What Went Well
              </div>
              <p className="text-xs text-slate-700">
                {store.state.weeklyReviews[monday]?.wentWell || ''}
              </p>
            </div>
            <div className="border border-slate-300 p-3 min-h-[90px]">
              <div className="font-display text-xs font-bold uppercase tracking-wider mb-1">
                What To Improve
              </div>
              <p className="text-xs text-slate-700">
                {store.state.weeklyReviews[monday]?.toImprove || ''}
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );

  return (
    <>
      {/* Hidden on screen, rendered cleanly when printing */}
      <div className="hidden print-only">{sheetContent}</div>

      {/* Interactive Print Preview Modal */}
      {previewOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 flex items-center justify-center p-4 no-print">
          <div className="bg-slate-100 border border-slate-300 rounded-xl w-full max-w-5xl max-h-[90vh] flex flex-col overflow-hidden shadow-xl">
            <div className="bg-white px-6 py-3.5 border-b border-slate-200 flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <span className="font-display text-sm font-semibold text-slate-900">
                  Printable Page Preview
                </span>
                <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg">
                  <button
                    type="button"
                    onClick={() => onChangeMode('daily')}
                    className={`px-3 py-1 text-xs font-medium rounded-md transition-colors ${
                      mode === 'daily'
                        ? 'bg-white text-slate-900 shadow-sm'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    Daily Sheet
                  </button>
                  <button
                    type="button"
                    onClick={() => onChangeMode('weekly')}
                    className={`px-3 py-1 text-xs font-medium rounded-md transition-colors ${
                      mode === 'weekly'
                        ? 'bg-white text-slate-900 shadow-sm'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    Weekly Sheet
                  </button>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={triggerBrowserPrint}
                  className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium text-white bg-slate-900 rounded-lg hover:bg-slate-800 transition-colors"
                >
                  <Printer className="h-3.5 w-3.5" />
                  Print / Save PDF
                </button>
                <button
                  type="button"
                  onClick={onClosePreview}
                  className="p-2 text-slate-500 hover:text-slate-900 rounded-md"
                  aria-label="Close print preview"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>
            </div>

            <div className="flex-1 overflow-auto p-6">
              <div className="shadow-md border border-slate-200">{sheetContent}</div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
