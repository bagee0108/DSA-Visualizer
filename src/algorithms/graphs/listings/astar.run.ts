import type { ListingRun } from '../../../listings/run';

type Kind = 'manhattan' | 'euclidean' | 'octile' | 'zero';

const DEFAULT = '........../....#...../.S..#...G./....#...../....#...../..........';
/** The level's "When the heuristic overestimates" map: Manhattan with diagonals finds 7.4, the shortest is 6.2. */
const OVERESTIMATE = '.....S/#...#./....../G...../##..##';
const ROUGH = 'S..#....../.#...##.../..#....#../#...#...#./..#...#..G';

/** Map, heuristic, and whether diagonal moves are allowed; the first is the level's default run. */
const CASES: readonly (readonly [map: string, kind: Kind, diagonal: boolean])[] = [
  [DEFAULT, 'manhattan', false],
  [DEFAULT, 'zero', false],
  [DEFAULT, 'octile', true],
  [DEFAULT, 'euclidean', true],
  [OVERESTIMATE, 'manhattan', true],
  [OVERESTIMATE, 'octile', true],
  [ROUGH, 'manhattan', false],
  [ROUGH, 'euclidean', true],
  [ROUGH, 'zero', true],
  // The square left of G is reached a dearer way first, so its old entry surfaces stale.
  ['S...../....../....../....#G', 'octile', true],
  // Walled in: no path, with and without diagonals; the corner cannot be cut.
  ['S...../...###/...#G#/...###', 'manhattan', false],
  ['S#./#../..G', 'octile', true],
  ['SG', 'manhattan', false],
];

interface Grid {
  readonly rows: number;
  readonly cols: number;
  readonly walls: string;
  readonly start: number;
  readonly goal: number;
  /** The estimate for every square, worked out here once so that no language's square root is compared with another's. */
  readonly h: readonly number[];
  readonly diagonal: boolean;
}

function gridOf([map, kind, diagonal]: (typeof CASES)[number]): Grid {
  const rows = map.split('/').length;
  const walls = map.replaceAll('/', '');
  const cols = walls.length / rows;
  const goal = walls.indexOf('G');
  const h = Array.from(walls, (_, at) => {
    const down = Math.abs(Math.floor(at / cols) - Math.floor(goal / cols));
    const across = Math.abs((at % cols) - (goal % cols));
    if (kind === 'manhattan') return down + across;
    if (kind === 'euclidean') return Math.sqrt(down * down + across * across);
    if (kind === 'octile') return Math.max(down, across) + (Math.SQRT2 - 1) * Math.min(down, across);
    return 0;
  });
  return { rows, cols, walls, start: walls.indexOf('S'), goal, h, diagonal };
}

/** North, east, south, west, then clockwise from north-east, as the level looks round. */
const STEPS: readonly (readonly [number, number])[] = [[-1, 0], [0, 1], [1, 0], [0, -1], [-1, 1], [1, 1], [1, -1], [-1, -1]];

function movesFrom({ rows, cols, walls, diagonal }: Grid, at: number): (readonly [to: number, cost: number])[] {
  const row = Math.floor(at / cols);
  const col = at % cols;
  const free = (r: number, c: number): boolean => r >= 0 && r < rows && c >= 0 && c < cols && walls[r * cols + c] !== '#';
  return STEPS.slice(0, diagonal ? 8 : 4)
    .filter(([dr, dc]) => free(row + dr, col + dc) && free(row + dr, col) && free(row, col + dc))
    .map(([dr, dc]) => [at + dr * cols + dc, dr !== 0 && dc !== 0 ? Math.SQRT2 : 1]);
}

