import type { Frame } from '../../../core/types';
import type { QuizSpec } from '../../../quiz/quiz';

/** The queens on the board: the column of each, by row. */
const queens = (frame: Frame | undefined): readonly number[] => {
  if (frame?.structure.kind !== 'grid') return [];
  const { cells, cols } = frame.structure;
  return cells.flatMap((piece, at) => (piece === null ? [] : [at % cols]));
};
const size = (frame: Frame): number => (frame.structure.kind === 'grid' ? frame.structure.cols : NaN);
const square = (row: number, col: number): string => `Row ${row}, column ${col}`;
const placed = (frame: Frame): string => queens(frame).map((col, row) => `row ${row}, column ${col}`).join(' and ');
/** Where the next queen goes. */
const nextQueen = (rest: readonly Frame[]): readonly [number, number] => {
  const columns = queens(rest.find((frame) => frame.step === 'push'));
  return [columns.length - 1, columns[columns.length - 1] ?? NaN];
};
/** Every order of the numbers. */
function orders(numbers: readonly number[]): readonly (readonly number[])[] {
  if (numbers.length === 0) return [[]];
  return numbers.flatMap((first) => orders(numbers.filter((number) => number !== first)).map((others) => [first, ...others]));
}

export const quiz: QuizSpec = [
  {
    kind: 'frame',
    id: 'pruned-in-row',
    params: { n: '6' },
    at: (frames) => frames.findIndex((frame) => queens(frame).length === 2),
    prompt: ({ frame }) => `On a ${size(frame)} by ${size(frame)} board, counting from 0, queens stand at ${placed(frame)}. The search now tries row ${queens(frame).length} from column 0. How many squares does it prune before it places a queen?`,
    answer: ({ rest }) => String(rest.slice(0, rest.findIndex((frame) => frame.step === 'push')).filter((frame) => frame.step === 'prune').length),
    wrong: ({ frame, rest }) => {
      const pruned = rest.findIndex((frame) => frame.step === 'push');
      return [queens(frame).length, pruned - 1, pruned + 1, 0].map(String);
    },
    explain: ({ frame, rest }) => {
      const [row, col] = nextQueen(rest);
      return `Columns ${queens(frame).join(' and ')} are taken, and the diagonals of the two queens cover the other squares to the left of column ${col}. Row ${row}, column ${col} is the first safe square.`;
    },
  },
  {
    kind: 'frame',
    id: 'dead-end',
    params: { n: '4' },
    at: (frames) => frames.findIndex((frame) => frame.step === 'fail'),
    prompt: ({ frame }) => `On a ${size(frame)} by ${size(frame)} board, counting from 0, queens stand at ${placed(frame)}. Every square of row ${queens(frame).length} is attacked. Where does the search place its next queen?`,
    answer: ({ rest }) => square(...nextQueen(rest)),
    wrong: ({ frame }) => {
      const [first = NaN, last = NaN] = queens(frame);
      const row = queens(frame).length;
      return [square(0, first + 1), square(row, 0), square(row + 1, first + 1), square(row - 1, last - 1)];
    },
    explain: ({ frame, rest }) => `Only the last choice is undone: the queen in row ${queens(frame).length - 1} comes off and tries its next columns. ${square(...nextQueen(rest))} is the first safe one. The queen in row 0 moves only when row 1 has no column left.`,
  },
  {
    kind: 'frame',
    id: 'solution',
    params: { n: '4' },
    // The first queen has just moved on from the corner.
    at: (frames) => frames.findIndex((frame) => frame.step === 'push' && queens(frame).join() === '1'),
    prompt: ({ frame }) => `On a ${size(frame)} by ${size(frame)} board, counting from 0, the queen of row 0 stands in column ${queens(frame).join()}, and the search finds a solution from here. Which columns do its queens use, from row 0 down?`,
    answer: ({ rest }) => queens(rest[rest.length - 1]).join(', '),
    wrong: ({ frame }) => {
      const columns = Array.from({ length: size(frame) }, (_, col) => col);
      const all = orders(columns).filter((order) => order[0] === queens(frame)[0]);
      return all.reverse().map((order) => order.join(', '));
    },
    explain: 'Queens one row apart must be at least two columns apart, or they attack along a diagonal. Of these four orders, only this one keeps every pair safe.',
  },
  {
    kind: 'concept',
    id: 'check-early',
    prompt: 'Why does the search check a square before placing the queen, instead of checking each full board at the end?',
    answer: 'One attacked square rules out every board that contains it',
    wrong: ['A full board can no longer be checked for attacks', 'It makes sure that no queen ever has to be taken back', 'It finds solutions that checking at the end would miss'],
    explain: 'Nothing below an attacked square is ever tried, so whole branches disappear at once. Checking full boards would find the same solutions, only much later. Queens still have to be taken back.',
  },
  {
    kind: 'concept',
    id: 'column-check',
    prompt: 'Ignore the diagonals. In how many ways can n queens be placed on an n by n board, one in each row and no two in the same column?',
    answer: 'n!',
    wrong: ['n^n', 'n^2', '2^n'],
    explain: 'The first row has n choices, the next n - 1, and so on down to 1, which multiply to n!. Without the column rule every row would have n choices, which gives n^n.',
  },
];
