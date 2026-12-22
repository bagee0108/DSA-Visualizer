import type { Frame } from '../../../core/types';
import type { QuizSpec } from '../../../quiz/quiz';

const values = (frame: Frame | undefined): readonly number[] => (frame?.structure.kind === 'array' ? frame.structure.elements.map((element) => Number(element.value)) : []);
const pointer = (frame: Frame | undefined, name: string): number => Number(frame?.pointers[name]);
const settled = (rest: readonly Frame[]): Frame | undefined => rest.find((frame) => frame.step === 'settled');

export const quiz: QuizSpec = [
  {
    kind: 'frame',
    id: 'new-root',
    params: { input: '20, 14, 17, 6, 11, 9, 3' },
    at: (frames) => frames.findIndex((frame) => frame.step === 'sortLoop'),
    prompt: ({ frame }) => `The max-heap is ${values(frame).join(', ')}. The root ${values(frame)[0]} is swapped into the last slot, and the heap is repaired. Which value is the root now?`,
    answer: ({ rest }) => String(values(settled(rest))[0]),
    wrong: ({ frame }) => [values(frame).at(-1), values(frame)[1], values(frame).at(-2)].map(String),
    explain: ({ frame, rest }) => `${values(frame).at(-1)} comes up to the root for a moment, then sinks. The larger of the root's two children, ${values(settled(rest))[0]}, takes its place.`,
  },
  {
    kind: 'frame',
    id: 'first-sift',
    params: { input: '5, 12, 3, 18, 7, 20, 9, 1, 15, 10' },
    at: (frames) => frames.findIndex((frame) => frame.step === 'enter'),
    prompt: ({ frame }) => `An array of ${values(frame).length} elements, indices 0 to ${values(frame).length - 1}, is about to be built into a heap. At which index does the first sift down start?`,
    answer: ({ rest }) => `Index ${pointer(rest.find((frame) => frame.step === 'buildLoop'), 'i')}`,
    wrong: ({ frame }) => [0, values(frame).length - 1, values(frame).length >> 1].map((at) => `Index ${at}`),
    explain: ({ rest }) => {
      const first = pointer(rest.find((next) => next.step === 'buildLoop'), 'i');
      return `Index ${first} is the last node with a child, the one at index ${2 * first + 1}. The nodes after it are leaves, and a leaf is already a heap.`;
    },
  },
  {
    kind: 'frame',
    id: 'sinks-to',
    params: { input: '4, 9, 12, 8, 1, 10, 3' },
    at: (frames) => frames.findIndex((frame) => frame.step === 'buildLoop' && pointer(frame, 'i') === 0),
    prompt: ({ frame }) => `In the array ${values(frame).join(', ')} only the root ${values(frame)[0]} breaks the max-heap order. It is sifted down. At which index does it end up?`,
    answer: ({ rest }) => `Index ${pointer(settled(rest), 'i')}`,
    wrong: ({ rest }) => {
      const end = pointer(settled(rest), 'i');
      const parent = (end - 1) >> 1;
      return [parent, 2 * (parent - 1) + 1, end + 1, parent - 1].map((at) => `Index ${at}`);
    },
    explain: ({ frame, rest }) => {
      const swaps = rest.slice(0, rest.findIndex((next) => next.step === 'settled')).filter((next) => next.step === 'descend');
      const risen = swaps.map((next) => values(next)[(pointer(next, 'i') - 1) >> 1]);
      return `${values(frame)[0]} swaps with the larger child each time, first ${risen.join(' and then ')}. At index ${pointer(swaps.at(-1), 'i')} it has no children left.`;
    },
  },
  {
    kind: 'concept',
    id: 'larger-child',
    prompt: 'When a value is sifted down, why does it swap with the larger of its two children?',
    answer: 'The child that moves up must not be smaller than the other',
    wrong: ['The larger child is always the one on the left', 'The smaller child never has children of its own', 'Equal values then keep their original order'],
    explain: 'A parent may not be smaller than its children. If the smaller child moved up, its larger sibling would sit below it and break the heap at once.',
  },
  {
    kind: 'concept',
    id: 'against-mergesort',
    prompt: 'Heapsort and merge sort are both O(n log n) in the worst case. What does heapsort do better?',
    answer: 'It needs only O(1) extra memory',
    wrong: ['It keeps equal values in order', 'It takes only O(n) on sorted input', 'It reads the array from left to right'],
    explain: 'The heap lives in the array itself, while merge sort needs a buffer of n values. In return heapsort is not stable, and it jumps about in memory.',
  },
];
