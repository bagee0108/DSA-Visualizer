import type { Frame } from '../../../core/types';
import type { QuizSpec } from '../../../quiz/quiz';

/** The frame that deals the element at index i onto its pile. */
const dealt = (i: number) => (frames: readonly Frame[]): number => frames.findIndex((frame) => frame.step === 'place' && frame.pointers.i === `table/col:${i}`);
/** The frame that starts work on the element at index i, before it looks back. */
const starts = (i: number) => (frames: readonly Frame[]): number => frames.findIndex((frame) => frame.step === 'element' && frame.pointers.i === `table/col:${i}`);
/** One row of a pane, without the cells not computed yet. */
const row = (frame: Frame | undefined, pane: string, at: number): readonly number[] => {
  if (frame?.structure.kind !== 'split') return [];
  const view = frame.structure.panes.find((each) => each.id === pane)?.view;
  return (view?.cells.slice(at * view.cols, (at + 1) * view.cols) ?? []).filter((cell) => cell !== null);
};
const values = (frame: Frame | undefined): readonly number[] => row(frame, 'table', 0);
const lengths = (frame: Frame | undefined): readonly number[] => row(frame, 'table', 1);
const tops = (frame: Frame | undefined): readonly number[] => row(frame, 'piles', 0);
/** The elements the traceback has picked, in array order. */
const picked = (frame: Frame | undefined): readonly string[] => (frame?.structure.kind === 'split' ? (frame.structure.strips[0]?.items.map((item) => item.label) ?? []) : []);
const numberAt = (list: readonly number[], at: number): number => list[at] ?? NaN;

const DEALS = '5, 9, 14, 7, 11, 3';
const RUNS = '4, 10, 2, 5, 12, 3, 8';
const NEXT = 3;
const LAST = 6;

/** Pile k, from 0, by what is on it now. */
const pileName = (frame: Frame, k: number): string => (k < tops(frame).length ? `Pile ${k + 1}, on top of ${numberAt(tops(frame), k)}` : `Pile ${k + 1}, a new one`);
/** The greedy run picked left to right: each element with the next length up. */
const fromTheLeft = (frame: Frame): readonly number[] => {
  const run: number[] = [];
  lengths(frame).forEach((length, i) => {
    if (length === run.length + 1) run.push(numberAt(values(frame), i));
  });
  return run;
};

export const quiz: QuizSpec = [
  {
    kind: 'frame',
    id: 'which-pile',
    params: { input: DEALS },
    at: dealt(NEXT - 1),
    prompt: ({ frame }) => `The pile tops are ${tops(frame).join(', ')}, and the next element to deal is ${numberAt(values(frame), NEXT)}. Where does it go?`,
    answer: ({ frame, frames }) => {
      const after = tops(frames[dealt(NEXT)(frames)]);
      return pileName(frame, after.findIndex((top, k) => top !== tops(frame)[k]));
    },
    wrong: ({ frame }) => {
      const last = tops(frame).length;
      return [last, 0, last - 1, 1].map((k) => pileName(frame, k));
    },
    explain: ({ frame }) => `It goes on the leftmost pile whose top is not smaller than ${numberAt(values(frame), NEXT)}. A new pile starts only when every top is smaller.`,
  },
  {
    kind: 'frame',
    id: 'run-length',
    params: { input: RUNS },
    at: starts(LAST),
    prompt: ({ frame }) => {
      const before = lengths(frame).slice(0, LAST);
      return `The array starts ${values(frame).slice(0, LAST).join(', ')}, with run lengths L = ${before.join(', ')}. The next element is ${numberAt(values(frame), LAST)}. What does its L become?`;
    },
    answer: ({ frames }) => String(numberAt(lengths(frames[dealt(LAST)(frames)]), LAST)),
    wrong: ({ frame }) => {
      const before = lengths(frame).slice(0, LAST);
      const smaller = values(frame).slice(0, LAST).filter((value) => value < numberAt(values(frame), LAST));
      return [Math.max(...before) + 1, smaller.length + 1, 1, numberAt(before, LAST - 1)].map(String);
    },
    explain: ({ frame, frames }) => {
      const x = numberAt(values(frame), LAST);
      const own = numberAt(lengths(frames[dealt(LAST)(frames)]), LAST);
      return `It can follow any earlier element smaller than ${x}. The best L among those is ${own - 1}, and ${x} adds one. The longer run ends at an element that is not smaller than ${x}.`;
    },
  },
  {
    kind: 'frame',
    id: 'traceback',
    params: { input: DEALS },
    at: (frames) => frames.findIndex((frame) => frame.step === 'trace'),
    prompt: ({ frame }) => {
      const most = tops(frame).length;
      return `The array is ${values(frame).join(', ')}, with run lengths L = ${lengths(frame).join(', ')}. The traceback scans from the right for L = ${most}, then ${most - 1}, and so on. Which elements does it pick?`;
    },
    answer: ({ rest }) => picked(rest[rest.length - 1]).join(', '),
    wrong: ({ frame }) => {
      const left = fromTheLeft(frame);
      const largest = [...values(frame)].sort((a, b) => a - b).slice(-left.length);
      return [tops(frame), left, largest, [...left.slice(0, -1), numberAt(tops(frame), left.length - 1)]].map((list) => list.join(', '));
    },
    explain: ({ frame, rest }) => {
      const found = picked(rest[rest.length - 1]);
      return `From the right, the first L = ${found.length} is at ${found[found.length - 1] ?? ''}, and each later pick must be smaller than the one before it. The pile tops ${tops(frame).join(', ')} have the right length, but they are not in that order in the array.`;
    },
  },
  {
    kind: 'concept',
    id: 'sorted-tops',
    prompt: 'Why can the right pile be found with a binary search?',
    answer: 'The pile tops always increase from left to right',
    wrong: ['The array is sorted before it is dealt', 'All the piles hold the same number of elements', 'An element always goes on the first or the last pile'],
    explain: 'An element covers the leftmost top that is not smaller than it, so everything to its left stays smaller and everything to its right stays larger. The array itself can be in any order.',
  },
  {
    kind: 'concept',
    id: 'doubling',
    prompt: 'The array doubles in length. In the worst case, how does the work grow for the look-back table and for the piles?',
    answer: 'Table: about 4 times. Piles: a little over 2 times.',
    wrong: ['Table: about 2 times. Piles: a little over 2 times.', 'Table: about 4 times. Piles: one extra comparison.', 'Table: about 4 times. Piles: about 4 times.'],
    explain: 'The table compares every pair, O(n^2). The piles do one binary search per element, O(n log n): twice as many searches, each about one step longer.',
  },
];
