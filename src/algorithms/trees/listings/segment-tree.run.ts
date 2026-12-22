import type { ListingRun } from '../../../listings/run';

type Op = readonly ['sum', from: number, to: number] | readonly ['set', index: number, value: number];
const allSums = (n: number): Op[] => Array.from({ length: n * n }, (_, k) => ['sum', Math.floor(k / n), k % n] as const).filter(([, from, to]) => from <= to);

/** The array and the operations on it; the first is the level's default. The level allows 2 to 16 elements. */
const CASES: readonly (readonly [readonly number[], readonly Op[]])[] = [
  [[5, 8, 6, 3, 2, 7, 2, 6], [['sum', 2, 6], ['set', 3, 9], ['sum', 2, 6]]],
  [[4], [['sum', 0, 0], ['set', 0, -4], ['sum', 0, 0]]],
  [[3, -3], [...allSums(2), ['set', 1, 0], ...allSums(2)]],
  [[-7, 12, 0, -99, 99, 4, 4], [...allSums(7), ['set', 0, 1], ['set', 6, -20], ['set', 3, 5], ...allSums(7)]],
  [Array.from({ length: 16 }, (_, i) => (i * i) % 23), [['sum', 0, 15], ['sum', 1, 14], ['sum', 5, 5], ['set', 15, 40], ['set', 8, 0], ['sum', 7, 15]]],
];

/** The nodes of a tree over n elements, by number, each with the range it stands for. */
function nodes(n: number): { node: number; l: number; r: number }[] {
  const out = [{ node: 1, l: 0, r: n - 1 }];
  for (const { node, l, r } of out) {
    const mid = Math.floor((l + r) / 2);
    if (l < r) out.push({ node: 2 * node, l, r: mid }, { node: 2 * node + 1, l: mid + 1, r });
  }
  return out;
}

/** Every sum is added up from the array itself. */
const expected = CASES.flatMap(([values, ops]) => {
  const a = [...values];
  const sum = (l: number, r: number): number => a.slice(l, r + 1).reduce((total, value) => total + value, 0);
  const dump = (): string => ['tree:', ...nodes(a.length).map(({ l, r }) => sum(l, r))].join(' ');
  return [
    dump(),
    ...ops.map(([kind, x, y]) => {
      if (kind === 'sum') return String(sum(x, y));
      a[x] = y;
      return dump();
    }),
  ];
});

const calls = (indent: string, start: (values: string, n: number) => string, list: (items: string) => string): string =>
  CASES.map(([values, ops]) => {
    const n = values.length;
    const dump = `dump(${list(nodes(n).map(({ node }) => node).join(', '))});`;
    return [
      start(values.join(', '), n),
      dump,
      ...ops.map(([kind, x, y]) => (kind === 'sum' ? `print(query(1, 0, ${n - 1}, ${x}, ${y}));` : `update(1, 0, ${n - 1}, ${x}, ${y});\n${indent}${dump}`)),
    ].map((line) => indent + line).join('\n');
  }).join('\n');

export const run: ListingRun = {
  expected,
  js: (code) => `${code}
function print(value: number): void { console.log(value); }
function dump(nodes: number[]): void { console.log(['tree:', ...nodes.map((node) => tree[node])].join(' ')); }
${calls('', (values, n) => `tree.length = 0;\nbuild([${values}], 1, 0, ${n - 1});`, (items) => `[${items}]`)}
`,
  java: (code) => `public class Main {
${code}
  static void print(int value) { System.out.println(value); }
  static void dump(int[] nodes) {
    StringBuilder line = new StringBuilder("tree:");
    for (int node : nodes) line.append(' ').append(tree[node]);
    System.out.println(line);
  }
  public static void main(String[] args) {
${calls('    ', (values, n) => `tree = new int[${4 * n}];\n    build(new int[] {${values}}, 1, 0, ${n - 1});`, (items) => `new int[] {${items}}`)}
  }
}
`,
  python: (code) => `${code}


def dump(nodes):
    print('tree:', *(tree[node] for node in nodes))


${calls('', (values, n) => `tree.clear()\nbuild([${values}], 1, 0, ${n - 1})`, (items) => `[${items}]`).replaceAll(';', '')}
`,
  cpp: (code) => `#include <iostream>
#include <vector>
${code}
void print(int value) { std::cout << value << "\\n"; }
void dump(const std::vector<int>& nodes) {
  std::cout << "tree:";
  for (int node : nodes) std::cout << " " << tree[node];
  std::cout << "\\n";
}
int main() {
${calls('  ', (values, n) => `tree.assign(${4 * n}, 0);\n  build({${values}}, 1, 0, ${n - 1});`, (items) => `{${items}}`)}
}
`,
};
