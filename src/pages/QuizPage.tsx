/**
 * A level's quiz: five questions, one at a time. A question about a run shows
 * the frame it is about, drawn by the level's own renderer. Nothing here
 * touches playback, and only a finished quiz is recorded.
 */

import { useCallback, useEffect, useRef, useState, type FormEvent, type ReactNode, type RefObject } from 'react';

import { MAX_STARS, recordResult, starsFor, useBest } from '../progress/progress';
import { ProgressStars } from '../components/level';
import { Button, buttonClass, ButtonLink } from '../components/ui';
import { randomSeed, makeRng } from '../core/random';
import { levelFor, neighbour, type Level } from '../core/levels';
import { usePageMeta } from '../hooks/usePageMeta';
import { hasQuiz, loadQuiz } from '../quiz/load';
import { askQuiz, type AskedQuestion } from '../quiz/quiz';
import { StructureCanvas } from '../renderers';
import { getAlgorithm } from '../core/registry';
import { LevelHeader } from './VisualizePage';

export function QuizPage({ levelId }: { levelId: string }): ReactNode {
  const level = levelFor(levelId);
  if (level === undefined || !hasQuiz(levelId)) return <NoQuiz id={levelId} level={level} />;
  return <LevelQuiz key={levelId} level={level} />;
}

function NoQuiz({ id, level }: { id: string; level: Level | undefined }): ReactNode {
  usePageMeta('No quiz - Treewidth', { canonical: false });
  return (
    <div className="flex h-full flex-col items-center justify-center gap-3 p-6 text-center">
      <h1 className="text-title font-semibold text-fg">There is no quiz for {level?.name ?? `"${id}"`}</h1>
      <ButtonLink to={level === undefined ? '/' : `/visualize/${level.id}`} variant="secondary">
        {level === undefined ? 'Back to the path' : 'Watch the level'}
      </ButtonLink>
    </div>
  );
}

type Loaded = { readonly state: 'loading' | 'failed' } | { readonly state: 'ready'; readonly questions: readonly AskedQuestion[] };

