import type { ListingRun } from '../../../listings/run';

const scattered = Array.from({ length: 30 }, (_, i) => ((i + 1) * 37) % 101 - 40);
/** One tree each: +k inserts, -k deletes. The first is the level's default. */
const CASES: readonly string[] = [
  '+10 +20 +30 +40 +50 +25 +5 +4 -40 -50',
  '-5 +5 +5 -4 -5 +6',
  '+30 +20 +10',
  '+10 +20 +30',
  '+30 +10 +20',
  '+10 +30 +20',
  // A deletion that leaves the taller child itself balanced: one rotation, on either side.
  '+20 +10 +30 +5 +15 -30',
  '+20 +10 +30 +25 +35 -10',
  // A successor with a right child of its own, and a missing key in a full tree.
  '+50 +25 +75 +10 +30 +60 +90 +65 -50 -99 -60 -75',
  [...scattered.map((key) => `+${key}`), ...scattered.filter((_, i) => i % 3 !== 0).map((key) => `-${key}`)].join(' '),
];
const parsed = CASES.map((line) => line.split(' ').map((token) => ({ op: token.charAt(0), key: Number(token.slice(1)) })));

/** The reference: an AVL tree of values that are never changed, only rebuilt, with no stored heights. */
type Tree = { readonly l: Tree; readonly k: number; readonly r: Tree } | null;
const tall = (t: Tree): number => (t === null ? 0 : 1 + Math.max(tall(t.l), tall(t.r)));
const lean = (t: Tree): number => (t === null ? 0 : tall(t.l) - tall(t.r));

/** The tree with l and r under k, whose heights differ by 2 at most. */
function join(l: Tree, k: number, r: Tree): Tree {
  if (l !== null && tall(l) > tall(r) + 1) {
    if (lean(l) >= 0 || l.r === null) return { l: l.l, k: l.k, r: { l: l.r, k, r } };
    return { l: { l: l.l, k: l.k, r: l.r.l }, k: l.r.k, r: { l: l.r.r, k, r } };
  }
  if (r !== null && tall(r) > tall(l) + 1) {
    if (lean(r) <= 0 || r.l === null) return { l: { l, k, r: r.l }, k: r.k, r: r.r };
    return { l: { l, k, r: r.l.l }, k: r.l.k, r: { l: r.l.r, k: r.k, r: r.r } };
  }
  return { l, k, r };
}
function put(t: Tree, key: number): Tree {
  if (t === null) return { l: null, k: key, r: null };
  if (key === t.k) return t;
  return key < t.k ? join(put(t.l, key), t.k, t.r) : join(t.l, t.k, put(t.r, key));
}
const keysOf = (t: Tree): number[] => (t === null ? [] : [...keysOf(t.l), t.k, ...keysOf(t.r)]);
function without(t: Tree, key: number): Tree {
  if (t === null) return null;
  if (key < t.k) return join(without(t.l, key), t.k, t.r);
  if (key > t.k) return join(t.l, t.k, without(t.r, key));
  const next = keysOf(t.r)[0];
  if (t.l === null || next === undefined) return t.l ?? t.r;
  return join(t.l, next, without(t.r, next));
}
/** Each node with its height, so the stored heights are checked as well. */
const shape = (t: Tree): string => (t === null ? '-' : `${t.k}:${tall(t)}(${shape(t.l)} ${shape(t.r)})`);

const expected = parsed.flatMap((ops) => {
  let tree: Tree = null;
  return ops.map(({ op, key }) => {
    tree = op === '+' ? put(tree, key) : without(tree, key);
    return shape(tree);
  });
});

const calls = (indent: string, end: string): string =>
  parsed.map((ops) => [`${indent}clear()${end}`, ...ops.map(({ op, key }) => `${indent}${op === '+' ? 'add' : 'drop'}(${key})${end}`)].join('\n')).join('\n');

