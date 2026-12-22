import { parseMatrixRef } from '../../../core/matrixScene';
import type { Frame } from '../../../core/types';
import type { QuizSpec } from '../../../quiz/quiz';

const INPUT = '3, 2, 5, 1, 4, 6, 2, 7, 1, 3, 2, 5';
const FROM = 4;

const atStep = (step: string) => (frames: readonly Frame[]): number => frames.findIndex((frame) => frame.step === step);
/** Where i stands, 1-indexed. */
const indexOf = (frame: Frame | undefined): number => {
  const ref = parseMatrixRef(String(frame?.pointers.i));
  return ref?.kind === 'col' ? ref.index + 1 : Number.NaN;
};
const sizeOf = (frame: Frame): number => (frame.structure.kind === 'matrix' ? frame.structure.cols : Number.NaN);
const binary = (frame: Frame, i: number): string => (frame.structure.kind === 'matrix' ? (frame.structure.colHeaders[i - 1] ?? '') : '');
const cells = (indexes: readonly number[]): string => indexes.map((i) => `tree[${i}]`).join(', ');
const visited = (frames: readonly Frame[], step: string): readonly number[] => frames.filter((frame) => frame.step === step).map(indexOf);
/** Where each prefix sum of a query starts: its path is one cell long there. */
const walkStarts = (frames: readonly Frame[]): readonly number[] =>
  frames.filter((frame) => frame.step === 'prefixStep' && frame.structure.kind === 'matrix' && frame.structure.path.length === 1).map(indexOf);
/** Clearing the highest 1 bit each time, the slip of taking the wrong end of the number. */
const highestFirst = (i: number): readonly number[] => (i === 0 ? [] : [i, ...highestFirst(i - 2 ** Math.floor(Math.log2(i)))]);

export const quiz: QuizSpec = [
  {
    kind: 'frame',
    id: 'range-difference',
    params: { input: INPUT, ops: `range ${FROM} 9` },
    at: atStep('prefix'),
    prompt: ({ frame }) => `The tree only gives sums that start at a[1]. To get the sum of a[${FROM}..${indexOf(frame)}], it first works out a[1..${indexOf(frame)}]. Which sum does it then subtract?`,
    answer: ({ rest }) => `a[1..${String(walkStarts(rest)[1])}]`,
    wrong: ({ frame }) => [FROM, indexOf(frame) - FROM, FROM - 2].map((to) => `a[1..${to}]`),
    explain: `a[${FROM}] belongs to the answer, so only the elements before it are taken away. Subtracting a[1..${FROM}] would lose a[${FROM}].`,
  },
  {
    kind: 'frame',
    id: 'prefix-walk',
    params: { input: INPUT, ops: 'sum 11' },
    at: atStep('prefix'),
    prompt: ({ frame }) => `The query is the sum of a[1..${indexOf(frame)}], and ${indexOf(frame)} is ${binary(frame, indexOf(frame))} in binary. Which cells of the tree does it add up?`,
    answer: ({ rest }) => cells(visited(rest, 'prefixStep')),
    wrong: ({ frame, rest }) => {
      const start = indexOf(frame);
      return [cells(visited(rest, 'prefixStep').map((_, step) => start - step)), cells(highestFirst(start)), cells([start, start + 1])];
    },
    explain: ({ frame, rest }) => `Each step clears the lowest 1 bit of i: ${visited(rest, 'prefixStep').map((i) => `${binary(frame, i)} (${i})`).join(', then ')}. The next step would leave 0, so the sum is complete.`,
  },
  {
    kind: 'frame',
    id: 'update-count',
    params: { input: INPUT, ops: 'add 5 2' },
    at: atStep('add'),
    prompt: ({ frame }) => `The tree has ${sizeOf(frame)} cells, tree[1] to tree[${sizeOf(frame)}]. Now 2 is added to a[${indexOf(frame)}], and ${indexOf(frame)} is ${binary(frame, indexOf(frame))} in binary. How many cells of the tree change?`,
    answer: ({ rest }) => String(visited(rest, 'addStep').length),
    wrong: ({ frame }) => ['1', String(sizeOf(frame) - indexOf(frame) + 1), String(sizeOf(frame))],
    explain: ({ rest }) => {
      const touched = visited(rest, 'addStep');
      return `Adding the lowest 1 bit each time gives ${touched.join(', ')}, and the next index is past the end. Those are the cells whose range contains a[${touched[0] ?? ''}].`;
    },
  },
  {
    kind: 'concept',
    id: 'lowbit-meaning',
    prompt: 'What does the lowest 1 bit of i say about tree[i]?',
    answer: 'How many elements it sums, ending at a[i]',
    wrong: ['How many elements it sums, starting at a[i]', 'How many elements after a[i] it leaves out', 'How many other cells have to be added to it'],
    explain: 'For i = 12, which is 1100 in binary, the lowest 1 bit is worth 4, so tree[12] is the sum of the four elements a[9..12]. For odd i it is worth 1, and tree[i] is just a[i].',
  },
  {
    kind: 'concept',
    id: 'prefix-cost',
    prompt: 'What decides how many cells are read to get the sum of a[1..i]?',
    answer: 'How many 1 bits i has',
    wrong: ['How many 0 bits i has', 'How large the lowest 1 bit of i is', 'How many elements the array has'],
    explain: 'Every step reads one cell and clears one 1 bit of i, until i is 0. A number up to n has at most about log2 n of them, so a prefix sum is O(log n).',
  },
];
