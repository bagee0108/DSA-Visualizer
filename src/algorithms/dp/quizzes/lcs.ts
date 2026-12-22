import type { Frame } from '../../../core/types';
import type { QuizSpec } from '../../../quiz/quiz';

const cell = (frame: Frame | undefined, row: number, col: number): number =>
  frame?.structure.kind === 'matrix' ? (frame.structure.cells[row * frame.structure.cols + col] ?? NaN) : NaN;
/** The position a frame's i and j point at. */
const position = (frame: Frame | undefined): { readonly i: number; readonly j: number } => ({
  i: Number(String(frame?.pointers.i).replace('row:', '')),
  j: Number(String(frame?.pointers.j).replace('col:', '')),
});
const letters = (frame: Frame, axis: 'rowHeaders' | 'colHeaders'): readonly string[] => (frame.structure.kind === 'matrix' ? frame.structure[axis] : []);
/** The cell pointed at, its three neighbours, and the two characters it compares. */
const around = (frame: Frame) => {
  const { i, j } = position(frame);
  return {
    i,
    j,
    here: cell(frame, i, j),
    up: cell(frame, i - 1, j),
    left: cell(frame, i, j - 1),
    diagonal: cell(frame, i - 1, j - 1),
    a: letters(frame, 'rowHeaders')[i] ?? '',
    b: letters(frame, 'colHeaders')[j] ?? '',
  };
};
const word = (frame: Frame, axis: 'rowHeaders' | 'colHeaders'): string => letters(frame, axis).slice(1).join('');
const found = (frame: Frame | undefined): string => (frame?.structure.kind === 'matrix' ? (frame.structure.strips[0]?.items.map((item) => item.label).join('') ?? '') : '');

/** Every subsequence of `text` with `length` characters, left to right. */
function subsequences(text: string, length: number): readonly string[] {
  if (length === 0) return [''];
  return [...text].flatMap((letter, at) => subsequences(text.slice(at + 1), length - 1).map((rest) => letter + rest));
}

export const quiz: QuizSpec = [
  {
    kind: 'frame',
    id: 'match-cell',
    params: { a: 'HELLO', b: 'YELP' },
    // A match whose cell above has already used that column's letter.
    at: (frames) => frames.findIndex((frame, at) => frame.step === 'test' && frames[at + 1]?.step === 'match' && around(frame).up > around(frame).diagonal),
    prompt: ({ frame }) => {
      const { i, j, up, left, diagonal, a } = around(frame);
      return `Filling L[${i}][${j}] for "${word(frame, 'rowHeaders')}" and "${word(frame, 'colHeaders')}": both characters are '${a}'. The cell above holds ${up}, the left one ${left} and the diagonal one ${diagonal}. What is written?`;
    },
    answer: ({ frame, rest }) => String(cell(rest[0], around(frame).i, around(frame).j)),
    wrong: ({ frame }) => {
      const { up, left, diagonal } = around(frame);
      return [up + 1, diagonal, up + left + 1, 0].map(String);
    },
    explain: ({ frame }) => `A match adds one to the diagonal, which has used neither character. The cell above has already used the '${around(frame).b}' in this column, so adding one to it would count that letter twice.`,
  },
  {
    kind: 'frame',
    id: 'walk-back',
    params: { a: 'ABCBDAB', b: 'BDCABA' },
    // The walk stands on two different characters, and only the cell above is as large.
    at: (frames) => frames.findIndex((frame, at) => frame.phase === 'traceback' && frames[at + 1]?.step === 'up' && around(frame).up > around(frame).left),
    prompt: ({ frame }) => {
      const { i, j, here, up, left, a, b } = around(frame);
      return `The walk back is at L[${i}][${j}] = ${here}, where row '${a}' meets column '${b}'. The cell above holds ${up} and the left one ${left}. Which step comes next?`;
    },
    answer: ({ frame, rest }) => {
      const [was, now] = [position(frame), position(rest[0])];
      const way = now.i < was.i ? (now.j < was.j ? 'Diagonally' : 'Up') : 'Left';
      const added = found(rest[0]).slice(0, found(rest[0]).length - found(frame).length);
      return `${way}, and ${added === '' ? 'no letter' : `'${added}'`} is added`;
    },
    wrong: ({ frame }) => {
      const { a } = around(frame);
      return ['Left, and no letter is added', `Diagonally, and '${a}' is added`, `Up, and '${a}' is added`];
    },
    explain: ({ frame }) => `The characters differ, so nothing is added and the walk goes to the larger neighbour. The ${around(frame).here} came from above, so '${around(frame).a}' is skipped.`,
  },
  {
    kind: 'frame',
    id: 'which-letters',
    params: { a: 'TRACE', b: 'CRATE' },
    at: (frames) => frames.findIndex((frame) => frame.step === 'trace'),
    prompt: ({ frame }) => `The table for "${word(frame, 'rowHeaders')}" and "${word(frame, 'colHeaders')}" is full, and its corner holds ${around(frame).here}. Which subsequence does the walk back find?`,
    answer: ({ rest }) => found(rest[rest.length - 1]),
    wrong: ({ frame }) => {
      const [a, b] = [word(frame, 'rowHeaders'), word(frame, 'colHeaders')];
      const [inA, inB] = [subsequences(a, around(frame).here), subsequences(b, around(frame).here)];
      const onlyA = inA.filter((text) => !inB.includes(text)).reverse();
      const onlyB = inB.filter((text) => !inA.includes(text)).reverse();
      return [...onlyA.slice(0, 1), ...onlyB.slice(0, 2), ...onlyA.slice(1)];
    },
    explain: ({ frame, rest }) => `${[...found(rest[rest.length - 1])].join(', ')} appear in that order in both words. Each of the other options is in order in only one of "${word(frame, 'rowHeaders')}" and "${word(frame, 'colHeaders')}".`,
  },
  {
    kind: 'concept',
    id: 'mismatch',
    prompt: 'When the two characters differ, why is it enough to look at the cell above and the cell to the left?',
    answer: 'They cannot both end the subsequence, so one can be dropped',
    wrong: ['Neither of them can be part of any common subsequence', 'The diagonal cell has not been filled in at that point', 'The diagonal cell always holds zero after a mismatch'],
    explain: 'Dropping one character leads to the cell above, dropping the other to the cell on the left. The diagonal drops both, so it can never hold more than either of them.',
  },
  {
    kind: 'concept',
    id: 'memory',
    prompt: 'Only the length of the answer is wanted, not its letters. Which part of the table is enough to keep while filling it row by row?',
    answer: 'The row being filled and the row above it',
    wrong: ['The cell filled last and nothing else', 'The main diagonal, from corner to corner', 'The row being filled and the first column'],
    explain: 'A cell reads only from above, from the left and from the diagonal, all in those two rows. Walking back to find the letters is what needs the whole table.',
  },
];
