import type { ListingRun } from '../../../listings/run';
import { leastWeight, MST_CASES, treeLines, type MstCase, type WeightedEdge } from './kruskal.run';

/** The graphs Kruskal runs on, from node 0 (the level's default), and two from another start. */
const CASES: readonly (readonly [start: number, graph: MstCase])[] = [
  ...MST_CASES.map((graph) => [0, graph] as const),
  ...MST_CASES.slice(0, 1).map((graph) => [4, graph] as const),
  ...MST_CASES.slice(2, 3).map((graph) => [6, graph] as const),
];

const both = ({ edges }: MstCase): WeightedEdge[] => edges.flatMap(([u, v, w]): WeightedEdge[] => [[u, v, w], [v, u, w]]);

/**
 * Prim without keys or a queue: look at every edge leaving the tree, take the
 * lightest. Of equal ones the listing's queue gives the one pushed first: from
 * the node that joined earliest, then to the smallest neighbour.
 */
function expected([start, graph]: readonly [number, MstCase]): string[] {
  const joined: number[] = [];
  const tree: WeightedEdge[] = [];
  for (const root of [start, ...Array.from({ length: graph.n }, (_, i) => i)]) {
    if (joined.includes(root)) continue;
    joined.push(root);
    for (;;) {
      const leaving = both(graph).filter(([u, v]) => joined.includes(u) && !joined.includes(v));
      const [best] = leaving.sort((a, b) => a[2] - b[2] || joined.indexOf(a[0]) - joined.indexOf(b[0]) || a[1] - b[1]);
      if (best === undefined) break;
      joined.push(best[1]);
      tree.push(best);
    }
  }
  return treeLines(tree, leastWeight(graph));
}

const calls = (open: string, close: string, line: (args: string) => string): string =>
  CASES.map(([start, graph]) => {
    const edges = both(graph).sort((a, b) => a[0] - b[0] || a[1] - b[1]);
    return line(`${start}, ${graph.n}, ${open}${edges.map((edge) => `${open}${edge.join(', ')}${close}`).join(', ')}${close}`);
  }).join('\n');

