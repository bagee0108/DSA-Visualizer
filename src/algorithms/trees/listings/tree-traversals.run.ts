import type { ListingRun } from '../../../listings/run';

/** Keys inserted into a plain BST in this order; the first is the level's default. */
const CASES: readonly (readonly number[])[] = [
  [50, 30, 70, 20, 40, 60, 80, 35, 45],
  [],
  [7],
  [1, 2, 3, 4, 5],
  [5, 4, 3, 2, 1],
  [2, -9, 11, -4, 0, 6, -7, 20, 13],
];
const ORDERS = ['preorder', 'inorder', 'postorder', 'levelorder'] as const;

/**
 * No tree is built here. In a BST, x is above k exactly when x was inserted
 * first among all the keys from x to k, and each order is a sort by that.
 */
function ordered(keys: readonly number[], order: (typeof ORDERS)[number]): number[] {
  const above = (x: number, k: number): boolean => x !== k && keys.find((key) => key >= Math.min(x, k) && key <= Math.max(x, k)) === x;
  const depth = (k: number): number => keys.filter((x) => above(x, k)).length;
  return [...keys].sort((a, b) => {
    if (order === 'levelorder') return depth(a) - depth(b) || a - b;
    const first = order === 'postorder' ? 1 : -1;
    if (order !== 'inorder' && above(a, b)) return first;
    if (order !== 'inorder' && above(b, a)) return -first;
    return a - b;
  });
}

// Level order starts from a node, so the empty tree runs only the other three.
const ordersFor = (keys: readonly number[]) => ORDERS.filter((order) => order !== 'levelorder' || keys.length > 0);
const calls = (build: (keys: readonly number[]) => string, call: (order: string) => string): string =>
  CASES.map((keys) => [build(keys), ...ordersFor(keys).map(call)].join('\n')).join('\n');

export const run: ListingRun = {
  expected: CASES.flatMap((keys) => ordersFor(keys).map((order) => [`${order}:`, ...ordered(keys, order)].join(' '))),
  js: (code) => `class Node {
  key: number;
  left: Node | null = null;
  right: Node | null = null;
  constructor(key: number) { this.key = key; }
}
let line = '';
function visit(node: Node): void { line += ' ' + node.key; }
function hang(node: Node | null, key: number): Node {
  if (node === null) return new Node(key);
  if (key < node.key) node.left = hang(node.left, key);
  else node.right = hang(node.right, key);
  return node;
}
function print(name: string, traverse: (node: Node) => void, tree: Node): void {
  line = name + ':';
  traverse(tree);
  console.log(line);
}
${code}
let tree: Node | null = null;
${calls((keys) => `tree = null;\nfor (const key of [${keys.join(', ')}]) tree = hang(tree, key);`, (order) => `print('${order}', ${order}, tree);`)}
`,
  java: (code) => `import java.util.*;
import java.util.function.Consumer;
public class Main {
  static class Node {
    int key;
    Node left, right;
    Node(int key) { this.key = key; }
  }
  static StringBuilder line;
  static void visit(Node node) { line.append(' ').append(node.key); }
  static Node hang(Node node, int key) {
    if (node == null) return new Node(key);
    if (key < node.key) node.left = hang(node.left, key);
    else node.right = hang(node.right, key);
    return node;
  }
  static void print(String name, Consumer<Node> traverse, Node tree) {
    line = new StringBuilder(name + ":");
    traverse.accept(tree);
    System.out.println(line);
  }
${code}
  public static void main(String[] args) {
    Node tree;
${calls((keys) => `    tree = null;\n    for (int key : new int[] {${keys.join(', ')}}) tree = hang(tree, key);`, (order) => `    print("${order}", Main::${order}, tree);`)}
  }
}
`,
  python: (code) => `from collections import deque


class Node:
    def __init__(self, key):
        self.key = key
        self.left = self.right = None


line = []


def visit(node):
    line.append(node.key)


def hang(node, key):
    if node is None:
        return Node(key)
    if key < node.key:
        node.left = hang(node.left, key)
    else:
        node.right = hang(node.right, key)
    return node


def show(traverse, tree):
    line.clear()
    traverse(tree)
    print(traverse.__name__ + ':', *line)


${code}


${calls((keys) => `tree = None\nfor key in [${keys.join(', ')}]:\n    tree = hang(tree, key)`, (order) => `show(${order}, tree)`)}
`,
  cpp: (code) => `#include <deque>
#include <iostream>
#include <string>
#include <vector>
struct Node {
  int key;
  Node* left = nullptr;
  Node* right = nullptr;
  explicit Node(int k) : key(k) {}
};
std::string line;
void visit(Node* node) { line += " " + std::to_string(node->key); }
Node* hang(Node* node, int key) {
  if (node == nullptr) return new Node(key);
  if (key < node->key) node->left = hang(node->left, key);
  else node->right = hang(node->right, key);
  return node;
}
void print(const std::string& name, void (*traverse)(Node*), Node* tree) {
  line = name + ":";
  traverse(tree);
  std::cout << line << "\\n";
}
${code}
int main() {
  Node* tree = nullptr;
${calls((keys) => `  tree = nullptr;\n  for (int key : std::vector<int>{${keys.join(', ')}}) tree = hang(tree, key);`, (order) => `  print("${order}", ${order}, tree);`)}
}
`,
};
