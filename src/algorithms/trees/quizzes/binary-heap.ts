import type { Frame } from '../../../core/types';
import type { QuizSpec } from '../../../quiz/quiz';

const valuesOf = (frame: Frame | undefined): readonly number[] => (frame?.structure.kind === 'array' ? frame.structure.elements.map((element) => Number(element.value)) : []);
const atStep = (step: string) => (frames: readonly Frame[]): number => frames.findIndex((frame) => frame.step === step);
const place = (frame: Frame, index: number): string => `${valuesOf(frame)[index] ?? ''} at index ${index}`;
/** Sinking the root along left children only, the slip of not comparing the two. */
const sunkLeft = (values: readonly number[]): readonly number[] => {
  const out = [...values];
  for (let i = 0, left = 1; left < out.length; i = left, left = 2 * i + 1) {
    const [here = 0, below = 0] = [out[i], out[left]];
    if (below <= here) break;
    out[i] = below;
    out[left] = here;
  }
  return out;
};

export const quiz: QuizSpec = [
  {
    kind: 'frame',
    id: 'push-rest',
    params: { input: '90, 70, 80, 30, 60, 50, 40', ops: 'push 75' },
    at: atStep('pushAppend'),
    prompt: ({ frame }) => {
      const values = valuesOf(frame);
      const start = Number(frame.pointers.i);
      return `The max-heap was ${values.slice(0, -1).join(', ')}. ${values[start] ?? ''} has just been appended at index ${start}, below ${values[(start - 1) >> 1] ?? ''}. At which index does ${values[start] ?? ''} come to rest?`;
    },
    answer: ({ frame, frames }) => String(valuesOf(frames.at(-1)).indexOf(valuesOf(frame)[Number(frame.pointers.i)] ?? Number.NaN)),
    wrong: ({ frame }) => {
      const start = Number(frame.pointers.i);
      return ['0', String((start - 1) >> 1), String(start)];
    },
    explain: ({ frame, frames }) => {
      const values = valuesOf(frame);
      const pushed = values[Number(frame.pointers.i)] ?? Number.NaN;
      const passed = frames.filter((later) => later.step === 'pushSwap').map((later) => valuesOf(later)[Number(later.highlights.swapped?.[0])]);
      return `It swaps with every smaller parent on its way up, here ${passed.join(' and ')}. Its parent is then ${valuesOf(frames.at(-1))[(valuesOf(frames.at(-1)).indexOf(pushed) - 1) >> 1] ?? ''}, which is larger, so it stops.`;
    },
  },
  {
    kind: 'frame',
    id: 'heapify-start',
    params: { input: '4, 10, 3, 5, 1, 8, 7', ops: 'heapify' },
    at: (frames) => frames.findIndex((frame) => frame.step === null),
    prompt: ({ frame }) => `heapify turns the array ${valuesOf(frame).join(', ')} into a heap by sifting elements down. Which element does it sift down first?`,
    answer: ({ frame, rest }) => place(frame, Number(rest.find((later) => later.step === 'heapifyLoop')?.pointers.i)),
    wrong: ({ frame, rest }) => {
      const first = Number(rest.find((later) => later.step === 'heapifyLoop')?.pointers.i);
      return [0, valuesOf(frame).length - 1, first + 1].map((index) => place(frame, index));
    },
    explain: ({ frame, rest }) => {
      const first = Number(rest.find((later) => later.step === 'heapifyLoop')?.pointers.i);
      return `heapify works from the bottom up. Everything from index ${first + 1} on is a leaf with nothing below it, so it starts at the last element that has a child, ${place(frame, first)}.`;
    },
  },
  {
    kind: 'frame',
    id: 'pop-result',
    params: { input: '90, 70, 80, 30, 60, 50, 40', ops: 'pop' },
    at: atStep('popSift'),
    prompt: ({ frame }) => `A pop has removed the maximum and moved the last leaf, ${valuesOf(frame)[0] ?? ''}, to the root. The array is now ${valuesOf(frame).join(', ')}. What is it after ${valuesOf(frame)[0] ?? ''} has been sifted down?`,
    answer: ({ frames }) => valuesOf(frames.at(-1)).join(', '),
    wrong: ({ frame, rest }) => [
      valuesOf(rest.find((later) => later.step === 'siftSwap')).join(', '),
      sunkLeft(valuesOf(frame)).join(', '),
      [...valuesOf(frame)].sort((a, b) => b - a).join(', '),
    ],
    explain: ({ frame, rest }) => {
      const swapped = rest.filter((later) => later.step === 'siftSwap').map((later) => valuesOf(later)[Number(later.highlights.swapped?.[0])]);
      return `${valuesOf(frame)[0] ?? ''} swaps with the larger child each time: first ${swapped.join(', then ')}. Moving the smaller child up would leave it above a larger one.`;
    },
  },
  {
    kind: 'concept',
    id: 'last-leaf',
    prompt: 'Why does pop move the last leaf to the root, instead of just moving the larger child up?',
    answer: 'The tree stays complete, with no gap in the array',
    wrong: ['The last leaf is the second largest value', 'The last leaf is the smallest value in the heap', 'The root then never has to be compared again'],
    explain: 'Children are found by index alone, 2i + 1 and 2i + 2, so the array must not have holes. Taking the last leaf away leaves none. It is usually too small for the root, so it is sifted down.',
  },
  {
    kind: 'concept',
    id: 'heapify-linear',
    prompt: 'A single sift down can take log n steps. Why does heapify still take only O(n) time in total?',
    answer: 'Most nodes are near the bottom and can sink only a little',
    wrong: ['Each node is compared with its parent only once', 'Only the nodes on one path from the root are sifted down', 'The elements are already nearly in order when it starts'],
    explain: 'Half of the nodes are leaves and do not move at all, a quarter can sink one level, an eighth two. Added up over all levels, that stays in proportion to n.',
  },
];
