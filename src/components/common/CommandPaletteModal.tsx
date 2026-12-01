import React, { useEffect, useMemo, useRef, useState } from 'react';
import { ACCENT_OPTIONS, THEMES } from '../../data/ranks';
import { getRoadmapDef } from '../../data/roadmaps';
import { useRoadmap } from '../../store/RoadmapContext';
import { OperatorSigilIcon } from './OperatorSigilIcon';

interface CommandAction {
  id: string;
  group: string;
  label: string;
  sublabel?: string;
  run: () => void;
}

export const CommandPaletteModal: React.FC = () => {
  const {
    commandPaletteOpen,
    setCommandPaletteOpen,
    activeRoadmap,
    profiles,
    activeProfile,
    setActiveView,
    setStudyTab,
    openPhase,
    switchProfile,
    setShowLaunchpad,
    setHorizonOpen,
    openGuide,
    setTheme,
    setAccent,
  } = useRoadmap();

  const [query, setQuery] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (commandPaletteOpen) {
      setQuery('');
      setTimeout(() => inputRef.current?.focus(), 20);
    }
  }, [commandPaletteOpen]);

  useEffect(() => {
    if (!commandPaletteOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setCommandPaletteOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [commandPaletteOpen, setCommandPaletteOpen]);

  const actions = useMemo<CommandAction[]>(() => {
    const close = () => setCommandPaletteOpen(false);
    const list: CommandAction[] = [
      {
        id: 'nav-dashboard',
        group: 'Navigation',
        label: 'Mission Control Dashboard',
        sublabel: activeRoadmap.meta.shortTitle,
        run: () => {
          setActiveView('dashboard');
          close();
        },
      },
      {
        id: 'nav-map',
        group: 'Navigation',
        label: 'Journey Map (Skill Tree)',
        sublabel: `${activeRoadmap.phases.length} phases`,
        run: () => {
          setActiveView('map');
          close();
        },
      },
      {
        id: 'nav-quizzes',
        group: 'Study Engine',
        label: 'Quiz & Drills Arena',
        sublabel: 'Boss quizzes, 5-min warm-up, Spot the Bug, Recall',
        run: () => {
          setStudyTab('quizzes');
          setActiveView('study');
          close();
        },
      },
      {
        id: 'nav-timer',
        group: 'Study Engine',
        label: '50/10 Focus Timer & Brown Noise',
        run: () => {
          setStudyTab('timer');
          setActiveView('study');
          close();
        },
      },
      {
        id: 'nav-flashcards',
        group: 'Study Engine',
        label: 'SM-2 Flashcards Deck',
        run: () => {
          setStudyTab('flashcards');
          setActiveView('study');
          close();
        },
      },
      {
        id: 'nav-labs',
        group: 'Workspace',
        label: 'Labs & Track Workbench',
        sublabel:
          activeRoadmap.meta.id === 'platform-v1'
            ? 'Interface Contracts + Blameless Incident Log'
            : activeRoadmap.meta.id === 'netsec-v2'
            ? '20 Frontiers Scorer + Ethics Charter + Lab Kit'
            : '11 Interactive Simulators + Project Shelf',
        run: () => {
          setActiveView('labs');
          close();
        },
      },
      {
        id: 'nav-horizon',
        group: 'Architecture',
        label: 'AI-OS Alliance Horizon Drawer',
        sublabel: 'See how Master, Platform, and NetSec compose without mixing tracks',
        run: () => {
          close();
          setHorizonOpen(true);
        },
      },
      {
        id: 'nav-launchpad',
        group: 'Profiles',
        label: 'Open Profile & Track Launchpad (+ New Profile)',
        run: () => {
          close();
          setShowLaunchpad(true);
        },
      },
      {
        id: 'nav-guide',
        group: 'Help',
        label: 'Interactive Walkthrough Guide',
        run: () => {
          close();
          openGuide('full-tour');
        },
      },
    ];

    for (const p of profiles) {
      const def = getRoadmapDef(p.roadmapId);
      list.push({
        id: `prof-${p.id}`,
        group: 'Switch Profile',
        label: `${p.name}${p.id === activeProfile?.id ? ' (Current)' : ''}`,
        sublabel: def.meta.shortTitle,
        run: () => {
          switchProfile(p.id);
          close();
        },
      });
    }

    for (const phase of activeRoadmap.phases) {
      list.push({
        id: `phase-${phase.id}`,
        group: `${activeRoadmap.meta.shortTitle} Phases`,
        label: `${phase.code ?? `P${phase.id}`}: ${phase.title}`,
        sublabel: `${phase.weeks} · ${phase.steps.length} steps`,
        run: () => {
          openPhase(phase.id);
          close();
        },
      });
    }

    for (const t of THEMES) {
      list.push({
        id: `theme-${t.id}`,
        group: 'Appearance',
        label: `Switch Theme -> ${t.name}`,
        run: () => {
          setTheme(t.id);
          close();
        },
      });
    }

    for (const a of ACCENT_OPTIONS) {
      list.push({
        id: `accent-${a.id}`,
        group: 'Appearance',
        label: `Switch Accent -> ${a.name}`,
        run: () => {
          setAccent(a.id);
          close();
        },
      });
    }

    return list;
  }, [
    activeProfile?.id,
    activeRoadmap.meta.id,
    activeRoadmap.meta.shortTitle,
    activeRoadmap.phases,
    openGuide,
    openPhase,
    profiles,
    setAccent,
    setActiveView,
    setCommandPaletteOpen,
    setHorizonOpen,
    setShowLaunchpad,
    setStudyTab,
    setTheme,
    switchProfile,
  ]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return actions.slice(0, 14);
    return actions
      .filter(
        (a) =>
          a.label.toLowerCase().includes(q) ||
          a.group.toLowerCase().includes(q) ||
          (a.sublabel && a.sublabel.toLowerCase().includes(q)),
      )
      .slice(0, 18);
  }, [actions, query]);

  if (!commandPaletteOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center bg-black/60 backdrop-blur-sm px-4 pt-16 sm:pt-24"
      role="dialog"
      aria-modal="true"
      aria-label="Command Palette"
      onClick={(e) => {
        if (e.target === e.currentTarget) setCommandPaletteOpen(false);
      }}
    >
      <div className="w-full max-w-xl overflow-hidden rounded-2xl border border-[var(--border-strong)] bg-[var(--bg-surface)] shadow-2xl">
        <div className="flex items-center gap-3 border-b border-[var(--border-subtle)] px-4 py-3">
          <span className="font-mono-num text-xs font-bold text-[var(--accent-primary)]">CMD</span>
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={`Search ${activeRoadmap.meta.shortTitle} phases, labs, profiles, themes...`}
            className="w-full bg-transparent text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:outline-none"
          />
          <button
            type="button"
            onClick={() => setCommandPaletteOpen(false)}
            className="rounded border border-[var(--border-subtle)] px-2 py-0.5 text-[11px] font-mono-num text-[var(--text-muted)] hover:text-[var(--text-primary)]"
          >
            Esc
          </button>
        </div>

        <div className="max-h-96 overflow-y-auto divide-y divide-[var(--border-subtle)]">
          {filtered.length === 0 ? (
            <div className="p-6 text-center text-xs text-[var(--text-muted)]">
              No matching phases or actions found for "{query}".
            </div>
          ) : (
            filtered.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={item.run}
                className="flex w-full items-center justify-between gap-3 px-4 py-2.5 text-left hover:bg-[var(--bg-elevated)] transition"
              >
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    {item.id.startsWith('prof-') && (
                      <OperatorSigilIcon sigilId="compass" className="h-3.5 w-3.5 text-[var(--accent-primary)]" />
                    )}
                    <p className="text-xs font-semibold text-[var(--text-primary)] truncate">
                      {item.label}
                    </p>
                  </div>
                  {item.sublabel && (
                    <p className="text-[11px] text-[var(--text-muted)] truncate mt-0.5">
                      {item.sublabel}
                    </p>
                  )}
                </div>
                <span className="shrink-0 font-mono-num text-[10px] uppercase tracking-wider text-[var(--text-muted)]">
                  {item.group}
                </span>
              </button>
            ))
          )}
        </div>
      </div>
    </div>
  );
};
