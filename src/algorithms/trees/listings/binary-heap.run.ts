import type { ListingRun } from '../../../listings/run';

/**
 * The values to start from and the operations on them: a number is pushed. The
 * first is the level's default. No pop on an empty heap: the listing, like the
 * JavaScript, reads a[0] without asking.
 */
const CASES: readonly (readonly [readonly number[], readonly (number | 'heapify' | 'pop')[]])[] = [
  [[12, 45, 7, 88, 23, 56, 9, 31, 64], ['heapify', 90, 'pop', 'pop', 3]],
  [[], ['heapify', 5, 9, 1, 9, 20, -3, 'pop', 'pop', 'pop', 'pop', 'pop', 'pop', 4]],
  [[7], ['heapify', 'pop', 7]],
  [[1, 2], ['heapify', 'pop', 'pop']],
  [[4, 4, 4, 4, 4], ['heapify', 4, 'pop', 'pop']],
  [Array.from({ length: 16 }, (_, i) => i + 1), ['heapify', ...Array.from({ length: 16 }, () => 'pop' as const)]],
  [[-5, 3, 3, -8, 0, 3, 11, -1, 11, 2], ['heapify', 11, 3, 'pop', 'pop', 'pop', -9, 'pop']],
];

/**
 * The reference moves nothing step by step. A sift only slides values along one
 * path, so it leaves that path sorted, largest on top, and the rest alone.
 */
function sortPath(heap: number[], path: readonly number[]): void {
  const sorted = path.map((at) => heap[at] ?? 0).sort((a, b) => b - a);
  path.forEach((at, i) => { heap[at] = sorted[i] ?? 0; });
}
function sinkAt(heap: number[], start: number): void {
  const path: number[] = [];
  for (let at: number | undefined = start; at !== undefined && at < heap.length; ) {
    path.push(at);
    // The larger child, the left one of two equal ones.
    at = [2 * at + 1, 2 * at + 2].filter((child) => child < heap.length).sort((a, b) => (heap[b] ?? 0) - (heap[a] ?? 0) || a - b)[0];
  }
  sortPath(heap, path);
}
function riseFrom(heap: number[], leaf: number): void {
  const path: number[] = [];
  for (let at = leaf + 1; at >= 1; at = Math.floor(at / 2)) path.unshift(at - 1);
  sortPath(heap, path);
}

const expected = CASES.flatMap(([values, ops]) => {
  const heap = [...values];
  return ops.map((op) => {
    if (op === 'heapify') {
      for (let at = heap.length - 1; at >= 0; at--) sinkAt(heap, at);
      return ['heapify:', ...heap].join(' ');
    }
    if (op === 'pop') {
      const top = Math.max(...heap);
      const last = heap.pop() ?? 0;
      if (heap.length > 0) heap[0] = last;
      sinkAt(heap, 0);
      return [`pop ${top}:`, ...heap].join(' ');
    }
    heap.push(op);
    riseFrom(heap, heap.length - 1);
    return [`push ${op}:`, ...heap].join(' ');
  });
});

const calls = (indent: string, end: string, start: (values: string) => string): string =>
  CASES.map(([values, ops]) =>
    [`${indent}${start(values.join(', '))}${end}`, ...ops.map((op) => `${indent}${typeof op === 'number' ? `doPush(${op})` : op === 'pop' ? 'doPop()' : 'doHeapify()'}${end}`)].join('\n'),
  ).join('\n');

export const run: ListingRun = {
  expected,
  js: (code) => `function swap(a: number[], i: number, j: number): void { [a[i], a[j]] = [a[j], a[i]]; }
${code}
let heap: number[] = [];
function show(what: string): void { console.log([what + ':', ...heap].join(' ')); }
function doPush(value: number): void { push(heap, value); show('push ' + value); }
function doPop(): void { const top = pop(heap); show('pop ' + top); }
function doHeapify(): void { heapify(heap); show('heapify'); }
${calls('', ';', (values) => `heap = [${values}]`)}
`,
  java: (code) => `import java.util.*;
public class Main {
${code}
  static List<Integer> heap;
  static void show(String what) {
    StringBuilder line = new StringBuilder(what + ":");
    for (int value : heap) line.append(' ').append(value);
    System.out.println(line);
  }
  static void doPush(int value) { push(heap, value); show("push " + value); }
  static void doPop() { int top = pop(heap); show("pop " + top); }
  static void doHeapify() { heapify(heap); show("heapify"); }
  public static void main(String[] args) {
${calls('    ', ';', (values) => `heap = new ArrayList<>(List.of(${values}))`)}
  }
}
`,
  python: (code) => `${code}


def show(what):
    print(what + ':', *heap)


def doPush(value):
    push(heap, value)
    show(f'push {value}')


def doPop():
    top = pop(heap)
    show(f'pop {top}')


def doHeapify():
    heapify(heap)
    show('heapify')


${calls('', '', (values) => `heap = [${values}]`)}
`,
  cpp: (code) => `#include <iostream>
#include <string>
#include <utility>
#include <vector>
void siftDown(std::vector<int>& a, int i);
${code}
std::vector<int> heap;
void show(const std::string& what) {
  std::cout << what << ":";
  for (int value : heap) std::cout << " " << value;
  std::cout << "\\n";
}
void doPush(int value) { push(heap, value); show("push " + std::to_string(value)); }
void doPop() { int top = pop(heap); show("pop " + std::to_string(top)); }
void doHeapify() { heapify(heap); show("heapify"); }
int main() {
${calls('  ', ';', (values) => `heap = std::vector<int>{${values}}`)}
}
`,
};
