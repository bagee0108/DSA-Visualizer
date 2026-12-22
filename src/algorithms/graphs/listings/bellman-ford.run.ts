import type { ListingRun } from '../../../listings/run';

type Edge = readonly [u: number, v: number, w: number];

interface Case {
  readonly n: number;
  readonly start: number;
  readonly edges: readonly Edge[];
}

/**
 * Directed graphs, the level's default run first. Each has one shortest path to
 * every node, so prev has one right answer, and at most one negative cycle.
 */
const CASES: readonly Case[] = [
  { n: 7, start: 0, edges: [[3, 4, 2], [2, 3, -2], [1, 2, 3], [0, 1, 4], [0, 2, 6], [1, 3, 5], [4, 5, -1], [2, 5, 4], [0, 6, 1], [6, 5, 2]] },
  // Dijkstra settles 1 at 2; the real distance is 1.
  { n: 4, start: 0, edges: [[1, 3, 3], [0, 1, 2], [0, 2, 5], [2, 1, -4]] },
  // The worst order: every one of the V-1 passes improves something, so the check pass runs and finds nothing.
  { n: 5, start: 0, edges: [[3, 4, 1], [2, 3, 1], [1, 2, 1], [0, 1, 1]] },
  // A negative cycle 1 2 3, reachable; 4 hangs off it.
  { n: 5, start: 0, edges: [[3, 4, 1], [0, 1, 4], [1, 2, 2], [2, 3, -3], [3, 1, -1]] },
  // The improving edge in the check pass leaves the cycle, so the walk back has to find its way in.
  { n: 6, start: 0, edges: [[4, 5, 1], [2, 4, 1], [0, 1, 1], [1, 2, -2], [2, 1, 1]] },
  // The same cycle, not reachable from the start: no harm done.
  { n: 5, start: 0, edges: [[0, 4, 7], [1, 2, 2], [2, 3, -3], [3, 1, -1]] },
  // Through the start itself, whose own distance drops below 0.
  { n: 2, start: 0, edges: [[0, 1, 1], [1, 0, -2]] },
  // From another start, with fractions and a node out of reach.
  { n: 4, start: 2, edges: [[2, 1, 0.5], [1, 3, 0.25], [2, 3, 1], [0, 1, 3]] },
  { n: 3, start: 1, edges: [] },
  { n: 1, start: 0, edges: [] },
];

/** Every simple cycle of negative weight that the start reaches, by trying every path; each from its smallest node. */
function negativeCycles({ n, start, edges }: Case): string[] {
  const reached = new Set([start]);
  for (let i = 0; i < n; i++) for (const [u, v] of edges) if (reached.has(u)) reached.add(v);
  const found: string[] = [];
  const extend = (path: readonly number[], weight: number): void => {
    for (const [u, v, w] of edges) {
      if (u !== path.at(-1)) continue;
      if (v === path[0] && weight + w < 0) found.push(`negative cycle ${path.join(' ')}, weight ${weight + w}`);
      if (v > (path[0] ?? 0) && !path.includes(v)) extend([...path, v], weight + w);
    }
  };
  for (const v of reached) extend([v], 0);
  return found;
}

/** Without a negative cycle: the cheapest of all simple paths from the start to each node, and the node before the last. */
function expected(graph: Case): string {
  const cycles = negativeCycles(graph);
  if (cycles.length > 1) throw new Error('the cases have at most one negative cycle, or the answer is not unique');
  if (cycles[0] !== undefined) return cycles[0];
  const best = Array.from({ length: graph.n }, () => ({ cost: Number.POSITIVE_INFINITY, before: -1, ties: 0 }));
  const walk = (path: readonly number[], cost: number): void => {
    const at = path.at(-1) ?? 0;
    const known = best[at];
    if (known !== undefined && cost < known.cost) best[at] = { cost, before: path.at(-2) ?? -1, ties: 1 };
    else if (known !== undefined && cost === known.cost) known.ties += 1;
    for (const [u, v, w] of graph.edges) if (u === at && !path.includes(v)) walk([...path, v], cost + w);
  };
  walk([graph.start], 0);
  if (best.some((entry) => entry.ties > 1)) throw new Error('the cases have one shortest path to each node, or prev is not unique');
  return `ok${best.map(({ cost, before }, v) => ` ${v}:${cost === Number.POSITIVE_INFINITY ? 'inf' : cost}<${before}`).join('')}`;
}

const calls = (open: string, close: string, line: (args: string) => string): string =>
  CASES.map(({ n, start, edges }) => line(`${start}, ${n}, ${open}${edges.map((edge) => `${open}${edge.join(', ')}${close}`).join(', ')}${close}`)).join('\n');

