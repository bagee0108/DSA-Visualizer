/**
 * The learning path as one winding route. Each lane is a track (arrays,
 * trees, graphs, advanced); lanes alternate direction and are joined by
 * half-circle turns, so the whole path is a single line. The line is lit
 * through the last open level and dashed beyond it.
 *
 * It is one line so it can move as one: when the route first comes into view
 * the lit part draws itself from level 1, each open node lights as the line
 * reaches it, then the dashed remainder fades in. That is the page's one
 * orchestrated moment, and it is skipped entirely under reduced motion. When progress exists it fills along
 * the same line.
 *
 * Narrower than the route needs, it becomes a single vertical list.
 */

import {
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
  type ReactNode,
  type RefObject,
} from 'react';

import { isOpen, LANE_IDS, LEVELS, TIER_LABEL, type Level } from '../core/levels';
import { usePrefersReducedMotion } from '../hooks/useMotion';
import { Link } from '../router/router';
import { useProgress } from '../progress/progress';
import { ProgressStars, TierGlyph } from './level';
import { FOCUS_RING } from './ui';

/**
 * Below this width the route stops winding and becomes a list. A ten-level
 * lane gives each stop about 85px here; any narrower and long single words
 * ("Topological", "algorithm") run into the next stop's name.
 */
const WIND_MIN_WIDTH = 1100;
const LANE_GAP = 164;
const TURN = LANE_GAP / 2;
const TOP = 44;
const STOP_BLOCK = 132;

interface Stop {
  readonly level: Level;
  readonly lane: number;
  readonly x: number;
  readonly y: number;
  readonly width: number;
  /** Distance along the route from level 1, in px. */
  readonly along: number;
}

interface Geometry {
  readonly stops: readonly Stop[];
  readonly left: number;
  readonly right: number;
  readonly height: number;
}

function laneY(lane: number): number {
  return TOP + lane * LANE_GAP;
}

function layout(width: number): Geometry {
  const left = TURN + 4;
  const right = width - TURN - 4;
  const stops: Stop[] = [];
  let along = 0;
  let previous: Stop | undefined;

  LANE_IDS.forEach((laneId, lane) => {
    const levels = LEVELS.filter((level) => level.lane === laneId);
    const step = (right - left) / levels.length;
    const forward = lane % 2 === 0;
    levels.forEach((level, k) => {
      const x = forward ? left + (k + 0.5) * step : right - (k + 0.5) * step;
      const y = laneY(lane);
      if (previous !== undefined) {
        if (previous.lane === lane) along += Math.abs(x - previous.x);
        else {
          // run out to the edge, round the half-circle turn, run back in
          const edge = previous.lane % 2 === 0 ? right : left;
          along += Math.abs(edge - previous.x) + Math.PI * TURN + Math.abs(edge - x);
        }
      }
      const stop = { level, lane, x, y, width: Math.min(step - 8, 136), along };
      stops.push(stop);
      previous = stop;
    });
  });

  return { stops, left, right, height: laneY(LANE_IDS.length - 1) + STOP_BLOCK };
}

/** The route through stops[0..end] as one SVG path. */
function routePath(geometry: Geometry, end: number): string {
  const { stops, left, right } = geometry;
  const first = stops[0];
  if (first === undefined) return '';
  let d = `M ${first.x} ${first.y}`;
  for (let i = 1; i <= end; i++) {
    const stop = stops[i];
    const before = stops[i - 1];
    if (stop === undefined || before === undefined) continue;
    if (stop.lane !== before.lane) {
      const forward = before.lane % 2 === 0;
      const edge = forward ? right : left;
      d += ` L ${edge} ${before.y} A ${TURN} ${TURN} 0 0 ${forward ? 1 : 0} ${edge} ${stop.y}`;
    }
    d += ` L ${stop.x} ${stop.y}`;
  }
  return d;
}

/** The name of a stop that is not a link yet. Starts with its visible text, "01 Binary search". */
function soonLabel(level: Level): string {
  return `${String(level.number).padStart(2, '0')} ${level.name}: ${level.lane}, ${TIER_LABEL[level.tier]}, coming soon`;
}

/**
 * An open stop's link is named by its own text, so a spoken command always
 * finds what is on screen (WCAG 2.5.3). This adds, for a screen reader only,
 * what the text leaves to the page around it: the lane, and the tier where
 * "start here" stands in its place.
 */
function StopContext({ level }: { level: Level }): ReactNode {
  return <span className="sr-only">{level.number === 1 ? `${TIER_LABEL[level.tier]}, ${level.lane}` : level.lane}</span>;
}

const NODE = 'relative z-10 h-[18px] w-[18px] shrink-0 rounded-full border-2';

/** A level that is still being built: dashed, and never a link. */
function SoonNode(): ReactNode {
  return <span className={`${NODE} border-dashed border-edge bg-ground`} />;
}

