import { PomodoroSettings } from '../types/planner';

export type StudyTrack = 'university' | 'highschool' | 'grad' | 'selfstudy';
export type PeakFocusWindow = 'morning' | 'afternoon' | 'evening';

export interface OnboardingProfile {
  completed: boolean;
  displayName: string;
  studyTrack: StudyTrack;
  peakFocusWindow: PeakFocusWindow;
  completedAt?: string;
}

export interface CourseTemplate {
  name: string;
  code: string;
  color: string;
  targetHoursPerWeek: number;
}

export interface StudyTrackOption {
  id: StudyTrack;
  label: string;
  description: string;
  defaultDailyHours: number;
  starterCourses: CourseTemplate[];
}

export interface PomodoroPreset {
  id: string;
  label: string;
  summary: string;
  settings: PomodoroSettings;
}

export interface PeakWindowOption {
  id: PeakFocusWindow;
  label: string;
  hoursLabel: string;
  startHour: number;
}

export const ONBOARDING_STORAGE_KEY = 'maloxie-onboarding-v1';

export const SUBJECT_COLORS = [
  '#7F011F',
  '#2D5F4E',
  '#9A5B13',
  '#5C3D46',
  '#3B5B84',
  '#8A4A38',
];

export const POMODORO_PRESETS: PomodoroPreset[] = [
  {
    id: 'classic',
    label: 'Classic Pomodoro',
    summary: '25 min focus · 5 min break · 15 min long',
    settings: { workMins: 25, shortBreakMins: 5, longBreakMins: 15 },
  },
  {
    id: 'deep',
    label: 'Deep Work',
    summary: '50 min focus · 10 min break · 25 min long',
    settings: { workMins: 50, shortBreakMins: 10, longBreakMins: 25 },
  },
  {
    id: 'sprint',
    label: 'Quick Sprints',
    summary: '15 min focus · 3 min break · 10 min long',
    settings: { workMins: 15, shortBreakMins: 3, longBreakMins: 10 },
  },
];

export const PEAK_WINDOWS: PeakWindowOption[] = [
  {
    id: 'morning',
    label: 'Morning',
    hoursLabel: '08:00 – 12:00',
    startHour: 8,
  },
  {
    id: 'afternoon',
    label: 'Afternoon',
    hoursLabel: '13:00 – 17:00',
    startHour: 13,
  },
  {
    id: 'evening',
    label: 'Evening',
    hoursLabel: '18:00 – 21:00',
    startHour: 18,
  },
];

