/** Loads a level's other-language listings on demand: each level's is a chunk of its own, fetched when first shown. */

import type { LevelListings } from './listing';

const MODULES = import.meta.glob<{ readonly listings: LevelListings }>([
  '../algorithms/*/listings/*.ts',
  '!../algorithms/*/listings/*.run.ts',
  '!../algorithms/*/listings/*.test.ts',
]);

const LOADERS = new Map(Object.entries(MODULES).map(([path, load]) => [path.replace(/^.*\/|\.ts$/g, ''), load]));

/** Levels with a listings file. */
export const LISTED_LEVELS: readonly string[] = [...LOADERS.keys()].sort();

const loaded = new Map<string, LevelListings>();

/** The level's listings if they are already here; undefined while they are not. */
export function listingsNow(levelId: string): LevelListings | undefined {
  return LOADERS.has(levelId) ? loaded.get(levelId) : {};
}

export async function loadListings(levelId: string): Promise<LevelListings> {
  const have = listingsNow(levelId);
  if (have !== undefined) return have;
  const module = await LOADERS.get(levelId)?.();
  const listings = module?.listings ?? {};
  loaded.set(levelId, listings);
  return listings;
}
