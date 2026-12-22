import type { ListingRun } from '../../../listings/run';

/** Keys inserted in this order, one tree each; the first is the level's default. */
const CASES: readonly (readonly number[])[] = [
  [10, 20, 30, 15, 25, 5, 1, 27, 26, 28],
  [7],
  [30, 20, 10],
  [10, 20, 30],
  [30, 10, 20],
  [10, 30, 20],
  Array.from({ length: 20 }, (_, i) => i + 1),
  Array.from({ length: 20 }, (_, i) => -i),
  Array.from({ length: 50 }, (_, i) => ((i + 1) * 37) % 101 - 40),
];

/**
 * The reference is the 2-3-4 tree a red-black tree stands for: a black node and
 * its red children are one node of up to three keys. A full one splits before
 * it takes a fourth key and hands its middle key up; that is case 1. `top` is
 * the black key: the older of two, the middle of three (cases 2 and 3).
 */
interface Multi {
  keys: number[];
  kids: Multi[];
  top: number;
}

function place(node: Multi, key: number, right: Multi | null): { key: number; right: Multi } | null {
  const at = node.keys.filter((k) => k < key).length;
  const middle = node.keys[1];
  const full = node.keys.length === 3;
  node.keys.splice(at, 0, key);
  if (right !== null) node.kids.splice(at + 1, 0, right);
  if (!full || middle === undefined) {
    if (node.keys.length === 3) node.top = node.keys[1] ?? key;
    return null;
  }
  const cut = node.keys.indexOf(middle);
  const half = (keys: number[], kids: Multi[]): Multi => ({ keys, kids, top: keys.find((k) => k !== key) ?? key });
  const upper = half(node.keys.slice(cut + 1), node.kids.slice(cut + 1));
  Object.assign(node, half(node.keys.slice(0, cut), node.kids.slice(0, cut + 1)));
  return { key: middle, right: upper };
}

function add(node: Multi, key: number): { key: number; right: Multi } | null {
  const below = node.kids[node.keys.filter((k) => k < key).length];
  if (below === undefined) return place(node, key, null);
  const up = add(below, key);
  return up === null ? null : place(node, up.key, up.right);
}

/** The red-black tree, each key with its colour. */
function shape({ keys, kids, top }: Multi): string {
  const under = (from: number, to: number, black: boolean): string => {
    if (from === to) return kids[from] === undefined ? '-' : shape(kids[from]);
    const at = black ? keys.indexOf(top) : from;
    return `${keys[at]}${black ? 'b' : 'r'}(${under(from, at, false)} ${under(at + 1, to, false)})`;
  };
  return under(0, keys.length, true);
}

const expected = CASES.flatMap((keys) => {
  let root: Multi | null = null;
  return keys.map((key) => {
    if (root === null) root = { keys: [key], kids: [], top: key };
    else {
      const up = add(root, key);
      if (up !== null) root = { keys: [up.key], kids: [root, up.right], top: up.key };
    }
    return shape(root);
  });
});

const calls = (indent: string, end: string): string =>
  CASES.map((keys) => [`${indent}clear()${end}`, ...keys.map((key) => `${indent}add(${key})${end}`)].join('\n')).join('\n');

