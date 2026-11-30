import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  doc,
  onSnapshot,
  serverTimestamp,
  setDoc,
  updateDoc,
} from 'firebase/firestore';
import { createBlankState, createSeedState } from '../data/seedData';
import { useAuth } from '../contexts/AuthContext';
import { db, handleFirestoreError, OperationType } from '../firebase';
import {
  Assignment,
  BreakPlan,
  DailyEntry,
  DistractionLog,
  Exam,
  GoalItem,
  GradeItem,
  PlannerState,
  QuoteItem,
  ResourceItem,
  StudySession,
  Subject,
  Task,
  TimeBlock,
  TopicStatus,
  WeeklyReview,
  WinItem,
} from '../types/planner';
import { addDays, getMondayOfWeek, getMonthKey, getWeekDays, todayKey } from '../utils/dates';

const STORAGE_KEY = 'maloxie-study-planner-v1';

export type CloudSyncStatus = 'local' | 'syncing' | 'synced' | 'error';

function uid(prefix: string): string {
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
}

function stripUndefinedDeep<T>(value: T): T {
  if (Array.isArray(value)) {
    return value.map((item) => stripUndefinedDeep(item)) as unknown as T;
  }
  if (value !== null && typeof value === 'object') {
    const out: Record<string, unknown> = {};
    for (const [k, v] of Object.entries(value as Record<string, unknown>)) {
      if (v !== undefined) {
        out[k] = stripUndefinedDeep(v);
      }
    }
    return out as T;
  }
  return value;
}

function sliceRecordKeys<T>(record: Record<string, T>, maxKeys: number): Record<string, T> {
  const entries = Object.entries(record || {});
  if (entries.length <= maxKeys) return stripUndefinedDeep(record || {});
  return stripUndefinedDeep(Object.fromEntries(entries.slice(-maxKeys)));
}

function sanitizePlannerPayload(planner: PlannerState) {
  const workMins = Math.min(180, Math.max(1, Math.round(Number(planner.pomodoroSettings?.workMins) || 50)));
  const shortBreakMins = Math.min(60, Math.max(1, Math.round(Number(planner.pomodoroSettings?.shortBreakMins) || 10)));
  const longBreakMins = Math.min(90, Math.max(1, Math.round(Number(planner.pomodoroSettings?.longBreakMins) || 25)));
  const dailyStudyGoalHours = Math.min(16, Math.max(0.5, Number(planner.dailyStudyGoalHours) || 4.5));

  return {
    subjects: stripUndefinedDeep((planner.subjects || []).slice(0, 100)),
    tasks: stripUndefinedDeep((planner.tasks || []).slice(0, 500)),
    timeBlocks: stripUndefinedDeep((planner.timeBlocks || []).slice(0, 500)),
    sessions: stripUndefinedDeep((planner.sessions || []).slice(0, 1000)),
    assignments: stripUndefinedDeep((planner.assignments || []).slice(0, 500)),
    exams: stripUndefinedDeep((planner.exams || []).slice(0, 200)),
    grades: stripUndefinedDeep((planner.grades || []).slice(0, 500)),
    resources: stripUndefinedDeep((planner.resources || []).slice(0, 500)),
    dailyEntries: sliceRecordKeys(planner.dailyEntries || {}, 1000),
    distractions: stripUndefinedDeep((planner.distractions || []).slice(0, 500)),
    breaks: stripUndefinedDeep((planner.breaks || []).slice(0, 500)),
    weeklyReviews: sliceRecordKeys(planner.weeklyReviews || {}, 200),
    monthlyNotes: sliceRecordKeys(planner.monthlyNotes || {}, 120),
    goals: stripUndefinedDeep((planner.goals || []).slice(0, 200)),
    wins: stripUndefinedDeep((planner.wins || []).slice(0, 500)),
    quotes: stripUndefinedDeep((planner.quotes || []).slice(0, 200)),
    dailyStudyGoalHours,
    pomodoroSettings: {
      workMins,
      shortBreakMins,
      longBreakMins,
    },
  };
}

