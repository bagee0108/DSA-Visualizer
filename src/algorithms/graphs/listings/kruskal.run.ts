import type { ListingRun } from '../../../listings/run';

export type WeightedEdge = readonly [u: number, v: number, w: number];

export interface MstCase {
  readonly n: number;
  readonly edges: readonly WeightedEdge[];
}

/** Undirected graphs for Kruskal and Prim; the first is both levels' default run, the CLRS example. */
export const MST_CASES: readonly MstCase[] = [
  { n: 9, edges: [[0, 1, 4], [0, 7, 8], [1, 2, 8], [1, 7, 11], [2, 3, 7], [2, 5, 4], [2, 8, 2], [3, 4, 9], [3, 5, 14], [4, 5, 10], [5, 6, 2], [6, 7, 1], [6, 8, 6], [7, 8, 7]] },
  // All tied, and listed so that only the endpoint order can sort them.
  { n: 5, edges: [[4, 3, 1], [2, 4, 1], [3, 1, 1], [0, 3, 1], [2, 1, 1], [2, 0, 1], [1, 0, 1]] },
  // Two islands and a node on its own: a spanning forest.
  { n: 7, edges: [[4, 5, 2], [0, 1, 3], [1, 2, 3], [0, 2, 1], [3, 5, 2], [3, 4, 2]] },
  // Zero, negative and fractional weights.
  { n: 4, edges: [[0, 1, -2], [1, 2, 0], [2, 3, 0.5], [0, 3, 1.25], [0, 2, -3]] },
  // A star tightened from inside: most first offers are beaten later, so Prim meets stale entries.
  { n: 5, edges: [[0, 1, 1], [0, 2, 9], [0, 3, 9], [0, 4, 9], [1, 2, 2], [1, 3, 8], [2, 3, 3], [2, 4, 7], [3, 4, 4]] },
  { n: 2, edges: [[0, 1, 5]] },
  { n: 3, edges: [] },
  { n: 1, edges: [] },
];

/** The piece each node is in, by spreading the smallest id along the edges until nothing changes. */
function pieceOf(n: number, edges: readonly WeightedEdge[]): number[] {
  const piece = Array.from({ length: n }, (_, i) => i);
  for (let changed = true; changed; ) {
    changed = false;
    for (const [u, v] of edges) {
      const low = Math.min(piece[u] ?? 0, piece[v] ?? 0);
      if (piece[u] !== low || piece[v] !== low) changed = true;
      piece[u] = low;
      piece[v] = low;
    }
  }
  return piece;
}

export const piecesOf = ({ n, edges }: MstCase): number => new Set(pieceOf(n, edges)).size;

/** The least total weight of a spanning forest, from every subset of edges of the right size. */
export function leastWeight(graph: MstCase): number {
  const pieces = piecesOf(graph);
  let best = Number.POSITIVE_INFINITY;
  for (let mask = 0; mask < 1 << graph.edges.length; mask++) {
    const some = graph.edges.filter((_, i) => (mask >> i) & 1);
    if (some.length !== graph.n - pieces || piecesOf({ n: graph.n, edges: some }) !== pieces) continue;
    best = Math.min(best, some.reduce((sum, edge) => sum + edge[2], 0));
  }
  return best;
}

export const treeLines = (tree: readonly WeightedEdge[], total: number): string[] => [`tree${tree.map(([u, v, w]) => ` ${u}-${v}:${w}`).join('')}`, `weight ${total}`];

/** An edge is in the tree exactly when the edges sorted before it do not already connect its ends. */
function expected(graph: MstCase): string[] {
  const rank = ([u, v, w]: WeightedEdge): number => w * 10000 + Math.min(u, v) * 100 + Math.max(u, v);
  const before = (edge: WeightedEdge): WeightedEdge[] => graph.edges.filter((other) => rank(other) < rank(edge));
  const kept = graph.edges.filter((edge) => {
    const piece = pieceOf(graph.n, before(edge));
    return piece[edge[0]] !== piece[edge[1]];
  });
  return treeLines(kept.sort((a, b) => rank(a) - rank(b)), leastWeight(graph));
}

const calls = (open: string, close: string, line: (args: string) => string): string =>
  MST_CASES.map((graph) => line(`${graph.n}, ${piecesOf(graph)}, ${open}${graph.edges.map((edge) => `${open}${edge.join(', ')}${close}`).join(', ')}${close}`)).join('\n');

