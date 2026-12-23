import type { Frame } from '../../../core/types';
import { graphIn, listed, unmarked, type PredictQuestion, type PredictSpec } from '../../../predict/predict';

const UNREACHED = '∞';

/** One question for each node that is settled, asked on the frame before; none where the nearest nodes tie. */
function questions(frames: readonly Frame[]): readonly PredictQuestion[] {
  return frames.flatMap((next, at): PredictQuestion[] => {
    const frame = frames[at - 1];
    const node = next.pointers.u;
    // The first node settled is always the start.
    if (next.step !== 'settle' || typeof node !== 'string' || frame === undefined || at === 1) return [];

    const { graph, labels, visited } = graphIn(frame);
    const distance = (id: string): string => labels[id] ?? UNREACHED;
    const open = graph.nodes.filter(({ id }) => !visited.includes(id));
    const reached = open.filter(({ id }) => distance(id) !== UNREACHED).sort((a, b) => Number(distance(a.id)) - Number(distance(b.id)));
    const others = reached.filter(({ id }) => id !== node);
    // The last node left is no question, and a tie has more than one answer.
    if (open.length < 2 || others.some(({ id }) => distance(id) === distance(node))) return [];

    return [
      {
        index: at - 1,
        frame: unmarked(frame),
        prompt: 'Which node does Dijkstra settle next?',
        hint: 'The number beside a node is the shortest distance to it found so far.',
        targets: open.map(({ id, label }) => ({ id, name: `Node ${label}, ${distance(id) === UNREACHED ? 'not reached yet' : `distance ${distance(id)}`}` })),
        answer: node,
        said: `node ${node} at distance ${distance(node)}`,
        explain:
          others.length === 0
            ? `Node ${node} is at distance ${distance(node)}, and it is the only unsettled node reached so far.`
            : `Node ${node} is at distance ${distance(node)}, the smallest of the unsettled nodes; still waiting: ${listed(others.map(({ id }) => `node ${id} at ${distance(id)}`))}. No weight is negative, so no later path can bring ${distance(node)} down.`,
        whyNot: (id) =>
          distance(String(id)) === UNREACHED
            ? `Node ${id} is still at ${UNREACHED}: no settled node has an edge to it, so it is not in the queue.`
            : `Node ${id} is at distance ${distance(String(id))}, and an unsettled node is nearer than that. The nearest one goes first.`,
        easy: others.length === 0,
      },
    ];
  });
}

export const predict: PredictSpec = {
  start: { g: '0-1:7,0-2:3,1-2:2,1-3:4,2-4:9,3-4:2,3-5:8,4-5:3,4-6:6,5-6:1' },
  sizes: [6, 9],
  hides: 'priority queue',
  questions,
};
