import type { Frame } from '../../../core/types';
import type { QuizSpec } from '../../../quiz/quiz';

const values = (frame: Frame | undefined): readonly number[] => (frame?.structure.kind === 'array' ? frame.structure.elements.map((element) => Number(element.value)) : []);
const pointer = (frame: Frame | undefined, name: string): number => Number(frame?.pointers[name]);
const sum = (list: readonly number[]): number => list.reduce((total, value) => total + value, 0);
/** The values from the left pointer to the right one. */
const windowOf = (frame: Frame | undefined): readonly number[] => values(frame).slice(pointer(frame, 'left'), pointer(frame, 'right') + 1);
const bestLength = (frame: Frame | undefined): number => {
  const best = frame?.structure.kind === 'array' ? frame.structure.regions.find((region) => region.tone === 'sorted') : undefined;
  return best === undefined ? NaN : best.to - best.from + 1;
};
/** The first frame whose window has just grown past the limit. */
const tooHeavy = (limit: number) => (frames: readonly Frame[]): number => frames.findIndex((frame) => frame.step === 'grow' && sum(windowOf(frame)) > limit);
/** The window once it fits again. */
const settled = (rest: readonly Frame[]): Frame | undefined => rest.find((frame) => frame.step === 'record');

/** The mistake of choosing the smallest values wherever they stand: how many of them fit. */
const fitAnywhere = (list: readonly number[], limit: number): number => {
  const small = [...list].sort((a, b) => a - b);
  return small.filter((_, at) => sum(small.slice(0, at + 1)) <= limit).length;
};

export const quiz: QuizSpec = [
  {
    kind: 'frame',
    id: 'after-shrink',
    params: { input: '2, 3, 4, 6, 1, 5', limit: '10' },
    at: tooHeavy(10),
    prompt: ({ frame }) => `The sum may not exceed 10. The window held ${windowOf(frame).slice(0, -1).join(', ')} and has just taken in ${windowOf(frame).at(-1)}. What does it hold once it fits again?`,
    answer: ({ rest }) => windowOf(settled(rest)).join(', '),
    wrong: ({ frame }) => {
      const held = windowOf(frame);
      return [held.slice(1).join(', '), held.slice(-1).join(', '), held.slice(0, -1).join(', ')];
    },
    explain: ({ frame, rest }) => {
      const [before, after] = [windowOf(frame), windowOf(settled(rest))];
      return `The sum was ${sum(before)}, so ${before.slice(0, before.length - after.length).join(' and ')} leave from the left. That makes ${sum(after)}, which is allowed: the limit itself still fits.`;
    },
  },
  {
    kind: 'frame',
    id: 'one-too-big',
    params: { input: '3, 2, 1, 9, 4, 2', limit: '8' },
    at: tooHeavy(8),
    prompt: ({ frame }) => `The sum may not exceed 8, and the best length so far is ${bestLength(frame)}. The window ${windowOf(frame).slice(0, -1).join(', ')} takes in ${windowOf(frame).at(-1)}. What are the two lengths after shrinking?`,
    answer: ({ rest }) => `Window ${windowOf(settled(rest)).length}, best ${bestLength(settled(rest))}`,
    wrong: ({ frame, rest }) => {
      const [length, best] = [windowOf(settled(rest)).length, bestLength(frame)];
      return [`Window ${length + 1}, best ${best}`, `Window ${length}, best ${length}`, `Window ${windowOf(frame).length - 1}, best ${best}`];
    },
    explain: ({ frame }) => `${windowOf(frame).at(-1)} is over the limit on its own, so the window shrinks until it is empty. The best length is a record and never goes down.`,
  },
  {
    kind: 'frame',
    id: 'longest',
    params: { input: '5, 1, 2, 4, 1, 1, 7, 2', limit: '8' },
    at: (frames) => frames.findIndex((frame) => frame.step === 'enter'),
    prompt: ({ frame }) => `The array is ${values(frame).join(', ')} and the sum may not exceed 8. What length does the algorithm return?`,
    answer: ({ rest }) => String(bestLength(rest.at(-1))),
    wrong: ({ frame, rest }) => [
      String(fitAnywhere(values(frame), 8)),
      String(bestLength(rest.find((next) => next.step === 'record' && windowOf(next).length > 2))),
      String(windowOf(rest.findLast((next) => next.step === 'record')).length),
      String(values(frame).length),
    ],
    explain: ({ frame, rest }) => {
      const best = rest.findLast((next) => next.step === 'record' && next.highlights.sorted !== undefined);
      return `The window ${windowOf(best).join(', ')} sums to ${sum(windowOf(best))}. The ${fitAnywhere(values(frame), 8)} smallest values would fit too, but they do not stand side by side.`;
    },
  },
  {
    kind: 'concept',
    id: 'non-negative',
    prompt: 'Why does this sliding window need values that are not negative?',
    answer: 'So that dropping a value from the left never raises the sum',
    wrong: ['So that the window never becomes empty', 'So that the array is in sorted order', 'So that every window has a different sum'],
    explain: 'Shrinking is meant to bring the sum down. Dropping a negative value would push it up, and a window given up as too heavy could fit again further on.',
  },
  {
    kind: 'concept',
    id: 'nested-loop',
    prompt: 'There is a while loop inside the for loop. Why is the running time still O(n)?',
    answer: 'left only moves forward, so it moves at most n times in total',
    wrong: ['The while loop runs at most once for each value of right', 'The while loop halves the window every time it runs', 'The window can never hold more than a fixed number of values'],
    explain: 'One step of right can cause many steps of left, but over the whole run each value enters the window once and leaves it at most once.',
  },
];
