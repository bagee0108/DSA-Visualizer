import type { Frame, GraphSnapshot } from '../../../core/types';
import type { QuizSpec } from '../../../quiz/quiz';

const DETOUR = '0-1,1-2,2-3,3-5,0-4,3-4';
const graph = (frame: Frame | undefined): GraphSnapshot | undefined => (frame?.structure.kind === 'graph' ? frame.structure : undefined);
const strip = (frame: Frame | undefined, label: string): readonly string[] => graph(frame)?.strips.find((one) => one.label === label)?.items.map((item) => item.label) ?? [];
const edges = (frame: Frame): string => (graph(frame)?.graph.edges ?? []).map((edge) => `${edge.from}-${edge.to}`).join(', ');
const neighbours = (frame: Frame, node: string): readonly string[] =>
  (graph(frame)?.graph.edges ?? []).flatMap((edge) => (edge.from === node ? [edge.to] : edge.to === node ? [edge.from] : [])).sort((a, b) => Number(a) - Number(b));
const and = (names: readonly string[]): string => (names.length < 2 ? names.join('') : `${names.slice(0, -1).join(', ')} and ${names[names.length - 1] ?? ''}`);
/** The last frame that looks at a neighbour of `node`, just before the next node leaves the queue. */
const doneWith = (node: string) => (frames: readonly Frame[]): number => frames.findIndex((frame, at) => frame.pointers.u === node && frames[at + 1]?.step === 'shift');
/** The nodes added to the queue by the node now being looked at. */
const added = (rest: readonly Frame[]): readonly string[] => rest.slice(0, rest.findIndex((frame) => frame.step === 'shift')).flatMap((frame) => (frame.step === 'push' ? [String(frame.pointers.v)] : []));
const queueAfter = (rest: readonly Frame[]): string => strip(rest[rest.findIndex((frame) => frame.step === 'shift') - 1], 'queue').join(', ');
const distance = (rest: readonly Frame[], node: string): string => graph(rest[rest.length - 1])?.labels[node] ?? '';

export const quiz: QuizSpec = [
  {
    kind: 'frame',
    id: 'next-out',
    params: { g: '0-4,0-5,1-4,2-4,3-5' },
    at: doneWith('4'),
    prompt: ({ frame }) => {
      const queue = strip(frame, 'queue');
      return `Node 5 was waiting in the queue. Node 4 has just been looked at, and its new neighbours ${and(queue.slice(1))} have joined the queue. Which node leaves the queue next?`;
    },
    answer: ({ rest }) => `Node ${String(rest[0]?.pointers.u)}`,
    wrong: ({ frame }) => [...strip(frame, 'queue').slice(1), String(frame.pointers.u), '0'].map((node) => `Node ${node}`),
    explain: ({ frame, rest }) => `The queue is first in, first out. ${String(rest[0]?.pointers.u)} joined before ${and(strip(frame, 'queue').slice(1))}, so it leaves before them.`,
  },
  {
    kind: 'frame',
    id: 'queue-after',
    params: { g: '0-1,0-2,1-2,1-3,2-3,2-4,2-5' },
    at: (frames) => frames.findIndex((frame) => frame.step === 'shift' && frame.pointers.u === '2'),
    prompt: ({ frame }) =>
      `Node 2 has just left the queue, which now holds ${strip(frame, 'queue').join(', ')}. Its neighbours are ${and(neighbours(frame, '2'))}; of these, ${and(neighbours(frame, '2').filter((node) => graph(frame)?.visited.includes(node)))} were reached earlier. What is in the queue, front first, after node 2?`,
    answer: ({ rest }) => queueAfter(rest),
    wrong: ({ frame, rest }) => {
      const queue = strip(frame, 'queue');
      return [[...added(rest), ...queue], [...queue, ...neighbours(frame, '2')], added(rest)].map((nodes) => nodes.join(', '));
    },
    explain: ({ rest }) => `Only ${and(added(rest))} are reached for the first time, and they join at the back. A node that was already reached is skipped, so it never enters the queue twice.`,
  },
  {
    kind: 'frame',
    id: 'distance',
    params: { g: DETOUR },
    at: () => 0,
    prompt: ({ frame }) => `The edges are ${edges(frame)}. BFS starts at node 0. What distance does it give to node 5?`,
    answer: ({ rest }) => distance(rest, '5'),
    wrong: ({ rest, run }) => {
      const dive = strip(run({ g: DETOUR }, 'dfs').find((frame) => frame.step === 'discover' && frame.pointers.u === '5'), 'stack').length - 1;
      return [String(dive), String(Number(distance(rest, '5')) - 1), '5', '1'];
    },
    explain: ({ rest }) => `Node 4 is at distance ${distance(rest, '4')}, node 3 at ${distance(rest, '3')} through 4, and node 5 one further at ${distance(rest, '5')}. The way through 1 and 2 is one edge longer.`,
  },
  {
    kind: 'concept',
    id: 'first-is-shortest',
    prompt: 'BFS never changes a distance once it is set. Why is the first path it finds to a node already a shortest one, counted in edges?',
    answer: 'Nodes leave the queue in order of their distance',
    wrong: ['Neighbours are tried in order of their numbers', 'Every path to the node is compared before it is set', 'Each node can only be reached along one path'],
    explain: 'Everything at distance d leaves the queue before anything at d + 1. So a node is first reached from the nearest layer that touches it, and no later path can be shorter.',
  },
  {
    kind: 'concept',
    id: 'edge-cost',
    prompt: 'BFS takes O(V + E) time for V nodes and E edges. In an undirected graph, where does the E come from?',
    answer: 'Each edge is looked at once from each end',
    wrong: ['Each edge adds one node to the queue', 'Each edge is looked at again for every node', 'The edges are put in order before the search'],
    explain: 'When a node leaves the queue, each of its edges is looked at once, so an edge is seen twice in all. An edge to a node already reached adds nothing to the queue.',
  },
];
