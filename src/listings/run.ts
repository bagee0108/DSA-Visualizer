/**
 * How a level's listings are run outside the browser. `<level id>.run.ts`
 * beside the listings wraps each one in a whole program, and says what every
 * program must print. `npm run listings` compiles and runs them; nothing here
 * ships.
 */

import type { Language } from './listing';

/** The whole program around a listing. It must contain the listing exactly as given, once. */
export type Program = (code: string) => string;

export interface ListingRun extends Readonly<Record<Language, Program>> {
  /** What each program prints, line by line, worked out without any of the listings. */
  readonly expected: readonly string[];
}
