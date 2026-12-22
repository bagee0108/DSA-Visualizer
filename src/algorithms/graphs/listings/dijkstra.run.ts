import type { ListingRun } from '../../../listings/run';

type Edge = readonly [from: number, to: number, weight: number];
interface Case {
  readonly size: number;
  readonly edges: readonly Edge[];
  readonly start: number;
}

/** Reads the level's own edge format, "0-1:4"; a lone id is a node without edges. Undirected edges are listed both ways. */
function graph(g: string, start: number, directed = false): Case {
  const edges: Edge[] = [];
  let size = 0;
  for (const token of g.split(',')) {
    const [from = 0, to, weight = 0] = token.split(/[-:]/).map(Number);
    size = Math.max(size, from + 1, (to ?? 0) + 1);
    if (to === undefined) continue;
    edges.push([from, to, weight]);
    if (!directed) edges.push([to, from, weight]);
  }
  return { size, edges, start };
}

const SAMPLE = '0-1:4,0-2:1,2-1:2,1-3:1,2-3:5,3-4:3,2-4:8,4-5:2,3-5:6,6-7:1';
/**
 * The first is the level's default run, with stale entries and 6-7 unreached.
 * Weights are positive, so that a node's parent always settles before it: the
 * reference below relies on that. In the last two, 3 and 4 tie and 4 was pushed
 * first, and weights have decimals.
 */
const CASES: readonly Case[] = [
  graph(SAMPLE, 0),
  graph(SAMPLE, 5),
  graph(SAMPLE, 6),
  graph(SAMPLE, 0, true),
  graph(SAMPLE, 5, true),
  graph('0', 0),
  graph('0-1:1,0-2:1,1-3:1,2-3:1,3-4:2,2-4:3', 0),
  graph('0-1:10,0-2:1,2-3:1,3-4:1,4-1:1,2-1:8,3-1:5', 0),
  graph('0-1:2,0-2:1,2-4:2,1-3:1', 0),
  graph('0-1:2.5,0-2:0.5,2-1:1.25,1-3:0.25', 0),
];

/**
 * Distances by Floyd-Warshall. A node's parent is the first settled node with a
 * tight edge into it. Nodes settle in order of distance; of equals, the one
 * pushed first, which is the one whose parent settled first, then the lower id.
 */
function reference({ size, edges, start }: Case): string {
  const ids = Array.from({ length: size }, (_, i) => i);
  const d = ids.map((i) => ids.map((j) => (i === j ? 0 : Infinity)));
  const at = (i: number, j: number): number => d[i]?.[j] ?? Infinity;
  const set = (i: number, j: number, value: number): void => { (d[i] ?? [])[j] = value; };
  for (const [from, to, weight] of edges) set(from, to, Math.min(at(from, to), weight));
  for (const k of ids) for (const i of ids) for (const j of ids) set(i, j, Math.min(at(i, j), at(i, k) + at(k, j)));
  const order: number[] = [];
  const tight = (u: number, v: number): boolean => edges.some(([from, to, weight]) => from === u && to === v && at(start, u) + weight === at(start, v));
  const parentAt = (v: number): number => order.findIndex((u) => tight(u, v));
  const left = ids.filter((v) => at(start, v) < Infinity);
  while (left.length > 0) {
    left.sort((a, b) => at(start, a) - at(start, b) || parentAt(a) - parentAt(b) || a - b);
    order.push(left.shift() ?? -1);
  }
  const prev = ids.map((v) => order[parentAt(v)] ?? -1);
  return [order, ids.map((v) => (at(start, v) === Infinity ? -1 : at(start, v))), prev].map((list) => list.join(' ')).join(' | ');
}

/** Per node, its [neighbour, weight] pairs by neighbour id, each written by `pair`. */
function lists({ size, edges }: Case, pair: (to: number, weight: number) => string): string[] {
  return Array.from({ length: size }, (_, u) => edges.filter(([from]) => from === u).sort((a, b) => a[1] - b[1]).map(([, to, weight]) => pair(to, weight)).join(', '));
}
const plain = (sample: Case): string => `[${lists(sample, (to, weight) => `[${to}, ${weight}]`).map((list) => `[${list}]`).join(', ')}]`;

/**
 * Prints, per case: the order nodes are settled, distances (-1 when unreached),
 * and parents. Every queue here hands out equal distances in push order, as the
 * animation does.
 */
