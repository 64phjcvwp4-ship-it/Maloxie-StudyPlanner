import React, { useMemo, useState } from 'react';
import {
  Check,
  Copy,
  ExternalLink,
  Plus,
  Trash2,
} from 'lucide-react';
import { PlannerStore } from '../hooks/usePlannerStore';
import {
  AssignmentStatus,
  Priority,
  ResourceStatus,
  ResourceType,
  TopicStatus,
} from '../types/planner';
import { daysUntil, formatReadableDate, todayKey } from '../utils/dates';
import {
  buildAssignmentsTsv,
  buildGradesTsv,
  copyTextToClipboard,
} from '../utils/sheets';

interface AcademicsViewProps {
  store: PlannerStore;
}

type AcademicTab = 'subjects' | 'assignments' | 'exams' | 'grades' | 'resources';

const SUBJECT_COLORS = [
  '#7F011F',
  '#2D5F4E',
  '#9A5B13',
  '#5C3D46',
  '#4A6B5D',
  '#A62639',
];

export function AcademicsView({ store }: AcademicsViewProps) {
  const [tab, setTab] = useState<AcademicTab>('subjects');
  const { subjects, assignments, exams, grades, resources } = store.state;
  const subjectMap = new Map(subjects.map((s) => [s.id, s]));
  const today = todayKey();

  const [subjName, setSubjName] = useState('');
  const [subjCode, setSubjCode] = useState('');
  const [subjColor, setSubjColor] = useState(SUBJECT_COLORS[0]);
  const [subjTargetHrs, setSubjTargetHrs] = useState(6);
  const [topicInputs, setTopicInputs] = useState<Record<string, string>>({});

  const [asgnTitle, setAsgnTitle] = useState('');
  const [asgnSubj, setAsgnSubj] = useState(subjects[0]?.id || '');
  const [asgnDue, setAsgnDue] = useState(today);
  const [asgnPriority, setAsgnPriority] = useState<Priority>('High');
  const [asgnFilter, setAsgnFilter] = useState<'All' | AssignmentStatus>('All');
  const [copiedAsgn, setCopiedAsgn] = useState(false);

  const [examTitle, setExamTitle] = useState('');
  const [examSubj, setExamSubj] = useState(subjects[0]?.id || '');
  const [examDate, setExamDate] = useState(today);
  const [examLoc, setExamLoc] = useState('');

  const [grSubj, setGrSubj] = useState(subjects[0]?.id || '');
  const [grTitle, setGrTitle] = useState('');
  const [grCat, setGrCat] = useState('Exam');
  const [grWeight, setGrWeight] = useState(20);
  const [grScore, setGrScore] = useState(90);
  const [grMax, setGrMax] = useState(100);
  const [copiedGrades, setCopiedGrades] = useState(false);

  const [resTitle, setResTitle] = useState('');
  const [resSubj, setResSubj] = useState(subjects[0]?.id || '');
  const [resType, setResType] = useState<ResourceType>('Book');
  const [resNote, setResNote] = useState('');
  const [resUrl, setResUrl] = useState('');

  const subjectAverages = useMemo(() => {
    return subjects.map((s) => {
      const items = grades.filter((g) => g.subjectId === s.id);
      const totalWeight = items.reduce((acc, g) => acc + g.weight, 0);
      const weightedSum = items.reduce(
        (acc, g) => acc + (g.maxScore > 0 ? (g.score / g.maxScore) * 100 * g.weight : 0),
        0
      );
      const avg = totalWeight > 0 ? weightedSum / totalWeight : null;
      return { subject: s, avg, count: items.length, totalWeight };
    });
  }, [grades, subjects]);

  const overallAverage = useMemo(() => {
    const valid = subjectAverages.filter((x) => x.avg !== null);
    if (valid.length === 0) return null;
    return valid.reduce((acc, x) => acc + (x.avg || 0), 0) / valid.length;
  }, [subjectAverages]);

  const handleAddSubject = (e: React.FormEvent) => {
    e.preventDefault();
    if (!subjName.trim() || !subjCode.trim()) return;
    store.addSubject({
      name: subjName.trim(),
      code: subjCode.trim().toUpperCase(),
      color: subjColor,
      targetHoursPerWeek: subjTargetHrs,
    });
    setSubjName('');
    setSubjCode('');
  };

  const handleAddTopic = (e: React.FormEvent, subjectId: string) => {
    e.preventDefault();
    const val = topicInputs[subjectId] || '';
    if (!val.trim()) return;
    store.addTopic(subjectId, val);
    setTopicInputs((prev) => ({ ...prev, [subjectId]: '' }));
  };

  const handleAddAssignment = (e: React.FormEvent) => {
    e.preventDefault();
    if (!asgnTitle.trim()) return;
    store.addAssignment({
      title: asgnTitle.trim(),
      subjectId: asgnSubj || subjects[0]?.id || '',
      dueDate: asgnDue,
      status: 'Todo',
      priority: asgnPriority,
    });
    setAsgnTitle('');
  };

  const handleAddExam = (e: React.FormEvent) => {
    e.preventDefault();
    if (!examTitle.trim()) return;
    store.addExam({
      title: examTitle.trim(),
      subjectId: examSubj || subjects[0]?.id || '',
      date: examDate,
      location: examLoc.trim() || undefined,
      prepProgress: 20,
    });
    setExamTitle('');
    setExamLoc('');
  };

  const handleAddGrade = (e: React.FormEvent) => {
    e.preventDefault();
    if (!grTitle.trim()) return;
    store.addGrade({
      subjectId: grSubj || subjects[0]?.id || '',
      title: grTitle.trim(),
      category: grCat,
      weight: grWeight,
      score: grScore,
      maxScore: grMax,
      date: today,
    });
    setGrTitle('');
  };

  const handleAddResource = (e: React.FormEvent) => {
    e.preventDefault();
    if (!resTitle.trim()) return;
    store.addResource({
      title: resTitle.trim(),
      subjectId: resSubj || subjects[0]?.id || '',
      type: resType,
      status: 'To Read',
      progressNote: resNote.trim() || undefined,
      url: resUrl.trim() || undefined,
    });
    setResTitle('');
    setResNote('');
    setResUrl('');
  };

  const tabs: { id: AcademicTab; label: string; count: number }[] = [
    { id: 'subjects', label: 'Subjects & Topics', count: subjects.length },
    { id: 'assignments', label: 'Assignments', count: assignments.length },
    { id: 'exams', label: 'Exams & Tests', count: exams.length },
    { id: 'grades', label: 'Grades', count: grades.length },
    { id: 'resources', label: 'Reading List', count: resources.length },
  ];

  return (
    <div className="space-y-6">
      {/* Sub-navigation Tabs */}
      <div className="glass-board rounded-2xl p-2 flex items-center gap-1 overflow-x-auto">
        {tabs.map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setTab(t.id)}
            className={`px-4 py-2 text-xs font-medium rounded-xl transition-colors whitespace-nowrap shrink-0 ${
              tab === t.id
                ? 'bg-[#7F011F] text-[#F5EBD0] shadow-sm'
                : 'text-[#1F1215]/75 hover:text-[#7F011F] hover:bg-white/60'
            }`}
          >
            {t.label} <span className="ml-1 opacity-75 font-mono tabular-nums">{t.count}</span>
          </button>
        ))}
      </div>

      {/* 1. Subjects & Topics Breakdown */}
      {tab === 'subjects' && (
        <div className="space-y-6">
          <form
            onSubmit={handleAddSubject}
            className="glass-board rounded-2xl p-5 grid grid-cols-1 sm:grid-cols-12 gap-3 items-end"
          >
            <div className="sm:col-span-2">
              <label className="block text-xs font-medium text-[#1F1215]/70 mb-1">Course Code</label>
              <input
                type="text"
                value={subjCode}
                onChange={(e) => setSubjCode(e.target.value)}
                placeholder="BIO 101"
                className="w-full px-3 py-2 text-xs font-mono bg-white/80 border border-[#7F011F]/15 rounded-xl"
              />
            </div>
            <div className="sm:col-span-4">
              <label className="block text-xs font-medium text-[#1F1215]/70 mb-1">Subject Name</label>
              <input
                type="text"
                value={subjName}
                onChange={(e) => setSubjName(e.target.value)}
                placeholder="Cell Biology"
                className="w-full px-3 py-2 text-xs bg-white/80 border border-[#7F011F]/15 rounded-xl"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="block text-xs font-medium text-[#1F1215]/70 mb-1">Weekly Goal (h)</label>
              <input
                type="number"
                min={1}
                max={30}
                value={subjTargetHrs}
                onChange={(e) => setSubjTargetHrs(Number(e.target.value))}
                className="w-full px-3 py-2 text-xs font-mono bg-white/80 border border-[#7F011F]/15 rounded-xl"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="block text-xs font-medium text-[#1F1215]/70 mb-1">Color</label>
              <div className="flex items-center gap-1.5 py-1.5">
                {SUBJECT_COLORS.map((c) => (
                  <button
                    key={c}
                    type="button"
                    onClick={() => setSubjColor(c)}
                    className={`h-5 w-5 rounded-[5px] ${
                      subjColor === c ? 'ring-2 ring-[#7F011F] ring-offset-1 ring-offset-[#F5EBD0]' : ''
                    }`}
                    style={{ backgroundColor: c }}
                    aria-label={`Select color ${c}`}
                  />
                ))}
              </div>
            </div>
            <div className="sm:col-span-2">
              <button
                type="submit"
                className="w-full inline-flex items-center justify-center gap-1.5 px-4 py-2 text-xs font-medium text-[#F5EBD0] bg-[#7F011F] rounded-xl hover:bg-[#560015]"
              >
                <Plus className="h-3.5 w-3.5" />
                Add Subject
              </button>
            </div>
          </form>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {subjects.map((s) => {
              const mastered = s.topics.filter((t) => t.status === 'Mastered').length;
              const pct = s.topics.length > 0 ? Math.round((mastered / s.topics.length) * 100) : 0;
              return (
                <section
                  key={s.id}
                  className="glass-board rounded-2xl p-5 space-y-4"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <div className="flex items-center gap-2">
                        <span
                          className="inline-block h-3 w-3 rounded-[3px]"
                          style={{ backgroundColor: s.color }}
                        />
                        <span className="font-mono text-xs font-semibold text-[#7F011F]">
                          {s.code}
                        </span>
                        <span className="text-[#1F1215]/30">·</span>
                        <span className="text-xs text-[#2D5F4E] font-mono tabular-nums font-medium">
                          {s.targetHoursPerWeek}h/wk goal
                        </span>
                      </div>
                      <h3 className="mt-1 font-display text-base font-semibold text-[#1F1215]">
                        {s.name}
                      </h3>
                    </div>

                    <button
                      type="button"
                      onClick={() => store.deleteSubject(s.id)}
                      className="p-1.5 text-[#1F1215]/40 hover:text-[#7F011F] rounded"
                      aria-label={`Delete ${s.name}`}
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>

                  <div>
                    <div className="flex justify-between text-xs mb-1">
                      <span className="text-[#1F1215]/60">Topic Mastery</span>
                      <span className="font-mono tabular-nums text-[#1F1215]">
                        {mastered}/{s.topics.length} mastered ({pct}%)
                      </span>
                    </div>
                    <div className="h-1.5 bg-[#7F011F]/10 rounded-full overflow-hidden">
                      <div
                        className="h-full transition-all rounded-full"
                        style={{ width: `${pct}%`, backgroundColor: s.color }}
                      />
                    </div>
                  </div>

                  <form onSubmit={(e) => handleAddTopic(e, s.id)} className="flex gap-2">
                    <input
                      type="text"
                      value={topicInputs[s.id] || ''}
                      onChange={(e) =>
                        setTopicInputs((prev) => ({ ...prev, [s.id]: e.target.value }))
                      }
                      placeholder="Add syllabus topic..."
                      className="flex-1 px-3 py-1.5 text-xs bg-white/80 border border-[#7F011F]/15 rounded-xl"
                    />
                    <button
                      type="submit"
                      className="px-3 py-1.5 text-xs font-medium text-[#F5EBD0] bg-[#7F011F] rounded-xl hover:bg-[#560015]"
                    >
                      Add
                    </button>
                  </form>

                  <ul className="divide-y divide-[#7F011F]/10">
                    {s.topics.length === 0 ? (
                      <li className="py-3 text-xs text-[#1F1215]/45">No topics listed yet.</li>
                    ) : (
                      s.topics.map((t) => (
                        <li
                          key={t.id}
                          className="py-2.5 flex items-center justify-between gap-2 text-xs"
                        >
                          <span className="text-[#1F1215] font-medium">{t.title}</span>
                          <div className="flex items-center gap-2 shrink-0">
                            <select
                              value={t.status}
                              onChange={(e) =>
                                store.updateTopicStatus(s.id, t.id, e.target.value as TopicStatus)
                              }
                              className={`px-2 py-1 text-[11px] border border-[#7F011F]/15 rounded-lg bg-white/85 ${
                                t.status === 'Mastered'
                                  ? 'text-[#2D5F4E] font-semibold'
                                  : t.status === 'In Progress'
                                  ? 'text-[#9A5B13]'
                                  : 'text-[#1F1215]/55'
                              }`}
                            >
                              <option value="Not Started">Not Started</option>
                              <option value="In Progress">In Progress</option>
                              <option value="Mastered">Mastered</option>
                            </select>
                            <button
                              type="button"
                              onClick={() => store.deleteTopic(s.id, t.id)}
                              className="p-1 text-[#1F1215]/40 hover:text-[#7F011F]"
                              aria-label="Delete topic"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        </li>
                      ))
                    )}
                  </ul>
                </section>
              );
            })}
          </div>
        </div>
      )}

      {/* 2. Assignment Tracker */}
      {tab === 'assignments' && (
        <section className="glass-board rounded-2xl overflow-hidden">
          <div className="px-5 py-4 border-b border-[#7F011F]/10 flex flex-wrap items-center justify-between gap-3">
            <div>
              <h3 className="font-display text-base font-semibold text-[#1F1215]">
                Assignment Tracker
              </h3>
              <p className="text-xs text-[#1F1215]/60">
                Track due dates, submission statuses, and priorities across all courses.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <div className="flex items-center gap-1 p-1 bg-[#7F011F]/10 rounded-xl">
                {(['All', 'Todo', 'In Progress', 'Submitted', 'Graded'] as const).map((st) => (
                  <button
                    key={st}
                    type="button"
                    onClick={() => setAsgnFilter(st)}
                    className={`px-2.5 py-1 text-xs rounded-lg transition-colors ${
                      asgnFilter === st
                        ? 'bg-[#7F011F] text-[#F5EBD0] font-medium'
                        : 'text-[#1F1215]/70'
                    }`}
                  >
                    {st}
                  </button>
                ))}
              </div>
              <button
                type="button"
                onClick={async () => {
                  const ok = await copyTextToClipboard(
                    buildAssignmentsTsv(assignments, subjects)
                  );
                  if (ok) {
                    setCopiedAsgn(true);
                    setTimeout(() => setCopiedAsgn(false), 2000);
                  }
                }}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-[#2D5F4E] bg-white/80 border border-[#2D5F4E]/25 rounded-xl hover:bg-[#2D5F4E] hover:text-[#F5EBD0] transition-colors"
              >
                {copiedAsgn ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                {copiedAsgn ? 'Copied' : 'Copy for Sheets'}
              </button>
            </div>
          </div>

          <form
            onSubmit={handleAddAssignment}
            className="px-5 py-3 bg-[#F5EBD0]/45 border-b border-[#7F011F]/10 grid grid-cols-1 sm:grid-cols-12 gap-2"
          >
            <input
              type="text"
              value={asgnTitle}
              onChange={(e) => setAsgnTitle(e.target.value)}
              placeholder="Assignment title..."
              className="sm:col-span-5 px-3 py-2 text-xs bg-white/85 border border-[#7F011F]/15 rounded-xl"
            />
            <select
              value={asgnSubj}
              onChange={(e) => setAsgnSubj(e.target.value)}
              className="sm:col-span-2 px-2 py-2 text-xs bg-white/85 border border-[#7F011F]/15 rounded-xl"
            >
              {subjects.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.code}
                </option>
              ))}
            </select>
            <input
              type="date"
              value={asgnDue}
              onChange={(e) => setAsgnDue(e.target.value)}
              className="sm:col-span-2 px-2 py-2 text-xs font-mono bg-white/85 border border-[#7F011F]/15 rounded-xl"
            />
            <select
              value={asgnPriority}
              onChange={(e) => setAsgnPriority(e.target.value as Priority)}
              className="sm:col-span-1 px-2 py-2 text-xs bg-white/85 border border-[#7F011F]/15 rounded-xl"
            >
              <option value="High">High</option>
              <option value="Medium">Med</option>
              <option value="Low">Low</option>
            </select>
            <button
              type="submit"
              className="sm:col-span-2 px-3 py-2 text-xs font-medium text-[#F5EBD0] bg-[#7F011F] rounded-xl hover:bg-[#560015]"
            >
              Add Assignment
            </button>
          </form>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-[#7F011F]/5 border-b border-[#7F011F]/10 text-[#1F1215]/70">
                  <th className="px-5 py-3 font-semibold">Assignment</th>
                  <th className="px-4 py-3 font-semibold">Subject</th>
                  <th className="px-4 py-3 font-semibold">Due Date</th>
                  <th className="px-4 py-3 font-semibold">Priority</th>
                  <th className="px-4 py-3 font-semibold">Status</th>
                  <th className="px-4 py-3 font-semibold text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#7F011F]/10">
                {assignments
                  .filter((a) => asgnFilter === 'All' || a.status === asgnFilter)
                  .map((a) => {
                    const subj = subjectMap.get(a.subjectId);
                    const daysLeft = daysUntil(a.dueDate);
                    return (
                      <tr key={a.id} className="hover:bg-white/45">
                        <td className="px-5 py-3 font-medium text-[#1F1215]">{a.title}</td>
                        <td className="px-4 py-3 whitespace-nowrap">
                          {subj ? (
                            <span className="inline-flex items-center gap-1.5">
                              <span
                                className="inline-block h-2 w-2 rounded-[2px]"
                                style={{ backgroundColor: subj.color }}
                              />
                              {subj.code}
                            </span>
                          ) : (
                            'General'
                          )}
                        </td>
                        <td className="px-4 py-3 font-mono tabular-nums whitespace-nowrap">
                          {formatReadableDate(a.dueDate)}{' '}
                          <span className="text-[#1F1215]/50">
                            ({daysLeft === 0 ? 'Today' : daysLeft > 0 ? `in ${daysLeft}d` : `${Math.abs(daysLeft)}d ago`})
                          </span>
                        </td>
                        <td className="px-4 py-3">
                          <span
                            className={
                              a.priority === 'High'
                                ? 'text-[#7F011F] font-semibold'
                                : a.priority === 'Medium'
                                ? 'text-[#9A5B13] font-medium'
                                : 'text-[#2D5F4E]'
                            }
                          >
                            {a.priority}
                          </span>
                        </td>
                        <td className="px-4 py-3">
                          <select
                            value={a.status}
                            onChange={(e) =>
                              store.updateAssignmentStatus(
                                a.id,
                                e.target.value as AssignmentStatus
                              )
                            }
                            className="px-2 py-1 text-xs border border-[#7F011F]/15 rounded-lg bg-white/85"
                          >
                            <option value="Todo">Todo</option>
                            <option value="In Progress">In Progress</option>
                            <option value="Submitted">Submitted</option>
                            <option value="Graded">Graded</option>
                          </select>
                        </td>
                        <td className="px-4 py-3 text-right">
                          <button
                            type="button"
                            onClick={() => store.deleteAssignment(a.id)}
                            className="p-1 text-[#1F1215]/40 hover:text-[#7F011F]"
                            aria-label="Delete assignment"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </td>
                      </tr>
                    );
                  })}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {/* 3. Exam / Test Tracker */}
      {tab === 'exams' && (
        <div className="space-y-6">
          <form
            onSubmit={handleAddExam}
            className="glass-board rounded-2xl p-5 grid grid-cols-1 sm:grid-cols-12 gap-3 items-end"
          >
            <div className="sm:col-span-4">
              <label className="block text-xs font-medium text-[#1F1215]/70 mb-1">Exam / Test Name</label>
              <input
                type="text"
                value={examTitle}
                onChange={(e) => setExamTitle(e.target.value)}
                placeholder="Final Exam"
                className="w-full px-3 py-2 text-xs bg-white/80 border border-[#7F011F]/15 rounded-xl"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="block text-xs font-medium text-[#1F1215]/70 mb-1">Subject</label>
              <select
                value={examSubj}
                onChange={(e) => setExamSubj(e.target.value)}
                className="w-full px-2 py-2 text-xs bg-white/80 border border-[#7F011F]/15 rounded-xl"
              >
                {subjects.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.code}
                  </option>
                ))}
              </select>
            </div>
            <div className="sm:col-span-2">
              <label className="block text-xs font-medium text-[#1F1215]/70 mb-1">Exam Date</label>
              <input
                type="date"
                value={examDate}
                onChange={(e) => setExamDate(e.target.value)}
                className="w-full px-2 py-2 text-xs font-mono bg-white/80 border border-[#7F011F]/15 rounded-xl"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="block text-xs font-medium text-[#1F1215]/70 mb-1">Location</label>
              <input
                type="text"
                value={examLoc}
                onChange={(e) => setExamLoc(e.target.value)}
                placeholder="Room 104"
                className="w-full px-3 py-2 text-xs bg-white/80 border border-[#7F011F]/15 rounded-xl"
              />
            </div>
            <div className="sm:col-span-2">
              <button
                type="submit"
                className="w-full px-4 py-2 text-xs font-medium text-[#F5EBD0] bg-[#7F011F] rounded-xl hover:bg-[#560015]"
              >
                Add Exam
              </button>
            </div>
          </form>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {exams
              .slice()
              .sort((a, b) => a.date.localeCompare(b.date))
              .map((ex) => {
                const subj = subjectMap.get(ex.subjectId);
                const dLeft = daysUntil(ex.date);
                return (
                  <div
                    key={ex.id}
                    className="glass-board rounded-2xl p-5 space-y-4"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <div className="flex items-center gap-1.5 text-xs text-[#1F1215]/60">
                          {subj && (
                            <span
                              className="inline-block h-2 w-2 rounded-[2px]"
                              style={{ backgroundColor: subj.color }}
                            />
                          )}
                          <span className="font-mono">{subj?.code}</span>
                          <span>·</span>
                          <span
                            className={`font-mono font-semibold ${
                              dLeft <= 3 ? 'text-[#7F011F]' : 'text-[#2D5F4E]'
                            }`}
                          >
                            {dLeft === 0
                              ? 'Today'
                              : dLeft > 0
                              ? `${dLeft} days left`
                              : `${Math.abs(dLeft)}d ago`}
                          </span>
                        </div>
                        <h4 className="mt-1 font-display text-base font-semibold text-[#1F1215]">
                          {ex.title}
                        </h4>
                        <div className="mt-0.5 text-xs text-[#1F1215]/60">
                          {formatReadableDate(ex.date)}
                          {ex.location ? ` · ${ex.location}` : ''}
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => store.deleteExam(ex.id)}
                        className="p-1 text-[#1F1215]/40 hover:text-[#7F011F]"
                        aria-label="Delete exam"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>

                    <div className="space-y-1.5">
                      <div className="flex justify-between text-xs">
                        <span className="text-[#1F1215]/65">Preparation Progress</span>
                        <span className="font-mono tabular-nums font-semibold text-[#7F011F]">
                          {ex.prepProgress}%
                        </span>
                      </div>
                      <input
                        type="range"
                        min={0}
                        max={100}
                        step={5}
                        value={ex.prepProgress}
                        onChange={(e) => store.updateExamPrep(ex.id, Number(e.target.value))}
                        className="w-full accent-[#7F011F]"
                        aria-label={`Prep progress for ${ex.title}`}
                      />
                    </div>
                  </div>
                );
              })}
          </div>
        </div>
      )}

      {/* 4. Grade Tracker */}
      {tab === 'grades' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
            <div className="glass-wine-hero rounded-2xl p-4">
              <div className="text-xs text-[#F5EBD0]/75">Cumulative Average</div>
              <div className="mt-1 font-mono text-2xl font-bold tabular-nums text-[#F5EBD0]">
                {overallAverage !== null ? `${overallAverage.toFixed(1)}%` : '—'}
              </div>
              <div className="mt-0.5 text-xs text-[#F5EBD0]/75">Across graded courses</div>
            </div>
            {subjectAverages.map(({ subject, avg, count, totalWeight }) => (
              <div
                key={subject.id}
                className="glass-board rounded-2xl p-4"
              >
                <div className="flex items-center gap-1.5 text-xs text-[#1F1215]/65">
                  <span
                    className="inline-block h-2 w-2 rounded-[2px]"
                    style={{ backgroundColor: subject.color }}
                  />
                  <span className="font-mono">{subject.code}</span>
                </div>
                <div className="mt-1 font-mono text-2xl font-bold tabular-nums text-[#1F1215]">
                  {avg !== null ? `${avg.toFixed(1)}%` : '—'}
                </div>
                <div className="mt-0.5 text-xs text-[#2D5F4E] font-mono tabular-nums">
                  {count} entries · {totalWeight}% weight
                </div>
              </div>
            ))}
          </div>

          <section className="glass-board rounded-2xl overflow-hidden">
            <div className="px-5 py-4 border-b border-[#7F011F]/10 flex flex-wrap items-center justify-between gap-3">
              <h3 className="font-display text-base font-semibold text-[#1F1215]">
                Grade Ledger
              </h3>
              <button
                type="button"
                onClick={async () => {
                  const ok = await copyTextToClipboard(buildGradesTsv(grades, subjects));
                  if (ok) {
                    setCopiedGrades(true);
                    setTimeout(() => setCopiedGrades(false), 2000);
                  }
                }}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-[#2D5F4E] bg-white/80 border border-[#2D5F4E]/25 rounded-xl hover:bg-[#2D5F4E] hover:text-[#F5EBD0] transition-colors"
              >
                {copiedGrades ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                {copiedGrades ? 'Copied' : 'Copy Grades for Sheets'}
              </button>
            </div>

            <form
              onSubmit={handleAddGrade}
              className="px-5 py-3 bg-[#F5EBD0]/45 border-b border-[#7F011F]/10 grid grid-cols-2 sm:grid-cols-12 gap-2"
            >
              <select
                value={grSubj}
                onChange={(e) => setGrSubj(e.target.value)}
                className="col-span-2 sm:col-span-2 px-2 py-2 text-xs bg-white/85 border border-[#7F011F]/15 rounded-xl"
              >
                {subjects.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.code}
                  </option>
                ))}
              </select>
              <input
                type="text"
                value={grTitle}
                onChange={(e) => setGrTitle(e.target.value)}
                placeholder="Assessment name..."
                className="col-span-2 sm:col-span-4 px-3 py-2 text-xs bg-white/85 border border-[#7F011F]/15 rounded-xl"
              />
              <input
                type="text"
                value={grCat}
                onChange={(e) => setGrCat(e.target.value)}
                placeholder="Category"
                className="sm:col-span-1 px-2 py-2 text-xs bg-white/85 border border-[#7F011F]/15 rounded-xl"
              />
              <input
                type="number"
                min={0}
                value={grScore}
                onChange={(e) => setGrScore(Number(e.target.value))}
                className="sm:col-span-1 px-2 py-2 text-xs font-mono bg-white/85 border border-[#7F011F]/15 rounded-xl"
                title="Score"
              />
              <input
                type="number"
                min={1}
                value={grMax}
                onChange={(e) => setGrMax(Number(e.target.value))}
                className="sm:col-span-1 px-2 py-2 text-xs font-mono bg-white/85 border border-[#7F011F]/15 rounded-xl"
                title="Max Score"
              />
              <input
                type="number"
                min={1}
                max={100}
                value={grWeight}
                onChange={(e) => setGrWeight(Number(e.target.value))}
                className="sm:col-span-1 px-2 py-2 text-xs font-mono bg-white/85 border border-[#7F011F]/15 rounded-xl"
                title="Weight %"
              />
              <button
                type="submit"
                className="col-span-2 sm:col-span-2 px-3 py-2 text-xs font-medium text-[#F5EBD0] bg-[#7F011F] rounded-xl hover:bg-[#560015]"
              >
                Add Grade
              </button>
            </form>

            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="bg-[#7F011F]/5 border-b border-[#7F011F]/10 text-[#1F1215]/70">
                    <th className="px-5 py-3 font-semibold">Subject</th>
                    <th className="px-4 py-3 font-semibold">Assessment</th>
                    <th className="px-4 py-3 font-semibold">Category</th>
                    <th className="px-4 py-3 font-semibold text-right">Score</th>
                    <th className="px-4 py-3 font-semibold text-right">Percent</th>
                    <th className="px-4 py-3 font-semibold text-right">Weight</th>
                    <th className="px-4 py-3 font-semibold text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#7F011F]/10">
                  {grades.map((g) => {
                    const subj = subjectMap.get(g.subjectId);
                    const pct = g.maxScore > 0 ? (g.score / g.maxScore) * 100 : 0;
                    return (
                      <tr key={g.id} className="hover:bg-white/45">
                        <td className="px-5 py-3 font-mono text-[#7F011F] font-medium">{subj?.code || '—'}</td>
                        <td className="px-4 py-3 font-medium text-[#1F1215]">{g.title}</td>
                        <td className="px-4 py-3 text-[#1F1215]/70">{g.category}</td>
                        <td className="px-4 py-3 text-right font-mono tabular-nums">
                          {g.score}/{g.maxScore}
                        </td>
                        <td className="px-4 py-3 text-right font-mono tabular-nums font-semibold text-[#2D5F4E]">
                          {pct.toFixed(1)}%
                        </td>
                        <td className="px-4 py-3 text-right font-mono tabular-nums text-[#1F1215]/60">
                          {g.weight}%
                        </td>
                        <td className="px-4 py-3 text-right">
                          <button
                            type="button"
                            onClick={() => store.deleteGrade(g.id)}
                            className="p-1 text-[#1F1215]/40 hover:text-[#7F011F]"
                            aria-label="Delete grade"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </section>
        </div>
      )}

      {/* 5. Reading List & Resources */}
      {tab === 'resources' && (
        <section className="glass-board rounded-2xl overflow-hidden">
          <div className="px-5 py-4 border-b border-[#7F011F]/10">
            <h3 className="font-display text-base font-semibold text-[#1F1215]">
              Reading List & Study Resources
            </h3>
            <p className="text-xs text-[#1F1215]/60">
              Track textbooks, academic papers, video lectures, and reference links.
            </p>
          </div>

          <form
            onSubmit={handleAddResource}
            className="px-5 py-3 bg-[#F5EBD0]/45 border-b border-[#7F011F]/10 grid grid-cols-1 sm:grid-cols-12 gap-2"
          >
            <input
              type="text"
              value={resTitle}
              onChange={(e) => setResTitle(e.target.value)}
              placeholder="Book, paper, or video title..."
              className="sm:col-span-4 px-3 py-2 text-xs bg-white/85 border border-[#7F011F]/15 rounded-xl"
            />
            <select
              value={resSubj}
              onChange={(e) => setResSubj(e.target.value)}
              className="sm:col-span-2 px-2 py-2 text-xs bg-white/85 border border-[#7F011F]/15 rounded-xl"
            >
              {subjects.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.code}
                </option>
              ))}
            </select>
            <select
              value={resType}
              onChange={(e) => setResType(e.target.value as ResourceType)}
              className="sm:col-span-1 px-2 py-2 text-xs bg-white/85 border border-[#7F011F]/15 rounded-xl"
            >
              <option value="Book">Book</option>
              <option value="Paper">Paper</option>
              <option value="Video">Video</option>
              <option value="Link">Link</option>
            </select>
            <input
              type="text"
              value={resNote}
              onChange={(e) => setResNote(e.target.value)}
              placeholder="Chapter / Page note..."
              className="sm:col-span-3 px-3 py-2 text-xs bg-white/85 border border-[#7F011F]/15 rounded-xl"
            />
            <button
              type="submit"
              className="sm:col-span-2 px-3 py-2 text-xs font-medium text-[#F5EBD0] bg-[#7F011F] rounded-xl hover:bg-[#560015]"
            >
              Add Resource
            </button>
          </form>

          <ul className="divide-y divide-[#7F011F]/10">
            {resources.map((r) => {
              const subj = subjectMap.get(r.subjectId);
              return (
                <li
                  key={r.id}
                  className="px-5 py-3.5 flex flex-wrap items-center justify-between gap-3 text-xs"
                >
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-[#7F011F] font-semibold">{r.type}</span>
                      <span className="text-[#1F1215]/30">·</span>
                      <span className="font-mono text-[#2D5F4E] font-medium">{subj?.code || 'General'}</span>
                      <span className="text-[#1F1215]/30">·</span>
                      <span className="text-sm font-medium text-[#1F1215]">{r.title}</span>
                      {r.url && (
                        <a
                          href={r.url}
                          target="_blank"
                          rel="noreferrer"
                          className="text-[#7F011F] hover:text-[#560015] inline-flex items-center"
                          aria-label={`Open ${r.title}`}
                        >
                          <ExternalLink className="h-3.5 w-3.5" />
                        </a>
                      )}
                    </div>
                    {r.progressNote && (
                      <div className="mt-0.5 text-[#1F1215]/60">{r.progressNote}</div>
                    )}
                  </div>

                  <div className="flex items-center gap-2">
                    <select
                      value={r.status}
                      onChange={(e) =>
                        store.updateResourceStatus(r.id, e.target.value as ResourceStatus)
                      }
                      className="px-2.5 py-1.5 text-xs border border-[#7F011F]/15 rounded-xl bg-white/85"
                    >
                      <option value="To Read">To Read</option>
                      <option value="Reading">Reading</option>
                      <option value="Completed">Completed</option>
                    </select>
                    <button
                      type="button"
                      onClick={() => store.deleteResource(r.id)}
                      className="p-1 text-[#1F1215]/40 hover:text-[#7F011F]"
                      aria-label="Delete resource"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </li>
              );
            })}
          </ul>
        </section>
      )}
    </div>
  );
}
