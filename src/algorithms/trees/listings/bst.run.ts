import type { ListingRun } from '../../../listings/run';

const scattered = Array.from({ length: 30 }, (_, i) => ((i + 1) * 37) % 101 - 40);
/**
 * One tree each: +k inserts, -k deletes, ?k searches. The first is the level's
 * default. No key is inserted twice: the listing would hang the second one too.
 */
const CASES: readonly string[] = [
  '+50 +30 +70 +20 +40 +60 +80 +35 +45 +65 +55 ?45 -30 -50',
  '?5 -5 +5 ?5 ?4 -5 ?5 +6',
  '+1 +2 +3 +4 ?4 -1 -3 -4 -2',
  '+4 +3 +2 +1 ?0 -4 -2',
  '+50 +20 +90 +70 +95 +60 +80 +65 -50 -60 -65 -99 -70 ?70 ?95',
  [...scattered.map((key) => `+${key}`), ...scattered.filter((_, i) => i % 2 === 0).map((key) => `-${key}`), ...scattered.map((key) => `?${key}`)].join(' '),
];
const parsed = CASES.map((line) => line.split(' ').map((token) => ({ op: token.charAt(0), key: Number(token.slice(1)) })));

/** The BST a list of insertions makes: the first key on top, the smaller ones left, the larger right. */
function shape(keys: readonly number[]): string {
  const [top] = keys;
  if (top === undefined) return '-';
  return `${top}(${shape(keys.filter((key) => key < top))} ${shape(keys.filter((key) => key > top))})`;
}

/**
 * Follows the insertion order instead of a tree. Deleting a key with one side
 * empty drops it from the list; otherwise its successor takes its place there.
 */
function* expect(): Generator<string> {
  for (const ops of parsed) {
    let keys: number[] = [];
    for (const { op, key } of ops) {
      if (op === '?') {
        yield keys.includes(key) ? `${key} found` : `${key} missing`;
        continue;
      }
      if (op === '+') keys.push(key);
      const at = keys.indexOf(key);
      if (op === '-' && at >= 0) {
        // Below a key are those with nothing inserted earlier in between.
        const below = keys.filter((k, i) => i > at && !keys.slice(0, at).some((x) => x > Math.min(k, key) && x < Math.max(k, key)));
        const larger = below.filter((k) => k > key);
        const next = Math.min(...larger);
        keys = keys.filter((k) => k !== key);
        if (larger.length > 0 && larger.length < below.length) {
          keys = keys.filter((k) => k !== next);
          keys.splice(at, 0, next);
        }
      }
      yield shape(keys);
    }
  }
}

const VERB: Readonly<Record<string, string>> = { '+': 'add', '-': 'drop', '?': 'find' };
const calls = (indent: string, end: string): string =>
  parsed.map((ops) => [`${indent}clear()${end}`, ...ops.map(({ op, key }) => `${indent}${VERB[op]}(${key})${end}`)].join('\n')).join('\n');

export const run: ListingRun = {
  expected: [...expect()],
  js: (code) => `class Node {
  key: number;
  left: Node | null = null;
  right: Node | null = null;
  constructor(key: number) { this.key = key; }
}
let tree: Node | null = null;
function min(node: Node): Node { return node.left === null ? node : min(node.left); }
function replaceInParent(node: Node, child: Node | null): void {
  const look = (at: Node | null): void => {
    if (at === null) return;
    if (at.left === node) at.left = child;
    else if (at.right === node) at.right = child;
    else { look(at.left); look(at.right); }
  };
  if (tree === node) tree = child;
  else look(tree);
}
${code}
function show(t: Node | null): string { return t === null ? '-' : t.key + '(' + show(t.left) + ' ' + show(t.right) + ')'; }
function clear(): void { tree = null; }
function add(key: number): void { tree = insert(tree, key); console.log(show(tree)); }
function drop(key: number): void {
  const node = search(tree, key);
  if (node !== null) remove(node);
  console.log(show(tree));
}
function find(key: number): void {
  const node = search(tree, key);
  console.log(key + (node !== null && node.key === key ? ' found' : ' missing'));
}
${calls('', ';')}
`,
  java: (code) => `public class Main {
  static class Node {
    int key;
    Node left, right;
    Node(int key) { this.key = key; }
  }
  static Node tree;
  static Node min(Node node) { return node.left == null ? node : min(node.left); }
  static void look(Node at, Node node, Node child) {
    if (at == null) return;
    if (at.left == node) at.left = child;
    else if (at.right == node) at.right = child;
    else { look(at.left, node, child); look(at.right, node, child); }
  }
  static void replaceInParent(Node node, Node child) {
    if (tree == node) tree = child;
    else look(tree, node, child);
  }
${code}
  static String show(Node t) { return t == null ? "-" : t.key + "(" + show(t.left) + " " + show(t.right) + ")"; }
  static void clear() { tree = null; }
  static void add(int key) { tree = insert(tree, key); System.out.println(show(tree)); }
  static void drop(int key) {
    Node node = search(tree, key);
    if (node != null) remove(node);
    System.out.println(show(tree));
  }
  static void find(int key) {
    Node node = search(tree, key);
    System.out.println(key + (node != null && node.key == key ? " found" : " missing"));
  }
  public static void main(String[] args) {
${calls('    ', ';')}
  }
}
`,
  python: (code) => `class Node:
    def __init__(self, key):
        self.key = key
        self.left = self.right = None


tree = None


def min_node(node):
    return node if node.left is None else min_node(node.left)


def look(at, node, child):
    if at is None:
        return
    if at.left is node:
        at.left = child
    elif at.right is node:
        at.right = child
    else:
        look(at.left, node, child)
        look(at.right, node, child)


def replace_in_parent(node, child):
    global tree
    if tree is node:
        tree = child
    else:
        look(tree, node, child)


${code}


def show(t):
    return '-' if t is None else f'{t.key}({show(t.left)} {show(t.right)})'


def clear():
    global tree
    tree = None


def add(key):
    global tree
    tree = insert(tree, key)
    print(show(tree))


def drop(key):
    node = search(tree, key)
    if node is not None:
        remove(node)
    print(show(tree))


def find(key):
    node = search(tree, key)
    print(key, 'found' if node is not None and node.key == key else 'missing')


${calls('', '')}
`,
  cpp: (code) => `#include <iostream>
#include <string>
struct Node {
  int key;
  Node* left = nullptr;
  Node* right = nullptr;
  explicit Node(int k) : key(k) {}
};
Node* tree = nullptr;
Node* min(Node* node) { return node->left == nullptr ? node : min(node->left); }
void look(Node* at, Node* node, Node* child) {
  if (at == nullptr) return;
  if (at->left == node) at->left = child;
  else if (at->right == node) at->right = child;
  else { look(at->left, node, child); look(at->right, node, child); }
}
void replaceInParent(Node* node, Node* child) {
  if (tree == node) tree = child;
  else look(tree, node, child);
}
${code}
std::string show(Node* t) {
  return t == nullptr ? "-" : std::to_string(t->key) + "(" + show(t->left) + " " + show(t->right) + ")";
}
void clear() { tree = nullptr; }
void add(int key) { tree = insert(tree, key); std::cout << show(tree) << "\\n"; }
void drop(int key) {
  Node* node = search(tree, key);
  if (node != nullptr) remove(node);
  std::cout << show(tree) << "\\n";
}
void find(int key) {
  Node* node = search(tree, key);
  std::cout << key << (node != nullptr && node->key == key ? " found" : " missing") << "\\n";
}
int main() {
${calls('  ', ';')}
}
`,
};
