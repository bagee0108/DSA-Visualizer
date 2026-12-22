import type { Frame } from '../../../core/types';
import type { QuizSpec } from '../../../quiz/quiz';

const KEYS = '50, 30, 70, 20, 40, 60, 80, 35, 45';
const SMALL = '40, 20, 60, 10, 30, 70';

const labelOf = (frame: Frame, id: unknown): string => (frame.structure.kind === 'tree' ? (frame.structure.nodes.find((node) => node.id === id)?.label ?? '') : '');
/** The left or right child's key, '' for none. */
const childOf = (frame: Frame, id: unknown, side: 0 | 1): string => (frame.structure.kind === 'tree' ? labelOf(frame, frame.structure.nodes.find((node) => node.id === id)?.children[side]) : '');
const strip = (frame: Frame | undefined, label: string): readonly string[] =>
  frame?.structure.kind === 'tree' ? (frame.structure.strips.find((row) => row.label === label)?.items.map((item) => item.label) ?? []) : [];
const output = (frames: readonly Frame[]): string => strip(frames.at(-1), 'output').join(', ');
/** The frame that visits the node with this key. */
const visiting = (step: string, key: string) => (frames: readonly Frame[]): number => frames.findIndex((frame) => frame.step === step && labelOf(frame, frame.pointers.node) === key);

export const quiz: QuizSpec = [
  {
    kind: 'frame',
    id: 'inorder-next',
    params: { input: KEYS, order: 'inorder' },
    at: visiting('inorder.visit', '30'),
    prompt: ({ frame }) => {
      const right = frame.structure.kind === 'tree' ? frame.structure.nodes.find((node) => node.label === childOf(frame, frame.pointers.node, 1)) : undefined;
      return `An in-order traversal has just visited ${labelOf(frame, frame.pointers.node)}. Its right child is ${right?.label ?? ''}, which has children ${childOf(frame, right?.id, 0)} and ${childOf(frame, right?.id, 1)}. Which node is visited next?`;
    },
    answer: ({ rest }) => {
      const next = rest.find((frame) => frame.step === 'inorder.visit');
      return next === undefined ? '' : labelOf(next, next.pointers.node);
    },
    wrong: ({ frame }) => {
      const right = frame.structure.kind === 'tree' ? frame.structure.nodes.find((node) => node.label === childOf(frame, frame.pointers.node, 1)) : undefined;
      const root = frame.structure.kind === 'tree' ? frame.structure.rootId : null;
      return [right?.label ?? '', labelOf(frame, root), childOf(frame, right?.id, 1)];
    },
    explain: ({ frame, rest }) => {
      const next = rest.find((later) => later.step === 'inorder.visit');
      return `The right subtree of ${labelOf(frame, frame.pointers.node)} comes next, and in-order goes as far left as it can before it visits anything. ${childOf(frame, frame.pointers.node, 1)} has to wait for ${next === undefined ? '' : labelOf(next, next.pointers.node)}.`;
    },
  },
  {
    kind: 'frame',
    id: 'level-queue',
    params: { input: KEYS, order: 'levelorder' },
    at: visiting('levelorder.visit', '30'),
    prompt: ({ frame }) =>
      `Level-order has just visited ${labelOf(frame, frame.pointers.node)}, and the queue holds ${strip(frame, 'queue').join(', ')}. Now the children ${childOf(frame, frame.pointers.node, 0)} and ${childOf(frame, frame.pointers.node, 1)} are added. What does the queue hold, front first?`,
    answer: ({ rest }) => strip(rest[rest.findIndex((frame) => frame.step === 'levelorder.shift') - 1], 'queue').join(', '),
    wrong: ({ frame }) => {
      const waiting = strip(frame, 'queue');
      const [left, right] = [childOf(frame, frame.pointers.node, 0), childOf(frame, frame.pointers.node, 1)];
      return [[left, right, ...waiting], [...waiting, right, left], [right, left, ...waiting]].map((items) => items.join(', '));
    },
    explain: ({ frame }) => `New nodes join at the back, left child first, so ${strip(frame, 'queue').join(', ')} still comes out first. That is how a level is finished before the next one starts.`,
  },
  {
    kind: 'frame',
    id: 'postorder-output',
    params: { input: SMALL, order: 'postorder' },
    at: (frames) => frames.findIndex((frame) => frame.step === 'postorder.enter'),
    prompt: ({ frame }) => {
      const root = frame.structure.kind === 'tree' ? frame.structure.rootId : null;
      const child = (side: 0 | 1): string | null => (frame.structure.kind === 'tree' ? (frame.structure.nodes.find((node) => node.id === root)?.children[side] ?? null) : null);
      return `The root ${labelOf(frame, root)} has children ${childOf(frame, root, 0)} and ${childOf(frame, root, 1)}. ${childOf(frame, root, 0)} has children ${childOf(frame, child(0), 0)} and ${childOf(frame, child(0), 1)}, and ${childOf(frame, root, 1)} has only a right child, ${childOf(frame, child(1), 1)}. What does post-order output?`;
    },
    answer: ({ frames }) => output(frames),
    wrong: ({ run }) => ['preorder', 'inorder', 'levelorder'].map((order) => output(run({ input: SMALL, order }))),
    explain: ({ frame }) => `Post-order finishes the left subtree, then the right subtree, and only then visits the node, so the root ${labelOf(frame, frame.structure.kind === 'tree' ? frame.structure.rootId : null)} comes last.`,
  },
  {
    kind: 'concept',
    id: 'subtree-sizes',
    prompt: 'You want the size of every subtree, each worked out from the sizes of the children. Which order visits the nodes at the right time?',
    answer: 'Post-order',
    wrong: ['Pre-order', 'In-order', 'Level-order'],
    explain: 'Post-order visits a node after both of its subtrees, so both sizes are ready. In-order has only finished the left one.',
  },
  {
    kind: 'concept',
    id: 'stack-space',
    prompt: 'What decides how deep the call stack of a recursive traversal gets?',
    answer: 'The height of the tree',
    wrong: ['The number of leaves', 'The size of the widest level', 'The order in which nodes are visited'],
    explain: 'The stack holds the calls on the path from the root to the current node, so it needs O(h) space. The widest level is what limits the queue of level-order.',
  },
];
