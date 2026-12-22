/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { Component, Suspense, lazy, useEffect, useState } from 'react';
import {
  Bell,
  BellRing,
  Bot,
  LogIn,
  LogOut,
  Mail,
  Menu,
  RefreshCw,
  RotateCcw,
  ShieldCheck,
  Trash2,
  User as UserIcon,
  X,
} from 'lucide-react';
import Plasma from '@/components/Plasma';
import { SoapBubbleMaterial, SoapBubbleMenu } from '@/components/soap-bubble';
import { BubbleButton, BubbleIconButton } from './components/BubbleButton';
import { IntroSplash } from './components/IntroSplash';
import { OfflineIndicator } from './components/OfflineIndicator';
import { PWAInstallButton } from './components/PWAInstallButton';
import { Sidebar } from './components/Sidebar';
import { TodayDailyView } from './components/TodayDailyView';
import { useAuth } from './contexts/AuthContext';
import { useLanguage } from './contexts/LanguageContext';
import { useHabitReminders } from './hooks/useHabitReminders';
import { usePlannerStore } from './hooks/usePlannerStore';
import { NavSection } from './types/planner';
import { todayKey } from './utils/dates';

const loadWeeklyPlannerView = () => import('./components/WeeklyPlannerView');
const loadMonthlyCalendarView = () => import('./components/MonthlyCalendarView');
const loadPomodoroFocusView = () => import('./components/PomodoroFocusView');
const loadWellnessProductivityView = () => import('./components/WellnessProductivityView');
const loadAcademicsView = () => import('./components/AcademicsView');
const loadReviewMasteryView = () => import('./components/ReviewMasteryView');
const loadMaloxieAIView = () => import('./components/MaloxieAIView');
const loadRemindersPanel = () => import('./components/RemindersPanel');
const loadContactModal = () => import('./components/ContactModal');
const loadPrintablePlanner = () => import('./components/PrintablePlanner');

const WeeklyPlannerView = lazy(() =>
  loadWeeklyPlannerView().then((m) => ({ default: m.WeeklyPlannerView }))
);
const MonthlyCalendarView = lazy(() =>
  loadMonthlyCalendarView().then((m) => ({ default: m.MonthlyCalendarView }))
);
const PomodoroFocusView = lazy(() =>
  loadPomodoroFocusView().then((m) => ({ default: m.PomodoroFocusView }))
);
const WellnessProductivityView = lazy(() =>
  loadWellnessProductivityView().then((m) => ({
    default: m.WellnessProductivityView,
  }))
);
const AcademicsView = lazy(() =>
  loadAcademicsView().then((m) => ({ default: m.AcademicsView }))
);
const ReviewMasteryView = lazy(() =>
  loadReviewMasteryView().then((m) => ({ default: m.ReviewMasteryView }))
);
const MaloxieAIView = lazy(() =>
  loadMaloxieAIView().then((m) => ({ default: m.MaloxieAIView }))
);
const RemindersPanel = lazy(() =>
  loadRemindersPanel().then((m) => ({ default: m.RemindersPanel }))
);
const ContactModal = lazy(() =>
  loadContactModal().then((m) => ({ default: m.ContactModal }))
);
const PrintablePlanner = lazy(() =>
  loadPrintablePlanner().then((m) => ({ default: m.PrintablePlanner }))
);

function ViewFallback() {
  return (
    <div className="glass-board rounded-2xl p-8 flex items-center justify-center min-h-[260px]">
      <div className="h-6 w-6 rounded-full border-2 border-[#7F011F]/25 border-t-[#7F011F] animate-spin" />
    </div>
  );
}

class ViewErrorBoundary extends Component<
  { resetKey: string; children: React.ReactNode },
  { hasError: boolean }
