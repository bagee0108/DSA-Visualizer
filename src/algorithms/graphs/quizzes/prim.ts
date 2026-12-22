import type { Frame, GraphEdge, GraphSnapshot } from '../../../core/types';
import type { QuizSpec } from '../../../quiz/quiz';

const ORDER = '0-1:4,0-3:2,2-3:3,2-4:1,3-4:5';
const graph = (frame: Frame | undefined): GraphSnapshot | undefined => (frame?.structure.kind === 'graph' ? frame.structure : undefined);
const edgesOf = (frame: Frame): readonly GraphEdge[] => graph(frame)?.graph.edges ?? [];
const text = (edge: GraphEdge): string => `${edge.from}-${edge.to} (${edge.weight ?? ''})`;
const edges = (frame: Frame): string => edgesOf(frame).map(text).join(', ');
const label = (frame: Frame | undefined, node: string): string => graph(frame)?.labels[node] ?? '';
const weight = (frame: Frame, a: string, b: string): number => edgesOf(frame).find((edge) => edge.from === a && edge.to === b)?.weight ?? Number.NaN;
const inTree = (frame: Frame | undefined, edge: GraphEdge): boolean => graph(frame)?.treeEdges.includes(edge.id) === true;
const taken = (frame: Frame, rest: readonly Frame[]): string => {
  const next = rest.find((one) => one.step === 'join');
  return edgesOf(frame).filter((edge) => inTree(next, edge) && !inTree(frame, edge)).map(text).join('');
};
/** The nodes in the order a run reaches them for good, whichever algorithm it is. */
const orderOf = (frames: readonly Frame[], step: string): string => frames.filter((frame) => frame.step === step).map((frame) => String(frame.pointers.u)).join(', ');

export const quiz: QuizSpec = [
  {
    kind: 'frame',
    id: 'next-edge',
    params: { g: '0-1:5,0-2:2,2-3:4,2-4:6,3-4:3' },
    at: (frames) => frames.findIndex((frame, at) => graph(frame)?.treeEdges.length === 1 && frames[at + 1]?.step === 'join'),
    prompt: ({ frame }) => `The edges, with weights, are ${edges(frame)}. Prim's tree holds nodes ${(graph(frame)?.visited ?? []).join(' and ')} so far. Which edge is taken next?`,
    answer: ({ frame, rest }) => taken(frame, rest),
    wrong: ({ frame }) => [...edgesOf(frame)].filter((edge) => !inTree(frame, edge)).map(text),
    explain: ({ frame, rest }) => `Of the edges that leave the tree, ${taken(frame, rest)} is the cheapest. 3-4 (${weight(frame, '3', '4')}) weighs less, but neither of its ends is in the tree yet.`,
  },
  {
    kind: 'frame',
    id: 'key-update',
    params: { g: '0-1:4,0-2:7,1-2:5,1-3:8,2-3:2' },
    at: (frames) => frames.findIndex((frame) => frame.step === 'join' && frame.pointers.u === '1'),
    prompt: ({ frame }) =>
      `Node 1 has just joined the tree, through an edge of weight ${label(frame, '1')}. Node 2 is outside with key ${label(frame, '2')}, and the edge 1-2 weighs ${weight(frame, '1', '2')}. What is node 2's key after that edge is checked?`,
    answer: ({ rest }) => label(rest.find((frame) => frame.pointers.u === '1' && frame.pointers.v === '2'), '2'),
    wrong: ({ frame }) => [Number(label(frame, '1')) + weight(frame, '1', '2'), Number(label(frame, '2')), Number(label(frame, '2')) + weight(frame, '1', '2')].map(String),
    explain: ({ frame }) =>
      `A key is the weight of the cheapest single edge into the tree, so it drops from ${label(frame, '2')} to ${weight(frame, '1', '2')}. Adding the ${label(frame, '1')} that brought node 1 in would be Dijkstra's distance, not Prim's key.`,
  },
  {
    kind: 'frame',
    id: 'join-order',
    params: { g: ORDER },
    at: () => 0,
    prompt: ({ frame }) => `The edges, with weights, are ${edges(frame)}. Prim starts at node 0. In what order do the nodes join the tree?`,
    answer: ({ rest }) => orderOf(rest, 'join'),
    wrong: ({ run }) => [orderOf(run({ g: ORDER }, 'dijkstra'), 'settle'), orderOf(run({ g: ORDER }, 'bfs'), 'shift'), '0, 1, 2, 3, 4', '0, 3, 2, 1, 4'],
    explain: ({ rest }) => `The edges taken are ${(graph(rest[rest.length - 1])?.strips.find((one) => one.label === 'tree edges')?.items ?? []).map((item) => item.label.replace(/:(.*)$/, ' ($1)')).join(', ')}: each time, the cheapest edge leaving the tree. Going by distance from node 0 would be Dijkstra.`,
  },
  {
    kind: 'concept',
    id: 'cut',
    prompt: 'Why is it always safe for Prim to take the cheapest edge leaving the tree?',
    answer: 'Some edge has to link the tree to the rest, and none is cheaper',
    wrong: ['No edge in the whole graph is cheaper, so it must be in the result', 'It is on the shortest path from the start, so it must be needed', 'A wrong edge can be swapped for a cheaper one later in the run'],
    explain: 'This is the cut property: some minimum spanning tree contains the cheapest edge between the tree and the rest. A cheaper edge may exist elsewhere, and an edge once taken is never given up.',
  },
  {
    kind: 'concept',
    id: 'cost',
    prompt: 'With a binary heap as its queue, what makes Prim take O(E log V) time?',
    answer: 'Up to one push for each edge, at about log V each',
    wrong: ['One sort of all the edges, at about log V each', 'One pass over all the edges for each node that joins', 'Up to log V pushes for each node that joins'],
    explain: 'An edge can lower a key once, and that pushes one entry onto the heap. No sort is needed: Prim only looks at the edges of nodes that have joined.',
  },
];
