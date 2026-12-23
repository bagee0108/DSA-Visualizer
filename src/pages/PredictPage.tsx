/**
 * A level's Predict page: its run, paused before up to six key moments, each
 * asking what happens next. The answer is picked on the drawing. Nothing is
 * scored beyond the page, and nothing is saved.
 */

import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode, type RefObject } from 'react';

import { Button, ButtonLink } from '../components/ui';
import type { ParamMap, RegisteredAlgorithm } from '../core/define';
import { randomSeed } from '../core/random';
import { getAlgorithm } from '../core/registry';
import type { EntityId, Frame, Strip } from '../core/types';
import { usePrefersReducedMotion } from '../hooks/useMotion';
import { usePageMeta } from '../hooks/usePageMeta';
import { useChunkedBuild } from '../playback/useChunkedBuild';
import { hasPredict, loadPredict } from '../predict/load';
import { newRun, pickMoments, type PredictQuestion, type PredictSpec } from '../predict/predict';
import { PredictCanvas, type TargetMark } from '../predict/PredictCanvas';
import { hasQuiz } from '../quiz/load';
import { stripsOf } from '../renderers';
import { useRouter } from '../router/router';
import { LevelHeader, paramsToSearch, searchToParams } from './VisualizePage';

/** Buttons here are at least 44 px high, as the targets on the drawing are. */
const TALL = 'min-h-11';
/** The stretch between two questions plays in about this long, however many frames it has. */
const STRETCH_MS = 1600;
const MAX_SHOWN = 24;
const MAX_FRAME_MS = 260;

export function PredictPage({ levelId }: { levelId: string }): ReactNode {
  const algorithm = getAlgorithm(levelId);
  if (algorithm === undefined || !hasPredict(levelId)) return <NothingToPredict id={levelId} name={algorithm?.meta.name} />;
  return <LevelPredict key={levelId} algorithm={algorithm} />;
}

function NothingToPredict({ id, name }: { id: string; name: string | undefined }): ReactNode {
  usePageMeta('Nothing to predict - Treewidth', { canonical: false });
  return (
    <div className="flex h-full flex-col items-center justify-center gap-3 p-6 text-center">
      <h1 className="text-title font-semibold text-fg">There is no Predict page for {name ?? `"${id}"`}</h1>
      <ButtonLink to={name === undefined ? '/' : `/visualize/${id}`} variant="secondary">
        {name === undefined ? 'Back to the path' : 'Watch the level'}
      </ButtonLink>
    </div>
  );
}

type Loaded = { readonly state: 'loading' | 'failed' } | { readonly state: 'ready'; readonly spec: PredictSpec };

function LevelPredict({ algorithm }: { algorithm: RegisteredAlgorithm }): ReactNode {
  const { meta } = algorithm;
  usePageMeta(`Predict ${meta.name} - Treewidth`);
  const { search } = useRouter();
  const [loads, setLoads] = useState(0);
  const [loaded, setLoaded] = useState<Loaded>({ state: 'loading' });

  useEffect(() => {
    let left = false;
    setLoaded({ state: 'loading' });
    loadPredict(meta.id).then(
      (spec) => {
        if (!left) setLoaded({ state: 'ready', spec });
      },
      () => {
        if (!left) setLoaded({ state: 'failed' });
      },
    );
    return () => {
      left = true;
    };
  }, [meta.id, loads]);

  // A link's run, or the level's own small one. Watch opens on whichever it is.
  const params = useMemo<ParamMap | null>(
    () => (search !== '' ? searchToParams(search) : loaded.state === 'ready' ? loaded.spec.start : null),
    [search, loaded],
  );
  const watched = params === null ? '' : paramsToSearch(params, algorithm.defaults);
  const scroller = useRef<HTMLDivElement | null>(null);

  return (
    <div className="flex h-full min-h-0 flex-col">
      <LevelHeader id={meta.id} name={meta.name} blurb={meta.blurb} folder={meta.category} what="input" shareable mode="predict" run={watched} />
      <div ref={scroller} className="min-h-0 flex-1 overflow-y-auto">
        <div className="mx-auto max-w-3xl px-4 pt-4 pb-10 sm:px-6">
          {loaded.state === 'ready' && params !== null ? (
            <Run algorithm={algorithm} spec={loaded.spec} params={params} watched={watched} scroller={scroller} />
          ) : loaded.state === 'failed' ? (
            <div role="status" className="space-y-3 text-ui text-fg-dim">
              <p>The questions did not load.</p>
              <Button className={TALL} onClick={() => setLoads((was) => was + 1)}>
                Load again
              </Button>
            </div>
          ) : (
            <p role="status" className="text-ui text-fg-dim">
              Loading the questions.
            </p>
          )}
        </div>
      </div>
    </div>
  );
}

