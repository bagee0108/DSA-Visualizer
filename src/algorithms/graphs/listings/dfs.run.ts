import type { ListingRun } from '../../../listings/run';
import { cppLists, javaLists, jsLists, neighboursOf, SAMPLE, type Neighbours } from './bfs.run';

/** Graph and start; the first is the level's default graph, where 10-11 needs a restart. */
const CASES: readonly (readonly [Neighbours, number])[] = [
  [neighboursOf(SAMPLE), 0],
  [neighboursOf(SAMPLE), 4],
  [neighboursOf(SAMPLE), 10],
  [neighboursOf('0'), 0],
  [neighboursOf('0-1,1-2', true), 2],
  [neighboursOf('0-1,1-2,2-3,3-0,0-2', true), 1],
  [neighboursOf('0-1,0-2,0-3,1-2,1-3,2-3'), 3],
  [neighboursOf('0-1,1-2,2-3,3-4,6'), 2],
];

/** Every simple path from `path`'s end that keeps off the `closed` nodes, `path` itself first. */
function* simplePaths(adj: Neighbours, path: readonly number[], closed: ReadonlySet<number>): Generator<readonly number[]> {
  yield path;
  for (const v of adj[path[path.length - 1] ?? -1] ?? []) {
    if (!path.includes(v) && !closed.has(v)) yield* simplePaths(adj, [...path, v], closed);
  }
}

/** Compares paths entry by entry, a prefix before what extends it. */
function byPath(a: readonly number[], b: readonly number[]): number {
  const at = a.findIndex((node, i) => node !== b[i]);
  return at < 0 ? a.length - b.length : (a[at] ?? 0) - (b[at] ?? -1);
}

export interface Forest {
  readonly disc: readonly number[];
  readonly fin: readonly number[];
  readonly prev: readonly number[];
}

/**
 * The depth-first forest by brute force: a search that scans neighbours by id
 * reaches each node along the first of all its simple paths in dictionary order,
 * and discovers nodes in the order of those paths. The times are counted: before
 * a node come the discoveries ahead of it and the finishes of all of those but its
 * ancestors, and between its two times lie two for each node below it.
 */
export function referenceForest(adj: Neighbours, start: number): Forest {
  const disc = adj.map(() => 0);
  const fin = adj.map(() => 0);
  const prev = adj.map(() => -1);
  const closed = new Set<number>();
  for (const root of [start, ...adj.keys()]) {
    if (closed.has(root)) continue;
    const first = new Map<number, readonly number[]>();
    for (const path of simplePaths(adj, [root], closed)) {
      const end = path[path.length - 1] ?? -1;
      const known = first.get(end);
      if (known === undefined || byPath(path, known) < 0) first.set(end, path);
    }
    const paths = [...first.values()].sort(byPath);
    const ahead = closed.size;
    paths.forEach((path, i) => {
      const u = path[path.length - 1] ?? -1;
      const below = paths.filter((other) => other.length > path.length && other.includes(u)).length;
      disc[u] = 2 * (ahead + i) - (path.length - 1) + 1;
      fin[u] = disc[u] + 2 * below + 1;
      prev[u] = path[path.length - 2] ?? -1;
    });
    for (const node of first.keys()) closed.add(node);
  }
  return { disc, fin, prev };
}

/** Prints, per case and with restarts: discovery times, finish times and parents (-1 for a root). */
export const run: ListingRun = {
  expected: CASES.map(([adj, start]) => {
    const { disc, fin, prev } = referenceForest(adj, start);
    return [disc, fin, prev].map((list) => list.join(' ')).join(' | ');
  }),
  // The JS and Python listings call dfs themselves, so the whole listing runs once per case.
  js: (code) => `type Node = number;
function runCase(adj: number[][], start: Node): void {
const nodes = adj.map((_, u) => u);
const disc = adj.map(() => 0), fin = adj.map(() => 0), prev = adj.map(() => -1);
const visited = new Set<number>();
let time = 0;
const neighbours = (u: Node): number[] => adj[u];
${code}
console.log([disc, fin, prev].map((list) => list.join(' ')).join(' | '));
}
${CASES.map(([adj, start]) => `runCase(${jsLists(adj)}, ${start});`).join('\n')}
`,
  java: (code) => `import java.util.*;
import java.util.stream.*;
public class Main {
  static int[][] adj;
  static int[] nodes, disc, fin, prev;
  static Set<Integer> visited;
  static int time;
  static int[] neighbours(int u) { return adj[u]; }
${code}
  static String show(int[] values) { return Arrays.stream(values).mapToObj(String::valueOf).collect(Collectors.joining(" ")); }
  static void run(int[][] lists, int start) {
    adj = lists;
    nodes = IntStream.range(0, adj.length).toArray();
    disc = new int[adj.length];
    fin = new int[adj.length];
    prev = new int[adj.length];
    Arrays.fill(prev, -1);
    visited = new HashSet<>();
    time = 0;
    dfsFrom(start);
    System.out.println(show(disc) + " | " + show(fin) + " | " + show(prev));
  }
  public static void main(String[] args) {
${CASES.map(([adj, start]) => `    run(${javaLists(adj)}, ${start});`).join('\n')}
  }
}
`,
  python: (code) => `import runpy

CASES = [
${CASES.map(([adj, start]) => `    (${jsLists(adj)}, ${start}),`).join('\n')}
]
case = globals().get('case', 0)
adj, start = CASES[case]
nodes = range(len(adj))
disc = [0] * len(adj)
fin = [0] * len(adj)
prev = [-1] * len(adj)
visited = set()
time = 0

def neighbours(u):
    return adj[u]

${code}

print(' | '.join(' '.join(map(str, values)) for values in (disc, fin, prev)))
if case + 1 < len(CASES):
    runpy.run_path('main.py', init_globals={'case': case + 1})
`,
  cpp: (code) => `#include <iostream>
#include <string>
#include <unordered_set>
#include <vector>
using Lists = std::vector<std::vector<int>>;
struct Search {
  Lists adj;
  std::vector<int> nodes, disc, fin, prev;
  std::unordered_set<int> visited;
  int time = 0;
  explicit Search(const Lists& lists) : adj(lists), disc(lists.size()), fin(lists.size()), prev(lists.size(), -1) {
    for (int u = 0; u < std::ssize(lists); u++) nodes.push_back(u);
  }
  const std::vector<int>& neighbours(int u) const { return adj[u]; }
${code}
};
std::string show(const std::vector<int>& values) {
  std::string text;
  for (int value : values) text += (text.empty() ? "" : " ") + std::to_string(value);
  return text;
}
void run(const Lists& lists, int start) {
  Search search(lists);
  search.dfsFrom(start);
  std::cout << show(search.disc) << " | " << show(search.fin) << " | " << show(search.prev) << "\\n";
}
int main() {
${CASES.map(([adj, start]) => `  run(${cppLists(adj)}, ${start});`).join('\n')}
}
`,
};
