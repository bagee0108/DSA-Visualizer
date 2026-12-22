import type { Frame, TreeNodeSnapshot } from '../../../core/types';
import type { QuizSpec } from '../../../quiz/quiz';

const nodesOf = (frame: Frame | undefined): readonly TreeNodeSnapshot[] => (frame?.structure.kind === 'tree' ? frame.structure.nodes : []);
const nodeOf = (frame: Frame | undefined, id: unknown): TreeNodeSnapshot | undefined => nodesOf(frame).find((node) => node.id === id);
const labelOf = (frame: Frame | undefined, id: unknown): string => nodeOf(frame, id)?.label ?? '';
/** The key a pointer names: z, its parent p, its grandparent g or its uncle u. */
const at = (frame: Frame | undefined, pointer: string): string => labelOf(frame, frame?.pointers[pointer]);
const reds = (frame: Frame | undefined): string => nodesOf(frame).filter((node) => node.color === 'red').map((node) => Number(node.label)).sort((a, b) => a - b).join(', ');
const named = (labels: readonly (string | undefined)[]): string => labels.map(Number).sort((a, b) => a - b).join(', ');
const inserting = (step: string) => (frames: readonly Frame[]): number => frames.findIndex((frame) => frame.step === step && frame.phase === 'insert');
/** Each rotation as "left at 10", read off the frame before it is made. */
const rotations = (frames: readonly Frame[]): readonly string[] =>
  frames
    .filter((frame) => (frame.step === 'case2Rotate' || frame.step === 'case3Rotate') && frame.pointers.y === undefined)
    .map((frame) => `${nodeOf(frame, frame.pointers.x)?.children[1] === frame.highlights.pivot?.[0] ? 'left' : 'right'} at ${at(frame, 'x')}`);
const listed = (steps: readonly string[]): string => steps.join(', then ').replace(/^./, (first) => first.toUpperCase());

export const quiz: QuizSpec = [
  {
    kind: 'frame',
    id: 'red-uncle',
    params: { input: '10, 5, 15', ops: 'insert 1' },
    at: inserting('uncle'),
    prompt: ({ frame }) => `${at(frame, 'z')} has just joined as a red leaf under ${at(frame, 'p')}, which is red too. The uncle ${at(frame, 'u')} is red, and the grandparent ${at(frame, 'g')} is the black root. Which nodes are red when the insert is finished?`,
    answer: ({ frames }) => reds(frames.at(-1)),
    wrong: ({ frame, rest }) => [reds(rest.find((later) => later.step === 'case1Recolour')), reds(frame), named([at(frame, 'p'), at(frame, 'u')])],
    explain: ({ frame }) => `With a red uncle nothing rotates: ${at(frame, 'p')} and ${at(frame, 'u')} turn black and ${at(frame, 'g')} turns red. ${at(frame, 'g')} is the root, so it is painted black again at the end.`,
  },
  {
    kind: 'frame',
    id: 'inner-grandchild',
    params: { input: '40, 20, 60, 10', ops: 'insert 15' },
    at: inserting('uncle'),
    prompt: ({ frame }) => `Red ${at(frame, 'z')} is the right child of red ${at(frame, 'p')}, which is the left child of black ${at(frame, 'g')}. There is no uncle, which counts as black. Which rotations repair this?`,
    answer: ({ rest }) => listed(rotations(rest)),
    wrong: ({ frame, rest }) => {
      const [first = '', second = ''] = rotations(rest);
      const mirrored = [first, second].map((step) => (step.startsWith('left') ? step.replace('left', 'right') : step.replace('right', 'left')));
      return [listed([second]), listed(mirrored), listed([second, first]), `Left at ${at(frame, 'z')}`];
    },
    explain: ({ frame }) => `${at(frame, 'z')} is on the inside, so the first rotation, at ${at(frame, 'p')}, makes the three nodes a straight line. The second, at ${at(frame, 'g')}, puts the middle key ${at(frame, 'z')} on top.`,
  },
  {
    kind: 'frame',
    id: 'pushed-up',
    params: { input: '1, 2, 3, 4, 5, 6, 7', ops: 'insert 8' },
    at: inserting('case1Push'),
    prompt: ({ frame, rest }) => {
      const next = rest.find((later) => later.step === 'uncle');
      return `After a recolouring, ${at(frame, 'z')} is red. It is the right child of ${at(next, 'p')}, which is red too, and ${at(next, 'p')} is the right child of the black root ${at(next, 'g')}, whose left child ${at(next, 'u')} is black. Which key is the root in the end?`;
    },
    answer: ({ frames }) => {
      const last = frames.at(-1);
      return last?.structure.kind === 'tree' ? labelOf(last, last.structure.rootId) : '';
    },
    wrong: ({ frame, rest }) => {
      const next = rest.find((later) => later.step === 'uncle');
      const inner = nodeOf(next, next?.pointers.p)?.children[0];
      return [at(next, 'g'), at(frame, 'z'), labelOf(next, inner), at(next, 'u')];
    },
    explain: ({ rest }) => {
      const next = rest.find((later) => later.step === 'uncle');
      return `The uncle ${at(next, 'u')} is black, so this takes a rotation. ${at(next, 'z')} is on the outside, so a single one at ${at(next, 'g')} is enough, and it lifts ${at(next, 'p')} to the root.`;
    },
  },
  {
    kind: 'concept',
    id: 'why-red',
    prompt: 'Why does a new node start out red rather than black?',
    answer: 'A black one would add a black node to some paths only',
    wrong: ['A red one never breaks any of the rules', 'A red one is found faster by a search', 'A black one could not have children later on'],
    explain: 'Every path from the root down to an empty place must hold the same number of black nodes, and a new black leaf always breaks that below the root. A red one can only clash with a red parent, which is easier to repair.',
  },
  {
    kind: 'concept',
    id: 'longest-path',
    prompt: 'Take all the paths from the root down to an empty place. How long can the longest be, compared with the shortest?',
    answer: 'At most twice as long',
    wrong: ['At most one node longer', 'Always exactly as long', 'Up to n times as long'],
    explain: 'All paths have the same number of black nodes, and no two reds follow each other, so reds can at most double a path. That keeps the height, and with it search and insert, at O(log n).',
  },
];
