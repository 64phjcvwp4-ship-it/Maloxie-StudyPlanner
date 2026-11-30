export type Priority = 'High' | 'Medium' | 'Low';

export type TopicStatus = 'Not Started' | 'In Progress' | 'Mastered';

export type AssignmentStatus = 'Todo' | 'In Progress' | 'Submitted' | 'Graded';

export type ResourceType = 'Book' | 'Paper' | 'Video' | 'Link';
export type ResourceStatus = 'To Read' | 'Reading' | 'Completed';

export interface Topic {
  id: string;
  title: string;
  status: TopicStatus;
  notes?: string;
}

export interface Subject {
  id: string;
  name: string;
  code: string;
  color: string; // Hex color for crisp swatch / indicator
  targetHoursPerWeek: number;
  instructor?: string;
  topics: Topic[];
}

export interface Task {
  id: string;
  title: string;
  subjectId: string;
  priority: Priority;
  dueDate: string; // YYYY-MM-DD
  estimatedMinutes: number;
  completed: boolean;
  scheduledDate?: string; // YYYY-MM-DD
  scheduledHour?: number; // 6..22
}

export interface TimeBlock {
  id: string;
  date: string; // YYYY-MM-DD
  startHour: number; // 6..22 (supports .5 increments like 9.5)
  durationHours: number; // e.g. 0.5, 1, 1.5, 2
  title: string;
  subjectId: string;
  priority: Priority;
  completed: boolean;
  isBreak?: boolean;
  notes?: string;
}

export interface StudySession {
  id: string;
  date: string; // YYYY-MM-DD
  startTime: string; // HH:mm
  durationMinutes: number;
  mode: 'Pomodoro' | 'Deep Work';
  subjectId: string;
  topic: string;
  focusRating: 1 | 2 | 3 | 4 | 5;
  notes?: string;
}

export interface Assignment {
  id: string;
  title: string;
  subjectId: string;
  dueDate: string; // YYYY-MM-DD
  status: AssignmentStatus;
  priority: Priority;
  notes?: string;
}

export interface Exam {
  id: string;
  title: string;
  subjectId: string;
  date: string; // YYYY-MM-DD
  location?: string;
  prepProgress: number; // 0..100
  notes?: string;
}

export interface GradeItem {
  id: string;
  subjectId: string;
  title: string;
  category: string;
  weight: number; // percentage weight, e.g. 20
  score: number;
  maxScore: number;
  date: string;
}

export interface ResourceItem {
  id: string;
  title: string;
  subjectId: string;
  type: ResourceType;
  status: ResourceStatus;
  progressNote?: string;
  url?: string;
}

export interface PriorityItem {
  id: string;
  text: string;
  done: boolean;
}

export interface DailyEntry {
  date: string; // YYYY-MM-DD
  top3: PriorityItem[];
  energy: {
    morning: number; // 1..5
    afternoon: number; // 1..5
    evening: number; // 1..5
  };
  energyNote?: string;
}

export interface DistractionLog {
  id: string;
  date: string; // YYYY-MM-DD
  time: string; // HH:mm
  trigger: string;
  durationMinutes: number;
  mitigation: string;
}

export interface BreakPlan {
  id: string;
  date: string; // YYYY-MM-DD
  time: string; // HH:mm
  durationMinutes: number;
  activity: string;
  completed: boolean;
}

export interface WeeklyReview {
  weekKey: string; // YYYY-Www or Monday YYYY-MM-DD
  wentWell: string;
  toImprove: string;
  nextWeekFocus: string;
}

export interface GoalItem {
  id: string;
  scope: 'Semester' | 'Weekly';
  title: string;
  subjectId?: string;
  targetDate?: string;
  weekKey?: string;
  progress: number; // 0..100
  completed: boolean;
}

export interface WinItem {
  id: string;
  date: string;
  text: string;
  category: string;
}

export interface QuoteItem {
  id: string;
  text: string;
  author: string;
}

export interface PomodoroSettings {
  workMins: number;
  shortBreakMins: number;
  longBreakMins: number;
}

export interface PlannerState {
  subjects: Subject[];
  tasks: Task[];
  timeBlocks: TimeBlock[];
  sessions: StudySession[];
  assignments: Assignment[];
  exams: Exam[];
  grades: GradeItem[];
  resources: ResourceItem[];
  dailyEntries: Record<string, DailyEntry>;
  distractions: DistractionLog[];
  breaks: BreakPlan[];
  weeklyReviews: Record<string, WeeklyReview>;
  monthlyNotes: Record<string, string>; // YYYY-MM -> reflection
  goals: GoalItem[];
  wins: WinItem[];
  quotes: QuoteItem[];
  dailyStudyGoalHours: number;
  pomodoroSettings: PomodoroSettings;
}

export type NavSection =
  | 'daily'
  | 'weekly'
  | 'monthly'
  | 'sessions'
  | 'wellness'
  | 'academics'
  | 'review'
  | 'ai';
