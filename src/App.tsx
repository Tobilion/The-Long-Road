import React, { useEffect, useRef, useState } from 'react';
import { RoadmapProvider, useRoadmap } from './store/RoadmapContext';
import { TopNav } from './components/layout/TopNav';
import { MobileBottomNav } from './components/layout/MobileBottomNav';
import { MissionControl } from './components/dashboard/MissionControl';
import { JourneyMap } from './components/map/JourneyMap';
import { PhaseView } from './components/phase/PhaseView';
import { ProfileView } from './components/profile/ProfileView';
import { StudyEngineView } from './components/study/StudyEngineView';
import { LabsView } from './components/labs/LabsView';
import { QuickTimeModal } from './components/common/QuickTimeModal';
import { ToastContainer } from './components/common/ToastContainer';
import { OfflineIndicator } from './components/common/OfflineIndicator';
import { InteractiveGuideModal } from './components/guide/InteractiveGuideModal';
import { MentorHintDrawer } from './components/mentor/MentorHintDrawer';
import { CommandPaletteModal } from './components/common/CommandPaletteModal';
import { AllianceHorizonDrawer } from './components/common/AllianceHorizonDrawer';
import { KernelBootOverlay } from './components/launchpad/KernelBootOverlay';
import { LaunchpadScreen } from './components/launchpad/LaunchpadScreen';

const KONAMI_SEQ = [
  'ArrowUp',
  'ArrowUp',
  'ArrowDown',
  'ArrowDown',
  'ArrowLeft',
  'ArrowRight',
  'ArrowLeft',
  'ArrowRight',
  'b',
  'a',
];

const AppShell: React.FC = () => {
  const { activeView, showLaunchpad, storageError, unlockEasterEgg } = useRoadmap();
  const [quickLogOpen, setQuickLogOpen] = useState(false);
  const konamiIdxRef = useRef(0);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
      const expected = KONAMI_SEQ[konamiIdxRef.current];
      if (e.key === expected || e.key.toLowerCase() === expected) {
        konamiIdxRef.current += 1;
        if (konamiIdxRef.current === KONAMI_SEQ.length) {
          konamiIdxRef.current = 0;
          unlockEasterEgg('konami-sentinel', 'Classic Konami Sequence');
        }
      } else {
        konamiIdxRef.current = e.key === KONAMI_SEQ[0] ? 1 : 0;
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [unlockEasterEgg]);

  return (
    <>
      <KernelBootOverlay />

      {showLaunchpad ? (
        <LaunchpadScreen />
      ) : (
        <div className="min-h-screen flex flex-col bg-[var(--bg-canvas)] text-[var(--text-primary)]">
          <TopNav onOpenQuickLog={() => setQuickLogOpen(true)} />

          <main className="flex-1 mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8 py-6 pb-24 md:pb-10">
            {storageError && (
              <div
                role="alert"
                className="mb-5 rounded-xl border border-[var(--status-danger)] bg-[var(--bg-surface)] px-4 py-3 text-xs text-[var(--status-danger)]"
              >
                Storage notice: {storageError}
              </div>
            )}

            {activeView === 'dashboard' && (
              <MissionControl onOpenQuickLog={() => setQuickLogOpen(true)} />
            )}
            {activeView === 'map' && <JourneyMap />}
            {activeView === 'study' && <StudyEngineView />}
            {activeView === 'labs' && <LabsView />}
            {activeView === 'phase' && <PhaseView />}
            {activeView === 'profile' && <ProfileView />}
          </main>

          <MobileBottomNav />
          <QuickTimeModal open={quickLogOpen} onClose={() => setQuickLogOpen(false)} />
          <MentorHintDrawer />
          <InteractiveGuideModal />
        </div>
      )}

      <CommandPaletteModal />
      <AllianceHorizonDrawer />
      <ToastContainer />
      <OfflineIndicator />
    </>
  );
};

export default function App() {
  return (
    <RoadmapProvider>
      <AppShell />
    </RoadmapProvider>
  );
}
