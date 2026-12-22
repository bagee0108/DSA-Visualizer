import { describe, expect, it } from 'vitest';

import '../algorithms';
import { makeRng } from '../core/random';
import { askQuestion, sameOption, type ConceptQuestion, type FrameQuestion } from './quiz';

const concept: ConceptQuestion = { kind: 'concept', id: 'c', prompt: 'Which?', answer: 'a', wrong: ['b', 'c', 'd'], explain: 'Because.' };
const probe: FrameQuestion = {
  kind: 'frame',
  id: 'f',
  params: { input: '1, 2, 3', target: '3' },
  at: (frames) => frames.findIndex((frame) => frame.step === 'mid'),
  prompt: ({ frame }) => `At ${String(frame.pointers.mid)}, then?`,
  answer: ({ rest }) => String(rest.length),
  wrong: ({ rest }) => [String(rest.length), 'x', ' X ', 'y', 'z'],
  explain: ({ run }) => `${run({ target: '1' }).length > 0 ? 'Runs' : 'Fails'} again.`,
};

describe('askQuestion', () => {
  it('shuffles the options and follows the right one', () => {
    const places = new Set<number>();
    for (let seed = 0; seed < 40; seed++) {
      const asked = askQuestion(concept, 'binary-search', makeRng(seed));
      expect([...asked.options].sort()).toEqual(['a', 'b', 'c', 'd']);
      expect(asked.options[asked.correct]).toBe('a');
      places.add(asked.correct);
    }
    expect(places.size).toBe(4);
  });

  it('works a frame question out from the run', () => {
    const asked = askQuestion(probe, 'binary-search', makeRng(1));
    const { frames, index } = asked.view ?? { frames: [], index: -1 };
    expect(asked.prompt).toBe('At 1, then?');
    expect(asked.options[asked.correct]).toBe(String(frames.length - index - 1));
    expect(asked.explain).toBe('Runs again.');
  });

  it('drops a wrong option that equals the answer or an earlier one', () => {
    const asked = askQuestion(probe, 'binary-search', makeRng(1));
    expect(asked.options.filter((option) => ['x', 'y', 'z'].includes(option))).toHaveLength(3);
    expect(asked.options).toHaveLength(4);
  });

  it('refuses too few wrong options, a frame that is not there and an input that does not parse', () => {
    expect(() => askQuestion({ ...concept, wrong: ['b', 'B', 'c'] }, 'bfs', makeRng(1))).toThrow('only 2 wrong options');
    expect(() => askQuestion({ ...probe, at: () => -1 }, 'binary-search', makeRng(1))).toThrow('no frame -1');
    expect(() => askQuestion({ ...probe, params: { input: 'x' } }, 'binary-search', makeRng(1))).toThrow('binary-search:');
  });
});

describe('sameOption', () => {
  it('ignores case and spacing', () => {
    expect(sameOption(' O(n  log n)', 'o(n log n)')).toBe(true);
    expect(sameOption('O(n)', 'O(n^2)')).toBe(false);
  });
});