> {
  constructor(props: { resetKey: string; children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  componentDidUpdate(prevProps: { resetKey: string }) {
    if (prevProps.resetKey !== this.props.resetKey && this.state.hasError) {
      this.setState({ hasError: false });
    }
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="glass-board rounded-2xl p-8 text-center space-y-3 min-h-[220px] flex flex-col items-center justify-center">
          <p className="text-sm font-semibold text-[#7F011F]">
            This view could not load right now.
          </p>
          <p className="text-xs text-[#1F1215]/70 max-w-sm">
            If you are offline before this section finished caching, reconnect briefly and retry.
          </p>
          <button
            type="button"
            onClick={() => this.setState({ hasError: false })}
            className="px-4 py-2 rounded-xl bg-[#7F011F] text-[#F5EBD0] text-xs font-semibold hover:bg-[#560015] transition-colors cursor-pointer"
          >
            Retry view
          </button>
        </div>
      );
    }
    return this.props.children;
  }
}

export default function App() {
  const {
    user,
    authReady,
    signingIn,
    staySignedIn,
    authError,
    clearAuthError,
    setStaySignedIn,
    signInWithGoogle,
    switchAccount,
    logOut,
  } = useAuth();
  const store = usePlannerStore();
  const reminders = useHabitReminders(store);
  const { t } = useLanguage();
  const [activeSection, setActiveSection] = useState<NavSection>('daily');
  const [selectedDate, setSelectedDate] = useState<string>(todayKey);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [printPreviewOpen, setPrintPreviewOpen] = useState(false);
  const [printMode, setPrintMode] = useState<'daily' | 'weekly'>('daily');
  const [remindersOpen, setRemindersOpen] = useState(false);
  const [contactOpen, setContactOpen] = useState(false);
  const [showIntro, setShowIntro] = useState(true);
  const [avatarFailed, setAvatarFailed] = useState(false);

  useEffect(() => {
    setAvatarFailed(false);
  }, [user?.photoURL]);

  // Warm up lazy-loaded views in the background while online so every tab works offline
  useEffect(() => {
    if (showIntro) return;
    if (typeof navigator !== 'undefined' && !navigator.onLine) return;

    const preload = () => {
      void Promise.allSettled([
        loadWeeklyPlannerView(),
        loadMonthlyCalendarView(),
        loadPomodoroFocusView(),
        loadWellnessProductivityView(),
        loadAcademicsView(),
        loadReviewMasteryView(),
        loadMaloxieAIView(),
        loadRemindersPanel(),
        loadContactModal(),
        loadPrintablePlanner(),
      ]);
    };

    const w = window as Window & {
      requestIdleCallback?: (cb: () => void, opts?: { timeout: number }) => number;
      cancelIdleCallback?: (id: number) => void;
    };

    if (typeof w.requestIdleCallback === 'function') {
      const idleId = w.requestIdleCallback(preload, { timeout: 2500 });
      return () => w.cancelIdleCallback?.(idleId);
    }
    const timer = window.setTimeout(preload, 800);
    return () => window.clearTimeout(timer);
  }, [showIntro]);

  const meta = t.sections[activeSection];

  const handleOpenPrint = (mode: 'daily' | 'weekly') => {
    setPrintMode(mode);
    setPrintPreviewOpen(true);
  };

  return (
    <SoapBubbleMaterial
      environment="soft"
      glass={0.78}
      iridescence={0.48}
      oilOpacity={0.22}
      oilCoverage={0.45}
      oilEdge={24}
      reflectivity={0.55}
      refraction={0.06}
      dispersion={0.32}
      mirage={0.28}
      windowIntensity={0.45}
      glintIntensity={0.35}
      wobble={0.18}
      bevel={6}
    >
      <div data-theme="light" className="relative min-h-screen flex text-[#1F1215]">
        {showIntro && <IntroSplash onComplete={() => setShowIntro(false)} />}
        {/* Plasma Background — mounted only after intro closes to prevent dual WebGL2 GPU contention */}
        <div className="fixed inset-0 z-0 pointer-events-none no-print overflow-hidden">
          {!showIntro && (
            <Plasma
              color="#7F011F"
              speed={0.65}
              direction="forward"
              scale={1.0}
              twist={1.25}
              wave={1.35}
              softness={0.42}
              shine={1.8}
              brightness={1.65}
              opacity={0.95}
              quality={0.55}
              dpr={1.25}
              lightMode={true}
              mouseInteractive={false}
            />
          )}
        </div>

        <div className="relative z-10 flex min-h-screen w-full">
        <Sidebar
          activeSection={activeSection}
          onSelectSection={setActiveSection}
          mobileOpen={mobileMenuOpen}
          onCloseMobile={() => setMobileMenuOpen(false)}
          todayHours={store.metrics.todayHours}
          dailyGoalHours={store.state.dailyStudyGoalHours}
          streak={store.metrics.streak}
          onOpenContact={() => setContactOpen(true)}
        />

        <div className="flex-1 min-w-0 flex flex-col p-3 sm:p-4 lg:p-5 gap-4">
          {/* Top Floating Glass Workspace Header */}
          <header className="no-print relative z-20 min-h-14 py-2 glass-board rounded-2xl px-3 sm:px-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 sm:gap-3">
            <div className="flex items-center gap-2 sm:gap-3 min-w-0">
              <div className="lg:hidden shrink-0">
                <BubbleIconButton
                  tone="glass"
                  size="xs"
                  onClick={() => setMobileMenuOpen(true)}
                  className="-ml-0.5 text-[#7F011F]"
                  aria-label={t.header.openNav}
                >
                  <Menu className="h-4 w-4" />
                </BubbleIconButton>
              </div>
              <img
                src="/assets/maloxie-logo.png"
                alt="Maloxie"
                className="h-6 sm:h-7 w-auto object-contain lg:hidden shrink-0"
              />
              <div className="min-w-0">
                <h1 className="font-display text-sm sm:text-base font-bold text-[#1F1215] truncate">
                  {meta.title}
                </h1>
                <p className="hidden xl:block text-xs text-[#1F1215]/60 truncate">
                  {meta.subtitle}
                </p>
              </div>
            </div>

            {activeSection === 'daily' && (
              <div className="flex items-center justify-between sm:justify-end gap-1.5 shrink-0 relative w-full sm:w-auto">
                <PWAInstallButton />

                <BubbleButton
                  tone="glass"
                  size="xs"
                  onClick={() => setContactOpen(true)}
                  className="text-xs font-semibold text-[#7F011F]"
                  aria-label={t.header.contactSupportAria}
                >
                  <Mail className="h-3.5 w-3.5 shrink-0" />
                  <span className="hidden md:inline">{t.header.contact}</span>
                </BubbleButton>

                <BubbleButton
                  tone={reminders.permission === 'granted' ? 'sage' : 'glass'}
                  size="xs"
                  onClick={() => setRemindersOpen(true)}
                  className="text-xs font-semibold"
                  aria-label={t.header.remindersAria}
                >
                  {reminders.permission === 'granted' ? (
                    <BellRing className="h-3.5 w-3.5 shrink-0" />
                  ) : (
                    <Bell className="h-3.5 w-3.5 shrink-0" />
                  )}
                  <span className="hidden md:inline">{t.header.reminders}</span>
                </BubbleButton>

                <BubbleButton
                  tone="glass"
                  size="xs"
                  onClick={() => setActiveSection('ai')}
                  className="text-xs font-semibold text-[#7F011F]"
                  aria-label={t.header.openAiAria}
                >
                  <Bot className="h-3.5 w-3.5 shrink-0" />
                  <span className="hidden md:inline xl:hidden">{t.header.aiShort}</span>
                  <span className="hidden xl:inline">{t.header.maloxieAi}</span>
                </BubbleButton>

                {authReady && !user && (
                  <BubbleButton
                    tone="wine"
                    size="xs"
                    disabled={signingIn}
                    onClick={() => void signInWithGoogle()}
                    className="text-xs font-semibold"
                  >
                    <LogIn className="h-3.5 w-3.5 shrink-0" />
                    <span className="xl:hidden">
                      {signingIn ? t.header.signingInShort : t.header.signIn}
                    </span>
                    <span className="hidden xl:inline">
                      {signingIn ? t.header.signingIn : t.header.signInGoogle}
                    </span>
                  </BubbleButton>
                )}

                {authReady && user && (
                  <SoapBubbleMenu
                    align="end"
                    tint="#FBF6E8"
                    opacity={0.92}
                    soapHighlightColor="#FFFFFF"
                    soapShadeColor="#CBB894"
                    className="text-xs text-[#1F1215] [&>.soap-bubble-button]:!min-h-[2.2em] [&>.soap-bubble-button]:!px-[0.85em]"
                    triggerLabel={`Account menu for ${user.displayName || user.email || 'user'}`}
                    label={
                      <span className="inline-flex items-center gap-1.5">
                        {user.photoURL && !avatarFailed ? (
                          <img
                            src={user.photoURL}
                            alt={user.displayName || 'User avatar'}
                            referrerPolicy="no-referrer"
                            onError={() => setAvatarFailed(true)}
                            className="h-4 w-4 rounded-full object-cover"
                          />
                        ) : (
                          <UserIcon className="h-3.5 w-3.5 text-[#7F011F]" />
                        )}
                        <span className="hidden sm:inline max-w-[96px] xl:max-w-[130px] truncate font-semibold">
                          {user.displayName || user.email}
                        </span>
                      </span>
                    }
                    items={[
                      {
                        label: user.email || t.header.signedInGoogle,
                        icon: <UserIcon className="h-3.5 w-3.5 text-[#2D5F4E]" />,
                        disabled: true,
                        onSelect: () => {},
                      },
                      {
                        label: staySignedIn ? t.header.staySignedInOn : t.header.staySignedInOff,
                        icon: <ShieldCheck className="h-3.5 w-3.5 text-[#2D5F4E]" />,
                        onSelect: () => void setStaySignedIn(!staySignedIn),
                      },
                      {
                        label: t.header.switchAccount,
                        icon: <RefreshCw className="h-3.5 w-3.5 text-[#7F011F]" />,
                        onSelect: () => void switchAccount(),
                      },
                      {
                        label: t.header.signOut,
                        icon: <LogOut className="h-3.5 w-3.5 text-[#7F011F]" />,
                        onSelect: () => void logOut(),
                      },
                    ]}
                  />
                )}

                <SoapBubbleMenu
                  round
                  align="end"
                  tint="#FBF6E8"
                  opacity={0.92}
                  soapHighlightColor="#FFFFFF"
                  soapShadeColor="#CBB894"
                  className="text-xs text-[#1F1215] [&>.soap-bubble-icon-button]:!w-[2.2em] [&>.soap-bubble-icon-button]:!h-[2.2em] [&>.soap-bubble-icon-button]:!min-h-[2.2em]"
                  label={<RotateCcw className="h-3.5 w-3.5 text-[#7F011F]" />}
                  triggerLabel={t.header.plannerDataOptions}
                  items={[
                    {
                      label: t.header.restoreSampleData,
                      icon: <RotateCcw className="h-3.5 w-3.5 text-[#2D5F4E]" />,
                      onSelect: () => store.resetToSeed(),
                    },
                    {
                      label: t.header.clearAllEntries,
                      icon: <Trash2 className="h-3.5 w-3.5 text-[#7F011F]" />,
                      onSelect: () => store.clearAllData(),
                    },
                  ]}
                />
              </div>
            )}
          </header>

          <OfflineIndicator cloudSyncStatus={store.cloudSyncStatus} signedIn={Boolean(user)} />

          {reminders.inAppAlert && (
            <div
              role="status"
              aria-live="polite"
              className="no-print glass-board rounded-xl px-4 py-3 border border-[#7F011F]/25 bg-[#FBF6E8]/95 flex items-start justify-between gap-3 text-xs text-[#1F1215]"
            >
              <div className="flex items-start gap-2.5 min-w-0">
                <div className="mt-0.5 h-6 w-6 rounded-lg bg-[#7F011F] text-[#F5EBD0] flex items-center justify-center shrink-0">
                  <BellRing className="h-3.5 w-3.5" />
                </div>
                <div className="min-w-0">
                  <div className="font-semibold text-[#7F011F] flex flex-wrap items-center gap-2">
                    <span>{reminders.inAppAlert.title}</span>
                    <span className="font-mono text-[10px] text-[#2D5F4E]">
                      {reminders.inAppAlert.timeLabel}
                    </span>
                  </div>
                  <p className="text-[#1F1215]/80 mt-0.5">{reminders.inAppAlert.body}</p>
                </div>
              </div>
              <button
                type="button"
                onClick={reminders.dismissInAppAlert}
                className="p-1 text-[#1F1215]/60 hover:text-[#7F011F] rounded shrink-0"
                aria-label="Dismiss reminder alert"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>
          )}

          {authError && (
            <div className="no-print glass-board rounded-xl px-4 py-2.5 border border-[#7F011F]/25 flex items-center justify-between gap-3 text-xs text-[#7F011F]">
              <span>{authError}</span>
              <button
                type="button"
                onClick={clearAuthError}
                className="p-1 hover:bg-[#7F011F]/10 rounded"
                aria-label="Dismiss sign-in message"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>
          )}

          {store.cloudSyncError && (
            <div
              role="status"
              aria-live="polite"
              className="no-print glass-board rounded-xl px-4 py-2.5 border border-[#9A5B13]/30 flex items-center justify-between gap-3 text-xs text-[#7F011F]"
            >
              <span>Cloud sync paused — changes are saved locally. ({store.cloudSyncError})</span>
              <button
                type="button"
                onClick={store.dismissCloudSyncError}
                className="p-1 hover:bg-[#7F011F]/10 rounded shrink-0"
                aria-label="Dismiss sync notice"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>
          )}

        {/* Main Viewport */}
        <main className="no-print flex-1 max-w-[1400px] w-full mx-auto">
          {activeSection === 'daily' && (
            <TodayDailyView
              store={store}
              selectedDate={selectedDate}
              onSelectDate={setSelectedDate}
              onNavigate={setActiveSection}
            />
          )}

          {activeSection !== 'daily' && (
            <ViewErrorBoundary resetKey={activeSection}>
              <Suspense fallback={<ViewFallback />}>
                {activeSection === 'weekly' && (
                  <WeeklyPlannerView
                    store={store}
                    selectedDate={selectedDate}
                    onSelectDate={setSelectedDate}
                    onJumpToDaily={(date) => {
                      setSelectedDate(date);
                      setActiveSection('daily');
                    }}
                    onOpenPrint={handleOpenPrint}
                  />
                )}

                {activeSection === 'monthly' && (
                  <MonthlyCalendarView
                    store={store}
                    selectedDate={selectedDate}
                    onSelectDate={setSelectedDate}
                    onJumpToDaily={(date) => {
                      setSelectedDate(date);
                      setActiveSection('daily');
                    }}
                  />
                )}

                {activeSection === 'sessions' && (
                  <PomodoroFocusView
                    store={store}
                    selectedDate={selectedDate}
                    reminders={reminders}
                    onOpenReminders={() => setRemindersOpen(true)}
                  />
                )}

                {activeSection === 'wellness' && (
                  <WellnessProductivityView store={store} selectedDate={selectedDate} />
                )}

                {activeSection === 'academics' && <AcademicsView store={store} />}

                {activeSection === 'review' && (
                  <ReviewMasteryView store={store} selectedDate={selectedDate} />
                )}

                {activeSection === 'ai' && (
                  <MaloxieAIView
                    store={store}
                    selectedDate={selectedDate}
                    onNavigate={setActiveSection}
                  />
                )}
              </Suspense>
            </ViewErrorBoundary>
          )}
        </main>
      </div>
      </div>

      {remindersOpen && (
        <ViewErrorBoundary resetKey="reminders-panel">
          <Suspense fallback={null}>
            <RemindersPanel
              open={remindersOpen}
              onClose={() => setRemindersOpen(false)}
              reminders={reminders}
            />
          </Suspense>
        </ViewErrorBoundary>
      )}

      {contactOpen && (
        <ViewErrorBoundary resetKey="contact-modal">
          <Suspense fallback={null}>
            <ContactModal
              open={contactOpen}
              onClose={() => setContactOpen(false)}
            />
          </Suspense>
        </ViewErrorBoundary>
      )}

      {/* Printable Daily / Weekly Sheets & Preview */}
      {!showIntro && (
        <Suspense fallback={null}>
          <PrintablePlanner
            mode={printMode}
            selectedDate={selectedDate}
            store={store}
            previewOpen={printPreviewOpen}
            onClosePreview={() => setPrintPreviewOpen(false)}
            onChangeMode={setPrintMode}
          />
        </Suspense>
      )}
      </div>
    </SoapBubbleMaterial>
  );
}
