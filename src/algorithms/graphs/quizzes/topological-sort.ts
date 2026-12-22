import type { Frame, GraphSnapshot } from '../../../core/types';
import type { QuizSpec } from '../../../quiz/quiz';

const ORDER = '4-0,1-3,0-3,3-2';
const graph = (frame: Frame | undefined): GraphSnapshot | undefined => (frame?.structure.kind === 'graph' ? frame.structure : undefined);
const strip = (frame: Frame | undefined, label: string): readonly string[] => graph(frame)?.strips.find((one) => one.label === label)?.items.map((item) => item.label) ?? [];
const edges = (frame: Frame): string => (graph(frame)?.graph.edges ?? []).map((edge) => `${edge.from} → ${edge.to}`).join(', ');
const targets = (frame: Frame, node: string): readonly string[] => (graph(frame)?.graph.edges ?? []).filter((edge) => edge.from === node).map((edge) => edge.to);
const nodes = (frame: Frame): readonly string[] => graph(frame)?.graph.nodes.map((node) => node.id) ?? [];
const finalOrder = (frames: readonly Frame[]): readonly string[] => strip(frames[frames.length - 1], 'order');
const pair = (names: readonly string[]): string => (names.length === 0 ? 'Neither of them' : names.length === 1 ? `Only ${names[0] ?? ''}` : `Both ${names.join(' and ')}`);
/** The nodes that become ready before another node is placed. */
const freed = (rest: readonly Frame[]): readonly string[] => rest.slice(0, rest.findIndex((frame) => frame.step === 'take')).flatMap((frame) => (frame.step === 'enqueue' ? [String(frame.pointers.v)] : []));

export const quiz: QuizSpec = [
  {
    kind: 'frame',
    id: 'freed',
    params: { g: '0-2,0-3,1-3,2-4,3-4' },
    at: (frames) => frames.findIndex((frame) => frame.step === 'take' && frame.pointers.u === '0'),
    prompt: ({ frame }) => {
      const out = targets(frame, '0');
      return `Kahn's algorithm has just placed node 0, which points at ${out.join(' and ')}. Until now ${out.map((node) => `node ${node} had in-degree ${graph(frame)?.labels[node] ?? ''}`).join(' and ')}. Which of these two become ready?`;
    },
    answer: ({ rest }) => pair(freed(rest)),
    wrong: ({ frame }) => {
      const out = targets(frame, '0');
      return [pair(out), pair(out.slice(1)), pair([]), pair(out.slice(0, 1))];
    },
    explain: ({ frame }) => `Placing node 0 takes one off the in-degree of ${targets(frame, '0').join(' and ')}. Only a node that drops to 0 is ready; the other still waits for node 1.`,
  },
  {
    kind: 'frame',
    id: 'order',
    params: { g: ORDER },
    at: () => 0,
    prompt: ({ frame }) => `The edges are ${edges(frame)}. When several nodes are ready, Kahn's algorithm takes the lowest number. In what order are the nodes placed?`,
    answer: ({ rest }) => finalOrder(rest).join(', '),
    wrong: ({ frame, rest, run }) => [nodes(frame), finalOrder(run({ g: ORDER, method: 'dfs' })), [...finalOrder(rest)].reverse()].map((order) => order.join(', ')),
    explain: ({ frame }) => `Nodes ${strip(frame, 'ready').join(' and ')} start with nothing pointing at them, and the lower number goes first. Each later node waits until everything that points at it is placed.`,
  },
  {
    kind: 'frame',
    id: 'cycle',
    params: { g: '0-1,1-2,2-3,3-1,3-4,0-5' },
    at: () => 0,
    prompt: ({ frame }) => `The edges are ${edges(frame)}. How many of the ${nodes(frame).length} nodes does Kahn's algorithm place before it has to stop?`,
    answer: ({ rest }) => String(finalOrder(rest).length),
    wrong: ({ frame, rest }) => [nodes(frame).length, finalOrder(rest).length + 1, 1, 0].map(String),
    explain: ({ rest }) => `Nodes ${finalOrder(rest).join(' and ')} are placed. Then 1, 2 and 3 wait for each other in a cycle, and node 4 waits for 3, so nothing is ever ready again.`,
  },
  {
    kind: 'concept',
    id: 'dfs-front',
    prompt: 'The DFS version puts each node at the front of the order at the moment it finishes. Why is that the right place?',
    answer: 'Everything it can reach is already in the order',
    wrong: ['Everything that points at it is already in the order', 'It has the lowest in-degree of the nodes left', 'It was discovered before all of the other nodes'],
    explain: 'A node finishes only after everything reachable from it has finished and been placed. Going in front of them makes all of its edges point forward.',
  },
  {
    kind: 'concept',
    id: 'cost',
    prompt: "A version of Kahn's algorithm keeps the ready nodes in a plain queue and takes them from the front. Why is its whole run O(V + E)?",
    answer: 'Each edge lowers one in-degree, once in the whole run',
    wrong: ['Each placed node has every in-degree counted again', 'Each edge is followed once for every node placed', 'Each node waits for at most one other node'],
    explain: 'Every node is placed once, and its outgoing edges are followed only then. Taking the front of a queue costs the same however long it is. This level takes the smallest ready id instead, and scans the ready nodes to find it, which makes it O(V^2 + E).',
  },
];
