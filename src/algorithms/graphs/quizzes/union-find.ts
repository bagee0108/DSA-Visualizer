import type { Frame, GraphSnapshot } from '../../../core/types';
import type { QuizSpec } from '../../../quiz/quiz';

const graph = (frame: Frame | undefined): GraphSnapshot | undefined => (frame?.structure.kind === 'graph' ? frame.structure : undefined);
const last = (rest: readonly Frame[]): Frame | undefined => rest[rest.length - 1];
/** A node's parent; a root is its own. */
const parent = (frame: Frame | undefined, node: string): string => graph(frame)?.links.find((link) => link.from === node)?.to ?? node;
const rank = (frame: Frame, node: string): string => (graph(frame)?.labels[node] ?? '').replace('r', '');
const root = (frame: Frame, node: string): string => (parent(frame, node) === node ? node : root(frame, parent(frame, node)));
const nodes = (frame: Frame | undefined): number => graph(frame)?.graph.nodes.length ?? Number.NaN;
const sets = (frame: Frame | undefined): number => nodes(frame) - (graph(frame)?.links.length ?? Number.NaN);
const parents = (one: string, other: string): string => `7 under ${one}, 6 under ${other}`;
const under = (child: string, top: string): string => `${child} goes under ${top}`;
/** The merge that ends the union on screen: which root became a child. */
const merged = (frame: Frame, rest: readonly Frame[]): string => {
  const { a, b } = frame.pointers;
  const after = rest.find((one) => one.pointers.a === a && one.pointers.b === b && one.pointers.root !== undefined);
  const child = [root(frame, String(a)), root(frame, String(b))].find((node) => parent(after, node) !== node) ?? '';
  return under(child, parent(after, child));
};

export const quiz: QuizSpec = [
  {
    kind: 'frame',
    id: 'sets-left',
    params: { g: '0-1,2-3,1-2,0-3,4-5' },
    at: () => 0,
    prompt: ({ frame }) => `Six nodes, 0 to 5, start as six separate sets. The unions are ${(graph(frame)?.graph.edges ?? []).map((edge) => `${edge.from}-${edge.to}`).join(', ')}, in that order. How many sets are left at the end?`,
    answer: ({ rest }) => String(sets(last(rest))),
    wrong: ({ frame, rest }) => [String(nodes(frame) - (graph(frame)?.graph.edges.length ?? 0)), String(sets(last(rest)) + 1), String(nodes(frame) - 2), '5'],
    explain: 'Each union removes one set, except 0-3: those two are already together through 1 and 2, so nothing changes. What is left is {0, 1, 2, 3} and {4, 5}.',
  },
  {
    kind: 'frame',
    id: 'which-root',
    params: { g: '0-1,2-3,0-2,4-5,3-5' },
    at: (frames) => frames.findIndex((frame) => frame.step === 'roots' && frame.pointers.a === '3' && frame.pointers.b === '5'),
    prompt: ({ frame }) => {
      const [a, b] = [root(frame, '3'), root(frame, '5')];
      return `union(3, 5), by rank. The root of 3 is node ${a}, with rank ${rank(frame, a)}. The root of 5 is node ${b}, with rank ${rank(frame, b)}. How are the two trees joined?`;
    },
    answer: ({ frame, rest }) => merged(frame, rest),
    wrong: ({ frame }) => {
      const [a, b] = [root(frame, '3'), root(frame, '5')];
      return [under(a, b), under('5', '3'), under('3', '5'), under(b, a)];
    },
    explain: ({ frame }) => `A union links roots, never the two nodes themselves. The root with the lower rank, ${rank(frame, root(frame, '5'))} against ${rank(frame, root(frame, '3'))}, goes under the other, so the taller tree does not grow.`,
  },
  {
    kind: 'frame',
    id: 'compression',
    params: { g: '0-1,2-3,4-5,6-7,0-2,4-6,0-4', finds: '7' },
    at: (frames) => frames.findIndex((frame) => frame.step === 'findEnter'),
    prompt: ({ frame }) => {
      const up = parent(frame, '6');
      return `find(7) with path compression. Node 7's parent is ${parent(frame, '7')}, node 6's is ${up}, and node ${up}'s is ${parent(frame, up)}, which is the root. What are the parents of 7 and 6 afterwards?`;
    },
    answer: ({ rest }) => parents(parent(last(rest), '7'), parent(last(rest), '6')),
    wrong: ({ frame }) => {
      const [first, second] = [parent(frame, '7'), parent(frame, '6')];
      return [parents(first, second), parents(root(frame, '7'), second), parents(second, second), parents(second, root(frame, '7'))];
    },
    explain: ({ rest }) => `Every node on the way up is pointed straight at the root, not only the node that was asked for. So the next find from 7 or from 6 is one step to ${parent(last(rest), '7')}.`,
  },
  {
    kind: 'concept',
    id: 'why-rank',
    prompt: 'Leave path compression aside. Why does union by rank put the root of the shorter tree under the root of the taller one?',
    answer: 'The joined tree is then no taller than before',
    wrong: ['The joined tree then has fewer nodes', 'The lowest-numbered node then stays the root', 'The two roots then need no comparison'],
    explain: 'The shorter tree fits below the taller root without adding a level. Only two trees of equal rank make a taller one, so the climbs in find stay short.',
  },
  {
    kind: 'concept',
    id: 'climb-limit',
    prompt: 'With union by rank but no path compression, a set has 1,024 nodes. What is the most parents one find can have to climb?',
    answer: '10',
    wrong: ['1', '512', '1,023'],
    explain: 'A tree gains a level only when two of equal rank are joined, so height k needs at least 2^k nodes, and log2(1,024) is 10. Without the rank rule, a chain of 1,023 steps would be possible.',
  },
];
