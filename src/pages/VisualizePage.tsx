/**
 * One visualization screen: canvas, explanation, transport, code, call stack,
 * complexity readout and custom input. The canvas is the product, so every
 * other surface docks around it with a hairline and no gap.
 */

import { useCallback, useEffect, useMemo, useState, type ReactNode } from 'react';

import { CallStackPanel } from '../components/CallStackPanel';
import { ClearanceNotice } from '../components/ClearanceNotice';
import { CodePanel } from '../components/CodePanel';
import { ComplexityPanel } from '../components/ComplexityPanel';
import { ExplanationBar } from '../components/ExplanationBar';
import { FrameAnnouncer } from '../components/FrameAnnouncer';
import { InputPanel } from '../components/InputPanel';
import { Player } from '../components/Player';
import { PrecomputeBar } from '../components/PrecomputeBar';
import { ProgressStars, TierLabel } from '../components/level';
import { GraphEditor } from '../components/GraphEditor';
import { Button, ButtonLink, Chip, chipClass, Kbd } from '../components/ui';
import { editorDrawing, editorGraphFrom, editorParams, type EditorGraph } from '../core/graphEdit';
import { parseEdgeList, POSITIONS_PARAM } from '../core/graphInput';
import { levelFor, neighbour, type Level } from '../core/levels';
import { getAlgorithm } from '../core/registry';
import { usePageMeta } from '../hooks/usePageMeta';
import { readLanguage, saveLanguage } from '../listings/language';
import type { Language } from '../listings/listing';
import { useListing } from '../listings/useListing';
import type { ParamMap, RegisteredAlgorithm } from '../core/define';
import { ZERO_COUNTERS } from '../core/types';
import { PlaybackProvider, usePlayback } from '../playback/PlaybackProvider';
import { useChunkedBuild } from '../playback/useChunkedBuild';
import { StripsPanel, stripsOf, StructureCanvas } from '../renderers';
import { PanelLayout } from './PanelLayout';
import { useBest } from '../progress/progress';
import { hasPredict } from '../predict/load';
import { hasQuiz } from '../quiz/load';
import { Link, useRouter } from '../router/router';
import { CATEGORY_LABEL } from '../catalog';

/**
 * Longest query string that is written into the URL. Past it the run is held
 * in memory and marked not shareable; see CONTRIBUTING "Graphs".
 */
export const MAX_QUERY_LENGTH = 4000;

export function searchToParams(search: string): ParamMap {
  const params: Record<string, string> = {};
  for (const [key, value] of new URLSearchParams(search)) params[key] = value;
  return params;
}

/** Params a run may carry that never go in the URL: hand-placed node positions, so a link shares topology only. */
const LOCAL_PARAMS: ReadonlySet<string> = new Set([POSITIONS_PARAM]);

export function paramsToSearch(params: ParamMap, defaults: ParamMap): string {
  const query = new URLSearchParams();
  for (const [key, value] of Object.entries(params)) {
    if (value === defaults[key] || LOCAL_PARAMS.has(key)) continue;
    query.set(key, value);
  }
  const text = query.toString().replace(/%2C/g, ',').replace(/%3A/g, ':').replace(/%2F/g, '/');
  return text.length > 0 ? `?${text}` : '';
}

export interface VisualizePageProps {
  readonly algorithmId: string;
}

export function VisualizePage({ algorithmId }: VisualizePageProps): ReactNode {
  const algorithm = getAlgorithm(algorithmId);

  if (algorithm === undefined) return <UnknownAlgorithm id={algorithmId} />;

  return <AlgorithmView algorithm={algorithm} />;
}

function UnknownAlgorithm({ id }: { id: string }): ReactNode {
  usePageMeta(`Not found: ${id} - Treewidth`, { canonical: false });
  return (
    <div className="flex h-full flex-col items-center justify-center gap-3 p-6 text-center">
      <h1 className="text-title font-semibold text-fg">No algorithm registered as &quot;{id}&quot;</h1>
      <p className="max-w-md text-meta text-fg-dim">
        It is probably still being built. The path on the home page marks every level that is coming.
      </p>
      <ButtonLink to="/" variant="secondary">
        Back to the path
      </ButtonLink>
    </div>
  );
}

