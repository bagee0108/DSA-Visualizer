import type { Frame, TreeNodeSnapshot } from '../../../core/types';
import type { QuizSpec } from '../../../quiz/quiz';

const INPUT = '5, 8, 6, 3, 2, 7, 2, 6';

const nodesOf = (frame: Frame | undefined): readonly TreeNodeSnapshot[] => (frame?.structure.kind === 'tree' ? frame.structure.nodes : []);
/** The range a node covers, as drawn beside it: "[2..3]", or "[6]" for a leaf. */
const rangeOf = (node: TreeNodeSnapshot | undefined): string => String(node?.badges?.[''] ?? '');
const nodeOf = (frame: Frame | undefined, id: unknown): TreeNodeSnapshot | undefined => nodesOf(frame).find((node) => node.id === id);
const rootOf = (frame: Frame): TreeNodeSnapshot | undefined => (frame.structure.kind === 'tree' ? nodeOf(frame, frame.structure.rootId) : undefined);
const leavesOf = (frame: Frame): readonly TreeNodeSnapshot[] => nodesOf(frame).filter((node) => node.children.every((child) => child === null));
const atStep = (step: string) => (frames: readonly Frame[]): number => frames.findIndex((frame) => frame.step === step);
/** The ranges a query took whole, once it is finished. */
const taken = (frames: readonly Frame[]): readonly string[] => {
  const done = frames.filter((frame) => frame.step === 'query').at(-1);
  return (done?.highlights.sorted ?? []).map((id) => rangeOf(nodeOf(done, id)));
};
const DOES: Readonly<Record<string, string>> = { covered: 'It takes the sum stored there', disjoint: 'It returns 0', partial: 'It asks both halves' };

export const quiz: QuizSpec = [
  {
    kind: 'frame',
    id: 'partial-overlap',
    params: { input: INPUT, ops: 'sum 3 6' },
    at: atStep('partial'),
    prompt: ({ frame }) => `The query wants the sum of a[3..6]. From the root ${rangeOf(rootOf(frame))} it goes on to the node for ${rangeOf(nodeOf(frame, rootOf(frame)?.children[0]))}. What does it do at that node?`,
    answer: ({ rest }) => DOES[rest[0]?.step ?? ''] ?? '',
    wrong: () => [...Object.values(DOES), 'It asks only the half on the right'],
    explain: ({ frame }) => `${rangeOf(nodeOf(frame, rootOf(frame)?.children[0]))} holds a[3], which is wanted, and elements that are not, so its sum is no use as it stands. Both halves are asked, and one that lies outside the query returns 0.`,
  },
  {
    kind: 'frame',
    id: 'update-count',
    params: { input: INPUT, ops: 'set 5 1' },
    at: atStep('update'),
    prompt: ({ frame }) => `The tree has ${nodesOf(frame).length} nodes over the ${leavesOf(frame).length} elements ${INPUT}. a[5] is changed from ${leavesOf(frame).find((leaf) => rangeOf(leaf) === '[5]')?.label ?? ''} to 1. How many nodes get a new value?`,
    answer: ({ frame, frames }) => {
      const after = frames.at(-1);
      return String(nodesOf(frame).filter((node) => node.label !== nodeOf(after, node.id)?.label).length);
    },
    wrong: ({ frame }) => ['1', String(leavesOf(frame).length), String(nodesOf(frame).length)],
    explain: ({ frame, frames }) => {
      const after = frames.at(-1);
      const changed = nodesOf(frame).filter((node) => node.label !== nodeOf(after, node.id)?.label).map(rangeOf);
      return `Only the nodes whose range contains index 5 change: ${changed.join(', ')}. That is one node on each level.`;
    },
  },
  {
    kind: 'frame',
    id: 'ranges-taken',
    params: { input: INPUT, ops: 'sum 2 6' },
    at: atStep('query'),
    prompt: ({ frame }) => {
      const halves = (rootOf(frame)?.children ?? []).map((id) => rangeOf(nodeOf(frame, id)));
      return `The root covers ${rangeOf(rootOf(frame))}, its children ${halves.join(' and ')}, and so on down to single elements. The query is the sum of a[2..6]. Which nodes does it add up?`;
    },
    answer: ({ rest }) => taken(rest).join(', '),
    wrong: ({ frame, rest }) => {
      const halves = (rootOf(frame)?.children ?? []).map((id) => rangeOf(nodeOf(frame, id)));
      const [first = '', ...others] = taken(rest);
      const leaves = leavesOf(frame).map(rangeOf).slice(2, 7);
      return [[first, halves[1] ?? ''], leaves, halves, others].map((ranges) => ranges.join(', '));
    },
    explain: ({ rest }) => `A node is taken whole when its range lies inside a[2..6] and its parent's does not: ${taken(rest).join(', ')}. The node [4..7] is too wide, as a[7] is not wanted.`,
  },
  {
    kind: 'concept',
    id: 'covered-stop',
    prompt: 'A node\'s range lies wholly inside the query. Why does the query not go down to its children?',
    answer: 'The node already holds the sum of all the elements below it',
    wrong: ['The children lie outside the range that is wanted', 'The children are only filled in after an update', 'The elements below it have been counted by another node'],
    explain: 'Every node stores the sum of its whole range, so going down would only add up the same number again. That is what keeps a query over a wide range short.',
  },
  {
    kind: 'concept',
    id: 'against-prefix-sums',
    prompt: 'A table of prefix sums also answers range sums. When elements keep changing, what makes a segment tree the better choice?',
    answer: 'An update takes O(log n) instead of O(n)',
    wrong: ['A range sum takes O(1) instead of O(log n)', 'It is built in O(log n) instead of O(n)', 'It needs O(log n) space instead of O(n)'],
    explain: 'One change can alter every prefix sum after it, but only one tree node on each level. The table is still faster for the range sums themselves: O(1) against O(log n).',
  },
];
