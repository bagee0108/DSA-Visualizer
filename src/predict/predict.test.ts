/** Every Predict question, on every preset at several sizes and seeds, has exactly one right answer. */

import { beforeAll, describe, expect, it } from 'vitest';

import '../algorithms';
import type { ParamMap, RegisteredAlgorithm } from '../core/define';
import { isOpen, LEVELS } from '../core/levels';
import { makeRng } from '../core/random';
import { getAlgorithm } from '../core/registry';
import type { EntityId, Frame } from '../core/types';
import { stripsOf } from '../renderers';
import { drawFrame, fitsPhone, SCALE, TARGET } from './drawing';
import { hasPredict, loadPredict, PREDICT_LEVELS } from './load';
import { graphIn, listed, MAX_MOMENTS, newRun, pickMoments, type PredictQuestion, type PredictSpec } from './predict';

const SIZES = [4, 5, 7, 9, 14, 40, 100];
const SEEDS = [1, 2, 3, 4, 5];

/**
 * The right answers to a question, worked out without the generator's next
 * frames: from the state on show and the rule the question states. There has to
 * be one, and it has to be the one the frames gave.
 */
type Rule = (question: PredictQuestion, params: ParamMap) => readonly EntityId[];

/** The unvisited nodes with the smallest number beside them. */
const smallestLabel: Rule = ({ frame }) => {
  const { graph, labels, visited } = graphIn(frame);
  const open = graph.nodes.map(({ id }) => ({ id, at: labels[id] === '∞' ? Number.POSITIVE_INFINITY : Number(labels[id]) })).filter(({ id }) => !visited.includes(id));
  const least = Math.min(...open.map(({ at }) => at));
  return Number.isFinite(least) ? open.filter(({ at }) => at === least).map(({ id }) => id) : [];
};

const RULES: Readonly<Record<string, Rule>> = {
  dijkstra: smallestLabel,
};

interface Run {
  readonly where: string;
  readonly params: ParamMap;
  readonly frames: readonly Frame[];
  readonly questions: readonly PredictQuestion[];
}

/** The run a level opens with, its defaults, and every preset at every size and seed. */
function runsOf(algorithm: RegisteredAlgorithm, spec: PredictSpec): readonly Run[] {
  const inputs: { where: string; params: ParamMap }[] = [
    { where: 'start', params: spec.start },
    { where: 'defaults', params: {} },
  ];
  for (const preset of algorithm.presets) {
    for (const size of SIZES) {
      for (const seed of SEEDS) {
        const rng = makeRng(seed);
        const built = preset.build(size, rng);
        inputs.push({ where: `${preset.id} at ${size}, seed ${seed}`, params: spec.vary?.(built, rng) ?? built });
      }
    }
  }
  return inputs.map(({ where, params }) => {
    const merged = { ...algorithm.defaults, ...params };
    const run = algorithm.build(merged);
    if (!run.ok) throw new Error(`${algorithm.meta.id}, ${where}: ${run.error}`);
    return { where, params: merged, frames: run.frames, questions: spec.questions(run.frames, merged) };
  });
}

describe('Predict pages', () => {
  it('belong to open levels, and only to levels that have one', () => {
    const open = LEVELS.filter(isOpen).map((level) => level.id);
    expect(PREDICT_LEVELS.filter((id) => !open.includes(id))).toEqual([]);
    expect(PREDICT_LEVELS).toEqual(Object.keys(RULES).sort());
    expect(hasPredict('kruskal')).toBe(false);
  });
});

