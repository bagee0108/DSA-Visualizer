/**
 * Quizzes: five multiple-choice questions a level, four options each, one of
 * them right. A question is about a real frame (`frame`), and then its answer
 * is worked out from the run, never typed; or about an idea or a cost
 * (`concept`), written by hand. A level's quiz lives in
 * `src/algorithms/<family>/quizzes/<level id>.ts` and is loaded when opened.
 */

import type { ParamMap } from '../core/define';
import { shuffle } from '../core/random';
import { getAlgorithm } from '../core/registry';
import type { Frame } from '../core/types';

export const QUESTIONS_PER_QUIZ = 5;
export const OPTIONS_PER_QUESTION = 4;

/** What a frame question is worked out from: a run, and where in it the question stands. */
export interface FrameContext {
  readonly frames: readonly Frame[];
  readonly index: number;
  /** The frame on screen. */
  readonly frame: Frame;
  /** Everything after it, which the reader cannot see yet. */
  readonly rest: readonly Frame[];
  /** Another run, for questions that compare two. Throws when the input does not parse. */
  readonly run: (params: ParamMap, algorithm?: string) => readonly Frame[];
}

type FromContext<T> = (context: FrameContext) => T;

export interface FrameQuestion {
  readonly kind: 'frame';
  /** Unique within the level. */
  readonly id: string;
  /** The run, over the algorithm's defaults. Keep it small: it is built when the quiz opens. */
  readonly params: ParamMap;
  /** The registered algorithm to run, when it is not the level's own. */
  readonly algorithm?: string;
  /** The index of the frame to show. */
  readonly at: (frames: readonly Frame[]) => number;
  /** Has to make sense without seeing the canvas: name the values it turns on. */
  readonly prompt: string | FromContext<string>;
  readonly answer: FromContext<string>;
  /** Wrong options, best first. One that equals the answer or an earlier one is dropped, and the first three left are used. */
  readonly wrong: FromContext<readonly string[]>;
  readonly explain: string | FromContext<string>;
}

export interface ConceptQuestion {
  readonly kind: 'concept';
  readonly id: string;
  readonly prompt: string;
  readonly answer: string;
  readonly wrong: readonly [string, string, string];
  readonly explain: string;
}

export type QuizQuestion = FrameQuestion | ConceptQuestion;
export type QuizSpec = readonly [QuizQuestion, QuizQuestion, QuizQuestion, QuizQuestion, QuizQuestion];

/** A question ready to ask: its options in the order they are shown. */
export interface AskedQuestion {
  readonly id: string;
  readonly kind: QuizQuestion['kind'];
  readonly prompt: string;
  readonly options: readonly string[];
  readonly correct: number;
  readonly explain: string;
  /** The run and the frame to show; for a concept, the start of the level's default run. */
  readonly view: { readonly frames: readonly Frame[]; readonly index: number } | null;
}

function framesOf(algorithmId: string, params: ParamMap): readonly Frame[] {
  const algorithm = getAlgorithm(algorithmId);
  if (algorithm === undefined) throw new Error(`No algorithm called ${algorithmId}`);
  const built = algorithm.build({ ...algorithm.defaults, ...params });
  if (!built.ok) throw new Error(`${algorithmId}: ${built.error}`);
  return built.frames;
}

/** Two options that read the same are the same option. */
export function sameOption(a: string, b: string): boolean {
  const plain = (text: string): string => text.replace(/\s+/g, ' ').trim().toLowerCase();
  return plain(a) === plain(b);
}

function pickWrong(answer: string, candidates: readonly string[]): readonly string[] {
  const picked: string[] = [];
  for (const candidate of candidates) {
    if (picked.length === OPTIONS_PER_QUESTION - 1) break;
    if (![answer, ...picked].some((taken) => sameOption(taken, candidate))) picked.push(candidate);
  }
  return picked;
}

export function askQuestion(question: QuizQuestion, levelId: string, rng: () => number): AskedQuestion {
  let prompt: string;
  let answer: string;
  let wrong: readonly string[];
  let explain: string;
  let view: AskedQuestion['view'] = null;
  if (question.kind === 'frame') {
    const own = question.algorithm ?? levelId;
    const frames = framesOf(own, question.params);
    const index = question.at(frames);
    const frame = frames[index];
    if (frame === undefined) throw new Error(`${levelId}/${question.id}: no frame ${index} in a run of ${frames.length}`);
    const context: FrameContext = { frames, index, frame, rest: frames.slice(index + 1), run: (params, algorithm = own) => framesOf(algorithm, params) };
    const text = (from: string | FromContext<string>): string => (typeof from === 'string' ? from : from(context));
    prompt = text(question.prompt);
    answer = question.answer(context);
    wrong = question.wrong(context);
    explain = text(question.explain);
    view = { frames, index };
  } else {
    ({ prompt, answer, wrong, explain } = question);
    if (getAlgorithm(levelId) !== undefined) view = { frames: framesOf(levelId, {}), index: 0 };
  }
  const three = pickWrong(answer, wrong);
  if (three.length < OPTIONS_PER_QUESTION - 1) throw new Error(`${levelId}/${question.id}: only ${three.length} wrong options differ from "${answer}" and each other`);
  const options = shuffle([answer, ...three], rng);
  return { id: question.id, kind: question.kind, prompt, options, correct: options.indexOf(answer), explain, view };
}

/** The whole quiz, in its written order, with each question's options shuffled. */
export function askQuiz(spec: QuizSpec, levelId: string, rng: () => number): readonly AskedQuestion[] {
  return spec.map((question) => askQuestion(question, levelId, rng));
}
