/**
 * What the reader has earned: the best quiz result per level, keyed by level
 * id (numbers move when the order does). It lives in this browser only, and
 * nothing is locked by it. When storage is refused or full it still counts
 * for the visit.
 */

import { useSyncExternalStore } from 'react';

export const PROGRESS_KEY = 'treewidth.progress.v1';
export const MAX_STARS = 3;

/** Best number of right answers per level, 0 to 5. A level never finished has no entry. */
export type Progress = Readonly<Record<string, number>>;

const NONE: Progress = Object.freeze({});
const MAX_RIGHT = 5;

/** 3 right is one star, 4 two, 5 three. */
export function starsFor(right: number | undefined): number {
  return right === undefined ? 0 : Math.max(0, Math.min(MAX_STARS, right - 2));
}

/** Anything that is not a saved result is dropped, entry by entry. */
export function parseProgress(raw: string | null): Progress {
  if (raw === null) return NONE;
  try {
    const saved: unknown = JSON.parse(raw);
    if (typeof saved !== 'object' || saved === null || Array.isArray(saved)) return NONE;
    const good = Object.entries(saved).filter((entry): entry is [string, number] => Number.isInteger(entry[1]) && entry[1] >= 0 && entry[1] <= MAX_RIGHT);
    return good.length === 0 ? NONE : Object.fromEntries(good);
  } catch {
    return NONE;
  }
}

/** The progress with this result in it: the better of the two is kept. */
export function withResult(progress: Progress, levelId: string, right: number): Progress {
  const best = Object.hasOwn(progress, levelId) ? progress[levelId] : undefined;
  return best !== undefined && best >= right ? progress : { ...progress, [levelId]: right };
}

function read(): Progress {
  try {
    return parseProgress(localStorage.getItem(PROGRESS_KEY));
  } catch {
    return NONE;
  }
}

let current: Progress | null = null;
const listeners = new Set<() => void>();

function set(next: Progress): void {
  current = next;
  for (const listener of listeners) listener();
}

export function getProgress(): Progress {
  current ??= read();
  return current;
}

/** Records a finished quiz, keeping the best result. Reads what is saved first, so another tab's result is not lost. */
export function recordResult(levelId: string, right: number): void {
  let next = getProgress();
  for (const [id, best] of Object.entries(read())) next = withResult(next, id, best);
  next = withResult(next, levelId, right);
  try {
    localStorage.setItem(PROGRESS_KEY, JSON.stringify(next));
  } catch {
    // Not remembered; it still counts for this visit.
  }
  set(next);
}

export function clearProgress(): void {
  try {
    localStorage.removeItem(PROGRESS_KEY);
  } catch {
    // Nothing could be saved, so there is nothing to remove.
  }
  set(NONE);
}

function subscribe(listener: () => void): () => void {
  const onStorage = (event: StorageEvent): void => {
    // null: the whole storage was cleared.
    if (event.key === PROGRESS_KEY || event.key === null) set(read());
  };
  listeners.add(listener);
  window.addEventListener('storage', onStorage);
  return () => {
    listeners.delete(listener);
    window.removeEventListener('storage', onStorage);
  };
}

export function useProgress(): Progress {
  return useSyncExternalStore(subscribe, getProgress);
}

/** A level's best number of right answers, or undefined when its quiz was never finished. */
export function useBest(levelId: string): number | undefined {
  const progress = useProgress();
  return Object.hasOwn(progress, levelId) ? progress[levelId] : undefined;
}