describe.each(PREDICT_LEVELS)('predicting %s', (id) => {
  let spec: PredictSpec;
  let algorithm: RegisteredAlgorithm;
  let runs: readonly Run[];
  beforeAll(async () => {
    spec = await loadPredict(id);
    algorithm = getAlgorithm(id) as RegisteredAlgorithm;
    runs = runsOf(algorithm, spec);
  });

  it('has exactly one right answer to every question, the one the rule gives', () => {
    let asked = 0;
    for (const { where, params, questions } of runs) {
      for (const question of questions) {
        const at = `${where}, frame ${question.index}`;
        expect(RULES[id]?.(question, params), at).toEqual([question.answer]);
        expect(question.targets.filter((target) => target.id === question.answer), at).toHaveLength(1);
        expect(new Set(question.targets.map((target) => target.id)).size, at).toBe(question.targets.length);
        expect(question.targets.length, at).toBeGreaterThan(1);
        asked += 1;
      }
    }
    expect(asked).toBeGreaterThan(500);
  });

  it('asks up to six different moments, in order, before what they ask about', () => {
    for (const { where, frames, questions } of runs) {
      const picked = pickMoments(questions);
      expect(picked.length, where).toBeLessThanOrEqual(MAX_MOMENTS);
      expect(picked.length > 0, where).toBe(questions.length > 0);
      picked.forEach((question, k) => {
        expect(question.index, where).toBeGreaterThan(picked[k - 1]?.index ?? -1);
        expect(question.index, where).toBeLessThan(frames.length - 1);
        expect(question.frame.structure, where).toBe(frames[question.index]?.structure);
      });
    }
  });

  it('reads as finished text, and a wrong pick is never told the answer', () => {
    for (const { where, questions } of runs) {
      for (const question of pickMoments(questions)) {
        expect(question.prompt, where).toMatch(/\?$/);
        const wrong = question.targets.filter((target) => target.id !== question.answer);
        const reasons = wrong.map((target) => question.whyNot(target.id));
        for (const text of [question.prompt, question.hint, question.explain, question.said, ...reasons, ...question.targets.map((target) => target.name)]) {
          expect(text, where).not.toMatch(/undefined|NaN|null|\[object|\s{2}|\u2014/);
          expect(text.trim(), where).toBe(text);
          expect(text.length, where).toBeGreaterThan(5);
        }
        for (const reason of reasons) expect(reason, where).not.toContain(question.said);
      }
    }
  });

  it('hides a strip the level really has, so the answer is not on show', () => {
    const labels = stripsOf(runs[0]?.frames[0] ?? null).map((strip) => strip.label);
    if (spec.hides === null) expect(labels).toEqual([]);
    else expect(labels).toContain(spec.hides);
  });

  it('opens, and starts new runs, with at least three questions, small enough for a phone', () => {
    const fits = (params: ParamMap, where: string): void => {
      const merged = { ...algorithm.defaults, ...params };
      const run = algorithm.build(merged);
      if (!run.ok) throw new Error(run.error);
      expect(pickMoments(spec.questions(run.frames, merged)).length, where).toBeGreaterThanOrEqual(3);
      expect(fitsPhone(run.frames[0] as Frame), where).toBe(true);
    };
    fits(spec.start, 'start');
    for (let seed = 0; seed < 60; seed++) fits(newRun(spec, algorithm, seed), `new run ${seed}`);
  });

  it('draws targets of at least 44 px that never overlap, at any size', () => {
    for (const { where, frames } of runs) {
      for (const width of [341, 718]) {
        const drawing = drawFrame(frames[0] as Frame, width);
        if (drawing === null) throw new Error(`${where}: nothing to pick from`);
        expect(drawing.size.width * SCALE, where).toBeCloseTo(drawing.width, 6);
        const boxes = [...drawing.boxes.values()].sort((a, b) => a.left - b.left);
        boxes.forEach((a, i) => {
          if (Math.min(a.width, a.height) < TARGET - 1e-6 || a.left < 0 || a.top < 0 || a.left + a.width > drawing.width || a.top + a.height > drawing.height) {
            throw new Error(`${where} at ${width}: a target of ${a.width} by ${a.height} at ${a.left}, ${a.top}`);
          }
          for (const b of boxes.slice(i + 1)) {
            if (b.left - a.left >= a.width - 1e-6) break;
            if (Math.abs(a.top - b.top) < TARGET - 1e-6) throw new Error(`${where} at ${width}: two targets overlap`);
          }
        });
      }
    }
  });
});

describe('pickMoments', () => {
  const question = (index: number, easy = false): PredictQuestion => ({ index, easy }) as PredictQuestion;

  it('spreads six over a long run, first and last included', () => {
    expect(pickMoments(Array.from({ length: 21 }, (_, k) => question(k))).map(({ index }) => index)).toEqual([0, 4, 8, 12, 16, 20]);
  });

  it('leaves easy moments out unless there is little else', () => {
    expect(pickMoments([question(0, true), question(1), question(2), question(3)]).map(({ index }) => index)).toEqual([1, 2, 3]);
    expect(pickMoments([question(0, true), question(1), question(2)]).map(({ index }) => index)).toEqual([0, 1, 2]);
  });
});

describe('listed', () => {
  it('names a few and counts the rest', () => {
    expect([[], ['a'], ['a', 'b'], ['a', 'b', 'c', 'd'], ['a', 'b', 'c', 'd', 'e']].map((items) => listed(items))).toEqual(['', 'a', 'a and b', 'a, b, c and d', 'a, b, c and 2 more']);
  });
});
