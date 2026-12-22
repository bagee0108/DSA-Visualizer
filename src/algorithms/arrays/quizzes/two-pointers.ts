import type { Frame } from '../../../core/types';
import type { QuizSpec } from '../../../quiz/quiz';

const values = (frame: Frame | undefined): readonly number[] => (frame?.structure.kind === 'array' ? frame.structure.elements.map((element) => Number(element.value)) : []);
const pointer = (frame: Frame | undefined, name: string): number => Number(frame?.pointers[name]);
const pair = (frame: Frame | undefined, l: number, r: number): string => `${values(frame)[l]} and ${values(frame)[r]}`;
const standing = (frame: Frame | undefined): string => pair(frame, pointer(frame, 'l'), pointer(frame, 'r'));
const bothEnds = (frames: readonly Frame[]): number => frames.findIndex((frame) => frame.step === 'initR');
const isCheck = (frame: Frame): boolean => frame.step === 'advanceL' || frame.step === 'retreatR';

const PAIRS_TARGET = 22;
/** Every pair that sums to the target, outermost first. */
const pairsOf = (frame: Frame, target: number): readonly string[] =>
  values(frame).flatMap((low, l) => values(frame).flatMap((high, r) => (r > l && low + high === target ? [pair(frame, l, r)] : [])));

export const quiz: QuizSpec = [
  {
    kind: 'frame',
    id: 'next-pair',
    params: { input: '2, 5, 8, 12, 17, 21, 30', target: '27' },
    at: bothEnds,
    prompt: ({ frame }) => `The array is ${values(frame).join(', ')} and the target sum is 27. The pointers stand on ${standing(frame)}. Which pair do they stand on next?`,
    answer: ({ rest }) => standing(rest.find((frame) => frame.step === 'loop')),
    wrong: ({ frame }) => {
      const [l, r] = [pointer(frame, 'l'), pointer(frame, 'r')];
      return [pair(frame, l + 1, r), pair(frame, l + 1, r - 1), pair(frame, l, r - 2), pair(frame, l + 2, r)];
    },
    explain: ({ frame }) => {
      const [low = NaN, high = NaN] = [values(frame)[pointer(frame, 'l')], values(frame)[pointer(frame, 'r')]];
      return `${low} + ${high} = ${low + high} is over 27, so the high end steps down. Only one pointer moves at a time.`;
    },
  },
  {
    kind: 'frame',
    id: 'which-pair',
    params: { input: '1, 2, 3, 7, 10, 12, 15, 19, 20, 30', target: String(PAIRS_TARGET) },
    at: bothEnds,
    prompt: ({ frame }) => `The array is ${values(frame).join(', ')}. ${pairsOf(frame, PAIRS_TARGET).length} pairs in it sum to ${PAIRS_TARGET}. Which of them does the search return?`,
    answer: ({ rest }) => standing(rest.find((frame) => frame.step === 'checkEqual')),
    wrong: ({ frame }) => pairsOf(frame, PAIRS_TARGET),
    explain: 'The pointers come in from the two ends and stop at the first match, so they meet the widest of these pairs before the ones inside it.',
  },
  {
    kind: 'frame',
    id: 'miss-checks',
    params: { input: '1, 4, 6, 9, 13, 18, 22, 27', target: '21' },
    at: bothEnds,
    prompt: ({ frame }) => `No two of these ${values(frame).length} values sum to 21: ${values(frame).join(', ')}. How many pairs are added up before the search gives up?`,
    answer: ({ rest }) => String(rest.filter(isCheck).length),
    wrong: ({ frame }) => {
      const n = values(frame).length;
      return [String((n * (n - 1)) / 2), String(n), String(n / 2)];
    },
    explain: ({ frame, rest }) => `Every sum rules out one value, and the search ends when one value is left: ${values(frame).length} values, ${rest.filter(isCheck).length} sums.`,
  },
  {
    kind: 'concept',
    id: 'safe-to-drop',
    prompt: 'The two values under the pointers sum to less than the target. Why is it safe to drop the left value for good?',
    answer: 'Even the largest partner it has left is too small',
    wrong: ['It has already been added to every other value', 'The target must be larger than both values', 'The pointers always take turns, left and then right'],
    explain: 'The array is sorted, so the value under the right pointer is the largest still in play. If that is not enough, no other partner can be.',
  },
  {
    kind: 'concept',
    id: 'unsorted-cost',
    prompt: 'The array is not sorted, so you sort it with merge sort and then run two pointers. What does the whole job cost?',
    answer: 'O(n log n)',
    wrong: ['O(n)', 'O(n^2)', 'O(log n)'],
    explain: 'The pointers take only O(n), but the sort takes O(n log n), and the larger of the two decides the total.',
  },
];
