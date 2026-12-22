import { describe, expect, it } from 'vitest';

import { binarySearch } from '../algorithms/arrays/binarySearch';
import { tokenize } from '../components/codeTokens';
import { languageFrom, readLanguage, saveLanguage } from './language';
import { LANGUAGES, listing } from './listing';
import { LISTED_LEVELS, listingsNow, loadListings } from './load';
import { shownListing } from './useListing';

describe('listing()', () => {
  const SOURCE = '\nint f() {\n  x++;\n  y++;\n  x++;\n}\n';

  it('numbers each step by the line its text is on, from 1, without the blank edges', () => {
    expect(listing(SOURCE, { enter: 'int f', y: 'y++', first: ['x++', 1], second: ['x++', 2] })).toEqual({
      code: 'int f() {\n  x++;\n  y++;\n  x++;\n}',
      stepLines: { enter: 1, y: 3, first: 2, second: 4 },
    });
  });

  it('refuses text that is missing, or on several lines without saying which', () => {
    expect(() => listing(SOURCE, { gone: 'z++' })).toThrow('step gone: no line has "z++"');
    expect(() => listing(SOURCE, { twice: 'x++' })).toThrow('step twice: "x++" is on lines 2, 4');
    expect(() => listing(SOURCE, { third: ['x++', 3] })).toThrow('step third: no line 3 with');
  });
});

describe('the language choice', () => {
  it('reads a saved id, and anything else as TypeScript', () => {
    for (const { id } of LANGUAGES) expect(languageFrom(id)).toBe(id);
    for (const bad of [null, '', 'rust', 'JS']) expect(languageFrom(bad)).toBe('js');
  });

  it('calls the first one TypeScript, under the id that choices were saved with before', () => {
    expect(LANGUAGES.map(({ id, label }) => `${id}: ${label}`)).toEqual(['js: TypeScript', 'java: Java', 'python: Python', 'cpp: C++']);
  });

  it('neither reads nor saves by throwing when storage is not there', () => {
    expect(typeof globalThis.localStorage?.getItem === 'function' ? 'js' : readLanguage()).toBe('js');
    expect(() => saveLanguage('java')).not.toThrow();
    expect(() => saveLanguage('js')).not.toThrow();
  });
});

describe('what the panel shows', () => {
  it('loads a level once and shows the chosen language, its lines and its map', async () => {
    expect(LISTED_LEVELS).toContain('binary-search');
    const listings = await loadListings('binary-search');
    expect(listingsNow('binary-search')).toBe(listings);
    const python = shownListing(binarySearch, 'python', listings);
    expect(python.note).toBeNull();
    expect(python.lines[python.lineOf('mid') - 1]).toContain('mid = (lo + hi) // 2');
    expect(python.lineOf(null)).toBe(0);
    expect(python.lineOf('no such step')).toBe(0);
  });

  it('shows TypeScript, and says why, when the code is missing or did not load; nothing while it loads', () => {
    expect(shownListing(binarySearch, 'js', undefined)).toMatchObject({ language: 'js', note: null });
    expect(shownListing(binarySearch, 'java', undefined)).toMatchObject({ language: 'java', lines: [], note: 'Loading the Java code.' });
    const failed = shownListing(binarySearch, 'java', null);
    expect(failed).toMatchObject({ language: 'js', lines: binarySearch.codeLines, note: 'The Java code did not load, so this is TypeScript.' });
    expect(shownListing(binarySearch, 'cpp', {}).note).toBe('This level has no C++ code yet, so this is TypeScript.');
  });

  it('has nothing to load for a level without a listings file', () => {
    expect(listingsNow('no-such-level')).toEqual({});
  });
});

describe('tokenize', () => {
  const kinds = (line: string, language: Parameters<typeof tokenize>[1]): string[] => tokenize(line, language).filter((token) => token.kind !== 'plain').map((token) => `${token.kind}:${token.text}`);

  it('loses no text, in any language', () => {
    for (const { id } of LANGUAGES) {
      const line = '  for (int i = 0; i < n; i++) return x // 2;   # done';
      expect(tokenize(line, id).map((token) => token.text).join(''), id).toBe(line);
    }
  });

  it('knows each language\'s comments and keywords: // divides in Python', () => {
    expect(kinds('mid = (lo + hi) // 2  # half', 'python')).toEqual(['number:2', 'comment:# half']);
    expect(kinds('int mid = 2; // half', 'cpp')).toEqual(['type:int', 'number:2', 'comment:// half']);
    expect(kinds('elif x in seen:', 'python')).toEqual(['keyword:elif', 'keyword:in']);
    expect(kinds('const mid = lo;', 'js')).toEqual(['keyword:const']);
  });
});
