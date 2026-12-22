/** Binary search tree in Java, Python and C++; the JavaScript is in ../bst.ts. */

import { listing, type LevelListings } from '../../../listings/listing';

const java = listing(
  `
static Node search(Node root, int key) {
  Node cur = root;
  while (cur != null) {
    if (key == cur.key) return cur;              // hit
    cur = key < cur.key ? cur.left : cur.right;  // go the one way it can be
  }
  return null;                                   // fell off the tree
}

static Node insert(Node root, int key) {
  Node parent = null, cur = root;
  while (cur != null) {                          // walk down to a null slot
    parent = cur;
    cur = key < cur.key ? cur.left : cur.right;
  }
  Node node = new Node(key);
  if (parent == null) return node;               // empty tree: new root
  if (key < parent.key) parent.left = node;
  else                  parent.right = node;
  return root;
}

static void remove(Node node) {
  if (node.left != null && node.right != null) {
    Node succ = min(node.right);                 // in-order successor
    node.key = succ.key;                         // overwrite, then delete
    node = succ;                                 //   the successor instead
  }
  Node child = node.left != null ? node.left : node.right;
  replaceInParent(node, child);                  // 0 or 1 child: splice out
}`,
  {
    searchEnter: 'static Node search',
    searchLoop: ['while', 1],
    searchHit: 'return cur',
    searchStep: ['cur = key <', 1],
    searchMiss: 'return null',
    insertEnter: 'static Node insert',
    insertLoop: ['while', 2],
    insertStep: ['cur = key <', 2],
    insertNew: 'new Node(key)',
    insertRoot: 'return node;',
    insertLeft: 'parent.left = node',
    insertRight: 'parent.right = node',
    removeEnter: 'static void remove',
    removeTwo: 'if (node.left != null &&',
    removeSucc: 'min(node.right)',
    removeCopy: 'node.key = succ.key',
    removeRetarget: 'node = succ;',
    removeChild: 'Node child =',
    removeSplice: 'replaceInParent(',
  },
);

const python = listing(
  `
def search(root: Node | None, key: int) -> Node | None:
    cur = root
    while cur is not None:
        if key == cur.key:
            return cur                       # hit
        # go the one way it can be
        cur = cur.left if key < cur.key else cur.right
    return None                              # fell off the tree


def insert(root: Node | None, key: int) -> Node:
    parent, cur = None, root
    while cur is not None:                   # walk down to an empty slot
        parent = cur
        cur = cur.left if key < cur.key else cur.right
    node = Node(key)
    if parent is None:
        return node                          # empty tree: new root
    if key < parent.key:
        parent.left = node
    else:
        parent.right = node
    return root


def remove(node: Node) -> None:
    if node.left is not None and node.right is not None:
        succ = min_node(node.right)          # in-order successor
        node.key = succ.key                  # overwrite, then delete
        node = succ                          #   the successor instead
    child = node.left or node.right          # 0 or 1 child: splice out
    replace_in_parent(node, child)`,
  {
    searchEnter: 'def search',
    searchLoop: ['while', 1],
    searchHit: 'return cur',
    searchStep: ['cur = cur.left if', 1],
    searchMiss: 'return None',
    insertEnter: 'def insert',
    insertLoop: ['while', 2],
    insertStep: ['cur = cur.left if', 2],
    insertNew: 'node = Node(key)',
    insertRoot: 'return node',
    insertLeft: 'parent.left = node',
    insertRight: 'parent.right = node',
    removeEnter: 'def remove',
    removeTwo: 'if node.left is not None',
    removeSucc: 'min_node(',
    removeCopy: 'node.key = succ.key',
    removeRetarget: 'node = succ ',
    removeChild: 'child = node.left',
    removeSplice: 'replace_in_parent(',
  },
);

const cpp = listing(
  `
Node* search(Node* root, int key) {
  Node* cur = root;
  while (cur != nullptr) {
    if (key == cur->key) return cur;                // hit
    cur = key < cur->key ? cur->left : cur->right;  // go the one way it can be
  }
  return nullptr;                                   // fell off the tree
}

Node* insert(Node* root, int key) {
  Node *parent = nullptr, *cur = root;
  while (cur != nullptr) {                          // walk down to a null slot
    parent = cur;
    cur = key < cur->key ? cur->left : cur->right;
  }
  Node* node = new Node(key);
  if (parent == nullptr) return node;               // empty tree: new root
  if (key < parent->key) parent->left = node;
  else                   parent->right = node;
  return root;
}

void remove(Node* node) {
  if (node->left != nullptr && node->right != nullptr) {
    Node* succ = min(node->right);                  // in-order successor
    node->key = succ->key;                          // overwrite, then delete
    node = succ;                                    //   the successor instead
  }
  Node* child = node->left != nullptr ? node->left : node->right;
  replaceInParent(node, child);                     // 0 or 1 child: splice out
  delete node;                                      // C++ frees it by hand
}`,
  {
    searchEnter: 'Node* search',
    searchLoop: ['while', 1],
    searchHit: 'return cur',
    searchStep: ['cur = key <', 1],
    searchMiss: 'return nullptr',
    insertEnter: 'Node* insert',
    insertLoop: ['while', 2],
    insertStep: ['cur = key <', 2],
    insertNew: 'new Node(key)',
    insertRoot: 'return node;',
    insertLeft: 'parent->left = node',
    insertRight: 'parent->right = node',
    removeEnter: 'void remove',
    removeTwo: 'if (node->left != nullptr &&',
    removeSucc: 'min(node->right)',
    removeCopy: 'node->key = succ->key',
    removeRetarget: 'node = succ;',
    removeChild: 'Node* child =',
    removeSplice: 'replaceInParent(',
  },
);

export const listings: LevelListings = { java, python, cpp };
