import React, { useEffect, useMemo, useState } from 'react';
import { createPortal } from 'react-dom';
import { AnimatePresence, motion } from 'motion/react';
import {
  ArrowLeft,
  ArrowRight,
  Bell,
  BellRing,
  BookOpen,
  CalendarClock,
  Check,
  Clock,
  Cloud,
  Database,
  GraduationCap,
  Layers,
  LogIn,
  Plus,
  Rocket,
  Target,
  Trash2,
  X,
} from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { useLicense } from '../contexts/LicenseContext';
import { PlannerStore } from '../hooks/usePlannerStore';
import { NotificationPermissionState } from '../utils/notifications';
import { PomodoroSettings, Subject } from '../types/planner';
import {
  CourseTemplate,
  OnboardingProfile,
  PEAK_WINDOWS,
  PeakFocusWindow,
  POMODORO_PRESETS,
  STUDY_TRACKS,
  StudyTrack,
  SUBJECT_COLORS,
} from '../utils/onboarding';
import { BubbleButton, BubbleIconButton } from './BubbleButton';

interface OnboardingWizardProps {
  open: boolean;
  selectedDate: string;
  initialProfile: OnboardingProfile;
  store: PlannerStore;
  reminderPermission: NotificationPermissionState;
  onRequestReminderPermission: () => Promise<NotificationPermissionState>;
  onComplete: (profile: OnboardingProfile) => void;
  onSkip: () => void;
}

const STEPS = [
  { id: 0, label: 'Welcome & Profile', short: 'Profile', icon: GraduationCap },
  { id: 1, label: 'Study Rhythm', short: 'Rhythm', icon: Clock },
  { id: 2, label: 'Your Courses', short: 'Courses', icon: BookOpen },
  { id: 3, label: 'First Priorities', short: 'Priorities', icon: Target },
  { id: 4, label: 'Ready to Launch', short: 'Launch', icon: Rocket },
] as const;

