/** Loads a level's Predict questions on demand, each level's as a chunk of its own, like its quiz. */

import type { PredictSpec } from './predict';

const MODULES = import.meta.glob<{ readonly predict: PredictSpec }>('../algorithms/*/predict/*.ts');

const LOADERS = new Map(Object.entries(MODULES).map(([path, load]) => [path.replace(/^.*\/|\.ts$/g, ''), load]));

/** Levels with a Predict page. */
export const PREDICT_LEVELS: readonly string[] = [...LOADERS.keys()].sort();

export function hasPredict(levelId: string): boolean {
  return LOADERS.has(levelId);
}

export async function loadPredict(levelId: string): Promise<PredictSpec> {
  const load = LOADERS.get(levelId);
  if (load === undefined) throw new Error(`Nothing to predict for ${levelId}`);
  return (await load()).predict;
}
