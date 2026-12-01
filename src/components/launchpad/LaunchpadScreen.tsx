import React, { useEffect, useState } from 'react';
import { ROADMAP_REGISTRY } from '../../data/roadmaps';
import { useRoadmap } from '../../store/RoadmapContext';
import type { OperatorSigilId, RoadmapId } from '../../types/roadmap';
import { MonolithSelector } from './MonolithSelector';
import { OperatorFoundryCard } from './OperatorFoundryCard';

export const LaunchpadScreen: React.FC = () => {
  const {
    createAndOpenProfile,
    setHorizonOpen,
    importBackup,
    pushToast,
  } = useRoadmap();

  const [operatorName, setOperatorName] = useState('');
  const [sigilId, setSigilId] = useState<OperatorSigilId>('compass');
  const [selectedRoadmapId, setSelectedRoadmapId] = useState<RoadmapId>('master-v2');
  const [startDate, setStartDate] = useState(ROADMAP_REGISTRY['master-v2'].meta.startDate);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    setStartDate(ROADMAP_REGISTRY[selectedRoadmapId].meta.startDate);
  }, [selectedRoadmapId]);

  const selectedDef = ROADMAP_REGISTRY[selectedRoadmapId];

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = operatorName.trim();
    if (!trimmed) {
      setErrorMsg('Enter an operator name (or choose a saved profile above) to open your cockpit.');
      return;
    }
    setErrorMsg(null);
    createAndOpenProfile({
      name: trimmed,
      roadmapId: selectedRoadmapId,
      sigilId,
      startDate,
    });
  };

  const handleImportFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const text = await file.text();
    const res = importBackup(text);
    if (!res.ok) {
      pushToast({
        title: 'Import failed',
        detail: res.error,
        variant: 'error',
      });
    }
    e.target.value = '';
  };

  return (
    <div className="min-h-screen bg-[var(--bg-canvas)] text-[var(--text-primary)] px-4 sm:px-6 lg:px-8 py-8 sm:py-10">
      <div className="mx-auto max-w-6xl space-y-6">
        {/* Clean Editorial Masthead */}
        <header className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-[var(--border-subtle)] pb-5">
          <div>
            <p className="font-mono-num text-xs font-semibold uppercase tracking-widest text-[var(--accent-primary)]">
              AI-OS Engineering Cockpit · Multi-Profile Launcher
            </p>
            <h1 className="mt-1 font-display text-2xl sm:text-3xl font-bold tracking-tight text-[var(--text-primary)]">
              Choose Your Name & Commit to One Roadmap
            </h1>
            <p className="mt-1.5 text-sm text-[var(--text-secondary)] max-w-2xl">
              Master v2.0, Platform v1.0, NetSec v2.0, or Classic Long Road. Each profile binds to a single dedicated roadmap with its own proofs, quizzes, schedule, and labs.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() => setHorizonOpen(true)}
              className="rounded-lg border border-[var(--border-strong)] bg-[var(--bg-surface)] px-3.5 py-2 text-xs font-semibold text-[var(--text-primary)] hover:border-[var(--accent-primary)] transition"
            >
              Inspect AI-OS Alliance Horizon
            </button>
            <label className="cursor-pointer rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3.5 py-2 text-xs font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:border-[var(--border-strong)] transition">
              Restore Profile JSON
              <input
                type="file"
                accept="application/json,.json"
                onChange={handleImportFile}
                className="sr-only"
              />
            </label>
          </div>
        </header>

        <form onSubmit={handleCreate} className="space-y-6">
          <OperatorFoundryCard
            operatorName={operatorName}
            onChangeName={(val) => {
              setOperatorName(val);
              if (errorMsg) setErrorMsg(null);
            }}
            sigilId={sigilId}
            onChangeSigil={setSigilId}
            startDate={startDate}
            onChangeStartDate={setStartDate}
          />

          <MonolithSelector
            selectedRoadmapId={selectedRoadmapId}
            onSelectRoadmap={setSelectedRoadmapId}
          />

          {/* Selected Track Summary & Single Primary Submit CTA */}
          <div className="rounded-2xl border border-[var(--border-strong)] bg-[var(--bg-surface)] p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-sm">
            <div className="space-y-1">
              <div className="flex flex-wrap items-center gap-2 text-xs font-mono-num text-[var(--text-muted)]">
                <span>Selected Track: <strong className="text-[var(--text-primary)]">{selectedDef.meta.shortTitle}</strong></span>
                <span>·</span>
                <span>{selectedDef.phases.length} Phases</span>
                <span>·</span>
                <span>{selectedDef.meta.totalWeeks} Weeks</span>
              </div>
              <p className="text-xs text-[var(--text-secondary)]">
                {selectedDef.meta.cadenceSummary}
              </p>
              {errorMsg && (
                <p role="alert" className="text-xs font-medium text-[var(--status-danger)] pt-1">
                  {errorMsg}
                </p>
              )}
            </div>

            <button
              type="submit"
              className="shrink-0 rounded-xl bg-[var(--accent-primary)] px-6 py-3 text-sm font-bold text-[var(--accent-contrast)] hover:bg-[var(--accent-primary-hover)] transition shadow-sm"
            >
              Create Profile & Open {selectedDef.meta.shortTitle}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
