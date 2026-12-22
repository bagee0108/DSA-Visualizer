import type { Frame } from '../../../core/types';
import type { QuizSpec } from '../../../quiz/quiz';

interface Item {
  readonly name: string;
  readonly weight: number;
  readonly value: number;
}

const CLASSIC = { weights: '1, 3, 4, 5', values: '1, 4, 5, 7', capacity: '7' };

const table = (frame: Frame | undefined) => (frame?.structure.kind === 'split' ? frame.structure.panes.find((pane) => pane.id === 'table')?.view : undefined);
const cell = (frame: Frame | undefined, row: number, col: number): number => {
  const view = table(frame);
  return view?.cells[row * view.cols + col] ?? NaN;
};
const capacity = (frame: Frame): number => (table(frame)?.cols ?? NaN) - 1;
/** The items, read off the row headers ("B 3/4": weight 3, value 4). */
const items = (frame: Frame): readonly Item[] =>
  (table(frame)?.rowHeaders.slice(1) ?? []).map((header) => {
    const [name = '', weight, value] = header.split(/[ /]/);
    return { name, weight: Number(weight), value: Number(value) };
  });
const rowAt = (frame: Frame | undefined): number => Number(String(frame?.pointers.i).replace('table/row:', ''));
const colAt = (frame: Frame | undefined): number => Number(String(frame?.pointers.w).replace('table/col:', ''));
const nameList = (names: readonly string[]): string => (names.length < 2 ? names.join() : `${names.slice(0, -1).join(', ')} and ${names[names.length - 1] ?? ''}`);
const takenBy = (frame: Frame | undefined): readonly string[] => (frame?.structure.kind === 'split' ? (frame.structure.strips[0]?.items.map((item) => item.id) ?? []) : []);
/** Every pair of items, and all of them. */
const bundles = (all: readonly Item[]): readonly (readonly Item[])[] => [...all.flatMap((one, at) => all.slice(at + 1).map((two) => [one, two])), all];
const weightOf = (bundle: readonly Item[]): number => bundle.reduce((sum, item) => sum + item.weight, 0);

/** The row about to be filled for the third item. */
const THIRD = 3;

export const quiz: QuizSpec = [
  {
    kind: 'frame',
    id: 'best-items',
    params: { weights: '1, 2, 3', values: '6, 10, 12', capacity: '5' },
    at: (frames) => frames.findIndex((frame) => frame.step === 'table'),
    prompt: ({ frame }) => `The bag holds ${capacity(frame)}. ${items(frame).map(({ name, weight, value }) => `Item ${name} weighs ${weight} and is worth ${value}`).join('. ')}. Which items does the algorithm take?`,
    answer: ({ rest }) => nameList(takenBy(rest[rest.length - 1])),
    wrong: ({ frame }) => bundles(items(frame)).map((bundle) => nameList(bundle.map((item) => item.name))),
    explain: ({ frame, rest }) => {
      const best = cell(rest[rest.length - 1], items(frame).length, capacity(frame));
      const [light] = [...items(frame)].sort((a, b) => b.value / b.weight - a.value / a.weight);
      return `They are worth ${best} and fit. ${light?.name ?? ''} has the most value per unit of weight, but there is no room left for it, and all the items together weigh ${weightOf(items(frame))}.`;
    },
  },
  {
    kind: 'frame',
    id: 'fill-cell',
    params: CLASSIC,
    at: (frames) => frames.findIndex((frame) => frame.step === 'item' && rowAt(frame) === THIRD),
    prompt: ({ frame }) => {
      const w = capacity(frame);
      const above = Array.from({ length: w + 1 }, (_, at) => cell(frame, THIRD - 1, at));
      const item = items(frame)[THIRD - 1];
      return `Without item ${item?.name ?? ''}, the best values for capacities 0 to ${w} are ${above.join(', ')}. ${item?.name ?? ''} weighs ${item?.weight ?? NaN} and is worth ${item?.value ?? NaN}. What is the best value at capacity ${w} once ${item?.name ?? ''} is allowed?`;
    },
    answer: ({ frame, rest }) => String(cell(rest[0], THIRD, capacity(frame))),
    wrong: ({ frame }) => {
      const w = capacity(frame);
      const { weight, value } = items(frame)[THIRD - 1] ?? { weight: NaN, value: NaN };
      const skip = cell(frame, THIRD - 1, w);
      const room = cell(frame, THIRD - 1, w - weight);
      return [skip, skip + value, room, room + value + 1].map(String);
    },
    explain: ({ frame }) => {
      const w = capacity(frame);
      const { name, weight, value } = items(frame)[THIRD - 1] ?? { name: '', weight: NaN, value: NaN };
      const room = cell(frame, THIRD - 1, w - weight);
      return `Taking ${name} leaves room for ${w - weight}, where the best is ${room}, and ${room} + ${value} = ${room + value}. Skipping it keeps ${cell(frame, THIRD - 1, w)}. The larger one is written.`;
    },
  },
  {
    kind: 'frame',
    id: 'walk-back',
    params: CLASSIC,
    at: (frames) => frames.findIndex((frame) => frame.step === 'trace'),
    prompt: ({ frame }) => {
      const [i, w] = [rowAt(frame), colAt(frame)];
      const item = items(frame)[i - 1];
      return `The walk back starts at T[${i}][${w}] = ${cell(frame, i, w)}, and T[${i - 1}][${w}] above it is ${cell(frame, i - 1, w)} too. Row ${i} is item ${item?.name ?? ''}, which weighs ${item?.weight ?? NaN}. What happens?`;
    },
    answer: ({ frame, rest }) => {
      const name = items(frame)[rowAt(frame) - 1]?.name ?? '';
      return `${name} is ${takenBy(rest[0]).includes(name) ? 'taken' : 'skipped'}, and the walk goes to T[${rowAt(rest[0])}][${colAt(rest[0])}]`;
    },
    wrong: ({ frame }) => {
      const [i, w] = [rowAt(frame), colAt(frame)];
      const { name, weight } = items(frame)[i - 1] ?? { name: '', weight: NaN };
      return [`${name} is taken, and the walk goes to T[${i - 1}][${w - weight}]`, `${name} is taken, and the walk goes to T[${i - 1}][${w}]`, `${name} is skipped, and the walk goes to T[${i - 1}][${w - weight}]`];
    },
    explain: ({ frame }) => {
      const item = items(frame)[rowAt(frame) - 1];
      return `The same value was possible without ${item?.name ?? ''}, so it is not needed, and the walk goes straight up. Only a taken item moves the walk left, by its weight.`;
    },
  },
  {
    kind: 'concept',
    id: 'right-to-left',
    prompt: 'With one rolling row, why is each item processed from the largest capacity down to the smallest?',
    answer: 'Going up instead could take the same item twice',
    wrong: ['Going up instead could overfill the bag', 'Going up instead would need a second row', 'Going up instead would take more steps'],
    explain: 'dp[w] reads dp[w - weight], further left. Going down, that cell still belongs to the row before. Going up, it has already been updated and may contain the item.',
  },
  {
    kind: 'concept',
    id: 'capacity-cost',
    prompt: 'The items stay the same, but the capacity goes from 100 to 1,000. What happens to the work of filling the table?',
    answer: 'It grows about tenfold',
    wrong: ['It stays about the same', 'It grows about a hundredfold', 'It grows by one row'],
    explain: 'The table has one column per unit of capacity, so the work is O(nW). It depends on the size of the number W, not only on how many items there are.',
  },
];
