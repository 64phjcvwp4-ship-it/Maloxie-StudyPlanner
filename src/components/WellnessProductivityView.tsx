import React, { useState } from 'react';
import { Coffee, Plus, ShieldAlert, Trash2, Zap } from 'lucide-react';
import { PlannerStore } from '../hooks/usePlannerStore';
import { addDays, formatReadableDate } from '../utils/dates';

interface WellnessProductivityViewProps {
  store: PlannerStore;
  selectedDate: string;
}

const SUGGESTED_BREAKS = [
  { duration: 5, activity: 'Box breathing + shoulder mobility stretch' },
  { duration: 15, activity: 'Sunlight walk outside without phone' },
  { duration: 10, activity: 'Hydrate + 20-20-20 eye strain reset' },
  { duration: 30, activity: 'Screen-free meal + light tidy' },
];

export function WellnessProductivityView({
  store,
  selectedDate,
}: WellnessProductivityViewProps) {
  const dailyEntry = store.getDailyEntry(selectedDate);
  const { distractions, breaks } = store.state;

  const [trigger, setTrigger] = useState('');
  const [lostMins, setLostMins] = useState(5);
  const [mitigation, setMitigation] = useState('');

  const [breakTime, setBreakTime] = useState('14:00');
  const [breakDur, setBreakDur] = useState(15);
  const [breakAct, setBreakAct] = useState('');

  const handleSetEnergy = (period: 'morning' | 'afternoon' | 'evening', val: number) => {
    store.upsertDailyEntry(selectedDate, (entry) => ({
      ...entry,
      energy: { ...entry.energy, [period]: val },
    }));
  };

  const handleAddDistraction = (e: React.FormEvent) => {
    e.preventDefault();
    if (!trigger.trim()) return;
    const now = new Date();
    const time = `${String(now.getHours()).padStart(2, '0')}:${String(
      now.getMinutes()
    ).padStart(2, '0')}`;
    store.addDistraction({
      date: selectedDate,
      time,
      trigger: trigger.trim(),
      durationMinutes: lostMins,
      mitigation: mitigation.trim() || 'Put device out of reach',
    });
    setTrigger('');
    setMitigation('');
  };

  const handleAddBreak = (e: React.FormEvent) => {
    e.preventDefault();
    if (!breakAct.trim()) return;
    store.addBreak({
      date: selectedDate,
      time: breakTime,
      durationMinutes: breakDur,
      activity: breakAct.trim(),
      completed: false,
    });
    setBreakAct('');
  };

  const recentDates = Array.from({ length: 5 }, (_, i) => addDays(selectedDate, i - 4));
  const totalMinutesLost = distractions.reduce((acc, d) => acc + d.durationMinutes, 0);

  return (
    <div className="space-y-6">
      {/* Energy Tracker */}
      <section className="glass-board rounded-2xl p-6 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <Zap className="h-5 w-5 text-[#7F011F]" />
            <div>
              <h3 className="font-display text-base font-semibold text-[#1F1215]">
                Energy Level Tracker ({formatReadableDate(selectedDate)})
              </h3>
              <p className="text-xs text-[#1F1215]/60">
                Match high-cognitive tasks to your peak Morning, Afternoon, or Evening energy windows.
              </p>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {(['morning', 'afternoon', 'evening'] as const).map((period) => (
            <div key={period} className="p-4 glass-subcard rounded-xl space-y-2.5">
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium text-[#1F1215] capitalize">{period}</span>
                <span className="font-mono text-xs tabular-nums text-[#7F011F] font-semibold">
                  {dailyEntry.energy[period]} / 5
                </span>
              </div>
              <div className="flex gap-1.5">
                {[1, 2, 3, 4, 5].map((lvl) => (
                  <button
                    key={lvl}
                    type="button"
                    onClick={() => handleSetEnergy(period, lvl)}
                    className={`flex-1 py-2 text-xs font-mono rounded-lg border transition-colors ${
                      dailyEntry.energy[period] === lvl
                        ? 'bg-[#2D5F4E] text-[#F5EBD0] border-[#2D5F4E]'
                        : 'bg-white/80 text-[#1F1215]/70 border-[#7F011F]/15 hover:bg-white'
                    }`}
                  >
                    {lvl}
                  </button>
                ))}
              </div>
            </div>
          ))}
        </div>

        <div>
          <label className="block text-xs font-medium text-[#1F1215]/70 mb-1.5">
            Energy & Focus Observations
          </label>
          <input
            type="text"
            value={dailyEntry.energyNote || ''}
            onChange={(e) =>
              store.upsertDailyEntry(selectedDate, (entry) => ({
                ...entry,
                energyNote: e.target.value,
              }))
            }
            placeholder="e.g., Peak analytical focus before noon; switch to reading after 3 PM."
            className="w-full px-3 py-2 text-xs bg-white/80 border border-[#7F011F]/15 rounded-xl focus:outline-none focus:border-[#7F011F]"
          />
        </div>

        <div className="pt-2 border-t border-[#7F011F]/10 overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="text-[#1F1215]/60">
                <th className="py-2 font-medium">5-Day Pattern</th>
                <th className="py-2 font-medium text-right">Morning</th>
                <th className="py-2 font-medium text-right">Afternoon</th>
                <th className="py-2 font-medium text-right">Evening</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#7F011F]/10 font-mono tabular-nums">
              {recentDates.map((d) => {
                const e = store.getDailyEntry(d);
                return (
                  <tr key={d}>
                    <td className="py-2 font-sans text-[#1F1215]/80">{formatReadableDate(d)}</td>
                    <td className="py-2 text-right">{e.energy.morning}/5</td>
                    <td className="py-2 text-right">{e.energy.afternoon}/5</td>
                    <td className="py-2 text-right">{e.energy.evening}/5</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>

      {/* Distraction Log & Break Planner */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6 items-start">
        <section className="glass-board rounded-2xl p-6 space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <ShieldAlert className="h-5 w-5 text-[#7F011F]" />
              <div>
                <h3 className="font-display text-base font-semibold text-[#1F1215]">
                  Distraction Log
                </h3>
                <p className="text-xs text-[#1F1215]/60">
                  Name triggers quickly and define a concrete countermeasure.
                </p>
              </div>
            </div>
            <span className="font-mono text-xs tabular-nums text-[#7F011F] font-semibold">
              {totalMinutesLost}m logged
            </span>
          </div>

          <form onSubmit={handleAddDistraction} className="space-y-2.5">
            <div className="grid grid-cols-1 sm:grid-cols-4 gap-2">
              <input
                type="text"
                value={trigger}
                onChange={(e) => setTrigger(e.target.value)}
                placeholder="Distraction trigger (e.g. phone alert)..."
                className="sm:col-span-3 px-3 py-2 text-xs bg-white/80 border border-[#7F011F]/15 rounded-xl"
              />
              <input
                type="number"
                min={1}
                max={120}
                value={lostMins}
                onChange={(e) => setLostMins(Number(e.target.value))}
                className="px-3 py-2 text-xs font-mono bg-white/80 border border-[#7F011F]/15 rounded-xl"
                title="Minutes lost"
              />
            </div>
            <div className="flex gap-2">
              <input
                type="text"
                value={mitigation}
                onChange={(e) => setMitigation(e.target.value)}
                placeholder="Fix / Prevention action..."
                className="flex-1 px-3 py-2 text-xs bg-white/80 border border-[#7F011F]/15 rounded-xl"
              />
              <button
                type="submit"
                className="inline-flex items-center gap-1 px-4 py-2 text-xs font-medium text-[#F5EBD0] bg-[#7F011F] rounded-xl hover:bg-[#560015] whitespace-nowrap"
              >
                <Plus className="h-3.5 w-3.5" />
                Log
              </button>
            </div>
          </form>

          <ul className="divide-y divide-[#7F011F]/10">
            {distractions.length === 0 ? (
              <li className="py-6 text-center text-xs text-[#1F1215]/45">
                No distractions logged. Keep protecting your focus blocks.
              </li>
            ) : (
              distractions.map((d) => (
                <li key={d.id} className="py-3 flex items-start justify-between gap-3 text-xs">
                  <div>
                    <div className="font-medium text-[#1F1215]">{d.trigger}</div>
                    <div className="mt-0.5 text-[#1F1215]/60">
                      Fix: {d.mitigation} ·{' '}
                      <span className="font-mono tabular-nums text-[#7F011F]">
                        {formatReadableDate(d.date)} {d.time} ({d.durationMinutes}m)
                      </span>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => store.deleteDistraction(d.id)}
                    className="p-1 text-[#1F1215]/40 hover:text-[#7F011F]"
                    aria-label="Delete distraction"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </li>
              ))
            )}
          </ul>
        </section>

        <section className="glass-board rounded-2xl p-6 space-y-4">
          <div className="flex items-center gap-2">
            <Coffee className="h-5 w-5 text-[#2D5F4E]" />
            <div>
              <h3 className="font-display text-base font-semibold text-[#1F1215]">
                Break Planner
              </h3>
              <p className="text-xs text-[#1F1215]/60">
                Intentional offline recovery prevents afternoon burnout.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap gap-1.5">
            {SUGGESTED_BREAKS.map((sb) => (
              <button
                key={sb.activity}
                type="button"
                onClick={() => {
                  setBreakAct(sb.activity);
                  setBreakDur(sb.duration);
                }}
                className="px-2.5 py-1.5 text-[11px] text-[#2D5F4E] glass-subcard rounded-lg hover:bg-[#2D5F4E] hover:text-[#F5EBD0] transition-colors"
              >
                + {sb.duration}m · {sb.activity}
              </button>
            ))}
          </div>

          <form onSubmit={handleAddBreak} className="flex flex-wrap gap-2">
            <input
              type="time"
              value={breakTime}
              onChange={(e) => setBreakTime(e.target.value)}
              className="px-2.5 py-2 text-xs font-mono border border-[#7F011F]/15 rounded-xl bg-white/80"
            />
            <input
              type="text"
              value={breakAct}
              onChange={(e) => setBreakAct(e.target.value)}
              placeholder="Break activity..."
              className="flex-1 min-w-[160px] px-3 py-2 text-xs bg-white/80 border border-[#7F011F]/15 rounded-xl"
            />
            <select
              value={breakDur}
              onChange={(e) => setBreakDur(Number(e.target.value))}
              className="px-2.5 py-2 text-xs font-mono border border-[#7F011F]/15 rounded-xl bg-white/80"
            >
              <option value={5}>5m</option>
              <option value={10}>10m</option>
              <option value={15}>15m</option>
              <option value={30}>30m</option>
              <option value={45}>45m</option>
            </select>
            <button
              type="submit"
              className="px-4 py-2 text-xs font-medium text-[#F5EBD0] bg-[#2D5F4E] rounded-xl hover:bg-[#21473A]"
            >
              Schedule
            </button>
          </form>

          <ul className="divide-y divide-[#7F011F]/10">
            {breaks.filter((b) => b.date === selectedDate).length === 0 ? (
              <li className="py-6 text-center text-xs text-[#1F1215]/45">
                No breaks scheduled for {formatReadableDate(selectedDate)} yet.
              </li>
            ) : (
              breaks
                .filter((b) => b.date === selectedDate)
                .map((b) => (
                  <li key={b.id} className="py-3 flex items-center justify-between gap-2 text-xs">
                    <label className="flex items-center gap-2.5 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={b.completed}
                        onChange={() => store.toggleBreak(b.id)}
                        className="h-4 w-4 rounded accent-[#2D5F4E]"
                      />
                      <span className="font-mono tabular-nums text-[#7F011F]">{b.time}</span>
                      <span className={b.completed ? 'line-through text-[#1F1215]/45' : 'text-[#1F1215] font-medium'}>
                        {b.activity}
                      </span>
                      <span className="font-mono text-[#1F1215]/45">({b.durationMinutes}m)</span>
                    </label>
                    <button
                      type="button"
                      onClick={() => store.deleteBreak(b.id)}
                      className="p-1 text-[#1F1215]/40 hover:text-[#7F011F]"
                      aria-label="Delete break"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </li>
                ))
            )}
          </ul>
        </section>
      </div>
    </div>
  );
}
