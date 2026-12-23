/**
 * How big a Predict drawing is, and where its targets sit. It is drawn at one
 * scale everywhere, so its text is as large on a phone as on a desktop, and it
 * is made large enough that no two 44 px targets overlap; past the width of
 * the page it scrolls sideways.
 */

import type { ArraySnapshot, EntityId, Frame, GraphSnapshot } from '../core/types';
import { arraySlots } from '../renderers/ArrayRenderer';
import { clearanceOf } from '../renderers/graphClearance';
import { graphGeometry, type DrawSize } from '../renderers/GraphRenderer';

/** CSS px a target measures at least, both ways. */
export const TARGET = 44;
/** CSS px per view unit: 10-unit labels are drawn at 12 px. */
export const SCALE = 1.2;
/** Heights a drawing starts from, on a phone and on anything wider than NARROW. */
export const SHORT = 300;
export const TALL = 400;
export const NARROW = 640;
/** What a 375 px phone leaves a drawing: its width less the page's padding and the border. */
export const PHONE_WIDTH = 341;

/** A target's box in CSS px, from the drawing's top left corner. */
export interface TargetBox {
  readonly left: number;
  readonly top: number;
  readonly width: number;
  readonly height: number;
}

export interface Drawing {
  /** In view units, for the renderer. */
  readonly size: DrawSize;
  readonly width: number;
  readonly height: number;
  readonly boxes: ReadonlyMap<EntityId, TargetBox>;
}

/** Heights tried for edges clear of nodes, and past them, only when targets would overlap. */
const TALLER = [1, 1.15, 1.3, 1.45, 1.6];
const TALLEST = [1.8, 2];
const GROWTH = 1.1;
const MAX_GROWTHS = 40;

function graphDrawing(snapshot: GraphSnapshot, width: number, height: number): Drawing {
  const size = { width: width / SCALE, height: height / SCALE };
  const boxes = new Map<EntityId, TargetBox>();
  for (const [id, at] of graphGeometry(snapshot.graph, 0, size).positions) {
    boxes.set(id, { left: at.x * SCALE - TARGET / 2, top: at.y * SCALE - TARGET / 2, width: TARGET, height: TARGET });
  }
  return { size, width, height, boxes };
}

function apart(drawing: Drawing): boolean {
  const boxes = [...drawing.boxes.values()];
  return boxes.every((a, i) => boxes.slice(i + 1).every((b) => Math.abs(a.left - b.left) >= TARGET || Math.abs(a.top - b.top) >= TARGET));
}

/** Makes the drawing taller first, for targets apart and edges clear of nodes, and wider only when that is not enough. */
export function drawGraph(snapshot: GraphSnapshot, width: number, height: number): Drawing {
  const fitting = TALLER.map((factor) => graphDrawing(snapshot, width, height * factor)).filter(apart);
  const clear = fitting.find((drawing) => clearanceOf(graphGeometry(snapshot.graph, 0, drawing.size)).edges === 0);
  const fits = clear ?? fitting[0] ?? TALLEST.map((factor) => graphDrawing(snapshot, width, height * factor)).find(apart);
  if (fits !== undefined) return fits;
  let drawing = graphDrawing(snapshot, width, height);
  for (let k = 1; k <= MAX_GROWTHS && !apart(drawing); k++) drawing = graphDrawing(snapshot, width * GROWTH ** k, height * GROWTH ** k);
  return drawing;
}

/** Each element's target is its whole column. */
export function drawArray(snapshot: ArraySnapshot, width: number, height: number): Drawing {
  const count = snapshot.elements.length;
  const { x0 } = arraySlots(count);
  const wide = Math.max(width, count * TARGET + 2 * x0 * SCALE);
  const size = { width: wide / SCALE, height: height / SCALE };
  const { slot } = arraySlots(count, size.width);
  return {
    size,
    width: wide,
    height,
    boxes: new Map(snapshot.elements.map((_, index) => [index, { left: (x0 + index * slot) * SCALE, top: 0, width: slot * SCALE, height }])),
  };
}

/** The drawing of a frame in this much width; null for a structure Predict cannot draw. */
export function drawFrame({ structure }: Frame, width: number): Drawing | null {
  const height = width < NARROW ? SHORT : TALL;
  if (structure.kind === 'graph') return drawGraph(structure, width, height);
  return structure.kind === 'array' ? drawArray(structure, width, height) : null;
}

/** Whether a run can be picked from on a phone without scrolling sideways. */
export function fitsPhone(frame: Frame): boolean {
  return drawFrame(frame, PHONE_WIDTH)?.width === PHONE_WIDTH;
}
