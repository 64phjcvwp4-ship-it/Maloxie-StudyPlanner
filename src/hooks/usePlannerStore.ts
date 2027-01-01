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
import {
  addDays,
  getMondayOfWeek,
  getMonthKey,
  getWeekDays,
  isValidDateKey,
  todayKey,
} from '../utils/dates';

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
  const rawSettings =
    raw.pomodoroSettings && typeof raw.pomodoroSettings === 'object'
      ? (raw.pomodoroSettings as Partial<PlannerState['pomodoroSettings']>)
      : {};
  const rawGoal = Number(raw.dailyStudyGoalHours);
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
      raw.dailyEntries && typeof raw.dailyEntries === 'object' && !Array.isArray(raw.dailyEntries)
        ? (raw.dailyEntries as Record<string, DailyEntry>)
        : blank.dailyEntries,
    distractions: Array.isArray(raw.distractions)
      ? (raw.distractions as DistractionLog[])
      : blank.distractions,
    breaks: Array.isArray(raw.breaks) ? (raw.breaks as BreakPlan[]) : blank.breaks,
    weeklyReviews:
      raw.weeklyReviews && typeof raw.weeklyReviews === 'object' && !Array.isArray(raw.weeklyReviews)
        ? (raw.weeklyReviews as Record<string, WeeklyReview>)
        : blank.weeklyReviews,
    monthlyNotes:
      raw.monthlyNotes && typeof raw.monthlyNotes === 'object' && !Array.isArray(raw.monthlyNotes)
        ? (raw.monthlyNotes as Record<string, string>)
        : blank.monthlyNotes,
    goals: Array.isArray(raw.goals) ? (raw.goals as GoalItem[]) : blank.goals,
    wins: Array.isArray(raw.wins) ? (raw.wins as WinItem[]) : blank.wins,
    quotes: Array.isArray(raw.quotes) ? (raw.quotes as QuoteItem[]) : blank.quotes,
    dailyStudyGoalHours:
      Number.isFinite(rawGoal) && rawGoal >= 0.5 && rawGoal <= 16
        ? rawGoal
        : blank.dailyStudyGoalHours,
    pomodoroSettings: {
      workMins: Math.min(180, Math.max(1, Math.round(Number(rawSettings.workMins) || blank.pomodoroSettings.workMins))),
      shortBreakMins: Math.min(60, Math.max(1, Math.round(Number(rawSettings.shortBreakMins) || blank.pomodoroSettings.shortBreakMins))),
      longBreakMins: Math.min(90, Math.max(1, Math.round(Number(rawSettings.longBreakMins) || blank.pomodoroSettings.longBreakMins))),
    },
  };
}

function loadInitialState(): PlannerState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as unknown;
      if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) {
        return parseRemotePlannerState(parsed as Record<string, unknown>);
      }
    }
  } catch {
    // Fallback to blank state
  }
  return createBlankState();
}