export const run: ListingRun = {
  expected,
  js: (code) => `const RED = 'r', BLACK = 'b';
const LEFT = 0, RIGHT = 1, towardsInside = 2;
class Node {
  key: number;
  color: string;
  left: Node | null = null;
  right: Node | null = null;
  parent: Node | null = null;
  constructor(key: number, color: string) { this.key = key; this.color = color; }
}
let root: Node | null = null;
function bstInsert(z: Node): void {
  let at = root;
  while (at !== null) {
    z.parent = at;
    at = z.key < at.key ? at.left : at.right;
  }
  if (z.parent === null) root = z;
  else if (z.key < z.parent.key) z.parent.left = z;
  else z.parent.right = z;
}
function awayFrom(z: Node): number { return z === z.parent.left ? RIGHT : LEFT; }
/** towardsInside: a left child turns left and a right child right, so its inner child comes up. */
function rotate(x: Node, turn: number): void {
  const left = turn === LEFT || (turn === towardsInside && x === x.parent.left);
  const y = left ? x.right : x.left;
  const inner = left ? y.left : y.right;
  if (left) { x.right = inner; y.left = x; } else { x.left = inner; y.right = x; }
  if (inner !== null) inner.parent = x;
  y.parent = x.parent;
  if (x.parent === null) root = y;
  else if (x === x.parent.left) x.parent.left = y;
  else x.parent.right = y;
  x.parent = y;
}
${code}
function show(t: Node | null): string { return t === null ? '-' : t.key + t.color + '(' + show(t.left) + ' ' + show(t.right) + ')'; }
function clear(): void { root = null; }
function add(key: number): void { insert(key); console.log(show(root)); }
${calls('', ';')}
`,
  java: (code) => `public class Main {
  enum Color { RED, BLACK }
  enum Turn { LEFT, RIGHT, INSIDE }
  static final Color RED = Color.RED, BLACK = Color.BLACK;
  static final Turn towardsInside = Turn.INSIDE;
  static class Node {
    int key;
    Color color;
    Node left, right, parent;
    Node(int key, Color color) { this.key = key; this.color = color; }
  }
  static Node root;
  static void bstInsert(Node z) {
    Node at = root;
    while (at != null) {
      z.parent = at;
      at = z.key < at.key ? at.left : at.right;
    }
    if (z.parent == null) root = z;
    else if (z.key < z.parent.key) z.parent.left = z;
    else z.parent.right = z;
  }
  static Turn awayFrom(Node z) { return z == z.parent.left ? Turn.RIGHT : Turn.LEFT; }
  static void rotate(Node x, Turn turn) {
    boolean left = turn == Turn.LEFT || (turn == Turn.INSIDE && x == x.parent.left);
    Node y = left ? x.right : x.left;
    Node inner = left ? y.left : y.right;
    if (left) { x.right = inner; y.left = x; } else { x.left = inner; y.right = x; }
    if (inner != null) inner.parent = x;
    y.parent = x.parent;
    if (x.parent == null) root = y;
    else if (x == x.parent.left) x.parent.left = y;
    else x.parent.right = y;
    x.parent = y;
  }
${code}
  static String show(Node t) {
    return t == null ? "-" : t.key + (t.color == RED ? "r" : "b") + "(" + show(t.left) + " " + show(t.right) + ")";
  }
  static void clear() { root = null; }
  static void add(int key) { insert(key); System.out.println(show(root)); }
  public static void main(String[] args) {
${calls('    ', ';')}
  }
}
`,
  python: (code) => `RED, BLACK = 'r', 'b'
LEFT, RIGHT, towards_inside = 0, 1, 2


class Node:
    def __init__(self, key, color):
        self.key = key
        self.color = color
        self.left = self.right = self.parent = None


root = None


def bst_insert(z):
    global root
    at = root
    while at is not None:
        z.parent = at
        at = at.left if z.key < at.key else at.right
    if z.parent is None:
        root = z
    elif z.key < z.parent.key:
        z.parent.left = z
    else:
        z.parent.right = z


def away_from(z):
    return RIGHT if z is z.parent.left else LEFT


def rotate(x, turn):
    global root
    left = turn == LEFT or (turn == towards_inside and x is x.parent.left)
    y = x.right if left else x.left
    inner = y.left if left else y.right
    if left:
        x.right, y.left = inner, x
    else:
        x.left, y.right = inner, x
    if inner is not None:
        inner.parent = x
    y.parent = x.parent
    if x.parent is None:
        root = y
    elif x is x.parent.left:
        x.parent.left = y
    else:
        x.parent.right = y
    x.parent = y


${code}


def show(t):
    return '-' if t is None else f'{t.key}{t.color}({show(t.left)} {show(t.right)})'


def clear():
    global root
    root = None


def add(key):
    insert(key)
    print(show(root))


${calls('', '')}
`,
  cpp: (code) => `#include <iostream>
#include <string>
enum Color { RED, BLACK };
enum Turn { LEFT, RIGHT, towardsInside };
struct Node {
  int key;
  Color color;
  Node* left = nullptr;
  Node* right = nullptr;
  Node* parent = nullptr;
  Node(int k, Color c) : key(k), color(c) {}
};
Node* root = nullptr;
void bstInsert(Node* z) {
  Node* at = root;
  while (at != nullptr) {
    z->parent = at;
    at = z->key < at->key ? at->left : at->right;
  }
  if (z->parent == nullptr) root = z;
  else if (z->key < z->parent->key) z->parent->left = z;
  else z->parent->right = z;
}
Turn awayFrom(Node* z) { return z == z->parent->left ? RIGHT : LEFT; }
void rotate(Node* x, Turn turn) {
  bool left = turn == LEFT || (turn == towardsInside && x == x->parent->left);
  Node* y = left ? x->right : x->left;
  Node* inner = left ? y->left : y->right;
  if (left) { x->right = inner; y->left = x; } else { x->left = inner; y->right = x; }
  if (inner != nullptr) inner->parent = x;
  y->parent = x->parent;
  if (x->parent == nullptr) root = y;
  else if (x == x->parent->left) x->parent->left = y;
  else x->parent->right = y;
  x->parent = y;
}
void fixup(Node* z);
${code}
std::string show(Node* t) {
  if (t == nullptr) return "-";
  return std::to_string(t->key) + (t->color == RED ? "r" : "b") + "(" + show(t->left) + " " + show(t->right) + ")";
}
void clear() { root = nullptr; }
void add(int key) { insert(key); std::cout << show(root) << "\\n"; }
int main() {
${calls('  ', ';')}
}
`,
};