interface RunProps {
  readonly algorithm: RegisteredAlgorithm;
  readonly spec: PredictSpec;
  readonly params: ParamMap;
  /** The query that opens this run on the Watch page. */
  readonly watched: string;
  readonly scroller: RefObject<HTMLElement | null>;
}

function Run({ algorithm, spec, params, watched, scroller }: RunProps): ReactNode {
  const { navigate } = useRouter();
  const { frames, error, building } = useChunkedBuild(algorithm, params);
  const questions = useMemo(() => (frames.length === 0 ? [] : pickMoments(spec.questions(frames, { ...algorithm.defaults, ...params }))), [algorithm, spec, frames, params]);
  const [round, setRound] = useState(0);
  // Set once the reader has pressed something here, so opening the page does not take the focus.
  const [moved, setMoved] = useState(false);

  const again = useCallback(() => {
    setMoved(true);
    setRound((was) => was + 1);
  }, []);
  const another = useCallback(() => {
    setMoved(true);
    navigate(`/visualize/${algorithm.meta.id}/predict${paramsToSearch(newRun(spec, algorithm, randomSeed()), algorithm.defaults)}`);
  }, [algorithm, navigate, spec]);

  if (building) {
    return (
      <p role="status" className="text-ui text-fg-dim">
        Building the run.
      </p>
    );
  }
  if (error !== null || questions.length === 0) {
    return (
      <div role="status" className="space-y-3 text-ui text-fg-dim">
        <p>{error !== null ? `Could not run this input. ${error}` : 'This run has no moment with one clear answer to predict.'}</p>
        <Button className={TALL} onClick={another}>
          New run
        </Button>
      </div>
    );
  }
  return (
    <Questions
      key={`${watched} ${round}`}
      algorithm={algorithm}
      spec={spec}
      frames={frames}
      questions={questions}
      watched={watched}
      focusFirst={moved}
      scroller={scroller}
      onAgain={again}
      onAnother={another}
    />
  );
}

/** How a question went. Only `first` counts. */
type Outcome = 'first' | 'later' | 'shown' | 'missed';

const OUTCOME: Record<Outcome, string> = { first: 'first try', later: 'later try', shown: 'shown', missed: 'not found' };

type Stage = 'running' | 'open' | 'wrong' | 'right' | 'shown';

interface QuestionsProps {
  readonly algorithm: RegisteredAlgorithm;
  readonly spec: PredictSpec;
  readonly frames: readonly Frame[];
  readonly questions: readonly PredictQuestion[];
  readonly watched: string;
  readonly focusFirst: boolean;
  readonly scroller: RefObject<HTMLElement | null>;
  readonly onAgain: () => void;
  readonly onAnother: () => void;
}

