/** The code to show for a level in the chosen language, falling back to TypeScript with a reason when there is none. */

import { useEffect, useMemo, useState } from 'react';

import type { RegisteredAlgorithm } from '../core/define';
import type { StepId } from '../core/steps';
import { languageLabel, type Language, type LevelListings } from './listing';
import { listingsNow, loadListings } from './load';

export interface ShownListing {
  readonly language: Language;
  readonly lines: readonly string[];
  readonly lineOf: (step: StepId | null) => number;
  /** Why this is not the language asked for, or that it is on its way; null when there is nothing to say. */
  readonly note: string | null;
}

const NO_LINES: readonly string[] = [];

/** Pure, so every case is testable: `listings` is undefined while loading and null when loading failed. */
export function shownListing(algorithm: RegisteredAlgorithm, language: Language, listings: LevelListings | null | undefined): ShownListing {
  const js = { language: 'js', lines: algorithm.codeLines, lineOf: algorithm.lineOf } as const;
  if (language === 'js') return { ...js, note: null };
  const label = languageLabel(language);
  if (listings === undefined) return { language, lines: NO_LINES, lineOf: () => 0, note: `Loading the ${label} code.` };
  if (listings === null) return { ...js, note: `The ${label} code did not load, so this is TypeScript.` };
  const own = listings[language];
  if (own === undefined) return { ...js, note: `This level has no ${label} code yet, so this is TypeScript.` };
  return { language, lines: own.code.split('\n'), lineOf: (step) => (step === null ? 0 : (own.stepLines[step] ?? 0)), note: null };
}

export function useListing(algorithm: RegisteredAlgorithm, language: Language): ShownListing {
  const id = algorithm.meta.id;
  // The result of the last load, for the level it was for; another level's is not this one's.
  const [result, setResult] = useState<{ readonly id: string; readonly listings: LevelListings | null } | null>(null);
  const wanted = language !== 'js';
  useEffect(() => {
    if (!wanted || listingsNow(id) !== undefined) return;
    let current = true;
    loadListings(id).then(
      (listings) => current && setResult({ id, listings }),
      () => current && setResult({ id, listings: null }),
    );
    return () => {
      current = false;
    };
  }, [id, wanted]);

  const listings = listingsNow(id) ?? (result !== null && result.id === id ? result.listings : undefined);
  return useMemo(() => shownListing(algorithm, language, listings), [algorithm, language, listings]);
}
