import React, { useEffect, useState } from 'react';
import {
  ArrowLeftRight,
  BookOpen,
  Bot,
  Calendar,
  CalendarDays,
  Check,
  Clock,
  Compass,
  Flame,
  Globe,
  KeyRound,
  LogIn,
  LogOut,
  Mail,
  Sparkles,
  Timer,
  User as UserIcon,
  X,
} from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { useLanguage } from '../contexts/LanguageContext';
import { useLicense } from '../contexts/LicenseContext';
import { LanguageCode } from '../i18n/translations';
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
  onOpenContact?: () => void;
}

export function Sidebar({
  activeSection,
  onSelectSection,
  mobileOpen,
  onCloseMobile,
  todayHours,
  dailyGoalHours,
  streak,
  onOpenContact,
}: SidebarProps) {
  const {
    user,
    signingIn,
    staySignedIn,
    setStaySignedIn,
    signInWithGoogle,
    switchAccount,
    logOut,
  } = useAuth();
  const { language, setLanguage, languages, t } = useLanguage();
  const { license, manageLicense } = useLicense();
  const [avatarFailed, setAvatarFailed] = useState(false);
  useEffect(() => {
    setAvatarFailed(false);
  }, [user?.photoURL]);
  const goalPct = Math.min(100, Math.round((todayHours / Math.max(0.5, dailyGoalHours)) * 100));

  const translatedNavGroups: {
    heading: string;
    items: { id: NavSection; label: string; icon: React.ComponentType<{ className?: string }> }[];
  }[] = [
    {
      heading: t.navGroups.schedule,
      items: [
        { id: 'daily', label: t.sections.daily.nav, icon: Clock },
        { id: 'weekly', label: t.sections.weekly.nav, icon: CalendarDays },
        { id: 'monthly', label: t.sections.monthly.nav, icon: Calendar },
      ],
    },
    {
      heading: t.navGroups.focusEnergy,
      items: [
        { id: 'sessions', label: t.sections.sessions.nav, icon: Timer },
        { id: 'wellness', label: t.sections.wellness.nav, icon: Compass },
      ],
    },
    {
      heading: t.navGroups.academics,
      items: [{ id: 'academics', label: t.sections.academics.nav, icon: BookOpen }],
    },
    {
      heading: t.navGroups.reviewMastery,
      items: [{ id: 'review', label: t.sections.review.nav, icon: Sparkles }],
    },
    {
      heading: t.navGroups.assistant,
      items: [{ id: 'ai', label: t.sections.ai.nav, icon: Bot }],
    },
  ];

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
            aria-label={t.sidebar.closeNav}
          >
            <X className="h-4 w-4" />
          </BubbleIconButton>
        </div>
      </div>

      {/* Scrollable Navigation + Bottom Summary */}
      <div className="flex-1 min-h-0 overflow-y-auto overscroll-contain flex flex-col justify-between">
        {/* Navigation Groups */}
        <nav className="px-3 py-5 space-y-5" aria-label="Primary Workspace">
          {translatedNavGroups.map((group) => (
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

        {/* Bottom Summary: Daily Goal + Study Streak + Account + Language + Contact */}
        <div className="mx-3 mb-3 space-y-2.5 shrink-0">
        <div className="p-4 rounded-xl bg-white/10 border border-[#F5EBD0]/15 space-y-3">
          <div>
            <div className="flex items-center justify-between text-xs mb-1.5">
              <span className="text-[#F5EBD0]/80 font-medium">{t.sidebar.dailyStudyGoal}</span>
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
              {t.sidebar.studyStreak}
            </span>
            <span className="font-mono tabular-nums font-semibold text-[#F5EBD0]">
              {streak} {streak === 1 ? t.sidebar.daySingular : t.sidebar.dayPlural}
            </span>
          </div>
        </div>

        <div className="p-3 rounded-xl bg-white/10 border border-[#F5EBD0]/15">
          {user ? (
            <div className="space-y-2.5">
              <div className="flex items-center gap-2.5 min-w-0">
                {user.photoURL && !avatarFailed ? (
                  <img
                    src={user.photoURL}
                    alt={user.displayName || 'Account avatar'}
                    referrerPolicy="no-referrer"
                    onError={() => setAvatarFailed(true)}
                    className="h-8 w-8 rounded-full object-cover border border-[#F5EBD0]/30 shrink-0"
                  />
                ) : (
                  <div className="h-8 w-8 rounded-full bg-[#F5EBD0]/20 flex items-center justify-center shrink-0">
                    <UserIcon className="h-4 w-4 text-[#F5EBD0]" />
                  </div>
                )}
                <div className="min-w-0">
                  <div className="text-xs font-semibold text-[#F5EBD0] truncate">
                    {user.displayName || t.sidebar.signedInFallback}
                  </div>
                  <div className="text-[11px] text-[#F5EBD0]/65 truncate">
                    {user.email}
                  </div>
                </div>
              </div>
              <label className="flex items-center justify-between gap-2 px-1 py-1 text-[11px] text-[#F5EBD0]/80 cursor-pointer">
                <span>{t.sidebar.staySignedIn}</span>
                <button
                  type="button"
                  role="switch"
                  aria-checked={staySignedIn}
                  onClick={() => void setStaySignedIn(!staySignedIn)}
                  className={`inline-flex items-center gap-1 rounded-md px-2 py-0.5 text-[10px] font-semibold transition-colors ${
                    staySignedIn
                      ? 'bg-[#5BB396]/25 text-[#A7E6D1] border border-[#5BB396]/40'
                      : 'bg-black/25 text-[#F5EBD0]/60 border border-[#F5EBD0]/15'
                  }`}
                >
                  {staySignedIn && <Check className="h-3 w-3" />}
                  {staySignedIn ? t.sidebar.on : t.sidebar.off}
                </button>
              </label>
              <div className="grid grid-cols-2 gap-1.5">
                <BubbleButton
                  tone="sand"
                  size="xs"
                  radius={12}
                  disabled={signingIn}
                  onClick={() => void switchAccount()}
                  className="w-full text-[11px] font-semibold"
                >
                  <ArrowLeftRight className="h-3 w-3 shrink-0" />
                  <span className="truncate">{signingIn ? '...' : t.sidebar.switchShort}</span>
                </BubbleButton>
                <BubbleButton
                  tone="wine-glass"
                  size="xs"
                  radius={12}
                  onClick={() => void logOut()}
                  className="w-full text-[11px] font-medium"
                >
                  <LogOut className="h-3 w-3 shrink-0" />
                  <span className="truncate">{t.sidebar.signOut}</span>
                </BubbleButton>
              </div>
            </div>
          ) : (
            <div className="space-y-2">
              <p className="text-[11px] text-[#F5EBD0]/75 leading-snug">
                {t.sidebar.signInPrompt}
              </p>
              <label className="flex items-center justify-between gap-2 text-[11px] text-[#F5EBD0]/80 cursor-pointer">
                <span>{t.sidebar.keepMeSignedIn}</span>
                <input
                  type="checkbox"
                  checked={staySignedIn}
                  onChange={(e) => void setStaySignedIn(e.target.checked)}
                  className="h-3.5 w-3.5 rounded accent-[#5BB396]"
                />
              </label>
              <BubbleButton
                tone="sand"
                size="xs"
                radius={12}
                disabled={signingIn}
                onClick={() => void signInWithGoogle()}
                className="w-full text-xs font-semibold"
              >
                <LogIn className="h-3.5 w-3.5" />
                {signingIn ? t.sidebar.signingIn : t.sidebar.signInGoogle}
              </BubbleButton>
            </div>
          )}
        </div>

        {/* Language Switcher */}
        <div className="px-3 py-2 rounded-xl bg-white/10 border border-[#F5EBD0]/15 flex items-center justify-between gap-2">
          <label
            htmlFor="sidebar-language-select"
            className="inline-flex items-center gap-1.5 text-[11px] font-medium text-[#F5EBD0]/80 shrink-0"
          >
            <Globe className="h-3.5 w-3.5 text-[#F5EBD0]/75" />
            <span>{t.sidebar.languageLabel}</span>
          </label>
          <select
            id="sidebar-language-select"
            value={language}
            onChange={(e) => setLanguage(e.target.value as LanguageCode)}
            aria-label={t.sidebar.languageLabel}
            className="min-w-0 max-w-[130px] rounded-lg bg-[#2B040E]/80 border border-[#F5EBD0]/25 px-2 py-1 text-[11px] font-medium text-[#F5EBD0] focus:outline-none focus:ring-1 focus:ring-[#F5EBD0]/50 cursor-pointer"
          >
            {languages.map((lang) => (
              <option key={lang.code} value={lang.code} className="bg-[#2B040E] text-[#F5EBD0]">
                {lang.nativeLabel}
              </option>
            ))}
          </select>
        </div>

        <BubbleButton
          tone="wine-glass"
          size="xs"
          radius={12}
          onClick={() => {
            onCloseMobile();
            manageLicense();
          }}
          className="w-full text-xs font-medium"
          title={license?.planName ? `Active plan: ${license.planName}` : undefined}
        >
          <KeyRound className="h-3.5 w-3.5 shrink-0 text-[#F5EBD0]/80" />
          <span className="truncate">Manage / Switch License</span>
        </BubbleButton>

        {onOpenContact && (
          <BubbleButton
            tone="wine-glass"
            size="xs"
            radius={12}
            onClick={() => {
              onCloseMobile();
              onOpenContact();
            }}
            className="w-full text-xs font-medium"
          >
            <Mail className="h-3.5 w-3.5 shrink-0 text-[#F5EBD0]/80" />
            <span className="truncate">{t.sidebar.contactSupport}</span>
          </BubbleButton>
        )}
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
