import { Assignment, GradeItem, Subject, Task, TimeBlock } from '../types/planner';
import { formatHourLabel, formatReadableDate, getWeekDays } from './dates';

function sanitizeCell(val: string | number | boolean | undefined): string {
  const str = String(val ?? '').replace(/[\t\r\n]+/g, ' ').trim();
  return str;
}

export function buildDailyScheduleTsv(
  dateKey: string,
  blocks: TimeBlock[],
  subjects: Subject[]
): string {
  const subjectMap = new Map(subjects.map((s) => [s.id, s]));
  const header = ['Date', 'Start Time', 'Duration (hrs)', 'Title', 'Subject', 'Priority', 'Type', 'Completed'];
  const dayBlocks = blocks
    .filter((b) => b.date === dateKey)
    .sort((a, b) => a.startHour - b.startHour);

  const rows = dayBlocks.map((b) => {
    const subj = subjectMap.get(b.subjectId);
    return [
      dateKey,
      formatHourLabel(b.startHour),
      b.durationHours.toFixed(1),
      b.title,
      subj ? `${subj.code} - ${subj.name}` : b.isBreak ? 'Break' : 'General',
      b.priority,
      b.isBreak ? 'Break' : 'Study Block',
      b.completed ? 'Done' : 'Planned',
    ]
      .map(sanitizeCell)
      .join('\t');
  });

  return [header.join('\t'), ...rows].join('\n');
}

export function buildWeeklyPlannerTsv(
  mondayKey: string,
  blocks: TimeBlock[],
  tasks: Task[],
  subjects: Subject[]
): string {
  const subjectMap = new Map(subjects.map((s) => [s.id, s]));
  const days = getWeekDays(mondayKey);
  const header = ['Day', 'Date', 'Item Type', 'Time / Due', 'Title', 'Subject', 'Priority', 'Status'];
  const rows: string[] = [];

  for (const day of days) {
    const dayBlocks = blocks
      .filter((b) => b.date === day)
      .sort((a, b) => a.startHour - b.startHour);
    for (const b of dayBlocks) {
      const subj = subjectMap.get(b.subjectId);
      rows.push(
        [
          formatReadableDate(day),
          day,
          b.isBreak ? 'Break' : 'Time Block',
          `${formatHourLabel(b.startHour)} (${b.durationHours}h)`,
          b.title,
          subj ? subj.name : 'General',
          b.priority,
          b.completed ? 'Completed' : 'Scheduled',
        ]
          .map(sanitizeCell)
          .join('\t')
      );
    }

    const dayTasks = tasks.filter((t) => (t.scheduledDate || t.dueDate) === day);
    for (const t of dayTasks) {
      const subj = subjectMap.get(t.subjectId);
      rows.push(
        [
          formatReadableDate(day),
          day,
          'Task',
          `${t.estimatedMinutes}m`,
          t.title,
          subj ? subj.name : 'General',
          t.priority,
          t.completed ? 'Done' : 'Pending',
        ]
          .map(sanitizeCell)
          .join('\t')
      );
    }
  }

  return [header.join('\t'), ...rows].join('\n');
}

export function buildTasksTsv(tasks: Task[], subjects: Subject[]): string {
  const subjectMap = new Map(subjects.map((s) => [s.id, s]));
  const header = ['Task', 'Subject', 'Priority', 'Due Date', 'Scheduled Date', 'Est. Minutes', 'Status'];
  const rows = tasks.map((t) => {
    const subj = subjectMap.get(t.subjectId);
    return [
      t.title,
      subj ? `${subj.code} - ${subj.name}` : 'General',
      t.priority,
      t.dueDate,
      t.scheduledDate || 'Unscheduled',
      t.estimatedMinutes,
      t.completed ? 'Completed' : 'Open',
    ]
      .map(sanitizeCell)
      .join('\t');
  });
  return [header.join('\t'), ...rows].join('\n');
}

export function buildAssignmentsTsv(assignments: Assignment[], subjects: Subject[]): string {
  const subjectMap = new Map(subjects.map((s) => [s.id, s]));
  const header = ['Assignment', 'Subject', 'Due Date', 'Priority', 'Status', 'Notes'];
  const rows = assignments.map((a) => {
    const subj = subjectMap.get(a.subjectId);
    return [
      a.title,
      subj ? `${subj.code} - ${subj.name}` : 'General',
      a.dueDate,
      a.priority,
      a.status,
      a.notes || '',
    ]
      .map(sanitizeCell)
      .join('\t');
  });
  return [header.join('\t'), ...rows].join('\n');
}

export function buildGradesTsv(grades: GradeItem[], subjects: Subject[]): string {
  const subjectMap = new Map(subjects.map((s) => [s.id, s]));
  const header = ['Subject', 'Assessment', 'Category', 'Date', 'Score', 'Max Score', 'Percentage', 'Weight (%)'];
  const rows = grades.map((g) => {
    const subj = subjectMap.get(g.subjectId);
    const pct = g.maxScore > 0 ? ((g.score / g.maxScore) * 100).toFixed(1) + '%' : '0%';
    return [
      subj ? `${subj.code} - ${subj.name}` : 'General',
      g.title,
      g.category,
      g.date,
      g.score,
      g.maxScore,
      pct,
      g.weight,
    ]
      .map(sanitizeCell)
      .join('\t');
  });
  return [header.join('\t'), ...rows].join('\n');
}

export async function copyTextToClipboard(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    const area = document.createElement('textarea');
    area.value = text;
    area.style.position = 'fixed';
    area.style.opacity = '0';
    document.body.appendChild(area);
    area.select();
    const ok = document.execCommand('copy');
    document.body.removeChild(area);
    return ok;
  }
}

export function downloadTsvAsCsv(filename: string, tsv: string): void {
  const csv = tsv
    .split('\n')
    .map((line) =>
      line
        .split('\t')
        .map((cell) => `"${cell.replace(/"/g, '""')}"`)
        .join(',')
    )
    .join('\n');
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}
