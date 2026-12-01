import test from 'node:test';
import assert from 'node:assert/strict';
import {
  computeCurrentStreak,
  computeHoursThisWeek,
  computeScheduleStatus,
  computeWeekInfo,
  parseWeekSpan,
} from './dates';
import { ROADMAP_DATA } from '../data/roadmap';
import type { StepProgress, TimeLogEntry } from '../types/roadmap';

test('parseWeekSpan handles ranges and open-ended phases', () => {
  assert.deepEqual(parseWeekSpan('Weeks 1-2'), { startWeek: 1, endWeek: 2, isOngoing: false });
  assert.deepEqual(parseWeekSpan('Weeks 9-44'), { startWeek: 9, endWeek: 44, isOngoing: false });
  assert.deepEqual(parseWeekSpan('From Week 156 and beyond'), {
    startWeek: 156,
    endWeek: 156,
    isOngoing: true,
  });
});

test('computeWeekInfo returns week 1 and 12 freeze weeks on start date', () => {
  const info = computeWeekInfo('2026-11-16', 156, new Date(2026, 10, 16, 10, 0));
  assert.equal(info.currentWeek, 1);
  assert.equal(info.isBeforeStart, false);
  assert.equal(info.freezeWeeksRemaining, 12);
  assert.equal(info.freezeActive, true);
  assert.equal(info.weekStartIso, '2026-11-16');
  assert.equal(info.weekEndIso, '2026-11-22');
});

test('computeWeekInfo computes week 2 and 11 freeze weeks on 2026-11-25', () => {
  const info = computeWeekInfo('2026-11-16', 156, new Date(2026, 10, 25, 9, 0));
  assert.equal(info.currentWeek, 2);
  assert.equal(info.daysSinceStart, 9);
  assert.equal(info.freezeWeeksRemaining, 11);
  assert.equal(info.weekStartIso, '2026-11-23');
  assert.equal(info.weekEndIso, '2026-11-29');
});

test('computeWeekInfo expires roadmap freeze after week 12', () => {
  // Week 13 starts 12 * 7 = 84 days after 2026-11-16 -> 2027-02-08
  const info = computeWeekInfo('2026-11-16', 156, new Date(2027, 1, 8, 12, 0));
  assert.equal(info.currentWeek, 13);
  assert.equal(info.freezeWeeksRemaining, 0);
  assert.equal(info.freezeActive, false);
});

test('computeWeekInfo handles dates before start date safely', () => {
  const info = computeWeekInfo('2026-11-16', 156, new Date(2026, 10, 10, 12, 0));
  assert.equal(info.isBeforeStart, true);
  assert.equal(info.daysUntilStart, 6);
  assert.equal(info.currentWeek, 1);
});

test('computeScheduleStatus reports behind vs on-track vs ahead accurately', () => {
  const emptySteps: Record<string, StepProgress> = {};
  const behind = computeScheduleStatus(2, ROADMAP_DATA.phases, emptySteps);
  assert.equal(behind.status, 'behind');
  assert.equal(behind.expectedStepsCount, 6);
  assert.equal(behind.completedStepsCount, 0);

  const sixSteps: Record<string, StepProgress> = {};
  for (const step of ROADMAP_DATA.phases[0].steps) {
    sixSteps[step.id] = {
      completed: true,
      proof: 'Verified from terminal without notes.',
      evidenceUrl: '',
      completedAt: '2026-11-24T12:00:00Z',
      notes: '',
      hoursLogged: 2,
    };
  }
  const onTrack = computeScheduleStatus(2, ROADMAP_DATA.phases, sixSteps);
  assert.equal(onTrack.status, 'on-track');
  assert.equal(onTrack.deltaSteps, 0);

  sixSteps['1.1'] = {
    completed: true,
    proof: 'Compiled multi-file C project with Makefile.',
    evidenceUrl: '',
    completedAt: '2026-11-25T08:00:00Z',
    notes: '',
    hoursLogged: 3,
  };
  const ahead = computeScheduleStatus(2, ROADMAP_DATA.phases, sixSteps);
  assert.equal(ahead.status, 'ahead');
  assert.equal(ahead.deltaSteps, 1);
});

test('computeHoursThisWeek and computeCurrentStreak aggregate logs cleanly', () => {
  const logs: TimeLogEntry[] = [
    { id: '1', stepId: '0.1', phaseId: 0, hours: 2.5, date: '2026-11-23', note: '', createdAt: '' },
    { id: '2', stepId: '0.2', phaseId: 0, hours: 1.5, date: '2026-11-24', note: '', createdAt: '' },
    { id: '3', stepId: '0.2', phaseId: 0, hours: 2.0, date: '2026-11-25', note: '', createdAt: '' },
    { id: '4', stepId: '0.1', phaseId: 0, hours: 3.0, date: '2026-11-20', note: '', createdAt: '' },
  ];
  assert.equal(computeHoursThisWeek(logs, '2026-11-23', '2026-11-29'), 6);
  assert.equal(computeCurrentStreak(logs, {}, '2026-11-25'), 3);
  // Continues from yesterday if today has no log yet
  assert.equal(computeCurrentStreak(logs.slice(0, 2), {}, '2026-11-25'), 2);
});