/** A graph being edited: where it started, the params the run was built from, and the band it is drawn in. */
interface EditSession {
  readonly initial: EditorGraph;
  readonly frozen: ParamMap;
  readonly strips: number;
}

function AlgorithmView({ algorithm }: { algorithm: RegisteredAlgorithm }): ReactNode {
  const { search, navigate } = useRouter();

  // Params too long for the URL live here instead; any navigation drops them.
  const [unshareable, setUnshareable] = useState<ParamMap | null>(null);
  useEffect(() => setUnshareable(null), [search, algorithm]);

  // Params that ride along with one URL but are never written into it (hand-placed positions).
  const [local, setLocal] = useState<{ readonly search: string; readonly params: ParamMap } | null>(null);

  const params = useMemo(
    () => unshareable ?? { ...searchToParams(search), ...(local !== null && local.search === search ? local.params : {}) },
    [search, unshareable, local],
  );
  const merged = useMemo<ParamMap>(() => ({ ...algorithm.defaults, ...params }), [algorithm, params]);

  // While the graph is edited the run stays as it was built; leaving builds it again from the edited params.
  const [session, setSession] = useState<EditSession | null>(null);
  const [edited, setEdited] = useState<EditorGraph | null>(null);
  useEffect(() => {
    setSession(null);
    setEdited(null);
    setLocal(null);
  }, [algorithm]);

  const { frames, error, building, progress } = useChunkedBuild(algorithm, session?.frozen ?? params);

  usePageMeta(`${algorithm.meta.name} - Treewidth`);

  /** Writes params as the run's own: into the URL, or held here when too long for one. Positions never go in the URL. */
  const write = useCallback(
    (next: ParamMap, replace: boolean) => {
      const query = paramsToSearch(next, algorithm.defaults);
      if (query.length > MAX_QUERY_LENGTH) {
        setUnshareable(next);
        return;
      }
      setUnshareable(null);
      const kept = next[POSITIONS_PARAM];
      setLocal(kept === undefined ? null : { search: query, params: { [POSITIONS_PARAM]: kept } });
      navigate(`/visualize/${algorithm.meta.id}${query}`, { replace });
    },
    [algorithm.defaults, algorithm.meta.id, navigate],
  );

  const onApply = useCallback(
    (next: ParamMap) => {
      setSession(null);
      setEdited(null);
      // Hand-placed positions belong to one graph: they stay only while the edges and their direction do.
      const sameGraph = next.g === merged.g && next.directed === merged.directed;
      const { [POSITIONS_PARAM]: positions, ...rest } = next;
      write(sameGraph && positions !== undefined ? { ...rest, [POSITIONS_PARAM]: positions } : rest, false);
    },
    [merged.g, merged.directed, write],
  );

  const weightedLevel = useMemo(() => {
    const list = parseEdgeList(algorithm.defaults.g ?? '', { directed: true });
    return list.ok && list.value.weighted;
  }, [algorithm]);

  const startEditing = useCallback(
    (strips: number) => {
      const initial = editorGraphFrom(merged, weightedLevel);
      setSession({ initial, frozen: params, strips });
      setEdited(initial);
    },
    [merged, params, weightedLevel],
  );
  const onEdit = useCallback(
    (graph: EditorGraph) => {
      setEdited(graph);
      write({ ...merged, ...editorParams(graph) }, true);
    },
    [merged, write],
  );
  const stopEditing = useCallback(() => {
    setSession(null);
    setEdited(null);
  }, []);

  const editing = useMemo<Editing | null>(
    () => (session === null ? null : { session, graph: edited ?? session.initial, onEdit, onDone: stopEditing }),
    [session, edited, onEdit, stopEditing],
  );

  return (
    <PlaybackProvider frames={frames} building={building} progress={progress} editing={session !== null} phaseJump={algorithm.meta.phaseJump ?? null}>
      <Layout
        algorithm={algorithm}
        error={session === null ? error : null}
        editing={editing}
        onStartEditing={algorithm.meta.structureKind === 'graph' ? startEditing : null}
        header={<AlgorithmHeader algorithm={algorithm} shareable={unshareable === null} run={unshareable === null ? search : ''} />}
        side={
          <>
            <SourceView algorithm={algorithm} />
            <StackView />
            <CountersView algorithm={algorithm} />
            <InputPanel algorithm={algorithm} params={merged} error={session === null ? error : null} onApply={onApply} />
          </>
        }
      />
    </PlaybackProvider>
  );
}

