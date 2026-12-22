import type { ListingRun } from '../../../listings/run';

type Edge = readonly [from: number, to: number];

/**
 * The listing starts its own search over all nodes, so each program runs it
 * once, on one graph made of these pieces, none joined to another. The first is
 * the level's default run and keeps its ids; the rest are numbered on from it.
 */
const PIECES: readonly { readonly n: number; readonly edges: readonly Edge[] }[] = [
  { n: 11, edges: [[0, 10], [1, 4], [2, 6], [3, 8], [4, 1], [5, 0], [5, 3], [6, 4], [6, 9], [7, 3], [8, 7], [9, 2], [9, 7], [10, 2], [10, 5]] },
  // A node on its own.
  { n: 1, edges: [] },
  // Two nodes, each way.
  { n: 2, edges: [[0, 1], [1, 0]] },
  // No cycle: every node is a component, and 0 -> 3 meets one already closed.
  { n: 4, edges: [[0, 1], [1, 2], [2, 3], [0, 3], [0, 2]] },
  // Two edges back up, the second no higher than the first, and a chord down.
  { n: 5, edges: [[0, 1], [1, 2], [2, 3], [3, 0], [3, 1], [3, 4], [4, 2], [0, 2]] },
  // Searched from its far end first, so later searches start at nodes that reach closed ones.
  { n: 5, edges: [[1, 0], [2, 1], [3, 2], [2, 3], [4, 3], [4, 0]] },
];

const EDGES: Edge[] = [];
let N = 0;
for (const { n, edges } of PIECES) {
  for (const [from, to] of edges) EDGES.push([from + N, to + N]);
  N += n;
}
const OUT = Array.from({ length: N }, (_, u) => EDGES.filter(([from]) => from === u).map(([, to]) => to).sort((a, b) => a - b));

/**
 * The components from the definition: two nodes belong together when each
 * reaches the other. Their order, and the order inside each, from a plain
 * depth-first search: a component closes when the first of its nodes to be
 * discovered finishes, and its nodes come off the stack last discovered first.
 */
function expected(): string[] {
  const reach = OUT.map((_, u) => {
    const seen = new Set([u]);
    for (const at of seen) for (const v of OUT[at] ?? []) seen.add(v);
    return seen;
  });
  const discovered: number[] = [];
  const finished: number[] = [];
  const visit = (u: number): void => {
    if (discovered.includes(u)) return;
    discovered.push(u);
    (OUT[u] ?? []).forEach(visit);
    finished.push(u);
  };
  OUT.forEach((_, u) => visit(u));
  const lines: string[] = [];
  for (const u of finished) {
    const members = discovered.filter((v) => reach[u]?.has(v) && reach[v]?.has(u));
    if (members[0] === u) lines.push(members.reverse().join(' '));
  }
  return [...lines, `index ${OUT.map((_, u) => discovered.indexOf(u)).join(' ')}`];
}

const table = (open: string, close: string): string => OUT.map((list) => `${open}${list.join(', ')}${close}`).join(', ');

export const run: ListingRun = {
  expected: expected(),
  // The JS listing never says where `component` comes from, so here components.push takes a copy and empties it.
  js: (code) => `type Node = number;
const out: Node[][] = [${table('[', ']')}];
const nodes: Node[] = out.map((_, u) => u);
const neighbours = (u: Node) => out[u];
const index: number[] = [], low: number[] = [], stack: Node[] = [], component: Node[] = [];
const onStack = new Set<Node>();
let next = 0;
const components = {
  push(done: Node[]) {
    console.log(done.join(' '));
    done.length = 0;
  },
};
${code}
console.log('index ' + index.join(' '));
`,
  java: (code) => `import java.util.*;
import java.util.stream.*;

public class Main {
  static int[][] out = {${table('{', '}')}};
  static int[] nodes = IntStream.range(0, out.length).toArray();
  static int[] index = new int[out.length], low = new int[out.length];
  static int next = 0;
  static Deque<Integer> stack = new ArrayDeque<>();
  static Set<Integer> onStack = new HashSet<>();
  static List<List<Integer>> components = new ArrayList<>();
  static int[] neighbours(int u) {
    return out[u];
  }
${code}
  static String text(Stream<Integer> values) {
    return values.map(String::valueOf).collect(Collectors.joining(" "));
  }
  public static void main(String[] args) {
    Arrays.fill(index, -1);
    tarjan();
    for (List<Integer> component : components) System.out.println(text(component.stream()));
    System.out.println("index " + text(Arrays.stream(index).boxed()));
  }
}
`,
  python: (code) => `from itertools import count

out = [${table('[', ']')}]
nodes = range(len(out))
index, low, stack, on_stack, components, counter = {}, {}, [], set(), [], count()


def neighbours(u):
    return out[u]


${code}

for found in components:
    print(*found)
print('index', *(index[u] for u in nodes))
`,
  cpp: (code) => `#include <algorithm>
#include <iostream>
#include <numeric>
#include <set>
#include <vector>
namespace level {
const std::vector<std::vector<int>> out{${table('std::vector<int>{', '}')}};
std::vector<int> nodes(out.size()), index(out.size(), -1), low(out.size()), stack;
std::set<int> onStack;
std::vector<std::vector<int>> components;
int next = 0;
const std::vector<int>& neighbours(int u) {
  return out[u];
}
${code}
}
int main() {
  std::iota(level::nodes.begin(), level::nodes.end(), 0);
  level::tarjan();
  for (const auto& component : level::components) {
    for (std::size_t i = 0; i < component.size(); i++) std::cout << (i > 0 ? " " : "") << component[i];
    std::cout << "\\n";
  }
  std::cout << "index";
  for (int i : level::index) std::cout << " " << i;
  std::cout << "\\n";
}
`,
};
