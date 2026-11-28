export function toDateKey(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function todayKey(): string {
  return toDateKey(new Date());
}

export function parseDateKey(key: string): Date {
  const [y, m, d] = key.split('-').map(Number);
  return new Date(y, (m || 1) - 1, d || 1);
}

export function addDays(key: string, delta: number): string {
  const d = parseDateKey(key);
  d.setDate(d.getDate() + delta);
  return toDateKey(d);
}

export function getMondayOfWeek(key: string): string {
  const d = parseDateKey(key);
  const day = d.getDay(); // 0=Sun..6=Sat
  const diff = day === 0 ? -6 : 1 - day;
  d.setDate(d.getDate() + diff);
  return toDateKey(d);
}

export function getWeekDays(mondayKey: string): string[] {
  return Array.from({ length: 7 }, (_, i) => addDays(mondayKey, i));
}

export function getMonthKey(key: string): string {
  return key.slice(0, 7);
}

export function getMonthGridDays(year: number, monthIndex0: number): {
  dateKey: string;
  inMonth: boolean;
  dayNum: number;
}[] {
  const firstDay = new Date(year, monthIndex0, 1);
  const startOffset = (firstDay.getDay() + 6) % 7; // Monday=0 .. Sunday=6
  const startDate = new Date(year, monthIndex0, 1 - startOffset);
  const cells: { dateKey: string; inMonth: boolean; dayNum: number }[] = [];

  for (let i = 0; i < 42; i++) {
    const cur = new Date(startDate);
    cur.setDate(startDate.getDate() + i);
    cells.push({
      dateKey: toDateKey(cur),
      inMonth: cur.getMonth() === monthIndex0,
      dayNum: cur.getDate(),
    });
  }
  return cells;
}

export function daysUntil(targetKey: string, fromKey = todayKey()): number {
  const a = parseDateKey(fromKey).getTime();
  const b = parseDateKey(targetKey).getTime();
  return Math.round((b - a) / 86400000);
}

export function formatReadableDate(key: string): string {
  const d = parseDateKey(key);
  return d.toLocaleDateString('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
  });
}

export function formatFullDate(key: string): string {
  const d = parseDateKey(key);
  return d.toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
    year: 'numeric',
  });
}

export function formatMonthTitle(year: number, monthIndex0: number): string {
  return new Date(year, monthIndex0, 1).toLocaleDateString('en-US', {
    month: 'long',
    year: 'numeric',
  });
}

export function formatHourLabel(hour: number): string {
  const whole = Math.floor(hour);
  const mins = Math.round((hour - whole) * 60);
  const suffix = whole >= 12 ? 'PM' : 'AM';
  const h12 = whole % 12 === 0 ? 12 : whole % 12;
  return `${h12}:${String(mins).padStart(2, '0')} ${suffix}`;
}

export function formatHours(mins: number): string {
  const hrs = mins / 60;
  return hrs >= 10 ? hrs.toFixed(1) : hrs.toFixed(1);
}
