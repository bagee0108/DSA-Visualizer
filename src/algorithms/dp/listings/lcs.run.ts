import type { ListingRun } from '../../../listings/run';

/** The first is the level's default, CLRS's example: BCBA by its tie-break, out of BCAB, BCBA and BDAB. */
const CASES: readonly (readonly [a: string, b: string])[] = [
  ['ABCBDAB', 'BDCABA'],
  ['', ''],
  ['', 'ABC'],
  ['A', 'A'],
  ['A', 'B'],
  ['AB', 'BA'],
  ['BA', 'AB'],
  ['ABCD', 'ABCD'],
  ['ABCD', 'WXYZ'],
  ['AAAA', 'AA'],
  ['XAYBZC', 'ABC'],
  ['ACGTAGC', 'GACTTCA'],
];

/**
 * Every walk from the corner tried, with no table. Ties go the way the
 * traceback breaks them, so of the longest answers the first one met wins:
 * a match first, then up, then left.
 */
function longest(a: string, b: string): string {
  let best: string | null = null;
  const walk = (i: number, j: number, out: string): void => {
    if (i === 0 || j === 0) {
      if (best === null || out.length > best.length) best = out;
      return;
    }
    if (a[i - 1] === b[j - 1]) walk(i - 1, j - 1, `${a[i - 1] ?? ''}${out}`);
    walk(i - 1, j, out);
    walk(i, j - 1, out);
  };
  walk(a.length, b.length, '');
  return best ?? '';
}

export const run: ListingRun = {
  expected: CASES.map(([a, b]) => {
    const text = longest(a, b);
    return `${text.length} "${text}"`;
  }),
  js: (code) => `const table = (rows: number, cols: number): number[][] => Array.from({ length: rows }, () => new Array(cols).fill(0));
${code}
function show(a: string, b: string): void {
  const text = lcs(a, b);
  console.log(text.length + ' "' + text + '"');
}
${CASES.map(([a, b]) => `show('${a}', '${b}');`).join('\n')}
`,
  java: (code) => `public class Main {
${code}
  static void show(String a, String b) {
    String text = lcs(a, b);
    System.out.println(text.length() + " \\"" + text + "\\"");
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
    text = lcs(a, b)
    print(len(text), '"' + text + '"')

${CASES.map(([a, b]) => `show("${a}", "${b}")`).join('\n')}
`,
  cpp: (code) => `#include <algorithm>
#include <iostream>
#include <string>
#include <vector>
std::vector<std::vector<int>> table(int rows, int cols) {
  return std::vector<std::vector<int>>(rows, std::vector<int>(cols));
}
${code}
void show(const std::string& a, const std::string& b) {
  const std::string text = lcs(a, b);
  std::cout << text.size() << " \\"" << text << "\\"\\n";
}
int main() {
${CASES.map(([a, b]) => `  show("${a}", "${b}");`).join('\n')}
}
`,
};
