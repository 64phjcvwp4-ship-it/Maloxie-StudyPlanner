/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { Bot, LogIn, LogOut, Menu, RotateCcw, Trash2, User as UserIcon, X } from 'lucide-react';
import Plasma from '@/components/Plasma';
import Crosshair from '@/components/Crosshair';
import { SoapBubbleMaterial, SoapBubbleMenu } from '@/components/soap-bubble';
import { BubbleButton, BubbleIconButton } from './components/BubbleButton';
import { AcademicsView } from './components/AcademicsView';
import { IntroSplash } from './components/IntroSplash';
import { MaloxieAIView } from './components/MaloxieAIView';
import { MonthlyCalendarView } from './components/MonthlyCalendarView';
import { PomodoroFocusView } from './components/PomodoroFocusView';
import { PrintablePlanner } from './components/PrintablePlanner';
import { ReviewMasteryView } from './components/ReviewMasteryView';
import { Sidebar } from './components/Sidebar';
import { TodayDailyView } from './components/TodayDailyView';
import { WeeklyPlannerView } from './components/WeeklyPlannerView';
import { WellnessProductivityView } from './components/WellnessProductivityView';
import { useAuth } from './contexts/AuthContext';
import { usePlannerStore } from './hooks/usePlannerStore';
import { NavSection } from './types/planner';
import { todayKey } from './utils/dates';

const SECTION_META: Record<NavSection, { title: string; subtitle: string }> = {
  daily: {
    title: 'Daily Study Board',
    subtitle: 'Time-blocked schedule, Top 3 priorities, and drag-and-drop task assignment',
  },
  weekly: {
    title: 'Weekly Planner Board',
    subtitle: '7-day drag-and-drop scheduling and weekly goal alignment',
  },
  monthly: {
    title: 'Monthly Calendar',
    subtitle: 'Month overview, upcoming exam deadlines, and monthly progress summary',
  },
  sessions: {
    title: 'Pomodoro & Deep Work',
    subtitle: 'Focus timer, session tracker, deep work counter, and study streak',
  },
  wellness: {
    title: 'Energy, Breaks & Distraction Log',
    subtitle: 'Track energy windows, log distractions, and plan restorative breaks',
  },
  academics: {
    title: 'Subjects, Assignments & Grades',
    subtitle: 'Syllabus breakdown, assignment tracker, exams, weighted grades, and reading list',
  },
  review: {
    title: 'Goals, Review & Study Methods',
    subtitle: 'Semester & weekly goals, weekly reflection, wins, quotes, and study techniques',
  },
  ai: {
    title: 'Maloxie AI Study Assistant',
    subtitle: 'Built-in study coach powered by your live tasks, deadlines, grades, and focus data',
  },
};

