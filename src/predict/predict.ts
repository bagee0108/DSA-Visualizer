/**
 * Predict mode: a run that pauses just before something happens and asks what.
 * The learner answers on the drawing. Every answer is read from the frames that
 * follow the pause, never typed. A level's questions live in
 * `src/algorithms/<family>/predict/<level id>.ts` and are loaded when opened.
 */

import type { ParamMap, RegisteredAlgorithm } from '../core/define';
import { makeRng, randomInt } from '../core/random';
import type { EntityId, Frame, GraphSnapshot } from '../core/types';
import { fitsPhone } from './drawing';

export const MAX_MOMENTS = 6;

/** Something on the drawing that can be picked. */
export interface PredictTarget {
  /** A node id on a graph, an index on an array. */
  readonly id: EntityId;
  /** What it is and every value the answer turns on, for a reader who does not see the drawing: "Node 3, distance 5". */
  readonly name: string;
}

export interface PredictQuestion {
  /** The frame the run pauses at. */
  readonly index: number;
  /** That frame as shown, without anything in it that gives the answer away. */
  readonly frame: Frame;
  readonly prompt: string;
  /** What has to be known to work it out, such as how the algorithm breaks a tie. */
  readonly hint: string;
  readonly targets: readonly PredictTarget[];
  readonly answer: EntityId;
  /** The answer in a few words: "node 3 at distance 5". */
  readonly said: string;
  /** Why the answer is the answer, with the real values. */
  readonly explain: string;
  /** Why this other target is not, with the real values, without naming the answer. */
  readonly whyNot: (target: EntityId) => string;
  /** Not much of a choice: asked only when a run has too few better ones. */
  readonly easy?: boolean;
}

export interface PredictSpec {
  /** The run it opens with, over the algorithm's defaults: small enough to pick from on a phone. */
  readonly start: ParamMap;
  /** Sizes a new run is drawn from. */
  readonly sizes: readonly [number, number];
  /** The strip that would give the answer away, hidden until there is one. */
  readonly hides: string | null;
  /** What the preset builders leave alone but a new run should vary. */
  readonly vary?: (params: ParamMap, rng: () => number) => ParamMap;
  /** Every moment of the run worth asking about, in order. */
  readonly questions: (frames: readonly Frame[], params: ParamMap) => readonly PredictQuestion[];
}

/** Below this many real choices a run's easy moments are asked too. */
const ENOUGH = 3;

/** At most MAX_MOMENTS of a run's moments, spread evenly from the first to the last. */
export function pickMoments(all: readonly PredictQuestion[]): readonly PredictQuestion[] {
  const real = all.filter((question) => question.easy !== true);
  const from = real.length >= ENOUGH ? real : all;
  if (from.length <= MAX_MOMENTS) return from;
  return Array.from({ length: MAX_MOMENTS }, (_, k) => from[Math.round((k * (from.length - 1)) / (MAX_MOMENTS - 1))]).filter((question) => question !== undefined);
}

const TRIES = 30;

/** A new run for this level: a preset at a small size that has something to ask, or the last one tried. */
export function newRun(spec: PredictSpec, algorithm: RegisteredAlgorithm, seed: number): ParamMap {
  const rng = makeRng(seed);
  let params: ParamMap = spec.start;
  for (let attempt = 0; attempt < TRIES; attempt++) {
    const preset = algorithm.presets[randomInt(rng, 0, algorithm.presets.length - 1)];
    if (preset === undefined) break;
    const built = preset.build(randomInt(rng, spec.sizes[0], spec.sizes[1]), rng);
    params = spec.vary?.(built, rng) ?? built;
    const run = algorithm.build(params);
    const first = run.ok ? run.frames[0] : undefined;
    if (run.ok && first !== undefined && fitsPhone(first) && pickMoments(spec.questions(run.frames, { ...algorithm.defaults, ...params })).length >= ENOUGH) return params;
  }
  return params;
}

/** The graph in a frame of a graph level. */
export function graphIn(frame: Frame): GraphSnapshot {
  if (frame.structure.kind !== 'graph') throw new Error(`expected a graph frame, got ${frame.structure.kind}`);
  return frame.structure;
}

/** A frame with the structure as it stands and none of the step's own marks, so only the state is on show. */
export function unmarked(frame: Frame): Frame {
  return { ...frame, highlights: {}, pointers: {} };
}

/** "3", "3 and 5", "3, 5 and 8", "3, 5, 8 and 4 more". */
export function listed(items: readonly string[], most = 4): string {
  const shown = items.length > most ? [...items.slice(0, most - 1), `${items.length - most + 1} more`] : items;
  if (shown.length <= 1) return shown[0] ?? '';
  return `${shown.slice(0, -1).join(', ')} and ${shown[shown.length - 1] ?? ''}`;
}