function StopBody({ level, open, best }: { level: Level; open: boolean; best: number | undefined }): ReactNode {
  return (
    <>
      <span className="font-mono text-micro tabular-nums text-fg-mute">{String(level.number).padStart(2, '0')}</span>
      <span
        className={`font-display text-meta leading-tight font-stretch-semi-condensed text-balance ${open ? 'font-semibold text-fg' : 'text-fg-mute'}`}
      >
        {level.name}
      </span>
      <span className="flex items-center justify-center gap-1.5 text-micro text-fg-mute">
        <TierGlyph tier={level.tier} />
        {level.number === 1 ? (
          <span className="font-display font-semibold font-stretch-semi-condensed text-accent-ink">start here</span>
        ) : open ? (
          TIER_LABEL[level.tier]
        ) : (
          <span className="rounded-xs border border-line px-1 font-mono">soon</span>
        )}
      </span>
      <StopContext level={level} />
      {best !== undefined && <ProgressStars right={best} />}
    </>
  );
}

/** Set once the reveal has run, so returning to the page shows the route drawn. */
let revealPlayed = false;

type Reveal = 'waiting' | 'playing' | 'done';

/**
 * The reveal runs the first time the route is on screen, once per page load.
 * Until then its animations are applied but paused on their first frame, so
 * the route is undrawn when it arrives rather than drawn and then reset.
 * Under reduced motion there is no animation at all: it is simply drawn.
 */
function useReveal(box: RefObject<HTMLElement | null>): Reveal {
  const reduced = usePrefersReducedMotion();
  const [reveal, setReveal] = useState<Reveal>(() =>
    revealPlayed || reduced || typeof IntersectionObserver === 'undefined' ? 'done' : 'waiting',
  );

  useEffect(() => {
    if (reveal !== 'waiting' || reduced) return;
    const node = box.current;
    if (node === null) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry?.isIntersecting !== true) return;
        revealPlayed = true;
        setReveal('playing');
      },
      { threshold: 0.25 },
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, [box, reveal, reduced]);

  return reduced ? 'done' : reveal;
}

/** Inline style for one part of the reveal. */
function revealStyle(reveal: Reveal, animation: string): CSSProperties {
  if (reveal === 'done') return {};
  return reveal === 'waiting' ? { animation, animationPlayState: 'paused' } : { animation };
}

function WindingRoute({ width }: { width: number }): ReactNode {
  const progress = useProgress();
  const box = useRef<HTMLDivElement | null>(null);
  const reveal = useReveal(box);
  const geometry = useMemo(() => layout(width), [width]);
  const lastOpen = useMemo(
    () => geometry.stops.reduce((at, stop, index) => (isOpen(stop.level) ? index : at), 0),
    [geometry],
  );
  const litLength = geometry.stops[lastOpen]?.along ?? 0;

  // The reveal is keyframes whose resting state is the finished drawing, so
  // the page is complete whether or not it plays.
  return (
    <div ref={box} className="relative" style={{ height: geometry.height }}>
      <svg className="absolute inset-0 h-full w-full overflow-visible" aria-hidden="true">
        <path
          d={routePath(geometry, geometry.stops.length - 1)}
          fill="none"
          className="stroke-edge"
          strokeWidth="2"
          strokeDasharray="4 6"
          strokeLinecap="round"
          style={revealStyle(reveal, 'viz-route-fade var(--duration-slow) var(--ease-enter) var(--duration-reveal) backwards')}
        />
        <path
          d={routePath(geometry, lastOpen)}
          fill="none"
          className="stroke-accent"
          strokeWidth="3"
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeDasharray={litLength + 2}
          strokeDashoffset={0}
          style={
            {
              '--route-length': litLength + 2,
              ...revealStyle(reveal, 'viz-route-draw var(--duration-reveal) var(--ease-enter) backwards'),
            } as CSSProperties
          }
        />
      </svg>

      {LANE_IDS.map((lane, index) => {
        const forward = index % 2 === 0;
        const count = LEVELS.filter((level) => level.lane === lane).length;
        return (
          <div
            key={lane}
            aria-hidden="true"
            className={`absolute flex items-baseline gap-2.5 whitespace-nowrap ${forward ? '' : '-translate-x-full'}`}
            style={{ left: forward ? geometry.left : geometry.right, top: laneY(index) - 40 }}
          >
            <span className="font-display text-ui font-semibold font-stretch-semi-condensed text-fg">
              <span className="font-normal text-fg-mute">~/</span>
              {lane}
            </span>
            <span className="font-mono text-micro tabular-nums text-fg-mute">{count} levels</span>
          </div>
        );
      })}

      <ol className="contents">
        {geometry.stops.map((stop) => {
          const open = isOpen(stop.level);
          const fraction = litLength === 0 ? 0 : Math.min(1, stop.along / litLength);
          const body = <StopBody level={stop.level} open={open} best={progress[stop.level.id]} />;
          const place: CSSProperties = { left: stop.x, top: stop.y - 9, width: stop.width };
          return (
            <li key={stop.level.id} className="absolute -translate-x-1/2" style={place}>
              {open ? (
                <Link
                  to={`/visualize/${stop.level.id}`}
                  className={`group grid justify-items-center gap-1 rounded-sm pb-1 text-center ${FOCUS_RING}`}
                >
                  <LitNode level={stop.level} delay={fraction} reveal={reveal} />
                  <span className="grid justify-items-center gap-1 rounded-xs px-1 transition-colors group-hover:bg-raised">
                    {body}
                  </span>
                </Link>
              ) : (
                <div className="grid justify-items-center gap-1 pb-1 text-center" aria-label={soonLabel(stop.level)} role="group">
                  <SoonNode />
                  <span className="grid justify-items-center gap-1 px-1" aria-hidden="true">
                    {body}
                  </span>
                </div>
              )}
            </li>
          );
        })}
      </ol>
    </div>
  );
}

