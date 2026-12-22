import { describe, expect, it, vi } from 'vitest';
import type { RegisteredAlgorithm } from '../core/define';
import { LANGUAGES } from '../listings/listing';
import { LISTED_LEVELS, loadListings } from '../listings/load';
import { listAlgorithms } from './index';
import { CODE_LINES, codeLineCases, lineTrace } from './codeLines.golden';

// The first test of a level builds all its cases, about 2 s for quicksort here and past the 5 s default on a
// 2-core machine. Only this file gets longer; the cases and assertions are what they were.
vi.setConfig({ testTimeout: 30_000 });

interface Summary {
  /** Case name to its trace, with each step mapped through the JS listing's map. */
  readonly traces: ReadonlyMap<string, string>;
  /** "case: step" for every step a frame or call names that the map does not have. */
  readonly unknown: readonly string[];
  /** Every step a frame or call names, over all cases. */
  readonly emitted: ReadonlySet<string>;
}

const summaries = new Map<string, Summary>();

/** Builds every case of a level once; both tests below read the result. */
function summary(algorithm: RegisteredAlgorithm): Summary {
  const cached = summaries.get(algorithm.meta.id);
  if (cached !== undefined) return cached;
  const known = (step: string): boolean => Object.hasOwn(algorithm.meta.stepLines, step);
  const traces = new Map<string, string>();
  const unknown = new Set<string>();
  const emitted = new Set<string>();
  for (const c of codeLineCases(algorithm)) {
    const built = algorithm.build(c.params);
    if (!built.ok) {
      traces.set(c.name, `error: ${built.error}`);
      continue;
    }
    for (const frame of built.frames) {
      for (const step of [frame.step, ...frame.callStack.map((entry) => entry.step ?? null)]) {
        if (step === null) continue;
        emitted.add(step);
        if (!known(step)) unknown.add(`${c.name}: ${step}`);
      }
    }
    traces.set(
      c.name,
      lineTrace(
        built.frames,
        (frame) => algorithm.lineOf(frame.step),
        (entry) => (entry.step === undefined ? undefined : algorithm.lineOf(entry.step)),
      ),
    );
  }
  const result = { traces, unknown: [...unknown], emitted };
  summaries.set(algorithm.meta.id, result);
  return result;
}

describe('code lines', () => {
  it('has a recorded case table for every level, and every recorded level is registered', () => {
    expect(Object.keys(CODE_LINES).sort()).toEqual(listAlgorithms().map((algorithm) => algorithm.meta.id).sort());
  });

  for (const algorithm of listAlgorithms()) {
    it(`${algorithm.meta.id}: every step a frame or call names is in the JS code's map, for every case`, () => {
      expect(summary(algorithm).unknown).toEqual([]);
    });

    it(`${algorithm.meta.id}: mapping every frame's step through the JS map gives the line it was recorded on, for every case`, () => {
      const recorded = CODE_LINES[algorithm.meta.id] ?? {};
      const { traces } = summary(algorithm);
      expect([...traces.keys()]).toEqual(Object.keys(recorded));
      const changed = [...traces].filter(([name, trace]) => trace !== recorded[name]).map(([name]) => name);
      expect(changed).toEqual([]);
    });

    it(`${algorithm.meta.id}: every step a frame or call names is on a real line of every other language's listing`, async () => {
      expect(LISTED_LEVELS).toContain(algorithm.meta.id);
      const listings = await loadListings(algorithm.meta.id);
      const { emitted } = summary(algorithm);
      expect(emitted.size).toBeGreaterThan(0);
      for (const { id: language } of LANGUAGES) {
        const own = language === 'js' ? undefined : listings[language];
        if (own === undefined) continue;
        const count = own.code.split('\n').length;
        const off = [...emitted].filter((step) => !((own.stepLines[step] ?? 0) >= 1 && (own.stepLines[step] ?? 0) <= count));
        expect(off, language).toEqual([]);
      }
    });
  }
});
