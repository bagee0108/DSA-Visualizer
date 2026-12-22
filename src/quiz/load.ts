/** Loads a level's quiz on demand: each level's is a chunk of its own, fetched when its quiz is opened. */

import type { QuizSpec } from './quiz';

const MODULES = import.meta.glob<{ readonly quiz: QuizSpec }>('../algorithms/*/quizzes/*.ts');

const LOADERS = new Map(Object.entries(MODULES).map(([path, load]) => [path.replace(/^.*\/|\.ts$/g, ''), load]));

/** Levels with a quiz. */
export const QUIZ_LEVELS: readonly string[] = [...LOADERS.keys()].sort();

export function hasQuiz(levelId: string): boolean {
  return LOADERS.has(levelId);
}

export async function loadQuiz(levelId: string): Promise<QuizSpec> {
  const load = LOADERS.get(levelId);
  if (load === undefined) throw new Error(`No quiz for ${levelId}`);
  return (await load()).quiz;
}
