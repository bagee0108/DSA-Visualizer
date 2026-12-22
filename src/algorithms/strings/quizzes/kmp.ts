import type { Frame } from '../../../core/types';
import type { QuizSpec } from '../../../quiz/quiz';

const letters = (frame: Frame | undefined): readonly string[] => (frame?.structure.kind === 'array' ? frame.structure.elements.map((element) => String(element.value)) : []);
const pointer = (frame: Frame | undefined): number => Number(frame?.pointers.i);
/** The pattern character under i: the pattern is laid out from activeFrom. */
const patternAt = (frame: Frame | undefined): number =>
  frame?.structure.kind === 'array' && frame.structure.auxiliary !== undefined ? Number(frame.structure.auxiliary.pointers.j) - frame.structure.auxiliary.activeFrom : NaN;
/** The pattern and its pi values, from the frame that lays it under the text. */
const pattern = (frame: Frame | undefined): readonly { readonly letter: string; readonly pi: number }[] =>
  frame?.structure.kind === 'array' && frame.structure.auxiliary !== undefined
    ? frame.structure.auxiliary.elements.slice(frame.structure.auxiliary.activeFrom, frame.structure.auxiliary.activeTo + 1).map((element) => ({ letter: String(element.value), pi: Number(element.note) }))
    : [];
const spell = (frame: Frame | undefined): string => pattern(frame).map((tile) => tile.letter).join('');
const pair = (text: number, inPattern: number): string => `text[${text}] with pattern[${inPattern}]`;
/** Where the matches of a run start. */
const starts = (frames: readonly Frame[]): readonly number[] => frames.filter((frame) => frame.step === 'whole').map((frame) => pointer(frame) - patternAt(frame));
const list = (numbers: readonly number[]): string => (numbers.length < 2 ? numbers.join() : `${numbers.slice(0, -1).join(', ')} and ${numbers[numbers.length - 1] ?? ''}`);

const BORDER_AT = 4;

export const quiz: QuizSpec = [
  {
    kind: 'frame',
    id: 'border',
    params: { text: 'AABAABAAB', pattern: 'AABAAB' },
    at: (frames) => frames.findIndex((frame) => frame.step === 'pi'),
    prompt: ({ frame }) =>
      `The pattern is "${letters(frame).join('')}". pi[${BORDER_AT}] is the length of the longest proper prefix of "${letters(frame).slice(0, BORDER_AT + 1).join('')}" that is also its suffix. What is it?`,
    answer: ({ rest }) => String(pattern(rest.find((frame) => frame.step === 'j'))[BORDER_AT]?.pi),
    wrong: ({ frame }) => {
      const part = letters(frame).slice(0, BORDER_AT + 1);
      return [1, part.length, 0, part.filter((letter) => letter === part[0]).length].map(String);
    },
    explain: ({ frame, rest }) => {
      const part = letters(frame).slice(0, BORDER_AT + 1).join('');
      const border = pattern(rest.find((each) => each.step === 'j'))[BORDER_AT]?.pi ?? NaN;
      return `"${part}" starts and ends with "${part.slice(0, border)}". Nothing longer works, and the whole string does not count: a proper prefix leaves something out.`;
    },
  },
  {
    kind: 'frame',
    id: 'after-mismatch',
    params: { text: 'ABABABC', pattern: 'ABABC' },
    at: (frames) => frames.findIndex((frame, at) => frame.step === 'compare' && frames[at + 1]?.step === 'slide'),
    prompt: ({ frame }) => {
      const [i, j] = [pointer(frame), patternAt(frame)];
      return `Pattern "${spell(frame)}" has pi = ${pattern(frame).map((tile) => tile.pi).join(', ')}. Its first ${j} characters match, then text[${i}] = '${letters(frame)[i] ?? ''}' differs from pattern[${j}] = '${pattern(frame)[j]?.letter ?? ''}'. What is compared next?`;
    },
    answer: ({ rest }) => {
      const next = rest.find((frame) => frame.step === 'compare');
      return pair(pointer(next), patternAt(next));
    },
    wrong: ({ frame }) => {
      const [i, j] = [pointer(frame), patternAt(frame)];
      return [pair(i, 0), pair(i - j + 1, 0), pair(i + 1, 0), pair(i, j - 1)];
    },
    explain: ({ frame }) => {
      const j = patternAt(frame);
      const keep = pattern(frame)[j - 1]?.pi ?? NaN;
      return `pi[${j - 1}] = ${keep}: the matched "${spell(frame).slice(0, j)}" ends in "${spell(frame).slice(0, keep)}", which is also how the pattern starts. Those ${keep} characters stay matched, and i does not move.`;
    },
  },
  {
    kind: 'frame',
    id: 'overlaps',
    params: { text: 'ABABABA', pattern: 'ABA' },
    at: (frames) => frames.findIndex((frame) => frame.step === 'j'),
    prompt: ({ frame }) => `KMP searches the text "${letters(frame).join('')}" for "${spell(frame)}". Counting positions from 0, where do the matches it reports start?`,
    answer: ({ rest }) => `At ${list(starts(rest))}`,
    wrong: ({ frame, rest }) => {
      const all = starts(rest);
      const length = spell(frame).length;
      const apart = all.reduce<readonly number[]>((kept, start) => (start < (kept[kept.length - 1] ?? -length) + length ? kept : [...kept, start]), []);
      return [apart, all.map((start) => start + length - 1), all.slice(0, 1), all.slice(0, 2)].map((places) => `At ${list(places)}`);
    },
    explain: ({ frame }) => {
      const tiles = pattern(frame);
      const keep = tiles[tiles.length - 1]?.pi ?? NaN;
      return `Matches may overlap. After each one, pi says that the last ${keep === 1 ? 'character' : `${keep} characters`} of "${spell(frame)}" can also start the next match, so the search carries on from there.`;
    },
  },
  {
    kind: 'concept',
    id: 'never-back',
    prompt: 'After a mismatch, why does i never have to move back in the text?',
    answer: 'The matched characters are known, and pi says how many still fit',
    wrong: ['No match can start before the place of the mismatch', 'The pattern has no repeated characters once pi is built', 'The skipped characters are checked again at the very end'],
    explain: 'The text just before i equals the start of the pattern, so reading it again would tell nothing new. A match may well start before i, and the border that stays lined up covers it.',
  },
  {
    kind: 'concept',
    id: 'worst-case',
    prompt: 'The text has 1,000 characters and the pattern has 100. With pi already built, roughly how many comparisons can the search need at worst?',
    answer: 'About 2,000',
    wrong: ['About 1,000', 'About 10,000', 'About 100,000'],
    explain: 'Every comparison either moves i forward or slides the pattern to the right, and each can happen at most 1,000 times. Starting over at every position is what could cost about 100,000.',
  },
];