function LevelQuiz({ level }: { level: Level }): ReactNode {
  usePageMeta(`${level.name} quiz - Treewidth`);
  const [attempt, setAttempt] = useState(0);
  const [loaded, setLoaded] = useState<Loaded>({ state: 'loading' });

  useEffect(() => {
    let left = false;
    setLoaded({ state: 'loading' });
    loadQuiz(level.id)
      .then((spec) => askQuiz(spec, level.id, makeRng(randomSeed())))
      .then(
        (questions) => {
          if (!left) setLoaded({ state: 'ready', questions });
        },
        () => {
          if (!left) setLoaded({ state: 'failed' });
        },
      );
    return () => {
      left = true;
    };
  }, [level.id, attempt]);

  const scroller = useRef<HTMLDivElement | null>(null);
  const again = useCallback(() => setAttempt((was) => was + 1), []);

  return (
    <div className="flex h-full min-h-0 flex-col">
      <LevelHeader id={level.id} name={level.name} blurb={getAlgorithm(level.id)?.meta.blurb ?? ''} folder={level.lane} what="input" shareable mode="quiz" />
      <div ref={scroller} className="min-h-0 flex-1 overflow-y-auto">
        <div className="mx-auto max-w-3xl px-4 pt-5 pb-10 sm:px-6">
          {loaded.state === 'ready' ? (
            <Questions key={attempt} level={level} questions={loaded.questions} scroller={scroller} onAgain={again} />
          ) : (
            <div role="status" className="space-y-3 text-ui text-fg-dim">
              {loaded.state === 'loading' ? (
                <p>Loading the quiz.</p>
              ) : (
                <>
                  <p>The quiz did not load.</p>
                  <Button onClick={again}>Try again</Button>
                </>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function Questions({ level, questions, scroller, onAgain }: { level: Level; questions: readonly AskedQuestion[]; scroller: RefObject<HTMLElement | null>; onAgain: () => void }): ReactNode {
  const [at, setAt] = useState(0);
  /** What was picked for each question checked so far. */
  const [picks, setPicks] = useState<readonly number[]>([]);
  const question = questions[at];

  const check = (pick: number): void => {
    const next = [...picks, pick];
    setPicks(next);
    // Recorded with the last answer, so leaving before the result page loses nothing.
    if (next.length === questions.length) recordResult(level.id, countRight(questions, next));
  };

  if (question === undefined) return <Result level={level} questions={questions} picks={picks} scroller={scroller} onAgain={onAgain} />;
  return (
    <Question
      key={question.id}
      question={question}
      number={at + 1}
      total={questions.length}
      picked={picks[at]}
      focusOnShow={at > 0}
      scroller={scroller}
      onCheck={check}
      onNext={() => setAt(at + 1)}
    />
  );
}

function countRight(questions: readonly AskedQuestion[], picks: readonly number[]): number {
  return questions.filter((question, index) => picks[index] === question.correct).length;
}

/**
 * Moves focus to a heading that has just replaced what was focused, so the
 * keyboard and a screen reader carry on from there. The page starts from its
 * top first: focus alone scrolls no further than the heading, which left the
 * picture above it cut off on a phone.
 */
function useFocusOnShow(wanted: boolean, scroller: RefObject<HTMLElement | null>): RefObject<HTMLHeadingElement | null> {
  const heading = useRef<HTMLHeadingElement | null>(null);
  useEffect(() => {
    if (!wanted) return;
    scroller.current?.scrollTo(0, 0);
    heading.current?.focus();
  }, [wanted, scroller]);
  return heading;
}

interface QuestionProps {
  readonly question: AskedQuestion;
  readonly number: number;
  readonly total: number;
  /** The option that was checked, or undefined while the question is open. */
  readonly picked: number | undefined;
  readonly focusOnShow: boolean;
  readonly scroller: RefObject<HTMLElement | null>;
  readonly onCheck: (pick: number) => void;
  readonly onNext: () => void;
}

function Question({ question, number, total, picked, focusOnShow, scroller, onCheck, onNext }: QuestionProps): ReactNode {
  const [choice, setChoice] = useState<number | null>(null);
  const heading = useFocusOnShow(focusOnShow, scroller);
  const button = useRef<HTMLButtonElement | null>(null);
  const checked = picked !== undefined;
  const right = picked === question.correct;
  const frame = question.view?.frames[question.view.index];

  // Enter on an option checks it, and the options are then disabled: keep the focus on the way forward.
  useEffect(() => {
    if (checked) button.current?.focus();
  }, [checked]);

  const submit = (event: FormEvent): void => {
    event.preventDefault();
    if (checked) onNext();
    else if (choice !== null) onCheck(choice);
  };

  return (
    <form onSubmit={submit}>
      <p className="font-mono text-micro tabular-nums text-fg-mute">
        question {number} of {total}
      </p>
      {question.view !== null && frame !== undefined && (
        <div className="mt-2 h-56 rounded-sm border border-line bg-ground p-1 sm:h-72" aria-hidden="true">
          <StructureCanvas frame={frame} frames={question.view.frames} animate={false} durationMs={0} />
        </div>
      )}
      <h2 id="quiz-question" ref={heading} tabIndex={-1} className="mt-3 text-title leading-snug font-semibold text-fg outline-none">
        {question.prompt}
      </h2>
      <div role="radiogroup" aria-labelledby="quiz-question" className="mt-3 grid gap-2">
        {question.options.map((option, index) => (
          <Option
            key={option}
            text={option}
            selected={(picked ?? choice) === index}
            mark={!checked ? null : index === question.correct ? 'right' : index === picked ? 'wrong' : null}
            disabled={checked}
            onSelect={() => setChoice(index)}
          />
        ))}
      </div>
      <div role="status" className="mt-3">
        {checked && (
          <p className="text-ui text-fg-dim">
            <strong className="font-semibold text-fg">{right ? 'Correct.' : `Not this time. The answer is: ${question.options[question.correct] ?? ''}.`}</strong>{' '}
            {question.explain}
          </p>
        )}
      </div>
      <button ref={button} type="submit" disabled={!checked && choice === null} className={`mt-4 ${buttonClass('primary', 'lg')}`}>
        {!checked ? 'Check answer' : number === total ? 'See the result' : 'Next question'}
      </button>
    </form>
  );
}

interface OptionProps {
  readonly text: string;
  readonly selected: boolean;
  readonly mark: 'right' | 'wrong' | null;
  readonly disabled: boolean;
  readonly onSelect: () => void;
}

function Option({ text, selected, mark, disabled, onSelect }: OptionProps): ReactNode {
  const tone =
    mark === 'right'
      ? 'border-fg bg-raised text-fg'
      : mark === 'wrong'
        ? 'border-danger text-fg'
        : selected
          ? 'border-accent-line bg-accent-wash text-fg'
          : disabled
            ? 'border-line text-fg-mute'
            : 'border-edge text-fg hover:border-fg-mute hover:bg-raised';
  return (
    <label
      className={`flex min-h-11 items-center gap-3 rounded-sm border px-3 py-2 text-ui transition-colors ${tone} ${disabled ? '' : 'cursor-pointer'} has-focus-visible:outline has-focus-visible:outline-1 has-focus-visible:outline-offset-2 has-focus-visible:outline-focus`}
    >
      <input type="radio" name="answer" className="sr-only" checked={selected} disabled={disabled} onChange={onSelect} />
      <span className={`grid h-4 w-4 shrink-0 place-items-center rounded-full border ${selected ? 'border-fg' : 'border-fg-mute'}`} aria-hidden="true">
        {selected && <span className="h-2 w-2 rounded-full bg-fg" />}
      </span>
      <span className="min-w-0 flex-1 break-words">{text}</span>
      {mark !== null && (
        <span className={`shrink-0 font-mono text-micro ${mark === 'right' ? 'text-fg' : 'text-danger'}`}>{mark === 'right' ? 'correct answer' : 'your answer'}</span>
      )}
    </label>
  );
}

function Result({ level, questions, picks, scroller, onAgain }: { level: Level; questions: readonly AskedQuestion[]; picks: readonly number[]; scroller: RefObject<HTMLElement | null>; onAgain: () => void }): ReactNode {
  const heading = useFocusOnShow(true, scroller);
  const best = useBest(level.id);
  const right = countRight(questions, picks);
  const stars = starsFor(right);
  const next = neighbour(level, 1);

  return (
    <section aria-labelledby="quiz-result">
      <h2 id="quiz-result" ref={heading} tabIndex={-1} className="font-display text-section font-bold text-fg outline-none">
        {right} of {questions.length} right
      </h2>
      <p className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-ui text-fg-dim">
        <ProgressStars right={right} size="lg" />
        <span>
          {stars === 0 ? 'No stars this time: three right earns the first.' : `${stars} of ${MAX_STARS} stars.`}
          {best !== undefined && best > right ? ` Your best is still ${best} of ${questions.length}.` : ''}
        </span>
      </p>
      <ol className="mt-5 divide-y divide-line border-y border-line">
        {questions.map((question, index) => {
          const good = picks[index] === question.correct;
          return (
            <li key={question.id} className="flex items-baseline gap-3 py-2 text-meta text-fg-dim">
              <span className={`w-12 shrink-0 font-mono text-micro ${good ? 'text-fg' : 'text-danger'}`}>{good ? 'right' : 'wrong'}</span>
              <span className="min-w-0">
                {question.prompt}
                {!good && <span className="block text-fg">Answer: {question.options[question.correct]}</span>}
              </span>
            </li>
          );
        })}
      </ol>
      <div className="mt-5 flex flex-wrap gap-2">
        {next !== undefined && (
          <ButtonLink to={`/visualize/${next.id}`} variant="primary" size="lg">
            Next level: {next.name}
          </ButtonLink>
        )}
        <Button size="lg" onClick={onAgain}>
          Take it again
        </Button>
        <ButtonLink to={`/visualize/${level.id}`} variant="ghost" size="lg">
          Watch the level
        </ButtonLink>
      </div>
    </section>
  );
}