/** The cost of a shortest way to G: relax every move until nothing changes. */
function shortest(grid: Grid): number {
  const cost = Array.from(grid.walls, (_, at) => (at === grid.start ? 0 : Number.POSITIVE_INFINITY));
  for (let changed = true; changed; ) {
    changed = false;
    for (let u = 0; u < cost.length; u++) {
      if (grid.walls[u] === '#') continue;
      for (const [v, step] of movesFrom(grid, u)) {
        if ((cost[u] ?? 0) + step < (cost[v] ?? 0) - 1e-9) {
          cost[v] = (cost[u] ?? 0) + step;
          changed = true;
        }
      }
    }
  }
  return cost[grid.goal] ?? 0;
}

/**
 * The path and how many squares are expanded, from A* without a queue: one
 * entry per open square, all of them looked at for the lowest f, a tie going to
 * the one written longest ago. The cost of the path has to be the shortest
 * there is, found separately, unless the heuristic can overestimate.
 */
function expected(sample: (typeof CASES)[number]): string {
  const grid = gridOf(sample);
  const open = new Map<number, { readonly g: number; readonly path: readonly number[] }>([[grid.start, { g: 0, path: [grid.start] }]]);
  const closed = new Set<number>();
  const best = shortest(grid);
  while (open.size > 0) {
    // A Map keeps the order its entries were added in; sort is stable, so ties stay in it.
    const f = ([at, entry]: readonly [number, { readonly g: number }]): number => entry.g + (grid.h[at] ?? 0);
    const [u, entry] = [...open].sort((a, b) => f(a) - f(b))[0] ?? [0, { g: 0, path: [] }];
    if (u === grid.goal) {
      const mayOverestimate = sample[1] === 'manhattan' && sample[2];
      if (mayOverestimate !== entry.g > best + 1e-9) throw new Error(`${sample[0]}: the path costs ${entry.g}, the shortest ${best}`);
      return `${entry.path.join(' ')} costs ${(mayOverestimate ? entry.g : best).toFixed(3)}, ${closed.size} expanded`;
    }
    open.delete(u);
    closed.add(u);
    for (const [v, step] of movesFrom(grid, u)) {
      if (closed.has(v) || entry.g + step >= (open.get(v)?.g ?? Number.POSITIVE_INFINITY)) continue;
      open.delete(v);
      open.set(v, { g: entry.g + step, path: [...entry.path, v] });
    }
  }
  if (best !== Number.POSITIVE_INFINITY) throw new Error(`${sample[0]}: there is a way`);
  return `no way, ${closed.size} expanded`;
}

const calls = (yes: string, no: string, list: (values: string) => string, line: (args: string) => string): string =>
  CASES.map((sample) => {
    const { cols, walls, start, goal, h, diagonal } = gridOf(sample);
    return line(`"${walls}", ${cols}, ${start}, ${goal}, ${diagonal ? yes : no}, ${list(h.join(', '))}`);
  }).join('\n');