export function OnboardingWizard({
  open,
  selectedDate,
  initialProfile,
  store,
  reminderPermission,
  onRequestReminderPermission,
  onComplete,
  onSkip,
}: OnboardingWizardProps) {
  const { user, signingIn, signInWithGoogle } = useAuth();
  const { license } = useLicense();

  const [step, setStep] = useState(0);
  const [direction, setDirection] = useState<1 | -1>(1);

  // Profile state
  const [displayName, setDisplayName] = useState(() => {
    if (initialProfile.displayName.trim()) return initialProfile.displayName;
    return user?.displayName?.split(' ')[0] || '';
  });
  const [studyTrack, setStudyTrack] = useState<StudyTrack>(initialProfile.studyTrack);
  const [peakFocusWindow, setPeakFocusWindow] = useState<PeakFocusWindow>(
    initialProfile.peakFocusWindow
  );

  // Rhythm state
  const [dailyGoalHours, setDailyGoalHours] = useState<number>(
    store.state.dailyStudyGoalHours || 4.5
  );
  const [pomodoroSettings, setPomodoroSettings] = useState<PomodoroSettings>(
    store.state.pomodoroSettings
  );
  const [customPomodoro, setCustomPomodoro] = useState(false);

  // Courses state
  const [courses, setCourses] = useState<CourseTemplate[]>(() =>
    store.state.subjects.map((s) => ({
      name: s.name,
      code: s.code,
      color: s.color,
      targetHoursPerWeek: s.targetHoursPerWeek,
    }))
  );
  const [newCourseName, setNewCourseName] = useState('');
  const [newCourseCode, setNewCourseCode] = useState('');
  const [newCourseHours, setNewCourseHours] = useState(5);
  const [newCourseColor, setNewCourseColor] = useState(SUBJECT_COLORS[0]);

  // First priorities state
  const [semesterGoal, setSemesterGoal] = useState('');
  const [priorities, setPriorities] = useState<[string, string, string]>(['', '', '']);
  const [scheduleFirstBlock, setScheduleFirstBlock] = useState(true);

  // Reminders state
  const [enablingReminders, setEnablingReminders] = useState(false);

  // Pre-populate name from Google account when user signs in during onboarding
  useEffect(() => {
    if (!open) return;
    if (!displayName.trim() && user?.displayName) {
      setDisplayName(user.displayName.split(' ')[0] || user.displayName);
    }
  }, [open, user?.displayName, displayName]);

  // Sync fresh defaults when re-opened
  useEffect(() => {
    if (!open) return;
    setStep(0);
    setDirection(1);
    setDisplayName(initialProfile.displayName || user?.displayName?.split(' ')[0] || '');
    setStudyTrack(initialProfile.studyTrack);
    setPeakFocusWindow(initialProfile.peakFocusWindow);
    setDailyGoalHours(store.state.dailyStudyGoalHours || 4.5);
    setPomodoroSettings(store.state.pomodoroSettings);
    setCourses(
      store.state.subjects.map((s) => ({
        name: s.name,
        code: s.code,
        color: s.color,
        targetHoursPerWeek: s.targetHoursPerWeek,
      }))
    );
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  // Close/skip on Escape
  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onSkip();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onSkip]);

  const activeTrack = useMemo(
    () => STUDY_TRACKS.find((track) => track.id === studyTrack) || STUDY_TRACKS[0],
    [studyTrack]
  );

  const activePeakWindow = useMemo(
    () => PEAK_WINDOWS.find((w) => w.id === peakFocusWindow) || PEAK_WINDOWS[0],
    [peakFocusWindow]
  );

  const activePresetId = useMemo(() => {
    if (customPomodoro) return 'custom';
    const match = POMODORO_PRESETS.find(
      (p) =>
        p.settings.workMins === pomodoroSettings.workMins &&
        p.settings.shortBreakMins === pomodoroSettings.shortBreakMins &&
        p.settings.longBreakMins === pomodoroSettings.longBreakMins
    );
    return match?.id || 'custom';
  }, [customPomodoro, pomodoroSettings]);

  const cleanPriorities = useMemo(
    () => priorities.map((p) => p.trim()).filter(Boolean),
    [priorities]
  );

  const goToStep = (next: number) => {
    const clamped = Math.max(0, Math.min(STEPS.length - 1, next));
    setDirection(clamped >= step ? 1 : -1);
    setStep(clamped);
  };

  const handleSelectTrack = (trackId: StudyTrack) => {
    setStudyTrack(trackId);
    const track = STUDY_TRACKS.find((t) => t.id === trackId);
    if (track && courses.length === 0) {
      setDailyGoalHours(track.defaultDailyHours);
    }
  };

  const isCourseSelected = (name: string) =>
    courses.some((c) => c.name.trim().toLowerCase() === name.trim().toLowerCase());

  const handleToggleTemplateCourse = (tpl: CourseTemplate) => {
    if (isCourseSelected(tpl.name)) {
      setCourses((prev) =>
        prev.filter((c) => c.name.trim().toLowerCase() !== tpl.name.trim().toLowerCase())
      );
    } else {
      setCourses((prev) => [...prev, { ...tpl }]);
    }
  };

  const handleAddCustomCourse = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanName = newCourseName.trim();
    if (!cleanName || isCourseSelected(cleanName)) return;
    const autoCode =
      newCourseCode.trim().toUpperCase() ||
      cleanName
        .replace(/[^a-zA-Z0-9\s]/g, '')
        .split(/\s+/)
        .slice(0, 2)
        .map((w) => w.slice(0, 3))
        .join('')
        .toUpperCase() ||
      'SUBJ';

    setCourses((prev) => [
      ...prev,
      {
        name: cleanName,
        code: autoCode,
        color: newCourseColor,
        targetHoursPerWeek: Math.max(1, Math.min(40, Number(newCourseHours) || 4)),
      },
    ]);
    setNewCourseName('');
    setNewCourseCode('');
    setNewCourseHours(5);
    setNewCourseColor(SUBJECT_COLORS[(courses.length + 1) % SUBJECT_COLORS.length]);
  };

  const handleLoadSampleWorkspace = () => {
    store.resetToSeed();
    const profile: OnboardingProfile = {
      completed: true,
      displayName: displayName.trim(),
      studyTrack,
      peakFocusWindow,
      completedAt: new Date().toISOString(),
    };
    onComplete(profile);
  };

  const handleEnableReminders = async () => {
    setEnablingReminders(true);
    try {
      await onRequestReminderPermission();
    } finally {
      setEnablingReminders(false);
    }
  };

  const handleFinish = () => {
    const subjectsPayload: Omit<Subject, 'id' | 'topics'>[] = courses.map((c) => ({
      name: c.name,
      code: c.code,
      color: c.color,
      targetHoursPerWeek: c.targetHoursPerWeek,
    }));

    store.applyOnboardingSetup({
      dateKey: selectedDate,
      dailyStudyGoalHours: dailyGoalHours,
      pomodoroSettings,
      subjects: subjectsPayload,
      semesterGoal: semesterGoal.trim() || undefined,
      top3: cleanPriorities,
      scheduleFirstBlock: scheduleFirstBlock && subjectsPayload.length > 0,
      firstBlockHour: activePeakWindow.startHour,
    });

    onComplete({
      completed: true,
      displayName: displayName.trim(),
      studyTrack,
      peakFocusWindow,
      completedAt: new Date().toISOString(),
    });
  };

  if (!open || typeof document === 'undefined') return null;

  const totalWeeklyCourseHours = courses.reduce((sum, c) => sum + c.targetHoursPerWeek, 0);

  return createPortal(
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-[#1F1215]/55 backdrop-blur-md overflow-y-auto no-print"
      role="dialog"
      aria-modal="true"
      aria-labelledby="onboarding-wizard-title"
    >
      <motion.div
        initial={{ opacity: 0, scale: 0.97, y: 12 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.97, y: 10 }}
        transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
        className="w-full max-w-4xl max-h-[calc(100dvh-1.5rem)] sm:max-h-[calc(100dvh-3rem)] rounded-3xl overflow-hidden shadow-2xl border border-white/50 bg-[#FBF6E8] text-[#1F1215] flex flex-col lg:flex-row my-auto"
      >
        {/* Left Wine Progress Rail (Desktop) */}
        <aside className="hidden lg:flex lg:w-72 shrink-0 flex-col justify-between p-6 text-[#F5EBD0] glass-sidebar rounded-none border-0 border-r border-[#F5EBD0]/15">
          <div className="space-y-8">
            <div className="space-y-2">
              <div className="flex items-center gap-2.5">
                <img
                  src="/assets/maloxie-logo.png"
                  alt="Maloxie logo"
                  className="h-7 w-auto object-contain brightness-0 invert opacity-95"
                />
                <span className="font-display text-lg font-bold tracking-tight text-[#F5EBD0]">
                  Maloxie
                </span>
              </div>
              <p className="text-xs text-[#F5EBD0]/70 leading-relaxed">
                A calm two-minute setup to tailor your schedule, focus cadence, and courses.
              </p>
            </div>

            <nav aria-label="Onboarding steps" className="space-y-1.5">
              {STEPS.map((item) => {
                const Icon = item.icon;
                const isActive = step === item.id;
                const isDone = step > item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => goToStep(item.id)}
                    className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-left transition-colors cursor-pointer ${
                      isActive
                        ? 'bg-[#F5EBD0] text-[#7F011F]'
                        : isDone
                          ? 'text-[#F5EBD0]/90 hover:bg-white/10'
                          : 'text-[#F5EBD0]/55 hover:bg-white/5 hover:text-[#F5EBD0]/85'
                    }`}
                  >
                    <span
                      className={`h-6 w-6 rounded-lg flex items-center justify-center shrink-0 font-mono text-[11px] font-semibold tabular-nums ${
                        isActive
                          ? 'bg-[#7F011F]/10 text-[#7F011F]'
                          : isDone
                            ? 'bg-[#5BB396]/25 text-[#B4F0DC]'
                            : 'bg-white/10 text-[#F5EBD0]/60'
                      }`}
                    >
                      {isDone ? <Check className="h-3.5 w-3.5" /> : `0${item.id + 1}`}
                    </span>
                    <span className="text-xs font-semibold flex-1 truncate">{item.label}</span>
                    <Icon
                      className={`h-3.5 w-3.5 shrink-0 ${
                        isActive ? 'text-[#7F011F]' : 'opacity-60'
                      }`}
                    />
                  </button>
                );
              })}
            </nav>
          </div>

          <div className="pt-5 border-t border-[#F5EBD0]/15 space-y-1.5 text-[11px] text-[#F5EBD0]/70">
            <div className="flex items-center gap-2">
              <Cloud className="h-3.5 w-3.5 shrink-0 text-[#F5EBD0]/75" />
              <span className="truncate">
                {user ? `Cloud sync: ${user.email}` : 'Saved locally · Sync optional'}
              </span>
            </div>
            {license?.planName && (
              <div className="flex items-center gap-2 text-[#F5EBD0]/55">
                <Layers className="h-3.5 w-3.5 shrink-0" />
                <span className="truncate">{license.planName}</span>
              </div>
            )}
          </div>
        </aside>

        {/* Right Setup Stage */}
        <div className="flex-1 min-w-0 flex flex-col max-h-[calc(100dvh-1.5rem)] sm:max-h-[calc(100dvh-3rem)]">
          {/* Top Bar */}
          <div className="px-5 sm:px-8 pt-5 pb-4 border-b border-[#E3D5B6] flex items-center justify-between gap-4 shrink-0">
            <div className="min-w-0 space-y-1">
              <div className="flex items-center gap-2 text-xs text-[#7F011F] font-medium tabular-nums">
                <span>Step {step + 1} of {STEPS.length}</span>
                <span aria-hidden="true">·</span>
                <span className="text-[#1F1215]/60">{STEPS[step].label}</span>
              </div>
              <h2
                id="onboarding-wizard-title"
                className="font-display text-xl sm:text-2xl font-bold tracking-tight text-[#1F1215]"
              >
                {step === 0 && 'Welcome to your study workspace'}
                {step === 1 && 'Set your daily focus rhythm'}
                {step === 2 && 'Add the subjects you are studying'}
                {step === 3 && 'Choose your first priorities'}
                {step === 4 && (displayName.trim() ? `You're all set, ${displayName.trim()}` : "You're all set")}
              </h2>
            </div>
            <BubbleIconButton
              tone="glass"
              size="sm"
              onClick={onSkip}
              aria-label="Skip setup"
              className="shrink-0 text-[#1F1215]/70"
            >
              <X className="h-4 w-4" />
            </BubbleIconButton>
          </div>

          {/* Mobile step progress bar */}
          <div className="lg:hidden px-5 pt-3 flex items-center gap-1.5 shrink-0" aria-hidden="true">
            {STEPS.map((item) => (
              <div
                key={item.id}
                className={`h-1.5 flex-1 rounded-full transition-colors ${
                  item.id <= step ? 'bg-[#7F011F]' : 'bg-[#7F011F]/15'
                }`}
              />
            ))}
          </div>

          {/* Scrollable Step Body */}
          <div className="flex-1 min-h-0 overflow-y-auto overscroll-contain px-5 sm:px-8 py-6">
            <AnimatePresence mode="wait" initial={false}>
              <motion.div
                key={step}
                initial={{ opacity: 0, x: direction * 18 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: direction * -18 }}
                transition={{ duration: 0.19, ease: [0.16, 1, 0.3, 1] }}
                className="space-y-6"
              >
                {/* STEP 0: WELCOME & PROFILE */}
                {step === 0 && (
                  <>
                    <div className="space-y-2">
                      <label
                        htmlFor="onboarding-name"
                        className="block text-xs font-semibold text-[#1F1215]/85"
                      >
                        What should we call you?
                      </label>
                      <input
                        id="onboarding-name"
                        type="text"
                        value={displayName}
                        onChange={(e) => setDisplayName(e.target.value)}
                        placeholder="e.g., Maya, Daniel, or Alex"
                        maxLength={60}
                        className="w-full rounded-xl bg-white border border-[#D4C3A0] px-4 py-3 text-sm text-[#1F1215] placeholder:text-[#1F1215]/35 focus:outline-none focus:ring-2 focus:ring-[#7F011F]/25 focus:border-[#7F011F]"
                      />
                    </div>

                    <div className="space-y-2.5">
                      <div className="text-xs font-semibold text-[#1F1215]/85">
                        What are you studying for?
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        {STUDY_TRACKS.map((track) => {
                          const selected = studyTrack === track.id;
                          return (
                            <button
                              key={track.id}
                              type="button"
                              onClick={() => handleSelectTrack(track.id)}
                              className={`text-left rounded-xl p-4 border transition-colors cursor-pointer ${
                                selected
                                  ? 'bg-[#7F011F] text-[#F5EBD0] border-[#7F011F]'
                                  : 'bg-white/80 text-[#1F1215] border-[#DFCFAF] hover:border-[#7F011F]/40'
                              }`}
                            >
                              <div className="flex items-center justify-between gap-2">
                                <span className="font-display text-sm font-bold">
                                  {track.label}
                                </span>
                                {selected && <Check className="h-4 w-4 shrink-0 text-[#F5EBD0]" />}
                              </div>
                              <p
                                className={`text-xs mt-1 leading-relaxed ${
                                  selected ? 'text-[#F5EBD0]/80' : 'text-[#1F1215]/65'
                                }`}
                              >
                                {track.description}
                              </p>
                              <p
                                className={`text-[11px] font-mono tabular-nums mt-2 ${
                                  selected ? 'text-[#F5EBD0]/70' : 'text-[#1F1215]/50'
                                }`}
                              >
                                Suggested goal: {track.defaultDailyHours}h / day
                              </p>
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    <div className="pt-4 border-t border-[#E3D5B6] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                      <div className="text-xs text-[#1F1215]/70 space-y-0.5">
                        <div className="font-semibold text-[#1F1215]">
                          {user ? 'Cloud backup enabled' : 'Want automatic cross-device sync?'}
                        </div>
                        <p className="text-[11px]">
                          {user
                            ? `Signed in as ${user.email}`
                            : 'Sign in with Google anytime to back up your planner across devices.'}
                        </p>
                      </div>
                      {!user && (
                        <BubbleButton
                          tone="glass"
                          size="xs"
                          disabled={signingIn}
                          onClick={() => void signInWithGoogle()}
                          className="text-xs font-semibold text-[#7F011F] shrink-0 self-start sm:self-center"
                        >
                          <LogIn className="h-3.5 w-3.5" />
                          <span>{signingIn ? 'Signing in...' : 'Connect Google'}</span>
                        </BubbleButton>
                      )}
                    </div>
                  </>
                )}

                {/* STEP 1: STUDY RHYTHM */}
                {step === 1 && (
                  <>
                    <div className="space-y-3">
                      <div className="flex items-baseline justify-between gap-2">
                        <label
                          htmlFor="onboarding-daily-goal"
                          className="text-xs font-semibold text-[#1F1215]/85"
                        >
                          Daily study target
                        </label>
                        <span className="font-mono text-2xl font-bold tabular-nums text-[#7F011F]">
                          {dailyGoalHours.toFixed(1)} hrs
                        </span>
                      </div>
                      <input
                        id="onboarding-daily-goal"
                        type="range"
                        min={1}
                        max={10}
                        step={0.5}
                        value={dailyGoalHours}
                        onChange={(e) => setDailyGoalHours(Number(e.target.value))}
                        className="w-full accent-[#7F011F] cursor-pointer"
                      />
                      <div className="flex items-center justify-between text-[11px] font-mono tabular-nums text-[#1F1215]/50">
                        <span>1.0h light</span>
                        <span>4.0h steady</span>
                        <span>7.0h intense</span>
                        <span>10.0h max</span>
                      </div>
                    </div>

                    <div className="space-y-2.5 pt-4 border-t border-[#E3D5B6]">
                      <div className="text-xs font-semibold text-[#1F1215]/85">
                        Focus timer cadence
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                        {POMODORO_PRESETS.map((preset) => {
                          const active = activePresetId === preset.id;
                          return (
                            <button
                              key={preset.id}
                              type="button"
                              onClick={() => {
                                setCustomPomodoro(false);
                                setPomodoroSettings(preset.settings);
                              }}
                              className={`text-left rounded-xl p-3.5 border transition-colors cursor-pointer ${
                                active
                                  ? 'bg-[#2D5F4E] text-[#F5EBD0] border-[#2D5F4E]'
                                  : 'bg-white/80 text-[#1F1215] border-[#DFCFAF] hover:border-[#2D5F4E]/45'
                              }`}
                            >
                              <div className="text-xs font-bold">{preset.label}</div>
                              <div
                                className={`text-[11px] font-mono tabular-nums mt-1 ${
                                  active ? 'text-[#F5EBD0]/85' : 'text-[#1F1215]/60'
                                }`}
                              >
                                {preset.settings.workMins} / {preset.settings.shortBreakMins} /{' '}
                                {preset.settings.longBreakMins} min
                              </div>
                            </button>
                          );
                        })}
                      </div>

                      <div className="flex items-center justify-between pt-1">
                        <button
                          type="button"
                          onClick={() => setCustomPomodoro((v) => !v)}
                          className="text-xs font-medium text-[#7F011F] hover:underline cursor-pointer"
                        >
                          {customPomodoro ? 'Hide custom durations' : 'Customize timer durations'}
                        </button>
                      </div>

                      {customPomodoro && (
                        <div className="grid grid-cols-3 gap-3 pt-2">
                          <label className="space-y-1 text-[11px] font-medium text-[#1F1215]/75">
                            <span>Focus (min)</span>
                            <input
                              type="number"
                              min={5}
                              max={180}
                              value={pomodoroSettings.workMins}
                              onChange={(e) =>
                                setPomodoroSettings((p) => ({
                                  ...p,
                                  workMins: Math.max(1, Math.min(180, Number(e.target.value) || 25)),
                                }))
                              }
                              className="w-full rounded-lg bg-white border border-[#D4C3A0] px-3 py-2 text-xs font-mono tabular-nums focus:outline-none focus:ring-2 focus:ring-[#7F011F]/25"
                            />
                          </label>
                          <label className="space-y-1 text-[11px] font-medium text-[#1F1215]/75">
                            <span>Short break</span>
                            <input
                              type="number"
                              min={1}
                              max={60}
                              value={pomodoroSettings.shortBreakMins}
                              onChange={(e) =>
                                setPomodoroSettings((p) => ({
                                  ...p,
                                  shortBreakMins: Math.max(1, Math.min(60, Number(e.target.value) || 5)),
                                }))
                              }
                              className="w-full rounded-lg bg-white border border-[#D4C3A0] px-3 py-2 text-xs font-mono tabular-nums focus:outline-none focus:ring-2 focus:ring-[#7F011F]/25"
                            />
                          </label>
                          <label className="space-y-1 text-[11px] font-medium text-[#1F1215]/75">
                            <span>Long break</span>
                            <input
                              type="number"
                              min={1}
                              max={90}
                              value={pomodoroSettings.longBreakMins}
                              onChange={(e) =>
                                setPomodoroSettings((p) => ({
                                  ...p,
                                  longBreakMins: Math.max(1, Math.min(90, Number(e.target.value) || 15)),
                                }))
                              }
                              className="w-full rounded-lg bg-white border border-[#D4C3A0] px-3 py-2 text-xs font-mono tabular-nums focus:outline-none focus:ring-2 focus:ring-[#7F011F]/25"
                            />
                          </label>
                        </div>
                      )}
                    </div>

                    <div className="space-y-2.5 pt-4 border-t border-[#E3D5B6]">
                      <div className="text-xs font-semibold text-[#1F1215]/85">
                        When do you focus best?
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                        {PEAK_WINDOWS.map((win) => {
                          const active = peakFocusWindow === win.id;
                          return (
                            <button
                              key={win.id}
                              type="button"
                              onClick={() => setPeakFocusWindow(win.id)}
                              className={`text-left rounded-xl p-3.5 border transition-colors cursor-pointer ${
                                active
                                  ? 'bg-[#7F011F] text-[#F5EBD0] border-[#7F011F]'
                                  : 'bg-white/80 text-[#1F1215] border-[#DFCFAF] hover:border-[#7F011F]/40'
                              }`}
                            >
                              <div className="text-xs font-bold">{win.label}</div>
                              <div
                                className={`text-[11px] font-mono tabular-nums mt-0.5 ${
                                  active ? 'text-[#F5EBD0]/80' : 'text-[#1F1215]/55'
                                }`}
                              >
                                {win.hoursLabel}
                              </div>
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  </>
                )}

                {/* STEP 2: YOUR COURSES */}
                {step === 2 && (
                  <>
                    <div className="space-y-2">
                      <div className="flex items-center justify-between gap-2 text-xs">
                        <span className="font-semibold text-[#1F1215]/85">
                          Quick-add for {activeTrack.label}
                        </span>
                        <span className="text-[#1F1215]/55 tabular-nums font-mono">
                          {courses.length} selected
                        </span>
                      </div>
                      <div className="flex flex-wrap gap-2">
                        {activeTrack.starterCourses.map((tpl) => {
                          const added = isCourseSelected(tpl.name);
                          return (
                            <button
                              key={tpl.name}
                              type="button"
                              onClick={() => handleToggleTemplateCourse(tpl)}
                              className={`inline-flex items-center gap-2 px-3 py-2 rounded-lg text-xs font-medium border transition-colors cursor-pointer ${
                                added
                                  ? 'bg-[#7F011F] text-[#F5EBD0] border-[#7F011F]'
                                  : 'bg-white/80 text-[#1F1215] border-[#DFCFAF] hover:border-[#7F011F]/45'
                              }`}
                            >
                              <span
                                className="h-2.5 w-2.5 rounded-sm shrink-0"
                                style={{ backgroundColor: added ? '#F5EBD0' : tpl.color }}
                                aria-hidden="true"
                              />
                              <span>{tpl.name}</span>
                              {added ? <Check className="h-3.5 w-3.5" /> : <Plus className="h-3.5 w-3.5 opacity-60" />}
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    <form
                      onSubmit={handleAddCustomCourse}
                      className="pt-4 border-t border-[#E3D5B6] space-y-3"
                    >
                      <div className="text-xs font-semibold text-[#1F1215]/85">
                        Or add a custom subject
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-12 gap-2.5">
                        <input
                          type="text"
                          value={newCourseName}
                          onChange={(e) => setNewCourseName(e.target.value)}
                          placeholder="Subject name (e.g., Linear Algebra)"
                          aria-label="Custom subject name"
                          className="sm:col-span-5 rounded-xl bg-white border border-[#D4C3A0] px-3 py-2.5 text-xs text-[#1F1215] placeholder:text-[#1F1215]/40 focus:outline-none focus:ring-2 focus:ring-[#7F011F]/25"
                        />
                        <input
                          type="text"
                          value={newCourseCode}
                          onChange={(e) => setNewCourseCode(e.target.value)}
                          placeholder="Code (MATH 215)"
                          aria-label="Course code"
                          maxLength={14}
                          className="sm:col-span-3 rounded-xl bg-white border border-[#D4C3A0] px-3 py-2.5 text-xs font-mono text-[#1F1215] placeholder:text-[#1F1215]/40 focus:outline-none focus:ring-2 focus:ring-[#7F011F]/25"
                        />
                        <input
                          type="number"
                          min={1}
                          max={40}
                          value={newCourseHours}
                          onChange={(e) => setNewCourseHours(Number(e.target.value) || 4)}
                          aria-label="Weekly target hours"
                          className="sm:col-span-2 rounded-xl bg-white border border-[#D4C3A0] px-3 py-2.5 text-xs font-mono tabular-nums text-[#1F1215] focus:outline-none focus:ring-2 focus:ring-[#7F011F]/25"
                        />
                        <button
                          type="submit"
                          disabled={!newCourseName.trim()}
                          className="sm:col-span-2 inline-flex items-center justify-center gap-1.5 rounded-xl bg-[#7F011F] hover:bg-[#640118] text-[#F5EBD0] px-3 py-2.5 text-xs font-semibold transition-colors disabled:opacity-45 cursor-pointer"
                        >
                          <Plus className="h-3.5 w-3.5" />
                          <span>Add</span>
                        </button>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="text-[11px] text-[#1F1215]/60">Color:</span>
                        {SUBJECT_COLORS.map((hex) => (
                          <button
                            key={hex}
                            type="button"
                            onClick={() => setNewCourseColor(hex)}
                            aria-label={`Select color ${hex}`}
                            className={`h-5 w-5 rounded-md transition-transform cursor-pointer ${
                              newCourseColor === hex
                                ? 'scale-110 ring-2 ring-offset-2 ring-[#7F011F]/50 ring-offset-[#FBF6E8]'
                                : 'opacity-75 hover:opacity-100'
                            }`}
                            style={{ backgroundColor: hex }}
                          />
                        ))}
                      </div>
                    </form>

                    <div className="pt-4 border-t border-[#E3D5B6] space-y-2">
                      {courses.length === 0 ? (
                        <p className="text-xs text-[#1F1215]/55 py-4 text-center">
                          No subjects added yet. Pick from above or add one — you can also skip and add courses later.
                        </p>
                      ) : (
                        <div className="divide-y divide-[#E3D5B6]/80">
                          {courses.map((course) => (
                            <div
                              key={course.name}
                              className="py-2.5 flex items-center justify-between gap-3"
                            >
                              <div className="flex items-center gap-3 min-w-0">
                                <span
                                  className="h-3 w-3 rounded-sm shrink-0"
                                  style={{ backgroundColor: course.color }}
                                  aria-hidden="true"
                                />
                                <div className="min-w-0">
                                  <div className="text-xs font-semibold text-[#1F1215] truncate">
                                    {course.name}
                                  </div>
                                  <div className="text-[11px] text-[#1F1215]/55 font-mono tabular-nums">
                                    {course.code} · {course.targetHoursPerWeek}h / week
                                  </div>
                                </div>
                              </div>
                              <button
                                type="button"
                                onClick={() =>
                                  setCourses((prev) => prev.filter((c) => c.name !== course.name))
                                }
                                className="p-1.5 rounded-lg text-[#1F1215]/45 hover:text-[#7F011F] hover:bg-[#7F011F]/10 transition-colors cursor-pointer"
                                aria-label={`Remove ${course.name}`}
                              >
                                <Trash2 className="h-3.5 w-3.5" />
                              </button>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  </>
                )}

                {/* STEP 3: FIRST PRIORITIES */}
                {step === 3 && (
                  <>
                    <div className="space-y-2">
                      <label
                        htmlFor="onboarding-semester-goal"
                        className="block text-xs font-semibold text-[#1F1215]/85"
                      >
                        Main goal for this term (optional)
                      </label>
                      <input
                        id="onboarding-semester-goal"
                        type="text"
                        value={semesterGoal}
                        onChange={(e) => setSemesterGoal(e.target.value)}
                        placeholder="e.g., Maintain a 3.8 GPA with zero late submissions"
                        className="w-full rounded-xl bg-white border border-[#D4C3A0] px-4 py-3 text-sm text-[#1F1215] placeholder:text-[#1F1215]/35 focus:outline-none focus:ring-2 focus:ring-[#7F011F]/25 focus:border-[#7F011F]"
                      />
                    </div>

                    <div className="space-y-2.5 pt-4 border-t border-[#E3D5B6]">
                      <div className="flex items-baseline justify-between gap-2">
                        <span className="text-xs font-semibold text-[#1F1215]/85">
                          Today&apos;s top 3 priorities (optional)
                        </span>
                        <span className="text-[11px] font-mono tabular-nums text-[#1F1215]/50">
                          {cleanPriorities.length} / 3
                        </span>
                      </div>
                      <div className="space-y-2.5">
                        {[0, 1, 2].map((idx) => (
                          <div key={idx} className="flex items-center gap-3">
                            <span className="h-7 w-7 rounded-lg bg-[#7F011F]/10 text-[#7F011F] font-mono text-xs font-semibold tabular-nums flex items-center justify-center shrink-0">
                              {idx + 1}
                            </span>
                            <input
                              type="text"
                              value={priorities[idx]}
                              onChange={(e) => {
                                const val = e.target.value;
                                setPriorities((prev) => {
                                  const next: [string, string, string] = [...prev];
                                  next[idx] = val;
                                  return next;
                                });
                              }}
                              placeholder={
                                idx === 0
                                  ? 'e.g., Review Chapter 3 lecture notes'
                                  : idx === 1
                                    ? 'e.g., Complete practice problem set #2'
                                    : 'e.g., Draft 20 active recall flashcards'
                              }
                              aria-label={`Priority ${idx + 1}`}
                              className="flex-1 rounded-xl bg-white border border-[#D4C3A0] px-3.5 py-2.5 text-xs text-[#1F1215] placeholder:text-[#1F1215]/35 focus:outline-none focus:ring-2 focus:ring-[#7F011F]/25"
                            />
                          </div>
                        ))}
                      </div>
                    </div>

                    <div className="pt-4 border-t border-[#E3D5B6]">
                      <label className="flex items-start justify-between gap-4 cursor-pointer">
                        <div className="space-y-0.5">
                          <div className="flex items-center gap-2 text-xs font-semibold text-[#1F1215]">
                            <CalendarClock className="h-4 w-4 text-[#2D5F4E] shrink-0" />
                            <span>Schedule my first focus block automatically</span>
                          </div>
                          <p className="text-[11px] text-[#1F1215]/60">
                            {courses.length > 0
                              ? `Adds a 1-hour ${courses[0].code} block today at ${String(
                                  activePeakWindow.startHour
                                ).padStart(2, '0')}:00 (${activePeakWindow.label}).`
                              : 'Add at least one course in Step 3 to auto-schedule a block.'}
                          </p>
                        </div>
                        <input
                          type="checkbox"
                          checked={scheduleFirstBlock && courses.length > 0}
                          disabled={courses.length === 0}
                          onChange={(e) => setScheduleFirstBlock(e.target.checked)}
                          className="mt-0.5 h-4 w-4 rounded accent-[#2D5F4E] cursor-pointer disabled:opacity-40"
                        />
                      </label>
                    </div>
                  </>
                )}

                {/* STEP 4: SUMMARY & LAUNCH */}
                {step === 4 && (
                  <>
                    <p className="text-sm text-[#1F1215]/75 leading-relaxed">
                      Here is what will be configured in your workspace. You can adjust any of these settings anytime.
                    </p>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-4 py-4 border-y border-[#E3D5B6]">
                      <div className="space-y-1">
                        <div className="text-[11px] font-medium text-[#1F1215]/55">
                          Study Track
                        </div>
                        <div className="text-sm font-semibold text-[#1F1215]">
                          {activeTrack.label}
                        </div>
                        <div className="text-[11px] text-[#1F1215]/60">
                          Peak window: {activePeakWindow.label} ({activePeakWindow.hoursLabel})
                        </div>
                      </div>

                      <div className="space-y-1">
                        <div className="text-[11px] font-medium text-[#1F1215]/55">
                          Daily Target &amp; Timer
                        </div>
                        <div className="text-sm font-semibold font-mono tabular-nums text-[#7F011F]">
                          {dailyGoalHours.toFixed(1)} hrs / day
                        </div>
                        <div className="text-[11px] font-mono tabular-nums text-[#1F1215]/60">
                          {pomodoroSettings.workMins}m focus · {pomodoroSettings.shortBreakMins}m break ·{' '}
                          {pomodoroSettings.longBreakMins}m long
                        </div>
                      </div>

                      <div className="space-y-1">
                        <div className="text-[11px] font-medium text-[#1F1215]/55">
                          Courses Added
                        </div>
                        <div className="text-sm font-semibold font-mono tabular-nums text-[#1F1215]">
                          {courses.length} {courses.length === 1 ? 'course' : 'courses'}
                          {totalWeeklyCourseHours > 0 ? ` · ${totalWeeklyCourseHours}h / wk` : ''}
                        </div>
                        {courses.length > 0 && (
                          <div className="text-[11px] text-[#1F1215]/60 truncate">
                            {courses.map((c) => c.code).join(' · ')}
                          </div>
                        )}
                      </div>

                      <div className="space-y-1">
                        <div className="text-[11px] font-medium text-[#1F1215]/55">
                          Today&apos;s Starting Plan
                        </div>
                        <div className="text-sm font-semibold text-[#1F1215] tabular-nums">
                          {cleanPriorities.length} {cleanPriorities.length === 1 ? 'priority' : 'priorities'}
                          {semesterGoal.trim() ? ' · 1 term goal' : ''}
                        </div>
                        <div className="text-[11px] text-[#1F1215]/60">
                          {scheduleFirstBlock && courses.length > 0
                            ? `1h block scheduled at ${String(activePeakWindow.startHour).padStart(
                                2,
                                '0'
                              )}:00`
                            : 'Open schedule ready for drag-and-drop'}
                        </div>
                      </div>
                    </div>

                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-xl bg-white/75 border border-[#DFCFAF] px-4 py-3.5">
                      <div className="flex items-start gap-3">
                        {reminderPermission === 'granted' ? (
                          <BellRing className="h-4.5 w-4.5 text-[#2D5F4E] mt-0.5 shrink-0" />
                        ) : (
                          <Bell className="h-4.5 w-4.5 text-[#7F011F] mt-0.5 shrink-0" />
                        )}
                        <div className="space-y-0.5">
                          <div className="text-xs font-semibold text-[#1F1215]">
                            {reminderPermission === 'granted'
                              ? 'Study reminders enabled'
                              : 'Enable session & break reminders'}
                          </div>
                          <p className="text-[11px] text-[#1F1215]/60">
                            {reminderPermission === 'granted'
                              ? 'Browser notifications are ready for Pomodoro sessions and breaks.'
                              : 'Optional browser nudges when focus sessions end or breaks start.'}
                          </p>
                        </div>
                      </div>
                      {reminderPermission !== 'granted' && reminderPermission !== 'unsupported' && (
                        <BubbleButton
                          tone="glass"
                          size="xs"
                          disabled={enablingReminders}
                          onClick={() => void handleEnableReminders()}
                          className="text-xs font-semibold text-[#7F011F] shrink-0 self-start sm:self-center"
                        >
                          {enablingReminders ? 'Checking...' : 'Enable Alerts'}
                        </BubbleButton>
                      )}
                    </div>
                  </>
                )}
              </motion.div>
            </AnimatePresence>
          </div>

          {/* Bottom Navigation Footer */}
          <div className="px-5 sm:px-8 py-4 border-t border-[#E3D5B6] bg-[#F5EBD0]/55 flex flex-wrap items-center justify-between gap-3 shrink-0">
            <div className="flex items-center gap-2">
              {step > 0 ? (
                <BubbleButton
                  tone="glass"
                  size="sm"
                  onClick={() => goToStep(step - 1)}
                  className="text-xs font-semibold text-[#1F1215]"
                >
                  <ArrowLeft className="h-3.5 w-3.5" />
                  <span>Back</span>
                </BubbleButton>
              ) : (
                <button
                  type="button"
                  onClick={handleLoadSampleWorkspace}
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-medium text-[#1F1215]/70 hover:text-[#7F011F] hover:bg-[#7F011F]/5 transition-colors cursor-pointer"
                >
                  <Database className="h-3.5 w-3.5" />
                  <span>Load sample workspace</span>
                </button>
              )}
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={onSkip}
                className="px-3 py-2 rounded-xl text-xs font-medium text-[#1F1215]/60 hover:text-[#1F1215] transition-colors cursor-pointer"
              >
                Skip setup
              </button>

              {step < STEPS.length - 1 ? (
                <BubbleButton
                  tone="wine"
                  size="sm"
                  onClick={() => goToStep(step + 1)}
                  className="text-xs font-semibold"
                >
                  <span>Continue</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </BubbleButton>
              ) : (
                <BubbleButton
                  tone="wine"
                  size="sm"
                  onClick={handleFinish}
                  className="text-xs font-semibold"
                >
                  <Rocket className="h-3.5 w-3.5" />
                  <span>Launch Workspace</span>
                </BubbleButton>
              )}
            </div>
          </div>
        </div>
      </motion.div>
    </div>,
    document.body
  );
}
