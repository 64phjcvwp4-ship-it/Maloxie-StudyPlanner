import React, { useMemo, useState } from 'react';
import { Check, Copy, Download, FileSpreadsheet, X } from 'lucide-react';
import { PlannerStore } from '../hooks/usePlannerStore';
import { getMondayOfWeek } from '../utils/dates';
import {
  buildAssignmentsTsv,
  buildDailyScheduleTsv,
  buildGradesTsv,
  buildTasksTsv,
  buildWeeklyPlannerTsv,
  copyTextToClipboard,
  downloadTsvAsCsv,
} from '../utils/sheets';

interface SheetsModalProps {
  open: boolean;
  onClose: () => void;
  store: PlannerStore;
  selectedDate: string;
}

type ExportKind = 'daily' | 'weekly' | 'tasks' | 'assignments' | 'grades';

export function SheetsModal({ open, onClose, store, selectedDate }: SheetsModalProps) {
  const [kind, setKind] = useState<ExportKind>('weekly');
  const [copied, setCopied] = useState(false);

  const mondayKey = getMondayOfWeek(selectedDate);

  const tsv = useMemo(() => {
    const { timeBlocks, tasks, assignments, grades, subjects } = store.state;
    switch (kind) {
      case 'daily':
        return buildDailyScheduleTsv(selectedDate, timeBlocks, subjects);
      case 'weekly':
        return buildWeeklyPlannerTsv(mondayKey, timeBlocks, tasks, subjects);
      case 'tasks':
        return buildTasksTsv(tasks, subjects);
      case 'assignments':
        return buildAssignmentsTsv(assignments, subjects);
      case 'grades':
        return buildGradesTsv(grades, subjects);
    }
  }, [kind, mondayKey, selectedDate, store.state]);

  if (!open) return null;

  const lines = tsv.split('\n');
  const previewRows = lines.slice(0, 12).map((line) => line.split('\t'));

  const handleCopy = async () => {
    const ok = await copyTextToClipboard(tsv);
    if (ok) {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const handleDownload = () => {
    downloadTsvAsCsv(`maloxie-${kind}-${selectedDate}.csv`, tsv);
  };

  const tabs: { id: ExportKind; label: string }[] = [
    { id: 'weekly', label: 'Weekly Grid' },
    { id: 'daily', label: 'Daily Schedule' },
    { id: 'tasks', label: 'Priority Tasks' },
    { id: 'assignments', label: 'Assignments' },
    { id: 'grades', label: 'Grades' },
  ];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#1F1215]/50 backdrop-blur-[2px] no-print">
      <div className="w-full max-w-4xl glass-board rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[88vh]">
        <div className="flex items-center justify-between px-6 py-4 border-b border-[#7F011F]/10">
          <div className="flex items-center gap-2.5">
            <FileSpreadsheet className="h-5 w-5 text-[#2D5F4E]" />
            <div>
              <h2 className="font-display text-base font-semibold text-[#1F1215]">
                Copy for Google Sheets & Excel
              </h2>
              <p className="text-xs text-[#1F1215]/60">
                Tab-separated format pastes directly into spreadsheet columns without manual splitting.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 text-[#1F1215]/60 hover:text-[#7F011F] rounded-lg"
            aria-label="Close export modal"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="px-6 py-3 border-b border-[#7F011F]/10 bg-[#F5EBD0]/50 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-1 p-1 bg-white/80 border border-[#7F011F]/15 rounded-xl overflow-x-auto">
            {tabs.map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => setKind(t.id)}
                className={`px-3 py-1.5 text-xs font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 ${
                  kind === t.id
                    ? 'bg-[#7F011F] text-[#F5EBD0]'
                    : 'text-[#1F1215]/70 hover:text-[#7F011F]'
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleDownload}
              className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-[#1F1215] bg-white/85 border border-[#7F011F]/15 rounded-xl hover:bg-white transition-colors whitespace-nowrap shrink-0"
            >
              <Download className="h-3.5 w-3.5" />
              Download CSV
            </button>
            <button
              type="button"
              onClick={handleCopy}
              className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium text-[#F5EBD0] bg-[#2D5F4E] rounded-xl hover:bg-[#21473A] transition-colors whitespace-nowrap shrink-0"
            >
              {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
              {copied ? 'Copied for Sheets' : 'Copy Table for Sheets'}
            </button>
          </div>
        </div>

        <div className="p-6 overflow-auto flex-1">
          <div className="border border-[#7F011F]/15 rounded-xl overflow-x-auto bg-white/80">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-[#7F011F] text-[#F5EBD0]">
                  {previewRows[0]?.map((cell, idx) => (
                    <th key={idx} className="px-3 py-2 font-semibold whitespace-nowrap">
                      {cell}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-[#7F011F]/10">
                {previewRows.slice(1).length === 0 ? (
                  <tr>
                    <td
                      colSpan={previewRows[0]?.length || 1}
                      className="px-3 py-6 text-center text-[#1F1215]/45"
                    >
                      No entries recorded for this view yet.
                    </td>
                  </tr>
                ) : (
                  previewRows.slice(1).map((row, rIdx) => (
                    <tr key={rIdx} className="hover:bg-[#F5EBD0]/40">
                      {row.map((cell, cIdx) => (
                        <td key={cIdx} className="px-3 py-2 text-[#1F1215] tabular-nums whitespace-nowrap">
                          {cell}
                        </td>
                      ))}
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
          {lines.length > 12 && (
            <p className="mt-2 text-xs text-[#1F1215]/55">
              Showing 11 of {lines.length - 1} rows. All rows are included when copying or downloading.
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