export const run: ListingRun = {
  expected: MST_CASES.flatMap(expected),
  js: (code) => `type Edge = [number, number, number];
let nodes: number[], edges: Edge[], components: number, parent: number[], rank: number[];
const byWeight = (a: Edge, b: Edge) => a[2] - b[2] || Math.min(a[0], a[1]) - Math.min(b[0], b[1]) || Math.max(a[0], a[1]) - Math.max(b[0], b[1]);
function find(x: number): number {
  return parent[x] === x ? x : (parent[x] = find(parent[x]));
}
function union(a: number, b: number): void {
  if (rank[a] < rank[b]) [a, b] = [b, a];
  parent[b] = a;
  if (rank[a] === rank[b]) rank[a] += 1;
}
${code}
function solve(n: number, pieces: number, list: Edge[]): void {
  nodes = Array.from({ length: n }, (_, i) => i);
  components = pieces;
  edges = list;
  parent = [...nodes];
  rank = nodes.map(() => 0);
  const tree = kruskal();
  console.log('tree' + tree.map(([u, v, w]) => \` \${u}-\${v}:\${w}\`).join(''));
  console.log('weight ' + tree.reduce((sum, edge) => sum + edge[2], 0));
}
${calls('[', ']', (args) => `solve(${args});`)}
`,
  java: (code) => `import java.util.*;

public class Main {
  record Edge(int u, int v, double w) {}
  static int[] nodes, parent, rank;
  static int components;
  static List<Edge> edges;
  static Comparator<Edge> byWeight = Comparator.comparingDouble(Edge::w)
      .thenComparingInt(e -> Math.min(e.u(), e.v())).thenComparingInt(e -> Math.max(e.u(), e.v()));
  static int find(int x) {
    return parent[x] == x ? x : (parent[x] = find(parent[x]));
  }
  static void union(int a, int b) {
    if (rank[a] < rank[b]) { int t = a; a = b; b = t; }
    parent[b] = a;
    if (rank[a] == rank[b]) rank[a]++;
  }
${code}
  static String fmt(double w) {
    return w == Math.rint(w) ? String.valueOf((long) w) : String.valueOf(w);
  }
  static void solve(int n, int pieces, double[][] list) {
    nodes = new int[n];
    parent = new int[n];
    rank = new int[n];
    for (int i = 0; i < n; i++) nodes[i] = parent[i] = i;
    components = pieces;
    edges = new ArrayList<>();
    for (double[] e : list) edges.add(new Edge((int) e[0], (int) e[1], e[2]));
    StringBuilder out = new StringBuilder("tree");
    double total = 0;
    for (Edge e : kruskal()) {
      out.append(" " + e.u() + "-" + e.v() + ":" + fmt(e.w()));
      total += e.w();
    }
    System.out.println(out);
    System.out.println("weight " + fmt(total));
  }
  public static void main(String[] args) {
${calls('{', '}', (args) => `    solve(${args.replace('{', 'new double[][] {')});`)}
  }
}
`,
  python: (code) => `Edge = tuple[int, int, float]
nodes, edges, components, parent, rank = [], [], 0, [], []


def by_weight(edge):
    u, v, w = edge
    return w, min(u, v), max(u, v)


def find(x):
    if parent[x] != x:
        parent[x] = find(parent[x])
    return parent[x]


def union(a, b):
    if rank[a] < rank[b]:
        a, b = b, a
    parent[b] = a
    if rank[a] == rank[b]:
        rank[a] += 1


${code}


def solve(n, pieces, given):
    global nodes, edges, components, parent, rank
    nodes, edges, components = list(range(n)), given, pieces
    parent, rank = list(range(n)), [0] * n
    tree = kruskal()
    print('tree' + ''.join(f' {u}-{v}:{w:g}' for u, v, w in tree))
    print(f'weight {sum(w for _, _, w in tree):g}')


${calls('[', ']', (args) => `solve(${args})`)}
`,
  cpp: (code) => `#include <algorithm>
#include <iostream>
#include <numeric>
#include <tuple>
#include <utility>
#include <vector>
namespace level {
struct Edge { int u; int v; double w; };
std::vector<int> nodes, parent, rank;
std::vector<Edge> edges;
int components = 0;
bool byWeight(const Edge& a, const Edge& b) {
  return std::tuple(a.w, std::min(a.u, a.v), std::max(a.u, a.v)) < std::tuple(b.w, std::min(b.u, b.v), std::max(b.u, b.v));
}
int find(int x) {
  return parent[x] == x ? x : (parent[x] = find(parent[x]));
}
void unite(int a, int b) {
  if (rank[a] < rank[b]) std::swap(a, b);
  parent[b] = a;
  if (rank[a] == rank[b]) rank[a]++;
}
${code}
void solve(int n, int pieces, std::vector<Edge> list) {
  nodes.resize(n);
  std::iota(nodes.begin(), nodes.end(), 0);
  parent = nodes;
  rank.assign(n, 0);
  components = pieces;
  edges = std::move(list);
  double total = 0;
  std::cout << "tree";
  for (const Edge& e : kruskal()) {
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
