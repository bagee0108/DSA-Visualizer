import { randomInt } from '../../../core/random';
import type { Frame } from '../../../core/types';
import type { PredictQuestion, PredictSpec } from '../../../predict/predict';

const valuesIn = (frame: Frame): readonly number[] => (frame.structure.kind === 'array' ? frame.structure.elements.map((element) => Number(element.value)) : []);
const pointer = (frame: Frame, name: string): number => Number(frame.pointers[name]);

/** One question for each element checked: the first on the whole window, the others on the check before. */
function questions(frames: readonly Frame[], params: Readonly<Record<string, string>>): readonly PredictQuestion[] {
  const target = Number(params.target);
  const checks = frames.flatMap((frame, at) => (frame.step === 'mid' ? [at] : []));
  return checks.flatMap((check, k): PredictQuestion[] => {
    const next = frames[check];
    const at = k === 0 ? check - 1 : (checks[k - 1] ?? 0);
    const frame = frames[at];
    if (next === undefined || frame === undefined) return [];

    const values = valuesIn(frame);
    const name = (index: number): string => `a[${index}] = ${values[index] ?? ''}`;
    const [lo, mid, hi] = [pointer(next, 'lo'), pointer(next, 'mid'), pointer(next, 'hi')];
    const last = k === 0 ? null : pointer(frame, 'mid');
    const tooSmall = last !== null && (values[last] ?? 0) < target;
    const ruled = last === null ? '' : `${name(last)} is ${tooSmall ? 'below' : 'above'} ${target}, so ${tooSmall ? `index ${last} and everything before it` : `index ${last} and everything after it`} is out. `;
    const middle = (lo + hi) % 2 === 0 ? `whose middle is index ${mid}` : `which has two middles, ${mid} and ${mid + 1}; the left one is checked`;
    return [
      {
        index: at,
        frame,
        prompt: last === null ? `The search is for ${target}. Which element is checked first?` : `The search is for ${target}, and ${name(last)} has just been checked. Which element is checked next?`,
        hint: 'When a window has two middles, the left one is checked.',
        targets: values.map((value, index) => ({ id: index, name: `Index ${index}, value ${value}` })),
        answer: mid,
        said: `index ${mid}, where ${name(mid)}`,
        explain: `${ruled}${lo === hi ? `Only index ${lo} is left to check.` : `${last === null ? 'The window is the whole array,' : 'That leaves'} indices ${lo} to ${hi}, ${middle}.`}`,
        whyNot: (id) => {
          const index = Number(id);
          if (index >= lo && index <= hi) return `Index ${index} is still in the window, but it is not in the middle of it.`;
          // The element beside the window was checked, now or earlier, and is what ruled this side out.
          const before = index < lo;
          const edge = before ? lo - 1 : hi + 1;
          const side = before ? 'below' : 'above';
          return index === edge
            ? `Index ${index} has been checked already: ${name(index)} is ${side} ${target}.`
            : `Index ${index} is out of the window: ${name(edge)} is ${side} ${target}, and everything ${before ? 'before' : 'after'} it is too.`;
        },
      },
    ];
  });
}

export const predict: PredictSpec = {
  start: { input: '4, 9, 15, 22, 31, 40, 57', target: '31' },
  sizes: [6, 7],
  hides: null,
  // The presets only fill the array. Search for something in it, or now and then for something that is not.
  vary: (params, rng) => {
    const values = (params.input ?? '').split(',').map(Number);
    const value = values[randomInt(rng, 0, values.length - 1)] ?? 0;
    return { ...params, target: String(randomInt(rng, 0, 3) === 0 ? value + 0.5 : value) };
  },
  questions,
};