/** An open node, which lights when the drawing line reaches it. */
function LitNode({ level, delay, reveal }: { level: Level; delay: number; reveal: Reveal }): ReactNode {
  const start = level.number === 1;
  return (
    <span
      className={`${NODE} border-accent ${
        start ? 'bg-accent shadow-[0_0_0_3px_var(--color-ground),0_0_0_4.5px_var(--color-accent)]' : 'bg-ground'
      }`}
      style={revealStyle(
        reveal,
        `viz-node-light var(--duration-base) var(--ease-enter) calc(var(--duration-reveal) * ${delay.toFixed(3)}) backwards`,
      )}
    />
  );
}

/** The same route, straightened into one column for narrow screens. */
function ListRoute(): ReactNode {
  const progress = useProgress();
  return (
    <ol>
      {LEVELS.map((level, index) => {
        const open = isOpen(level);
        const newLane = index === 0 || LEVELS[index - 1]?.lane !== level.lane;
        return (
          <li key={level.id}>
            {newLane && (
              <p className="pt-4 pb-1 font-display text-ui font-semibold font-stretch-semi-condensed text-fg" aria-hidden="true">
                <span className="font-normal text-fg-mute">~/</span>
                {level.lane}
              </p>
            )}
            <ListStop level={level} open={open} best={progress[level.id]} last={index === LEVELS.length - 1} />
          </li>
        );
      })}
    </ol>
  );
}

function ListStop({ level, open, best, last }: { level: Level; open: boolean; best: number | undefined; last: boolean }): ReactNode {
  const inner = (
    <>
      {!last && (
        <span
          aria-hidden="true"
          className={`absolute top-6 -bottom-2 left-[8px] ${open ? 'w-0.5 bg-accent' : 'border-l-2 border-dashed border-edge'}`}
        />
      )}
      {open ? <span className={`${NODE} mt-0.5 border-accent ${level.number === 1 ? 'bg-accent' : 'bg-ground'}`} /> : <SoonNode />}
      <span className="grid min-w-0 flex-1 gap-0.5">
        <span className="flex items-baseline gap-2">
          <span className="font-mono text-micro tabular-nums text-fg-mute">{String(level.number).padStart(2, '0')}</span>
          <span className={`font-display text-meta font-stretch-semi-condensed ${open ? 'font-semibold text-fg' : 'text-fg-mute'}`}>
            {level.name}
          </span>
        </span>
        <span className="flex items-center gap-1.5 text-micro text-fg-mute">
          <TierGlyph tier={level.tier} />
          {level.number === 1 ? <span className="text-accent-ink">start here</span> : TIER_LABEL[level.tier]}
          {!open && <span className="rounded-xs border border-line px-1 font-mono">soon</span>}
        </span>
        <StopContext level={level} />
      </span>
      {best !== undefined && <ProgressStars right={best} className="mt-1" />}
    </>
  );
  const row = 'relative flex items-start gap-3 rounded-sm py-2 pr-2';
  return open ? (
    <Link to={`/visualize/${level.id}`} className={`${row} transition-colors hover:bg-raised ${FOCUS_RING}`}>
      {inner}
    </Link>
  ) : (
    <div className={row} role="group" aria-label={soonLabel(level)}>
      {inner}
    </div>
  );
}

export function Route(): ReactNode {
  const box = useRef<HTMLDivElement | null>(null);
  const [width, setWidth] = useState(0);

  useLayoutEffect(() => {
    const node = box.current;
    if (node === null) return;
    setWidth(node.clientWidth);
    const observer = new ResizeObserver(([entry]) => {
      if (entry !== undefined) setWidth(Math.round(entry.contentRect.width));
    });
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  return (
    <div ref={box} aria-label="Levels in order" role="region">
      {width >= WIND_MIN_WIDTH ? <WindingRoute width={width} /> : width > 0 ? <ListRoute /> : null}
    </div>
  );
}

