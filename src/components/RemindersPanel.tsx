import React, { useState } from 'react';
import {
  Bell,
  BellOff,
  BellRing,
  CheckCircle2,
  Clock,
  Plus,
  Send,
  Trash2,
  X,
} from 'lucide-react';
import { useLanguage } from '../contexts/LanguageContext';
import { HabitRemindersController } from '../hooks/useHabitReminders';
import { BubbleButton, BubbleIconButton } from './BubbleButton';

interface RemindersPanelProps {
  open: boolean;
  onClose: () => void;
  reminders: HabitRemindersController;
}

export function RemindersPanel({ open, onClose, reminders }: RemindersPanelProps) {
  const { t } = useLanguage();
  const [newLabel, setNewLabel] = useState('');
  const [newTime, setNewTime] = useState('14:00');
  const [testSentMessage, setTestSentMessage] = useState<string | null>(null);

  if (!open) return null;

  const {
    settings,
    permission,
    requestPermission,
    toggleTimerAlerts,
    toggleBreakAlerts,
    toggleHabitReminder,
    updateHabitTime,
    addHabitReminder,
    deleteHabitReminder,
    sendTestNotification,
  } = reminders;

  const handleAddHabit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newLabel.trim()) return;
    await addHabitReminder(newLabel, newTime);
    setNewLabel('');
  };

  const handleSendTest = async () => {
    await sendTestNotification();
    setTestSentMessage(
      permission === 'granted' ? t.remindersModal.testSentGranted : t.remindersModal.testSentInApp
    );
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 bg-[#1F1215]/55 backdrop-blur-sm no-print"
      role="dialog"
      aria-modal="true"
      aria-labelledby="reminders-modal-title"
    >
      <div className="relative w-full max-w-xl max-h-[90dvh] flex flex-col rounded-2xl bg-[#FBF6E8] border border-[#CBB894] shadow-2xl text-[#1F1215] overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-[#E2D3B1] bg-[#F5EBD0]/75 shrink-0">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="h-9 w-9 rounded-xl bg-[#7F011F] text-[#F5EBD0] flex items-center justify-center shrink-0">
              <BellRing className="h-4 w-4" />
            </div>
            <div className="min-w-0">
              <h2 id="reminders-modal-title" className="font-display text-base font-bold truncate">
                {t.remindersModal.title}
              </h2>
              <p className="text-xs text-[#1F1215]/65 truncate">
                {t.remindersModal.subtitle}
              </p>
            </div>
          </div>
          <BubbleIconButton
            tone="glass"
            size="sm"
            onClick={onClose}
            aria-label={t.remindersModal.closeAria}
          >
            <X className="h-4 w-4" />
          </BubbleIconButton>
        </div>

        {/* Scrollable Content */}
        <div className="flex-1 overflow-y-auto p-5 space-y-5">
          {/* Permission Banner */}
          <div className="rounded-xl border border-[#DFCFAF] bg-white/75 p-4 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-xs font-semibold">
                {permission === 'granted' ? (
                  <>
                    <CheckCircle2 className="h-4 w-4 text-[#2D5F4E]" />
                    <span className="text-[#2D5F4E]">{t.remindersModal.enabled}</span>
                  </>
                ) : permission === 'denied' ? (
                  <>
                    <BellOff className="h-4 w-4 text-[#7F011F]" />
                    <span className="text-[#7F011F]">{t.remindersModal.denied}</span>
                  </>
                ) : permission === 'unsupported' ? (
                  <>
                    <BellOff className="h-4 w-4 text-[#1F1215]/60" />
                    <span className="text-[#1F1215]/70">{t.remindersModal.unsupported}</span>
                  </>
                ) : (
                  <>
                    <Bell className="h-4 w-4 text-[#7F011F]" />
                    <span className="text-[#1F1215]">{t.remindersModal.promptEnable}</span>
                  </>
                )}
              </div>

              <div className="flex flex-wrap items-center gap-2">
                {permission === 'default' && (
                  <BubbleButton
                    tone="wine"
                    size="xs"
                    onClick={() => void requestPermission()}
                    className="text-xs font-semibold"
                  >
                    <Bell className="h-3.5 w-3.5" />
                    {t.remindersModal.enableBtn}
                  </BubbleButton>
                )}
                <BubbleButton
                  tone="sand"
                  size="xs"
                  onClick={() => void handleSendTest()}
                  className="text-xs font-semibold"
                >
                  <Send className="h-3.5 w-3.5" />
                  {t.remindersModal.testAlert}
                </BubbleButton>
              </div>
            </div>

            {testSentMessage && (
              <p className="text-[11px] text-[#2D5F4E] font-medium">{testSentMessage}</p>
            )}
          </div>

          {/* Timer & Break Switches */}
          <div className="space-y-2.5">
            <h3 className="text-xs font-semibold text-[#1F1215]/75">
              {t.remindersModal.focusBreakSection}
            </h3>
            <div className="divide-y divide-[#E5D7B8] rounded-xl border border-[#E2D3B1] bg-white/70">
              <label className="flex items-center justify-between gap-3 px-4 py-3 cursor-pointer">
                <div className="min-w-0">
                  <div className="text-sm font-medium text-[#1F1215]">
                    {t.remindersModal.pomodoroAlertsTitle}
                  </div>
                  <div className="text-xs text-[#1F1215]/60">
                    {t.remindersModal.pomodoroAlertsDesc}
                  </div>
                </div>
                <input
                  type="checkbox"
                  checked={settings.timerAlertsEnabled}
                  onChange={(e) => void toggleTimerAlerts(e.target.checked)}
                  className="h-4 w-4 rounded accent-[#7F011F] shrink-0"
                />
              </label>

              <label className="flex items-center justify-between gap-3 px-4 py-3 cursor-pointer">
                <div className="min-w-0">
                  <div className="text-sm font-medium text-[#1F1215]">
                    {t.remindersModal.breakAlertsTitle}
                  </div>
                  <div className="text-xs text-[#1F1215]/60">
                    {t.remindersModal.breakAlertsDesc}
                  </div>
                </div>
                <input
                  type="checkbox"
                  checked={settings.breakAlertsEnabled}
                  onChange={(e) => void toggleBreakAlerts(e.target.checked)}
                  className="h-4 w-4 rounded accent-[#2D5F4E] shrink-0"
                />
              </label>
            </div>
          </div>

          {/* Daily Habit Reminders */}
          <div className="space-y-2.5">
            <h3 className="text-xs font-semibold text-[#1F1215]/75">
              {t.remindersModal.dailyHabitsSection}
            </h3>
            <ul className="divide-y divide-[#E5D7B8] rounded-xl border border-[#E2D3B1] bg-white/70">
              {settings.habitReminders.map((habit) => (
                <li
                  key={habit.id}
                  className="flex flex-wrap items-center justify-between gap-3 px-4 py-3"
                >
                  <label className="flex items-center gap-2.5 flex-1 min-w-[170px] cursor-pointer">
                    <input
                      type="checkbox"
                      checked={habit.enabled}
                      onChange={() => void toggleHabitReminder(habit.id)}
                      className="h-4 w-4 rounded accent-[#7F011F] shrink-0"
                    />
                    <span className="text-sm font-medium text-[#1F1215]">{habit.label}</span>
                  </label>

                  <div className="flex items-center gap-2 shrink-0">
                    <div className="inline-flex items-center gap-1 rounded-lg border border-[#D7C6A3] bg-[#FBF6E8] px-2 py-1">
                      <Clock className="h-3 w-3 text-[#7F011F]" />
                      <input
                        type="time"
                        value={habit.time}
                        onChange={(e) => updateHabitTime(habit.id, e.target.value)}
                        aria-label={`Reminder time for ${habit.label}`}
                        className="bg-transparent text-xs font-mono text-[#1F1215] focus:outline-none"
                      />
                    </div>
                    {habit.kind === 'custom' && (
                      <button
                        type="button"
                        onClick={() => deleteHabitReminder(habit.id)}
                        className="p-1.5 rounded-lg text-[#1F1215]/45 hover:text-[#7F011F]"
                        aria-label={`Delete ${habit.label}`}
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    )}
                  </div>
                </li>
              ))}
            </ul>

            {/* Add Custom Habit Reminder */}
            <form onSubmit={(e) => void handleAddHabit(e)} className="grid grid-cols-12 gap-2 pt-1">
              <input
                type="text"
                value={newLabel}
                onChange={(e) => setNewLabel(e.target.value)}
                placeholder={t.remindersModal.addPlaceholder}
                aria-label="Custom habit reminder title"
                className="col-span-12 sm:col-span-7 min-w-0 rounded-xl border border-[#CBB894] bg-white/85 px-3 py-2 text-xs text-[#1F1215] focus:outline-none focus:ring-2 focus:ring-[#7F011F]/30"
              />
              <input
                type="time"
                value={newTime}
                onChange={(e) => setNewTime(e.target.value)}
                aria-label="Custom habit reminder time"
                className="col-span-7 sm:col-span-3 min-w-0 rounded-xl border border-[#CBB894] bg-white/85 px-2.5 py-2 text-xs font-mono text-[#1F1215]"
              />
              <BubbleButton
                type="submit"
                tone="wine"
                size="sm"
                className="col-span-5 sm:col-span-2 text-xs font-semibold"
              >
                <Plus className="h-3.5 w-3.5" />
                {t.remindersModal.add}
              </BubbleButton>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}
