import type { ListingRun } from '../../../listings/run';

/** The first is the level's default run. */
const CASES: readonly (readonly number[])[] = [
  [38, 12, 91, 5, 27, 64, 3, 70, 45, 19, 88, 52],
  [1, 2, 3, 4, 5, 6, 7, 8],
  [8, 7, 6, 5, 4, 3, 2, 1],
  [5, 3, 5, 1, 3, 5, 1, 1, 3],
  [4, 4, 4, 4, 4],
  [0, -7, 12, -7, 3, -20, 0],
  [2, 1],
  [1, 2],
  [],
  [7],
];

const list = (a: readonly number[]): string => `[${a.join(', ')}]`;

export const run: ListingRun = {
  expected: CASES.map((a) => list([...a].sort((x, y) => x - y))),
  js: (code) => `const aux: number[] = [];
${code}
function show(a: number[]): void {
  mergesort(a);
  console.log('[' + a.join(', ') + ']');
}
${CASES.map((a) => `show([${a.join(', ')}]);`).join('\n')}
`,
  java: (code) => `public class Main {
  static final int[] aux = new int[16];
${code}
  static void show(int[] a) {
    mergesort(a, 0, a.length - 1);
    System.out.println(java.util.Arrays.toString(a));
  }
  public static void main(String[] args) {
${CASES.map((a) => `    show(new int[] {${a.join(', ')}});`).join('\n')}
  }
}
`,
  python: (code) => `aux = [0] * 16


${code}


def show(a):
    mergesort(a, 0, len(a) - 1)
    print(a)


${CASES.map((a) => `show([${a.join(', ')}])`).join('\n')}
`,
  cpp: (code) => `#include <iostream>
#include <vector>
std::vector<int> aux(16);
void merge(std::vector<int>& a, int lo, int mid, int hi);
${code}
void show(std::vector<int> a) {
  mergesort(a, 0, static_cast<int>(a.size()) - 1);
  std::cout << "[";
  for (int i = 0; i < std::ssize(a); i++) std::cout << (i > 0 ? ", " : "") << a[i];
  std::cout << "]\\n";
}
int main() {
${CASES.map((a) => `  show({${a.join(', ')}});`).join('\n')}
}
`,
};
