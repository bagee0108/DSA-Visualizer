import type { Frame } from '../../../core/types';
import type { QuizSpec } from '../../../quiz/quiz';

const values = (frame: Frame | undefined): readonly number[] => (frame?.structure.kind === 'array' ? frame.structure.elements.map((element) => Number(element.value)) : []);
const sum = (list: readonly number[]): number => list.reduce((total, value) => total + value, 0);
/** The values under a band: the current run is 'active', the best run 'sorted'. */
const run = (frame: Frame | undefined, tone: 'active' | 'sorted'): readonly number[] => {
  const band = frame?.structure.kind === 'array' ? frame.structure.regions.find((region) => region.tone === tone) : undefined;
  return band === undefined ? [] : values(frame).slice(band.from, band.to + 1);
};
const nextValue = (frame: Frame): number => values(frame)[Number(frame.pointers.i) + 1] ?? NaN;
const start = (frames: readonly Frame[]): number => frames.findIndex((frame) => frame.step === 'initCurrent');
const last = (rest: readonly Frame[]): Frame | undefined => rest.find((frame) => frame.step === 'ret');

export const quiz: QuizSpec = [
  {
    kind: 'frame',
    id: 'after-negative',
    params: { input: '3, 2, -9, 6, -1, 4' },
    at: (frames) => frames.findIndex((frame) => frame.step === 'testBest' && sum(run(frame, 'active')) < 0),
    prompt: ({ frame }) => `The current run ${run(frame, 'active').join(', ')} sums to ${sum(run(frame, 'active'))}, and the next value is ${nextValue(frame)}. What is the sum of the current run after that value?`,
    answer: ({ rest }) => String(sum(run(rest[0], 'active'))),
    wrong: ({ frame }) => {
      const [current, next] = [sum(run(frame, 'active')), nextValue(frame)];
      return [String(current + next), '0', String(sum(run(frame, 'sorted')) + next)];
    },
    explain: ({ frame }) => `A run with a negative sum only drags ${nextValue(frame)} down, to ${sum(run(frame, 'active')) + nextValue(frame)}. So the run is dropped and a new one starts at ${nextValue(frame)}.`,
  },
  {
    kind: 'frame',
    id: 'all-negative',
    params: { input: '-6, -2, -9, -4' },
    at: start,
    prompt: ({ frame }) => `Every value in the array ${values(frame).join(', ')} is negative. What maximum sum does the algorithm return?`,
    answer: ({ rest }) => String(sum(run(last(rest), 'sorted'))),
    wrong: ({ frame }) => ['0', String(sum(values(frame))), String(values(frame)[0]), String(Math.min(...values(frame)))],
    explain: 'A run holds at least one value, so the best is the least negative value on its own. Returning 0 is the classic bug of starting the best sum at 0.',
  },
  {
    kind: 'frame',
    id: 'best-run',
    params: { input: '3, -5, 4, -1, 3, -4, 2' },
    at: start,
    prompt: ({ frame }) => `The array is ${values(frame).join(', ')}. Which run does the algorithm return as the one with the largest sum?`,
    answer: ({ rest }) => run(last(rest), 'sorted').join(', '),
    wrong: ({ frame, rest }) => {
      const all = values(frame);
      const from = last(rest)?.structure.kind === 'array' ? all.indexOf(run(last(rest), 'sorted')[0] ?? NaN) : -1;
      return [String(Math.max(...all)), all.slice(from).join(', '), all.join(', ')];
    },
    explain: ({ rest }) => `${run(last(rest), 'sorted').join(', ')} sums to ${sum(run(last(rest), 'sorted'))}. A negative value inside a run is worth keeping as long as the sum before it can pay for it.`,
  },
  {
    kind: 'concept',
    id: 'why-drop',
    prompt: 'When the current run has a negative sum, why can it be dropped?',
    answer: 'Any run that goes on is larger without it in front',
    wrong: ['The best run never contains a negative value', 'A negative sum can never become positive again', 'The best run must already have been found'],
    explain: 'Adding a negative amount in front of a run always makes it smaller. The sum could turn positive again, but starting afresh would do better still.',
  },
  {
    kind: 'concept',
    id: 'space',
    prompt: 'How much extra memory does the algorithm need for an array of n values, and why?',
    answer: 'O(1), as each step needs only the sum just before it',
    wrong: ['O(n), as it keeps the best sum for every position', 'O(n), as it copies the best run whenever it changes', 'O(n^2), as it stores a sum for every start and end'],
    explain: 'The best run ending at i depends only on the best run ending at i - 1. A whole table of sums shrinks to one variable, plus the best so far and where it lies.',
  },
];
