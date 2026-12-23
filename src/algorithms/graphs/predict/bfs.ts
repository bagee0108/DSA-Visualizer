import type { Frame } from '../../../core/types';
import { graphIn, listed, unmarked, type PredictQuestion, type PredictSpec } from '../../../predict/predict';

const itemsOf = (frame: Frame, label: string): readonly string[] => graphIn(frame).strips.find((strip) => strip.label === label)?.items.map((item) => item.id) ?? [];

/** One question for each node taken from the queue, asked on the frame before. First in, first out never ties. */
function questions(frames: readonly Frame[]): readonly PredictQuestion[] {
  return frames.flatMap((next, at): PredictQuestion[] => {
    const frame = frames[at - 1];
    const node = next.pointers.u;
    // The first node taken out is always the start.
    if (next.step !== 'shift' || typeof node !== 'string' || frame === undefined || at === 1) return [];

    const { graph, labels } = graphIn(frame);
    const taken = itemsOf(frame, 'visited');
    const queue = itemsOf(frame, 'queue');
    const open = graph.nodes.filter(({ id }) => !taken.includes(id));
    if (open.length < 2) return [];

    // The frame that put the node in the queue says which node it was found from.
    const from = frames.slice(0, at).find((past) => past.step === 'push' && past.pointers.v === node)?.pointers.u;
    const behind = queue.filter((id) => id !== node);
    return [
      {
        index: at - 1,
        frame: unmarked(frame),
        prompt: 'Which node does BFS take from the queue next?',
        hint: `Taken so far, in order: ${taken.join(', ')}. Each one adds its new neighbours to the back of the queue, smallest number first.`,
        targets: open.map(({ id, label }) => ({ id, name: `Node ${label}, ${queue.includes(id) ? `found at distance ${labels[id] ?? ''}` : 'not found yet'}` })),
        answer: node,
        said: `node ${node} at distance ${labels[node] ?? ''}`,
        explain: `Node ${node} was found from node ${from ?? ''}, at distance ${labels[node] ?? ''}, and has been in the queue the longest. ${behind.length === 0 ? 'Nothing is behind it.' : `Behind it: ${listed(behind.map((id) => `node ${id} at ${labels[id] ?? ''}`))}.`}`,
        whyNot: (id) =>
          queue.includes(String(id))
            ? `Node ${id} is in the queue at distance ${labels[String(id)] ?? ''}, but another node joined before it. First in, first out.`
            : `Node ${id} is still at ∞: no node taken so far has an edge to it, so it is not in the queue.`,
        easy: behind.length === 0,
      },
    ];
  });
}

export const predict: PredictSpec = {
  start: { g: '0-2,0-3,2-1,2-4,3-4,3-5,1-6,4-7,5-7,6-7' },
  sizes: [6, 9],
  hides: 'queue',
  questions,
};