interface Editing {
  readonly session: EditSession;
  readonly graph: EditorGraph;
  readonly onEdit: (graph: EditorGraph) => void;
  readonly onDone: () => void;
}

interface LayoutProps {
  readonly algorithm: RegisteredAlgorithm;
  readonly error: string | null;
  readonly editing: Editing | null;
  /** Graph levels: open the editor, drawn in the band of this many strip rows. */
  readonly onStartEditing: ((strips: number) => void) | null;
  readonly header: ReactNode;
  readonly side: ReactNode;
}

function Layout({ algorithm, error, editing, onStartEditing, header, side }: LayoutProps): ReactNode {
  const { frame } = usePlayback();
  // Whether this level draws strips at all, so the strips toggle only appears where there is something to hide.
  const hasStrips = error === null && stripsOf(frame).length > 0;
  const noticeGraph = useMemo(
    () => (editing === null ? null : { graph: editorDrawing(editing.graph), strips: editing.session.strips }),
    [editing],
  );
  return (
    <PanelLayout
      key={algorithm.meta.id}
      header={header}
      canvas={
        editing !== null ? (
          <GraphEditor initial={editing.session.initial} strips={editing.session.strips} onChange={editing.onEdit} onDone={editing.onDone} />
        ) : (
          <Canvas error={error} onEdit={onStartEditing === null ? null : () => onStartEditing(Math.max(1, stripsOf(frame).length))} />
        )
      }
      strips={<StripsView error={error} />}
      hasStrips={hasStrips}
      commentary={
        <>
          <ClearanceNotice frame={error === null ? frame : null} editing={noticeGraph} />
          <Commentary editing={editing !== null} />
        </>
      }
      transport={(controls) => (
        <>
          <Player />
          <StatusLine controls={controls} />
        </>
      )}
      side={side}
    />
  );
}

function Chevron({ direction }: { direction: -1 | 1 }): ReactNode {
  return (
    <svg viewBox="0 0 12 12" className="h-2.5 w-2.5" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true">
      <path d={direction < 0 ? 'M7.5 2.5 4 6l3.5 3.5' : 'M4.5 2.5 8 6 4.5 9.5'} />
    </svg>
  );
}

function LevelStep({ level, direction }: { level: Level | undefined; direction: -1 | 1 }): ReactNode {
  if (level === undefined) return null;
  return (
    <ButtonLink to={`/visualize/${level.id}`} variant="ghost" size="sm" className="font-mono font-normal">
      <span className="sr-only">{direction < 0 ? 'Previous level: ' : 'Next level: '}{level.name}</span>
      <span aria-hidden="true" className="flex items-center gap-1">
        {direction < 0 && <Chevron direction={-1} />}
        lv {String(level.number).padStart(2, '0')}
        {direction > 0 && <Chevron direction={1} />}
      </span>
    </ButtonLink>
  );
}

function AlgorithmHeader({ algorithm, shareable, run }: { algorithm: RegisteredAlgorithm; shareable: boolean; run: string }): ReactNode {
  return (
    <LevelHeader
      id={algorithm.meta.id}
      name={algorithm.meta.name}
      blurb={algorithm.meta.blurb}
      folder={CATEGORY_LABEL[algorithm.meta.category].toLowerCase()}
      what={algorithm.meta.structureKind === 'graph' ? 'graph' : 'input'}
      shareable={shareable}
      run={run}
    />
  );
}

export interface LevelHeaderProps {
  readonly id: string;
  readonly name: string;
  readonly blurb: string;
  /** The prompt's folder when the page is not a level on the path. */
  readonly folder: string;
  /** What the page runs on, as the not-shareable note names it. */
  readonly what: string;
  readonly shareable: boolean;
  /** Which of the level's pages this is. */
  readonly mode?: LevelMode;
  /** The query of the run on this page, so Watch and Predict open the same one. */
  readonly run?: string;
}

type LevelMode = 'watch' | 'predict' | 'quiz';

