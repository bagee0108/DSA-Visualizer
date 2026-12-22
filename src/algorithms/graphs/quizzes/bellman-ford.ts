import type { Frame, GraphSnapshot } from '../../../core/types';
import type { QuizSpec } from '../../../quiz/quiz';

const graph = (frame: Frame | undefined): GraphSnapshot | undefined => (frame?.structure.kind === 'graph' ? frame.structure : undefined);
/** A number as the level writes it, with a true minus. */
const minus = (value: number): string => (value < 0 ? `−${-value}` : String(value));
const label = (frame: Frame | undefined, node: string): string => graph(frame)?.labels[node] ?? '';
const distance = (frame: Frame | undefined, node: string): number => Number(label(frame, node).replace('−', '-'));
const edges = (frame: Frame): string => (graph(frame)?.graph.edges ?? []).map((edge) => `${edge.from} → ${edge.to} (${minus(edge.weight ?? Number.NaN)})`).join(', ');
const weight = (frame: Frame, from: string, to: string): number => graph(frame)?.graph.edges.find((edge) => edge.from === from && edge.to === to)?.weight ?? Number.NaN;
const nodes = (frame: Frame): number => graph(frame)?.graph.nodes.length ?? Number.NaN;
const looksAt = (from: string, to: string) => (frame: Frame): boolean => frame.pointers.u === from && frame.pointers.v === to;
const named = (names: readonly string[]): string =>
  names.length === 0 ? 'None of them' : names.length === 1 ? `Only ${names[0] ?? ''}` : `${names.slice(0, -1).join(', ')} and ${names[names.length - 1] ?? ''}`;
/** The nodes with a distance when the first pass is over, the start left out. */
const afterPassOne = (rest: readonly Frame[]): readonly string[] => (graph(rest.find((frame) => frame.step === 'pass'))?.visited ?? []).filter((node) => node !== '0');
const passes = (rest: readonly Frame[]): number => rest[rest.length - 1]?.counters.extra.passes ?? Number.NaN;

export const quiz: QuizSpec = [
  {
    kind: 'frame',
    id: 'relax-negative',
    params: { g: '0-1:4,0-2:3,1-2:-3,2-3:2' },
    at: (frames) => frames.findIndex(looksAt('1', '2')) - 1,
    prompt: ({ frame }) => `Node 1 has distance ${label(frame, '1')} and node 2 has distance ${label(frame, '2')}. The next edge is 1 → 2, with weight ${minus(weight(frame, '1', '2'))}. What is node 2's distance after it?`,
    answer: ({ rest }) => label(rest.find(looksAt('1', '2')), '2'),
    wrong: ({ frame }) => [distance(frame, '2'), distance(frame, '2') + weight(frame, '1', '2'), weight(frame, '1', '2'), distance(frame, '1') - weight(frame, '1', '2')].map(minus),
    explain: ({ frame }) => {
      const [from, by] = [distance(frame, '1'), weight(frame, '1', '2')];
      return `Through node 1 the cost is ${minus(from)} − ${-by} = ${minus(from + by)}, which beats ${label(frame, '2')}. The weight is added to node 1's distance, not to node 2's.`;
    },
  },
  {
    kind: 'frame',
    id: 'bad-order',
    params: { g: '2-3:1,1-2:2,0-1:3' },
    at: () => 0,
    prompt: ({ frame }) => `Every pass goes through the edges in this order: ${edges(frame)}. The start is node 0. Which of nodes 1, 2 and 3 have a distance after the first pass?`,
    answer: ({ rest }) => named(afterPassOne(rest)),
    wrong: () => [named(['1', '2', '3']), named(['1', '2']), named([]), named(['3']), named(['1'])],
    explain: 'When 2 → 3 and 1 → 2 come up, nodes 2 and 1 have no distance yet, so there is nothing to pass on. Only 0 → 1, the last edge, does anything; each later pass gets one node further.',
  },
  {
    kind: 'frame',
    id: 'early-stop',
    params: { g: '0-1:2,1-2:-1,2-3:3,3-4:1' },
    at: () => 0,
    prompt: ({ frame }) => `Every pass goes through the edges in this order: ${edges(frame)}. The start is node 0, and up to ${nodes(frame) - 1} passes are allowed. How many passes does the run make?`,
    answer: ({ rest }) => String(passes(rest)),
    wrong: ({ frame, rest }) => [passes(rest) - 1, nodes(frame) - 1, nodes(frame), 3].map(String),
    explain: 'Each edge comes after the one that reaches its source, so the first pass finds every distance. A second pass changes nothing, and that is how the run knows it can stop.',
  },
  {
    kind: 'concept',
    id: 'negative-cycle',
    prompt: 'There are V nodes. After V − 1 passes, some edge still lowers a distance. What does that prove?',
    answer: 'A negative cycle can be reached from the start',
    wrong: ['Some node cannot be reached from the start', 'The edges were listed in an unlucky order', 'One more pass will make every distance final'],
    explain: 'A path without a cycle has at most V − 1 edges, so V − 1 passes are enough in any order. A distance that still drops must come from going round a cycle whose total weight is negative.',
  },
  {
    kind: 'concept',
    id: 'worst-cost',
    prompt: 'On a graph with V nodes and E edges, about how many edge checks does Bellman-Ford make in the worst case?',
    answer: 'V × E, a pass over every edge for almost every node',
    wrong: ['V + E, one check for every edge and every node', 'E × log V, a heap operation for every edge', '2 × E, one pass to relax and one pass to check'],
    explain: 'A bad edge order can need all V − 1 passes, and each pass checks all E edges. That is slower than Dijkstra, and it is the price of allowing negative weights.',
  },
];
