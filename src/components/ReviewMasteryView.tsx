import React, { useEffect, useRef, useState } from 'react';
import {
  Award,
  Brain,
  Check,
  ChevronRight,
  Info,
  Plus,
  Quote,
  RefreshCw,
  Target,
  Trash2,
} from 'lucide-react';
import { useLanguage } from '../contexts/LanguageContext';
import { PlannerStore } from '../hooks/usePlannerStore';
import { BubbleButton } from './BubbleButton';
import { formatReadableDate, getMondayOfWeek, todayKey } from '../utils/dates';

interface ReviewMasteryViewProps {
  store: PlannerStore;
  selectedDate: string;
}

const STUDY_TECHNIQUES = [
  {
    name: 'Active Recall',
    cadence: 'Every study block',
    description:
      'Close notes and write or speak everything you remember about a concept before checking accuracy.',
    howTo: 'Use blank paper or flashcards after 20 minutes of reading.',
  },
  {
    name: 'Spaced Repetition (1-3-7-21)',
    cadence: 'Day 1, 3, 7, 21',
    description:
      'Review material right before the forgetting curve drops sharply to lock concepts into long-term memory.',
    howTo: 'Use the scheduler above to auto-create 4 spaced review tasks for any topic.',
  },
  {
    name: 'Feynman Technique',
    cadence: 'Weekly per hard topic',
    description:
      'Explain a technical idea in plain, jargon-free language as if teaching a beginner to expose hidden gaps.',
    howTo: 'Write a 4-sentence explanation; revisit source material wherever you hesitate.',
  },
  {
    name: 'Interleaving',
    cadence: 'Problem sets',
    description:
      'Mix problem types within a study block instead of repeating 20 identical questions back-to-back.',
    howTo: 'Alternate between 3 different chapter problem styles.',
  },
  {
    name: 'Blurting Method',
    cadence: 'Exam prep',
    description:
      'Set a 10-minute timer, write everything you know about a syllabus heading, then fill gaps in a second color.',
    howTo: 'Ideal 3–7 days prior to midterms and finals.',
  },
  {
    name: 'Time-Boxing + Breaks',
    cadence: 'Daily schedule',
    description:
      'Assign every task a concrete start hour and end boundary paired with planned screen-free recovery.',
    howTo: 'Pair 50m deep work with 10m sunlight or mobility breaks.',
  },
];

