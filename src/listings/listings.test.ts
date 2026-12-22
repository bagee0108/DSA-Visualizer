import { describe, expect, it } from 'vitest';

import { getAlgorithm } from '../core/registry';
import '../algorithms';
import { LANGUAGES, type LevelListings, type OtherLanguage } from './listing';
import { LISTED_LEVELS, loadListings } from './load';
import type { ListingRun } from './run';

const OTHERS = LANGUAGES.map((entry) => entry.id).filter((id): id is OtherLanguage => id !== 'js');
const RUNS = import.meta.glob<{ readonly run: ListingRun }>('../algorithms/*/listings/*.run.ts', { eager: true });
const runOf = (id: string): ListingRun | undefined => Object.entries(RUNS).find(([path]) => path.endsWith(`/${id}.run.ts`))?.[1].run;

/** The line without its comment: what is left has to be code. */
const codeOn = (line: string, language: OtherLanguage): string => line.replace(language === 'python' ? /#.*$/ : /\/\/.*$/, '').trim();

describe.each(LISTED_LEVELS)('%s listings', (id) => {
  const algorithm = getAlgorithm(id);
  const load = (): Promise<LevelListings> => loadListings(id);

  it('belong to a level, in every language or with a reason for the one left out', async () => {
    expect(algorithm, 'the file is named after a level id').toBeDefined();
    const listings = await load();
    for (const language of OTHERS) {
      const reason = listings.skipped?.[language];
      expect(listings[language] === undefined, `${language}: a listing or a reason, not both`).toBe(reason !== undefined && reason.length > 0);
    }
  });

  it('map exactly the steps the JS listing maps, each to a line with code on it', async () => {
    const listings = await load();
    for (const language of OTHERS) {
      const own = listings[language];
      if (own === undefined) continue;
      expect(Object.keys(own.stepLines).sort(), language).toEqual(Object.keys(algorithm?.meta.stepLines ?? {}).sort());
      const lines = own.code.split('\n');
      for (const [step, line] of Object.entries(own.stepLines)) {
        expect(codeOn(lines[line - 1] ?? '', language), `${language} ${step} is on line ${line}`).toMatch(/\w/);
      }
    }
  });

  it('fit the panel: no tabs, no trailing spaces, no line past 100 characters', async () => {
    const listings = await load();
    for (const language of OTHERS) {
      const bad = (listings[language]?.code.split('\n') ?? []).filter((line) => /\t|\s$/.test(line) || line.length > 100);
      expect(bad, language).toEqual([]);
    }
  });

  it('come with programs to run them in, each holding its listing once, and what they must print', async () => {
    const run = runOf(id);
    expect(run, `${id}.run.ts`).toBeDefined();
    if (run === undefined) return;
    expect(run.expected.length).toBeGreaterThan(1);
    const listings = await load();
    for (const language of ['js', ...OTHERS] as const) {
      const code = language === 'js' ? algorithm?.codeLines.join('\n') : listings[language]?.code;
      if (code === undefined) continue;
      expect(run[language](code).split(code).length, language).toBe(2);
    }
  });
});
