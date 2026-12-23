import type { Frame } from '../../../core/types';
import { graphIn, listed, unmarked, type PredictQuestion, type PredictSpec } from '../../../predict/predict';

const UNREACHED = '∞';

/** One question for each node that joins by an edge, asked on the frame before; none where the cheapest edges tie. */
function questions(frames: readonly Frame[]): readonly PredictQuestion[] {
  return frames.flatMap((next, at): PredictQuestion[] => {
    const frame = frames[at - 1];
    const node = next.pointers.u;
    // The root of a tree joins with no edge, and is not a choice.
    if (next.step !== 'join' || typeof node !== 'string' || frame === undefined || frame.step === 'init' || frame.step === 'root') return [];

    const { graph, labels, visited } = graphIn(frame);
    const key = (id: string): string => labels[id] ?? UNREACHED;
    const open = graph.nodes.filter(({ id }) => !visited.includes(id));
    const reached = open.filter(({ id }) => key(id) !== UNREACHED).sort((a, b) => Number(key(a.id)) - Number(key(b.id)));
    const others = reached.filter(({ id }) => id !== node);
    // The last node left is no question, and a tie has more than one answer.
    if (open.length < 2 || others.some(({ id }) => key(id) === key(node))) return [];

    const taken = graph.edges.find((edge) => next.highlights.sorted?.includes(`edge:${edge.id}`));
    const from = taken === undefined ? '' : taken.from === node ? taken.to : taken.from;
    return [
      {
        index: at - 1,
        frame: unmarked(frame),
        prompt: 'Which node joins the tree next?',
        hint: 'The number beside a node outside the tree is the cheapest edge found from the tree to it.',
        targets: open.map(({ id, label }) => ({ id, name: `Node ${label}, ${key(id) === UNREACHED ? 'no edge from the tree yet' : `cheapest edge ${key(id)}`}` })),
        answer: node,
        said: `node ${node} by the edge ${from}-${node} of weight ${key(node)}`,
        explain:
          others.length === 0
            ? `The edge ${from}-${node} weighs ${key(node)}, and node ${node} is the only node the tree has an edge to.`
            : `The edge ${from}-${node} weighs ${key(node)}, the cheapest one leaving the tree; still waiting: ${listed(others.map(({ id }) => `node ${id} at ${key(id)}`))}. The distance from the start does not matter here.`,
        whyNot: (id) =>
          key(String(id)) === UNREACHED
            ? `Node ${id} is still at ${UNREACHED}: no node in the tree has an edge to it.`
            : `The cheapest edge from the tree to node ${id} weighs ${key(String(id))}, and a cheaper edge leaves the tree somewhere else.`,
        easy: others.length === 0,
      },
    ];
  });
}

export const predict: PredictSpec = {
  start: { g: '0-1:5,0-2:7,1-2:3,1-3:9,2-4:4,3-4:2,3-5:6,4-5:8,4-6:10,5-6:1' },
  sizes: [6, 9],
  hides: 'priority queue',
  questions,
};
