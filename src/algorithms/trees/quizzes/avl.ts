import type { Frame, TreeNodeSnapshot } from '../../../core/types';
import type { QuizSpec } from '../../../quiz/quiz';

const nodesOf = (frame: Frame | undefined): readonly TreeNodeSnapshot[] => (frame?.structure.kind === 'tree' ? frame.structure.nodes : []);
const nodeOf = (frame: Frame | undefined, id: unknown): TreeNodeSnapshot | undefined => nodesOf(frame).find((node) => node.id === id);
const labelOf = (frame: Frame | undefined, id: unknown): string => nodeOf(frame, id)?.label ?? '';
const rootOf = (frame: Frame | undefined): TreeNodeSnapshot | undefined => (frame?.structure.kind === 'tree' ? nodeOf(frame, frame.structure.rootId) : undefined);
const childOf = (frame: Frame | undefined, node: TreeNodeSnapshot | undefined, side: 0 | 1): TreeNodeSnapshot | undefined => nodeOf(frame, node?.children[side]);
const balanceOf = (frame: Frame, id: unknown): number => Number(nodeOf(frame, id)?.badges?.bf);
/** The nodes from this one up to the root. */
const upFrom = (frame: Frame, node: TreeNodeSnapshot | undefined): readonly string[] => (node === undefined ? [] : [node.label, ...upFrom(frame, nodeOf(frame, node.parentId))]);
/** The first re-check that finds a node out of balance. */
const outOfBalance = (frames: readonly Frame[]): number => frames.findIndex((frame) => frame.step === 'bf' && Math.abs(balanceOf(frame, frame.pointers.node)) > 1);
const slot = (side: 0 | 1, parent: string): string => `The ${side === 0 ? 'left' : 'right'} child of ${parent}`;

