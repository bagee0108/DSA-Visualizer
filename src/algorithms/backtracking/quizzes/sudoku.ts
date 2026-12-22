import type { Frame } from '../../../core/types';
import type { QuizSpec } from '../../../quiz/quiz';

/** A square by its place in the row-major board. */
const nameOf = (frame: Frame, at: number): string => (frame.structure.kind === 'grid' ? `r${Math.floor(at / frame.structure.cols) + 1}c${(at % frame.structure.cols) + 1}` : '');
const cells = (frame: Frame | undefined): readonly (string | null)[] => (frame?.structure.kind === 'grid' ? frame.structure.cells : []);
const marks = (frame: Frame | undefined): readonly (string | null)[] => (frame?.structure.kind === 'grid' ? (frame.structure.marks ?? []) : []);
const filled = (frame: Frame | undefined): number => cells(frame).filter((digit) => digit !== null).length;
/** The square a frame's row and col point at. */
const pointed = (frame: Frame | undefined): number => {
  const cols = frame?.structure.kind === 'grid' ? frame.structure.cols : NaN;
  return Number(String(frame?.pointers.row).replace('row:', '')) * cols + Number(String(frame?.pointers.col).replace('col:', ''));
};
const list = (digits: readonly string[]): string => (digits.length < 2 ? `Only ${digits.join()}` : `${digits.slice(0, -1).join(', ')} and ${digits[digits.length - 1] ?? ''}`);

/** The digits missing from the row, column and box of a 4x4 square, or from only some of them. */
function missing(frame: Frame, at: number, look: { readonly row: boolean; readonly col: boolean; readonly box: boolean }): readonly string[] {
  const [row, col] = [Math.floor(at / SIDE), at % SIDE];
  const seen = cells(frame).filter((_, other) => {
    const [r, c] = [Math.floor(other / SIDE), other % SIDE];
    const sameBox = Math.floor(r / BOX) === Math.floor(row / BOX) && Math.floor(c / BOX) === Math.floor(col / BOX);
    return (look.row && r === row) || (look.col && c === col) || (look.box && sameBox);
  });
  return Array.from({ length: SIDE }, (_, digit) => String(digit + 1)).filter((digit) => !seen.includes(digit));
}
/** The board row by row, a dot for an empty square. */
const rowsOf = (frame: Frame): string => {
  const rows = Array.from({ length: SIDE }, (_, row) => `"${cells(frame).slice(row * SIDE, (row + 1) * SIDE).map((digit) => digit ?? '.').join('')}"`);
  return `${rows.slice(0, -1).join(', ')} and ${rows[rows.length - 1] ?? ''}`;
};

const SIDE = 4;
const BOX = 2;
/** r4c3: its row, its column and its box each rule out a digit the other two do not. */
const MARKED = 14;

const firstStep = (step: string) => (frames: readonly Frame[]): number => frames.findIndex((frame) => frame.step === step);
/** The digit the next frame has added to the board, as "2 goes in r1c3". */
const added = (before: Frame, after: Frame | undefined): string => {
  const at = cells(before).findIndex((digit, square) => digit !== (cells(after)[square] ?? null));
  return `${cells(after)[at] ?? ''} goes in ${nameOf(before, at)}`;
};