export const STUDY_TRACKS: StudyTrackOption[] = [
  {
    id: 'university',
    label: 'University / College',
    description: 'Semesters, lectures, labs, and exam prep.',
    defaultDailyHours: 4.5,
    starterCourses: [
      { name: 'Calculus & Analysis', code: 'MATH 201', color: '#2D5F4E', targetHoursPerWeek: 6 },
      { name: 'Organic Chemistry', code: 'CHEM 240', color: '#7F011F', targetHoursPerWeek: 7 },
      { name: 'Economics', code: 'ECON 202', color: '#9A5B13', targetHoursPerWeek: 5 },
      { name: 'Computer Science', code: 'CS 210', color: '#5C3D46', targetHoursPerWeek: 6 },
      { name: 'Academic Writing', code: 'ENGL 105', color: '#3B5B84', targetHoursPerWeek: 4 },
      { name: 'Psychology', code: 'PSYC 101', color: '#8A4A38', targetHoursPerWeek: 4 },
    ],
  },
  {
    id: 'highschool',
    label: 'High School / AP',
    description: 'Daily homework, AP units, and test reviews.',
    defaultDailyHours: 3,
    starterCourses: [
      { name: 'Mathematics', code: 'MATH', color: '#2D5F4E', targetHoursPerWeek: 5 },
      { name: 'Biology', code: 'BIO', color: '#7F011F', targetHoursPerWeek: 4 },
      { name: 'World History', code: 'HIST', color: '#9A5B13', targetHoursPerWeek: 4 },
      { name: 'English Literature', code: 'ENG', color: '#3B5B84', targetHoursPerWeek: 4 },
      { name: 'Physics', code: 'PHYS', color: '#5C3D46', targetHoursPerWeek: 4 },
      { name: 'Spanish / Language', code: 'LANG', color: '#8A4A38', targetHoursPerWeek: 3 },
    ],
  },
  {
    id: 'grad',
    label: 'Medical / Law / Grad',
    description: 'High-volume retention, readings, and boards.',
    defaultDailyHours: 6,
    starterCourses: [
      { name: 'Core Foundations', code: 'CORE', color: '#7F011F', targetHoursPerWeek: 10 },
      { name: 'Case Analysis', code: 'CASE', color: '#2D5F4E', targetHoursPerWeek: 8 },
      { name: 'Research Methods', code: 'RSCH', color: '#5C3D46', targetHoursPerWeek: 6 },
      { name: 'Exam Question Bank', code: 'QBANK', color: '#9A5B13', targetHoursPerWeek: 8 },
      { name: 'Clinical / Seminar', code: 'SEM', color: '#3B5B84', targetHoursPerWeek: 5 },
    ],
  },
  {
    id: 'selfstudy',
    label: 'Self-Study & Certs',
    description: 'Certifications, languages, and skill tracks.',
    defaultDailyHours: 2.5,
    starterCourses: [
      { name: 'Certification Exam', code: 'CERT', color: '#7F011F', targetHoursPerWeek: 6 },
      { name: 'Hands-On Practice', code: 'LAB', color: '#2D5F4E', targetHoursPerWeek: 5 },
      { name: 'Reading & Notes', code: 'READ', color: '#9A5B13', targetHoursPerWeek: 3 },
      { name: 'Active Recall Decks', code: 'REV', color: '#5C3D46', targetHoursPerWeek: 3 },
      { name: 'Portfolio Project', code: 'PROJ', color: '#3B5B84', targetHoursPerWeek: 4 },
    ],
  },
];

export const DEFAULT_ONBOARDING_PROFILE: OnboardingProfile = {
  completed: false,
  displayName: '',
  studyTrack: 'university',
  peakFocusWindow: 'morning',
};

export function loadOnboardingProfile(): OnboardingProfile {
  if (typeof window === 'undefined') return DEFAULT_ONBOARDING_PROFILE;
  try {
    const raw = window.localStorage.getItem(ONBOARDING_STORAGE_KEY);
    if (!raw) return DEFAULT_ONBOARDING_PROFILE;
    const parsed = JSON.parse(raw) as Partial<OnboardingProfile>;
    const validTracks: StudyTrack[] = ['university', 'highschool', 'grad', 'selfstudy'];
    const validWindows: PeakFocusWindow[] = ['morning', 'afternoon', 'evening'];
    return {
      completed: parsed.completed === true,
      displayName: typeof parsed.displayName === 'string' ? parsed.displayName.slice(0, 60) : '',
      studyTrack: validTracks.includes(parsed.studyTrack as StudyTrack)
        ? (parsed.studyTrack as StudyTrack)
        : 'university',
      peakFocusWindow: validWindows.includes(parsed.peakFocusWindow as PeakFocusWindow)
        ? (parsed.peakFocusWindow as PeakFocusWindow)
        : 'morning',
      completedAt: typeof parsed.completedAt === 'string' ? parsed.completedAt : undefined,
    };
  } catch {
    return DEFAULT_ONBOARDING_PROFILE;
  }
}

export function saveOnboardingProfile(profile: OnboardingProfile): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(ONBOARDING_STORAGE_KEY, JSON.stringify(profile));
  } catch {
    // Ignore storage quota errors
  }
}

export function getGreetingForWindow(): string {
  const hour = new Date().getHours();
  if (hour < 12) return 'Good morning';
  if (hour < 17) return 'Good afternoon';
  return 'Good evening';
}
