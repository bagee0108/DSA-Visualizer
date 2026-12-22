import type { Frame } from '../../../core/types';
import type { QuizSpec } from '../../../quiz/quiz';

const INPUT = '3, 8, 12, 19, 24, 31, 45, 52, 66, 70, 88, 91';
/** The nth frame that probes a middle, from 1. */
const probe = (n: number) => (frames: readonly Frame[]): number => frames.flatMap((frame, at) => (frame.step === 'mid' ? [at] : []))[n - 1] ?? -1;
const pointer = (frame: Frame | undefined, name: string): number => Number(frame?.pointers[name]);
const valueAt = (frame: Frame, at: number): string => (frame.structure.kind === 'array' ? String(frame.structure.elements[at]?.value) : '');
const window = (frame: Frame | undefined): string => `lo = ${pointer(frame, 'lo')}, hi = ${pointer(frame, 'hi')}`;

export const quiz: QuizSpec = [
  {
    kind: 'frame',
    id: 'next-window',
    params: { input: INPUT, target: '66' },
    at: probe(1),
    prompt: ({ frame }) => `Searching for 66. The window is ${window(frame)}, and the middle is a[${pointer(frame, 'mid')}] = ${valueAt(frame, pointer(frame, 'mid'))}. What is the window after this probe?`,
    answer: ({ rest }) => window(rest[0]),
    wrong: ({ frame }) => {
      const [lo, mid, hi] = [pointer(frame, 'lo'), pointer(frame, 'mid'), pointer(frame, 'hi')];
      return [`lo = ${mid}, hi = ${hi}`, `lo = ${lo}, hi = ${mid - 1}`, `lo = ${mid + 1}, hi = ${hi - 1}`, `lo = ${lo}, hi = ${mid}`];
    },
    explain: ({ rest }) => rest[0]?.explanation ?? '',
  },
  {
    kind: 'frame',
    id: 'second-probe',
    params: { input: INPUT, target: '12' },
    at: (frames) => probe(1)(frames) + 1,
    prompt: ({ frame }) => `Searching for 12, and the window is now ${window(frame)}. Which element is probed next?`,
    answer: ({ frame, rest }) => {
      const mid = pointer(rest[0], 'mid');
      return `a[${mid}] = ${valueAt(frame, mid)}`;
    },
    wrong: ({ frame, rest }) => {
      const mid = pointer(rest[0], 'mid');
      return [mid + 1, pointer(frame, 'lo'), pointer(frame, 'hi'), mid - 1].map((at) => `a[${at}] = ${valueAt(frame, at)}`);
    },
    explain: ({ frame, rest }) => `mid = lo + ((hi - lo) >> 1). With ${window(frame)} that is ${pointer(rest[0], 'mid')}, rounded down.`,
  },
  {
    kind: 'frame',
    id: 'miss-probes',
    params: { input: INPUT, target: '46' },
    at: () => 1,
    prompt: '46 is not in this array of 12 elements. How many elements are probed before the search gives up?',
    answer: ({ rest }) => String(rest.filter((frame) => frame.step === 'mid').length),
    wrong: ({ rest }) => {
      const probes = rest.filter((frame) => frame.step === 'mid').length;
      return ['12', '6', String(probes + 1), '1'];
    },
    explain: ({ rest }) => `Each probe halves the window: ${rest.filter((frame) => frame.step === 'mid').map((frame) => `a[${pointer(frame, 'mid')}]`).join(', ')}, and then the window is empty.`,
  },
  {
    kind: 'concept',
    id: 'sorted',
    prompt: 'Why does binary search need the array to be sorted?',
    answer: 'One comparison has to rule out a whole side of the window',
    wrong: ['Otherwise mid could fall outside the array', 'Otherwise the target could appear twice', 'Sorting is what makes reading a[mid] take O(1)'],
    explain: 'If a[mid] is below the target, everything left of it is too, but only because the array is sorted. Without that, neither side can be thrown away.',
  },
  {
    kind: 'concept',
    id: 'doubling',
    prompt: 'The array grows from 1,000 to 2,000 elements. What happens to the most probes a search can need?',
    answer: 'It goes up by one',
    wrong: ['It doubles', 'It goes up by 1,000', 'It does not change'],
    explain: 'The most is floor(log2 n) + 1: 10 for 1,000 elements and 11 for 2,000. The extra probe halves the window back to the smaller size.',
  },
];
