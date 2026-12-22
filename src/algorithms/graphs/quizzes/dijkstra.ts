import type { Frame, GraphEdge, GraphSnapshot } from '../../../core/types';
import type { QuizSpec } from '../../../quiz/quiz';

const graph = (frame: Frame | undefined): GraphSnapshot | undefined => (frame?.structure.kind === 'graph' ? frame.structure : undefined);
const edgesOf = (frame: Frame): readonly GraphEdge[] => graph(frame)?.graph.edges ?? [];
const edges = (frame: Frame): string => edgesOf(frame).map((edge) => `${edge.from}-${edge.to} (${edge.weight ?? ''})`).join(', ');
const label = (frame: Frame | undefined, node: string): string => graph(frame)?.labels[node] ?? '';
const weight = (frame: Frame, a: string, b: string): number => edgesOf(frame).find((edge) => (edge.from === a && edge.to === b) || (edge.from === b && edge.to === a))?.weight ?? Number.NaN;
const degree = (frame: Frame, node: string): number => edgesOf(frame).filter((edge) => edge.from === node || edge.to === node).length;
const settles = (node: string) => (frames: readonly Frame[]): number => frames.findIndex((frame) => frame.step === 'settle' && frame.pointers.u === node);
const nextSettled = (rest: readonly Frame[]): string => String(rest.find((frame) => frame.step === 'settle')?.pointers.u);
/** The distances node 1 is pushed with, in order. */
const pushesOf1 = (rest: readonly Frame[]): readonly string[] => rest.filter((frame) => frame.step === 'push' && frame.pointers.v === '1').map((frame) => label(frame, '1'));

export const quiz: QuizSpec = [
  {
    kind: 'frame',
    id: 'next-settled',
    params: { g: '0-1:7,0-2:3,0-3:5,1-2:2,1-4:1,3-4:6' },
    at: (frames) => settles('2')(frames) - 1,
    prompt: ({ frame }) => `Only the start, node 0, is settled. Node 1 is known at distance ${label(frame, '1')}, node 2 at ${label(frame, '2')} and node 3 at ${label(frame, '3')}; node 4 is not reached yet. Which node is settled next?`,
    answer: ({ rest }) => `Node ${nextSettled(rest)}`,
    wrong: () => ['Node 1', 'Node 3', 'Node 4', 'Node 2'],
    explain: ({ frame, rest }) => `The queue gives up the smallest known distance first, and that is node ${nextSettled(rest)} at ${label(frame, nextSettled(rest))}. The order in which nodes were found does not matter.`,
  },
  {
    kind: 'frame',
    id: 'relax',
    params: { g: '0-1:9,0-2:4,1-2:3,2-3:6,1-3:5' },
    at: settles('2'),
    prompt: ({ frame }) => `Node 2 has just been settled at distance ${label(frame, '2')}. Node 1 is known at distance ${label(frame, '1')}, and the edge 2-1 weighs ${weight(frame, '1', '2')}. What is node 1's distance after that edge is checked?`,
    answer: ({ rest }) => label(rest.find((frame) => frame.pointers.u === '2' && frame.pointers.v === '1'), '1'),
    wrong: ({ frame }) => [label(frame, '1'), String(weight(frame, '1', '2')), String(Number(label(frame, '1')) + weight(frame, '1', '2'))],
    explain: ({ frame }) => {
      const through = Number(label(frame, '2')) + weight(frame, '1', '2');
      return `Going through node 2 costs ${label(frame, '2')} + ${weight(frame, '1', '2')} = ${through}, which beats ${label(frame, '1')}, so node 1 is relaxed.`;
    },
  },
  {
    kind: 'frame',
    id: 'entries',
    params: { g: '0-1:8,0-2:2,1-2:5,1-3:1,2-3:3,1-4:4' },
    at: () => 0,
    prompt: ({ frame }) => `The edges, with weights, are ${edges(frame)}. In a run from node 0, how many times is node 1 pushed onto the queue?`,
    answer: ({ rest }) => String(pushesOf1(rest).length),
    wrong: ({ frame }) => ['1', '2', String(degree(frame, '1')), '0'],
    explain: ({ rest }) => `Node 1 is found at ${pushesOf1(rest).join(', then ')}. Each improvement pushes a new entry, and the older ones stay in the queue until they are popped and skipped as stale.`,
  },
  {
    kind: 'concept',
    id: 'non-negative',
    prompt: 'When a node leaves the queue with the smallest distance, Dijkstra treats that distance as final. What makes this safe?',
    answer: 'No weight is negative, so a detour cannot cost less',
    wrong: ['All of its neighbours have been settled by then', 'Every path to it has been tried and compared', 'It is always the node with the fewest edges to go'],
    explain: 'Any other path to the node would first go through something still in the queue, which is already at least as far away. Adding weights that are not negative cannot bring it back down.',
  },
  {
    kind: 'concept',
    id: 'log-factor',
    prompt: 'Dijkstra with a binary heap takes O(E log V) time. Where does the log V come from?',
    answer: 'Moving an entry through the levels of the heap',
    wrong: ['Halving the number of unsettled nodes each step', 'Sorting the edges by weight before the search', 'Following a path back from a node to the start'],
    explain: 'There are up to E pushes and pops, and each one moves an entry up or down a heap whose depth grows with log V.',
  },
];
