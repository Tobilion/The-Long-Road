import React, { useRef, useState } from 'react';
import {
  CalendarSync,
  Check,
  Compass,
  Download,
  GraduationCap,
  Pencil,
  Plus,
  RotateCcw,
  Trash2,
  Upload,
  Users,
} from 'lucide-react';
import { getRoadmapDef } from '../../data/roadmaps';
import { toLocalDateIso } from '../../lib/dates';
import { computeProfileCompletionStats } from '../../lib/profiles';
import { useRoadmap } from '../../store/RoadmapContext';
import { OperatorSigilIcon } from '../common/OperatorSigilIcon';
import { PWAInstallButton } from '../common/PWAInstallButton';
import { AppearanceSettingsCard } from './AppearanceSettingsCard';
import { EasterEggsCard } from './EasterEggsCard';
import { RankAndBadgesCard } from './RankAndBadgesCard';

export const ProfileView: React.FC = () => {
  const {
    profiles,
    activeProfile,
    activeRoadmap,
    state,
    levelInfo,
    earnedBadges,
    reanchorStartDate,
    setExamMode,
    setCatchUpMode,
    openGuide,
    exportBackup,
    importBackup,
    resetAllProgress,
    switchProfile,
    renameProfile,
    deleteProfile,
    setShowLaunchpad,
  } = useRoadmap();

  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [importError, setImportError] = useState<string | null>(null);
  const [confirmReset, setConfirmReset] = useState(false);
  const [startDateInput, setStartDateInput] = useState(state.startDate);
  const [editingProfileId, setEditingProfileId] = useState<string | null>(null);
  const [renameDraft, setRenameDraft] = useState('');
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const handleImportFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    setImportError(null);
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      const res = importBackup(text);
      if (!res.ok) {
        setImportError(res.error ?? 'Import failed.');
      }
    } catch {
      setImportError('Could not read the selected file.');
    } finally {
      e.target.value = '';
    }
  };

  const totalHours = state.timeLogs.reduce((sum, entry) => sum + entry.hours, 0);
  const todayIso = toLocalDateIso();

  return (
    <div className="space-y-6">
      <header className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-[var(--border-subtle)] pb-5">
        <div>
          <p className="font-mono-num text-xs text-[var(--text-muted)]">
            {activeProfile?.name ?? activeRoadmap.meta.owner} · {activeRoadmap.meta.shortTitle} · Level{' '}
            {levelInfo.level} · {levelInfo.xp} XP · {Math.round(totalHours * 10) / 10}h logged
          </p>
          <h1 className="mt-1 font-display text-2xl font-bold text-[var(--text-primary)]">
            Operator Profiles, Ranks &amp; Local Backup
          </h1>
        </div>
        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() => openGuide('full-tour')}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--border-strong)] bg-[var(--bg-elevated)] px-3 py-1.5 text-xs font-semibold text-[var(--text-primary)] hover:border-[var(--accent-primary)] transition-colors cursor-pointer"
          >
            <Compass className="w-3.5 h-3.5 text-[var(--accent-primary)]" aria-hidden="true" />
            Replay Site Guide
          </button>
          <span className="font-mono-num text-xs text-[var(--text-muted)]">
            Secrets {state.unlockedEasterEggs.length}/12 found
          </span>
          <PWAInstallButton />
        </div>
      </header>

      {/* Multi-Profile Local Accounts Manager */}
      <section
        aria-label="Local multi-profile accounts"
        className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 space-y-4"
      >
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <Users className="w-4 h-4 text-[var(--accent-primary)]" aria-hidden="true" />
            <div>
              <h2 className="font-display text-sm font-bold text-[var(--text-primary)]">
                Local Operator Accounts ({profiles.length})
              </h2>
              <p className="text-xs text-[var(--text-muted)]">
                Each profile runs its own strictly isolated roadmap track, proofs, study logs, and workbench state.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setShowLaunchpad(true)}
            className="inline-flex items-center gap-1.5 rounded-lg bg-[var(--accent-primary)] px-3.5 py-2 text-xs font-semibold text-[var(--accent-contrast)] hover:bg-[var(--accent-primary-hover)] transition-colors cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" aria-hidden="true" />
            New Profile / Launchpad
          </button>
        </div>

        <div className="grid gap-3 md:grid-cols-2">
          {profiles.map((prof) => {
            const isCurrent = prof.id === activeProfile?.id;
            const trackDef = getRoadmapDef(prof.roadmapId);
            const stats = computeProfileCompletionStats(prof);
            const isEditing = editingProfileId === prof.id;
            const isDeleting = confirmDeleteId === prof.id;

            return (
              <div
                key={prof.id}
                className={`rounded-xl border p-4 flex flex-col justify-between gap-3 ${
                  isCurrent
                    ? 'border-[var(--accent-primary)] bg-[var(--accent-soft)]'
                    : 'border-[var(--border-subtle)] bg-[var(--bg-inset)]'
                }`}
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="flex h-9 w-9 items-center justify-center rounded-lg border border-[var(--border-strong)] bg-[var(--bg-surface)] text-[var(--accent-primary)] shrink-0">
                      <OperatorSigilIcon sigilId={prof.sigilId} className="w-4 h-4" />
                    </div>
                    <div className="min-w-0">
                      {isEditing ? (
                        <div className="flex items-center gap-1.5">
                          <input
                            type="text"
                            value={renameDraft}
                            onChange={(e) => setRenameDraft(e.target.value)}
                            aria-label={`Rename profile ${prof.name}`}
                            className="rounded border border-[var(--border-strong)] bg-[var(--bg-surface)] px-2 py-1 text-xs text-[var(--text-primary)]"
                          />
                          <button
                            type="button"
                            onClick={() => {
                              renameProfile(prof.id, renameDraft);
                              setEditingProfileId(null);
                            }}
                            aria-label="Save profile name"
                            className="rounded bg-[var(--accent-primary)] p-1 text-[var(--accent-contrast)] cursor-pointer"
                          >
                            <Check className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      ) : (
                        <p className="font-display text-sm font-bold text-[var(--text-primary)] truncate">
                          {prof.name}
                          {isCurrent && (
                            <span className="ml-2 font-mono-num text-[11px] text-[var(--accent-primary)]">
                              · Active
                            </span>
                          )}
                        </p>
                      )}
                      <p className="font-mono-num text-[11px] text-[var(--text-muted)]">
                        {trackDef.meta.shortTitle} · {stats.completedSteps}/{stats.totalSteps} steps (
                        {stats.percent}%) · {stats.hoursLogged}h
                      </p>
                    </div>
                  </div>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[var(--border-subtle)] pt-2.5 text-xs">
                  <div className="flex items-center gap-2">
                    {!isCurrent && (
                      <button
                        type="button"
                        onClick={() => switchProfile(prof.id)}
                        className="rounded-lg bg-[var(--accent-primary)] px-3 py-1.5 font-semibold text-[var(--accent-contrast)] hover:opacity-90 cursor-pointer"
                      >
                        Switch Here
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => {
                        setEditingProfileId(prof.id);
                        setRenameDraft(prof.name);
                      }}
                      className="inline-flex items-center gap-1 rounded-lg border border-[var(--border-strong)] bg-[var(--bg-surface)] px-2.5 py-1.5 text-[var(--text-secondary)] hover:text-[var(--text-primary)] cursor-pointer"
                    >
                      <Pencil className="w-3 h-3" aria-hidden="true" />
                      Rename
                    </button>
                  </div>

                  {!isDeleting ? (
                    <button
                      type="button"
                      onClick={() => setConfirmDeleteId(prof.id)}
                      aria-label={`Delete profile ${prof.name}`}
                      className="inline-flex items-center gap-1 rounded-lg border border-[var(--status-danger)]/40 px-2.5 py-1.5 text-[var(--status-danger)] hover:bg-[var(--status-danger)]/10 cursor-pointer"
                    >
                      <Trash2 className="w-3 h-3" aria-hidden="true" />
                      Delete
                    </button>
                  ) : (
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => {
                          deleteProfile(prof.id);
                          setConfirmDeleteId(null);
                        }}
                        className="rounded bg-[var(--status-danger)] px-2.5 py-1 text-[11px] font-semibold text-white cursor-pointer"
                      >
                        Confirm Delete
                      </button>
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteId(null)}
                        className="px-2 py-1 text-[11px] text-[var(--text-muted)] cursor-pointer"
                      >
                        Cancel
                      </button>
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </section>

      <AppearanceSettingsCard />

      {/* Schedule Calibration & Exam Mode Settings */}
      <section
        aria-label="Schedule and exam mode settings"
        className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 space-y-4"
      >
        <div className="flex items-center gap-2">
          <CalendarSync className="w-4 h-4 text-[var(--accent-primary)]" aria-hidden="true" />
          <h2 className="font-display text-sm font-bold text-[var(--text-primary)]">
            Start Date, Catch-Up &amp; Exam Maintenance Settings
          </h2>
        </div>

        <div className="grid gap-4 lg:grid-cols-2">
          <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-inset)] p-4 space-y-3">
            <p className="font-display text-xs font-semibold text-[var(--text-primary)]">
              Day 1 Anchor Date
            </p>
            <p className="text-xs text-[var(--text-secondary)]">
              Default track baseline is {activeRoadmap.meta.startDate}. Re-anchor cleanly if you need to shift dates forward.
            </p>
            <div className="flex flex-wrap items-center gap-2">
              <label htmlFor="settings-start-date" className="sr-only">
                Roadmap start date
              </label>
              <input
                id="settings-start-date"
                type="date"
                value={startDateInput}
                onChange={(e) => setStartDateInput(e.target.value)}
                className="rounded-lg border border-[var(--border-strong)] bg-[var(--bg-surface)] px-3 py-1.5 font-mono-num text-xs text-[var(--text-primary)]"
              />
              <button
                type="button"
                onClick={() => reanchorStartDate(startDateInput)}
                className="rounded-lg border border-[var(--border-strong)] bg-[var(--bg-elevated)] px-3 py-1.5 text-xs font-medium text-[var(--text-primary)] hover:border-[var(--accent-primary)] cursor-pointer"
              >
                Apply Date
              </button>
              <button
                type="button"
                onClick={() => {
                  setStartDateInput(todayIso);
                  reanchorStartDate(todayIso);
                }}
                className="rounded-lg bg-[var(--accent-primary)] px-3 py-1.5 text-xs font-semibold text-[var(--accent-contrast)] hover:bg-[var(--accent-primary-hover)] cursor-pointer"
              >
                Reset Day 1 to Today
              </button>
            </div>
          </div>

          <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-inset)] p-4 space-y-3">
            <p className="font-display text-xs font-semibold text-[var(--text-primary)]">
              Pacing Modes
            </p>
            <div className="flex flex-col gap-2.5">
              <label className="flex items-center justify-between gap-3 cursor-pointer">
                <span className="flex items-center gap-2 text-xs text-[var(--text-secondary)]">
                  <GraduationCap className="w-4 h-4 text-[var(--accent-primary)] shrink-0" aria-hidden="true" />
                  Exam Maintenance Mode (5h/wk: flashcards + 3 problems/day)
                </span>
                <input
                  type="checkbox"
                  checked={state.examMode}
                  onChange={(e) => setExamMode(e.target.checked)}
                  className="h-4 w-4 rounded accent-[var(--accent-primary)]"
                />
              </label>
              <label className="flex items-center justify-between gap-3 cursor-pointer">
                <span className="text-xs text-[var(--text-secondary)]">
                  Catch-Up Sprint Mode (raises target to 18h/wk to close backlog)
                </span>
                <input
                  type="checkbox"
                  checked={state.catchUpMode}
                  onChange={(e) => setCatchUpMode(e.target.checked)}
                  className="h-4 w-4 rounded accent-[var(--accent-primary)]"
                />
              </label>
            </div>
          </div>
        </div>
      </section>

      <RankAndBadgesCard
        highestUnlockedPhaseId={levelInfo.highestUnlockedPhaseId}
        earnedBadges={earnedBadges}
      />

      <EasterEggsCard />

      {/* Recent Time Logs */}
      <section
        aria-label="Recent study time logs"
        className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] overflow-hidden"
      >
        <div className="flex items-center justify-between border-b border-[var(--border-subtle)] px-5 py-4">
          <h2 className="font-display text-sm font-bold text-[var(--text-primary)]">
            Study Time Log History
          </h2>
          <span className="font-mono-num text-xs text-[var(--text-muted)]">
            {state.timeLogs.length} session{state.timeLogs.length === 1 ? '' : 's'}
          </span>
        </div>

        {state.timeLogs.length === 0 ? (
          <div className="px-5 py-8 text-center">
            <p className="text-xs text-[var(--text-secondary)]">
              No study sessions logged yet. Use &ldquo;Log Study Time&rdquo; or the 50/10 Focus Timer inside Study Engine.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="border-b border-[var(--border-subtle)] bg-[var(--bg-inset)] font-display text-[11px] text-[var(--text-muted)]">
                  <th className="py-2.5 px-4 font-medium">Date</th>
                  <th className="py-2.5 px-4 font-medium">Step</th>
                  <th className="py-2.5 px-4 font-medium">Note</th>
                  <th className="py-2.5 px-4 font-medium text-right">Hours</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border-subtle)]">
                {state.timeLogs.slice(0, 20).map((entry) => (
                  <tr key={entry.id}>
                    <td className="py-2.5 px-4 font-mono-num text-[var(--text-secondary)] whitespace-nowrap">
                      {entry.date}
                    </td>
                    <td className="py-2.5 px-4 font-mono-num text-[var(--text-primary)] whitespace-nowrap">
                      Phase {entry.phaseId} · Step {entry.stepId}
                    </td>
                    <td className="py-2.5 px-4 text-[var(--text-secondary)]">
                      {entry.note || 'Study session'}
                    </td>
                    <td className="py-2.5 px-4 font-mono-num text-right font-semibold text-[var(--accent-primary)] whitespace-nowrap">
                      {entry.hours}h
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {/* JSON Backup & Reset */}
      <section
        aria-label="Backup and data management"
        className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 space-y-4"
      >
        <div>
          <h2 className="font-display text-sm font-bold text-[var(--text-primary)]">
            Profile JSON Backup &amp; Reset
          </h2>
          <p className="mt-1 text-xs text-[var(--text-secondary)]">
            Exports and imports include this profile&apos;s complete progress, workbenches, quizzes, notes, and logs.
            {state.lastBackupAt && ` Last exported: ${state.lastBackupAt.slice(0, 10)}.`}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={exportBackup}
            className="inline-flex items-center gap-2 rounded-lg bg-[var(--accent-primary)] px-4 py-2 text-xs font-semibold text-[var(--accent-contrast)] hover:bg-[var(--accent-primary-hover)] transition-colors cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" aria-hidden="true" />
            Export Profile JSON
          </button>

          <input
            ref={fileInputRef}
            type="file"
            accept="application/json,.json"
            onChange={handleImportFile}
            className="sr-only"
            aria-label="Import JSON backup file"
          />
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="inline-flex items-center gap-2 rounded-lg border border-[var(--border-strong)] bg-[var(--bg-elevated)] px-4 py-2 text-xs font-medium text-[var(--text-primary)] hover:border-[var(--accent-primary)] transition-colors cursor-pointer"
          >
            <Upload className="w-3.5 h-3.5" aria-hidden="true" />
            Import Profile JSON
          </button>

          {!confirmReset ? (
            <button
              type="button"
              onClick={() => setConfirmReset(true)}
              className="inline-flex items-center gap-2 rounded-lg border border-[var(--status-danger)]/50 px-4 py-2 text-xs font-medium text-[var(--status-danger)] hover:bg-[var(--status-danger)]/10 transition-colors cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
              Reset Current Track Progress
            </button>
          ) : (
            <div className="flex items-center gap-2 rounded-lg border border-[var(--status-danger)] bg-[var(--bg-inset)] px-3 py-1.5">
              <span className="text-xs text-[var(--status-danger)]">Confirm reset?</span>
              <button
                type="button"
                onClick={() => {
                  resetAllProgress();
                  setConfirmReset(false);
                }}
                className="rounded bg-[var(--status-danger)] px-2.5 py-1 text-xs font-semibold text-white cursor-pointer"
              >
                Yes, Reset
              </button>
              <button
                type="button"
                onClick={() => setConfirmReset(false)}
                className="rounded px-2 py-1 text-xs text-[var(--text-muted)] hover:text-[var(--text-primary)] cursor-pointer"
              >
                Cancel
              </button>
            </div>
          )}
        </div>

        {importError && (
          <p role="alert" className="text-xs font-medium text-[var(--status-danger)]">
            {importError}
          </p>
        )}
      </section>
    </div>
  );
};
