import React, { useEffect, useRef, useState } from 'react';
import { ArrowUpRight, RotateCcw, Send, Sparkles } from 'lucide-react';
import Strands from '@/components/Strands';
import { PlannerStore } from '../hooks/usePlannerStore';
import { NavSection } from '../types/planner';
import { daysUntil } from '../utils/dates';
import {
  AiActionLink,
  generateMaloxieAiResponse,
} from '../utils/maloxieAiEngine';
import { BubbleButton } from './BubbleButton';

interface MaloxieAIViewProps {
  store: PlannerStore;
  selectedDate: string;
  onNavigate: (section: NavSection) => void;
}

interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  text: string;
  highlights?: string[];
  actions?: AiActionLink[];
}

const STARTER_PROMPTS = [
  'What should I study today?',
  'What assignments are due soon?',
  'When is my next exam?',
  'How are my grades?',
  'Check my focus & streak',
  'Which syllabus topics are left?',
];

export function MaloxieAIView({
  store,
  selectedDate,
  onNavigate,
}: MaloxieAIViewProps) {
  const { subjects, assignments, exams, dailyStudyGoalHours } = store.state;
  const { todayHours, streak } = store.metrics;

  const [messages, setMessages] = useState<ChatMessage[]>(() => {
    const welcome = generateMaloxieAiResponse('overview', store, selectedDate);
    return [
      {
        id: 'welcome',
        role: 'assistant',
        text: welcome.text,
        highlights: welcome.highlights,
        actions: welcome.actions,
      },
    ];
  });
  const [input, setInput] = useState('');
  const [isResponding, setIsResponding] = useState(false);
  const scrollEndRef = useRef<HTMLDivElement>(null);
  const replyTimerRef = useRef<number | null>(null);

  useEffect(() => {
    scrollEndRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' });
  }, [messages, isResponding]);

  useEffect(() => {
    return () => {
      if (replyTimerRef.current !== null) {
        window.clearTimeout(replyTimerRef.current);
      }
    };
  }, []);

  const sendPrompt = (promptText: string) => {
    const trimmed = promptText.trim();
    if (!trimmed || isResponding) return;

    const userMsg: ChatMessage = {
      id: `u-${Date.now()}`,
      role: 'user',
      text: trimmed,
    };

    setMessages((prev) => [...prev, userMsg]);
    setInput('');
    setIsResponding(true);

    replyTimerRef.current = window.setTimeout(() => {
      const reply = generateMaloxieAiResponse(trimmed, store, selectedDate);
      const aiMsg: ChatMessage = {
        id: `a-${Date.now()}`,
        role: 'assistant',
        text: reply.text,
        highlights: reply.highlights,
        actions: reply.actions,
      };
      setMessages((prev) => [...prev, aiMsg]);
      setIsResponding(false);
    }, 340);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    sendPrompt(input);
  };

  const handleResetChat = () => {
    if (replyTimerRef.current !== null) {
      window.clearTimeout(replyTimerRef.current);
    }
    setIsResponding(false);
    const welcome = generateMaloxieAiResponse('overview', store, selectedDate);
    setMessages([
      {
        id: `welcome-${Date.now()}`,
        role: 'assistant',
        text: welcome.text,
        highlights: welcome.highlights,
        actions: welcome.actions,
      },
    ]);
  };

  const openAssignments = assignments.filter(
    (a) => a.status !== 'Submitted' && a.status !== 'Graded'
  ).length;
  const nextExam = exams
    .filter((e) => daysUntil(e.date) >= 0)
    .sort((a, b) => a.date.localeCompare(b.date))[0];

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      {/* Left: Maloxie AI Strands Presence & Quick Prompts */}
      <div className="lg:col-span-5 space-y-5">
        <section className="glass-wine-hero rounded-2xl p-6 space-y-5 text-[#F5EBD0]">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Sparkles className="h-4 w-4 text-[#F5EBD0]" />
              <h2 className="font-display text-lg font-bold text-[#F5EBD0]">
                Maloxie AI
              </h2>
            </div>
            <span className="text-[11px] font-mono text-[#F5EBD0]/75">
              Built-in Study Coach
            </span>
          </div>

          {/* Strands Interactive AI Orb */}
          <div className="relative mx-auto w-56 h-56 sm:w-64 sm:h-64 rounded-full bg-[#090305]/65 border border-[#F5EBD0]/15 shadow-[0_20px_50px_-15px_rgba(0,0,0,0.65)] overflow-hidden">
            <Strands
              colors={[
                '#FF4D6D',
                '#C90830',
                '#FFE5EA',
                '#F5EBD0',
                '#5BB396',
                '#2D5F4E',
                '#4A0011',
              ]}
              count={3}
              speed={isResponding ? 1.45 : 0.9}
              amplitude={isResponding ? 1.2 : 0.95}
              waviness={1.05}
              thickness={1.0}
              glow={1.1}
              intensity={1.1}
              glass={true}
              refraction={1.0}
              dispersion={1.0}
              rim={1.05}
              energy={isResponding ? 0.95 : 0.55}
              listening={isResponding}
              interactive={true}
              clickPulse={true}
              intro={true}
              lightMode={false}
            />
          </div>

          <p className="text-xs text-center text-[#F5EBD0]/80 leading-relaxed">
            {isResponding
              ? 'Analyzing your study schedule and metrics...'
              : 'Tap the orb or ask anything about your tasks, exams, grades, or focus habits.'}
          </p>

          {/* Compact Live Context Grid */}
          <div className="grid grid-cols-2 gap-2.5 pt-1 text-xs">
            <div className="rounded-xl bg-white/10 border border-[#F5EBD0]/15 px-3 py-2.5">
              <div className="text-[11px] text-[#F5EBD0]/65">Today&apos;s Goal</div>
              <div className="font-mono font-bold tabular-nums text-sm text-[#F5EBD0]">
                {todayHours.toFixed(1)} / {dailyStudyGoalHours.toFixed(1)}h
              </div>
            </div>
            <div className="rounded-xl bg-white/10 border border-[#F5EBD0]/15 px-3 py-2.5">
              <div className="text-[11px] text-[#F5EBD0]/65">Study Streak</div>
              <div className="font-mono font-bold tabular-nums text-sm text-[#F5EBD0]">
                {streak} {streak === 1 ? 'day' : 'days'}
              </div>
            </div>
            <div className="rounded-xl bg-white/10 border border-[#F5EBD0]/15 px-3 py-2.5">
              <div className="text-[11px] text-[#F5EBD0]/65">Open Work</div>
              <div className="font-mono font-bold tabular-nums text-sm text-[#F5EBD0]">
                {openAssignments} due · {subjects.length} courses
              </div>
            </div>
            <div className="rounded-xl bg-white/10 border border-[#F5EBD0]/15 px-3 py-2.5">
              <div className="text-[11px] text-[#F5EBD0]/65">Nearest Exam</div>
              <div className="font-mono font-bold tabular-nums text-sm text-[#F5EBD0] truncate">
                {nextExam ? `in ${daysUntil(nextExam.date)}d` : 'None logged'}
              </div>
            </div>
          </div>
        </section>

        {/* Quick Prompts */}
        <section className="glass-board rounded-2xl p-5 space-y-3">
          <h3 className="text-xs font-semibold uppercase tracking-wider text-[#1F1215]/60">
            Quick Study Prompts
          </h3>
          <div className="flex flex-wrap gap-2">
            {STARTER_PROMPTS.map((prompt) => (
              <BubbleButton
                key={prompt}
                tone="glass"
                size="xs"
                onClick={() => sendPrompt(prompt)}
                className="text-xs font-medium text-[#1F1215]"
              >
                {prompt}
              </BubbleButton>
            ))}
          </div>
          <p className="text-[11px] text-[#1F1215]/55 leading-relaxed pt-1">
            Tip: You can also ask me to take action, such as{' '}
            <span className="font-mono text-[#7F011F]">
              &quot;Add task: Review Ch. 4&quot;
            </span>{' '}
            or{' '}
            <span className="font-mono text-[#7F011F]">
              &quot;Schedule spaced review for Recursion&quot;
            </span>
            .
          </p>
        </section>
      </div>

      {/* Right: Interactive Conversation Thread */}
      <section className="lg:col-span-7 glass-board rounded-2xl flex flex-col h-[560px] lg:h-[680px] overflow-hidden">
        <div className="px-5 py-4 border-b border-[#7F011F]/10 flex items-center justify-between gap-3 shrink-0">
          <div>
            <h3 className="font-display text-base font-semibold text-[#1F1215]">
              Study Assistant Chat
            </h3>
            <p className="text-xs text-[#1F1215]/60">
              Instant responses powered directly by your live Maloxie planner data.
            </p>
          </div>
          <BubbleButton
            tone="glass"
            size="xs"
            onClick={handleResetChat}
            className="text-xs font-medium text-[#1F1215] shrink-0"
          >
            <RotateCcw className="h-3.5 w-3.5 text-[#7F011F]" />
            Reset
          </BubbleButton>
        </div>

        <div className="flex-1 min-h-0 overflow-y-auto p-5 space-y-4">
          {messages.map((msg) => (
            <div
              key={msg.id}
              className={`flex flex-col ${
                msg.role === 'user' ? 'items-end' : 'items-start'
              }`}
            >
              <div
                className={`max-w-[90%] sm:max-w-[85%] rounded-2xl px-4 py-3 text-xs sm:text-[13px] leading-relaxed space-y-2.5 ${
                  msg.role === 'user'
                    ? 'bg-[#7F011F] text-[#F5EBD0] rounded-br-sm shadow-sm'
                    : 'glass-subcard text-[#1F1215] rounded-bl-sm'
                }`}
              >
                <p>{msg.text}</p>

                {msg.highlights && msg.highlights.length > 0 && (
                  <ul className="space-y-1.5 pt-1 border-t border-[#7F011F]/10">
                    {msg.highlights.map((item, idx) => (
                      <li
                        key={idx}
                        className="flex items-start gap-2 text-xs text-[#1F1215]/85"
                      >
                        <span className="mt-1.5 h-1.5 w-1.5 rounded-full bg-[#7F011F] shrink-0" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                )}

                {msg.actions && msg.actions.length > 0 && (
                  <div className="flex flex-wrap gap-2 pt-1.5">
                    {msg.actions.map((act) => (
                      <BubbleButton
                        key={act.label}
                        tone="sage"
                        size="xs"
                        onClick={() => {
                          if (act.section) {
                            onNavigate(act.section);
                          } else if (act.suggestedPrompt) {
                            sendPrompt(act.suggestedPrompt);
                          }
                        }}
                        className="text-[11px] font-semibold"
                      >
                        {act.label}
                        {act.section && <ArrowUpRight className="h-3 w-3" />}
                      </BubbleButton>
                    ))}
                  </div>
                )}
              </div>
            </div>
          ))}

          {isResponding && (
            <div className="flex items-start">
              <div className="glass-subcard rounded-2xl rounded-bl-sm px-4 py-3 text-xs text-[#7F011F] font-medium">
                Checking your planner...
              </div>
            </div>
          )}

          <div ref={scrollEndRef} />
        </div>

        <form
          onSubmit={handleSubmit}
          className="px-4 py-3.5 border-t border-[#7F011F]/10 bg-[#F5EBD0]/45 flex items-center gap-2.5 shrink-0"
        >
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Ask about today's plan, grades, exams, or a course (e.g. MATH 215)..."
            className="flex-1 min-w-0 px-3.5 py-2.5 text-xs bg-white/90 border border-[#7F011F]/15 rounded-xl focus:outline-none focus:border-[#7F011F]"
          />
          <BubbleButton
            type="submit"
            tone="wine"
            size="sm"
            disabled={!input.trim() || isResponding}
            className="text-xs font-semibold shrink-0"
          >
            <Send className="h-3.5 w-3.5" />
            Ask
          </BubbleButton>
        </form>
      </section>
    </div>
  );
}