export const quiz: QuizSpec = [
  {
    kind: 'frame',
    id: 'pencil-marks',
    params: { puzzle: '2.....1....4.3..' },
    at: firstStep('start'),
    prompt: ({ frame }) => `The rows of a 4x4 board read ${rowsOf(frame)}, with a dot for an empty square. Which candidates are pencilled into ${nameOf(frame, MARKED)}, in row 4 and column 3?`,
    answer: ({ rest }) => list([...(marks(rest.find((frame) => frame.step === 'pencil'))[MARKED] ?? '')]),
    wrong: ({ frame }) => [
      list(missing(frame, MARKED, { row: true, col: true, box: false })),
      list(missing(frame, MARKED, { row: false, col: true, box: true })),
      list(missing(frame, MARKED, { row: true, col: false, box: true })),
    ],
    explain: ({ frame }) => {
      const gone = (look: Parameters<typeof missing>[2]): string => ['1', '2', '3', '4'].filter((digit) => !missing(frame, MARKED, look).includes(digit)).join(' and ');
      return `Its row already holds ${gone({ row: true, col: false, box: false })}, its column ${gone({ row: false, col: true, box: false })} and its 2x2 box ${gone({ row: false, col: false, box: true })}. A candidate has to be missing from all three.`;
    },
  },
  {
    kind: 'frame',
    id: 'hidden-single',
    params: { puzzle: '1....21........2' },
    at: firstStep('pencil'),
    prompt: ({ frame }) => {
      const row = marks(frame).slice(0, SIDE).flatMap((mark, at) => (mark === null ? [] : [`${nameOf(frame, at)} can be ${[...mark].join(', ').replace(/, (\d)$/, ' or $1')}`]));
      return `No square has just one candidate. In row 1, ${row.join('; ')}. What can the solver conclude from row 1?`;
    },
    answer: ({ frame, rest }) => added(frame, rest[0]),
    wrong: ({ frame, rest }) => {
      const at = pointed(rest[0]);
      const others = marks(frame).slice(0, SIDE).flatMap((mark, square) => (mark === null || square === at ? [] : [`${mark[0] ?? ''} goes in ${nameOf(frame, square)}`]));
      const lowest = [...(marks(frame)[at] ?? '')].find((digit) => digit !== cells(rest[0])[at]) ?? '';
      return ['Nothing, so it has to guess', `${lowest} goes in ${nameOf(frame, at)}`, ...others];
    },
    explain: ({ frame, rest }) => {
      const at = pointed(rest[0]);
      const digit = cells(rest[0])[at] ?? '';
      return `Row 1 needs a ${digit}, and only ${nameOf(frame, at)} can take it. That settles the square even though it has other candidates.`;
    },
  },
  {
    kind: 'frame',
    id: 'undo',
    params: { puzzle: '..3......3.....2' },
    at: firstStep('dead'),
    prompt: ({ frame, frames }) => {
      const guess = firstStep('guess')(frames);
      const guessed = frames[guess];
      const at = pointed(guessed);
      return `The solver placed ${filled(frames[guess - 1]) - filled(frames[0])} digits, guessed ${nameOf(frame, at)} = ${cells(guessed)[at] ?? ''}, and then placed ${filled(frame) - filled(guessed)} more as singles. Now ${nameOf(frame, pointed(frame))} has no candidate left. How many digits does it take off the board?`;
    },
    answer: ({ frame, rest }) => String(filled(frame) - filled(rest[0])),
    wrong: ({ frame, frames }) => {
      const guessed = filled(frames[firstStep('guess')(frames)]);
      return [1, filled(frame) - guessed, filled(frame) - filled(frames[0]), 0].map(String);
    },
    explain: 'The guess comes off with everything that was deduced from it. The digits placed before the guess stay, because they did not depend on it.',
  },
  {
    kind: 'concept',
    id: 'fewest-candidates',
    prompt: 'When it has to guess, why does the solver choose the square with the fewest candidates?',
    answer: 'There are fewer wrong digits to try in that square',
    wrong: ['The first digit tried in that square is always right', 'A wrong digit in that square never has to be undone', 'That square has the most empty squares around it'],
    explain: 'If the guesses so far are right, one of its candidates is too. So a square with two of them allows only one wrong guess, while a square with five allows four. That keeps the search tree narrow.',
  },
  {
    kind: 'concept',
    id: 'memory',
    prompt: 'What does the solver have to keep in memory so that it can undo a failed guess?',
    answer: 'One saved board for each guess that is still open',
    wrong: ['One saved board for each digit placed so far', 'One saved board for each guess that has failed', 'One saved board for each candidate on the grid'],
    explain: 'It saves the board just before each guess and puts it back if the guess fails. Singles need no copy of their own, and a failed guess is never needed again.',
  },
];
