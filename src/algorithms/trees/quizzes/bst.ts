import type { Frame, TreeNodeSnapshot } from '../../../core/types';
import type { QuizSpec } from '../../../quiz/quiz';

const nodesOf = (frame: Frame): readonly TreeNodeSnapshot[] => (frame.structure.kind === 'tree' ? frame.structure.nodes : []);
const nodeOf = (frame: Frame, id: unknown): TreeNodeSnapshot | undefined => nodesOf(frame).find((node) => node.id === id);
const labelOf = (frame: Frame, id: unknown): string => nodeOf(frame, id)?.label ?? '';
const rootOf = (frame: Frame): TreeNodeSnapshot | undefined => (frame.structure.kind === 'tree' ? nodeOf(frame, frame.structure.rootId) : undefined);
const childOf = (frame: Frame, node: TreeNodeSnapshot | undefined, side: 0 | 1): TreeNodeSnapshot | undefined => nodeOf(frame, node?.children[side]);
/** The last node reached by always going to one side. */
const furthest = (frame: Frame, from: TreeNodeSnapshot | undefined, side: 0 | 1): TreeNodeSnapshot | undefined => {
  const next = childOf(frame, from, side);
  return next === undefined ? from : furthest(frame, next, side);
};
const starts = (step: string, phase: string) => (frames: readonly Frame[]): number => frames.findIndex((frame) => frame.step === step && frame.phase === phase);
/** The keys a search is compared with, in order. */
const compared = (frames: readonly Frame[]): readonly string[] => frames.filter((frame) => frame.step === 'searchStep' || frame.step === 'searchHit').map((frame) => labelOf(frame, frame.pointers.cur));
const slot = (side: 0 | 1, parent: string | undefined): string => `The ${side === 0 ? 'left' : 'right'} child of ${parent ?? ''}`;

export const quiz: QuizSpec = [
  {
    kind: 'frame',
    id: 'search-path',
    params: { input: '50, 30, 70, 20, 40, 60, 80, 35', ops: 'search 45' },
    at: starts('searchEnter', 'search'),
    prompt: ({ frame }) => {
      const root = rootOf(frame);
      const left = childOf(frame, root, 0);
      return `The root is ${root?.label ?? ''}. Its left child ${left?.label ?? ''} has children ${childOf(frame, left, 0)?.label ?? ''} and ${childOf(frame, left, 1)?.label ?? ''}, and ${childOf(frame, left, 1)?.label ?? ''} has only a left child, ${childOf(frame, childOf(frame, left, 1), 0)?.label ?? ''}. Which keys is 45 compared with?`;
    },
    answer: ({ rest }) => compared(rest).join(', '),
    wrong: ({ frame, rest }) => {
      const path = compared(rest);
      const end = nodesOf(frame).find((node) => node.label === path.at(-1));
      const others = nodesOf(frame).map((node) => node.label).sort((a, b) => Number(a) - Number(b)).filter((label) => Number(label) < 45);
      return [[...path, childOf(frame, end, 0)?.label ?? ''], path.slice(0, -1), others].map((keys) => keys.join(', '));
    },
    explain: ({ rest }) => `45 goes left at ${compared(rest)[0] ?? ''} and then right each time. ${compared(rest).at(-1) ?? ''} has no right child, so the search stops there: 45 is not in the tree.`,
  },
  {
    kind: 'frame',
    id: 'insert-slot',
    params: { input: '50, 30, 70, 20, 40, 60, 80', ops: 'insert 55' },
    at: starts('insertEnter', 'insert'),
    prompt: ({ frame }) => {
      const root = rootOf(frame);
      const [left, right] = [childOf(frame, root, 0), childOf(frame, root, 1)];
      const pair = (node: TreeNodeSnapshot | undefined): string => `${childOf(frame, node, 0)?.label ?? ''} and ${childOf(frame, node, 1)?.label ?? ''}`;
      return `The root ${root?.label ?? ''} has children ${pair(root)}. Below ${left?.label ?? ''} are the leaves ${pair(left)}, and below ${right?.label ?? ''} the leaves ${pair(right)}. Where does insert(55) put the new node?`;
    },
    answer: ({ rest }) => {
      const joined = rest.find((frame) => frame.step === 'insertLeft' || frame.step === 'insertRight');
      return joined === undefined ? '' : slot(joined.step === 'insertLeft' ? 0 : 1, labelOf(joined, joined.pointers.parent));
    },
    wrong: ({ frame, rest }) => {
      const joined = rest.find((later) => later.step === 'insertLeft' || later.step === 'insertRight');
      const root = rootOf(frame);
      return [
        slot(joined?.step === 'insertLeft' ? 1 : 0, joined === undefined ? '' : labelOf(joined, joined.pointers.parent)),
        slot(1, root?.label),
        slot(1, furthest(frame, childOf(frame, root, 0), 1)?.label),
      ];
    },
    explain: ({ rest }) => {
      const steps = rest.filter((frame) => frame.step === 'insertStep' && frame.phase === 'insert').map((frame) => labelOf(frame, frame.pointers.cur));
      return `The walk compares 55 with ${steps.join(', then ')}, and hangs it in the first empty place it reaches. Nodes already in the tree do not move.`;
    },
  },
  {
    kind: 'frame',
    id: 'delete-successor',
    params: { input: '50, 30, 80, 20, 40, 60, 90, 70', ops: 'delete 50' },
    at: starts('searchHit', 'delete'),
    prompt: ({ frame }) => {
      const root = rootOf(frame);
      const keys = nodesOf(frame).map((node) => Number(node.label)).sort((a, b) => a - b).join(', ');
      return `The tree holds ${keys}. Its root ${root?.label ?? ''} has two children, ${childOf(frame, root, 0)?.label ?? ''} and ${childOf(frame, root, 1)?.label ?? ''}. Deleting ${root?.label ?? ''} copies its in-order successor into the root. Which key is that?`;
    },
    answer: ({ rest }) => {
      const copied = rest.find((frame) => frame.step === 'removeCopy');
      return copied === undefined ? '' : labelOf(copied, copied.pointers.node);
    },
    wrong: ({ frame }) => {
      const root = rootOf(frame);
      const right = childOf(frame, root, 1);
      return [right, furthest(frame, childOf(frame, root, 0), 1), childOf(frame, root, 0)].map((node) => node?.label ?? '');
    },
    explain: ({ frame, rest }) => {
      const copied = rest.find((later) => later.step === 'removeCopy');
      const right = childOf(frame, rootOf(frame), 1)?.label ?? '';
      return `The successor is the smallest key in the right subtree: go to ${right}, then left as far as possible, to ${copied === undefined ? '' : labelOf(copied, copied.pointers.node)}. Putting ${right} at the root would leave smaller keys on its right.`;
    },
  },
  {
    kind: 'concept',
    id: 'successor-easy',
    prompt: 'A node with two children is replaced by the smallest key of its right subtree. Why is the node that held that key easy to remove?',
    answer: 'It never has a left child',
    wrong: ['It never has a right child', 'It is always a leaf', 'It is always next to the root'],
    explain: 'A left child would hold a smaller key, and this one is the smallest. It may still have a right child, which then takes its place.',
  },
  {
    kind: 'concept',
    id: 'sorted-inserts',
    prompt: 'The keys 1 to 100 are inserted into an empty BST in increasing order. How many keys does a search for 100 look at?',
    answer: '100',
    wrong: ['7', '10', '50'],
    explain: 'Each new key is the largest so far, so it goes to the right of the last one and the tree becomes a chain. Only a balanced tree would need about 7.',
  },
];
