import type { ListingRun } from '../../../listings/run';

/** The first is the level's default. */
const CASES: readonly (readonly number[])[] = [
  [10, 9, 2, 5, 3, 7, 101, 18],
  [],
  [7],
  [1, 2, 3, 4, 5, 6],
  [6, 5, 4, 3, 2, 1],
  [4, 4, 4, 4],
  [3, 1, 2, 2, 3, 1, 4],
  [-5, 0, -99, 999, -1, 3, -2, 2],
  [0, 8, 4, 12, 2, 10, 6, 14, 1, 9, 5, 13],
  // A 5 with a run of the right length, but not smaller than the 4 already taken.
  [1, 5, 2, 4, 3, 5, 5, 4],
];

const bits = (mask: number): number => mask.toString(2).replaceAll('0', '').length;

/**
 * Every subsequence tried. Reading the table from the right takes the latest
 * element it can each time, so of the longest increasing ones the answer has
 * the greatest mask (bit i for a[i]).
 */
function longest(a: readonly number[]): readonly number[] {
  let best = 0;
  for (let mask = 1; mask < 1 << a.length; mask++) {
    const picked = a.filter((_, i) => (mask >> i) & 1);
    if (picked.every((x, at) => at === 0 || (picked[at - 1] ?? x) < x) && bits(mask) >= bits(best)) best = mask;
  }
  return a.filter((_, i) => (best >> i) & 1);
}

export const run: ListingRun = {
  expected: CASES.map((a) => {
    const sequence = longest(a);
    return `${sequence.length} [${sequence.join(', ')}]`;
  }),
  js: (code) => `${code}
function show(a: number[]): void {
  const { length, sequence } = lis(a);
  console.log(length + ' [' + sequence.join(', ') + ']');
}
${CASES.map((a) => `show([${a.join(', ')}]);`).join('\n')}
`,
  java: (code) => `import java.util.*;
public class Main {
${code}
  static void show(int... a) {
    Lis answer = lis(a);
    System.out.println(answer.length() + " " + answer.sequence());
  }
  public static void main(String[] args) {
${CASES.map((a) => `    show(${a.join(', ')});`).join('\n')}
  }
}
`,
  python: (code) => `${code}\n\n${CASES.map((a) => `print(*lis([${a.join(', ')}]))`).join('\n')}\n`,
  cpp: (code) => `#include <algorithm>
#include <deque>
#include <iostream>
#include <vector>
${code}
void show(const std::vector<int>& a) {
  const Lis answer = lis(a);
  std::cout << answer.length << " [";
  for (int i = 0; i < std::ssize(answer.sequence); i++) std::cout << (i > 0 ? ", " : "") << answer.sequence[i];
  std::cout << "]\\n";
}
int main() {
${CASES.map((a) => `  show({${a.join(', ')}});`).join('\n')}
}
`,
};
