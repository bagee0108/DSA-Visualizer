import type { ListingRun } from '../../../listings/run';

/** The first is the level's default. */
const CASES: readonly (readonly [a: string, b: string])[] = [
  ['kitten', 'sitting'],
  ['sunday', 'saturday'],
  ['', ''],
  ['', 'abc'],
  ['abc', ''],
  ['a', 'a'],
  ['a', 'b'],
  ['ab', 'ba'],
  ['same', 'same'],
  ['ABCD', 'WXYZ'],
  ['aaaa', 'aa'],
  ['aa', 'aaaa'],
  ['intent', 'execute'],
];

/**
 * Every script tried, with no table. Ties go the way the traceback breaks
 * them, so of the cheapest scripts the first one met wins, last edit first:
 * the diagonal, then a delete, then an insert.
 */
function cheapest(a: string, b: string): { readonly distance: number; readonly edits: readonly string[] } {
  let best: { distance: number; edits: readonly string[] } | null = null;
  const walk = (i: number, j: number, distance: number, edits: readonly string[]): void => {
    if (i === 0 && j === 0) {
      if (best === null || distance < best.distance) best = { distance, edits };
      return;
    }
    const [x, y] = [a[i - 1], b[j - 1]];
    if (i > 0 && j > 0) walk(i - 1, j - 1, distance + (x === y ? 0 : 1), [x === y ? `keep ${x}` : `replace ${x} with ${y}`, ...edits]);
    if (i > 0) walk(i - 1, j, distance + 1, [`delete ${x}`, ...edits]);
    if (j > 0) walk(i, j - 1, distance + 1, [`insert ${y}`, ...edits]);
  };
  walk(a.length, b.length, 0, []);
  return best ?? { distance: 0, edits: [] };
}

export const run: ListingRun = {
  expected: CASES.map(([a, b]) => {
    const { distance, edits } = cheapest(a, b);
    return `${distance} [${edits.join(', ')}]`;
  }),
  js: (code) => `const table = (rows: number, cols: number): number[][] => Array.from({ length: rows }, () => new Array(cols).fill(0));
${code}
function show(a: string, b: string): void {
  const { distance, edits } = editDistance(a, b);
  console.log(distance + ' [' + edits.join(', ') + ']');
}
${CASES.map(([a, b]) => `show('${a}', '${b}');`).join('\n')}
`,
  java: (code) => `import java.util.*;
public class Main {
${code}
  static void show(String a, String b) {
    Script script = editDistance(a, b);
    System.out.println(script.distance() + " " + script.edits());
  }
  public static void main(String[] args) {
${CASES.map(([a, b]) => `    show("${a}", "${b}");`).join('\n')}
  }
}
`,
  python: (code) => `def table(rows: int, cols: int) -> list[list[int]]:
    return [[0] * cols for _ in range(rows)]

${code}

def show(a: str, b: str) -> None:
    distance, edits = edit_distance(a, b)
    print(distance, "[" + ", ".join(edits) + "]")

${CASES.map(([a, b]) => `show("${a}", "${b}")`).join('\n')}
`,
  cpp: (code) => `#include <algorithm>
#include <deque>
#include <iostream>
#include <string>
#include <vector>
std::vector<std::vector<int>> table(int rows, int cols) {
  return std::vector<std::vector<int>>(rows, std::vector<int>(cols));
}
${code}
void show(const std::string& a, const std::string& b) {
  const Script script = editDistance(a, b);
  std::cout << script.distance << " [";
  for (int i = 0; i < std::ssize(script.edits); i++) std::cout << (i > 0 ? ", " : "") << script.edits[i];
  std::cout << "]\\n";
}
int main() {
${CASES.map(([a, b]) => `  show("${a}", "${b}");`).join('\n')}
}
`,
};
