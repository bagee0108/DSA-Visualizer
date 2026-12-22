/**
 * Code listings in the languages other than TypeScript. A level's own listing
 * lives with its generator (`meta.code`, `meta.stepLines`); the others live in
 * `src/algorithms/<family>/listings/<level id>.ts`, one file per level, loaded
 * only when a reader picks one (see load.ts). Generators know nothing of them:
 * a frame names a step, and each listing says which of its lines that is.
 */

import type { StepLines } from '../core/steps';

/** 'js' is TypeScript: the listings have types. The id stays, because it is what a saved choice and the `run.ts` files say. */
export const LANGUAGES = [
  { id: 'js', label: 'TypeScript' },
  { id: 'java', label: 'Java' },
  { id: 'python', label: 'Python' },
  { id: 'cpp', label: 'C++' },
] as const;

export type Language = (typeof LANGUAGES)[number]['id'];
export type OtherLanguage = Exclude<Language, 'js'>;

export function languageLabel(language: Language): string {
  return LANGUAGES.find((entry) => entry.id === language)?.label ?? language;
}

export interface Listing {
  readonly code: string;
  readonly stepLines: StepLines;
}

/** A level's listings. One a language cannot have without a new step id is left out, and says why in `skipped`. */
export type LevelListings = Readonly<Partial<Record<OtherLanguage, Listing>>> & {
  readonly skipped?: Readonly<Partial<Record<OtherLanguage, string>>>;
};

/** Text found on exactly one line, or [text, n] for the nth line that has it, from 1. */
export type Anchor = string | readonly [text: string, nth: number];

/**
 * A listing and its step-to-line map. Lines are named by what is on them, so
 * an edit above cannot shift the map; an anchor that is missing, or found on
 * more than one line without saying which, throws.
 */
export function listing(source: string, anchors: Readonly<Record<string, Anchor>>): Listing {
  const code = source.replace(/^\n+|\s+$/g, '');
  const lines = code.split('\n');
  const stepLines: Record<string, number> = {};
  for (const [step, anchor] of Object.entries(anchors)) {
    const [text, nth] = typeof anchor === 'string' ? [anchor, 0] : anchor;
    const found = lines.flatMap((line, at) => (line.includes(text) ? [at + 1] : []));
    if (nth === 0 && found.length > 1) throw new Error(`step ${step}: "${text}" is on lines ${found.join(', ')}; say which`);
    const line = found[Math.max(0, nth - 1)];
    if (line === undefined) throw new Error(`step ${step}: no ${nth > 1 ? `line ${nth} with` : 'line has'} "${text}"`);
    stepLines[step] = line;
  }
  return { code, stepLines };
}
