import type { ListingRun } from '../../../listings/run';

/** The default, 4, then the rest the level allows, then the small boards: 2 and 3 have no solution. */
const SIZES = [4, 5, 6, 7, 8, 1, 2, 3] as const;

/**
 * The first solution in reading order: whole permutations of the columns, in
 * dictionary order, each checked only once it is complete.
 */
function firstSolution(n: number): readonly number[] | null {
  const permute = (left: readonly number[], chosen: readonly number[]): readonly number[] | null => {
    if (left.length === 0) return chosen.some((c, r) => chosen.some((d, s) => s > r && Math.abs(c - d) === s - r)) ? null : chosen;
    for (const col of left) {
      const found = permute(left.filter((other) => other !== col), [...chosen, col]);
      if (found !== null) return found;
    }
    return null;
  };
  return permute(Array.from({ length: n }, (_, col) => col), []);
}

export const run: ListingRun = {
  expected: SIZES.map((n) => {
    const columns = firstSolution(n);
    return columns === null ? 'none' : `[${columns.join(', ')}]`;
  }),
  js: (code) => `${code}
for (const n of [${SIZES.join(', ')}]) {
  const queens = nQueens(n);
  console.log(queens === null ? 'none' : '[' + queens.join(', ') + ']');
}
`,
  java: (code) => `import java.util.*;
public class Main {
${code}
  public static void main(String[] args) {
    for (int n : new int[] {${SIZES.join(', ')}}) {
      List<Integer> queens = nQueens(n);
      System.out.println(queens == null ? "none" : queens.toString());
    }
  }
}
`,
  python: (code) => `${code}

for n in [${SIZES.join(', ')}]:
    print(n_queens(n) or "none")
`,
  cpp: (code) => `#include <cstdlib>
#include <iostream>
#include <optional>
#include <vector>
${code}
int main() {
  for (const int n : {${SIZES.join(', ')}}) {
    const auto queens = nQueens(n);
    if (!queens) {
      std::cout << "none\\n";
      continue;
    }
    std::cout << "[";
    for (int row = 0; row < std::ssize(*queens); row++) std::cout << (row > 0 ? ", " : "") << (*queens)[row];
    std::cout << "]\\n";
  }
}
`,
};
