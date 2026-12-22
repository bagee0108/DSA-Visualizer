import type { ListingRun } from '../../../listings/run';

type Op = readonly ['range', from: number, to: number] | readonly ['add', index: number, delta: number];
/** Every prefix, the empty one included, as a range from 1. */
const prefixes = (n: number): Op[] => Array.from({ length: n + 1 }, (_, to) => ['range', 1, to]);

/** a[1], a[2], ... and the operations on it; the first is the level's default. */
const CASES: readonly (readonly [readonly number[], readonly Op[]])[] = [
  [[3, 2, 5, 1, 4, 6, 2, 7, 1, 3], [['range', 1, 7], ['add', 3, 4], ['range', 3, 10]]],
  [[5], [...prefixes(1), ['add', 1, -5], ...prefixes(1)]],
  [[2, -2], [...prefixes(2), ['add', 2, 9], ['range', 2, 2]]],
  [[1, 1, 1, 1, 1, 1, 1, 1], [...prefixes(8), ['add', 1, 1], ['add', 8, -3], ['add', 5, 0], ...prefixes(8)]],
  [[-7, 12, 0, -99, 99, 4, 4, 0, 31, -2, 6, 6, 18], [...prefixes(13), ['add', 7, -50], ['add', 13, 99], ...prefixes(13), ['range', 5, 9], ['range', 13, 13]]],
];

/** Every number is added up from the array itself: tree[i] covers as many elements as the largest power of 2 dividing i. */
const expected = CASES.flatMap(([values, ops]) => {
  const a = [0, ...values];
  const sum = (l: number, r: number): number => a.slice(l, r + 1).reduce((total, value) => total + value, 0);
  const dump = (): string =>
    ['tree:', ...values.map((_, at) => {
      let length = 1;
      while ((at + 1) % (2 * length) === 0) length *= 2;
      return sum(at + 2 - length, at + 1);
    })].join(' ');
  return [
    dump(),
    ...ops.map(([kind, x, y]) => {
      if (kind === 'range') return String(sum(x, y));
      a[x] = (a[x] ?? 0) + y;
      return dump();
    }),
  ];
});

const calls = (indent: string, end: string, start: (values: string) => string): string =>
  CASES.map(([values, ops]) =>
    [
      start([0, ...values].join(', ')),
      'dump(tree)',
      ...ops.flatMap(([kind, x, y]) => (kind === 'add' ? [`add(tree, ${x}, ${y})`, 'dump(tree)'] : [`print(prefix(tree, ${y}) - prefix(tree, ${x - 1}))`])),
    ].map((line) => indent + line + end).join('\n'),
  ).join('\n');

export const run: ListingRun = {
  expected,
  js: (code) => `${code}
function print(value: number): void { console.log(value); }
function dump(tree: number[]): void { console.log(['tree:', ...tree.slice(1)].join(' ')); }
let tree: number[];
${calls('', ';', (values) => `tree = build([${values}])`)}
`,
  java: (code) => `public class Main {
${code}
  static void print(int value) { System.out.println(value); }
  static void dump(int[] tree) {
    StringBuilder line = new StringBuilder("tree:");
    for (int i = 1; i < tree.length; i++) line.append(' ').append(tree[i]);
    System.out.println(line);
  }
  public static void main(String[] args) {
    int[] tree;
${calls('    ', ';', (values) => `tree = build(new int[] {${values}})`)}
  }
}
`,
  python: (code) => `${code}


def dump(tree):
    print('tree:', *tree[1:])


${calls('', '', (values) => `tree = build([${values}])`)}
`,
  cpp: (code) => `#include <iostream>
#include <iterator>
#include <vector>
${code}
void print(int value) { std::cout << value << "\\n"; }
void dump(const std::vector<int>& tree) {
  std::cout << "tree:";
  for (int i = 1; i < std::ssize(tree); i++) std::cout << " " << tree[i];
  std::cout << "\\n";
}
int main() {
  std::vector<int> tree;
${calls('  ', ';', (values) => `tree = build({${values}})`)}
}
`,
};
