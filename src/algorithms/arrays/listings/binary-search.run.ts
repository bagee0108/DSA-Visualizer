import type { ListingRun } from '../../../listings/run';

const DEFAULT = [3, 8, 12, 19, 24, 31, 45, 52, 66, 70, 88, 91];
/** Array and target; the first is the level's default run. Distinct values, so the index is the only right answer. */
const CASES: readonly (readonly [readonly number[], number])[] = [
  [DEFAULT, 45],
  ...DEFAULT.map((value) => [DEFAULT, value] as const),
  [DEFAULT, 1],
  [DEFAULT, 46],
  [DEFAULT, 100],
  [[7], 7],
  [[7], 8],
  [[], 5],
];

export const run: ListingRun = {
  expected: CASES.map(([a, target]) => String(a.indexOf(target))),
  js: (code) => `${code}\n${CASES.map(([a, t]) => `console.log(binarySearch([${a.join(', ')}], ${t}));`).join('\n')}\n`,
  java: (code) => `public class Main {
${code}
  public static void main(String[] args) {
${CASES.map(([a, t]) => `    System.out.println(binarySearch(new int[] {${a.join(', ')}}, ${t}));`).join('\n')}
  }
}
`,
  python: (code) => `${code}\n\n${CASES.map(([a, t]) => `print(binary_search([${a.join(', ')}], ${t}))`).join('\n')}\n`,
  cpp: (code) => `#include <iostream>
#include <vector>
${code}
int main() {
${CASES.map(([a, t]) => `  std::cout << binarySearch({${a.join(', ')}}, ${t}) << "\\n";`).join('\n')}
}
`,
};