export const run: ListingRun = {
  expected: CASES.map(expected),
  js: (code) => `type Square = number;
class Queue {
  items: [number, Square][] = [];
  get size() { return this.items.length; }
  push(item: [number, Square]) { this.items.push(item); }
  popMin(): [number, Square] {
    const at = this.items.reduce((best, item, i) => (item[0] < this.items[best][0] ? i : best), 0);
    return this.items.splice(at, 1)[0];
  }
}
let walls: string, cols: number, diagonal: boolean, estimate: number[];
let g: number[], prev: Square[], closed: Set<Square>, open: Queue;
const STEPS = [[-1, 0], [0, 1], [1, 0], [0, -1], [-1, 1], [1, 1], [1, -1], [-1, -1]];
const h = (v: Square) => estimate[v];
const free = (r: number, c: number) => r >= 0 && r < walls.length / cols && c >= 0 && c < cols && walls[r * cols + c] !== '#';
function moves(u: Square): [Square, number][] {
  const r = Math.floor(u / cols), c = u % cols, found: [Square, number][] = [];
  for (const [dr, dc] of STEPS.slice(0, diagonal ? 8 : 4)) {
    if (free(r + dr, c + dc) && free(r + dr, c) && free(r, c + dc)) found.push([u + dr * cols + dc, dr !== 0 && dc !== 0 ? Math.SQRT2 : 1]);
  }
  return found;
}
function pathTo(goal: Square): Square[] {
  const path = [goal];
  while (prev[path[0]] !== -1) path.unshift(prev[path[0]]);
  return path;
}
${code}
function solve(map: string, width: number, start: Square, goal: Square, eight: boolean, hs: number[]): void {
  [walls, cols, diagonal, estimate] = [map, width, eight, hs];
  g = hs.map(() => Infinity);
  prev = hs.map(() => -1);
  closed = new Set();
  open = new Queue();
  const path = aStar(start, goal);
  console.log((path === null ? 'no way' : \`\${path.join(' ')} costs \${g[goal].toFixed(3)}\`) + \`, \${closed.size} expanded\`);
}
${calls('true', 'false', (values) => `[${values}]`, (args) => `solve(${args});`)}
`,
  java: (code) => `import java.util.*;
import java.util.stream.Collectors;

public class Main {
  static int pushes = 0;
  /** Lowest f first; of equal ones, the one pushed first. */
  record Entry(double f, int square, int seq) implements Comparable<Entry> {
    Entry(double f, int square) { this(f, square, pushes++); }
    public int compareTo(Entry o) { return f != o.f ? Double.compare(f, o.f) : Integer.compare(seq, o.seq); }
  }
  record Move(int to, double step) {}
  static final int[][] STEPS = {{-1, 0}, {0, 1}, {1, 0}, {0, -1}, {-1, 1}, {1, 1}, {1, -1}, {-1, -1}};
  static String walls;
  static int cols;
  static boolean diagonal;
  static double[] estimate, g;
  static int[] prev;
  static Set<Integer> closed;
  static PriorityQueue<Entry> open;
  static double h(int v) {
    return estimate[v];
  }
  static boolean free(int r, int c) {
    return r >= 0 && r < walls.length() / cols && c >= 0 && c < cols && walls.charAt(r * cols + c) != '#';
  }
  static List<Move> moves(int u) {
    List<Move> found = new ArrayList<>();
    int r = u / cols, c = u % cols;
    for (int i = 0; i < (diagonal ? 8 : 4); i++) {
      int dr = STEPS[i][0], dc = STEPS[i][1];
      if (free(r + dr, c + dc) && free(r + dr, c) && free(r, c + dc)) found.add(new Move(u + dr * cols + dc, i < 4 ? 1 : Math.sqrt(2)));
    }
    return found;
  }
  static List<Integer> pathTo(int goal) {
    LinkedList<Integer> path = new LinkedList<>();
    for (int at = goal; at != -1; at = prev[at]) path.addFirst(at);
    return path;
  }
${code}
  static void solve(String map, int width, int start, int goal, boolean eight, double[] hs) {
    walls = map;
    cols = width;
    diagonal = eight;
    estimate = hs;
    g = new double[hs.length];
    Arrays.fill(g, Double.POSITIVE_INFINITY);
    prev = new int[hs.length];
    Arrays.fill(prev, -1);
    closed = new HashSet<>();
    open = new PriorityQueue<>();
    List<Integer> path = aStar(start, goal);
    String found = path == null ? "no way"
        : path.stream().map(String::valueOf).collect(Collectors.joining(" ")) + String.format(Locale.ROOT, " costs %.3f", g[goal]);
    System.out.println(found + ", " + closed.size() + " expanded");
  }
  public static void main(String[] args) {
${calls('true', 'false', (values) => `new double[] {${values}}`, (args) => `    solve(${args});`)}
  }
}
`,
  python: (code) => `import math
from heapq import heappop, heappush
from itertools import count

STEPS = [(-1, 0), (0, 1), (1, 0), (0, -1), (-1, 1), (1, 1), (1, -1), (-1, -1)]
walls, cols, diagonal, estimate = '', 0, False, []
g, prev, closed, open_set, order = [], [], set(), [], count()


def h(v):
    return estimate[v]


def free(r, c):
    return 0 <= r < len(walls) // cols and 0 <= c < cols and walls[r * cols + c] != '#'


def moves(u):
    r, c = divmod(u, cols)
    for dr, dc in STEPS[:8 if diagonal else 4]:
        if free(r + dr, c + dc) and free(r + dr, c) and free(r, c + dc):
            yield u + dr * cols + dc, math.sqrt(2) if dr and dc else 1


def path_to(goal):
    path = [goal]
    while prev[path[-1]] != -1:
        path.append(prev[path[-1]])
    return path[::-1]


${code}


def solve(given, width, start, goal, eight, hs):
    global walls, cols, diagonal, estimate, g, prev, closed, open_set
    walls, cols, diagonal, estimate = given, width, eight, hs
    g, prev, closed, open_set = [math.inf] * len(hs), [-1] * len(hs), set(), []
    path = a_star(start, goal)
    found = 'no way' if path is None else f'{" ".join(map(str, path))} costs {g[goal]:.3f}'
    print(f'{found}, {len(closed)} expanded')


${calls('True', 'False', (values) => `[${values}]`, (args) => `solve(${args})`)}
`,
  cpp: (code) => `#include <cmath>
#include <functional>
#include <iomanip>
#include <iostream>
#include <limits>
#include <optional>
#include <queue>
#include <set>
#include <string>
#include <tuple>
#include <utility>
#include <vector>
namespace level {
/** Lowest f first; of equal ones, the one pushed first. */
struct Queue {
  using Item = std::tuple<double, int, int>;
  std::priority_queue<Item, std::vector<Item>, std::greater<>> items;
  int pushes = 0;
  bool empty() const { return items.empty(); }
  void push(std::pair<double, int> entry) { items.push({entry.first, pushes++, entry.second}); }
  std::pair<double, int> top() const { return {std::get<0>(items.top()), std::get<2>(items.top())}; }
  void pop() { items.pop(); }
};
const std::vector<std::pair<int, int>> STEPS{{-1, 0}, {0, 1}, {1, 0}, {0, -1}, {-1, 1}, {1, 1}, {1, -1}, {-1, -1}};
std::string walls;
int cols = 0;
bool diagonal = false;
std::vector<double> estimate, g;
std::vector<int> prev;
std::set<int> closed;
Queue open;
double h(int v) {
  return estimate[v];
}
bool isFree(int r, int c) {
  return r >= 0 && r < static_cast<int>(walls.size()) / cols && c >= 0 && c < cols && walls[r * cols + c] != '#';
}
std::vector<std::pair<int, double>> moves(int u) {
  std::vector<std::pair<int, double>> found;
  const int r = u / cols, c = u % cols;
  for (int i = 0; i < (diagonal ? 8 : 4); i++) {
    const auto [dr, dc] = STEPS[i];
    if (isFree(r + dr, c + dc) && isFree(r + dr, c) && isFree(r, c + dc)) found.push_back({u + dr * cols + dc, i < 4 ? 1.0 : std::sqrt(2.0)});
  }
  return found;
}
std::vector<int> pathTo(int goal) {
  std::vector<int> path;
  for (int at = goal; at != -1; at = prev[at]) path.insert(path.begin(), at);
  return path;
}
${code}
void solve(const std::string& map, int width, int start, int goal, bool eight, const std::vector<double>& hs) {
  walls = map;
  cols = width;
  diagonal = eight;
  estimate = hs;
  g.assign(hs.size(), std::numeric_limits<double>::infinity());
  prev.assign(hs.size(), -1);
  closed.clear();
  open = Queue();
  if (const auto path = aStar(start, goal)) {
    for (int at : *path) std::cout << at << " ";
    std::cout << "costs " << std::fixed << std::setprecision(3) << g[goal];
  } else {
    std::cout << "no way";
  }
  std::cout << ", " << closed.size() << " expanded\\n";
}
}
int main() {
${calls('true', 'false', (values) => `{${values}}`, (args) => `  level::solve(${args});`)}
}
`,
};
