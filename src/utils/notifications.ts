export type NotificationPermissionState = NotificationPermission | 'unsupported';

export interface HabitReminder {
  id: string;
  label: string;
  time: string; // HH:mm
  enabled: boolean;
  kind: 'study' | 'review' | 'streak' | 'custom';
}

export interface ReminderSettings {
  timerAlertsEnabled: boolean;
  breakAlertsEnabled: boolean;
  habitReminders: HabitReminder[];
}

export interface FiredReminderLog {
  [key: string]: string; // reminderKey -> YYYY-MM-DD
}

const REMINDER_SETTINGS_KEY = 'maloxie-reminders-v1';
const REMINDER_FIRED_KEY = 'maloxie-reminders-fired-v1';

export const DEFAULT_REMINDER_SETTINGS: ReminderSettings = {
  timerAlertsEnabled: true,
  breakAlertsEnabled: true,
  habitReminders: [
    {
      id: 'habit-morning-launch',
      label: 'Morning Study Launch',
      time: '09:00',
      enabled: true,
      kind: 'study',
    },
    {
      id: 'habit-spaced-review',
      label: 'Spaced Review & Task Check-In',
      time: '16:30',
      enabled: true,
      kind: 'review',
    },
    {
      id: 'habit-streak-saver',
      label: 'Streak Saver Evening Wrap-Up',
      time: '20:30',
      enabled: true,
      kind: 'streak',
    },
  ],
};

export function getNotificationPermission(): NotificationPermissionState {
  if (typeof window === 'undefined' || !('Notification' in window)) {
    return 'unsupported';
  }
  return Notification.permission;
}

export async function requestNotificationPermission(): Promise<NotificationPermissionState> {
  if (typeof window === 'undefined' || !('Notification' in window)) {
    return 'unsupported';
  }
  if (Notification.permission === 'granted') {
    return 'granted';
  }
  try {
    return await Notification.requestPermission();
  } catch {
    return Notification.permission;
  }
}

export function loadReminderSettings(): ReminderSettings {
  try {
    const raw = localStorage.getItem(REMINDER_SETTINGS_KEY);
    if (!raw) return DEFAULT_REMINDER_SETTINGS;
    const parsed = JSON.parse(raw) as Partial<ReminderSettings>;
    return {
      timerAlertsEnabled:
        typeof parsed.timerAlertsEnabled === 'boolean'
          ? parsed.timerAlertsEnabled
          : DEFAULT_REMINDER_SETTINGS.timerAlertsEnabled,
      breakAlertsEnabled:
        typeof parsed.breakAlertsEnabled === 'boolean'
          ? parsed.breakAlertsEnabled
          : DEFAULT_REMINDER_SETTINGS.breakAlertsEnabled,
      habitReminders: Array.isArray(parsed.habitReminders)
        ? parsed.habitReminders.filter(
            (r): r is HabitReminder =>
              Boolean(r && typeof r.id === 'string' && typeof r.label === 'string' && typeof r.time === 'string')
          )
        : DEFAULT_REMINDER_SETTINGS.habitReminders,
    };
  } catch {
    return DEFAULT_REMINDER_SETTINGS;
  }
}

export function saveReminderSettings(settings: ReminderSettings): void {
  try {
    localStorage.setItem(REMINDER_SETTINGS_KEY, JSON.stringify(settings));
  } catch {
    // Ignore storage quota errors
  }
}

export function loadFiredReminderLog(): FiredReminderLog {
  try {
    const raw = localStorage.getItem(REMINDER_FIRED_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw) as Record<string, unknown>;
    const out: FiredReminderLog = {};
    for (const [k, v] of Object.entries(parsed)) {
      if (typeof v === 'string') out[k] = v;
    }
    return out;
  } catch {
    return {};
  }
}

export function markReminderFired(reminderKey: string, dateKey: string): void {
  const current = loadFiredReminderLog();
  current[reminderKey] = dateKey;
  try {
    localStorage.setItem(REMINDER_FIRED_KEY, JSON.stringify(current));
  } catch {
    // Ignore storage errors
  }
}

export async function sendBrowserNotification(options: {
  title: string;
  body: string;
  tag?: string;
}): Promise<boolean> {
  if (typeof window === 'undefined' || !('Notification' in window)) {
    return false;
  }
  if (Notification.permission !== 'granted') {
    return false;
  }

  const notificationOptions: NotificationOptions = {
    body: options.body,
    icon: '/pwa-192x192.png',
    badge: '/pwa-192x192.png',
    tag: options.tag || 'maloxie-reminder',
  };

  try {
    if ('serviceWorker' in navigator) {
      const reg = await navigator.serviceWorker.getRegistration();
      if (reg) {
        await reg.showNotification(options.title, notificationOptions);
        return true;
      }
    }
    new Notification(options.title, notificationOptions);
    return true;
  } catch {
    try {
      new Notification(options.title, notificationOptions);
      return true;
    } catch {
      return false;
    }
  }
}
