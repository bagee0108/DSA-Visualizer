import type { Frame, GraphSnapshot } from '../../../core/types';
import type { QuizSpec } from '../../../quiz/quiz';

const graph = (frame: Frame | undefined): GraphSnapshot | undefined => (frame?.structure.kind === 'graph' ? frame.structure : undefined);
const strip = (frame: Frame | undefined, label: string): readonly string[] => graph(frame)?.strips.find((one) => one.label === label)?.items.map((item) => item.label) ?? [];
const edges = (frame: Frame): string => (graph(frame)?.graph.edges ?? []).map((edge) => `${edge.from} → ${edge.to}`).join(', ');
/** A label reads index/low. */
const index = (frame: Frame | undefined, node: string): string => graph(frame)?.labels[node]?.split('/')[0] ?? '';
const low = (frame: Frame | undefined, node: string): string => graph(frame)?.labels[node]?.split('/')[1] ?? '';
const nodes = (frame: Frame): number => graph(frame)?.graph.nodes.length ?? Number.NaN;
const components = (rest: readonly Frame[]): readonly (readonly string[])[] => graph(rest[rest.length - 1])?.components.map((component) => component.nodes) ?? [];
/** A set of nodes, always lowest number first, so two options never hold the same set. */
const group = (names: readonly string[]): string => {
  const sorted = [...names].sort((a, b) => Number(a) - Number(b));
  return sorted.length < 2 ? `Only ${sorted.join('')}` : `${sorted.slice(0, -1).join(', ')} and ${sorted[sorted.length - 1] ?? ''}`;
};

export const quiz: QuizSpec = [
  {
    kind: 'frame',
    id: 'low-link',
    params: { g: '0-3,3-1,1-3,0-4,4-2' },
    at: (frames) => frames.findIndex((frame) => frame.step === 'push' && frame.pointers.u === '1'),
    prompt: ({ frame }) =>
      `Node 1 has just been discovered, with index ${index(frame, '1')} and low-link ${low(frame, '1')}. Its edge 1 → 3 leads to node 3, which is on the stack with index ${index(frame, '3')}. What is node 1's low-link after that edge?`,
    answer: ({ rest }) => low(rest.find((frame) => frame.step === 'lowFromIndex' && frame.pointers.u === '1' && frame.pointers.v === '3'), '1'),
    wrong: ({ frame }) => [low(frame, '1'), '3', index(frame, '0')],
    explain: ({ frame }) => `Node 3 is still on the stack, so node 1 can reach index ${index(frame, '3')}, and that is lower than ${low(frame, '1')}. The low-link takes the index of the node, not its number.`,
  },
  {
    kind: 'frame',
    id: 'popped',
    params: { g: '0-2,2-3,3-1,1-2,0-4' },
    at: (frames) => frames.findIndex((frame) => frame.step === 'rootTest' && frame.pointers.u === '2'),
    prompt: ({ frame }) =>
      `All edges of node 2 are done, with index ${index(frame, '2')} and low-link ${low(frame, '2')}. The stack, bottom to top, is ${strip(frame, 'stack').join(', ')}. Which nodes make up the component that closes now?`,
    answer: ({ rest }) => group(components(rest)[0] ?? []),
    wrong: ({ frame }) => {
      const stack = strip(frame, 'stack');
      const at = stack.indexOf('2');
      return [group(stack), group(stack.slice(at + 1)), group(stack.slice(at, at + 1)), group(stack.slice(0, at + 1))];
    },
    explain: 'The low-link equals the index, so node 2 is the root of a component. The stack is popped down to and including node 2, and node 0, below it, stays.',
  },
  {
    kind: 'frame',
    id: 'how-many',
    params: { g: '0-1,1-2,2-0,2-3,3-4,4-3,4-5' },
    at: () => 0,
    prompt: ({ frame }) => `The directed edges are ${edges(frame)}. How many strongly connected components does Tarjan's algorithm find in this graph?`,
    answer: ({ rest }) => String(components(rest).length),
    wrong: ({ frame, rest }) => [components(rest).filter((component) => component.length > 1).length, 1, nodes(frame), 4].map(String),
    explain: ({ rest }) => `They are ${components(rest).map((component) => `{${[...component].sort((a, b) => Number(a) - Number(b)).join(', ')}}`).join(', ')}, in closing order. A node on no cycle is a component of its own, and one-way edges do not join two components.`,
  },
  {
    kind: 'concept',
    id: 'closed-ignored',
    prompt: 'An edge leads to a node whose component is already closed. Why is it right to ignore that edge?',
    answer: 'That component has no path back to the current node',
    wrong: ['That component already has a root of its own on the stack', 'That node has a higher index than the current node', 'That node is reached by another edge of the current node'],
    explain: 'If there were a path back, the two nodes would be in one component, and it could not have closed yet. The closed node may well have a lower index, which is why it must not count.',
  },
  {
    kind: 'concept',
    id: 'one-pass',
    prompt: "What keeps Tarjan's algorithm to O(V + E) time?",
    answer: 'One search visits each node once and follows each edge once',
    wrong: ['One search starts from each node and stops at its component', 'Two searches run, the second with every edge reversed', 'Each closed component is searched again to check its nodes'],
    explain: "The low-links are worked out during a single depth-first search, and each node is pushed and popped once. Searching twice, with the edges reversed, is a different method, Kosaraju's.",
  },
];
