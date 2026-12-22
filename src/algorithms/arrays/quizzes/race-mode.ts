import type { Frame } from '../../../core/types';
import type { QuizSpec } from '../../../quiz/quiz';

const values = (frame: Frame | undefined): readonly number[] => (frame?.structure.kind === 'array' ? frame.structure.elements.map((element) => Number(element.value)) : []);
const pointer = (frame: Frame | undefined, name: string): number => Number(frame?.pointers[name]);
/** What the race clock counts: comparisons plus array writes. */
const ops = (frame: Frame | undefined): number => (frame === undefined ? NaN : frame.counters.comparisons + frame.counters.writes);
const total = (frames: readonly Frame[]): number => ops(frames.at(-1));
const enter = (frames: readonly Frame[]): number => frames.findIndex((frame) => frame.step === 'enter');

const SORTED = '1, 2, 3, 4, 5, 6, 7, 8';
const REVERSED = '8, 7, 6, 5, 4, 3, 2, 1';

export const quiz: QuizSpec = [
  {
    kind: 'frame',
    id: 'swap-cost',
    algorithm: 'quicksort',
    params: { input: '9, 7, 2, 8, 4, 5', pivot: 'last' },
    at: (frames) => frames.findIndex((frame, at) => frame.step === 'compare' && frames[at + 1]?.step === 'swap'),
    prompt: ({ frame }) => `Quicksort has just compared ${values(frame)[pointer(frame, 'j')]} with the pivot, and now swaps it with ${values(frame)[pointer(frame, 'i')]}. How many operations does the swap add to the race clock?`,
    answer: ({ frame, rest }) => String(ops(rest[0]) - ops(frame)),
    wrong: ({ frame, rest }) => {
      const swap = rest[0]?.counters;
      const [swaps, accesses] = [(swap?.swaps ?? NaN) - frame.counters.swaps, (swap?.reads ?? NaN) + (swap?.writes ?? NaN) - frame.counters.reads - frame.counters.writes];
      return [String(swaps), String(accesses), '0'];
    },
    explain: 'The clock counts comparisons and array writes. A swap stores two values, so it counts as two operations; reads are not counted.',
  },
  {
    kind: 'frame',
    id: 'sorted-race',
    algorithm: 'quicksort',
    params: { input: SORTED, pivot: 'last' },
    at: enter,
    prompt: 'Insertion sort races quicksort, which pivots on the last element. Both get 1 to 8, already sorted. How many operations does each one need?',
    answer: ({ frames, run }) => `Insertion sort ${total(run({ input: SORTED }, 'insertion-sort'))}, quicksort ${total(frames)}`,
    wrong: ({ frames, run }) => {
      const [insertion, quick] = [total(run({ input: SORTED }, 'insertion-sort')), total(frames)];
      return [`Insertion sort ${quick}, quicksort ${insertion}`, `Insertion sort ${insertion}, quicksort ${insertion}`, `Insertion sort ${quick}, quicksort ${quick}`];
    },
    explain: 'Insertion sort looks at each value once and leaves it in place. Quicksort gets its worst case: the pivot is always the largest value, so each partition removes only one.',
  },
  {
    kind: 'frame',
    id: 'reversed-insertion',
    algorithm: 'insertion-sort',
    params: { input: REVERSED },
    at: enter,
    prompt: ({ run }) => `Insertion sort needs ${total(run({ input: SORTED }))} operations for 1 to 8 in order. How many does it need for the same values reversed, 8 down to 1?`,
    answer: ({ frames }) => String(total(frames)),
    wrong: ({ frames, run }) => {
      const counters = frames.at(-1)?.counters;
      const sorted = total(run({ input: SORTED }));
      return [String(sorted), String(sorted * 2), String(counters?.writes ?? NaN)];
    },
    explain: ({ frames }) => {
      const { comparisons = NaN, writes = NaN } = frames.at(-1)?.counters ?? {};
      return `Every value now slides past all those before it: ${comparisons} comparisons and ${writes} writes. The order of the input decides how fast insertion sort is.`;
    },
  },
  {
    kind: 'concept',
    id: 'why-operations',
    prompt: 'Why does the race clock count operations instead of animation frames?',
    answer: 'One frame can stand for more work in one sort than in another',
    wrong: ['Every sort needs the same number of frames to finish', 'Operations tell you the running time in seconds', 'Frames can only be counted when the input is sorted'],
    explain: 'How many frames a sort gets depends on how it is explained. Comparisons and writes are counted the same way for every sort, so the race is fair.',
  },
  {
    kind: 'concept',
    id: 'always-n-log-n',
    prompt: 'Quicksort here pivots on the last element. Which two of the four racers stay O(n log n) whatever order the input is in?',
    answer: 'Merge sort and heapsort',
    wrong: ['Quicksort and merge sort', 'Quicksort and heapsort', 'Insertion sort and merge sort'],
    explain: 'Quicksort with this pivot falls to O(n^2) on sorted input, and insertion sort does on reversed input. Merge sort and heapsort have no bad order.',
  },
];
