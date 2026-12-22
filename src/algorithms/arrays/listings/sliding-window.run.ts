import type { ListingRun } from '../../../listings/run';

const DEFAULT = [4, 2, 9, 1, 3, 8, 2, 5, 6, 1, 7, 3];
/** Array and limit; the first is the level's default run. The level takes no negative values. */
const CASES: readonly (readonly [readonly number[], number])[] = [
  [DEFAULT, 15],
  ...[0, 1, 8, 9, 20, 50, 51, 100].map((limit) => [DEFAULT, limit] as const),
  [[5, 5, 5, 5, 5, 5, 5, 5], 32],
  [[0, 0, 3, 0, 0, 0], 0],
  [[1, 1, 1, 40, 2, 2, 2, 2, 50, 1], 8],
  [[30, 41, 35], 20],
  [[7], 7],
  [[7], 6],
  [[], 5],
];

/** Every subarray summed from scratch. */
function longest(a: readonly number[], limit: number): number {
  let best = 0;
  for (let from = 0; from < a.length; from++) {
    for (let end = from + 1; end <= a.length; end++) {
      if (a.slice(from, end).reduce((x, y) => x + y, 0) <= limit) best = Math.max(best, end - from);
    }
  }
  return best;
}

export const run: ListingRun = {
  expected: CASES.map(([a, limit]) => String(longest(a, limit))),
  js: (code) => `${code}\n${CASES.map(([a, k]) => `console.log(longestAtMost([${a.join(', ')}], ${k}));`).join('\n')}\n`,
  java: (code) => `public class Main {
${code}
  public static void main(String[] args) {
${CASES.map(([a, k]) => `    System.out.println(longestAtMost(new int[] {${a.join(', ')}}, ${k}));`).join('\n')}
  }
}
`,
  python: (code) => `${code}\n\n${CASES.map(([a, k]) => `print(longest_at_most([${a.join(', ')}], ${k}))`).join('\n')}\n`,
  cpp: (code) => `#include <algorithm>
#include <iostream>
#include <vector>
${code}
int main() {
${CASES.map(([a, k]) => `  std::cout << longestAtMost({${a.join(', ')}}, ${k}) << "\\n";`).join('\n')}
}
`,
};