/** The level's pages. A chip like every other one-of-many choice, but links, so Back returns to the run. */
function ModeSwitch({ id, mode, run }: { id: string; mode: LevelMode; run: string }): ReactNode {
  return (
    <nav aria-label="Level pages" className="flex items-center gap-0.5">
      <Link to={`/visualize/${id}${run}`} aria-current={mode === 'watch' ? 'page' : undefined} className={chipClass(mode === 'watch')}>
        Watch
      </Link>
      {hasPredict(id) && (
        <Link to={`/visualize/${id}/predict${run}`} aria-current={mode === 'predict' ? 'page' : undefined} className={chipClass(mode === 'predict')}>
          Predict
        </Link>
      )}
      <Link to={`/visualize/${id}/quiz`} aria-current={mode === 'quiz' ? 'page' : undefined} className={chipClass(mode === 'quiz')}>
        Quiz
      </Link>
    </nav>
  );
}

/** A level page's header: prompt and name, level, tier and stars, the blurb, the level's pages, and the neighbours and Copy link. */
export function LevelHeader({ id, name, blurb, folder: fallback, what, shareable, mode = 'watch', run = '' }: LevelHeaderProps): ReactNode {
  const [copied, setCopied] = useState(false);
  const level = levelFor(id);
  const best = useBest(id);
  const folder = level?.lane ?? fallback;

  const copyLink = (): void => {
    void navigator.clipboard.writeText(window.location.href).then(
      () => {
        setCopied(true);
        window.setTimeout(() => setCopied(false), 1600);
      },
      () => setCopied(false),
    );
  };

  return (
    <header className="flex shrink-0 flex-wrap items-center gap-x-4 gap-y-1 border-b border-line bg-panel px-3 py-2">
      <div className="flex min-w-0 items-baseline gap-2">
        <span className="font-mono text-meta text-fg-mute" aria-hidden="true">
          <span className="text-accent-ink">$</span> ~/{folder}/
        </span>
        <h1 className="font-display text-page font-bold text-fg">{name}</h1>
      </div>

      {level !== undefined && (
        <div className="flex items-center gap-3 text-micro text-fg-mute">
          <span className="font-mono tabular-nums">lv {String(level.number).padStart(2, '0')}</span>
          <span className="h-3.5 w-px bg-line" aria-hidden="true" />
          <TierLabel tier={level.tier} />
          {best !== undefined && (
            <>
              <span className="h-3.5 w-px bg-line" aria-hidden="true" />
              <ProgressStars right={best} />
            </>
          )}
        </div>
      )}

      <p className="hidden min-w-0 flex-1 text-meta text-fg-dim xl:block">{blurb}</p>

      <div className="ml-auto flex items-center gap-1">
        {!shareable && (
          <span
            className="rounded-xs border border-edge px-1.5 py-0.5 font-mono text-micro text-fg-dim"
            title={`The ${what} is longer than a URL can safely carry, so this run lives only in this tab.`}
          >
            custom {what} - not shareable
          </span>
        )}
        {hasQuiz(id) && <ModeSwitch id={id} mode={mode} run={run} />}
        {level !== undefined && (
          <>
            <LevelStep level={neighbour(level, -1)} direction={-1} />
            <LevelStep level={neighbour(level, 1)} direction={1} />
          </>
        )}
        <Button
          variant="ghost"
          size="sm"
          onClick={copyLink}
          disabled={!shareable}
          title={shareable ? 'Copy a link that reproduces this exact run' : `This ${what} does not fit in a URL`}
        >
          {copied ? 'Link copied' : 'Copy link'}
        </Button>
      </div>
    </header>
  );
}

function Canvas({ error, onEdit }: { error: string | null; onEdit: (() => void) | null }): ReactNode {
  const { frame, frames, jumped, frameDurationMs } = usePlayback();

  return (
    <div className="relative min-h-0 flex-1 bg-ground p-1">
      {onEdit !== null && (
        <Chip onClick={onEdit} className="absolute top-2 left-2 z-10 bg-ground" title="Add, move, join and delete nodes on the canvas; the run is built again when you are done">
          edit graph
        </Chip>
      )}
      {error !== null ? (
        <div className="flex h-full flex-col items-center justify-center gap-1 px-6 text-center">
          <p className="text-meta font-medium text-danger">Could not run this input</p>
          <p className="max-w-md text-meta text-fg-dim">{error}</p>
        </div>
      ) : frame === null ? (
        <PrecomputeBar />
      ) : (
        <StructureCanvas
          frame={frame}
          frames={frames}
          animate={!jumped && frameDurationMs >= 60}
          durationMs={frameDurationMs}
          stripsApart
        />
      )}
    </div>
  );
}

