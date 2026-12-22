import type { Frame } from '../../../core/types';
import type { QuizSpec } from '../../../quiz/quiz';

const cell = (frame: Frame | undefined, row: number, col: number): number =>
  frame?.structure.kind === 'matrix' ? (frame.structure.cells[row * frame.structure.cols + col] ?? NaN) : NaN;
const letters = (frame: Frame, axis: 'rowHeaders' | 'colHeaders'): readonly string[] => (frame.structure.kind === 'matrix' ? frame.structure[axis] : []);
const word = (frame: Frame, axis: 'rowHeaders' | 'colHeaders'): string => letters(frame, axis).slice(1).join('');
/** The cell pointed at, its three neighbours, and the two characters it compares. */
const around = (frame: Frame) => {
  const i = Number(String(frame.pointers.i).replace('row:', ''));
  const j = Number(String(frame.pointers.j).replace('col:', ''));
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
/** The edits of a finished run in words, without the kept letters. */
const edits = (frame: Frame | undefined): string => {
  const items = frame?.structure.kind === 'matrix' ? (frame.structure.strips[0]?.items ?? []) : [];
  const said = items.flatMap(({ label }) => {
    if (label.startsWith('=')) return [];
    if (label.startsWith('-')) return [`delete ${label.slice(1)}`];
    if (label.startsWith('+')) return [`insert ${label.slice(1)}`];
    return [`replace ${label.replace('→', ' with ')}`];
  });
  return sentence(said);
};
const sentence = (parts: readonly string[]): string => {
  const text = parts.join(', ');
  return text.slice(0, 1).toUpperCase() + text.slice(1);
};

export const quiz: QuizSpec = [
  {
    kind: 'frame',
    id: 'keep-cell',
    params: { a: 'CARTS', b: 'CAT' },
    // A match whose diagonal is not already zero.
    at: (frames) => frames.findIndex((frame, at) => frame.step === 'test' && frames[at + 1]?.step === 'keep' && around(frame).diagonal > 0),
    prompt: ({ frame }) => {
      const { i, j, up, left, diagonal, a } = around(frame);
      return `Filling D[${i}][${j}] for "${word(frame, 'rowHeaders')}" to "${word(frame, 'colHeaders')}": both characters are '${a}'. The cell above holds ${up}, the left one ${left} and the diagonal one ${diagonal}. What is written?`;
    },
    answer: ({ frame, rest }) => String(cell(rest[0], around(frame).i, around(frame).j)),
    wrong: ({ frame }) => {
      const { left, diagonal } = around(frame);
      return [diagonal + 1, 0, left + 1, left + 2].map(String);
    },
    explain: ({ frame }) => `Keeping a character that already matches is free, so the diagonal's ${around(frame).diagonal} is copied. It is not 0, because the letters before it still cost that much.`,
  },
  {
    kind: 'frame',
    id: 'cheapest-move',
    params: { a: 'PLANE', b: 'LANES' },
    // The corner cell, the last one filled.
    at: (frames) => frames.findIndex((frame) => frame.step === 'trace') - 2,
    prompt: ({ frame }) => {
      const { i, j, up, left, diagonal, a, b } = around(frame);
      return `Turning "${word(frame, 'rowHeaders')}" into "${word(frame, 'colHeaders')}", D[${i}][${j}] compares '${a}' with '${b}'. The cell above holds ${up}, the left one ${left} and the diagonal one ${diagonal}. Which move wins, and what is written?`;
    },
    answer: ({ frame, rest }) => {
      const { i, j, up, left, diagonal, a, b } = around(frame);
      const written = cell(rest[0], i, j);
      const winners = [
        ...(left + 1 === written ? [`Insert '${b}', giving ${written}`] : []),
        ...(up + 1 === written ? [`Delete '${a}', giving ${written}`] : []),
        ...(diagonal + 1 === written ? [`Replace '${a}' with '${b}', giving ${written}`] : []),
      ];
      return winners.length === 1 ? winners.join() : '';
    },
    wrong: ({ frame }) => {
      const { up, left, diagonal, a, b } = around(frame);
      return [`Replace '${a}' with '${b}', giving ${diagonal + 1}`, `Delete '${a}', giving ${left + 1}`, `Insert '${b}', giving ${left}`, `Delete '${a}', giving ${up + 1}`];
    },
    explain: ({ frame }) => {
      const { left, b } = around(frame);
      return `The smallest neighbour is the ${left} on the left. A step from the left adds a letter of the target word, so it inserts '${b}' and costs one more.`;
    },
  },
  {
    kind: 'frame',
    id: 'script',
    params: { a: 'FLAW', b: 'LAWN' },
    at: (frames) => frames.findIndex((frame) => frame.step === 'trace'),
    prompt: ({ frame }) => `The table is full, and the distance from "${word(frame, 'rowHeaders')}" to "${word(frame, 'colHeaders')}" is ${around(frame).here}. Which edits does the walk back find?`,
    answer: ({ rest }) => edits(rest[rest.length - 1]),
    wrong: ({ frame }) => {
      const [a, b] = [word(frame, 'rowHeaders'), word(frame, 'colHeaders')];
      const [first, last] = [a.slice(0, 1), b.slice(-1)];
      return [`Insert ${last}, delete ${b.slice(0, 1)}`, `Replace ${first} with ${last}`, `Replace ${first} with ${b.slice(0, 1)}, insert ${last}`, `Delete ${last}, insert ${first}`];
    },
    explain: ({ frame }) => `${[...word(frame, 'rowHeaders').slice(1)].join(', ')} stand in the same order in both words, so they are kept for free. Only the first letter has to go and the last one has to be added.`,
  },
  {
    kind: 'concept',
    id: 'first-column',
    prompt: 'Why does the first column of the table count up 0, 1, 2, 3 instead of being all zeros?',
    answer: 'Turning i characters into an empty string takes i deletes',
    wrong: ['An empty string takes i inserts to become i characters', 'The rows are numbered so that the walk back can find them', 'The first i characters never match, so each needs a replace'],
    explain: 'Column 0 stands for an empty target, and the only way to get there is to delete every character. The inserts are row 0, where the starting string is the empty one.',
  },
  {
    kind: 'concept',
    id: 'doubling',
    prompt: 'Both strings become twice as long. What happens to the work of filling the table?',
    answer: 'It grows about fourfold',
    wrong: ['It grows about twofold', 'It grows about eightfold', 'It grows by one row and one column'],
    explain: 'Every pair of prefixes gets one cell, and each cell takes the same small amount of work: O(nm). Twice the rows and twice the columns make four times the cells.',
  },
];