function Questions({ algorithm, spec, frames, questions, watched, focusFirst, scroller, onAgain, onAnother }: QuestionsProps): ReactNode {
  const reduced = usePrefersReducedMotion();
  const [at, setAt] = useState(0);
  const [index, setIndex] = useState(0);
  const [stage, setStage] = useState<Stage>('running');
  const [tried, setTried] = useState<readonly EntityId[]>([]);
  const [outcomes, setOutcomes] = useState<readonly Outcome[]>([]);
  const [stretch, setStretch] = useState(0);
  const question = questions[at];
  const target = question?.index;

  // Play up to the next question: every frame of a short stretch, evenly spaced ones of a long one.
  const shown = Math.min(MAX_SHOWN, Math.max(1, (target ?? 0) - stretch));
  const frameMs = Math.min(MAX_FRAME_MS, STRETCH_MS / shown);
  useEffect(() => {
    if (stage !== 'running' || target === undefined) return;
    if (reduced || index >= target) {
      setIndex(target);
      setStage('open');
      return;
    }
    const step = Math.max(1, Math.ceil((target - stretch) / MAX_SHOWN));
    const timer = window.setTimeout(() => setIndex(Math.min(target, index + step)), frameMs);
    return () => window.clearTimeout(timer);
  }, [stage, index, target, stretch, frameMs, reduced]);

  const heading = useRef<HTMLHeadingElement | null>(null);
  const running = useRef<HTMLParagraphElement | null>(null);
  const forward = useRef<HTMLButtonElement | null>(null);
  const canvas = useRef<HTMLDivElement | null>(null);

  // Whatever was focused goes away with each stage: carry the focus to what replaces it.
  useEffect(() => {
    if (stage === 'running') {
      if (at === 0 && !focusFirst) return;
      scroller.current?.scrollTo(0, 0);
      running.current?.focus({ preventScroll: true });
    } else if (stage === 'open') {
      const last = tried[tried.length - 1];
      if (last !== undefined) canvas.current?.querySelector<HTMLElement>(`[data-target="${last}"]`)?.focus();
      else if (at > 0 || focusFirst) heading.current?.focus({ preventScroll: true });
    } else forward.current?.focus();
    // Only a change of stage or question moves the focus.
  }, [stage, at]);

  if (question === undefined) {
    return <Result algorithm={algorithm} questions={questions} outcomes={outcomes} watched={watched} scroller={scroller} onAgain={onAgain} onAnother={onAnother} />;
  }

  const pick = (id: EntityId): void => {
    if (id === question.answer) {
      setStage('right');
      return;
    }
    setTried((was) => (was.includes(id) ? [...was.filter((other) => other !== id), id] : [...was, id]));
    setStage('wrong');
  };

  const keepGoing = (): void => {
    setOutcomes([...outcomes, stage === 'shown' ? 'shown' : stage === 'wrong' ? 'missed' : tried.length === 0 ? 'first' : 'later']);
    setTried([]);
    setStretch(question.index);
    setAt(at + 1);
    setStage('running');
  };

  const answered = stage !== 'running' && stage !== 'open';
  const found = stage === 'right' || stage === 'shown';
  const marks = new Map<EntityId, TargetMark>(tried.map((id) => [id, 'wrong']));
  if (found) marks.set(question.answer, 'right');
  const frame = stage === 'running' ? frames[index] : question.frame;
  const last = tried[tried.length - 1];
  const strips = stripsOf(frame ?? null);

  return (
    <div>
      <p className="font-mono text-micro tabular-nums text-fg-mute">
        question {at + 1} of {questions.length}
      </p>
      {stage === 'running' ? (
        <>
          <p ref={running} tabIndex={-1} className="mt-1 text-title leading-snug font-semibold text-fg-dim outline-none">
            Running to question {at + 1}
          </p>
          <p className="mt-0.5 text-meta text-fg-dim">The run pauses there.</p>
        </>
      ) : (
        <>
          <h2 id="predict-question" ref={heading} tabIndex={-1} aria-describedby="predict-hint" className="mt-1 text-title leading-snug font-semibold text-fg outline-none">
            {question.prompt}
          </h2>
          <p id="predict-hint" className="mt-0.5 text-meta text-fg-dim">
            Pick it on the drawing. {question.hint}
          </p>
        </>
      )}

      <div ref={canvas} className="mt-2">
        {frame !== undefined && (
          <PredictCanvas
            frame={frame}
            animate={stage === 'running' && !reduced && frameMs >= 60}
            durationMs={frameMs}
            targets={stage === 'running' ? NO_TARGETS : question.targets}
            marks={marks}
            open={stage === 'open'}
            labelledBy="predict-question"
            onPick={pick}
          />
        )}
      </div>

      <div role="status">
        {answered && (
          <p className="mt-3 text-ui text-fg-dim">
            <strong className="font-semibold text-fg">{stage === 'right' ? 'Right.' : stage === 'shown' ? `The answer is ${question.said}.` : 'Not yet.'}</strong>{' '}
            {found ? question.explain : last !== undefined ? question.whyNot(last) : ''}
          </p>
        )}
      </div>

      <div className="mt-3 flex flex-wrap gap-2">
        {stage === 'wrong' && (
          <Button ref={forward} variant="primary" size="lg" className={TALL} onClick={() => setStage('open')}>
            Try again
          </Button>
        )}
        {answered && (
          <Button ref={found ? forward : undefined} variant={found ? 'primary' : 'secondary'} size="lg" className={TALL} onClick={keepGoing}>
            {at + 1 === questions.length ? 'See the result' : 'Keep going'}
          </Button>
        )}
        {!found && (
          <Button variant={answered ? 'ghost' : 'secondary'} size="lg" className={TALL} disabled={stage === 'running'} onClick={() => setStage('shown')}>
            Show me
          </Button>
        )}
      </div>

      {strips.length > 0 && (
        <div className="mt-3 space-y-2 border-t border-line pt-3">
          {strips.map((strip) => (
            <StripList key={strip.label} strip={strip} hidden={strip.label === spec.hides && !answered && tried.length === 0} />
          ))}
        </div>
      )}
    </div>
  );
}