/** The frame's queue, stack or priority queue, drawn under the canvas rather than inside it. */
function StripsView({ error }: { error: string | null }): ReactNode {
  const { frame, jumped, frameDurationMs } = usePlayback();
  if (error !== null || frame === null || stripsOf(frame).length === 0) return null;
  return (
    <div className="shrink-0 bg-ground px-1">
      <StripsPanel frame={frame} animate={!jumped && frameDurationMs >= 60} durationMs={frameDurationMs} />
    </div>
  );
}

function Commentary({ editing }: { editing: boolean }): ReactNode {
  const { frame, frameDurationMs, jumped } = usePlayback();
  // Below a quarter of a second the fade never finishes and reads as flicker.
  return (
    <>
      <ExplanationBar
        frame={frame}
        animate={!jumped && frameDurationMs >= 250}
        idle={editing ? 'Editing the graph. The run was set aside; Done builds it again from the graph as it is then.' : undefined}
      />
      <FrameAnnouncer />
    </>
  );
}

function SourceView({ algorithm }: { algorithm: RegisteredAlgorithm }): ReactNode {
  const { frame } = usePlayback();
  const [chosen, setChosen] = useState<Language>(readLanguage);
  const shown = useListing(algorithm, chosen);
  const choose = useCallback((language: Language) => {
    setChosen(language);
    saveLanguage(language);
  }, []);
  return (
    <div className="flex max-h-[40vh] min-h-56 flex-col">
      <CodePanel
        lines={shown.lines}
        activeLine={shown.lineOf(frame?.step ?? null)}
        language={shown.language}
        chosen={chosen}
        onChoose={choose}
        note={shown.note}
      />
    </div>
  );
}

function StackView(): ReactNode {
  const { frame } = usePlayback();
  return <CallStackPanel stack={frame?.callStack ?? []} />;
}

function CountersView({ algorithm }: { algorithm: RegisteredAlgorithm }): ReactNode {
  const { frame } = usePlayback();
  return <ComplexityPanel meta={algorithm.meta} counters={frame?.counters ?? ZERO_COUNTERS} />;
}

const SHORTCUTS: ReadonlyArray<readonly [string, string]> = [
  ['space', 'play / pause'],
  ['left right', 'step'],
  ['up down', 'speed'],
  ['R', 'reset'],
];

function StatusLine({ controls }: { controls: ReactNode }): ReactNode {
  const { frameDurationMs, phaseJump } = usePlayback();
  // Most useful first: when the line is short of room, hints drop from the end.
  const shortcuts = phaseJump === null ? SHORTCUTS : [SHORTCUTS[0], SHORTCUTS[1], ['shift right', `end of ${phaseJump}`] as const, ...SHORTCUTS.slice(2)];

  return (
    <div className="flex shrink-0 flex-wrap items-center gap-x-3 gap-y-1 border-t border-line bg-panel px-3 py-px font-mono text-micro text-fg-mute">
      {/* One line high: a hint that doesn't fit wraps onto the clipped second line, so the line never grows and the canvas keeps its height. */}
      <div className="hidden h-6 min-w-0 flex-1 basis-0 flex-wrap items-center gap-x-3 gap-y-2 overflow-hidden sm:flex">
        {shortcuts.map((shortcut) =>
          shortcut === undefined ? null : (
            <span key={shortcut[0]} className="flex h-6 items-center gap-1 whitespace-nowrap">
              <Kbd>{shortcut[0]}</Kbd>
              {shortcut[1]}
            </span>
          ),
        )}
      </div>
      {controls}
      <span className="ml-auto tabular-nums" title="How long the current frame stays on screen">
        {(frameDurationMs / 1000).toFixed(1)}s per frame
      </span>
    </div>
  );
}
