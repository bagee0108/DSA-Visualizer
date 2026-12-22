import type { Frame } from '../../../core/types';
import type { QuizSpec } from '../../../quiz/quiz';

const MISSING = 'cow';
const PREFIX = 'car';
const SEARCHED = 'cat, card, dog, car, cart';
const STORED = 'to, tea, ten, in, inn';

const words = (list: string): readonly string[] => list.split(', ');
const matches = (frames: readonly Frame[]): readonly string[] => {
  const done = frames.filter((frame) => frame.step === 'searchCollect').at(-1);
  return done?.structure.kind === 'tree' ? (done.structure.strips.find((strip) => strip.label === 'matches')?.items.map((item) => item.label) ?? []) : [];
};
/** One node per letter: the root holds none. */
const letterNodes = (frame: Frame | undefined): number => (frame?.structure.kind === 'tree' ? frame.structure.nodes.length - 1 : Number.NaN);
const searching = (frames: readonly Frame[]): number => frames.findIndex((frame) => frame.step === 'searchEnter');
/** How many letters a search looks up: those it found and the one it did not. */
const lookedUp = (frames: readonly Frame[]): number => frames.filter((frame) => frame.step === 'searchStep' || frame.step === 'searchMiss').length;
const letters = (text: string): string => [...text].join(', ');

export const quiz: QuizSpec = [
  {
    kind: 'frame',
    id: 'search-miss',
    params: { input: 'car, cart, dog', ops: `search ${MISSING}` },
    at: searching,
    prompt: `The trie holds the words car, cart and dog. A search for the prefix "${MISSING}" starts at the root. Which letters does it look for before it stops?`,
    answer: ({ rest }) => letters(MISSING.slice(0, lookedUp(rest))),
    wrong: ({ rest }) => [letters(MISSING), letters(MISSING.slice(0, lookedUp(rest) - 1)), letters('car')],
    explain: ({ rest }) => `${MISSING[0] ?? ''} is there, but no "${MISSING[lookedUp(rest) - 1] ?? ''}" comes after it. No stored word can start with "${MISSING}", so the search stops without looking for the rest.`,
  },
  {
    kind: 'frame',
    id: 'prefix-matches',
    params: { input: SEARCHED, ops: `search ${PREFIX}` },
    at: searching,
    prompt: `The trie holds ${SEARCHED}. What does a search for the prefix "${PREFIX}" return?`,
    answer: ({ rest }) => matches(rest).join(', '),
    wrong: ({ rest, run }) => [
      matches(rest).filter((word) => word !== PREFIX).join(', '),
      matches(run({ input: SEARCHED, ops: `search ${PREFIX.slice(0, -1)}` })).join(', '),
      PREFIX,
    ],
    explain: ({ rest }) => `The walk ends at the node for "${PREFIX}", and every word at or below it is a match: ${matches(rest).join(', ')}. "${PREFIX}" is a stored word itself, so it counts too.`,
  },
  {
    kind: 'frame',
    id: 'shared-nodes',
    params: { input: STORED, ops: '' },
    at: (frames) => frames.findIndex((frame) => frame.step === 'insertEnter'),
    prompt: `The words ${STORED} go into an empty trie. How many nodes does it have in the end, not counting the root?`,
    answer: ({ frames }) => String(letterNodes(frames.at(-1))),
    wrong: () => [words(STORED).join('').length, new Set(words(STORED).join('')).size, words(STORED).length].map(String),
    explain: ({ frames }) => {
      const shared = frames.filter((frame) => frame.step === 'insertStep').length;
      return `The words have ${words(STORED).join('').length} letters, but ${shared} of them follow a node that is already there. Only a shared beginning is shared: the same letter in another place gets a node of its own.`;
    },
  },
  {
    kind: 'concept',
    id: 'terminal-mark',
    prompt: 'The words card and care are in a trie, so the path c, a, r exists. How does the trie know whether car was stored as a word?',
    answer: 'The node at the end of the path is marked',
    wrong: ['The node at the end of the path has no children', 'The path is at least three letters long', 'The path has a second copy for the word car'],
    explain: 'Inserting a word marks its last node. Having children says nothing: car can be a word although card and care go on below it.',
  },
  {
    kind: 'concept',
    id: 'prefix-cost',
    prompt: 'A trie grows from 1,000 words to 1,000,000. What happens to the number of steps needed to walk down the prefix "app"?',
    answer: 'It does not change',
    wrong: ['It doubles', 'It goes up by about 10', 'It grows about 1,000 times'],
    explain: 'The walk takes one step per letter, so at most three, however many words there are. Only listing the matches below it can take longer.',
  },
];
