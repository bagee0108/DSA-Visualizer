import type { ListingRun } from '../../../listings/run';

const DEFAULT = [2, 7, 11, 15, 19, 24, 31, 38, 42, 55];
/** Sorted array and target; the first is the level's default run. */
const CASES: readonly (readonly [readonly number[], number])[] = [
  [DEFAULT, 53],
  [DEFAULT, 57],
  [DEFAULT, 9],
  [DEFAULT, 97],
  [DEFAULT, 34],
  [DEFAULT, 1],
  [DEFAULT, 200],
  [DEFAULT, 48],
  [[-9, -4, -1, 0, 3, 8], -1],
  [[-9, -4, -1, 0, 3, 8], -13],
  [[1, 2, 3, 4, 5, 6], 7],
  [[5, 5, 5, 5], 10],
  [[1, 4, 4, 4, 9], 8],
  [[3, 4], 7],
  [[3, 4], 8],
  [[5], 10],
  [[], 0],
];

/** Every pair tried. Of several that fit, the pointers meet the outermost first: the lowest l, with the highest r for it. */
function outermostPair(a: readonly number[], target: number): string {
  for (let l = 0; l < a.length; l++) {
    for (let r = a.length - 1; r > l; r--) {
      if ((a[l] ?? 0) + (a[r] ?? 0) === target) return `${l} ${r}`;
    }
  }
  return 'none';
}

export const run: ListingRun = {
  expected: CASES.map(([a, target]) => outermostPair(a, target)),
  js: (code) => `${code}
${CASES.map(([a, t]) => `console.log(twoSum([${a.join(', ')}], ${t})?.join(' ') ?? 'none');`).join('\n')}
`,
  java: (code) => `public class Main {
${code}
  static void show(int[] pair) {
    System.out.println(pair == null ? "none" : pair[0] + " " + pair[1]);
  }
  public static void main(String[] args) {
${CASES.map(([a, t]) => `    show(twoSum(new int[] {${a.join(', ')}}, ${t}));`).join('\n')}
  }
}
`,
  python: (code) => `${code}


def show(pair):
    print("none" if pair is None else f"{pair[0]} {pair[1]}")


${CASES.map(([a, t]) => `show(two_sum([${a.join(', ')}], ${t}))`).join('\n')}
`,
  cpp: (code) => `#include <iostream>
#include <optional>
#include <utility>
#include <vector>
${code}
void show(const std::optional<std::pair<int, int>>& pair) {
  if (pair) std::cout << pair->first << " " << pair->second << "\\n";
  else std::cout << "none\\n";
}
int main() {
${CASES.map(([a, t]) => `  show(twoSum({${a.join(', ')}}, ${t}));`).join('\n')}
}
`,
};
