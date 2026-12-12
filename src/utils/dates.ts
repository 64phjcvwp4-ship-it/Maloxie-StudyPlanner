const DATE_KEY_RE = /^(\d{4})-(\d{2})-(\d{2})$/;

export function isValidDateKey(key: string): boolean {
  if (typeof key !== 'string') return false;
  const match = DATE_KEY_RE.exec(key);
  if (!match) return false;
  const y = Number(match[1]);
  const m = Number(match[2]);
  const d = Number(match[3]);
  if (m < 1 || m > 12 || d < 1 || d > 31) return false;
  const parsed = new Date(y, m - 1, d);
  return (
    parsed.getFullYear() === y &&
    parsed.getMonth() === m - 1 &&
    parsed.getDate() === d
  );
}

export function toDateKey(date: Date): string {
  const safe = Number.isFinite(date.getTime()) ? date : new Date();
  const y = safe.getFullYear();
  const m = String(safe.getMonth() + 1).padStart(2, '0');
  const d = String(safe.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function todayKey(): string {
  return toDateKey(new Date());
}

export function parseDateKey(key: string): Date {
  if (isValidDateKey(key)) {
    const [, y, m, d] = DATE_KEY_RE.exec(key)!;
    return new Date(Number(y), Number(m) - 1, Number(d));
  }
  const now = new Date();
  return new Date(now.getFullYear(), now.getMonth(), now.getDate());
}

export function addDays(key: string, delta: number): string {
  const d = parseDateKey(key);
  const safeDelta = Number.isFinite(delta) ? Math.trunc(delta) : 0;
  d.setDate(d.getDate() + safeDelta);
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
  return isValidDateKey(key) ? key.slice(0, 7) : todayKey().slice(0, 7);
}

export function getMonthGridDays(year: number, monthIndex0: number): {
  dateKey: string;
  inMonth: boolean;
  dayNum: number;
}[] {
  const safeYear = Number.isFinite(year) ? year : new Date().getFullYear();
  const safeMonth = Number.isFinite(monthIndex0) ? monthIndex0 : new Date().getMonth();
  const firstDay = new Date(safeYear, safeMonth, 1);
  const startOffset = (firstDay.getDay() + 6) % 7; // Monday=0 .. Sunday=6
  const startDate = new Date(safeYear, safeMonth, 1 - startOffset);
  const cells: { dateKey: string; inMonth: boolean; dayNum: number }[] = [];

  for (let i = 0; i < 42; i++) {
    const cur = new Date(startDate);
    cur.setDate(startDate.getDate() + i);
    cells.push({
      dateKey: toDateKey(cur),
      inMonth: cur.getMonth() === safeMonth,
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

export function formatReadableDate(key: string, locale = 'en-US'): string {
  const d = parseDateKey(key);
  return d.toLocaleDateString(locale, {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
  });
}

export function formatFullDate(key: string, locale = 'en-US'): string {
  const d = parseDateKey(key);
  return d.toLocaleDateString(locale, {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
    year: 'numeric',
  });
}

export function formatMonthTitle(year: number, monthIndex0: number, locale = 'en-US'): string {
  const safeYear = Number.isFinite(year) ? year : new Date().getFullYear();
  const safeMonth = Number.isFinite(monthIndex0) ? monthIndex0 : new Date().getMonth();
  return new Date(safeYear, safeMonth, 1).toLocaleDateString(locale, {
    month: 'long',
    year: 'numeric',
  });
}

export function formatHourLabel(hour: number): string {
  const safeHour = Number.isFinite(hour) ? hour : 9;
  const whole = Math.floor(safeHour);
  const mins = Math.round((safeHour - whole) * 60);
  const suffix = whole >= 12 ? 'PM' : 'AM';
  const h12 = whole % 12 === 0 ? 12 : whole % 12;
  return `${h12}:${String(mins).padStart(2, '0')} ${suffix}`;
}

export function formatHours(mins: number): string {
  const safeMins = Number.isFinite(mins) ? Math.max(0, mins) : 0;
  return (safeMins / 60).toFixed(1);
}
