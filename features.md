# The Long Road — Feature Map

| Feature | Owning Files | Status |
|---|---|---|
| Verbatim 11-phase roadmap dataset | `src/data/roadmap.ts`, `src/types/roadmap.ts` | stable |
| Date, week, freeze & schedule math | `src/lib/dates.ts`, `src/lib/dates.test.ts` | stable |
| XP, ranks, badges & Rule 6 unlocking | `src/lib/progression.ts`, `src/data/ranks.ts`, `src/lib/progression.test.ts` | stable |
| Versioned localStorage & JSON backup | `src/lib/storage.ts`, `src/store/RoadmapContext.tsx` | stable |
| Mission Control dashboard | `src/components/dashboard/MissionControl.tsx`, `FreezeBanner.tsx`, `NextActionCard.tsx`, `WeeklyHoursRing.tsx` | stable |
| Pannable SVG Journey Map | `src/components/map/JourneyMap.tsx`, `Rule6OverrideModal.tsx` | stable |
| Phase detail, proof gate, notes & projects | `src/components/phase/PhaseView.tsx`, `StepCard.tsx`, `ProjectCard.tsx`, `CheckpointPanel.tsx` | stable |
| Profile, 4 themes & badge gallery | `src/components/profile/ProfileView.tsx`, `src/index.css` | stable |
| PWA offline support & install UI | `vite.config.ts`, `src/hooks/usePWAInstall.ts`, `src/components/common/PWAInstallButton.tsx`, `OfflineIndicator.tsx` | stable |
| Byte context mascot | `src/components/mascot/ByteMascot.tsx` | stable |
| Study Engine (Pomodoro, SM-2, Blank-File, DSA) | — | planned (Milestone 2) |
| Interactive Labs (11 labs) | — | planned (Milestone 3) |
| Hint-only AI Tutor, Quests & Boss Fights | — | planned (Milestone 4) |
