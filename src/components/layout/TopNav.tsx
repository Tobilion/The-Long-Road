import React, { useEffect, useRef, useState } from 'react';
import { ChevronDown, Plus, Trash2, Users } from 'lucide-react';
import { getRoadmapDef } from '../../data/roadmaps';
import { computeProfileCompletionStats } from '../../lib/profiles';
import { useRoadmap, type AppView } from '../../store/RoadmapContext';
import { OperatorSigilIcon } from '../common/OperatorSigilIcon';

interface TopNavProps {
  onOpenQuickLog: () => void;
}

const NAV_ITEMS: { id: AppView; label: string }[] = [
  { id: 'dashboard', label: 'Mission Control' },
  { id: 'map', label: 'Journey Map' },
  { id: 'study', label: 'Study Engine' },
  { id: 'labs', label: 'Labs' },
  { id: 'phase', label: 'Phase Detail' },
  { id: 'profile', label: 'Profile' },
];

export const TopNav: React.FC<TopNavProps> = ({ onOpenQuickLog }) => {
  const {
    profiles,
    activeProfile,
    activeRoadmap,
    activeView,
    setActiveView,
    registerLogoClick,
    setShowLaunchpad,
    switchProfile,
    deleteProfile,
  } = useRoadmap();

  const [menuOpen, setMenuOpen] = useState(false);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const menuRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!menuOpen) {
      setConfirmDeleteId(null);
      return;
    }
    const onPointer = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setMenuOpen(false);
      }
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMenuOpen(false);
    };
    window.addEventListener('mousedown', onPointer);
    window.addEventListener('keydown', onKey);
    return () => {
      window.removeEventListener('mousedown', onPointer);
      window.removeEventListener('keydown', onKey);
    };
  }, [menuOpen]);

  return (
    <header className="sticky top-0 z-30 border-b border-[var(--border-subtle)] bg-[var(--bg-surface)]/95 backdrop-blur-sm">
      <div className="mx-auto flex h-14 max-w-7xl items-center justify-between gap-6 px-4 sm:px-6 lg:px-8">
        {/* Zone 1: Single-line brand wordmark dynamically showing active roadmap */}
        <button
          type="button"
          onClick={() => {
            registerLogoClick();
            setActiveView('dashboard');
          }}
          className="font-display text-sm sm:text-base font-bold tracking-tight text-[var(--text-primary)] hover:text-[var(--accent-primary)] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          {activeRoadmap.meta.shortTitle.toUpperCase()}
        </button>

        {/* Zone 2: Clean single-line navigation links */}
        <nav aria-label="Primary navigation" className="hidden md:flex items-center gap-5 lg:gap-7">
          {NAV_ITEMS.map((item) => {
            const isActive = activeView === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveView(item.id)}
                aria-current={isActive ? 'page' : undefined}
                className={`relative py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  isActive
                    ? 'text-[var(--accent-primary)]'
                    : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                }`}
              >
                {item.label}
                {isActive && (
                  <span
                    aria-hidden="true"
                    className="absolute bottom-0 left-0 right-0 h-0.5 bg-[var(--accent-primary)]"
                  />
                )}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: Quick Profile Switcher Popover + Primary CTA */}
        <div className="flex items-center gap-2.5 shrink-0">
          <div className="relative" ref={menuRef}>
            <button
              type="button"
              onClick={() => setMenuOpen((prev) => !prev)}
              aria-expanded={menuOpen}
              aria-haspopup="menu"
              aria-label={`Switch operator profile (${activeProfile?.name ?? 'Switch'})`}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--border-strong)] bg-[var(--bg-elevated)] px-2.5 py-2 text-xs font-medium text-[var(--text-primary)] hover:border-[var(--accent-primary)] transition-colors whitespace-nowrap cursor-pointer"
            >
              <OperatorSigilIcon
                sigilId={activeProfile?.sigilId ?? 'compass'}
                className="h-3.5 w-3.5 text-[var(--accent-primary)]"
              />
              <span className="max-w-[96px] truncate hidden sm:inline">
                {activeProfile?.name ?? 'Switch'}
              </span>
              <ChevronDown className="h-3 w-3 text-[var(--text-muted)]" aria-hidden="true" />
            </button>

            {menuOpen && (
              <div
                role="menu"
                aria-label="Operator profile quick switcher"
                className="absolute right-0 mt-2 w-72 rounded-xl border border-[var(--border-strong)] bg-[var(--bg-surface)] p-3 shadow-2xl space-y-2.5 z-50"
              >
                <div className="flex items-center justify-between px-1 text-[11px] font-mono-num text-[var(--text-muted)]">
                  <span>Local Profiles ({profiles.length})</span>
                  <button
                    type="button"
                    onClick={() => {
                      setMenuOpen(false);
                      setActiveView('profile');
                    }}
                    className="inline-flex items-center gap-1 text-[var(--accent-primary)] hover:underline cursor-pointer"
                  >
                    <Users className="w-3 h-3" aria-hidden="true" />
                    Manage
                  </button>
                </div>

                <div className="max-h-60 overflow-y-auto space-y-1.5">
                  {profiles.map((prof) => {
                    const isCurrent = prof.id === activeProfile?.id;
                    const def = getRoadmapDef(prof.roadmapId);
                    const stats = computeProfileCompletionStats(prof);
                    const confirming = confirmDeleteId === prof.id;

                    return (
                      <div
                        key={prof.id}
                        className={`rounded-lg border p-2 text-xs ${
                          isCurrent
                            ? 'border-[var(--accent-primary)] bg-[var(--accent-soft)]'
                            : 'border-[var(--border-subtle)] bg-[var(--bg-inset)]'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <button
                            type="button"
                            onClick={() => {
                              if (!isCurrent) switchProfile(prof.id);
                              setMenuOpen(false);
                            }}
                            className="flex items-center gap-2 min-w-0 flex-1 text-left cursor-pointer"
                          >
                            <OperatorSigilIcon
                              sigilId={prof.sigilId}
                              className="h-3.5 w-3.5 text-[var(--accent-primary)] shrink-0"
                            />
                            <div className="min-w-0">
                              <p className="font-semibold text-[var(--text-primary)] truncate">
                                {prof.name}
                                {isCurrent && (
                                  <span className="ml-1.5 text-[10px] font-mono-num text-[var(--accent-primary)]">
                                    Active
                                  </span>
                                )}
                              </p>
                              <p className="font-mono-num text-[10px] text-[var(--text-muted)] truncate">
                                {def.meta.shortTitle} · {stats.percent}%
                              </p>
                            </div>
                          </button>

                          {!confirming ? (
                            <button
                              type="button"
                              onClick={() => setConfirmDeleteId(prof.id)}
                              aria-label={`Remove profile ${prof.name}`}
                              title={`Remove ${prof.name}`}
                              className="rounded p-1.5 text-[var(--text-muted)] hover:text-[var(--status-danger)] hover:bg-[var(--status-danger)]/10 transition-colors cursor-pointer shrink-0"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          ) : (
                            <div className="flex items-center gap-1 shrink-0">
                              <button
                                type="button"
                                onClick={() => {
                                  deleteProfile(prof.id);
                                  setConfirmDeleteId(null);
                                  if (profiles.length <= 1) setMenuOpen(false);
                                }}
                                className="rounded bg-[var(--status-danger)] px-2 py-1 text-[10px] font-semibold text-white cursor-pointer"
                              >
                                Remove
                              </button>
                              <button
                                type="button"
                                onClick={() => setConfirmDeleteId(null)}
                                className="rounded border border-[var(--border-subtle)] px-1.5 py-1 text-[10px] text-[var(--text-secondary)] cursor-pointer"
                              >
                                No
                              </button>
                            </div>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>

                <button
                  type="button"
                  onClick={() => {
                    setMenuOpen(false);
                    setShowLaunchpad(true);
                  }}
                  className="w-full inline-flex items-center justify-center gap-1.5 rounded-lg bg-[var(--accent-primary)] px-3 py-2 text-xs font-semibold text-[var(--accent-contrast)] hover:bg-[var(--accent-primary-hover)] transition-colors cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                  New Profile / Switch Track
                </button>
              </div>
            )}
          </div>

          <button
            type="button"
            onClick={onOpenQuickLog}
            className="rounded-lg bg-[var(--accent-primary)] px-3.5 sm:px-4 py-2 text-xs font-semibold text-[var(--accent-contrast)] hover:bg-[var(--accent-primary-hover)] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            Log Study Time
          </button>
        </div>
      </div>
    </header>
  );
};
