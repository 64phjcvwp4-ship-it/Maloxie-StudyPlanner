/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { FileSpreadsheet, Menu, Printer, RotateCcw, Trash2 } from 'lucide-react';
import Plasma from '@/components/Plasma';
import { GlassSlabLogo } from '@/components/glass-slab-logo';
import { SoapBubbleMaterial, SoapBubbleMenu } from '@/components/soap-bubble';
import { BubbleButton, BubbleIconButton } from './components/BubbleButton';
import { AcademicsView } from './components/AcademicsView';
import { IntroSplash } from './components/IntroSplash';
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
  const [introPhase, setIntroPhase] = useState<'intro' | 'revealing' | 'done'>('intro');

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

        <div
          className={`relative z-10 flex min-h-screen w-full transition-[opacity,transform,filter] duration-[900ms] ease-[cubic-bezier(0.22,1,0.36,1)] ${
            introPhase === 'intro'
              ? 'opacity-0 scale-[0.988] blur-[3px] pointer-events-none'
              : 'opacity-100 scale-100 blur-0'
          }`}
        >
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
          <header className="no-print sticky top-3 z-30 h-16 glass-board rounded-2xl px-4 sm:px-5 flex items-center justify-between gap-4">
            <div className="flex items-center gap-3 min-w-0">
              <BubbleIconButton
                tone="glass"
                size="sm"
                onClick={() => setMobileMenuOpen(true)}
                className="lg:hidden -ml-1 text-[#7F011F]"
                aria-label="Open navigation menu"
              >
                <Menu className="h-4 w-4" />
              </BubbleIconButton>
              <div className="h-9 w-11 rounded-xl bg-[#F5EBD0] border border-[#7F011F]/15 overflow-hidden lg:hidden shrink-0">
                <GlassSlabLogo
                  logo="/assets/maloxie-logo.png"
                  aria-label="Maloxie"
                  slabs={24}
                  logoScale={0.84}
                  colors={['#7F011F', '#A31336', '#2D5F4E']}
                  backgroundColor="#F5EBD0"
                  lightColor="#FFFFFF"
                  ambient={0.08}
                  exposure={1.2}
                  reflectivity={0.6}
                  samples={32}
                />
              </div>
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
              <BubbleButton
                tone="sage"
                size="sm"
                onClick={() => setSheetsOpen(true)}
                className="text-xs font-semibold"
              >
                <FileSpreadsheet className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">Copy for Sheets</span>
                <span className="sm:hidden">Sheets</span>
              </BubbleButton>

              <BubbleButton
                tone="wine"
                size="sm"
                onClick={() => handleOpenPrint(activeSection === 'weekly' ? 'weekly' : 'daily')}
                className="text-xs font-semibold"
              >
                <Printer className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">Print Sheet</span>
              </BubbleButton>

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

      {introPhase !== 'done' && (
        <IntroSplash
          onScatterStart={() => setIntroPhase('revealing')}
          onComplete={() => setIntroPhase('done')}
        />
      )}
      </div>
    </SoapBubbleMaterial>
  );
}
