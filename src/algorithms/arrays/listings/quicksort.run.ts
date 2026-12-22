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

/** Three of the level's pivot choices, the default first; the program's choosePivot does what the level's does. */
const PIVOTS = ['last', 'first', 'middle'] as const;
const RUNS = PIVOTS.flatMap((pivot) => CASES.map((a) => ({ pivot, a })));

/**
 * Each run prints where one partition of the whole array puts the pivot, which
 * is the number of smaller values, and then the array sorted. An empty array
 * has no pivot, so -1.
 */
function pivotIndex(a: readonly number[], pivot: (typeof PIVOTS)[number]): number {
  const at = { last: a.length - 1, first: 0, middle: Math.floor((a.length - 1) / 2) }[pivot];
  const value = a[at];
  return value === undefined ? -1 : a.filter((other) => other < value).length;
}

export const run: ListingRun = {
  expected: RUNS.map(({ pivot, a }) => `${pivotIndex(a, pivot)} ${list([...a].sort((x, y) => x - y))}`),
  js: (code) => `let choice = 'last';
function swap(a: number[], i: number, j: number): void {
  [a[i], a[j]] = [a[j], a[i]];
}
function choosePivot(a: number[], lo: number, hi: number): void {
  swap(a, choice === 'first' ? lo : choice === 'middle' ? lo + ((hi - lo) >> 1) : hi, hi);
}
${code}
function show(pivot: string, a: number[]): void {
  choice = pivot;
  const p = a.length === 0 ? -1 : partition([...a], 0, a.length - 1);
  quicksort(a);
  console.log(p + ' [' + a.join(', ') + ']');
}
${RUNS.map(({ pivot, a }) => `show('${pivot}', [${a.join(', ')}]);`).join('\n')}
`,
  java: (code) => `public class Main {
  static String choice = "last";
  static void swap(int[] a, int i, int j) {
    int t = a[i];
    a[i] = a[j];
    a[j] = t;
  }
  static void choosePivot(int[] a, int lo, int hi) {
    swap(a, choice.equals("first") ? lo : choice.equals("middle") ? lo + (hi - lo) / 2 : hi, hi);
  }
${code}
  static void show(String pivot, int[] a) {
    choice = pivot;
    int p = a.length == 0 ? -1 : partition(a.clone(), 0, a.length - 1);
    quicksort(a, 0, a.length - 1);
    System.out.println(p + " " + java.util.Arrays.toString(a));
  }
  public static void main(String[] args) {
${RUNS.map(({ pivot, a }) => `    show("${pivot}", new int[] {${a.join(', ')}});`).join('\n')}
  }
}
`,
  python: (code) => `choice = "last"


def choose_pivot(a, lo, hi):
    at = lo if choice == "first" else lo + (hi - lo) // 2 if choice == "middle" else hi
    a[at], a[hi] = a[hi], a[at]


${code}


def show(pivot, a):
    global choice
    choice = pivot
    p = partition(a[:], 0, len(a) - 1) if a else -1
    quicksort(a, 0, len(a) - 1)
    print(p, a)


${RUNS.map(({ pivot, a }) => `show("${pivot}", [${a.join(', ')}])`).join('\n')}
`,
  cpp: (code) => `#include <iostream>
#include <string>
#include <utility>
#include <vector>
std::string choice = "last";
void choosePivot(std::vector<int>& a, int lo, int hi) {
  std::swap(a[choice == "first" ? lo : choice == "middle" ? lo + (hi - lo) / 2 : hi], a[hi]);
}
int partition(std::vector<int>& a, int lo, int hi);
${code}
void show(const std::string& pivot, std::vector<int> a) {
  choice = pivot;
  std::vector<int> copy = a;
  int p = a.empty() ? -1 : partition(copy, 0, static_cast<int>(a.size()) - 1);
  quicksort(a, 0, static_cast<int>(a.size()) - 1);
  std::cout << p << " [";
  for (int i = 0; i < std::ssize(a); i++) std::cout << (i > 0 ? ", " : "") << a[i];
  std::cout << "]\\n";
}
int main() {
${RUNS.map(({ pivot, a }) => `  show("${pivot}", {${a.join(', ')}});`).join('\n')}
}
`,
};
