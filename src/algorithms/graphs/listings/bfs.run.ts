import type { ListingRun } from '../../../listings/run';

/** Out-neighbours per node, ascending: the order the level scans them in. Also used by dfs.run.ts and topological-sort.run.ts. */
export type Neighbours = readonly (readonly number[])[];

/** Reads the level's own edge format: "0-1,1-2", or a lone id for a node without edges. */
export function neighboursOf(g: string, directed = false): Neighbours {
  const out: number[][] = [];
  const at = (u: number): number[] => {
    while (out.length <= u) out.push([]);
    return out[u] ?? [];
  };
  for (const token of g.split(',')) {
    const [from = 0, to] = token.split('-').map(Number);
    at(from);
    if (to === undefined) continue;
    at(to);
    at(from).push(to);
    if (!directed) at(to).push(from);
  }
  for (const list of out) list.sort((a, b) => a - b);
  return out;
}

export const jsLists = (adj: Neighbours): string => `[${adj.map((list) => `[${list.join(', ')}]`).join(', ')}]`;
export const javaLists = (adj: Neighbours): string => `new int[][] {${adj.map((list) => `{${list.join(', ')}}`).join(', ')}}`;
export const cppLists = (adj: Neighbours): string => `Lists{${adj.map((list) => `std::vector<int>{${list.join(', ')}}`).join(', ')}}`;

export const SAMPLE = '0-1,0-2,1-3,1-4,2-4,2-5,3-6,4-6,4-7,5-7,6-8,7-8,7-9,10-11';

/** Graph and start; the first is the level's default run, which leaves 10 and 11 unreached. */
const CASES: readonly (readonly [Neighbours, number])[] = [
  [neighboursOf(SAMPLE), 0],
  [neighboursOf(SAMPLE), 4],
  [neighboursOf(SAMPLE), 11],
  [neighboursOf('0'), 0],
  [neighboursOf('0-1,1-2', true), 2],
  [neighboursOf('0-1,1-2,2-3,3-0,0-2', true), 1],
  [neighboursOf('0-1,0-2,0-3,1-2,1-3,2-3'), 3],
  [neighboursOf('3-0,3-5,0-4,5-4,5-1,1-2,4-2,7'), 3],
];

/**
 * Distances by relaxing every edge until nothing changes. Within a layer, nodes
 * leave the queue by the place of their earliest neighbour in the layer before
 * (which is their parent), then by id. No queue is involved.
 */
function reference(adj: Neighbours, start: number): string {
  const n = adj.length;
  const dist = adj.map((_, u) => (u === start ? 0 : Infinity));
  for (let round = 0; round < n; round++) {
    adj.forEach((list, u) => list.forEach((v) => { dist[v] = Math.min(dist[v] ?? Infinity, (dist[u] ?? Infinity) + 1); }));
  }
  const order = [start];
  const prev = adj.map(() => -1);
  for (let layer = 1; layer < n; layer++) {
    const before = order.filter((u) => dist[u] === layer - 1);
    const here = dist.flatMap((d, v) => (d === layer ? [v] : []));
    for (const v of here) prev[v] = before.find((u) => adj[u]?.includes(v)) ?? -1;
    order.push(...here.sort((a, b) => order.indexOf(prev[a] ?? -1) - order.indexOf(prev[b] ?? -1) || a - b));
  }
  return [order, dist.map((d) => (d === Infinity ? -1 : d)), prev].map((list) => list.join(' ')).join(' | ');
}

/** Prints, per case: the order nodes leave the queue, distances (-1 when unreached), and parents. */
export const run: ListingRun = {
  expected: CASES.map(([adj, start]) => reference(adj, start)),
  js: (code) => `type Node = number;
let adj: number[][], dist: number[], prev: number[], order: number[], visited: Set<number>;
function neighbours(u: Node): number[] { order.push(u); return adj[u]; }
${code}
for (const [lists, start] of [
${CASES.map(([adj, start]) => `  [${jsLists(adj)}, ${start}],`).join('\n')}
] as [number[][], number][]) {
  adj = lists;
  dist = adj.map(() => -1);
  prev = adj.map(() => -1);
  order = [];
  visited = new Set();
  bfs(start);
  console.log([order, dist, prev].map((list) => list.join(' ')).join(' | '));
}
`,
  java: (code) => `import java.util.*;
import java.util.stream.*;
public class Main {
  static int[][] adj;
  static int[] dist, prev;
  static List<Integer> order;
  static Set<Integer> visited;
  static int[] neighbours(int u) { order.add(u); return adj[u]; }
${code}
  static String show(IntStream values) { return values.mapToObj(String::valueOf).collect(Collectors.joining(" ")); }
  static void run(int[][] lists, int start) {
    adj = lists;
    dist = new int[adj.length];
    prev = new int[adj.length];
    Arrays.fill(dist, -1);
    Arrays.fill(prev, -1);
    order = new ArrayList<>();
    visited = new HashSet<>();
    bfs(start);
    System.out.println(show(order.stream().mapToInt(u -> u)) + " | " + show(Arrays.stream(dist)) + " | " + show(Arrays.stream(prev)));
  }
  public static void main(String[] args) {
${CASES.map(([adj, start]) => `    run(${javaLists(adj)}, ${start});`).join('\n')}
  }
}
`,
  python: (code) => `from collections import deque

def neighbours(u):
    order.append(u)
    return adj[u]

${code}

for adj, start in [
${CASES.map(([adj, start]) => `    (${jsLists(adj)}, ${start}),`).join('\n')}
]:
    dist = [-1] * len(adj)
    prev = [-1] * len(adj)
    order = []
    visited = set()
    bfs(start)
    print(' | '.join(' '.join(map(str, values)) for values in (order, dist, prev)))
`,
  cpp: (code) => `#include <deque>
#include <iostream>
#include <string>
#include <unordered_set>
#include <vector>
using Lists = std::vector<std::vector<int>>;
struct Search {
  Lists adj;
  std::vector<int> dist, prev, order;
  std::unordered_set<int> visited;
  explicit Search(const Lists& lists) : adj(lists), dist(lists.size(), -1), prev(lists.size(), -1) {}
  const std::vector<int>& neighbours(int u) { order.push_back(u); return adj[u]; }
${code}
};
std::string show(const std::vector<int>& values) {
  std::string text;
  for (int value : values) text += (text.empty() ? "" : " ") + std::to_string(value);
  return text;
}
void run(const Lists& lists, int start) {
  Search search(lists);
  search.bfs(start);
  std::cout << show(search.order) << " | " << show(search.dist) << " | " << show(search.prev) << "\\n";
}
int main() {
${CASES.map(([adj, start]) => `  run(${cppLists(adj)}, ${start});`).join('\n')}
}
`,
};
