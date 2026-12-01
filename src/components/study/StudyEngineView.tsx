import React from 'react';
import {
  BookOpen,
  Brain,
  Code2,
  FileCode2,
  FileSpreadsheet,
  Target,
  Timer,
} from 'lucide-react';
import { toLocalDateIso } from '../../lib/dates';
import { getDueCards } from '../../lib/sm2';
import { useRoadmap, type StudyTab } from '../../store/RoadmapContext';
import { AiPolicyPanel } from './AiPolicyPanel';
import { BlankFileLab } from './BlankFileLab';
import { DsaTrackerPanel } from './DsaTrackerPanel';
import { FlashcardsPanel } from './FlashcardsPanel';
import { FocusTimerPanel } from './FocusTimerPanel';
import { PaperLogPanel } from './PaperLogPanel';
import { QuizArenaPanel } from './QuizArenaPanel';
import { TemplatesPanel } from './TemplatesPanel';

const TABS: { id: StudyTab; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
  { id: 'timer', label: 'Focus Timer', icon: Timer },
  { id: 'quizzes', label: 'Quiz & Drills', icon: Target },
  { id: 'flashcards', label: 'Flashcards', icon: Brain },
  { id: 'blank-file', label: 'Blank-File Lab', icon: FileCode2 },
  { id: 'dsa', label: 'DSA Tracker', icon: Code2 },
  { id: 'papers', label: 'Paper Log', icon: BookOpen },
  { id: 'templates', label: 'Part D Templates', icon: FileSpreadsheet },
];

export const StudyEngineView: React.FC = () => {
  const {
    state,
    studyTab,
    setStudyTab,
    hoursThisWeek,
    weeklyTarget,
    blankFileStreak,
  } = useRoadmap();

  const dueCardsCount = getDueCards(state.flashcards, toLocalDateIso()).length;

  return (
    <div className="space-y-5">
      {/* Header + Compact Live Counters */}
      <header className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <p className="font-mono-num text-[11px] font-semibold uppercase tracking-wider text-[var(--accent-primary)]">
            Study Engine
          </p>
          <h1 className="mt-1 font-display text-xl sm:text-2xl font-bold text-[var(--text-primary)]">
            Daily Practice, Recall &amp; Verification Lab
          </h1>
          <p className="mt-1 text-xs text-[var(--text-secondary)]">
            Everything works 100% offline in your browser — built to enforce active recall and blank-file honesty.
          </p>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 shrink-0">
          <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-inset)] px-3 py-2">
            <p className="font-mono-num text-[10px] text-[var(--text-muted)]">This Week</p>
            <p className="font-mono-num text-sm font-bold text-[var(--text-primary)]">
              {hoursThisWeek}h / {weeklyTarget.minHours}h
            </p>
          </div>
          <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-inset)] px-3 py-2">
            <p className="font-mono-num text-[10px] text-[var(--text-muted)]">Cards Due</p>
            <p className="font-mono-num text-sm font-bold text-[var(--accent-primary)]">
              {dueCardsCount}
            </p>
          </div>
          <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-inset)] px-3 py-2">
            <p className="font-mono-num text-[10px] text-[var(--text-muted)]">Blank-File</p>
            <p className="font-mono-num text-sm font-bold text-[var(--text-primary)]">
              {blankFileStreak} / 4 streak
            </p>
          </div>
          <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-inset)] px-3 py-2">
            <p className="font-mono-num text-[10px] text-[var(--text-muted)]">DSA Total</p>
            <p className="font-mono-num text-sm font-bold text-[var(--text-primary)]">
              {state.dsaProblems.length} / 150
            </p>
          </div>
        </div>
      </header>

      {/* Part A.6 AI Policy Traffic-Light Accordion */}
      <AiPolicyPanel />

      {/* Study Engine Tabs */}
      <nav
        aria-label="Study Engine tools"
        className="flex items-center gap-1.5 overflow-x-auto rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-1.5"
      >
        {TABS.map((tab) => {
          const Icon = tab.icon;
          const active = studyTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setStudyTab(tab.id)}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-semibold whitespace-nowrap transition-colors cursor-pointer ${
                active
                  ? 'bg-[var(--accent-primary)] text-[var(--accent-contrast)]'
                  : 'text-[var(--text-secondary)] hover:bg-[var(--bg-elevated)] hover:text-[var(--text-primary)]'
              }`}
            >
              <Icon className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </nav>

      {/* Active Study Panel */}
      <div>
        {studyTab === 'timer' && <FocusTimerPanel />}
        {studyTab === 'quizzes' && <QuizArenaPanel />}
        {studyTab === 'flashcards' && <FlashcardsPanel />}
        {studyTab === 'blank-file' && <BlankFileLab />}
        {studyTab === 'dsa' && <DsaTrackerPanel />}
        {studyTab === 'papers' && <PaperLogPanel />}
        {studyTab === 'templates' && <TemplatesPanel />}
      </div>
    </div>
  );
};
