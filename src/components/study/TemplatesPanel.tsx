import React, { useState } from 'react';
import { Award, CalendarCheck, FileSpreadsheet } from 'lucide-react';
import { useRoadmap } from '../../store/RoadmapContext';
import { MonthlyReviewForm } from './MonthlyReviewForm';
import { PhaseLetterForm } from './PhaseLetterForm';
import { WeeklyLogForm } from './WeeklyLogForm';

type TemplateSection = 'weekly' | 'monthly' | 'letter';

export const TemplatesPanel: React.FC = () => {
  const { pushToast } = useRoadmap();
  const [section, setSection] = useState<TemplateSection>('weekly');

  const copyMarkdown = async (title: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      pushToast({ title: `${title} copied to clipboard`, variant: 'info' });
    } catch {
      pushToast({
        title: 'Clipboard blocked',
        detail: 'Save locally or copy directly from your saved log.',
        variant: 'warning',
      });
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center gap-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-2">
        <button
          type="button"
          onClick={() => setSection('weekly')}
          className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-semibold cursor-pointer ${
            section === 'weekly'
              ? 'bg-[var(--accent-primary)] text-[var(--accent-contrast)]'
              : 'text-[var(--text-secondary)] hover:bg-[var(--bg-elevated)]'
          }`}
        >
          <FileSpreadsheet className="w-3.5 h-3.5" aria-hidden="true" />
          D.1 Weekly Log
        </button>
        <button
          type="button"
          onClick={() => setSection('monthly')}
          className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-semibold cursor-pointer ${
            section === 'monthly'
              ? 'bg-[var(--accent-primary)] text-[var(--accent-contrast)]'
              : 'text-[var(--text-secondary)] hover:bg-[var(--bg-elevated)]'
          }`}
        >
          <CalendarCheck className="w-3.5 h-3.5" aria-hidden="true" />
          D.2 Monthly Review
        </button>
        <button
          type="button"
          onClick={() => setSection('letter')}
          className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-semibold cursor-pointer ${
            section === 'letter'
              ? 'bg-[var(--accent-primary)] text-[var(--accent-contrast)]'
              : 'text-[var(--text-secondary)] hover:bg-[var(--bg-elevated)]'
          }`}
        >
          <Award className="w-3.5 h-3.5" aria-hidden="true" />
          D.3 Phase Letter
        </button>
      </div>

      {section === 'weekly' && <WeeklyLogForm onCopyMarkdown={copyMarkdown} />}
      {section === 'monthly' && <MonthlyReviewForm />}
      {section === 'letter' && <PhaseLetterForm onCopyMarkdown={copyMarkdown} />}
    </div>
  );
};
