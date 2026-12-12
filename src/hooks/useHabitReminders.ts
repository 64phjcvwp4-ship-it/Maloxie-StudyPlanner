import { useCallback, useEffect, useState } from 'react';
import { PlannerStore } from '../hooks/usePlannerStore';
import { todayKey } from '../utils/dates';
import {
  getNotificationPermission,
  HabitReminder,
  loadFiredReminderLog,
  loadReminderSettings,
  markReminderFired,
  NotificationPermissionState,
  ReminderSettings,
  requestNotificationPermission,
  saveReminderSettings,
  sendBrowserNotification,
} from '../utils/notifications';

export interface ActiveToastAlert {
  id: string;
  title: string;
  body: string;
  timeLabel: string;
}

export function useHabitReminders(store: PlannerStore) {
  const [settings, setSettings] = useState<ReminderSettings>(loadReminderSettings);
  const [permission, setPermission] = useState<NotificationPermissionState>(
    getNotificationPermission
  );
  const [inAppAlert, setInAppAlert] = useState<ActiveToastAlert | null>(null);

  useEffect(() => {
    saveReminderSettings(settings);
  }, [settings]);

  const requestPermission = useCallback(async () => {
    const next = await requestNotificationPermission();
    setPermission(next);
    return next;
  }, []);

  const triggerAlert = useCallback(
    async (title: string, body: string, tag: string) => {
      const now = new Date();
      const timeLabel = `${String(now.getHours()).padStart(2, '0')}:${String(
        now.getMinutes()
      ).padStart(2, '0')}`;
      setInAppAlert({
        id: `${tag}-${Date.now()}`,
        title,
        body,
        timeLabel,
      });
      await sendBrowserNotification({ title, body, tag });
    },
    []
  );

  const toggleTimerAlerts = useCallback(
    async (enabled: boolean) => {
      if (enabled && permission !== 'granted') {
        await requestPermission();
      }
      setSettings((prev) => ({ ...prev, timerAlertsEnabled: enabled }));
    },
    [permission, requestPermission]
  );

  const toggleBreakAlerts = useCallback(
    async (enabled: boolean) => {
      if (enabled && permission !== 'granted') {
        await requestPermission();
      }
      setSettings((prev) => ({ ...prev, breakAlertsEnabled: enabled }));
    },
    [permission, requestPermission]
  );

  const toggleHabitReminder = useCallback(
    async (id: string) => {
      const target = settings.habitReminders.find((r) => r.id === id);
      if (target && !target.enabled && permission !== 'granted') {
        await requestPermission();
      }
      setSettings((prev) => ({
        ...prev,
        habitReminders: prev.habitReminders.map((r) =>
          r.id === id ? { ...r, enabled: !r.enabled } : r
        ),
      }));
    },
    [permission, requestPermission, settings.habitReminders]
  );

  const updateHabitTime = useCallback((id: string, time: string) => {
    setSettings((prev) => ({
      ...prev,
      habitReminders: prev.habitReminders.map((r) =>
        r.id === id ? { ...r, time } : r
      ),
    }));
  }, []);

  const addHabitReminder = useCallback(
    async (label: string, time: string) => {
      const trimmed = label.trim();
      if (!trimmed) return;
      if (permission !== 'granted') {
        await requestPermission();
      }
      const next: HabitReminder = {
        id: `habit-${Date.now().toString(36)}`,
        label: trimmed,
        time,
        enabled: true,
        kind: 'custom',
      };
      setSettings((prev) => ({
        ...prev,
        habitReminders: [...prev.habitReminders, next],
      }));
    },
    [permission, requestPermission]
  );

  const deleteHabitReminder = useCallback((id: string) => {
    setSettings((prev) => ({
      ...prev,
      habitReminders: prev.habitReminders.filter((r) => r.id !== id),
    }));
  }, []);

  const sendTestNotification = useCallback(async () => {
    let currentPerm = permission;
    if (currentPerm === 'default') {
      currentPerm = await requestPermission();
    }
    const openTasks = store.state.tasks.filter((t) => !t.completed).length;
    await triggerAlert(
      'Maloxie Study Reminder',
      `Notifications are active. You have ${openTasks} open task${
        openTasks === 1 ? '' : 's'
      } and a ${store.metrics.streak}-day study streak.`,
      'maloxie-test'
    );
  }, [permission, requestPermission, store.metrics.streak, store.state.tasks, triggerAlert]);

  // Background check every 15s for habit reminders and today's scheduled breaks
  useEffect(() => {
    const checkDueReminders = () => {
      const now = new Date();
      const dateKey = todayKey();
      const nowMinutes = now.getHours() * 60 + now.getMinutes();
      const firedLog = loadFiredReminderLog();

      for (const habit of settings.habitReminders) {
        if (!habit.enabled || !habit.time) continue;
        const [hh, mm] = habit.time.split(':').map(Number);
        if (Number.isNaN(hh) || Number.isNaN(mm)) continue;
        const targetMinutes = hh * 60 + mm;

        // Fire if within [targetMinutes, targetMinutes + 2] and not already fired today
        if (
          nowMinutes >= targetMinutes &&
          nowMinutes <= targetMinutes + 2 &&
          firedLog[habit.id] !== dateKey
        ) {
          markReminderFired(habit.id, dateKey);

          const openTasks = store.state.tasks.filter((t) => !t.completed).length;
          const dueTodayReviews = store.state.tasks.filter(
            (t) => !t.completed && t.dueDate === dateKey && t.title.startsWith('Spaced Review')
          ).length;

          let body = `Time for: ${habit.label}.`;
          if (habit.kind === 'study') {
            body = `Ready to start today's study block? ${openTasks} open task${
              openTasks === 1 ? '' : 's'
            } in your queue.`;
          } else if (habit.kind === 'review') {
            body =
              dueTodayReviews > 0
                ? `You have ${dueTodayReviews} spaced review${
                    dueTodayReviews === 1 ? '' : 's'
                  } due today plus ${openTasks} open tasks.`
                : `Quick check-in: ${openTasks} open study task${
                    openTasks === 1 ? '' : 's'
                  } remaining today.`;
          } else if (habit.kind === 'streak') {
            const remainingHrs = Math.max(
              0,
              store.state.dailyStudyGoalHours - store.metrics.todayHours
            );
            body =
              remainingHrs <= 0
                ? `Daily goal complete (${store.metrics.todayHours.toFixed(1)}h). Your ${store.metrics.streak}-day streak is locked in!`
                : `${remainingHrs.toFixed(1)}h left to reach today's goal and protect your ${store.metrics.streak}-day streak.`;
          }

          void triggerAlert(habit.label, body, habit.id);
        }
      }

      if (settings.breakAlertsEnabled) {
        const todaysBreaks = store.state.breaks.filter(
          (b) => b.date === dateKey && !b.completed
        );
        for (const brk of todaysBreaks) {
          const [hh, mm] = brk.time.split(':').map(Number);
          if (Number.isNaN(hh) || Number.isNaN(mm)) continue;
          const targetMinutes = hh * 60 + mm;
          const breakKey = `break-${brk.id}`;
          if (
            nowMinutes >= targetMinutes &&
            nowMinutes <= targetMinutes + 1 &&
            firedLog[breakKey] !== dateKey
          ) {
            markReminderFired(breakKey, dateKey);
            void triggerAlert(
              `Scheduled Break: ${brk.activity}`,
              `Step away for ${brk.durationMinutes} minutes to recharge your focus.`,
              breakKey
            );
          }
        }
      }
    };

    checkDueReminders();
    const intervalId = window.setInterval(checkDueReminders, 15_000);
    return () => window.clearInterval(intervalId);
  }, [
    settings.breakAlertsEnabled,
    settings.habitReminders,
    store.metrics.streak,
    store.metrics.todayHours,
    store.state.breaks,
    store.state.dailyStudyGoalHours,
    store.state.tasks,
    triggerAlert,
  ]);

  return {
    settings,
    permission,
    inAppAlert,
    dismissInAppAlert: () => setInAppAlert(null),
    requestPermission,
    toggleTimerAlerts,
    toggleBreakAlerts,
    toggleHabitReminder,
    updateHabitTime,
    addHabitReminder,
    deleteHabitReminder,
    sendTestNotification,
  };
}

export type HabitRemindersController = ReturnType<typeof useHabitReminders>;
