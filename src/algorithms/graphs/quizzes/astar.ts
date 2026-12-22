import type { Frame, GridSnapshot } from '../../../core/types';
import type { QuizSpec } from '../../../quiz/quiz';

const OPEN = '......./......./.S...G./......./.......';
interface Score {
  readonly square: string;
  readonly f: number;
  readonly g: number;
  readonly h: number;
}

const grid = (frame: Frame | undefined): GridSnapshot | undefined => (frame?.structure.kind === 'grid' ? frame.structure : undefined);
/** The f, g and h written on a square, named "row,column". */
function score(frame: Frame | undefined, square: string): Score {
  const board = grid(frame);
  const [row = Number.NaN, col = Number.NaN] = square.split(',').map(Number);
  const note = board?.notes?.[row * board.cols + col] ?? '';
  const read = (name: string): number => Number(note.split('\n').find((line) => line.startsWith(`${name} `))?.slice(2) ?? Number.NaN);
  return { square, f: read('f'), g: read('g'), h: read('h') };
}
/** The open set, by square rather than in heap order. */
const open = (frame: Frame | undefined): readonly Score[] =>
  (grid(frame)?.strips[0]?.items ?? []).map((item) => score(frame, item.label.split(':')[0] ?? '')).sort((a, b) => a.square.localeCompare(b.square));
const lowest = (scores: readonly Score[], by: 'f' | 'g' | 'h'): readonly Score[] => scores.filter((one) => one[by] === Math.min(...scores.map((other) => other[by])));
/** The square just closed: the one that was in the open set and is not any more. */
const taken = (frame: Frame, next: Frame | undefined): string => {
  const still = open(next).map((one) => one.square);
  return open(frame).map((one) => one.square).filter((square) => !still.includes(square)).join(' and ');
};
/** One square has the lowest f, and it has neither the lowest g nor the lowest h. */
const onlyFDecides = (frames: readonly Frame[]): number =>
  frames.findIndex((frame, at) => {
    const scores = open(frame);
    const [best, tied] = lowest(scores, 'f');
    return frames[at + 1]?.step === 'close' && scores.length === 4 && best !== undefined && tied === undefined && !lowest(scores, 'g').includes(best) && !lowest(scores, 'h').includes(best);
  });

const expanded = (frames: readonly Frame[]): number => frames[frames.length - 1]?.counters.extra['squares expanded'] ?? Number.NaN;
const moves = (frames: readonly Frame[]): number => grid(frames[frames.length - 1])?.lines.length ?? Number.NaN;
const change = (squares: number, path: number): string =>
  `${squares > 0 ? 'More squares are expanded' : squares < 0 ? 'Fewer squares are expanded' : 'As many squares are expanded'}, and the path is ${path > 0 ? 'longer' : path < 0 ? 'shorter' : 'as long'}`;

export const quiz: QuizSpec = [
  {
    kind: 'frame',
    id: 'f-value',
    params: { map: '......./.S...G./.......' },
    at: (frames) => frames.findIndex((frame) => frame.step === 'close'),
    prompt: 'S is at row 1, column 1, and G at row 1, column 5. Moves go in four directions, cost 1 each, and h is the Manhattan distance. What f does the square just above S get?',
    answer: ({ rest }) => String(score(rest[0], '0,1').f),
    wrong: ({ frame, rest }) => [score(rest[0], '0,1').h, score(frame, '1,1').f, score(rest[0], '0,1').g].map(String),
    explain: ({ rest }) => {
      const { f, g, h } = score(rest[0], '0,1');
      return `It is ${g} step from S, so g = ${g}. G is 1 row and 4 columns away, so h = ${h}. f = g + h = ${f}.`;
    },
  },
  {
    kind: 'frame',
    id: 'next-square',
    params: { map: '..S../..##./#..../..###/....G' },
    at: onlyFDecides,
    prompt: ({ frame }) => `Squares are written row,column. The open set holds ${open(frame).map(({ square, g, h }) => `${square} (g ${g}, h ${h})`).join('; ')}. Which square does A* expand next?`,
    answer: ({ frame, rest }) => taken(frame, rest[0]),
    wrong: ({ frame }) => open(frame).map((one) => one.square),
    explain: ({ frame }) => {
      const scores = open(frame);
      const say = (by: 'f' | 'g' | 'h'): string => lowest(scores, by).map((one) => one.square).join(' and ');
      return `A* takes the lowest f = g + h, and ${say('f')} has ${lowest(scores, 'f')[0]?.f ?? ''}. Square ${say('h')} looks closest to G and ${say('g')} is closest to S, but both add up to more.`;
    },
  },
  {
    kind: 'frame',
    id: 'zero-heuristic',
    params: { map: OPEN },
    at: () => 0,
    prompt: 'An open 5 by 7 map has no walls, and S and G are in the same row. A* moves in four directions, and h is the Manhattan distance. What changes if h is 0 everywhere?',
    answer: ({ frames, run }) => {
      const zero = run({ map: OPEN, heuristic: 'zero' });
      return change(expanded(zero) - expanded(frames), moves(zero) - moves(frames));
    },
    wrong: () => [change(1, 1), change(-1, 0), change(0, 1), change(-1, 1), change(1, 0)],
    explain: ({ frames, run }) => {
      const zero = run({ map: OPEN, heuristic: 'zero' });
      return `With h = 0, A* is Dijkstra: it spreads out evenly and expands ${expanded(zero)} squares instead of ${expanded(frames)}. Neither estimate ever drops by more than a step costs, so both find a shortest path, with ${moves(zero)} moves.`;
    },
  },
  {
    kind: 'concept',
    id: 'consistent',
    prompt: 'This A* never reopens a square it has expanded, and stops when it takes G from the open set. Which property of h guarantees that the path found is a shortest one?',
    answer: 'It never drops by more than the cost of the step',
    wrong: ['It is never more than the true cost to G', 'It is never less than the true cost to G', 'It is lower on squares next to a wall'],
    explain: 'Such an h is called consistent. f then never goes down along a path, so a square is reached at its lowest cost before it is expanded. Staying at or below the true cost is not enough here: a square could be expanded too early, at too high a cost, and it is never reopened.',
  },
  {
    kind: 'concept',
    id: 'cost',
    prompt: 'A map has V open squares, each with at most 8 neighbours. Why is the worst case O(V log V)?',
    answer: 'There are O(V) heap operations, each O(log V)',
    wrong: ['There are O(log V) squares on the path, each O(V)', 'There are O(V) squares to sort before the search', 'There are O(log V) squares to expand, each O(V)'],
    explain: 'Each square is expanded at most once and pushes at most 8 entries, so the pushes and pops grow in line with V. Each one costs log V in the heap.',
  },
];
