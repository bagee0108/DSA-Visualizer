import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { parseProgress, PROGRESS_KEY, starsFor, withResult } from './progress';

describe('starsFor', () => {
  it('gives one star for 3 right, two for 4 and three for 5', () => {
    expect([undefined, 0, 1, 2, 3, 4, 5].map(starsFor)).toEqual([0, 0, 0, 0, 1, 2, 3]);
  });
});

describe('withResult', () => {
  it('keeps the best result', () => {
    const first = withResult({}, 'bfs', 4);
    expect(first).toEqual({ bfs: 4 });
    expect(withResult(first, 'bfs', 2)).toBe(first);
    expect(withResult(first, 'bfs', 5)).toEqual({ bfs: 5 });
    expect(withResult(first, 'dfs', 0)).toEqual({ bfs: 4, dfs: 0 });
  });

  it('is not confused by names every object has', () => {
    expect(withResult({}, 'constructor', 1)).toEqual({ constructor: 1 });
  });
});

describe('parseProgress', () => {
  it('drops what is not a result and keeps the rest', () => {
    expect(parseProgress('{"bfs":5,"dfs":6,"a":-1,"b":2.5,"c":"3","d":null,"kmp":0}')).toEqual({ bfs: 5, kmp: 0 });
    for (const raw of [null, '', '{', '[]', '3', 'null']) expect(parseProgress(raw)).toEqual({});
  });
});

describe('the store', () => {
  const saved = new Map<string, string>();
  const working = {
    getItem: (key: string) => saved.get(key) ?? null,
    setItem: (key: string, value: string) => void saved.set(key, value),
    removeItem: (key: string) => void saved.delete(key),
  };
  beforeEach(() => {
    saved.clear();
    vi.resetModules();
  });
  afterEach(() => vi.unstubAllGlobals());

  it('saves the best result, reads it back on the next visit, and clears it', async () => {
    vi.stubGlobal('localStorage', working);
    const visit = await import('./progress');
    visit.recordResult('bfs', 4);
    visit.recordResult('bfs', 3);
    expect(saved.get(PROGRESS_KEY)).toBe('{"bfs":4}');

    vi.resetModules();
    const later = await import('./progress');
    expect(later.getProgress()).toEqual({ bfs: 4 });
    later.clearProgress();
    expect(saved.has(PROGRESS_KEY)).toBe(false);
    expect(later.getProgress()).toEqual({});
  });

  it("keeps another tab's results when it saves", async () => {
    vi.stubGlobal('localStorage', working);
    const here = await import('./progress');
    here.recordResult('bfs', 3);
    saved.set(PROGRESS_KEY, '{"bfs":5,"kmp":4}');
    here.recordResult('dfs', 3);
    expect(JSON.parse(saved.get(PROGRESS_KEY) ?? '')).toEqual({ bfs: 5, kmp: 4, dfs: 3 });
  });

  it('counts for the visit when storage refuses', async () => {
    const refuse = (): never => {
      throw new Error('refused');
    };
    vi.stubGlobal('localStorage', { getItem: refuse, setItem: refuse, removeItem: refuse });
    const visit = await import('./progress');
    visit.recordResult('bfs', 5);
    expect(visit.getProgress()).toEqual({ bfs: 5 });
    visit.clearProgress();
    expect(visit.getProgress()).toEqual({});
  });
});
