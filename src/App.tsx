/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { FileSpreadsheet, Menu, Printer, RotateCcw } from 'lucide-react';
import Plasma from '@/components/Plasma';
import { AcademicsView } from './components/AcademicsView';
import { MonthlyCalendarView } from './components/MonthlyCalendarView';
import { PomodoroFocusView } from './components/PomodoroFocusView';
import { PrintablePlanner } from './components/PrintablePlanner';
import { ReviewMasteryView } from './components/ReviewMasteryView';
import { SheetsModal } from './components/SheetsModal';
import { Sidebar } from './components/Sidebar';
import { TodayDailyView } from './components/TodayDailyView';
import { WeeklyPlannerView } from './components/WeeklyPlannerView';
import { WellnessProductivityView } from './components/WellnessProductivityView';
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
};

export default function App() {
  const store = usePlannerStore();
  const [activeSection, setActiveSection] = useState<NavSection>('daily');
  const [selectedDate, setSelectedDate] = useState<string>(todayKey);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [sheetsOpen, setSheetsOpen] = useState(false);
  const [printPreviewOpen, setPrintPreviewOpen] = useState(false);
  const [printMode, setPrintMode] = useState<'daily' | 'weekly'>('daily');
  const [showDataMenu, setShowDataMenu] = useState(false);

  const meta = SECTION_META[activeSection];

  const handleOpenPrint = (mode: 'daily' | 'weekly') => {
    setPrintMode(mode);
    setPrintPreviewOpen(true);
  };

  return (
    <div className="relative min-h-screen flex text-[#1F1215]">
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
        <header className="no-print sticky top-3 z-30 h-14 glass-board rounded-2xl px-4 sm:px-5 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              className="lg:hidden p-2 -ml-2 text-[#7F011F] hover:bg-[#7F011F]/10 rounded-xl"
              aria-label="Open navigation menu"
            >
              <Menu className="h-5 w-5" />
            </button>
            <img
              src="/assets/maloxie-logo.png"
              alt="Maloxie"
              className="h-5 w-auto object-contain lg:hidden shrink-0"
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

          <div className="flex items-center gap-2 shrink-0 relative">
            <button
              type="button"
              onClick={() => setSheetsOpen(true)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-[#2D5F4E] bg-white/80 border border-[#2D5F4E]/25 rounded-xl hover:bg-[#2D5F4E] hover:text-[#F5EBD0] transition-colors whitespace-nowrap shrink-0"
            >
              <FileSpreadsheet className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Copy for Sheets</span>
              <span className="sm:hidden">Sheets</span>
            </button>

            <button
              type="button"
              onClick={() => handleOpenPrint(activeSection === 'weekly' ? 'weekly' : 'daily')}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-medium text-[#F5EBD0] bg-[#7F011F] rounded-xl hover:bg-[#560015] transition-colors whitespace-nowrap shrink-0"
            >
              <Printer className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Print Sheet</span>
            </button>

            <button
              type="button"
              onClick={() => setShowDataMenu((v) => !v)}
              className="p-2 text-[#1F1215]/60 hover:text-[#7F011F] border border-[#7F011F]/15 rounded-xl bg-white/75"
              aria-label="Planner data options"
              title="Planner data options"
            >
              <RotateCcw className="h-3.5 w-3.5" />
            </button>

            {showDataMenu && (
              <div className="absolute right-0 top-12 w-48 glass-board rounded-xl shadow-lg py-1 z-40 text-xs">
                <button
                  type="button"
                  onClick={() => {
                    store.resetToSeed();
                    setShowDataMenu(false);
                  }}
                  className="w-full text-left px-3.5 py-2 text-[#1F1215] hover:bg-[#7F011F]/10"
                >
                  Restore Sample Data
                </button>
                <button
                  type="button"
                  onClick={() => {
                    store.clearAllData();
                    setShowDataMenu(false);
                  }}
                  className="w-full text-left px-3.5 py-2 text-[#7F011F] font-medium hover:bg-[#7F011F]/10"
                >
                  Clear All Entries
                </button>
              </div>
            )}
          </div>
        </header>

        {/* Main Viewport */}
        <main className="no-print flex-1 max-w-[1400px] w-full mx-auto">
          {activeSection === 'daily' && (
            <TodayDailyView
              store={store}
              selectedDate={selectedDate}
              onSelectDate={setSelectedDate}
              onOpenPrint={handleOpenPrint}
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
        </main>
      </div>
      </div>

      {/* Sheets Export Modal */}
      <SheetsModal
        open={sheetsOpen}
        onClose={() => setSheetsOpen(false)}
        store={store}
        selectedDate={selectedDate}
      />

      {/* Printable Daily / Weekly Sheets & Preview */}
      <PrintablePlanner
        mode={printMode}
        selectedDate={selectedDate}
        store={store}
        previewOpen={printPreviewOpen}
        onClosePreview={() => setPrintPreviewOpen(false)}
        onChangeMode={setPrintMode}
      />
    </div>
  );
}
