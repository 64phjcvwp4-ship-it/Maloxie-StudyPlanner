import React from 'react';
import {
  BookOpen,
  Bot,
  Calendar,
  CalendarDays,
  Clock,
  Compass,
  Flame,
  LogIn,
  LogOut,
  Sparkles,
  Timer,
  User as UserIcon,
  X,
} from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { NavSection } from '../types/planner';
import { BubbleButton, BubbleIconButton } from './BubbleButton';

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
  {
    heading: 'Assistant',
    items: [{ id: 'ai', label: 'Maloxie AI', icon: Bot }],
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
  const { user, signingIn, signInWithGoogle, logOut } = useAuth();
  const goalPct = Math.min(100, Math.round((todayHours / Math.max(0.5, dailyGoalHours)) * 100));

  const content = (
    <div className="flex h-full flex-col glass-sidebar rounded-2xl text-[#F5EBD0] overflow-hidden">
      {/* Brand Header */}
      <div className="flex items-center justify-between px-5 py-4 border-b border-[#F5EBD0]/15 shrink-0">
        <div className="flex items-center gap-3">
          <img
            src="/assets/maloxie-logo.png"
            alt="Maloxie logo"
            className="h-7 w-auto object-contain shrink-0 brightness-0 invert opacity-95"
          />
          <span className="font-display text-lg font-bold tracking-tight text-[#F5EBD0] whitespace-nowrap">
            Maloxie
          </span>
        </div>
        <div className="lg:hidden shrink-0">
          <BubbleIconButton
            tone="wine-glass"
            size="sm"
            onClick={onCloseMobile}
            className="-mr-1"
            aria-label="Close navigation"
          >
            <X className="h-4 w-4" />
          </BubbleIconButton>
        </div>
      </div>

      {/* Scrollable Navigation + Bottom Summary */}
      <div className="flex-1 min-h-0 overflow-y-auto overscroll-contain flex flex-col justify-between">
        {/* Navigation Groups */}
        <nav className="px-3 py-5 space-y-5" aria-label="Primary Workspace">
          {NAV_GROUPS.map((group) => (
            <div key={group.heading}>
              <div className="px-3 mb-2 text-[11px] font-medium text-[#F5EBD0]/50">
                {group.heading}
              </div>
              <ul className="space-y-1.5">
                {group.items.map((item) => {
                  const Icon = item.icon;
                  const active = activeSection === item.id;
                  return (
                    <li key={item.id}>
                      <BubbleButton
                        tone={active ? 'sand' : 'wine-glass'}
                        size="sm"
                        radius={14}
                        onClick={() => {
                          onSelectSection(item.id);
                          onCloseMobile();
                        }}
                        className={`w-full text-sm transition-opacity ${
                          active ? 'font-semibold' : 'font-medium opacity-90 hover:opacity-100'
                        }`}
                      >
                        <Icon
                          className={`h-4 w-4 shrink-0 ${
                            active ? 'text-[#7F011F]' : 'text-[#F5EBD0]/75'
                          }`}
                        />
                        <span className="truncate">{item.label}</span>
                      </BubbleButton>
                    </li>
                  );
                })}
              </ul>
            </div>
          ))}
        </nav>

        {/* Bottom Summary: Daily Goal + Study Streak + Account */}
        <div className="mx-3 mb-3 space-y-2.5 shrink-0">
        <div className="p-4 rounded-xl bg-white/10 border border-[#F5EBD0]/15 space-y-3">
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

        <div className="p-3 rounded-xl bg-white/10 border border-[#F5EBD0]/15">
          {user ? (
            <div className="space-y-2.5">
              <div className="flex items-center gap-2.5 min-w-0">
                {user.photoURL ? (
                  <img
                    src={user.photoURL}
                    alt={user.displayName || 'Account avatar'}
                    referrerPolicy="no-referrer"
                    className="h-8 w-8 rounded-full object-cover border border-[#F5EBD0]/30 shrink-0"
                  />
                ) : (
                  <div className="h-8 w-8 rounded-full bg-[#F5EBD0]/20 flex items-center justify-center shrink-0">
                    <UserIcon className="h-4 w-4 text-[#F5EBD0]" />
                  </div>
                )}
                <div className="min-w-0">
                  <div className="text-xs font-semibold text-[#F5EBD0] truncate">
                    {user.displayName || 'Signed In'}
                  </div>
                  <div className="text-[11px] text-[#F5EBD0]/65 truncate">
                    {user.email}
                  </div>
                </div>
              </div>
              <BubbleButton
                tone="wine-glass"
                size="xs"
                radius={12}
                onClick={() => void logOut()}
                className="w-full text-xs font-medium"
              >
                <LogOut className="h-3.5 w-3.5" />
                Sign Out
              </BubbleButton>
            </div>
          ) : (
            <div className="space-y-2">
              <p className="text-[11px] text-[#F5EBD0]/75 leading-snug">
                Sign in with Google to save and sync your planner across devices.
              </p>
              <BubbleButton
                tone="sand"
                size="xs"
                radius={12}
                disabled={signingIn}
                onClick={() => void signInWithGoogle()}
                className="w-full text-xs font-semibold"
              >
                <LogIn className="h-3.5 w-3.5" />
                {signingIn ? 'Signing in...' : 'Sign in with Google'}
              </BubbleButton>
            </div>
          )}
        </div>
        </div>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop Floating Glass Sidebar */}
      <aside className="hidden lg:block w-68 shrink-0 no-print h-[100dvh] sticky top-0 p-3 pr-0">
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