export const run: ListingRun = {
  expected,
  js: (code) => `class Node {
  key: number;
  h = 1;
  left: Node | null = null;
  right: Node | null = null;
  constructor(key: number) { this.key = key; }
}
function height(node: Node | null): number { return node === null ? 0 : node.h; }
function balance(node: Node): number { return height(node.left) - height(node.right); }
function update(node: Node): void { node.h = 1 + Math.max(height(node.left), height(node.right)); }
function min(node: Node): Node { return node.left === null ? node : min(node.left); }
function rotateRight(x: Node): Node {
  const y = x.left;
  x.left = y.right;
  y.right = x;
  update(x); update(y);
  return y;
}
${code}
let tree: Node | null = null;
function show(t: Node | null): string { return t === null ? '-' : t.key + ':' + t.h + '(' + show(t.left) + ' ' + show(t.right) + ')'; }
function clear(): void { tree = null; }
function add(key: number): void { tree = insert(tree, key); console.log(show(tree)); }
function drop(key: number): void { tree = remove(tree, key); console.log(show(tree)); }
${calls('', ';')}
`,
  java: (code) => `public class Main {
  static class Node {
    int key, h = 1;
    Node left, right;
    Node(int key) { this.key = key; }
  }
  static int height(Node node) { return node == null ? 0 : node.h; }
  static int balance(Node node) { return height(node.left) - height(node.right); }
  static void update(Node node) { node.h = 1 + Math.max(height(node.left), height(node.right)); }
  static Node min(Node node) { return node.left == null ? node : min(node.left); }
  static Node rotateRight(Node x) {
    Node y = x.left;
    x.left = y.right;
    y.right = x;
    update(x); update(y);
    return y;
  }
${code}
  static Node tree;
  static String show(Node t) { return t == null ? "-" : t.key + ":" + t.h + "(" + show(t.left) + " " + show(t.right) + ")"; }
  static void clear() { tree = null; }
  static void add(int key) { tree = insert(tree, key); System.out.println(show(tree)); }
  static void drop(int key) { tree = remove(tree, key); System.out.println(show(tree)); }
  public static void main(String[] args) {
${calls('    ', ';')}
  }
}
`,
  python: (code) => `class Node:
    def __init__(self, key):
        self.key = key
        self.h = 1
        self.left = self.right = None


def height(node):
    return 0 if node is None else node.h


def balance(node):
    return height(node.left) - height(node.right)


def update(node):
    node.h = 1 + max(height(node.left), height(node.right))


def min_node(node):
    return node if node.left is None else min_node(node.left)


def rotate_right(x):
    y = x.left
    x.left = y.right
    y.right = x
    update(x)
    update(y)
    return y


${code}


tree = None


def show(t):
    return '-' if t is None else f'{t.key}:{t.h}({show(t.left)} {show(t.right)})'


def clear():
    global tree
    tree = None


def add(key):
    global tree
    tree = insert(tree, key)
    print(show(tree))


def drop(key):
    global tree
    tree = remove(tree, key)
    print(show(tree))


${calls('', '')}
`,
  cpp: (code) => `#include <algorithm>
#include <iostream>
#include <string>
struct Node {
  int key;
  int h = 1;
  Node* left = nullptr;
  Node* right = nullptr;
  explicit Node(int k) : key(k) {}
};
int height(Node* node) { return node == nullptr ? 0 : node->h; }
int balance(Node* node) { return height(node->left) - height(node->right); }
void update(Node* node) { node->h = 1 + std::max(height(node->left), height(node->right)); }
Node* min(Node* node) { return node->left == nullptr ? node : min(node->left); }
Node* rotateRight(Node* x) {
  Node* y = x->left;
  x->left = y->right;
  y->right = x;
  update(x); update(y);
  return y;
}
Node* rebalance(Node* node);
Node* rotateLeft(Node* x);
${code}
Node* tree = nullptr;
std::string show(Node* t) {
  if (t == nullptr) return "-";
  return std::to_string(t->key) + ":" + std::to_string(t->h) + "(" + show(t->left) + " " + show(t->right) + ")";
}
void clear() { tree = nullptr; }
void add(int key) { tree = insert(tree, key); std::cout << show(tree) << "\\n"; }
void drop(int key) { tree = remove(tree, key); std::cout << show(tree) << "\\n"; }
int main() {
${calls('  ', ';')}
}
`,
};
