import React, { useEffect, useState } from 'react';
import { ExternalLink, FolderGit2, ShieldCheck } from 'lucide-react';
import { EXPLAIN_OR_DELETE_CHECKLIST } from '../../data/ranks';
import { validateGithubUrl } from '../../lib/progression';
import { isExplainOrDeleteAuditComplete } from '../../lib/study';
import { useRoadmap } from '../../store/RoadmapContext';
import type { ProjectStatus, RoadmapProject } from '../../types/roadmap';

interface ProjectCardProps {
  phaseId: number;
  project: RoadmapProject;
  phaseLocked: boolean;
}

const STATUS_OPTIONS: { value: ProjectStatus; label: string }[] = [
  { value: 'not-started', label: 'Not started' },
  { value: 'building', label: 'Building' },
  { value: 'shipped', label: 'Shipped' },
];

export const ProjectCard: React.FC<ProjectCardProps> = ({
  phaseId,
  project,
  phaseLocked,
}) => {
  const { state, updateProject, pushToast } = useRoadmap();
  const key = `${phaseId}:${project.name}`;
  const saved = state.projects[key];

  const [status, setStatus] = useState<ProjectStatus>(saved?.status ?? 'not-started');
  const [githubUrl, setGithubUrl] = useState<string>(saved?.githubUrl ?? '');
  const [auditChecks, setAuditChecks] = useState<boolean[]>(
    saved?.auditChecks ?? EXPLAIN_OR_DELETE_CHECKLIST.map(() => false),
  );
  const [urlError, setUrlError] = useState<string | null>(null);

  useEffect(() => {
    setStatus(saved?.status ?? 'not-started');
    setGithubUrl(saved?.githubUrl ?? '');
    if (saved?.auditChecks) {
      setAuditChecks(saved.auditChecks);
    }
  }, [saved?.status, saved?.githubUrl, saved?.auditChecks]);

  const auditPassed = isExplainOrDeleteAuditComplete(auditChecks);

  const handleToggleAudit = (index: number) => {
    const next = EXPLAIN_OR_DELETE_CHECKLIST.map((_, i) =>
      i === index ? !auditChecks[i] : Boolean(auditChecks[i]),
    );
    setAuditChecks(next);
    setUrlError(null);
    // If project was shipped and an audit item is unchecked, drop back to building
    const nextStatus = status === 'shipped' && !isExplainOrDeleteAuditComplete(next) ? 'building' : status;
    setStatus(nextStatus);
    updateProject(phaseId, project.name, nextStatus, githubUrl, next);
  };

  const handleStatusChange = (nextStatus: ProjectStatus) => {
    setUrlError(null);
    if (!validateGithubUrl(githubUrl)) {
      setUrlError('Enter a valid http(s) GitHub URL before saving.');
      return;
    }
    if (nextStatus === 'shipped' && !auditPassed) {
      setUrlError(
        'Explain-or-Delete Gate: check all 4 self-audit items below before marking this project Shipped.',
      );
      return;
    }
    setStatus(nextStatus);
    updateProject(phaseId, project.name, nextStatus, githubUrl, auditChecks);
    if (nextStatus === 'shipped') {
      pushToast({
        title: `${project.name} marked Shipped`,
        detail: '+250 XP earned after Explain-or-Delete audit.',
        variant: 'success',
      });
    }
  };

  const handleSaveUrl = (e: React.FormEvent) => {
    e.preventDefault();
    setUrlError(null);
    if (!validateGithubUrl(githubUrl)) {
      setUrlError('Enter a valid http(s) URL (e.g. https://github.com/Tobilion/repo).');
      return;
    }
    updateProject(phaseId, project.name, status, githubUrl, auditChecks);
    pushToast({
      title: 'Project GitHub link saved',
      detail: project.name,
      variant: 'info',
    });
  };

  return (
    <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <FolderGit2 className="w-4 h-4 text-[var(--accent-primary)] shrink-0" aria-hidden="true" />
          <h3 className="font-display text-sm sm:text-base font-bold text-[var(--text-primary)]">
            {project.name}
          </h3>
        </div>

        <div className="flex items-center gap-1 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-inset)] p-1 self-start sm:self-auto">
          {STATUS_OPTIONS.map((opt) => {
            const active = status === opt.value;
            return (
              <button
                key={opt.value}
                type="button"
                disabled={phaseLocked}
                onClick={() => handleStatusChange(opt.value)}
                className={`rounded-md px-2.5 py-1 text-xs font-medium transition-colors whitespace-nowrap cursor-pointer disabled:opacity-40 ${
                  active
                    ? opt.value === 'shipped'
                      ? 'bg-[var(--status-complete)] text-slate-950 font-semibold'
                      : opt.value === 'building'
                        ? 'bg-[var(--status-progress)] text-slate-950 font-semibold'
                        : 'bg-[var(--bg-elevated)] text-[var(--text-primary)]'
                    : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'
                }`}
              >
                {opt.label}
              </button>
            );
          })}
        </div>
      </div>

      <div className="grid gap-3 sm:grid-cols-2">
        <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-inset)] p-3.5">
          <p className="font-display text-[11px] font-semibold text-[var(--text-muted)]">Build</p>
          <p className="mt-1 text-xs text-[var(--text-secondary)] leading-relaxed">{project.build}</p>
        </div>
        <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-inset)] p-3.5">
          <p className="font-display text-[11px] font-semibold text-[var(--accent-primary)]">Deliver</p>
          <p className="mt-1 text-xs text-[var(--text-secondary)] leading-relaxed">{project.deliver}</p>
        </div>
      </div>

      {/* Explain-or-Delete Self-Audit Gate */}
      <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-inset)] p-3.5 space-y-2">
        <div className="flex items-center justify-between gap-2">
          <span className="inline-flex items-center gap-1.5 font-display text-[11px] font-semibold text-[var(--text-primary)]">
            <ShieldCheck
              className={`w-3.5 h-3.5 ${auditPassed ? 'text-[var(--status-complete)]' : 'text-[var(--status-warning)]'}`}
              aria-hidden="true"
            />
            Explain-or-Delete Self-Audit (Required Before Shipped)
          </span>
          <span className="font-mono-num text-[11px] text-[var(--text-muted)]">
            {auditChecks.filter(Boolean).length}/{EXPLAIN_OR_DELETE_CHECKLIST.length}
          </span>
        </div>
        <div className="grid gap-1.5 sm:grid-cols-2">
          {EXPLAIN_OR_DELETE_CHECKLIST.map((item, idx) => (
            <label
              key={idx}
              className="flex items-start gap-2 rounded-md border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2.5 py-2 text-[11px] text-[var(--text-secondary)] cursor-pointer"
            >
              <input
                type="checkbox"
                disabled={phaseLocked}
                checked={Boolean(auditChecks[idx])}
                onChange={() => handleToggleAudit(idx)}
                className="mt-0.5 h-3.5 w-3.5 rounded accent-[var(--accent-primary)] shrink-0"
              />
              <span className="leading-snug">{item}</span>
            </label>
          ))}
        </div>
      </div>

      <form onSubmit={handleSaveUrl} className="flex flex-col sm:flex-row gap-2.5">
        <div className="flex-1">
          <label htmlFor={`repo-${phaseId}-${project.name}`} className="sr-only">
            GitHub repository URL for {project.name}
          </label>
          <input
            id={`repo-${phaseId}-${project.name}`}
            type="url"
            disabled={phaseLocked}
            value={githubUrl}
            onChange={(e) => setGithubUrl(e.target.value)}
            placeholder="https://github.com/Tobilion/..."
            className="w-full rounded-lg border border-[var(--border-strong)] bg-[var(--bg-inset)] px-3 py-2 text-xs text-[var(--text-primary)] placeholder:text-[var(--text-muted)] disabled:opacity-50"
          />
        </div>
        <button
          type="submit"
          disabled={phaseLocked}
          className="rounded-lg border border-[var(--border-strong)] bg-[var(--bg-elevated)] px-4 py-2 text-xs font-medium text-[var(--text-primary)] hover:border-[var(--accent-primary)] disabled:opacity-40 whitespace-nowrap cursor-pointer"
        >
          Save Repo URL
        </button>
        {saved?.githubUrl && (
          <a
            href={saved.githubUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-[var(--accent-primary)]/40 px-3 py-2 text-xs font-medium text-[var(--accent-primary)] hover:underline whitespace-nowrap"
          >
            <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
            Open
          </a>
        )}
      </form>
      {urlError && (
        <p role="alert" className="text-xs text-[var(--status-danger)]">
          {urlError}
        </p>
      )}
    </div>
  );
};
