/**
 * The drawing of a Predict question, with a button over everything that can be
 * picked. The drawing itself is the level's own renderer; what can be picked is
 * ringed with dashes, and what was picked carries a sign, so nothing rests on
 * colour alone.
 */

import { useMemo, useRef, type KeyboardEvent, type ReactNode } from 'react';

import { FOCUS_RING } from '../components/ui';
import type { EntityId, Frame } from '../core/types';
import { useElementSize } from '../hooks/useElementSize';
import { ArrayRenderer } from '../renderers/ArrayRenderer';
import { GraphRenderer } from '../renderers/GraphRenderer';
import { useInk } from '../renderers/ink';
import { drawFrame, type TargetBox } from './drawing';
import type { PredictTarget } from './predict';

/** A column's ring starts under the row of labels and values at the top, and keeps clear of its neighbours'. */
const COLUMN_TOP = 36;
const COLUMN_GAP = 2;

function ringBox(box: TargetBox | undefined, column: boolean): TargetBox | undefined {
  if (box === undefined || !column) return box;
  return { left: box.left + COLUMN_GAP, top: COLUMN_TOP, width: box.width - 2 * COLUMN_GAP, height: box.height - COLUMN_TOP - COLUMN_GAP };
}

export type TargetMark = 'right' | 'wrong';

const SIGN: Record<TargetMark, string> = { right: '✓', wrong: '✕' };
const SAID: Record<TargetMark, string> = { right: 'the answer', wrong: 'tried, not the answer' };

const PREVIOUS: ReadonlySet<string> = new Set(['ArrowLeft', 'ArrowUp']);
const NEXT: ReadonlySet<string> = new Set(['ArrowRight', 'ArrowDown']);

export interface PredictCanvasProps {
  readonly frame: Frame;
  readonly animate: boolean;
  readonly durationMs: number;
  /** What can be picked at this moment; none while the run plays. */
  readonly targets: readonly PredictTarget[];
  readonly marks: ReadonlyMap<EntityId, TargetMark>;
  /** Whether a pick is wanted now, rather than the answer being looked at. */
  readonly open: boolean;
  /** The heading that asks the question. */
  readonly labelledBy: string;
  readonly onPick: (id: EntityId) => void;
}

export function PredictCanvas({ frame, animate, durationMs, targets, marks, open, labelledBy, onPick }: PredictCanvasProps): ReactNode {
  const box = useRef<HTMLDivElement | null>(null);
  const { width } = useElementSize(box);
  const ink = useInk();
  const { structure } = frame;
  // A graph keeps its layout for the run, and an array its length, so the drawing is sized once.
  const shape = structure.kind === 'graph' ? structure.graph : structure.kind === 'array' ? structure.elements.length : null;
  const drawing = useMemo(() => (width === 0 ? null : drawFrame(frame, width)), [shape, width]);

  const onKeyDown = (event: KeyboardEvent<HTMLDivElement>): void => {
    if (event.ctrlKey || event.metaKey || event.altKey) return;
    const buttons = [...event.currentTarget.querySelectorAll<HTMLButtonElement>('button:enabled')];
    const at = buttons.findIndex((button) => button === document.activeElement);
    if (at < 0) return;
    const to = PREVIOUS.has(event.key) ? at - 1 : NEXT.has(event.key) ? at + 1 : event.key === 'Home' ? 0 : event.key === 'End' ? buttons.length - 1 : null;
    if (to === null) return;
    event.preventDefault();
    buttons[Math.max(0, Math.min(buttons.length - 1, to))]?.focus();
  };

  const common = drawing === null ? null : { ink, highlights: frame.highlights, pointers: frame.pointers, animate, durationMs, size: drawing.size };
  const round = structure.kind === 'graph' ? 'rounded-full' : 'rounded-sm';

  return (
    <div className="rounded-sm border border-line bg-ground">
      {/* Too wide a drawing scrolls sideways; a button that takes the focus brings itself into view. */}
      <div ref={box} className="overflow-x-auto overflow-y-hidden">
        {drawing !== null && common !== null && (
          <div className="relative" style={{ width: drawing.width, height: drawing.height }}>
            <div aria-hidden="true">
              {targets.map(({ id }) => {
                const mark = marks.get(id);
                return (
                  <span
                    key={id}
                    className={`absolute ${round} ${mark === 'right' ? 'border-[3px] border-fg' : mark === 'wrong' ? 'border-2 border-danger' : open ? 'border border-dashed border-fg-mute' : 'border border-transparent'}`}
                    style={ringBox(drawing.boxes.get(id), structure.kind === 'array')}
                  />
                );
              })}
              <div className="absolute inset-0">
                {structure.kind === 'graph' && <GraphRenderer snapshot={structure} {...common} />}
                {structure.kind === 'array' && <ArrayRenderer snapshot={structure} {...common} />}
              </div>
            </div>
            <div role="group" aria-labelledby={labelledBy} onKeyDown={onKeyDown}>
              {targets.map(({ id, name }) => {
                const mark = marks.get(id);
                return (
                  <button
                    key={id}
                    type="button"
                    data-target={id}
                    disabled={!open}
                    aria-label={mark === undefined ? name : `${name}, ${SAID[mark]}`}
                    onClick={() => onPick(id)}
                    className={`absolute ${round} transition-colors enabled:cursor-pointer enabled:hover:bg-fg/10 ${FOCUS_RING}`}
                    style={drawing.boxes.get(id)}
                  >
                    {mark !== undefined && (
                      <span
                        className={`absolute grid h-[18px] w-[18px] place-items-center rounded-full border bg-ground text-micro font-bold ${structure.kind === 'graph' ? '-bottom-1 -left-1' : 'bottom-2 left-1/2 -translate-x-1/2'} ${mark === 'right' ? 'border-fg text-fg' : 'border-danger text-danger'}`}
                      >
                        {SIGN[mark]}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