function parseRemotePlannerState(raw: Record<string, unknown>): PlannerState {
  const blank = createBlankState();
  return {
    subjects: Array.isArray(raw.subjects) ? (raw.subjects as Subject[]) : blank.subjects,
    tasks: Array.isArray(raw.tasks) ? (raw.tasks as Task[]) : blank.tasks,
    timeBlocks: Array.isArray(raw.timeBlocks) ? (raw.timeBlocks as TimeBlock[]) : blank.timeBlocks,
    sessions: Array.isArray(raw.sessions) ? (raw.sessions as StudySession[]) : blank.sessions,
    assignments: Array.isArray(raw.assignments) ? (raw.assignments as Assignment[]) : blank.assignments,
    exams: Array.isArray(raw.exams) ? (raw.exams as Exam[]) : blank.exams,
    grades: Array.isArray(raw.grades) ? (raw.grades as GradeItem[]) : blank.grades,
    resources: Array.isArray(raw.resources) ? (raw.resources as ResourceItem[]) : blank.resources,
    dailyEntries:
      raw.dailyEntries && typeof raw.dailyEntries === 'object'
        ? (raw.dailyEntries as Record<string, DailyEntry>)
        : blank.dailyEntries,
    distractions: Array.isArray(raw.distractions)
      ? (raw.distractions as DistractionLog[])
      : blank.distractions,
    breaks: Array.isArray(raw.breaks) ? (raw.breaks as BreakPlan[]) : blank.breaks,
    weeklyReviews:
      raw.weeklyReviews && typeof raw.weeklyReviews === 'object'
        ? (raw.weeklyReviews as Record<string, WeeklyReview>)
        : blank.weeklyReviews,
    monthlyNotes:
      raw.monthlyNotes && typeof raw.monthlyNotes === 'object'
        ? (raw.monthlyNotes as Record<string, string>)
        : blank.monthlyNotes,
    goals: Array.isArray(raw.goals) ? (raw.goals as GoalItem[]) : blank.goals,
    wins: Array.isArray(raw.wins) ? (raw.wins as WinItem[]) : blank.wins,
    quotes: Array.isArray(raw.quotes) ? (raw.quotes as QuoteItem[]) : blank.quotes,
    dailyStudyGoalHours:
      typeof raw.dailyStudyGoalHours === 'number'
        ? raw.dailyStudyGoalHours
        : blank.dailyStudyGoalHours,
    pomodoroSettings:
      raw.pomodoroSettings && typeof raw.pomodoroSettings === 'object'
        ? (raw.pomodoroSettings as PlannerState['pomodoroSettings'])
        : blank.pomodoroSettings,
  };
}

function loadInitialState(): PlannerState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as PlannerState;
      if (parsed && Array.isArray(parsed.subjects)) {
        return parsed;
      }
    }
  } catch {
    // Fallback to seed state
  }
  return createSeedState();
}

