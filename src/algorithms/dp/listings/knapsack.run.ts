import type { ListingRun } from '../../../listings/run';

type Case = readonly [weights: readonly number[], values: readonly number[], capacity: number];

/** The first is the level's default; the second is the one where taking the best value per kilo first fails. */
const CASES: readonly Case[] = [
  [[1, 3, 4, 5], [1, 4, 5, 7], 7],
  [[1, 2, 3], [6, 10, 12], 5],
  [[], [], 5],
  [[3], [9], 5],
  [[6], [9], 5],
  [[5], [9], 5],
  [[2, 2, 2], [5, 5, 5], 4],
  [[1, 2, 3], [1, 2, 3], 3],
  [[1, 4], [0, 0], 5],
  [[12, 11, 10], [99, 98, 97], 9],
  [[3, 1, 6, 2, 5, 4, 2, 7], [10, 4, 25, 5, 19, 13, 9, 30], 12],
];

/**
 * Every choice of items tried. On a tie the traceback, from the last item
 * back, leaves an item out if it can, so the smallest mask (bit i for item i) wins.
 */
function richest([weights, values, capacity]: Case): { readonly best: number; readonly taken: readonly number[] } {
  let best = 0;
  let taken: readonly number[] = [];
  for (let mask = 1; mask < 1 << weights.length; mask++) {
    const items = weights.flatMap((_, i) => ((mask >> i) & 1 ? [i] : []));
    const total = (of: readonly number[]): number => items.reduce((sum, i) => sum + (of[i] ?? 0), 0);
    if (total(weights) <= capacity && total(values) > best) {
      best = total(values);
      taken = items;
    }
  }
  return { best, taken };
}

export const run: ListingRun = {
  expected: CASES.map((problem) => {
    const { best, taken } = richest(problem);
    return `${best} [${taken.join(', ')}]`;
  }),
  js: (code) => `const table = (rows: number, cols: number, fill: number): number[][] => Array.from({ length: rows }, () => new Array(cols).fill(fill));
${code}
function show(weights: number[], values: number[], capacity: number): void {
  const { best, taken } = knapsack(weights, values, capacity);
  console.log(best + ' [' + taken.join(', ') + ']');
}
${CASES.map(([w, v, c]) => `show([${w.join(', ')}], [${v.join(', ')}], ${c});`).join('\n')}
`,
  java: (code) => `import java.util.*;
public class Main {
${code}
  static void show(int[] weights, int[] values, int capacity) {
    Packing packing = knapsack(weights, values, capacity);
    System.out.println(packing.best() + " " + packing.taken());
  }
  public static void main(String[] args) {
${CASES.map(([w, v, c]) => `    show(new int[] {${w.join(', ')}}, new int[] {${v.join(', ')}}, ${c});`).join('\n')}
  }
}
`,
  python: (code) => `def table(rows: int, cols: int) -> list[list[int]]:
    return [[0] * cols for _ in range(rows)]

${code}

${CASES.map(([w, v, c]) => `print(*knapsack([${w.join(', ')}], [${v.join(', ')}], ${c}))`).join('\n')}
`,
  cpp: (code) => `#include <algorithm>
#include <deque>
#include <iostream>
#include <vector>
std::vector<std::vector<int>> table(int rows, int cols) {
  return std::vector<std::vector<int>>(rows, std::vector<int>(cols));
}
${code}
void show(const std::vector<int>& weights, const std::vector<int>& values, int capacity) {
  const Packing packing = knapsack(weights, values, capacity);
  std::cout << packing.best << " [";
  for (int i = 0; i < std::ssize(packing.taken); i++) std::cout << (i > 0 ? ", " : "") << packing.taken[i];
  std::cout << "]\\n";
}
int main() {
${CASES.map(([w, v, c]) => `  show({${w.join(', ')}}, {${v.join(', ')}}, ${c});`).join('\n')}
}
`,
};