export function ReviewMasteryView({ store, selectedDate }: ReviewMasteryViewProps) {
  const { t } = useLanguage();
  const { subjects, goals, wins, quotes, weeklyReviews } = store.state;
  const monday = getMondayOfWeek(selectedDate);
  const today = todayKey();

  const existingReview = weeklyReviews[monday] || {
    weekKey: monday,
    wentWell: '',
    toImprove: '',
    nextWeekFocus: '',
  };

  const [goalScope, setGoalScope] = useState<'Semester' | 'Weekly'>('Weekly');
  const [goalTitle, setGoalTitle] = useState('');
  const [winText, setWinText] = useState('');
  const [winCat, setWinCat] = useState('Milestone');
  const [quoteIndex, setQuoteIndex] = useState(0);
  const [newQuoteText, setNewQuoteText] = useState('');
  const [newQuoteAuthor, setNewQuoteAuthor] = useState('');
  const [srTopic, setSrTopic] = useState('');
  const [srSubject, setSrSubject] = useState(subjects[0]?.id || '');
  const [srLastTopic, setSrLastTopic] = useState<string | null>(null);
  const srTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (srTimerRef.current !== null) {
        window.clearTimeout(srTimerRef.current);
      }
    };
  }, []);

  useEffect(() => {
    if (!subjects.some((s) => s.id === srSubject)) {
      setSrSubject(subjects[0]?.id || '');
    }
  }, [subjects, srSubject]);

  const activeQuote = quotes[quoteIndex % Math.max(1, quotes.length)];

  const handleAddGoal = (e: React.FormEvent) => {
    e.preventDefault();
    if (!goalTitle.trim()) return;
    store.addGoal({
      scope: goalScope,
      title: goalTitle.trim(),
      weekKey: goalScope === 'Weekly' ? monday : undefined,
      progress: 0,
      completed: false,
    });
    setGoalTitle('');
  };

  const handleAddWin = (e: React.FormEvent) => {
    e.preventDefault();
    if (!winText.trim()) return;
    store.addWin({
      date: today,
      text: winText.trim(),
      category: winCat,
    });
    setWinText('');
  };

  const handleAddQuote = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newQuoteText.trim()) return;
    store.addQuote({
      text: newQuoteText.trim(),
      author: newQuoteAuthor.trim() || 'Personal Note',
    });
    setNewQuoteText('');
    setNewQuoteAuthor('');
    setQuoteIndex(quotes.length);
  };

  const handleScheduleSpacedRep = (e: React.FormEvent) => {
    e.preventDefault();
    if (!srTopic.trim()) return;
    const topic = srTopic.trim();
    store.scheduleSpacedRepetition(topic, srSubject || subjects[0]?.id || '', today);
    setSrTopic('');
    setSrLastTopic(topic);
    if (srTimerRef.current !== null) {
      window.clearTimeout(srTimerRef.current);
    }
    srTimerRef.current = window.setTimeout(() => setSrLastTopic(null), 5000);
  };

  const semesterGoals = goals.filter((g) => g.scope === 'Semester');
  const weeklyGoals = goals.filter((g) => g.scope === 'Weekly');

  return (
    <div className="space-y-6">
      {/* Goals: Semester + Weekly */}
      <section className="glass-board rounded-2xl p-6 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <Target className="h-5 w-5 text-[#7F011F]" />
            <div>
              <h3 className="font-display text-base font-semibold text-[#1F1215]">
                Semester & Weekly Goals
              </h3>
              <p className="text-xs text-[#1F1215]/60">
                Anchor weekly tasks to your long-term semester outcomes.
              </p>
            </div>
          </div>

          <form onSubmit={handleAddGoal} className="flex flex-wrap gap-2">
            <select
              value={goalScope}
              onChange={(e) => setGoalScope(e.target.value as 'Semester' | 'Weekly')}
              className="px-2.5 py-2 text-xs bg-white/80 border border-[#7F011F]/15 rounded-xl"
            >
              <option value="Weekly">Weekly Goal</option>
              <option value="Semester">Semester Goal</option>
            </select>
            <input
              type="text"
              value={goalTitle}
              onChange={(e) => setGoalTitle(e.target.value)}
              placeholder="Add goal..."
              className="min-w-[220px] px-3 py-2 text-xs bg-white/80 border border-[#7F011F]/15 rounded-xl"
            />
            <BubbleButton
              type="submit"
              tone="wine"
              size="sm"
              className="text-xs font-semibold"
            >
              <Plus className="h-3.5 w-3.5" />
              Add Goal
            </BubbleButton>
          </form>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 pt-2">
          <div className="space-y-3">
            <h4 className="text-xs font-semibold text-[#7F011F] uppercase tracking-wider">
              Semester Goals ({semesterGoals.length})
            </h4>
            <ul className="divide-y divide-[#7F011F]/10 glass-subcard rounded-xl px-4">
              {semesterGoals.length === 0 ? (
                <li className="py-4 text-xs text-[#1F1215]/45">No semester goals added yet.</li>
              ) : (
                semesterGoals.map((g) => (
                  <li key={g.id} className="py-3 space-y-2">
                    <div className="flex items-start justify-between gap-2 text-xs">
                      <label className="flex items-start gap-2 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={g.completed}
                          onChange={() => store.toggleGoal(g.id)}
                          className="mt-0.5 h-4 w-4 rounded accent-[#2D5F4E]"
                        />
                        <span className={g.completed ? 'line-through text-[#1F1215]/45' : 'font-medium text-[#1F1215]'}>
                          {g.title}
                        </span>
                      </label>
                      <button
                        type="button"
                        onClick={() => store.deleteGoal(g.id)}
                        className="text-[#1F1215]/40 hover:text-[#7F011F]"
                        aria-label="Delete goal"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                    <div className="flex items-center gap-3">
                      <input
                        type="range"
                        min={0}
                        max={100}
                        step={5}
                        value={g.progress}
                        onChange={(e) => store.updateGoalProgress(g.id, Number(e.target.value))}
                        className="flex-1 accent-[#7F011F]"
                      />
                      <span className="font-mono text-xs tabular-nums text-[#2D5F4E] font-semibold w-10 text-right">
                        {g.progress}%
                      </span>
                    </div>
                  </li>
                ))
              )}
            </ul>
          </div>

          <div className="space-y-3">
            <h4 className="text-xs font-semibold text-[#2D5F4E] uppercase tracking-wider">
              Weekly Goals ({weeklyGoals.length})
            </h4>
            <ul className="divide-y divide-[#7F011F]/10 glass-subcard rounded-xl px-4">
              {weeklyGoals.length === 0 ? (
                <li className="py-4 text-xs text-[#1F1215]/45">No weekly goals added yet.</li>
              ) : (
                weeklyGoals.map((g) => (
                  <li key={g.id} className="py-3 space-y-2">
                    <div className="flex items-start justify-between gap-2 text-xs">
                      <label className="flex items-start gap-2 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={g.completed}
                          onChange={() => store.toggleGoal(g.id)}
                          className="mt-0.5 h-4 w-4 rounded accent-[#2D5F4E]"
                        />
                        <span className={g.completed ? 'line-through text-[#1F1215]/45' : 'font-medium text-[#1F1215]'}>
                          {g.title}
                        </span>
                      </label>
                      <button
                        type="button"
                        onClick={() => store.deleteGoal(g.id)}
                        className="text-[#1F1215]/40 hover:text-[#7F011F]"
                        aria-label="Delete goal"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                    <div className="flex items-center gap-3">
                      <input
                        type="range"
                        min={0}
                        max={100}
                        step={5}
                        value={g.progress}
                        onChange={(e) => store.updateGoalProgress(g.id, Number(e.target.value))}
                        className="flex-1 accent-[#2D5F4E]"
                      />
                      <span className="font-mono text-xs tabular-nums text-[#2D5F4E] font-semibold w-10 text-right">
                        {g.progress}%
                      </span>
                    </div>
                  </li>
                ))
              )}
            </ul>
          </div>
        </div>
      </section>

      {/* Weekly Review + Quotes & Wins */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        <section className="xl:col-span-7 glass-board rounded-2xl p-6 space-y-4">
          <div>
            <h3 className="font-display text-base font-semibold text-[#1F1215]">
              Weekly Review · Week of {formatReadableDate(monday)}
            </h3>
            <p className="text-xs text-[#1F1215]/60">
              Reflect on execution quality every Sunday to refine next week&apos;s time blocks.
            </p>
          </div>

          <div className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-[#2D5F4E] mb-1.5">
                What went well this week
              </label>
              <textarea
                rows={3}
                value={existingReview.wentWell}
                onChange={(e) =>
                  store.saveWeeklyReview({ ...existingReview, wentWell: e.target.value })
                }
                placeholder="Wins, effective study blocks, strong focus habits..."
                className="w-full px-3 py-2 text-xs bg-white/80 border border-[#7F011F]/15 rounded-xl focus:outline-none focus:border-[#2D5F4E]"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#7F011F] mb-1.5">
                What to improve next week
              </label>
              <textarea
                rows={3}
                value={existingReview.toImprove}
                onChange={(e) =>
                  store.saveWeeklyReview({ ...existingReview, toImprove: e.target.value })
                }
                placeholder="Time estimation gaps, energy slumps, distractions..."
                className="w-full px-3 py-2 text-xs bg-white/80 border border-[#7F011F]/15 rounded-xl focus:outline-none focus:border-[#7F011F]"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#1F1215]/75 mb-1.5">
                Primary focus for next week
              </label>
              <input
                type="text"
                value={existingReview.nextWeekFocus}
                onChange={(e) =>
                  store.saveWeeklyReview({ ...existingReview, nextWeekFocus: e.target.value })
                }
                placeholder="Top exam or assignment milestone..."
                className="w-full px-3 py-2 text-xs bg-white/80 border border-[#7F011F]/15 rounded-xl focus:outline-none focus:border-[#7F011F]"
              />
            </div>
          </div>
        </section>

        <div className="xl:col-span-5 space-y-6">
          <section className="glass-wine-hero rounded-2xl p-5 space-y-4">
            <div className="flex items-center justify-between">
              <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#F5EBD0]">
                <Quote className="h-4 w-4 text-[#F5EBD0]" />
                Study Focus Quote
              </span>
              <BubbleButton
                tone="wine-glass"
                size="xs"
                onClick={() => setQuoteIndex((i) => i + 1)}
                className="text-xs font-medium"
              >
                <RefreshCw className="h-3.5 w-3.5" />
                Next
              </BubbleButton>
            </div>

            {activeQuote && (
              <blockquote className="space-y-1.5 py-2">
                <p className="font-display text-base font-medium text-[#F5EBD0] leading-relaxed">
                  &ldquo;{activeQuote.text}&rdquo;
                </p>
                <footer className="text-xs text-[#F5EBD0]/70">— {activeQuote.author}</footer>
              </blockquote>
            )}

            <form onSubmit={handleAddQuote} className="pt-3 border-t border-[#F5EBD0]/15 flex gap-2">
              <input
                type="text"
                value={newQuoteText}
                onChange={(e) => setNewQuoteText(e.target.value)}
                placeholder="Add personal quote..."
                className="flex-1 px-2.5 py-1.5 text-xs bg-white/10 border border-[#F5EBD0]/20 text-[#F5EBD0] placeholder:text-[#F5EBD0]/50 rounded-xl"
              />
              <input
                type="text"
                value={newQuoteAuthor}
                onChange={(e) => setNewQuoteAuthor(e.target.value)}
                placeholder="Author"
                className="w-24 px-2.5 py-1.5 text-xs bg-white/10 border border-[#F5EBD0]/20 text-[#F5EBD0] placeholder:text-[#F5EBD0]/50 rounded-xl"
              />
              <BubbleButton
                type="submit"
                tone="sand"
                size="xs"
                className="text-xs font-semibold"
              >
                Save
              </BubbleButton>
            </form>
          </section>

          <section className="glass-board rounded-2xl p-5 space-y-4">
            <div className="flex items-center gap-2">
              <Award className="h-4 w-4 text-[#2D5F4E]" />
              <h3 className="font-display text-base font-semibold text-[#1F1215]">
                Daily & Academic Wins
              </h3>
            </div>

            <form onSubmit={handleAddWin} className="flex gap-2">
              <input
                type="text"
                value={winText}
                onChange={(e) => setWinText(e.target.value)}
                placeholder="Record a win (finished tough proof, stayed focused)..."
                className="flex-1 px-3 py-2 text-xs bg-white/80 border border-[#7F011F]/15 rounded-xl"
              />
              <select
                value={winCat}
                onChange={(e) => setWinCat(e.target.value)}
                className="px-2 py-2 text-xs bg-white/80 border border-[#7F011F]/15 rounded-xl"
              >
                <option value="Milestone">Milestone</option>
                <option value="Focus Habit">Habit</option>
                <option value="Grade">Grade</option>
              </select>
              <BubbleButton
                type="submit"
                tone="sage"
                size="sm"
                className="text-xs font-semibold"
              >
                Add
              </BubbleButton>
            </form>

            <ul className="divide-y divide-[#7F011F]/10 max-h-[220px] overflow-y-auto">
              {wins.map((w) => (
                <li key={w.id} className="py-2.5 flex items-start justify-between gap-2 text-xs">
                  <div>
                    <div className="text-[#1F1215] font-medium">{w.text}</div>
                    <div className="text-[#2D5F4E]">
                      {w.category} · {formatReadableDate(w.date)}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => store.deleteWin(w.id)}
                    className="p-1 text-[#1F1215]/40 hover:text-[#7F011F]"
                    aria-label="Delete win"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </li>
              ))}
            </ul>
          </section>
        </div>
      </div>

      {/* Study Techniques Hub + Spaced Repetition Scheduler */}
      <section className="glass-board rounded-2xl p-6 space-y-5">
        <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[#7F011F]/10 pb-4">
          <div className="flex items-start gap-2.5 max-w-md">
            <Brain className="h-5 w-5 text-[#7F011F] mt-0.5 shrink-0" />
            <div>
              <h3 className="font-display text-base font-semibold text-[#1F1215]">
                Evidence-Based Study Techniques
              </h3>
              <p className="text-xs text-[#1F1215]/65">
                Auto-schedule spaced reviews into your planner, then pick a technique below for each study block.
              </p>
            </div>
          </div>

          <form onSubmit={handleScheduleSpacedRep} className="flex flex-wrap items-end gap-2.5">
            <div>
              <label className="block text-[11px] font-medium text-[#1F1215]/70 mb-1">
                Topic to review
              </label>
              <input
                type="text"
                value={srTopic}
                onChange={(e) => setSrTopic(e.target.value)}
                placeholder="e.g., Organic Mechanisms..."
                className="min-w-[200px] px-3 py-2 text-xs bg-white/80 border border-[#7F011F]/15 rounded-xl"
              />
            </div>
            <div>
              <label className="block text-[11px] font-medium text-[#1F1215]/70 mb-1">
                Subject
              </label>
              <select
                value={srSubject}
                onChange={(e) => setSrSubject(e.target.value)}
                className="px-2.5 py-2 text-xs bg-white/80 border border-[#7F011F]/15 rounded-xl"
                aria-label="Spaced review subject"
              >
                {subjects.length === 0 ? (
                  <option value="">{t.examples.generalSubject}</option>
                ) : (
                  subjects.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.code}
                    </option>
                  ))
                )}
              </select>
            </div>
            <BubbleButton
              type="submit"
              tone="wine"
              size="sm"
              className="text-xs font-semibold shrink-0"
            >
              {srLastTopic ? <Check className="h-3.5 w-3.5" /> : <ChevronRight className="h-3.5 w-3.5" />}
              {srLastTopic ? '4 Reviews Added' : 'Schedule Spaced Reviews'}
            </BubbleButton>
          </form>
        </div>

        {srLastTopic && (
          <div className="rounded-xl border border-[#2D5F4E]/30 bg-[#2D5F4E]/10 px-4 py-2.5 text-xs text-[#2D5F4E] font-medium flex items-center gap-2">
            <Check className="h-4 w-4 shrink-0" />
            <span>
              Scheduled 4 review tasks for <strong>{srLastTopic}</strong> on Days +1, +3, +7, and +21 — view them in your Daily, Weekly, or Monthly Planner.
            </span>
          </div>
        )}

        {/* How to use this section */}
        <div className="glass-subcard rounded-xl p-4 space-y-3">
          <div className="flex items-center gap-2 text-xs font-semibold text-[#7F011F]">
            <Info className="h-4 w-4 shrink-0" />
            <span>How to use this section</span>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
            <div className="flex items-start gap-2.5">
              <span className="h-5 w-5 rounded-full bg-[#7F011F] text-[#F5EBD0] font-mono text-[11px] font-bold flex items-center justify-center shrink-0 mt-0.5">
                1
              </span>
              <p className="text-[#1F1215]/75 leading-relaxed">
                <strong className="text-[#1F1215]">Enter a topic &amp; subject above</strong> right after you finish learning new material in class or reading.
              </p>
            </div>
            <div className="flex items-start gap-2.5">
              <span className="h-5 w-5 rounded-full bg-[#7F011F] text-[#F5EBD0] font-mono text-[11px] font-bold flex items-center justify-center shrink-0 mt-0.5">
                2
              </span>
              <p className="text-[#1F1215]/75 leading-relaxed">
                <strong className="text-[#1F1215]">Click Schedule Spaced Reviews</strong> to auto-create four 25-minute tasks (+1, +3, +7, and +21 days out) in your{' '}
                <span className="text-[#2D5F4E] font-medium">Daily, Weekly &amp; Monthly Planners</span>.
              </p>
            </div>
            <div className="flex items-start gap-2.5">
              <span className="h-5 w-5 rounded-full bg-[#7F011F] text-[#F5EBD0] font-mono text-[11px] font-bold flex items-center justify-center shrink-0 mt-0.5">
                3
              </span>
              <p className="text-[#1F1215]/75 leading-relaxed">
                <strong className="text-[#1F1215]">Use the 6 technique cards below</strong> as your playbook—pair your review blocks with Active Recall, Feynman, or Blurting instead of passive rereading.
              </p>
            </div>
          </div>
        </div>

        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <h4 className="text-xs font-semibold uppercase tracking-wider text-[#1F1215]/60">
              Study Playbook · Pick a method for each session
            </h4>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {STUDY_TECHNIQUES.map((tech) => (
              <div
                key={tech.name}
                className="p-4 glass-subcard rounded-xl space-y-2"
              >
                <div className="flex items-center justify-between gap-2">
                  <h4 className="font-display text-sm font-semibold text-[#1F1215]">
                    {tech.name}
                  </h4>
                  <span className="text-[11px] font-mono text-[#7F011F] font-medium shrink-0">{tech.cadence}</span>
                </div>
                <p className="text-xs text-[#1F1215]/70 leading-relaxed">{tech.description}</p>
                <div className="pt-1.5 text-[11px] text-[#2D5F4E] font-medium border-t border-[#7F011F]/10">
                  Action: {tech.howTo}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
