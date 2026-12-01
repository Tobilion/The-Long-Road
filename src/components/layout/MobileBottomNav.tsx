import React from 'react';
import { BookOpen, Compass, Flame, FlaskConical, Map, User } from 'lucide-react';
import { useRoadmap, type AppView } from '../../store/RoadmapContext';

const MOBILE_TABS: { id: AppView; label: string; Icon: React.ComponentType<{ className?: string }> }[] = [
  { id: 'dashboard', label: 'Control', Icon: Compass },
  { id: 'map', label: 'Map', Icon: Map },
  { id: 'study', label: 'Study', Icon: Flame },
  { id: 'labs', label: 'Labs', Icon: FlaskConical },
  { id: 'phase', label: 'Phase', Icon: BookOpen },
  { id: 'profile', label: 'Profile', Icon: User },
];

export const MobileBottomNav: React.FC = () => {
  const { activeView, setActiveView } = useRoadmap();

  return (
    <nav
      aria-label="Mobile navigation"
      className="fixed bottom-0 left-0 right-0 z-30 border-t border-[var(--border-subtle)] bg-[var(--bg-surface)]/95 backdrop-blur-md md:hidden"
    >
      <div className="grid grid-cols-6 h-14">
        {MOBILE_TABS.map(({ id, label, Icon }) => {
          const isActive = activeView === id;
          return (
            <button
              key={id}
              type="button"
              onClick={() => setActiveView(id)}
              aria-current={isActive ? 'page' : undefined}
              className={`flex flex-col items-center justify-center gap-0.5 min-h-[44px] transition-colors ${
                isActive ? 'text-[var(--accent-primary)]' : 'text-[var(--text-muted)]'
              }`}
            >
              <Icon className="w-4 h-4" aria-hidden="true" />
              <span className="text-[11px] font-medium whitespace-nowrap">{label}</span>
            </button>
          );
        })}
      </div>
    </nav>
  );
};
