import type { Frame } from '../../../core/types';
import type { QuizSpec } from '../../../quiz/quiz';

const values = (frame: Frame | undefined): readonly number[] => (frame?.structure.kind === 'array' ? frame.structure.elements.map((element) => Number(element.value)) : []);
const pointer = (frame: Frame | undefined, name: string): number => Number(frame?.pointers[name]);
const range = (lo: number, hi: number): string => `a[${lo}..${hi}]`;
/** The range the merge that ends at this frame has made one run. */
const justSorted = (frame: Frame): string => {
  const done = frame.highlights.sorted ?? [];
  return range(Number(done[0]), Number(done.at(-1)));
};
/** The last merge of the run, with both cursors in place and nothing written back yet. */
const lastMerge = (frames: readonly Frame[]): number => frames.findLastIndex((frame) => frame.step === 'initJ');
const half = (frame: Frame, tone: 'left' | 'right'): readonly number[] => {
  const band = frame.structure.kind === 'array' ? frame.structure.regions.find((region) => region.tone === tone) : undefined;
  return band === undefined ? [] : values(frame).slice(band.from, band.to + 1);
};
/** The values a merge writes back, in order. */
const written = (rest: readonly Frame[]): readonly number[] =>
  rest.flatMap((frame) => (frame.phase === 'merge' && frame.highlights.swapped !== undefined ? frame.highlights.swapped.map((at) => values(frame)[Number(at)] ?? NaN) : []));
const comparisons = (frame: Frame, rest: readonly Frame[]): number => (rest.at(-1)?.counters.comparisons ?? NaN) - frame.counters.comparisons;

export const quiz: QuizSpec = [
  {
    kind: 'frame',
    id: 'first-three',
    params: { input: '9, 4, 15, 13, 2, 11' },
    at: lastMerge,
    prompt: ({ frame }) => `The sorted runs ${half(frame, 'left').join(', ')} and ${half(frame, 'right').join(', ')} are about to be merged. Which three values are written back first, in order?`,
    answer: ({ rest }) => written(rest).slice(0, 3).join(', '),
    wrong: ({ frame }) => {
      const [left, right] = [half(frame, 'left'), half(frame, 'right')];
      return [[right[0], left[0], right[1]], left.slice(0, 3), [left[0], right[0], left[1]]].map((three) => three.join(', '));
    },
    explain: ({ rest }) => `Each step takes the smaller of the two heads, so ${written(rest).slice(0, 3).join(', ')} come first. The runs do not take turns: one run can win several times in a row.`,
  },
  {
    kind: 'frame',
    id: 'next-merge',
    params: { input: '6, 3, 8, 1, 7, 2, 5, 4' },
    at: (frames) => frames.findIndex((frame) => frame.step === 'loop'),
    prompt: ({ frame }) => `The array has ${values(frame).length} elements, and the first merge has just made ${justSorted(frame)} a sorted run. Which range does the next merge make sorted?`,
    answer: ({ rest }) => {
      const merge = rest.find((frame) => frame.step === 'enterMerge');
      return range(pointer(merge, 'lo'), pointer(merge, 'hi'));
    },
    wrong: ({ rest }) => rest.filter((frame) => frame.step === 'enterMerge').map((frame) => range(pointer(frame, 'lo'), pointer(frame, 'hi'))),
    explain: ({ frame, rest }) => {
      const second = rest.filter((next) => next.step === 'enterMerge')[1];
      return `${justSorted(frame)} is only half of ${range(pointer(second, 'lo'), pointer(second, 'hi'))}. The other half has to be sorted before the two can be merged, and the right side of the array waits until both are done.`;
    },
  },
  {
    kind: 'frame',
    id: 'merge-comparisons',
    params: { input: '5, 2, 3, 9, 7, 8' },
    at: lastMerge,
    prompt: ({ frame }) => `The sorted runs ${half(frame, 'left').join(', ')} and ${half(frame, 'right').join(', ')} are about to be merged. How many comparisons does this merge make?`,
    answer: ({ frame, rest }) => String(comparisons(frame, rest)),
    wrong: ({ frame }) => {
      const [left, right] = [half(frame, 'left').length, half(frame, 'right').length];
      return [String(left + right - 1), String(left + right), String(left * right)];
    },
    explain: ({ frame, rest }) => `After ${comparisons(frame, rest)} comparisons the left run is used up. The rest of the right run, ${half(frame, 'right').join(', ')}, is already in order and is written back without comparing.`,
  },
  {
    kind: 'concept',
    id: 'ties',
    prompt: 'When the two heads of a merge are equal, merge sort takes the one from the left run. What does that achieve?',
    answer: 'Equal values keep their original order',
    wrong: ['The merge needs fewer comparisons', 'The two runs are used up together', 'The merge needs less extra memory'],
    explain: 'The left run holds the values that stood further left at the start. Taking them first on a tie makes the sort stable.',
  },
  {
    kind: 'concept',
    id: 'levels',
    prompt: 'Where does the O(n log n) running time of merge sort come from?',
    answer: 'About log n levels of merging, with n values handled on each',
    wrong: ['About n levels of merging, with log n values handled on each', 'One merge of n values, after n log n steps of splitting', 'A binary search for each of the n values as it is merged'],
    explain: 'Halving n values down to single ones takes about log2 n levels. The merges on one level together handle every value once, and no input order changes that.',
  },
];
