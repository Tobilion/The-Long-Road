# The Long Road

Interactive, offline-first 156-week training platform built for Tobi to go from beginner to AI builder and cybersecurity defender without vibecoding.

## Implemented in Milestone 1
- **Mission Control Dashboard**: Current week computed from `2026-11-16`, 12-week Roadmap Freeze countdown, Next Concrete Action card, weekly hours ring vs 15–17h target, ahead/behind schedule indicator, active streak, XP/level/rank, and Byte mascot.
- **Interactive Journey Map**: Pannable and zoomable SVG skill tree covering all 11 phases, with Phase 2 (Mathematics for AI) and Phase 7 (Cybersecurity Engineering) rendered as long parallel side tracks, sequential step unlocking, and Rule 6 manual override gating.
- **Phase Detail Pages**: Verbatim roadmap content (info table, goal, why, ordered steps with Resource / How to study it / What to solve or build / Done when, projects with status and GitHub URL, checkpoint checklist, and common traps).
- **Anti-Vibecoding Gate**: Completing any step requires a written one-sentence proof plus optional evidence link.
- **Notes, Time Logging & Backup**: Per-step Markdown notes, study time logging, versioned `localStorage` persistence with JSON export/import and backup reminders, 4 themes, and installable PWA offline support.

## Verification Commands
```bash
npm run lint
npx --yes tsx --test src/lib/dates.test.ts src/lib/progression.test.ts
npm run build
```