// Each program prints distances and prev, or, after false, the cycle that following prev runs into.
export const run: ListingRun = {
  expected: CASES.map(expected),
  js: (code) => `type Node = number;
type Edge = [Node, Node, number];
let nodes: Node[], edges: Edge[], dist: number[], prev: Node[];
${code}
function solve(start: Node, n: number, list: Edge[]): void {
  nodes = Array.from({ length: n }, (_, i) => i);
  edges = list;
  dist = [];
  prev = nodes.map(() => -1);
  if (bellmanFord(start)) {
    console.log('ok' + nodes.map((v) => \` \${v}:\${dist[v] === Infinity ? 'inf' : dist[v]}<\${prev[v]}\`).join(''));
    return;
  }
  for (const v of nodes) {
    let x = v;
    for (let i = 0; i < n && x !== -1; i++) x = prev[x];
    if (x === -1) continue;
    const loop = [x];
    for (let y = prev[x]; y !== x; y = prev[y]) loop.unshift(y);
    while (loop[0] !== Math.min(...loop)) loop.push(loop.shift()!);
    let weight = 0;
    for (const y of loop) weight += edges.find((edge) => edge[0] === prev[y] && edge[1] === y)![2];
    console.log(\`negative cycle \${loop.join(' ')}, weight \${weight}\`);
    return;
  }
}
${calls('[', ']', (args) => `solve(${args});`)}
`,
  java: (code) => `import java.util.*;
import java.util.stream.IntStream;

public class Main {
  record Edge(int u, int v, double w) {}
  static int[] nodes, prev;
  static double[] dist;
  static List<Edge> edges;
${code}
  static String fmt(double w) {
    if (w == Double.POSITIVE_INFINITY) return "inf";
    return w == Math.rint(w) ? String.valueOf((long) w) : String.valueOf(w);
  }
  static void solve(int start, int n, double[][] list) {
    nodes = IntStream.range(0, n).toArray();
    dist = new double[n];
    prev = new int[n];
    Arrays.fill(prev, -1);
    edges = new ArrayList<>();
    for (double[] e : list) edges.add(new Edge((int) e[0], (int) e[1], e[2]));
    if (bellmanFord(start)) {
      StringBuilder out = new StringBuilder("ok");
      for (int v : nodes) out.append(" " + v + ":" + fmt(dist[v]) + "<" + prev[v]);
      System.out.println(out);
      return;
    }
    for (int v : nodes) {
      int x = v;
      for (int i = 0; i < n && x != -1; i++) x = prev[x];
      if (x == -1) continue;
      LinkedList<Integer> loop = new LinkedList<>(List.of(x));
      for (int y = prev[x]; y != x; y = prev[y]) loop.addFirst(y);
      while (!loop.getFirst().equals(Collections.min(loop))) loop.addLast(loop.removeFirst());
      double weight = 0;
      StringBuilder out = new StringBuilder("negative cycle");
      for (int y : loop) {
        out.append(" " + y);
        for (Edge e : edges) if (e.u() == prev[y] && e.v() == y) weight += e.w();
      }
      System.out.println(out + ", weight " + fmt(weight));
      return;
    }
  }
  public static void main(String[] args) {
${calls('{', '}', (args) => `    solve(${args.replace('{', 'new double[][] {')});`)}
  }
}
`,
  python: (code) => `import math

nodes, edges, dist, prev = [], [], {}, {}


${code}


def solve(start, n, given):
    global nodes, edges, dist, prev
    nodes, edges, dist, prev = list(range(n)), given, {}, {}
    if bellman_ford(start):
        print('ok' + ''.join(f' {v}:{dist[v]:g}<{prev.get(v, -1)}' for v in nodes))
        return
    for x in nodes:
        for _ in nodes:
            x = prev.get(x, -1)
        if x == -1:
            continue
        loop = [x]
        while prev[loop[0]] != x:
            loop.insert(0, prev[loop[0]])
        at = loop.index(min(loop))
        loop = loop[at:] + loop[:at]
        weight = sum(w for u, v, w in edges if v in loop and prev[v] == u)
        print(f'negative cycle {" ".join(map(str, loop))}, weight {weight:g}')
        return


${calls('[', ']', (args) => `solve(${args})`)}
`,
  cpp: (code) => `#include <algorithm>
#include <iostream>
#include <limits>
#include <numeric>
#include <utility>
#include <vector>
namespace level {
struct Edge { int u; int v; double w; };
std::vector<int> nodes, prev;
std::vector<double> dist;
std::vector<Edge> edges;
${code}
void solve(int start, int n, std::vector<Edge> list) {
  nodes.resize(n);
  std::iota(nodes.begin(), nodes.end(), 0);
  dist.assign(n, 0);
  prev.assign(n, -1);
  edges = std::move(list);
  if (bellmanFord(start)) {
    std::cout << "ok";
    for (int v : nodes) std::cout << " " << v << ":" << dist[v] << "<" << prev[v];
    std::cout << "\\n";
    return;
  }
  for (int v : nodes) {
    int x = v;
    for (int i = 0; i < n && x != -1; i++) x = prev[x];
    if (x == -1) continue;
    std::vector<int> loop{x};
    for (int y = prev[x]; y != x; y = prev[y]) loop.insert(loop.begin(), y);
    std::ranges::rotate(loop, std::ranges::min_element(loop));
    double weight = 0;
    std::cout << "negative cycle";
    for (int y : loop) {
      std::cout << " " << y;
      for (const Edge& e : edges) if (e.u == prev[y] && e.v == y) weight += e.w;
    }
    std::cout << ", weight " << weight << "\\n";
    return;
  }
}
}
int main() {
${calls('{', '}', (args) => `  level::solve(${args.replace('{', 'std::vector<level::Edge>{')});`)}
}
`,
};