export const run: ListingRun = {
  expected: CASES.map(reference),
  js: (code) => `type Node = number;
class Queue {
  entries: [number, Node][] = [];
  get size(): number { return this.entries.length; }
  push(entry: [number, Node]): void { this.entries.push(entry); this.entries.sort((a, b) => a[0] - b[0]); }
  popMin(): [number, Node] { return this.entries.shift()!; }
}
let adj: [Node, number][][], nodes: Node[], dist: number[], prev: number[], settled: Set<Node>, pq: Queue;
function neighbours(u: Node): [Node, number][] { return adj[u]; }
${code}
for (const [lists, start] of [
${CASES.map((sample) => `  [${plain(sample)}, ${sample.start}],`).join('\n')}
] as [[Node, number][][], Node][]) {
  adj = lists;
  nodes = adj.map((_, u) => u);
  dist = [];
  prev = adj.map(() => -1);
  settled = new Set();
  pq = new Queue();
  dijkstra(start);
  console.log([[...settled], dist.map((d) => (d === Infinity ? -1 : d)), prev].map((list) => list.join(' ')).join(' | '));
}
`,
  java: (code) => `import java.util.*;
import java.util.stream.*;
public class Main {
  record Edge(int v, double w) {}
  static int pushes = 0;
  record Entry(double dist, int node, int seq) implements Comparable<Entry> {
    Entry(double dist, int node) { this(dist, node, pushes++); }
    public int compareTo(Entry o) { return dist != o.dist ? Double.compare(dist, o.dist) : Integer.compare(seq, o.seq); }
  }
  static Edge[][] adj;
  static int[] nodes, prev;
  static double[] dist;
  static List<Integer> settled;
  static PriorityQueue<Entry> pq;
  static Edge[] neighbours(int u) { return adj[u]; }
${code}
  static String fmt(double d) { return d == Double.POSITIVE_INFINITY ? "-1" : d == Math.rint(d) ? String.valueOf((long) d) : String.valueOf(d); }
  static String show(IntStream values) { return values.mapToObj(String::valueOf).collect(Collectors.joining(" ")); }
  static void run(Edge[][] lists, int start) {
    adj = lists;
    nodes = IntStream.range(0, adj.length).toArray();
    dist = new double[adj.length];
    prev = new int[adj.length];
    Arrays.fill(prev, -1);
    settled = new ArrayList<>();
    pq = new PriorityQueue<>();
    dijkstra(start);
    System.out.println(show(settled.stream().mapToInt(u -> u)) + " | "
        + Arrays.stream(dist).mapToObj(Main::fmt).collect(Collectors.joining(" ")) + " | " + show(Arrays.stream(prev)));
  }
  public static void main(String[] args) {
${CASES.map((sample) => `    run(new Edge[][] {${lists(sample, (to, weight) => `new Edge(${to}, ${weight})`).map((list) => `{${list}}`).join(', ')}}, ${sample.start});`).join('\n')}
  }
}
`,
  python: (code) => `import math
from heapq import heappop, heappush
from itertools import count

order = count()

def neighbours(u):
    return adj[u]

${code}

for adj, start in [
${CASES.map((sample) => `    (${plain(sample)}, ${sample.start}),`).join('\n')}
]:
    nodes = range(len(adj))
    dist = [0] * len(adj)
    prev = [-1] * len(adj)
    settled = []
    pq = []
    dijkstra(start)
    shown = [-1 if d == math.inf else f'{d:g}' for d in dist]
    print(' | '.join(' '.join(map(str, values)) for values in (settled, shown, prev)))
`,
  cpp: (code) => `#include <functional>
#include <iostream>
#include <limits>
#include <queue>
#include <sstream>
#include <string>
#include <tuple>
#include <utility>
#include <vector>
using Pair = std::pair<int, double>;
using Lists = std::vector<std::vector<Pair>>;
/** Smallest distance first; of equals, the one pushed first. */
struct Queue {
  using Item = std::tuple<double, int, int>;
  std::priority_queue<Item, std::vector<Item>, std::greater<>> items;
  int pushes = 0;
  bool empty() const { return items.empty(); }
  void push(std::pair<double, int> entry) { items.push({entry.first, pushes++, entry.second}); }
  std::pair<double, int> top() const { return {std::get<0>(items.top()), std::get<2>(items.top())}; }
  void pop() { items.pop(); }
};
struct Search {
  Lists adj;
  std::vector<int> nodes;
  std::vector<double> dist;
  std::vector<int> prev, settled;
  Queue pq;
  explicit Search(const Lists& lists) : adj(lists), dist(lists.size()), prev(lists.size(), -1) {
    for (int u = 0; u < std::ssize(lists); u++) nodes.push_back(u);
  }
  const std::vector<Pair>& neighbours(int u) const { return adj[u]; }
${code}
};
template <typename T>
std::string show(const std::vector<T>& values) {
  std::ostringstream text;
  for (std::size_t i = 0; i < values.size(); i++) {
    text << (i == 0 ? "" : " ");
    if (values[i] == std::numeric_limits<double>::infinity()) text << -1;
    else text << values[i];
  }
  return text.str();
}
void run(const Lists& lists, int start) {
  Search search(lists);
  search.dijkstra(start);
  std::cout << show(search.settled) << " | " << show(search.dist) << " | " << show(search.prev) << "\\n";
}
int main() {
${CASES.map((sample) => `  run(Lists{${lists(sample, (to, weight) => `Pair{${to}, ${weight}}`).map((list) => `std::vector<Pair>{${list}}`).join(', ')}}, ${sample.start});`).join('\n')}
}
`,
};