export function usePlannerStore() {
  const { user, authReady } = useAuth();
  const [state, setRawState] = useState<PlannerState>(loadInitialState);
  const [cloudSyncStatus, setCloudSyncStatus] = useState<CloudSyncStatus>('local');
  const [asyncError, setAsyncError] = useState<Error | null>(null);

  if (asyncError) {
    throw asyncError;
  }

  const stateRef = useRef<PlannerState>(state);
  stateRef.current = state;

  const cloudDocExistsRef = useRef(false);
  const localMutationSeqRef = useRef(0);
  const lastSavedSeqRef = useRef(0);
  const writeTimerRef = useRef<number | null>(null);
  const [mutationTick, setMutationTick] = useState(0);

  const setState = useCallback((updater: React.SetStateAction<PlannerState>) => {
    localMutationSeqRef.current += 1;
    setRawState(updater);
    setMutationTick((t) => t + 1);
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage quota errors
    }
  }, [state]);

  // Attach Firestore snapshot listener when authenticated
  useEffect(() => {
    if (!authReady) return;

    if (!user) {
      cloudDocExistsRef.current = false;
      if (writeTimerRef.current !== null) {
        window.clearTimeout(writeTimerRef.current);
        writeTimerRef.current = null;
      }
      setCloudSyncStatus('local');
      return;
    }

    const docPath = `users/${user.uid}/planner/state`;
    const docRef = doc(db, 'users', user.uid, 'planner', 'state');
    setCloudSyncStatus('syncing');

    const unsubscribe = onSnapshot(
      docRef,
      (snapshot) => {
        if (!snapshot.exists()) {
          cloudDocExistsRef.current = false;
          const initialPayload = sanitizePlannerPayload(stateRef.current);
          void setDoc(docRef, {
            ownerId: user.uid,
            ...initialPayload,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          })
            .then(() => {
              cloudDocExistsRef.current = true;
              setCloudSyncStatus('synced');
            })
            .catch((err) => {
              setCloudSyncStatus('error');
              try {
                handleFirestoreError(err, OperationType.CREATE, docPath);
              } catch (wrapped) {
                setAsyncError(wrapped as Error);
              }
            });
          return;
        }

        cloudDocExistsRef.current = true;
        if (snapshot.metadata.hasPendingWrites) {
          return;
        }

        // Only apply remote state if no unsaved local mutation is waiting in debounce
        if (localMutationSeqRef.current === lastSavedSeqRef.current) {
          const remote = parseRemotePlannerState(snapshot.data() as Record<string, unknown>);
          setRawState(remote);
        }
        setCloudSyncStatus('synced');
      },
      (error) => {
        setCloudSyncStatus('error');
        try {
          handleFirestoreError(error, OperationType.GET, docPath);
        } catch (wrapped) {
          setAsyncError(wrapped as Error);
        }
      }
    );

    return () => {
      unsubscribe();
      if (writeTimerRef.current !== null) {
        window.clearTimeout(writeTimerRef.current);
        writeTimerRef.current = null;
      }
    };
  }, [authReady, user]);

  // Debounced Firestore persistence for local mutations when signed in
  useEffect(() => {
    if (!authReady || !user) return;
    if (mutationTick === 0) return;
    if (localMutationSeqRef.current === lastSavedSeqRef.current) return;

    const targetSeq = localMutationSeqRef.current;
    setCloudSyncStatus('syncing');

    if (writeTimerRef.current !== null) {
      window.clearTimeout(writeTimerRef.current);
    }

    writeTimerRef.current = window.setTimeout(() => {
      const docPath = `users/${user.uid}/planner/state`;
      const docRef = doc(db, 'users', user.uid, 'planner', 'state');
      const payload = sanitizePlannerPayload(stateRef.current);

      const writePromise = cloudDocExistsRef.current
        ? updateDoc(docRef, {
            ...payload,
            updatedAt: serverTimestamp(),
          })
        : setDoc(docRef, {
            ownerId: user.uid,
            ...payload,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });

      void writePromise
        .then(() => {
          cloudDocExistsRef.current = true;
          lastSavedSeqRef.current = targetSeq;
          setCloudSyncStatus('synced');
        })
        .catch((err) => {
          setCloudSyncStatus('error');
          try {
            handleFirestoreError(
              err,
              cloudDocExistsRef.current ? OperationType.UPDATE : OperationType.CREATE,
              docPath
            );
          } catch (wrapped) {
            setAsyncError(wrapped as Error);
          }
        });
    }, 450);

    return () => {
      if (writeTimerRef.current !== null) {
        window.clearTimeout(writeTimerRef.current);
      }
    };
  }, [authReady, user, mutationTick]);

  const metrics = useMemo(() => {
    const today = todayKey();
    const monday = getMondayOfWeek(today);
    const weekDays = new Set(getWeekDays(monday));
    const currentMonth = getMonthKey(today);

    const minsByDate = new Map<string, number>();
    for (const s of state.sessions) {
      minsByDate.set(s.date, (minsByDate.get(s.date) || 0) + s.durationMinutes);
    }

    const todayMinutes = minsByDate.get(today) || 0;
    const weekMinutes = state.sessions
      .filter((s) => weekDays.has(s.date))
      .reduce((acc, s) => acc + s.durationMinutes, 0);
    const monthMinutes = state.sessions
      .filter((s) => s.date.startsWith(currentMonth))
      .reduce((acc, s) => acc + s.durationMinutes, 0);

    // Current study streak (counts consecutive days up to today, or starting yesterday if today has 0 mins yet)
    let streak = 0;
    let cursor = (minsByDate.get(today) || 0) > 0 ? today : addDays(today, -1);
    while ((minsByDate.get(cursor) || 0) > 0) {
      streak += 1;
      cursor = addDays(cursor, -1);
    }

    // Longest streak across all recorded dates
    const sortedDates = Array.from(minsByDate.entries())
      .filter(([, mins]) => mins > 0)
      .map(([d]) => d)
      .sort();
    let longestStreak = 0;
    let run = 0;
    for (let i = 0; i < sortedDates.length; i++) {
      if (i === 0 || addDays(sortedDates[i - 1], 1) === sortedDates[i]) {
        run += 1;
      } else {
        run = 1;
      }
      if (run > longestStreak) longestStreak = run;
    }

    return {
      todayHours: Number((todayMinutes / 60).toFixed(1)),
      todayMinutes,
      weekHours: Number((weekMinutes / 60).toFixed(1)),
      monthHours: Number((monthMinutes / 60).toFixed(1)),
      streak,
      longestStreak,
      minsByDate,
    };
  }, [state.sessions]);

  // Helper to get or initialize daily entry
  const getDailyEntry = (dateKey: string): DailyEntry => {
    return (
      state.dailyEntries[dateKey] || {
        date: dateKey,
        top3: [],
        energy: { morning: 3, afternoon: 3, evening: 3 },
        energyNote: '',
      }
    );
  };

  // Subjects & Topics
  const addSubject = (subject: Omit<Subject, 'id' | 'topics'>) => {
    setState((prev) => ({
      ...prev,
      subjects: [...prev.subjects, { ...subject, id: uid('subj'), topics: [] }],
    }));
  };

  const deleteSubject = (subjectId: string) => {
    setState((prev) => ({
      ...prev,
      subjects: prev.subjects.filter((s) => s.id !== subjectId),
    }));
  };

  const addTopic = (subjectId: string, title: string) => {
    if (!title.trim()) return;
    setState((prev) => ({
      ...prev,
      subjects: prev.subjects.map((s) =>
        s.id === subjectId
          ? {
              ...s,
              topics: [...s.topics, { id: uid('top'), title: title.trim(), status: 'Not Started' }],
            }
          : s
      ),
    }));
  };

  const updateTopicStatus = (subjectId: string, topicId: string, status: TopicStatus) => {
    setState((prev) => ({
      ...prev,
      subjects: prev.subjects.map((s) =>
        s.id === subjectId
          ? {
              ...s,
              topics: s.topics.map((t) => (t.id === topicId ? { ...t, status } : t)),
            }
          : s
      ),
    }));
  };

  const deleteTopic = (subjectId: string, topicId: string) => {
    setState((prev) => ({
      ...prev,
      subjects: prev.subjects.map((s) =>
        s.id === subjectId
          ? { ...s, topics: s.topics.filter((t) => t.id !== topicId) }
          : s
      ),
    }));
  };

  // Tasks
  const addTask = (task: Omit<Task, 'id'>) => {
    setState((prev) => ({
      ...prev,
      tasks: [{ ...task, id: uid('task') }, ...prev.tasks],
    }));
  };

  const toggleTask = (taskId: string) => {
    setState((prev) => ({
      ...prev,
      tasks: prev.tasks.map((t) => (t.id === taskId ? { ...t, completed: !t.completed } : t)),
    }));
  };

  const updateTaskSchedule = (taskId: string, scheduledDate: string, scheduledHour?: number) => {
    setState((prev) => ({
      ...prev,
      tasks: prev.tasks.map((t) =>
        t.id === taskId ? { ...t, scheduledDate, scheduledHour } : t
      ),
    }));
  };

  const deleteTask = (taskId: string) => {
    setState((prev) => ({
      ...prev,
      tasks: prev.tasks.filter((t) => t.id !== taskId),
    }));
  };

  // Time blocks
  const addTimeBlock = (block: Omit<TimeBlock, 'id'>) => {
    setState((prev) => ({
      ...prev,
      timeBlocks: [...prev.timeBlocks, { ...block, id: uid('tb') }],
    }));
  };

  const toggleTimeBlock = (blockId: string) => {
    setState((prev) => ({
      ...prev,
      timeBlocks: prev.timeBlocks.map((b) =>
        b.id === blockId ? { ...b, completed: !b.completed } : b
      ),
    }));
  };

  const moveTimeBlock = (blockId: string, date: string, startHour: number) => {
    setState((prev) => ({
      ...prev,
      timeBlocks: prev.timeBlocks.map((b) =>
        b.id === blockId ? { ...b, date, startHour } : b
      ),
    }));
  };

  const deleteTimeBlock = (blockId: string) => {
    setState((prev) => ({
      ...prev,
      timeBlocks: prev.timeBlocks.filter((b) => b.id !== blockId),
    }));
  };

  // Study sessions & Pomodoro
  const addSession = (session: Omit<StudySession, 'id'>) => {
    setState((prev) => ({
      ...prev,
      sessions: [{ ...session, id: uid('sess') }, ...prev.sessions],
    }));
  };

  const deleteSession = (sessionId: string) => {
    setState((prev) => ({
      ...prev,
      sessions: prev.sessions.filter((s) => s.id !== sessionId),
    }));
  };

  const setDailyStudyGoalHours = (hours: number) => {
    setState((prev) => ({
      ...prev,
      dailyStudyGoalHours: Math.max(0.5, Math.min(16, hours)),
    }));
  };

  const setPomodoroSettings = (settings: PlannerState['pomodoroSettings']) => {
    setState((prev) => ({ ...prev, pomodoroSettings: settings }));
  };

  // Daily Top 3 & Energy
  const upsertDailyEntry = (dateKey: string, updater: (entry: DailyEntry) => DailyEntry) => {
    setState((prev) => {
      const existing = prev.dailyEntries[dateKey] || {
        date: dateKey,
        top3: [],
        energy: { morning: 3, afternoon: 3, evening: 3 },
        energyNote: '',
      };
      return {
        ...prev,
        dailyEntries: {
          ...prev.dailyEntries,
          [dateKey]: updater(existing),
        },
      };
    });
  };

  // Assignments
  const addAssignment = (assignment: Omit<Assignment, 'id'>) => {
    setState((prev) => ({
      ...prev,
      assignments: [{ ...assignment, id: uid('asgn') }, ...prev.assignments],
    }));
  };

  const updateAssignmentStatus = (id: string, status: Assignment['status']) => {
    setState((prev) => ({
      ...prev,
      assignments: prev.assignments.map((a) => (a.id === id ? { ...a, status } : a)),
    }));
  };

  const deleteAssignment = (id: string) => {
    setState((prev) => ({
      ...prev,
      assignments: prev.assignments.filter((a) => a.id !== id),
    }));
  };

  // Exams
  const addExam = (exam: Omit<Exam, 'id'>) => {
    setState((prev) => ({
      ...prev,
      exams: [...prev.exams, { ...exam, id: uid('exam') }],
    }));
  };

  const updateExamPrep = (id: string, prepProgress: number) => {
    setState((prev) => ({
      ...prev,
      exams: prev.exams.map((e) => (e.id === id ? { ...e, prepProgress } : e)),
    }));
  };

  const deleteExam = (id: string) => {
    setState((prev) => ({
      ...prev,
      exams: prev.exams.filter((e) => e.id !== id),
    }));
  };

  // Grades
  const addGrade = (grade: Omit<GradeItem, 'id'>) => {
    setState((prev) => ({
      ...prev,
      grades: [{ ...grade, id: uid('gr') }, ...prev.grades],
    }));
  };

  const deleteGrade = (id: string) => {
    setState((prev) => ({
      ...prev,
      grades: prev.grades.filter((g) => g.id !== id),
    }));
  };

  // Resources
  const addResource = (res: Omit<ResourceItem, 'id'>) => {
    setState((prev) => ({
      ...prev,
      resources: [{ ...res, id: uid('res') }, ...prev.resources],
    }));
  };

  const updateResourceStatus = (id: string, status: ResourceItem['status']) => {
    setState((prev) => ({
      ...prev,
      resources: prev.resources.map((r) => (r.id === id ? { ...r, status } : r)),
    }));
  };

  const deleteResource = (id: string) => {
    setState((prev) => ({
      ...prev,
      resources: prev.resources.filter((r) => r.id !== id),
    }));
  };

  // Distractions & Breaks
  const addDistraction = (log: Omit<DistractionLog, 'id'>) => {
    setState((prev) => ({
      ...prev,
      distractions: [{ ...log, id: uid('dist') }, ...prev.distractions],
    }));
  };

  const deleteDistraction = (id: string) => {
    setState((prev) => ({
      ...prev,
      distractions: prev.distractions.filter((d) => d.id !== id),
    }));
  };

  const addBreak = (brk: Omit<BreakPlan, 'id'>) => {
    setState((prev) => ({
      ...prev,
      breaks: [...prev.breaks, { ...brk, id: uid('brk') }],
    }));
  };

  const toggleBreak = (id: string) => {
    setState((prev) => ({
      ...prev,
      breaks: prev.breaks.map((b) => (b.id === id ? { ...b, completed: !b.completed } : b)),
    }));
  };

  const deleteBreak = (id: string) => {
    setState((prev) => ({
      ...prev,
      breaks: prev.breaks.filter((b) => b.id !== id),
    }));
  };

  // Weekly Reviews & Monthly Notes
  const saveWeeklyReview = (review: WeeklyReview) => {
    setState((prev) => ({
      ...prev,
      weeklyReviews: {
        ...prev.weeklyReviews,
        [review.weekKey]: review,
      },
    }));
  };

  const saveMonthlyNote = (monthKey: string, note: string) => {
    setState((prev) => ({
      ...prev,
      monthlyNotes: {
        ...prev.monthlyNotes,
        [monthKey]: note,
      },
    }));
  };

  // Goals, Wins, Quotes
  const addGoal = (goal: Omit<GoalItem, 'id'>) => {
    setState((prev) => ({
      ...prev,
      goals: [{ ...goal, id: uid('goal') }, ...prev.goals],
    }));
  };

  const updateGoalProgress = (id: string, progress: number) => {
    setState((prev) => ({
      ...prev,
      goals: prev.goals.map((g) =>
        g.id === id ? { ...g, progress, completed: progress >= 100 } : g
      ),
    }));
  };

  const toggleGoal = (id: string) => {
    setState((prev) => ({
      ...prev,
      goals: prev.goals.map((g) =>
        g.id === id
          ? { ...g, completed: !g.completed, progress: !g.completed ? 100 : Math.min(g.progress, 90) }
          : g
      ),
    }));
  };

  const deleteGoal = (id: string) => {
    setState((prev) => ({
      ...prev,
      goals: prev.goals.filter((g) => g.id !== id),
    }));
  };

  const addWin = (win: Omit<WinItem, 'id'>) => {
    setState((prev) => ({
      ...prev,
      wins: [{ ...win, id: uid('win') }, ...prev.wins],
    }));
  };

  const deleteWin = (id: string) => {
    setState((prev) => ({
      ...prev,
      wins: prev.wins.filter((w) => w.id !== id),
    }));
  };

  const addQuote = (quote: Omit<QuoteItem, 'id'>) => {
    setState((prev) => ({
      ...prev,
      quotes: [{ ...quote, id: uid('q') }, ...prev.quotes],
    }));
  };

  // Spaced repetition batch schedule helper (Days +1, +3, +7, +21)
  const scheduleSpacedRepetition = (topicTitle: string, subjectId: string, startDate: string) => {
    const intervals = [1, 3, 7, 21];
    const newTasks: Task[] = intervals.map((offset, idx) => ({
      id: uid(`sr-${idx}`),
      title: `Spaced Review (${offset}d): ${topicTitle}`,
      subjectId,
      priority: idx === 0 ? 'High' : 'Medium',
      dueDate: addDays(startDate, offset),
      scheduledDate: addDays(startDate, offset),
      estimatedMinutes: 25,
      completed: false,
    }));
    setState((prev) => ({
      ...prev,
      tasks: [...newTasks, ...prev.tasks],
    }));
  };

  const resetToSeed = () => setState(createSeedState());
  const clearAllData = () => setState(createBlankState());

  return {
    state,
    metrics,
    cloudSyncStatus,
    getDailyEntry,
    addSubject,
    deleteSubject,
    addTopic,
    updateTopicStatus,
    deleteTopic,
    addTask,
    toggleTask,
    updateTaskSchedule,
    deleteTask,
    addTimeBlock,
    toggleTimeBlock,
    moveTimeBlock,
    deleteTimeBlock,
    addSession,
    deleteSession,
    setDailyStudyGoalHours,
    setPomodoroSettings,
    upsertDailyEntry,
    addAssignment,
    updateAssignmentStatus,
    deleteAssignment,
    addExam,
    updateExamPrep,
    deleteExam,
    addGrade,
    deleteGrade,
    addResource,
    updateResourceStatus,
    deleteResource,
    addDistraction,
    deleteDistraction,
    addBreak,
    toggleBreak,
    deleteBreak,
    saveWeeklyReview,
    saveMonthlyNote,
    addGoal,
    updateGoalProgress,
    toggleGoal,
    deleteGoal,
    addWin,
    deleteWin,
    addQuote,
    scheduleSpacedRepetition,
    resetToSeed,
    clearAllData,
  };
}

export type PlannerStore = ReturnType<typeof usePlannerStore>;
