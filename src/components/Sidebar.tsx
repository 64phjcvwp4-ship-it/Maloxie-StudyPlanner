import React from 'react';
import {
  BookOpen,
  Calendar,
  CalendarDays,
  Clock,
  Compass,
  Flame,
  Sparkles,
  Timer,
  X,
} from 'lucide-react';
import { NavSection } from '../types/planner';

interface SidebarProps {
  activeSection: NavSection;
  onSelectSection: (section: NavSection) => void;
  mobileOpen: boolean;
  onCloseMobile: () => void;
  todayHours: number;
  dailyGoalHours: number;
  streak: number;
}

const NAV_GROUPS: {
  heading: string;
  items: { id: NavSection; label: string; icon: React.ComponentType<{ className?: string }> }[];
}[] = [
  {
    heading: 'Schedule',
    items: [
      { id: 'daily', label: 'Daily Planner', icon: Clock },
      { id: 'weekly', label: 'Weekly Planner', icon: CalendarDays },
      { id: 'monthly', label: 'Monthly Calendar', icon: Calendar },
    ],
  },
  {
    heading: 'Focus & Energy',
    items: [
      { id: 'sessions', label: 'Pomodoro & Deep Work', icon: Timer },
      { id: 'wellness', label: 'Energy, Breaks & Log', icon: Compass },
    ],
  },
  {
    heading: 'Academics',
    items: [{ id: 'academics', label: 'Subjects & Grades', icon: BookOpen }],
  },
  {
    heading: 'Review & Mastery',
    items: [{ id: 'review', label: 'Goals, Review & Methods', icon: Sparkles }],
  },
];

export function Sidebar({
  activeSection,
  onSelectSection,
  mobileOpen,
  onCloseMobile,
  todayHours,
  dailyGoalHours,
  streak,
}: SidebarProps) {
  const goalPct = Math.min(100, Math.round((todayHours / Math.max(0.5, dailyGoalHours)) * 100));

  const content = (
    <div className="flex h-full flex-col justify-between glass-sidebar rounded-2xl text-[#F5EBD0] overflow-hidden">
      <div>
        {/* Brand Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-[#F5EBD0]/15">
          <div className="flex items-center gap-3">
            <div className="h-8 w-8 rounded-lg bg-[#F5EBD0] flex items-center justify-center p-1.5 shrink-0">
              <img
                src="/assets/maloxie-logo.png"
                alt="Maloxie logo"
                className="h-full w-full object-contain"
              />
            </div>
            <span className="font-display text-lg font-bold tracking-tight text-[#F5EBD0] whitespace-nowrap">
              Maloxie
            </span>
          </div>
          <button
            type="button"
            onClick={onCloseMobile}
            className="lg:hidden p-2 -mr-2 text-[#F5EBD0]/70 hover:text-[#F5EBD0] rounded-md"
            aria-label="Close navigation"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Navigation Groups */}
        <nav className="px-3 py-5 space-y-5" aria-label="Primary Workspace">
          {NAV_GROUPS.map((group) => (
            <div key={group.heading}>
              <div className="px-3 mb-2 text-[11px] font-medium text-[#F5EBD0]/50">
                {group.heading}
              </div>
              <ul className="space-y-1">
                {group.items.map((item) => {
                  const Icon = item.icon;
                  const active = activeSection === item.id;
                  return (
                    <li key={item.id}>
                      <button
                        type="button"
                        onClick={() => {
                          onSelectSection(item.id);
                          onCloseMobile();
                        }}
                        className={`w-full flex items-center gap-3 px-3 py-2.5 text-sm font-medium rounded-xl transition-all whitespace-nowrap ${
                          active
                            ? 'bg-[#F5EBD0] text-[#7F011F] shadow-sm'
                            : 'text-[#F5EBD0]/80 hover:text-[#F5EBD0] hover:bg-white/10'
                        }`}
                      >
                        <Icon
                          className={`h-4 w-4 shrink-0 ${
                            active ? 'text-[#7F011F]' : 'text-[#F5EBD0]/60'
                          }`}
                        />
                        <span className="truncate">{item.label}</span>
                      </button>
                    </li>
                  );
                })}
              </ul>
            </div>
          ))}
        </nav>
      </div>

      {/* Bottom Summary: Daily Goal + Study Streak */}
      <div className="p-4 mx-3 mb-3 rounded-xl bg-white/10 border border-[#F5EBD0]/15 space-y-3">
        <div>
          <div className="flex items-center justify-between text-xs mb-1.5">
            <span className="text-[#F5EBD0]/80 font-medium">Daily Study Goal</span>
            <span className="font-mono tabular-nums text-[#F5EBD0] font-semibold">
              {todayHours.toFixed(1)} / {dailyGoalHours.toFixed(1)}h
            </span>
          </div>
          <div className="h-1.5 w-full bg-black/25 rounded-full overflow-hidden">
            <div
              className="h-full bg-[#5BB396] transition-all duration-300 rounded-full"
              style={{ width: `${goalPct}%` }}
            />
          </div>
        </div>

        <div className="flex items-center justify-between pt-2 border-t border-[#F5EBD0]/15 text-xs">
          <span className="flex items-center gap-1.5 text-[#F5EBD0]/80 font-medium">
            <Flame className="h-4 w-4 text-[#F5EBD0]" />
            Study Streak
          </span>
          <span className="font-mono tabular-nums font-semibold text-[#F5EBD0]">
            {streak} {streak === 1 ? 'day' : 'days'}
          </span>
        </div>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop Floating Glass Sidebar */}
      <aside className="hidden lg:block w-68 shrink-0 no-print h-screen sticky top-0 p-3 pr-0">
        {content}
      </aside>

      {/* Mobile Drawer Overlay */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden no-print p-3">
          <div
            className="fixed inset-0 bg-[#1F1215]/50 backdrop-blur-[2px]"
            onClick={onCloseMobile}
            aria-hidden="true"
          />
          <div className="relative h-full w-72 max-w-[85vw] z-10">{content}</div>
        </div>
      )}
    </>
  );
}
