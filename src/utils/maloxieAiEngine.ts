import { PlannerStore } from '../hooks/usePlannerStore';
import { NavSection } from '../types/planner';
import { addDays, daysUntil, formatReadableDate, todayKey } from './dates';

export interface AiActionLink {
  label: string;
  section?: NavSection;
  suggestedPrompt?: string;
}

export interface AiResponse {
  text: string;
  highlights?: string[];
  actions?: AiActionLink[];
}

function formatHours(mins: number): string {
  return `${(mins / 60).toFixed(1)}h`;
}

export function generateMaloxieAiResponse(
  rawQuery: string,
  store: PlannerStore,
  selectedDate: string
): AiResponse {
  const query = rawQuery.trim();
  const q = query.toLowerCase();
  const { state, metrics } = store;
  const {
    subjects,
    tasks,
    timeBlocks,
    sessions,
    assignments,
    exams,
    grades,
    resources,
    dailyEntries,
    distractions,
    breaks,
    goals,
    dailyStudyGoalHours,
    pomodoroSettings,
  } = state;

  const today = todayKey();
  const subjectMap = new Map(subjects.map((s) => [s.id, s]));

  // 1. Action: Schedule Spaced Repetition directly from chat
  const srMatch = query.match(
    /^(?:schedule|create|add)?\s*(?:spaced\s*(?:review|repetition)|1-3-7-21)\s*(?:for|on|:)?\s+(.+)$/i
  );
  if (srMatch && srMatch[1]?.trim()) {
    const rawTopic = srMatch[1].trim();
    const matchedSubj =
      subjects.find(
        (s) =>
          q.includes(s.code.toLowerCase()) || q.includes(s.name.toLowerCase())
      ) || subjects[0];
    if (matchedSubj) {
      store.scheduleSpacedRepetition(rawTopic, matchedSubj.id, today);
      const d1 = formatReadableDate(addDays(today, 1));
      const d3 = formatReadableDate(addDays(today, 3));
      const d7 = formatReadableDate(addDays(today, 7));
      const d21 = formatReadableDate(addDays(today, 21));
      return {
        text: `Done! I scheduled 4 spaced repetition review tasks (25 min each) for "${rawTopic}" under ${matchedSubj.code} (${matchedSubj.name}).`,
        highlights: [
          `Day +1: ${d1} (High priority)`,
          `Day +3: ${d3}`,
          `Day +7: ${d7}`,
          `Day +21: ${d21}`,
        ],
        actions: [
          { label: 'View in Daily Planner', section: 'daily' },
          { label: 'View in Weekly Planner', section: 'weekly' },
        ],
      };
    }
  }

  // 2. Action: Add a task directly from chat
  const addTaskMatch = query.match(/^(?:add|create|new)\s+task\s*:?\s+(.+)$/i);
  if (addTaskMatch && addTaskMatch[1]?.trim()) {
    const title = addTaskMatch[1].trim();
    const matchedSubj =
      subjects.find(
        (s) =>
          q.includes(s.code.toLowerCase()) || q.includes(s.name.toLowerCase())
      ) || subjects[0];
    store.addTask({
      title,
      subjectId: matchedSubj?.id || '',
      priority: q.includes('high') || q.includes('urgent') ? 'High' : 'Medium',
      dueDate: selectedDate || today,
      scheduledDate: selectedDate || today,
      estimatedMinutes: 30,
      completed: false,
    });
    return {
      text: `I added "${title}" to your task queue for ${formatReadableDate(selectedDate || today)}${matchedSubj ? ` under ${matchedSubj.code}` : ''}.`,
      actions: [
        { label: 'Open Daily Planner', section: 'daily' },
        { label: 'What should I study today?', suggestedPrompt: 'What should I study today?' },
      ],
    };
  }

  // 3. Specific Subject Deep Dive (if user mentions a course code or name)
  const mentionedSubject = subjects.find(
    (s) =>
      (s.code && q.includes(s.code.toLowerCase())) ||
      (s.name && q.includes(s.name.toLowerCase()))
  );
  if (
    mentionedSubject &&
    !q.includes('all subjects') &&
    !q.includes('compare')
  ) {
    const subjTopicsTotal = mentionedSubject.topics.length;
    const subjTopicsMastered = mentionedSubject.topics.filter(
      (t) => t.status === 'Mastered'
    ).length;
    const nextTopic = mentionedSubject.topics.find(
      (t) => t.status !== 'Mastered'
    );
    const openAssignments = assignments.filter(
      (a) =>
        a.subjectId === mentionedSubject.id &&
        a.status !== 'Submitted' &&
        a.status !== 'Graded'
    );
    const subjExams = exams
      .filter((e) => e.subjectId === mentionedSubject.id)
      .sort((a, b) => a.date.localeCompare(b.date));
    const subjGrades = grades.filter((g) => g.subjectId === mentionedSubject.id);
    const totalWeight = subjGrades.reduce((acc, g) => acc + g.weight, 0);
    const weightedAvg =
      totalWeight > 0
        ? subjGrades.reduce(
            (acc, g) =>
              acc + (g.maxScore > 0 ? (g.score / g.maxScore) * 100 * g.weight : 0),
            0
          ) / totalWeight
        : null;
    const loggedMins = sessions
      .filter((s) => s.subjectId === mentionedSubject.id)
      .reduce((acc, s) => acc + s.durationMinutes, 0);

    const highlights: string[] = [
      `Topic mastery: ${subjTopicsMastered}/${subjTopicsTotal} mastered${nextTopic ? ` (next: "${nextTopic.title}")` : ''}`,
      `Logged focus time: ${formatHours(loggedMins)} (weekly target: ${mentionedSubject.targetHoursPerWeek}h/wk)`,
    ];
    if (weightedAvg !== null) {
      highlights.push(`Current weighted grade: ${weightedAvg.toFixed(1)}% across ${subjGrades.length} entries`);
    }
    if (openAssignments.length > 0) {
      const soonest = openAssignments.slice().sort((a, b) => a.dueDate.localeCompare(b.dueDate))[0];
      highlights.push(`Next assignment: "${soonest.title}" due ${formatReadableDate(soonest.dueDate)} (${soonest.status})`);
    }
    if (subjExams.length > 0) {
      const nextEx = subjExams[0];
      const d = daysUntil(nextEx.date);
      highlights.push(`Upcoming exam: "${nextEx.title}" in ${d}d (${nextEx.prepProgress}% prepped)`);
    }

    return {
      text: `Here is your full snapshot for ${mentionedSubject.code} — ${mentionedSubject.name}:`,
      highlights,
      actions: [
        { label: 'Open Subjects & Grades', section: 'academics' },
        nextTopic
          ? {
              label: `Schedule Review: ${nextTopic.title.slice(0, 22)}`,
              suggestedPrompt: `Schedule spaced review for ${nextTopic.title} in ${mentionedSubject.code}`,
            }
          : { label: 'Start Pomodoro Block', section: 'sessions' },
      ],
    };
  }

  // 4. Today's Study Plan / Briefing / What to do next
  if (
    q.includes('today') ||
    q.includes('plan') ||
    q.includes('what should i') ||
    q.includes('brief') ||
    q.includes('priority') ||
    q.includes('priorities') ||
    q.includes('next')
  ) {
    const entry = dailyEntries[today];
    const remainingTop3 = (entry?.top3 || []).filter((p) => !p.done);
    const todayBlocks = timeBlocks.filter((b) => b.date === today && !b.completed);
    const openTasks = tasks
      .filter((t) => !t.completed)
      .sort((a, b) => {
        const prio = { High: 0, Medium: 1, Low: 2 };
        return prio[a.priority] - prio[b.priority] || a.dueDate.localeCompare(b.dueDate);
      });
    const remainingHours = Math.max(0, dailyStudyGoalHours - metrics.todayHours);

    const highlights: string[] = [
      `Daily goal progress: ${metrics.todayHours.toFixed(1)}h / ${dailyStudyGoalHours.toFixed(1)}h (${
        remainingHours > 0 ? `${remainingHours.toFixed(1)}h left today` : 'Goal reached!'
      })`,
    ];

    if (remainingTop3.length > 0) {
      highlights.push(`Top 3 left: ${remainingTop3.map((p) => p.text).join(' • ')}`);
    }
    if (todayBlocks.length > 0) {
      highlights.push(
        `Pending time blocks: ${todayBlocks
          .slice(0, 3)
          .map((b) => b.title)
          .join(' • ')}`
      );
    }
    if (openTasks.length > 0) {
      const topTask = openTasks[0];
      const subj = subjectMap.get(topTask.subjectId);
      highlights.push(
        `Highest-priority task: "${topTask.title}"${subj ? ` (${subj.code})` : ''} · due ${formatReadableDate(topTask.dueDate)}`
      );
    }

    const recommendedBlocks = Math.max(1, Math.ceil((remainingHours * 60) / Math.max(15, pomodoroSettings.workMins)));

    return {
      text:
        remainingHours > 0
          ? `For today (${formatReadableDate(today)}), completing about ${recommendedBlocks} Pomodoro block${recommendedBlocks > 1 ? 's' : ''} (${pomodoroSettings.workMins}m focus / ${pomodoroSettings.shortBreakMins}m break) will hit your ${dailyStudyGoalHours}h daily goal.`
          : `You have already hit your ${dailyStudyGoalHours}h study goal today! Focus on light active recall or wrapping up any open priority items.`,
      highlights,
      actions: [
        { label: 'Go to Daily Planner', section: 'daily' },
        { label: 'Start Focus Timer', section: 'sessions' },
      ],
    };
  }

  // 5. Assignments & Deadlines
  if (
    q.includes('assignment') ||
    q.includes('due') ||
    q.includes('deadline') ||
    q.includes('homework') ||
    q.includes('overdue')
  ) {
    const active = assignments
      .filter((a) => a.status !== 'Submitted' && a.status !== 'Graded')
      .slice()
      .sort((a, b) => a.dueDate.localeCompare(b.dueDate));

    if (active.length === 0) {
      return {
        text: 'All tracked assignments are currently marked Submitted or Graded. Great job staying ahead!',
        actions: [{ label: 'Open Assignment Tracker', section: 'academics' }],
      };
    }

    const overdue = active.filter((a) => daysUntil(a.dueDate) < 0);
    const highlights = active.slice(0, 5).map((a) => {
      const subj = subjectMap.get(a.subjectId);
      const d = daysUntil(a.dueDate);
      const timing = d < 0 ? `${Math.abs(d)}d overdue` : d === 0 ? 'Due today' : `in ${d}d`;
      return `${subj?.code || 'Course'}: ${a.title} — ${timing} (${a.priority} · ${a.status})`;
    });

    return {
      text: `You have ${active.length} open assignment${active.length > 1 ? 's' : ''}${
        overdue.length > 0 ? ` (${overdue.length} overdue)` : ''
      }. Tackle the earliest High-priority item first:`,
      highlights,
      actions: [{ label: 'Manage Assignments', section: 'academics' }],
    };
  }

  // 6. Exams & Test Prep
  if (q.includes('exam') || q.includes('test') || q.includes('midterm') || q.includes('final') || q.includes('quiz')) {
    const sorted = exams.slice().sort((a, b) => a.date.localeCompare(b.date));
    if (sorted.length === 0) {
      return {
        text: 'You do not have any upcoming exams logged yet. Add your exam dates in Subjects & Grades so I can track your countdown and prep targets.',
        actions: [{ label: 'Add an Exam', section: 'academics' }],
      };
    }

    const upcoming = sorted.filter((e) => daysUntil(e.date) >= 0);
    const list = upcoming.length > 0 ? upcoming : sorted;
    const nextExam = list[0];
    const dLeft = daysUntil(nextExam.date);
    const strategy =
      dLeft <= 2
        ? 'Use rapid Active Recall flashcards and rest well tonight.'
        : dLeft <= 7
        ? 'Run 10-minute Blurting sessions to expose syllabus gaps, then drill weak areas.'
        : 'Schedule 1-3-7-21 spaced repetition blocks and mix problem types (Interleaving).';

    return {
      text: `Your next exam is "${nextExam.title}" (${subjectMap.get(nextExam.subjectId)?.code || 'Course'}) in ${Math.max(0, dLeft)} days at ${nextExam.prepProgress}% prep. ${strategy}`,
      highlights: list.slice(0, 4).map((ex) => {
        const subj = subjectMap.get(ex.subjectId);
        const d = daysUntil(ex.date);
        return `${subj?.code || 'Exam'}: ${ex.title} — ${d >= 0 ? `in ${d}d` : `${Math.abs(d)}d ago`} · ${ex.prepProgress}% prepped${ex.location ? ` (${ex.location})` : ''}`;
      }),
      actions: [
        { label: 'Update Exam Prep', section: 'academics' },
        { label: 'Review Study Methods', section: 'review' },
      ],
    };
  }

  // 7. Grades & Academic Performance
  if (q.includes('grade') || q.includes('gpa') || q.includes('average') || q.includes('score') || q.includes('percent')) {
    if (grades.length === 0) {
      return {
        text: 'No grade entries are recorded yet. Log your scores and weights in Subjects & Grades to calculate course averages automatically.',
        actions: [{ label: 'Open Grade Ledger', section: 'academics' }],
      };
    }

    const perSubject = subjects
      .map((s) => {
        const items = grades.filter((g) => g.subjectId === s.id);
        const totalW = items.reduce((acc, g) => acc + g.weight, 0);
        const sum = items.reduce(
          (acc, g) => acc + (g.maxScore > 0 ? (g.score / g.maxScore) * 100 * g.weight : 0),
          0
        );
        return {
          subject: s,
          avg: totalW > 0 ? sum / totalW : null,
          count: items.length,
        };
      })
      .filter((x) => x.avg !== null);

    const overall =
      perSubject.length > 0
        ? perSubject.reduce((acc, x) => acc + (x.avg || 0), 0) / perSubject.length
        : 0;
    const lowest = perSubject.slice().sort((a, b) => (a.avg || 0) - (b.avg || 0))[0];

    return {
      text: `Your cumulative weighted average across ${perSubject.length} graded course${perSubject.length === 1 ? '' : 's'} is ${overall.toFixed(1)}%.${
        lowest ? ` ${lowest.subject.code} (${lowest.avg?.toFixed(1)}%) currently has the lowest average and offers the biggest upside.` : ''
      }`,
      highlights: perSubject.map(
        (x) => `${x.subject.code} (${x.subject.name}): ${x.avg?.toFixed(1)}% across ${x.count} graded items`
      ),
      actions: [{ label: 'Open Grade Tracker', section: 'academics' }],
    };
  }

  // 8. Focus, Pomodoro, Streak, Distractions & Wellness
  if (
    q.includes('focus') ||
    q.includes('pomodoro') ||
    q.includes('timer') ||
    q.includes('streak') ||
    q.includes('hours') ||
    q.includes('distraction') ||
    q.includes('break') ||
    q.includes('energy')
  ) {
    const avgFocus =
      sessions.length > 0
        ? (sessions.reduce((acc, s) => acc + s.focusRating, 0) / sessions.length).toFixed(1)
        : '—';
    const totalDistractionMins = distractions.reduce((acc, d) => acc + d.durationMinutes, 0);
    const topTrigger = distractions[0]?.trigger;
    const openBreaks = breaks.filter((b) => !b.completed && b.date === today);

    const highlights = [
      `Today: ${metrics.todayHours}h · This Week: ${metrics.weekHours}h · This Month: ${metrics.monthHours}h`,
      `Study Streak: ${metrics.streak} day${metrics.streak === 1 ? '' : 's'} (Best: ${metrics.longestStreak} days)`,
      `Pomodoro timer: ${pomodoroSettings.workMins}m focus / ${pomodoroSettings.shortBreakMins}m short / ${pomodoroSettings.longBreakMins}m long (avg focus rating: ${avgFocus}/5)`,
    ];
    if (distractions.length > 0) {
      highlights.push(
        `Distractions logged: ${distractions.length} (${totalDistractionMins}m total${topTrigger ? `, recent: "${topTrigger}"` : ''})`
      );
    }
    if (openBreaks.length > 0) {
      highlights.push(`Planned break today: ${openBreaks[0].activity} at ${openBreaks[0].time}`);
    }

    return {
      text: `You have logged ${metrics.weekHours} hours this week with a ${metrics.streak}-day streak. Pair your ${pomodoroSettings.workMins}-minute deep-work blocks with screen-free breaks to sustain focus.`,
      highlights,
      actions: [
        { label: 'Launch Pomodoro Timer', section: 'sessions' },
        { label: 'Open Energy & Distraction Log', section: 'wellness' },
      ],
    };
  }

  // 9. Syllabus / Subjects / Mastery / Reading List
  if (
    q.includes('subject') ||
    q.includes('course') ||
    q.includes('topic') ||
    q.includes('syllabus') ||
    q.includes('mastery') ||
    q.includes('reading') ||
    q.includes('book')
  ) {
    const highlights = subjects.map((s) => {
      const m = s.topics.filter((t) => t.status === 'Mastered').length;
      const next = s.topics.find((t) => t.status !== 'Mastered');
      return `${s.code} (${s.name}): ${m}/${s.topics.length} topics mastered${next ? ` · next: "${next.title}"` : ''}`;
    });
    const toRead = resources.filter((r) => r.status !== 'Completed');
    if (toRead.length > 0) {
      highlights.push(`Reading list active: ${toRead.length} item${toRead.length > 1 ? 's' : ''} remaining (e.g. "${toRead[0].title}")`);
    }

    return {
      text: `You are tracking ${subjects.length} course${subjects.length === 1 ? '' : 's'}. Focus next on topics marked "Not Started" or "In Progress" using Active Recall or the Feynman Technique:`,
      highlights,
      actions: [
        { label: 'Open Subjects & Topics', section: 'academics' },
        { label: 'Study Methods Guide', section: 'review' },
      ],
    };
  }

  // 10. Study Methods / Goals / Help
  if (
    q.includes('method') ||
    q.includes('technique') ||
    q.includes('study tip') ||
    q.includes('how to') ||
    q.includes('help') ||
    q.includes('goal') ||
    q.includes('spaced') ||
    q.includes('feynman') ||
    q.includes('active recall')
  ) {
    const activeGoals = goals.filter((g) => !g.completed);
    return {
      text: `Maloxie combines your daily schedule with evidence-based study methods. You currently have ${activeGoals.length} active goal${activeGoals.length === 1 ? '' : 's'}. Try asking me to schedule a spaced review directly (for example: "Schedule spaced review for Chain Rule"), or pick one of these methods:`,
      highlights: [
        'Active Recall: Test yourself on blank paper after 20 minutes of reading before checking notes.',
        'Spaced Repetition (1-3-7-21): Revisit tough topics at Day +1, +3, +7, and +21 to beat the forgetting curve.',
        'Feynman Technique: Explain a hard concept in 4 plain sentences to pinpoint hidden gaps.',
        'Blurting Method: Set a 10-minute timer, write everything you know about an exam topic, then fill gaps in red.',
      ],
      actions: [
        { label: 'Goals & Study Methods', section: 'review' },
        { label: 'Schedule Spaced Review', suggestedPrompt: 'Schedule spaced review for Organic Mechanisms' },
      ],
    };
  }

  // 11. Smart Default Overview using Live Workspace Metrics
  const openAsgn = assignments.filter((a) => a.status !== 'Submitted' && a.status !== 'Graded').length;
  const openTasksCount = tasks.filter((t) => !t.completed).length;
  const nextEx = exams
    .filter((e) => daysUntil(e.date) >= 0)
    .sort((a, b) => a.date.localeCompare(b.date))[0];

  return {
    text: `I am Maloxie AI—your built-in study assistant connected directly to your planner data. Here is where things stand right now:`,
    highlights: [
      `Study progress: ${metrics.todayHours}h today (${dailyStudyGoalHours}h goal) · ${metrics.weekHours}h this week · ${metrics.streak}-day streak`,
      `Open workload: ${openTasksCount} pending task${openTasksCount === 1 ? '' : 's'} and ${openAsgn} active assignment${openAsgn === 1 ? '' : 's'} across ${subjects.length} courses`,
      nextEx
        ? `Nearest exam: "${nextEx.title}" in ${daysUntil(nextEx.date)}d (${nextEx.prepProgress}% prepped)`
        : 'No upcoming exams logged yet',
    ],
    actions: [
      { label: 'What should I study today?', suggestedPrompt: 'What should I study today?' },
      { label: 'Check upcoming deadlines', suggestedPrompt: 'What assignments and exams are due soon?' },
      { label: 'Review my grades', suggestedPrompt: 'How are my grades?' },
    ],
  };
}
