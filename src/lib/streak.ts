import {DayKey, addDays, dayDiff} from './days';
import type {LedgerEvent} from './restores';

/**
 * Streak state. Two numbers are kept deliberately separate:
 *
 *   current streak  — consecutive clean days since `streakStart`. A logged slip
 *                     (start over) resets it.
 *   lifetime days   — `bankedDays + current streak`. Drives rank, savings and
 *                     companions, and a slip NEVER reduces it: starting over
 *                     banks the streak first.
 *
 * Clean days are calendar days. A day you don't open the app — a missed hold —
 * still counts: you didn't smoke, you just didn't check in. Only a logged slip
 * breaks the streak.
 */
export type StreakState = {
  /** day key the current streak started (the quit date, or the last restart) */
  streakStart: DayKey;
  /** clean days banked from earlier streaks — survives every slip */
  bankedDays: number;
  /**
   * Highest lifetime ever observed. Rank and unlocked companions are derived
   * from this, so they can't be taken away if the device clock or timezone
   * briefly moves the calendar backwards.
   */
  bestLifetime: number;
};

export const newStreak = (start: DayKey): StreakState => ({
  streakStart: start,
  bankedDays: 0,
  bestLifetime: 0,
});

/** Whole clean days in the current streak (0 on the day it starts). */
export function currentStreakDays(s: StreakState, today: DayKey): number {
  return Math.max(0, dayDiff(s.streakStart, today));
}

/**
 * Is `today` already covered by the last completed hold? A hold one calendar
 * day ahead still counts: flying west can put the local date back behind a day
 * already held, and that day must not re-open. Anything further ahead can only
 * be a wrong device clock, and must not lock the user out of future holds.
 */
export function heldOn(lastHeldAt: DayKey | null, today: DayKey): boolean {
  if (lastHeldAt === null) return false;
  const ahead = dayDiff(today, lastHeldAt);
  return ahead === 0 || ahead === 1;
}

/** Lifetime clean days — banked plus current. Drives savings. */
export function lifetimeDays(s: StreakState, today: DayKey): number {
  return s.bankedDays + currentStreakDays(s, today);
}

/** Days that count for rank and unlocks: never lower than ever reached. */
export function progressDays(s: StreakState, today: DayKey): number {
  return Math.max(lifetimeDays(s, today), s.bestLifetime);
}

/** Record today's lifetime as the high-water mark if it's a new best. */
export function recordProgress(s: StreakState, today: DayKey): StreakState {
  const life = lifetimeDays(s, today);
  return life > s.bestLifetime ? {...s, bestLifetime: life} : s;
}

/**
 * A logged slip where the user starts over: bank the clean days earned so far
 * (lifetime, rank and savings are untouched), then restart the streak today.
 */
export function startOver(s: StreakState, today: DayKey): StreakState {
  const recorded = recordProgress(s, today);
  return {
    streakStart: today,
    bankedDays: recorded.bankedDays + currentStreakDays(recorded, today),
    bestLifetime: recorded.bestLifetime,
  };
}

/** The quit date on record. Without one: clean days earned before this streak. */
export const quitDateOf = (quitDate: DayKey | null, s: StreakState): DayKey =>
  quitDate ?? addDays(s.streakStart, -s.bankedDays);

/**
 * The latest quit date that still fits a logged slip: the day of the first
 * start-over (you can't have slipped before quitting). null = never started over.
 */
export function latestQuitDate(
  quitDate: DayKey,
  s: StreakState,
  ledger: LedgerEvent[],
): DayKey | null {
  const resets = ledger.filter(e => e.kind === 'reset').map(e => e.day);
  if (resets.length > 0) return resets.reduce((a, b) => (a <= b ? a : b));
  // upgraded from the first version, which kept banked days but no slip history
  return s.bankedDays > 0 || s.streakStart !== quitDate ? s.streakStart : null;
}

/**
 * The user corrects the quit date they entered.
 *   never started over — the current streak simply starts on the new date
 *   started over before — the current streak began at that slip, so it stays;
 *                         the days gained or lost belong to the banked ones
 * The high-water mark is recomputed too: a mistyped date must not leave behind
 * a rank that was never earned. (A slip, by contrast, never lowers it.)
 */
export function correctQuitDate(
  s: StreakState,
  ledger: LedgerEvent[],
  from: DayKey,
  to: DayKey,
  today: DayKey,
): StreakState {
  if (from === to) return s;
  const next =
    latestQuitDate(from, s, ledger) === null
      ? newStreak(to)
      : {...s, bankedDays: Math.max(0, s.bankedDays + dayDiff(to, from)), bestLifetime: 0};
  return recordProgress(next, today);
}
