import type { Frame } from '../../../core/types';
import type { PredictQuestion, PredictSpec } from '../../../predict/predict';

const valuesIn = (frame: Frame): readonly number[] => (frame.structure.kind === 'array' ? frame.structure.elements.map((element) => Number(element.value)) : []);

/** One question for each partition, asked once its pivot is chosen: where will the pivot end up? */
function questions(frames: readonly Frame[]): readonly PredictQuestion[] {
  return frames.flatMap((frame, at): PredictQuestion[] => {
    if (frame.step !== 'readPivot') return [];
    // Partitions do not nest, so the next pivot placed is this one.
    let placed = at + 1;
    while (placed < frames.length && frames[placed]?.step !== 'placePivot') placed += 1;
    const slot = Number(frames[placed]?.pointers.i);
    const lo = Number(frame.pointers.lo);
    const hi = Number(frame.pointers.hi);
    const values = valuesIn(frame);
    const pivot = values[hi] ?? 0;
    const smaller = slot - lo;
    const others = hi - lo;
    return [
      {
        index: at,
        frame,
        prompt: `Indices ${lo} to ${hi} are partitioned around the pivot ${pivot}, now at index ${hi}. At which index does it end up?`,
        hint: 'Smaller values go to its left; equal and larger ones to its right.',
        targets: values.slice(lo, hi + 1).map((value, k) => ({ id: lo + k, name: `Index ${lo + k}, ${lo + k === hi ? `the pivot, ${value}` : `value ${value}`}` })),
        answer: slot,
        said: `index ${slot} for the pivot ${pivot}`,
        explain:
          smaller === 0
            ? `${others === 1 ? 'The other value is not' : `None of the other ${others} values is`} smaller than ${pivot}, so the pivot goes to the front of the range, index ${lo}. It never moves again.`
            : `${others === 1 ? 'The other value is' : `${smaller} of the other ${others} values ${smaller === 1 ? 'is' : 'are'}`} smaller than ${pivot}. ${smaller === 1 ? `It takes index ${lo}` : `They take indices ${lo} to ${slot - 1}`}, and the pivot lands right after, at index ${slot}. It never moves again.`,
        whyNot: (id) => {
          const need = Number(id) - lo;
          return `To land at index ${id}, the pivot would need ${need === 0 ? 'no smaller value' : need === 1 ? 'exactly 1 smaller value' : `exactly ${need} smaller values`} in the range. There are ${need < smaller ? 'more' : 'fewer'}.`;
        },
        easy: others < 2,
      },
    ];
  });
}

export const predict: PredictSpec = {
  start: { input: '12, 27, 31, 50, 19, 8, 45' },
  sizes: [6, 7],
  hides: null,
  questions,
};