export const quiz: QuizSpec = [
  {
    kind: 'frame',
    id: 'where-to-rotate',
    params: { input: '50, 30, 70, 20, 40, 60, 80, 10', ops: 'insert 5' },
    at: (frames) => frames.findIndex((frame) => frame.step === 'insertNew' && frame.phase === 'insert'),
    prompt: ({ frame }) => {
      const [leaf, ...above] = upFrom(frame, nodeOf(frame, frame.pointers.node));
      const siblings = above.map((label) => nodesOf(frame).find((node) => node.label === label)).filter((node) => node !== undefined && childOf(frame, node, 1) === undefined);
      return `${leaf ?? ''} has just joined as a leaf. The path up to the root is ${above.join(', ')}, going up from a left child each time, and ${siblings.map((node) => node?.label ?? '').join(' and ')} have no right child. At which node does the tree rotate?`;
    },
    answer: ({ rest }) => {
      const found = rest[outOfBalance(rest)];
      return labelOf(found, found?.pointers.node);
    },
    wrong: ({ frame }) => {
      const [, ...above] = upFrom(frame, nodeOf(frame, frame.pointers.node));
      return above;
    },
    explain: ({ rest }) => {
      const found = rest[outOfBalance(rest)];
      const label = labelOf(found, found?.pointers.node);
      return `Going up, ${label} is the first node whose subtrees differ in height by 2: its left one has height 2 and its right one is empty. Rotating there gives the subtree its old height back, so the nodes above need nothing.`;
    },
  },
  {
    kind: 'frame',
    id: 'crossing-over',
    params: { input: '50, 30, 70, 60, 80', ops: 'insert 90' },
    at: (frames) => frames.findIndex((frame) => frame.step === 'caseRR' && frame.phase === 'rebalance'),
    prompt: ({ frame }) => {
      const x = nodeOf(frame, frame.pointers.node);
      const y = childOf(frame, x, 1);
      return `${x?.label ?? ''} is right-heavy, so it is rotated left and its right child ${y?.label ?? ''} moves up into its place. ${childOf(frame, y, 0)?.label ?? ''} is the left child of ${y?.label ?? ''} now. Where is ${childOf(frame, y, 0)?.label ?? ''} after the rotation?`;
    },
    answer: ({ frame, rest }) => {
      const crossing = childOf(frame, childOf(frame, nodeOf(frame, frame.pointers.node), 1), 0);
      const after = rest.find((later) => later.step === 'rotateCross');
      const parent = nodeOf(after, nodeOf(after, crossing?.id)?.parentId);
      return crossing === undefined || parent === undefined ? '' : slot(parent.children[0] === crossing.id ? 0 : 1, parent.label);
    },
    wrong: ({ frame }) => {
      const x = nodeOf(frame, frame.pointers.node);
      const y = childOf(frame, x, 1)?.label ?? '';
      return [slot(0, y), slot(1, y), slot(0, x?.label ?? ''), slot(1, x?.label ?? '')];
    },
    explain: ({ frame }) => {
      const x = nodeOf(frame, frame.pointers.node);
      const y = childOf(frame, x, 1);
      const crossing = childOf(frame, y, 0)?.label ?? '';
      return `${x?.label ?? ''} becomes the left child of ${y?.label ?? ''}, so ${crossing} has to give up that place. It lies between ${x?.label ?? ''} and ${y?.label ?? ''}, and the free place to the right of ${x?.label ?? ''} is exactly where such keys belong.`;
    },
  },
  {
    kind: 'frame',
    id: 'double-rotation',
    params: { input: '50, 20, 60, 10, 30', ops: 'insert 40' },
    at: outOfBalance,
    prompt: ({ frame }) => {
      const x = nodeOf(frame, frame.pointers.node);
      const left = childOf(frame, x, 0);
      const inner = childOf(frame, left, 1);
      return `The root ${x?.label ?? ''} has balance ${balanceOf(frame, x?.id)}. Its left child ${left?.label ?? ''} has balance ${balanceOf(frame, left?.id)}, with children ${childOf(frame, left, 0)?.label ?? ''} and ${inner?.label ?? ''}, and ${inner?.label ?? ''} has a right child ${childOf(frame, inner, 1)?.label ?? ''}. Which key is the root after rebalancing?`;
    },
    answer: ({ frames }) => rootOf(frames.at(-1))?.label ?? '',
    wrong: ({ frame }) => {
      const x = nodeOf(frame, frame.pointers.node);
      const left = childOf(frame, x, 0);
      return [left, x, childOf(frame, childOf(frame, left, 1), 1)].map((node) => node?.label ?? '');
    },
    explain: ({ frame, frames }) => {
      const x = nodeOf(frame, frame.pointers.node);
      const left = childOf(frame, x, 0)?.label ?? '';
      const top = rootOf(frames.at(-1))?.label ?? '';
      return `The left child leans right, so this takes two rotations: left at ${left}, which lifts ${top}, then right at ${x?.label ?? ''}, which lifts ${top} again. A single rotation would lift ${left} and leave the tree just as uneven.`;
    },
  },
  {
    kind: 'concept',
    id: 'rotation-valid',
    prompt: 'Why is the tree still a binary search tree after a rotation?',
    answer: 'The keys, read from left to right, stay in the same order',
    wrong: ['The keys below the two nodes are inserted again', 'Only leaves are moved, and a leaf can go anywhere', 'The two nodes swap keys, so the shape is unchanged'],
    explain: 'A rotation changes how deep nodes are, never their in-order position. That is why the nodes only move up and down in the picture.',
  },
  {
    kind: 'concept',
    id: 'rebalance-count',
    prompt: 'On the way back up, how many nodes can need rebalancing, each with a single or a double rotation?',
    answer: 'Insert: at most one. Delete: up to one per level.',
    wrong: ['Insert: up to one per level. Delete: at most one.', 'Insert: at most one. Delete: at most one.', 'Insert: up to one per level. Delete: up to one per level.'],
    explain: 'After an insert, one repair gives the subtree its old height back, so nothing above changes. After a delete, the repaired subtree can be shorter than before, and the next node up may need a repair too.',
  },
];