export default function App() {
  const { user, authReady, signingIn, authError, clearAuthError, signInWithGoogle, logOut } = useAuth();
  const store = usePlannerStore();
  const [activeSection, setActiveSection] = useState<NavSection>('daily');
  const [selectedDate, setSelectedDate] = useState<string>(todayKey);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [printPreviewOpen, setPrintPreviewOpen] = useState(false);
  const [printMode, setPrintMode] = useState<'daily' | 'weekly'>('daily');
  const [showIntro, setShowIntro] = useState(true);

  const meta = SECTION_META[activeSection];

  const handleOpenPrint = (mode: 'daily' | 'weekly') => {
    setPrintMode(mode);
    setPrintPreviewOpen(true);
  };

  return (
    <SoapBubbleMaterial
      environment="soft"
      glass={0.95}
      iridescence={1.85}
      oilOpacity={0.78}
      oilCoverage={0.94}
      reflectivity={1.4}
      refraction={0.14}
      wobble={0.5}
      bevel={13}
    >
      <div data-theme="light" className="relative min-h-screen flex text-[#1F1215]">
        {showIntro && <IntroSplash onComplete={() => setShowIntro(false)} />}
        {/* Plasma Background */}
        <div className="fixed inset-0 z-0 pointer-events-none no-print overflow-hidden">
          <Plasma
            color="#7F011F"
            speed={0.75}
            direction="forward"
            scale={1.0}
            twist={1.25}
            wave={1.35}
            softness={0.42}
            shine={1.8}
            brightness={1.65}
            opacity={0.95}
            lightMode={true}
            mouseInteractive={true}
          />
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
        />

        <div className="flex-1 min-w-0 flex flex-col p-3 sm:p-4 lg:p-5 gap-4">
          {/* Top Floating Glass Workspace Header */}
          <header className="no-print relative z-20 min-h-16 py-2.5 glass-board rounded-2xl px-4 sm:px-5 flex items-center justify-between gap-4">
            <div className="flex items-center gap-3 min-w-0">
              <div className="lg:hidden shrink-0">
                <BubbleIconButton
                  tone="glass"
                  size="sm"
                  onClick={() => setMobileMenuOpen(true)}
                  className="-ml-1 text-[#7F011F]"
                  aria-label="Open navigation menu"
                >
                  <Menu className="h-4 w-4" />
                </BubbleIconButton>
              </div>
              <img
                src="/assets/maloxie-logo.png"
                alt="Maloxie"
                className="h-7 w-auto object-contain lg:hidden shrink-0"
              />
              <div className="min-w-0">
                <h1 className="font-display text-sm sm:text-base font-bold text-[#1F1215] truncate">
                  {meta.title}
                </h1>
                <p className="hidden md:block text-xs text-[#1F1215]/60 truncate">
                  {meta.subtitle}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2.5 shrink-0 relative">
              {activeSection !== 'ai' && (
                <BubbleButton
                  tone="glass"
                  size="sm"
                  onClick={() => setActiveSection('ai')}
                  className="text-xs font-semibold text-[#7F011F]"
                >
                  <Bot className="h-3.5 w-3.5" />
                  <span className="hidden sm:inline">Maloxie AI</span>
                </BubbleButton>
              )}

              {authReady && !user && (
                <BubbleButton
                  tone="wine"
                  size="sm"
                  disabled={signingIn}
                  onClick={() => void signInWithGoogle()}
                  className="text-xs font-semibold"
                >
                  <LogIn className="h-3.5 w-3.5" />
                  <span className="hidden sm:inline">
                    {signingIn ? 'Signing in...' : 'Sign in with Google'}
                  </span>
                  <span className="sm:hidden">{signingIn ? '...' : 'Sign In'}</span>
                </BubbleButton>
              )}

              {authReady && user && (
                <SoapBubbleMenu
                  align="end"
                  tint="#FBF6E8"
                  opacity={0.92}
                  soapHighlightColor="#FFFFFF"
                  soapShadeColor="#CBB894"
                  className="text-xs text-[#1F1215]"
                  triggerLabel={`Account menu for ${user.displayName || user.email || 'user'}`}
                  label={
                    <span className="inline-flex items-center gap-2">
                      {user.photoURL ? (
                        <img
                          src={user.photoURL}
                          alt={user.displayName || 'User avatar'}
                          referrerPolicy="no-referrer"
                          className="h-5 w-5 rounded-full object-cover"
                        />
                      ) : (
                        <UserIcon className="h-3.5 w-3.5 text-[#7F011F]" />
                      )}
                      <span className="hidden sm:inline max-w-[130px] truncate font-semibold">
                        {user.displayName || user.email}
                      </span>
                    </span>
                  }
                  items={[
                    {
                      label: user.email || 'Signed in with Google',
                      icon: <UserIcon className="h-3.5 w-3.5 text-[#2D5F4E]" />,
                      disabled: true,
                      onSelect: () => {},
                    },
                    {
                      label: 'Sign Out',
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
                className="text-xs text-[#1F1215]"
                label={<RotateCcw className="h-3.5 w-3.5 text-[#7F011F]" />}
                triggerLabel="Planner data options"
                items={[
                  {
                    label: 'Restore Sample Data',
                    icon: <RotateCcw className="h-3.5 w-3.5 text-[#2D5F4E]" />,
                    onSelect: () => store.resetToSeed(),
                  },
                  {
                    label: 'Clear All Entries',
                    icon: <Trash2 className="h-3.5 w-3.5 text-[#7F011F]" />,
                    onSelect: () => store.clearAllData(),
                  },
                ]}
              />
            </div>
          </header>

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
            <PomodoroFocusView store={store} selectedDate={selectedDate} />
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
        </main>
      </div>
      </div>

      {/* Printable Daily / Weekly Sheets & Preview */}
      <PrintablePlanner
        mode={printMode}
        selectedDate={selectedDate}
        store={store}
        previewOpen={printPreviewOpen}
        onClosePreview={() => setPrintPreviewOpen(false)}
        onChangeMode={setPrintMode}
      />

      <Crosshair
        color="#7F011F"
        thickness={1}
        opacity={0.48}
        gap={10}
        fade={0.65}
        smoothing={0.3}
        showCoordinates={false}
        targetEffect="lock"
        clickPulse={true}
        hideCursor={false}
        className="no-print"
        style={undefined}
      />
      </div>
    </SoapBubbleMaterial>
  );
}