const NO_TARGETS: PredictQuestion['targets'] = [];

const ORDER: Record<Strip['kind'], string> = { queue: 'front first', stack: 'top last', pq: 'smallest in front', output: 'in order' };

/** A queue or an output as text that wraps, which a phone can show at full size. */
function StripList({ strip, hidden }: { strip: Strip; hidden: boolean }): ReactNode {
  const id = `predict-strip-${strip.kind}`;
  return (
    <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
      <p id={id} className="w-28 shrink-0 font-mono text-micro text-fg-dim">
        {strip.label}
        <span className="block text-fg-mute">{ORDER[strip.kind]}</span>
      </p>
      {hidden ? (
        <p className="text-meta text-fg-mute">Hidden until you answer</p>
      ) : strip.items.length === 0 ? (
        <p className="text-meta text-fg-mute">Empty</p>
      ) : (
        <ol aria-labelledby={id} className="flex min-w-0 flex-1 flex-wrap gap-1">
          {strip.items.map((item) => (
            <li key={item.id} className="rounded-xs border border-line bg-raised px-1.5 py-0.5 font-mono text-meta text-fg">
              {item.label}
            </li>
          ))}
        </ol>
      )}
    </div>
  );
}

interface ResultProps {
  readonly algorithm: RegisteredAlgorithm;
  readonly questions: readonly PredictQuestion[];
  readonly outcomes: readonly Outcome[];
  readonly watched: string;
  readonly scroller: RefObject<HTMLElement | null>;
  readonly onAgain: () => void;
  readonly onAnother: () => void;
}

function Result({ algorithm, questions, outcomes, watched, scroller, onAgain, onAnother }: ResultProps): ReactNode {
  const heading = useRef<HTMLHeadingElement | null>(null);
  useEffect(() => {
    scroller.current?.scrollTo(0, 0);
    heading.current?.focus();
  }, [scroller]);
  const { id } = algorithm.meta;

  return (
    <section aria-labelledby="predict-result">
      <h2 id="predict-result" ref={heading} tabIndex={-1} className="font-display text-section font-bold text-fg outline-none">
        {outcomes.filter((outcome) => outcome === 'first').length} of {questions.length} right on the first try
      </h2>
      <p className="mt-2 text-ui text-fg-dim">This is practice: it earns no stars and nothing is saved.</p>
      <ol className="mt-5 divide-y divide-line border-y border-line">
        {questions.map((question, index) => {
          const outcome = outcomes[index] ?? 'missed';
          return (
            <li key={question.index} className="flex items-baseline gap-3 py-2 text-meta text-fg-dim">
              <span className={`w-16 shrink-0 font-mono text-micro ${outcome === 'first' ? 'text-fg' : 'text-fg-mute'}`}>{OUTCOME[outcome]}</span>
              <span className="min-w-0">
                {question.prompt} <span className="text-fg">{`${question.said.charAt(0).toUpperCase()}${question.said.slice(1)}.`}</span>
              </span>
            </li>
          );
        })}
      </ol>
      <div className="mt-5 flex flex-wrap gap-2">
        <Button variant="primary" size="lg" className={TALL} onClick={onAnother}>
          New run
        </Button>
        <Button size="lg" className={TALL} onClick={onAgain}>
          Same run again
        </Button>
        <ButtonLink to={`/visualize/${id}${watched}`} variant="ghost" size="lg" className={TALL}>
          Watch this run
        </ButtonLink>
        {hasQuiz(id) && (
          <ButtonLink to={`/visualize/${id}/quiz`} variant="ghost" size="lg" className={TALL}>
            Take the quiz
          </ButtonLink>
        )}
      </div>
    </section>
  );
}