export function usePlannerStore() {
  const { user, authReady } = useAuth();
  const [state, setRawState] = useState<PlannerState>(loadInitialState);
  const [cloudSyncStatus, setCloudSyncStatus] = useState<CloudSyncStatus>('local');
  const [cloudSyncError, setCloudSyncError] = useState<string | null>(null);

  const stateRef = useRef<PlannerState>(state);
  stateRef.current = state;

  const cloudDocExistsRef = useRef(false);
  const localMutationSeqRef = useRef(0);
  const lastSavedSeqRef = useRef(0);
  const writeTimerRef = useRef<number | null>(null);
  const [mutationTick, setMutationTick] = useState(0);
  const [reconnectTick, setReconnectTick] = useState(0);

  useEffect(() => {
    const handleOnline = () => {
      setCloudSyncError(null);
      if (localMutationSeqRef.current > lastSavedSeqRef.current) {
        setReconnectTick((n) => n + 1);
      }
    };
    window.addEventListener('online', handleOnline);
    return () => window.removeEventListener('online', handleOnline);
  }, []);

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
      setCloudSyncError(null);
      return;
    }

    const docPath = `users/${user.uid}/planner/state`;
    const docRef = doc(db, 'users', user.uid, 'planner', 'state');
    setCloudSyncStatus('syncing');

    const reportSyncIssue = (err: unknown, op: OperationType) => {
      const offlineNow = typeof navigator !== 'undefined' && !navigator.onLine;
      setCloudSyncStatus('error');
      if (!offlineNow) {
        const rawMessage =
          err instanceof Error && err.message
            ? err.message
            : 'Cloud sync paused; your changes remain saved locally.';
        setCloudSyncError(
          rawMessage.length > 140 ? 'Cloud sync paused; your changes remain saved locally.' : rawMessage
        );
      }
      try {
        handleFirestoreError(err, op, docPath);
      } catch {
        // Logged by handleFirestoreError; keep UI running with local persistence
      }
    };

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
              setCloudSyncError(null);
            })
            .catch((err) => {
              reportSyncIssue(err, OperationType.CREATE);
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
        setCloudSyncError(null);
      },
      (error) => {
        reportSyncIssue(error, OperationType.GET);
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
    if (mutationTick === 0 && reconnectTick === 0) return;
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
          setCloudSyncError(null);
        })
        .catch((err) => {
          const offlineNow = typeof navigator !== 'undefined' && !navigator.onLine;
          setCloudSyncStatus('error');
          if (!offlineNow) {
            const rawMessage =
              err instanceof Error && err.message
                ? err.message
                : 'Cloud sync failed; your changes remain saved locally.';
            setCloudSyncError(
              rawMessage.length > 140 ? 'Cloud sync paused; your changes remain saved locally.' : rawMessage
            );
          }
          try {
            handleFirestoreError(
              err,
              cloudDocExistsRef.current ? OperationType.UPDATE : OperationType.CREATE,
              docPath
            );
          } catch {
            // Logged by handleFirestoreError; avoid crashing React tree on transient network failure
          }
        });
    }, 450);

    return () => {
      if (writeTimerRef.current !== null) {
        window.clearTimeout(writeTimerRef.current);
      }
    };
  }, [authReady, user, mutationTick, reconnectTick]);

  const metrics = useMemo(() => {
    const today = todayKey();
    const monday = getMondayOfWeek(today);
    const weekDays = new Set(getWeekDays(monday));
    const currentMonth = getMonthKey(today);

    const minsByDate = new Map<string, number>();
    for (const s of state.sessions) {
      if (!isValidDateKey(s.date)) continue;
      const mins = Number(s.durationMinutes);
      if (!Number.isFinite(mins) || mins <= 0) continue;
      minsByDate.set(s.date, (minsByDate.get(s.date) || 0) + mins);
    }

    const todayMinutes = minsByDate.get(today) || 0;
    const weekMinutes = state.sessions
      .filter((s) => weekDays.has(s.date))
      .reduce((acc, s) => acc + (Number(s.durationMinutes) || 0), 0);
    const monthMinutes = state.sessions
      .filter((s) => typeof s.date === 'string' && s.date.startsWith(currentMonth))
      .reduce((acc, s) => acc + (Number(s.durationMinutes) || 0), 0);

    // Current study streak (bounded to prevent runaway loops on malformed keys)
    let streak = 0;
    let cursor = (minsByDate.get(today) || 0) > 0 ? today : addDays(today, -1);
    while (streak < 3650 && isValidDateKey(cursor) && (minsByDate.get(cursor) || 0) > 0) {
      streak += 1;
      cursor = addDays(cursor, -1);
    }

    // Longest streak across all recorded dates
    const sortedDates = Array.from(minsByDate.entries())
      .filter(([d, mins]) => mins > 0 && isValidDateKey(d))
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

  const dismissCloudSyncError = useCallback(() => {
    setCloudSyncError(null);
  }, []);

  // Helper to get or initialize daily entry
  const getDailyEntry = useCallback(
    (dateKey: string): DailyEntry => {
      return (
        stateRef.current.dailyEntries[dateKey] || {
          date: dateKey,
          top3: [],
          energy: { morning: 3, afternoon: 3, evening: 3 },
          energyNote: '',
        }
      );
    },
    []
  );

  // Subjects & Topics
  const addSubject = useCallback(
    (subject: Omit<Subject, 'id' | 'topics'>) => {
      setState((prev) => ({
        ...prev,
        subjects: [...prev.subjects, { ...subject, id: uid('subj'), topics: [] }],
      }));
    },
    [setState]
  );

  const deleteSubject = useCallback(
    (subjectId: string) => {
      setState((prev) => ({
        ...prev,
        subjects: prev.subjects.filter((s) => s.id !== subjectId),
      }));
    },
    [setState]
  );

  const addTopic = useCallback(
    (subjectId: string, title: string) => {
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
    },
    [setState]
  );

  const updateTopicStatus = useCallback(
    (subjectId: string, topicId: string, status: TopicStatus) => {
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
    },
    [setState]
  );

  const deleteTopic = useCallback(
    (subjectId: string, topicId: string) => {
      setState((prev) => ({
        ...prev,
        subjects: prev.subjects.map((s) =>
          s.id === subjectId
            ? { ...s, topics: s.topics.filter((t) => t.id !== topicId) }
            : s
        ),
      }));
    },
    [setState]
  );

  // Tasks
  const addTask = useCallback(
    (task: Omit<Task, 'id'>) => {
      setState((prev) => ({
        ...prev,
        tasks: [{ ...task, id: uid('task') }, ...prev.tasks],
      }));
    },
    [setState]
  );

  const toggleTask = useCallback(
    (taskId: string) => {
      setState((prev) => ({
        ...prev,
        tasks: prev.tasks.map((t) => (t.id === taskId ? { ...t, completed: !t.completed } : t)),
      }));
    },
    [setState]
  );

  const updateTaskSchedule = useCallback(
    (taskId: string, scheduledDate: string, scheduledHour?: number) => {
      setState((prev) => ({
        ...prev,
        tasks: prev.tasks.map((t) =>
          t.id === taskId ? { ...t, scheduledDate, scheduledHour } : t
        ),
      }));
    },
    [setState]
  );

  const deleteTask = useCallback(
    (taskId: string) => {
      setState((prev) => ({
        ...prev,
        tasks: prev.tasks.filter((t) => t.id !== taskId),
      }));
    },
    [setState]
  );

  // Time blocks
  const addTimeBlock = useCallback(
    (block: Omit<TimeBlock, 'id'>) => {
      setState((prev) => ({
        ...prev,
        timeBlocks: [...prev.timeBlocks, { ...block, id: uid('tb') }],
      }));
    },
    [setState]
  );

  const toggleTimeBlock = useCallback(
    (blockId: string) => {
      setState((prev) => ({
        ...prev,
        timeBlocks: prev.timeBlocks.map((b) =>
          b.id === blockId ? { ...b, completed: !b.completed } : b
        ),
      }));
    },
    [setState]
  );

  const moveTimeBlock = useCallback(
    (blockId: string, date: string, startHour: number) => {
      setState((prev) => ({
        ...prev,
        timeBlocks: prev.timeBlocks.map((b) =>
          b.id === blockId ? { ...b, date, startHour } : b
        ),
      }));
    },
    [setState]
  );

  const deleteTimeBlock = useCallback(
    (blockId: string) => {
      setState((prev) => ({
        ...prev,
        timeBlocks: prev.timeBlocks.filter((b) => b.id !== blockId),
      }));
    },
    [setState]
  );

  // Study sessions & Pomodoro
  const addSession = useCallback(
    (session: Omit<StudySession, 'id'>) => {
      setState((prev) => ({
        ...prev,
        sessions: [{ ...session, id: uid('sess') }, ...prev.sessions],
      }));
    },
    [setState]
  );

  const deleteSession = useCallback(
    (sessionId: string) => {
      setState((prev) => ({
        ...prev,
        sessions: prev.sessions.filter((s) => s.id !== sessionId),
      }));
    },
    [setState]
  );

  const setDailyStudyGoalHours = useCallback(
    (hours: number) => {
      setState((prev) => ({
        ...prev,
        dailyStudyGoalHours: Math.max(0.5, Math.min(16, hours)),
      }));
    },
    [setState]
  );

  const setPomodoroSettings = useCallback(
    (settings: PlannerState['pomodoroSettings']) => {
      setState((prev) => ({ ...prev, pomodoroSettings: settings }));
    },
    [setState]
  );

  // Daily Top 3 & Energy
  const upsertDailyEntry = useCallback(
    (dateKey: string, updater: (entry: DailyEntry) => DailyEntry) => {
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
    },
    [setState]
  );

  // Assignments
  const addAssignment = useCallback(
    (assignment: Omit<Assignment, 'id'>) => {
      setState((prev) => ({
        ...prev,
        assignments: [{ ...assignment, id: uid('asgn') }, ...prev.assignments],
      }));
    },
    [setState]
  );

  const updateAssignmentStatus = useCallback(
    (id: string, status: Assignment['status']) => {
      setState((prev) => ({
        ...prev,
        assignments: prev.assignments.map((a) => (a.id === id ? { ...a, status } : a)),
      }));
    },
    [setState]
  );

  const deleteAssignment = useCallback(
    (id: string) => {
      setState((prev) => ({
        ...prev,
        assignments: prev.assignments.filter((a) => a.id !== id),
      }));
    },
    [setState]
  );

  // Exams
  const addExam = useCallback(
    (exam: Omit<Exam, 'id'>) => {
      setState((prev) => ({
        ...prev,
        exams: [...prev.exams, { ...exam, id: uid('exam') }],
      }));
    },
    [setState]
  );

  const updateExamPrep = useCallback(
    (id: string, prepProgress: number) => {
      setState((prev) => ({
        ...prev,
        exams: prev.exams.map((e) => (e.id === id ? { ...e, prepProgress } : e)),
      }));
    },
    [setState]
  );

  const deleteExam = useCallback(
    (id: string) => {
      setState((prev) => ({
        ...prev,
        exams: prev.exams.filter((e) => e.id !== id),
      }));
    },
    [setState]
  );

  // Grades
  const addGrade = useCallback(
    (grade: Omit<GradeItem, 'id'>) => {
      setState((prev) => ({
        ...prev,
        grades: [{ ...grade, id: uid('gr') }, ...prev.grades],
      }));
    },
    [setState]
  );

  const deleteGrade = useCallback(
    (id: string) => {
      setState((prev) => ({
        ...prev,
        grades: prev.grades.filter((g) => g.id !== id),
      }));
    },
    [setState]
  );

  // Resources
  const addResource = useCallback(
    (res: Omit<ResourceItem, 'id'>) => {
      setState((prev) => ({
        ...prev,
        resources: [{ ...res, id: uid('res') }, ...prev.resources],
      }));
    },
    [setState]
  );

  const updateResourceStatus = useCallback(
    (id: string, status: ResourceItem['status']) => {
      setState((prev) => ({
        ...prev,
        resources: prev.resources.map((r) => (r.id === id ? { ...r, status } : r)),
      }));
    },
    [setState]
  );

  const deleteResource = useCallback(
    (id: string) => {
      setState((prev) => ({
        ...prev,
        resources: prev.resources.filter((r) => r.id !== id),
      }));
    },
    [setState]
  );

  // Distractions & Breaks
  const addDistraction = useCallback(
    (log: Omit<DistractionLog, 'id'>) => {
      setState((prev) => ({
        ...prev,
        distractions: [{ ...log, id: uid('dist') }, ...prev.distractions],
      }));
    },
    [setState]
  );

  const deleteDistraction = useCallback(
    (id: string) => {
      setState((prev) => ({
        ...prev,
        distractions: prev.distractions.filter((d) => d.id !== id),
      }));
    },
    [setState]
  );

  const addBreak = useCallback(
    (brk: Omit<BreakPlan, 'id'>) => {
      setState((prev) => ({
        ...prev,
        breaks: [...prev.breaks, { ...brk, id: uid('brk') }],
      }));
    },
    [setState]
  );

  const toggleBreak = useCallback(
    (id: string) => {
      setState((prev) => ({
        ...prev,
        breaks: prev.breaks.map((b) => (b.id === id ? { ...b, completed: !b.completed } : b)),
      }));
    },
    [setState]
  );

  const deleteBreak = useCallback(
    (id: string) => {
      setState((prev) => ({
        ...prev,
        breaks: prev.breaks.filter((b) => b.id !== id),
      }));
    },
    [setState]
  );

  // Weekly Reviews & Monthly Notes
  const saveWeeklyReview = useCallback(
    (review: WeeklyReview) => {
      setState((prev) => ({
        ...prev,
        weeklyReviews: {
          ...prev.weeklyReviews,
          [review.weekKey]: review,
        },
      }));
    },
    [setState]
  );

  const saveMonthlyNote = useCallback(
    (monthKey: string, note: string) => {
      setState((prev) => ({
        ...prev,
        monthlyNotes: {
          ...prev.monthlyNotes,
          [monthKey]: note,
        },
      }));
    },
    [setState]
  );

  // Goals, Wins, Quotes
  const addGoal = useCallback(
    (goal: Omit<GoalItem, 'id'>) => {
      setState((prev) => ({
        ...prev,
        goals: [{ ...goal, id: uid('goal') }, ...prev.goals],
      }));
    },
    [setState]
  );

  const updateGoalProgress = useCallback(
    (id: string, progress: number) => {
      setState((prev) => ({
        ...prev,
        goals: prev.goals.map((g) =>
          g.id === id ? { ...g, progress, completed: progress >= 100 } : g
        ),
      }));
    },
    [setState]
  );

  const toggleGoal = useCallback(
    (id: string) => {
      setState((prev) => ({
        ...prev,
        goals: prev.goals.map((g) =>
          g.id === id
            ? { ...g, completed: !g.completed, progress: !g.completed ? 100 : Math.min(g.progress, 90) }
            : g
        ),
      }));
    },
    [setState]
  );

  const deleteGoal = useCallback(
    (id: string) => {
      setState((prev) => ({
        ...prev,
        goals: prev.goals.filter((g) => g.id !== id),
      }));
    },
    [setState]
  );

  const addWin = useCallback(
    (win: Omit<WinItem, 'id'>) => {
      setState((prev) => ({
        ...prev,
        wins: [{ ...win, id: uid('win') }, ...prev.wins],
      }));
    },
    [setState]
  );

  const deleteWin = useCallback(
    (id: string) => {
      setState((prev) => ({
        ...prev,
        wins: prev.wins.filter((w) => w.id !== id),
      }));
    },
    [setState]
  );

  const addQuote = useCallback(
    (quote: Omit<QuoteItem, 'id'>) => {
      setState((prev) => ({
        ...prev,
        quotes: [{ ...quote, id: uid('q') }, ...prev.quotes],
      }));
    },
    [setState]
  );

  // Spaced repetition batch schedule helper (Days +1, +3, +7, +21)
  const scheduleSpacedRepetition = useCallback(
    (topicTitle: string, subjectId: string, startDate: string) => {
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
    },
    [setState]
  );

  const applyOnboardingSetup = useCallback(
    (payload: {
      dateKey: string;
      dailyStudyGoalHours: number;
      pomodoroSettings: PlannerState['pomodoroSettings'];
      subjects: Omit<Subject, 'id' | 'topics'>[];
      semesterGoal?: string;
      top3?: string[];
      scheduleFirstBlock?: boolean;
      firstBlockHour?: number;
    }) => {
      setState((prev) => {
        const existingNames = new Set(prev.subjects.map((s) => s.name.trim().toLowerCase()));
        const addedSubjects: Subject[] = [];
        for (const s of payload.subjects) {
          const cleanName = s.name.trim();
          if (!cleanName || existingNames.has(cleanName.toLowerCase())) continue;
          existingNames.add(cleanName.toLowerCase());
          addedSubjects.push({
            id: uid('subj'),
            name: cleanName,
            code: s.code.trim() || cleanName.slice(0, 6).toUpperCase(),
            color: s.color || '#7F011F',
            targetHoursPerWeek: Math.max(1, Math.min(40, Number(s.targetHoursPerWeek) || 4)),
            topics: [],
          });
        }

        const nextSubjects = [...prev.subjects, ...addedSubjects];
        const firstSubject = addedSubjects[0] || prev.subjects[0];

        const nextGoals = [...prev.goals];
        const cleanGoal = payload.semesterGoal?.trim();
        if (cleanGoal && !nextGoals.some((g) => g.title.trim().toLowerCase() === cleanGoal.toLowerCase())) {
          nextGoals.unshift({
            id: uid('goal'),
            scope: 'Semester',
            title: cleanGoal,
            subjectId: firstSubject?.id,
            progress: 0,
            completed: false,
          });
        }

        const existingEntry: DailyEntry = prev.dailyEntries[payload.dateKey] || {
          date: payload.dateKey,
          top3: [],
          energy: { morning: 3, afternoon: 3, evening: 3 },
          energyNote: '',
        };
        const cleanTop3 = (payload.top3 || [])
          .map((item) => item.trim())
          .filter(Boolean);
        const mergedTop3 = [...existingEntry.top3];
        for (const text of cleanTop3) {
          if (mergedTop3.length >= 3) break;
          if (!mergedTop3.some((p) => p.text.trim().toLowerCase() === text.toLowerCase())) {
            mergedTop3.push({ id: uid('top3'), text, done: false });
          }
        }

        const nextTimeBlocks = [...prev.timeBlocks];
        if (payload.scheduleFirstBlock && firstSubject) {
          const blockHour = Math.min(21, Math.max(6, Math.round(Number(payload.firstBlockHour) || 9)));
          const blockTitle = cleanTop3[0]
            ? `${firstSubject.code} — ${cleanTop3[0]}`
            : `${firstSubject.code} — First Focus Session`;
          const alreadyScheduled = nextTimeBlocks.some(
            (b) => b.date === payload.dateKey && b.startHour === blockHour
          );
          if (!alreadyScheduled) {
            nextTimeBlocks.push({
              id: uid('tb'),
              date: payload.dateKey,
              startHour: blockHour,
              durationHours: 1,
              title: blockTitle,
              subjectId: firstSubject.id,
              priority: 'High',
              completed: false,
            });
          }
        }

        return {
          ...prev,
          dailyStudyGoalHours: Math.max(0.5, Math.min(16, payload.dailyStudyGoalHours)),
          pomodoroSettings: {
            workMins: Math.min(180, Math.max(1, Math.round(payload.pomodoroSettings.workMins))),
            shortBreakMins: Math.min(60, Math.max(1, Math.round(payload.pomodoroSettings.shortBreakMins))),
            longBreakMins: Math.min(90, Math.max(1, Math.round(payload.pomodoroSettings.longBreakMins))),
          },
          subjects: nextSubjects,
          goals: nextGoals,
          timeBlocks: nextTimeBlocks,
          dailyEntries: {
            ...prev.dailyEntries,
            [payload.dateKey]: {
              ...existingEntry,
              top3: mergedTop3,
            },
          },
        };
      });
    },
    [setState]
  );

  const resetToSeed = useCallback(() => setState(createSeedState()), [setState]);
  const clearAllData = useCallback(() => setState(createBlankState()), [setState]);

  return useMemo(
    () => ({
      state,
      metrics,
      cloudSyncStatus,
      cloudSyncError,
      dismissCloudSyncError,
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
      applyOnboardingSetup,
      resetToSeed,
      clearAllData,
    }),
    [
      state,
      metrics,
      cloudSyncStatus,
      cloudSyncError,
      dismissCloudSyncError,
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
      applyOnboardingSetup,
      resetToSeed,
      clearAllData,
    ]
  );
}

export type PlannerStore = ReturnType<typeof usePlannerStore>;
