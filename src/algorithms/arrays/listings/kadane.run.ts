import type { ListingRun } from '../../../listings/run';

/** The first is the level's default run. An array has at least one value here. */
const CASES: readonly (readonly number[])[] = [
  [-2, 1, -3, 4, -1, 2, 1, -5, 4],
  [-8, -3, -6, -2, -5, -4],
  [-2, -2, -2],
  [3, 1, 4, 1, 5],
  [-4, 2, -7, 45, -8, 3, -1],
  [2, -2, 3, -3, 3],
  [0, 0, 5, 0],
  [5, -9, 5],
  [0, -1, 0],
  [-7],
  [7],
];

/** Every subarray summed from scratch. Of equal sums: the one that ends first, then the one that starts first. */
function heaviest(a: readonly number[]): string {
  let best: readonly [number, number, number] | null = null;
  for (let to = 0; to < a.length; to++) {
    for (let from = 0; from <= to; from++) {
      const sum = a.slice(from, to + 1).reduce((x, y) => x + y, 0);
      if (best === null || sum > best[0]) best = [sum, from, to];
    }
  }
  return best?.join(' ') ?? '';
}

export const run: ListingRun = {
  expected: CASES.map(heaviest),
  js: (code) => `${code}
function show(run: { sum: number; from: number; to: number }): void {
  console.log(run.sum + ' ' + run.from + ' ' + run.to);
}
${CASES.map((a) => `show(kadane([${a.join(', ')}]));`).join('\n')}
`,
  java: (code) => `public class Main {
${code}
  static void show(Run run) {
    System.out.println(run.sum() + " " + run.from() + " " + run.to());
  }
  public static void main(String[] args) {
${CASES.map((a) => `    show(kadane(new int[] {${a.join(', ')}}));`).join('\n')}
  }
}
`,
  python: (code) => `${code}\n\n${CASES.map((a) => `print(*kadane([${a.join(', ')}]))`).join('\n')}\n`,
  cpp: (code) => `#include <iostream>
#include <vector>
${code}
void show(const Run& run) {
  std::cout << run.sum << " " << run.from << " " << run.to << "\\n";
}
int main() {
${CASES.map((a) => `  show(kadane({${a.join(', ')}}));`).join('\n')}
}
`,
};
