import type { Frame } from '../../../core/types';
import type { QuizSpec } from '../../../quiz/quiz';

const values = (frame: Frame | undefined): readonly number[] => (frame?.structure.kind === 'array' ? frame.structure.elements.map((element) => Number(element.value)) : []);
const pointer = (frame: Frame | undefined, name: string): number => Number(frame?.pointers[name]);
/** The frame that takes out the value at index i. */
const takes = (i: number) => (frames: readonly Frame[]): number => frames.findIndex((frame) => frame.step === 'key' && pointer(frame, 'i') === i);
const keyOf = (frame: Frame): number => values(frame)[pointer(frame, 'i')] ?? NaN;
const prefix = (frame: Frame): readonly number[] => values(frame).slice(0, pointer(frame, 'i'));
/** The frames up to and including the one that puts the key down. */
const insertion = (rest: readonly Frame[]): readonly Frame[] => rest.slice(0, rest.findIndex((frame) => frame.step === 'place') + 1);
const count = (frames: readonly Frame[], step: string): number => frames.filter((frame) => frame.step === step).length;
const landing = (rest: readonly Frame[]): number => Number(insertion(rest).at(-1)?.highlights.sorted?.[0]);

export const quiz: QuizSpec = [
  {
    kind: 'frame',
    id: 'slides',
    params: { input: '3, 7, 9, 12, 15, 8, 4' },
    at: takes(5),
    prompt: ({ frame }) => `The sorted prefix is ${prefix(frame).join(', ')}, and the next value to place is ${keyOf(frame)}. How many values slide one place right?`,
    answer: ({ rest }) => String(count(insertion(rest), 'shift')),
    wrong: ({ frame, rest }) => [String(count(insertion(rest), 'test')), String(prefix(frame).length), String(prefix(frame).filter((value) => value < keyOf(frame)).length)],
    explain: ({ frame }) => {
      const larger = prefix(frame).filter((value) => value > keyOf(frame));
      return `Only the values larger than ${keyOf(frame)} slide: ${larger.join(', ')}. The next one to the left is smaller, so the search stops there.`;
    },
  },
  {
    kind: 'frame',
    id: 'tie',
    params: { input: '3, 8, 11, 8, 5' },
    at: takes(3),
    prompt: ({ frame }) => `The sorted prefix is ${prefix(frame).join(', ')}, and the next value to place is another ${keyOf(frame)}, taken from index ${pointer(frame, 'i')}. At which index does it land?`,
    answer: ({ rest }) => `Index ${landing(rest)}`,
    wrong: ({ frame }) => [prefix(frame).indexOf(keyOf(frame)), pointer(frame, 'i'), 0].map((at) => `Index ${at}`),
    explain: ({ frame, rest }) => `Only strictly larger values slide, so it stops behind the ${keyOf(frame)} at index ${landing(rest) - 1}. Equal values keep their order, which makes the sort stable.`,
  },
  {
    kind: 'frame',
    id: 'after-copy',
    params: { input: '4, 9, 12, 6, 10' },
    at: (frames) => takes(3)(frames) + 1,
    prompt: ({ frame }) => `The array is ${values(frame).join(', ')}. The key ${keyOf(frame)} has been taken out and compared with ${values(frame)[pointer(frame, 'j')]}. What does the array hold right after the first slide?`,
    answer: ({ rest }) => values(rest.find((frame) => frame.step === 'shift')).join(', '),
    wrong: ({ frame, rest }) => {
      const [now, i, j] = [values(frame), pointer(frame, 'i'), pointer(frame, 'j')];
      const swapped = now.map((value, at) => (at === i ? now[j] : at === j ? now[i] : value));
      return [swapped.join(', '), values(insertion(rest).at(-1)).join(', '), values(insertion(rest).findLast((next) => next.step === 'shift')).join(', ')];
    },
    explain: ({ frame }) => `A slide is a copy, not a swap: ${values(frame)[pointer(frame, 'j')]} is in the array twice for a moment. The key ${keyOf(frame)} is kept aside and written once, when its gap is found.`,
  },
  {
    kind: 'concept',
    id: 'why-stop',
    prompt: 'The key meets a value that is not larger than it. Why can the search for its place stop there?',
    answer: 'The prefix is sorted, so nothing further left is larger',
    wrong: ['The prefix already holds the smallest values of the array', 'The key has by then been compared with the whole prefix', 'The values further left have reached their final places'],
    explain: 'Everything left of the gap is no larger than the key, and everything right of it in the prefix is larger. Later keys may still push any of these values along.',
  },
  {
    kind: 'concept',
    id: 'sorted-cost',
    prompt: 'Insertion sort gets 1,000 different values that are already in order. How many comparisons does it make?',
    answer: '999',
    wrong: ['499,500', '10', '1,000,000'],
    explain: 'Every value after the first is compared once, with its left neighbour, and stays put. In reverse order it would be every pair of values: 499,500.',
  },
];
