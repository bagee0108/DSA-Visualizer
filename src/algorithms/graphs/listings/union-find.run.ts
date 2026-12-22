import type { ListingRun } from '../../../listings/run';

/** [a, b] is a union, [x] a find. */
type Op = readonly [number, number] | readonly [number];
interface Case {
  readonly size: number;
  readonly ops: readonly Op[];
}

const DEFAULT: readonly Op[] = [[0, 1], [2, 3], [0, 2], [4, 5], [6, 7], [4, 6], [0, 4], [8, 9], [1, 9], [3, 5]];
/** Equal ranks at every union: the deepest tree eight nodes can make, with node 7 three hops down. */
const DEEPEST: readonly Op[] = [[0, 1], [2, 3], [4, 5], [6, 7], [0, 2], [4, 6], [0, 4]];

/** The first is the level's default run. */
const CASES: readonly Case[] = [
  { size: 10, ops: [...DEFAULT, [7], [3], [0]] },
  { size: 8, ops: [...DEEPEST, [7], [7], [5]] },
  { size: 1, ops: [[0]] },
  { size: 5, ops: [[0, 1], [2, 0], [3, 2], [1, 3], [4], [4, 4]] },
  { size: 6, ops: [[5, 4], [4, 3], [2, 1], [1, 5], [0, 2], [0, 5]] },
];

/**
 * The textbook recursive version, which shares no code with the listings: find
 * compresses as it returns, and union swaps the two roots so the taller is
 * first. The answer to each union comes from set labels alone, relabelled.
 */
function reference({ size, ops }: Case): string[] {
  const parent = Array.from({ length: size }, (_, i) => i);
  const rank = parent.map(() => 0);
  let label = [...parent];
  const find = (x: number): number => {
    const up = parent[x] ?? x;
    return up === x ? x : (parent[x] = find(up));
  };
  return ops.map((op) => {
    const [a, b] = op;
    let answer: string | number = find(a);
    if (b !== undefined) {
      answer = label[a] === label[b] ? 'same' : 'join';
      const [from, to] = [label[b], label[a] ?? 0];
      label = label.map((own) => (own === from ? to : own));
      let [top, child] = [find(a), find(b)];
      if (top !== child) {
        if ((rank[top] ?? 0) < (rank[child] ?? 0)) [top, child] = [child, top];
        parent[child] = top;
        if (rank[top] === rank[child]) rank[top] = (rank[top] ?? 0) + 1;
      }
    }
    return `${answer} | ${parent.join(' ')} | ${rank.join(' ')}`;
  });
}

/** One call per case to start it, then one per operation. */
function calls(start: (size: number) => string, union: (a: number, b: number) => string, find: (x: number) => string): string {
  return CASES.flatMap(({ size, ops }) => [start(size), ...ops.map(([a, b]) => (b === undefined ? find(a) : union(a, b)))]).join('\n');
}

/** Prints, after each operation: its answer, every parent pointer, and every rank. */
export const run: ListingRun = {
  expected: CASES.flatMap(reference),
  js: (code) => `type Node = number;
let parent: Node[], rank: number[];
${code}
function start(size: number): void { parent = Array.from({ length: size }, (_, i) => i); rank = parent.map(() => 0); }
function show(answer: string | number): void { console.log(answer + ' | ' + parent.join(' ') + ' | ' + rank.join(' ')); }
${calls((size) => `start(${size});`, (a, b) => `show(union(${a}, ${b}) ? 'join' : 'same');`, (x) => `show(find(${x}));`)}
`,
  java: (code) => `import java.util.*;
import java.util.stream.*;
public class Main {
  static int[] parent, rank;
${code}
  static void start(int size) { parent = IntStream.range(0, size).toArray(); rank = new int[size]; }
  static String join(int[] values) { return Arrays.stream(values).mapToObj(String::valueOf).collect(Collectors.joining(" ")); }
  static void show(Object answer) { System.out.println(answer + " | " + join(parent) + " | " + join(rank)); }
  public static void main(String[] args) {
${calls((size) => `    start(${size});`, (a, b) => `    show(union(${a}, ${b}) ? "join" : "same");`, (x) => `    show(find(${x}));`)}
  }
}
`,
  python: (code) => `${code}


def start(size):
    global parent, rank
    parent = list(range(size))
    rank = [0] * size

def show(answer):
    print(answer, '|', *parent, '|', *rank)

${calls((size) => `start(${size})`, (a, b) => `show('join' if union(${a}, ${b}) else 'same')`, (x) => `show(find(${x}))`)}
`,
  cpp: (code) => `#include <iostream>
#include <numeric>
#include <vector>
struct Forest {
  std::vector<int> parent, rank;
  explicit Forest(int size) : parent(size), rank(size) { std::iota(parent.begin(), parent.end(), 0); }
${code}
};
template <typename T>
void show(const T& answer, const Forest& forest) {
  std::cout << answer << " |";
  for (int value : forest.parent) std::cout << " " << value;
  std::cout << " |";
  for (int value : forest.rank) std::cout << " " << value;
  std::cout << "\\n";
}
int main() {
  Forest forest(0);
${calls((size) => `  forest = Forest(${size});`, (a, b) => `  show(forest.unite(${a}, ${b}) ? "join" : "same", forest);`, (x) => `  show(forest.find(${x}), forest);`)}
}
`,
};
