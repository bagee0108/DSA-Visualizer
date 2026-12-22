import type { Frame, GraphSnapshot } from '../../../core/types';
import type { QuizSpec } from '../../../quiz/quiz';

const graph = (frame: Frame | undefined): GraphSnapshot | undefined => (frame?.structure.kind === 'graph' ? frame.structure : undefined);
/** An edge strip, each edge as "0-1 (4)". */
const strip = (frame: Frame | undefined, label: string): readonly string[] => graph(frame)?.strips.find((one) => one.label === label)?.items.map((item) => item.label.replace(/:(.*)$/, ' ($1)')) ?? [];
const sortedWeights = (frame: Frame): readonly number[] => (graph(frame)?.graph.edges ?? []).map((edge) => edge.weight ?? Number.NaN).sort((a, b) => a - b);
const edges = (frame: Frame): string => (graph(frame)?.graph.edges ?? []).map((edge) => `${edge.from}-${edge.to} (${edge.weight ?? ''})`).join(', ');
const nodes = (frame: Frame): number => graph(frame)?.graph.nodes.length ?? Number.NaN;
const sum = (values: readonly number[]): number => values.reduce((total, value) => total + value, 0);
const last = (rest: readonly Frame[]): Frame | undefined => rest[rest.length - 1];
const accepted = (frame: Frame | undefined): readonly string[] => strip(frame, 'tree edges');
const nextTaken = (frame: Frame, rest: readonly Frame[]): string => accepted(rest.find((one) => accepted(one).length > accepted(frame).length)).slice(-1).join('');
/** The edges not looked at yet, on a frame that has just taken one: the strip still starts with that one. */
const left = (frame: Frame): readonly string[] => strip(frame, 'sorted edges').slice(1);
const weightOf = (frame: Frame | undefined): number => frame?.counters.extra['MST weight'] ?? Number.NaN;

export const quiz: QuizSpec = [
  {
    kind: 'frame',
    id: 'next-taken',
    params: { g: '0-1:1,1-2:2,0-2:3,2-3:5,1-3:6,3-4:7' },
    at: (frames) => frames.slice(0, Math.max(0, frames.findIndex((frame) => frame.step === 'same'))).map((frame) => frame.step).lastIndexOf('push'),
    prompt: ({ frame }) => `Kruskal has taken the edges ${accepted(frame).join(' and ')}, weights in brackets. The edges left, cheapest first, are ${left(frame).join(', ')}. Which edge is taken next?`,
    answer: ({ frame, rest }) => nextTaken(frame, rest),
    wrong: ({ frame }) => left(frame),
    explain: ({ frame, rest }) => `${left(frame)[0] ?? ''} is cheaper, but 0 and 2 are already joined through 1, so it would close a cycle. ${nextTaken(frame, rest)} is the first edge that joins two separate trees.`,
  },
  {
    kind: 'frame',
    id: 'total-weight',
    params: { g: '0-1:2,1-2:3,0-2:4,2-3:7,1-3:8,3-4:5' },
    at: () => 0,
    prompt: ({ frame }) => `The edges, with weights, are ${edges(frame)}. What is the total weight of the minimum spanning tree of these ${nodes(frame)} nodes?`,
    answer: ({ rest }) => String(weightOf(last(rest))),
    wrong: ({ frame }) => {
      const weights = sortedWeights(frame);
      return [sum(weights.slice(0, nodes(frame) - 1)), sum(weights), sum(weights.slice(0, nodes(frame)))].map(String);
    },
    explain: ({ frame, rest }) => `It takes ${accepted(last(rest)).join(', ')}. Adding up the ${nodes(frame) - 1} cheapest edges is not enough: 0-2 would close a cycle and leave the tree in two pieces.`,
  },
  {
    kind: 'frame',
    id: 'forest-edges',
    params: { g: '0-1:1,1-2:4,0-2:3,2-3:6,4-5:2,5-6:5,4-6:8,0-3:9' },
    at: () => 0,
    prompt: ({ frame }) => `${nodes(frame)} nodes, 0 to ${nodes(frame) - 1}, have the edges ${edges(frame)}. How many edges does Kruskal take in all?`,
    answer: ({ rest }) => String(accepted(last(rest)).length),
    wrong: ({ frame }) => [nodes(frame) - 1, graph(frame)?.graph.edges.length ?? Number.NaN, nodes(frame) - 3, nodes(frame)].map(String),
    explain: ({ rest }) => `No edge joins 0, 1, 2 and 3 to 4, 5 and 6, so there is no single spanning tree. Kruskal builds one tree in each piece: 3 edges and 2, which makes ${accepted(last(rest)).length}.`,
  },
  {
    kind: 'concept',
    id: 'skip-is-safe',
    prompt: 'Kruskal skips an edge whose two ends are already in the same tree. Why can that never make the result heavier than it has to be?',
    answer: 'Its ends are already joined by edges that are no heavier',
    wrong: ['A cheaper edge between its ends will come up later', 'Its ends already have two edges each in the tree', 'Its weight is added when the two trees are joined'],
    explain: 'The edge would close a cycle, and every other edge on that cycle was taken earlier, so none weighs more. Leaving out a heaviest edge of a cycle is always safe.',
  },
  {
    kind: 'concept',
    id: 'dominant-cost',
    prompt: 'Kruskal uses union by rank and path compression. Which part of the work grows fastest as edges are added?',
    answer: 'Sorting the edges by weight',
    wrong: ['Finding the roots of both ends', 'Joining two trees into one', 'Adding up the total weight'],
    explain: 'The sort takes O(E log E). After it, each edge costs two finds and at most one union, and those are nearly constant.',
  },
];
