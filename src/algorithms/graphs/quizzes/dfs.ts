import type { Frame, GraphSnapshot } from '../../../core/types';
import type { QuizSpec } from '../../../quiz/quiz';

const graph = (frame: Frame | undefined): GraphSnapshot | undefined => (frame?.structure.kind === 'graph' ? frame.structure : undefined);
const strip = (frame: Frame | undefined, label: string): readonly string[] => graph(frame)?.strips.find((one) => one.label === label)?.items.map((item) => item.label) ?? [];
const edges = (frame: Frame): string => (graph(frame)?.graph.edges ?? []).map((edge) => `${edge.from}-${edge.to}`).join(', ');
const neighbours = (frame: Frame, node: string): readonly string[] =>
  (graph(frame)?.graph.edges ?? []).flatMap((edge) => (edge.from === node ? [edge.to] : edge.to === node ? [edge.from] : [])).sort((a, b) => Number(a) - Number(b));
const and = (names: readonly string[]): string => (names.length < 2 ? names.join('') : `${names.slice(0, -1).join(', ')} and ${names[names.length - 1] ?? ''}`);
const discovers = (node: string) => (frames: readonly Frame[]): number => frames.findIndex((frame) => frame.step === 'discover' && frame.pointers.u === node);
const nextDiscovery = (rest: readonly Frame[]): Frame | undefined => rest.find((frame) => frame.step === 'discover');
const at = (frame: Frame | undefined): string => String(frame?.pointers.u);
const finished = (rest: readonly Frame[]): readonly string[] => rest.filter((frame) => frame.step === 'finish').map(at);

export const quiz: QuizSpec = [
  {
    kind: 'frame',
    id: 'next-node',
    params: { g: '0-1,0-2,1-3,1-4,2-5' },
    at: discovers('1'),
    prompt: ({ frame }) =>
      `DFS started at node 0, whose neighbours are ${and(neighbours(frame, '0'))}, and has just moved to node 1, whose neighbours are ${and(neighbours(frame, '1'))}. The lowest number is tried first. Which node is discovered next?`,
    answer: ({ rest }) => `Node ${at(nextDiscovery(rest))}`,
    wrong: ({ frame }) => [...neighbours(frame, '0').slice(1), ...neighbours(frame, '1').slice(2), ...neighbours(frame, '1').slice(0, 1)].map((node) => `Node ${node}`),
    explain: ({ rest }) => `DFS goes deeper before it goes back, so it takes node 1's first undiscovered neighbour, ${at(nextDiscovery(rest))}. Node 0's other neighbour waits until node 1 is finished.`,
  },
  {
    kind: 'frame',
    id: 'stack-after-backtrack',
    params: { g: '0-2,1-2,2-4,1-3,0-5' },
    at: discovers('3'),
    prompt: ({ frame, rest }) =>
      `DFS is at node 3, and the stack, bottom to top, is ${strip(frame, 'stack').join(', ')}. The next undiscovered node it finds is ${at(nextDiscovery(rest))}, a neighbour of node 2 only. What is the stack when ${at(nextDiscovery(rest))} is discovered?`,
    answer: ({ rest }) => strip(nextDiscovery(rest), 'stack').join(', '),
    wrong: ({ frame, rest }) => {
      const stack = strip(frame, 'stack');
      const next = at(nextDiscovery(rest));
      return [[...stack, next], [...stack.slice(0, -1), next], [...stack.slice(0, 1), next]].map((nodes) => nodes.join(', '));
    },
    explain: ({ rest }) => `Nodes ${and(finished(rest).slice(0, 2))} finish and are popped, which brings the search back to node 2. The stack is always the path from the start to the current node.`,
  },
  {
    kind: 'frame',
    id: 'first-finished',
    params: { g: '0-1,1-3,2-3,2-4,1-5' },
    at: () => 0,
    prompt: ({ frame }) => `The edges are ${edges(frame)}. DFS starts at node 0 and tries the lowest-numbered neighbour first. Which node is the first to finish?`,
    answer: ({ rest }) => `Node ${finished(rest)[0] ?? ''}`,
    wrong: ({ rest }) => {
      const found = strip(rest[rest.length - 1], 'discovered');
      return [found[0], found[found.length - 1], found[1], found[2]].map((node) => `Node ${node ?? ''}`);
    },
    explain: ({ rest }) => `The search dives ${strip(rest.find((frame) => frame.step === 'finish'), 'discovered').join(', ')} and gets stuck, so the last of these finishes first. The start finishes last of all.`,
  },
  {
    kind: 'concept',
    id: 'nested-times',
    prompt: 'Node v is discovered after node u, but before u finishes. What does that tell you?',
    answer: 'v is below u in the DFS tree',
    wrong: ['v is a neighbour of u', 'v finishes after u', 'v is on a cycle with u'],
    explain: 'While u is unfinished, everything newly discovered hangs somewhere below it. It need not be a direct neighbour, and it always finishes before u does.',
  },
  {
    kind: 'concept',
    id: 'stack-depth',
    prompt: 'A connected graph has V nodes. How deep can the recursion get in the worst case?',
    answer: 'V calls, when the search follows one long path',
    wrong: ['log2(V) calls, when each call halves the graph', 'Two calls, one node and the neighbour it tries', 'As many calls as one node has neighbours'],
    explain: 'The recursion stack is the path from the start to the current node. If the graph is one long path, every node is on it at once, so the extra space is O(V).',
  },
];