export const run: ListingRun = {
  expected: CASES.flatMap(expected),
  js: (code) => `type Node = number;
type Edge = [Node, Node, number];
class Queue {
  items: [number, Node][] = [];
  get size() { return this.items.length; }
  push(item: [number, Node]) { this.items.push(item); }
  popMin(): [number, Node] {
    const at = this.items.reduce((best, item, i) => (item[0] < this.items[best][0] ? i : best), 0);
    return this.items.splice(at, 1)[0];
  }
}
let nodes: Node[], out: Edge[], key: number[], via: Edge[], tree: Edge[], inTree: Set<Node>, pq: Queue;
const neighbours = (u: Node) => out.filter((edge) => edge[0] === u).map(([, v, w]) => [v, w] as [Node, number]);
${code}
function solve(start: Node, n: number, list: Edge[]): void {
  nodes = Array.from({ length: n }, (_, i) => i);
  out = list;
  key = [];
  via = [];
  tree = [];
  inTree = new Set();
  pq = new Queue();
  const found = prim(start);
  console.log('tree' + found.map(([u, v, w]) => \` \${u}-\${v}:\${w}\`).join(''));
  console.log('weight ' + found.reduce((sum, edge) => sum + edge[2], 0));
}
${calls('[', ']', (args) => `solve(${args});`)}
`,
  java: (code) => `import java.util.*;
import java.util.stream.IntStream;

public class Main {
  record Edge(int u, int v, double w) {}
  static int pushes = 0;
  /** Lowest key first; of equal keys, the one pushed first. */
  record Entry(double key, int node, int seq) implements Comparable<Entry> {
    Entry(double key, int node) { this(key, node, pushes++); }
    public int compareTo(Entry o) { return key != o.key ? Double.compare(key, o.key) : Integer.compare(seq, o.seq); }
  }
  static int[] nodes;
  static double[] key;
  static Edge[] via;
  static Set<Integer> inTree;
  static List<Edge> tree, out;
  static PriorityQueue<Entry> pq;
  static List<Edge> neighbours(int u) {
    return out.stream().filter(e -> e.u() == u).toList();
  }
${code}
  static String fmt(double w) {
    return w == Math.rint(w) ? String.valueOf((long) w) : String.valueOf(w);
  }
  static void solve(int start, int n, double[][] list) {
    nodes = IntStream.range(0, n).toArray();
    key = new double[n];
    via = new Edge[n];
    inTree = new HashSet<>();
    tree = new ArrayList<>();
    pq = new PriorityQueue<>();
    out = new ArrayList<>();
    for (double[] e : list) out.add(new Edge((int) e[0], (int) e[1], e[2]));
    StringBuilder text = new StringBuilder("tree");
    double total = 0;
    for (Edge e : prim(start)) {
      text.append(" " + e.u() + "-" + e.v() + ":" + fmt(e.w()));
      total += e.w();
    }
    System.out.println(text);
    System.out.println("weight " + fmt(total));
  }
  public static void main(String[] args) {
${calls('{', '}', (args) => `    solve(${args.replace('{', 'new double[][] {')});`)}
  }
}
`,
  python: (code) => `import math
from heapq import heappop, heappush
from itertools import count

Edge = tuple[int, int, float]
nodes, out, key, via, in_tree, tree, pq, order = [], [], {}, {}, set(), [], [], count()


def neighbours(u):
    return [(v, w) for a, v, w in out if a == u]


${code}


def solve(start, n, given):
    global nodes, out, key, via, in_tree, tree, pq
    nodes, out, key, via, in_tree, tree, pq = list(range(n)), given, {}, {}, set(), [], []
    found = prim(start)
    print('tree' + ''.join(f' {u}-{v}:{w:g}' for u, v, w in found))
    print(f'weight {sum(w for _, _, w in found):g}')


${calls('[', ']', (args) => `solve(${args})`)}
`,
  cpp: (code) => `#include <functional>
#include <iostream>
#include <limits>
#include <numeric>
#include <optional>
#include <queue>
#include <set>
#include <tuple>
#include <utility>
#include <vector>
namespace level {
struct Edge { int u; int v; double w; };
/** Lowest key first; of equal keys, the one pushed first. */
struct Queue {
  using Item = std::tuple<double, int, int>;
  std::priority_queue<Item, std::vector<Item>, std::greater<>> items;
  int pushes = 0;
  bool empty() const { return items.empty(); }
  void push(std::pair<double, int> entry) { items.push({entry.first, pushes++, entry.second}); }
  std::pair<double, int> top() const { return {std::get<0>(items.top()), std::get<2>(items.top())}; }
  void pop() { items.pop(); }
};
std::vector<int> nodes;
std::vector<double> key;
std::vector<std::optional<Edge>> via;
std::set<int> inTree;
std::vector<Edge> tree, out;
Queue pq;
std::vector<std::pair<int, double>> neighbours(int u) {
  std::vector<std::pair<int, double>> found;
  for (const Edge& e : out) if (e.u == u) found.push_back({e.v, e.w});
  return found;
}
${code}
void solve(int start, int n, std::vector<Edge> list) {
  nodes.resize(n);
  std::iota(nodes.begin(), nodes.end(), 0);
  key.assign(n, 0);
  via.assign(n, std::nullopt);
  inTree.clear();
  tree.clear();
  pq = Queue();
  out = std::move(list);
  double total = 0;
  std::cout << "tree";
  for (const Edge& e : prim(start)) {
    std::cout << " " << e.u << "-" << e.v << ":" << e.w;
    total += e.w;
  }
  std::cout << "\\nweight " << total << "\\n";
}
}
int main() {
${calls('{', '}', (args) => `  level::solve(${args.replace('{', 'std::vector<level::Edge>{')});`)}
}
`,
};
