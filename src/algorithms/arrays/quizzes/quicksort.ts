import type { Frame } from '../../../core/types';
import type { QuizSpec } from '../../../quiz/quiz';

const values = (frame: Frame | undefined): readonly number[] => (frame?.structure.kind === 'array' ? frame.structure.elements.map((element) => Number(element.value)) : []);
const pointer = (frame: Frame | undefined, name: string): number => Number(frame?.pointers[name]);
const range = (lo: number, hi: number): string => `a[${lo}..${hi}]`;
const pivotOf = (frame: Frame): number => values(frame)[pointer(frame, 'hi')] ?? NaN;
const firstStep = (step: string) => (frames: readonly Frame[]): number => frames.findIndex((frame) => frame.step === step);
/** The array with two places exchanged. */
const exchanged = (list: readonly number[], a: number, b: number): string => list.map((value, at) => (at === a ? list[b] : at === b ? list[a] : value)).join(', ');

export const quiz: QuizSpec = [
  {
    kind: 'frame',
    id: 'pivot-lands',
    params: { input: '8, 3, 6, 1, 9, 7, 4', pivot: 'last' },
    at: firstStep('readPivot'),
    prompt: ({ frame }) => `The array ${values(frame).join(', ')} is about to be partitioned around its last value, ${pivotOf(frame)}. At which index does the pivot end up?`,
    answer: ({ rest }) => `Index ${pointer(rest.find((frame) => frame.step === 'placePivot'), 'i')}`,
    wrong: ({ frame, rest }) => {
      const at = pointer(rest.find((next) => next.step === 'placePivot'), 'i');
      return [(pointer(frame, 'lo') + pointer(frame, 'hi')) >> 1, pointer(frame, 'hi'), at - 1, 0].map((index) => `Index ${index}`);
    },
    explain: ({ frame }) => {
      const smaller = values(frame).filter((value) => value < pivotOf(frame));
      return `${smaller.length} values are smaller than ${pivotOf(frame)}: ${smaller.join(' and ')}. They fill the first places, and the pivot goes right behind them.`;
    },
  },
  {
    kind: 'frame',
    id: 'after-swap',
    params: { input: '9, 2, 7, 4, 8, 6, 5', pivot: 'last' },
    at: (frames) => frames.findIndex((frame) => frame.step === 'compare' && pointer(frame, 'j') - pointer(frame, 'i') > 1 && (values(frame)[pointer(frame, 'j')] ?? NaN) < pivotOf(frame)),
    prompt: ({ frame }) => `Partitioning ${values(frame).join(', ')} with pivot ${pivotOf(frame)}: i = ${pointer(frame, 'i')}, j = ${pointer(frame, 'j')}, and a[j] = ${values(frame)[pointer(frame, 'j')]} is below the pivot. What is the array after the swap that follows?`,
    answer: ({ rest }) => values(rest.find((frame) => frame.step === 'swap')).join(', '),
    wrong: ({ frame }) => {
      const [now, i, j, hi] = [values(frame), pointer(frame, 'i'), pointer(frame, 'j'), pointer(frame, 'hi')];
      return [exchanged(now, j - 1, j), exchanged(now, j, hi), exchanged(now, i - 1, j)];
    },
    explain: ({ frame }) => `a[j] is swapped with a[i] = ${values(frame)[pointer(frame, 'i')]}, the first value that is not below the pivot. The pivot stays at the end until the scan is over.`,
  },
  {
    kind: 'frame',
    id: 'next-range',
    params: { input: '6, 1, 8, 3, 9, 2, 5, 4', pivot: 'last' },
    at: firstStep('placePivot'),
    prompt: ({ frame }) => `Partitioning ${range(pointer(frame, 'lo'), pointer(frame, 'hi'))} has just put the pivot ${values(frame)[pointer(frame, 'i')]} at index ${pointer(frame, 'i')}. Which range is partitioned next?`,
    answer: ({ rest }) => {
      const next = rest.find((frame) => frame.step === 'enterPartition');
      return range(pointer(next, 'lo'), pointer(next, 'hi'));
    },
    wrong: ({ frame }) => {
      const [lo, p, hi] = [pointer(frame, 'lo'), pointer(frame, 'i'), pointer(frame, 'hi')];
      return [range(lo, p), range(p + 1, hi), range(p, hi)];
    },
    explain: 'Quicksort recurses into the left side first. The pivot is already in its final place, so neither side includes it.',
  },
  {
    kind: 'concept',
    id: 'pivot-final',
    prompt: 'After a partition the pivot never moves again. Why not?',
    answer: 'Smaller values are all left of it, and the others right of it',
    wrong: ['The values on both sides of it are already in sorted order', 'It always lands in the exact middle of the range', 'The recursion only moves values larger than the pivot'],
    explain: 'Sorting either side rearranges values within that side only. The number of values in front of the pivot is settled, and so is its index.',
  },
  {
    kind: 'concept',
    id: 'sorted-worst',
    prompt: 'The pivot is always the last element. Why does an array that is already sorted then take O(n^2)?',
    answer: 'Each partition leaves one side with all but the pivot',
    wrong: ['Each partition moves every value to a new place', 'Each partition scans the finished pivots again', 'Each partition has to be repeated on both sides'],
    explain: 'The last value is the largest, so the other side is empty. The ranges shrink by one at a time: n - 1 comparisons, then n - 2, and so on, about n^2 / 2 in all.',
  },
];
