/** AVL tree in Java, Python and C++; the JavaScript is in ../avl.ts. */

import { listing, type LevelListings } from '../../../listings/listing';

const java = listing(
  `
static Node insert(Node node, int key) {
  if (node == null) return new Node(key);
  if (key < node.key)      node.left  = insert(node.left, key);
  else if (key > node.key) node.right = insert(node.right, key);
  else return node;                             // duplicate: unchanged
  return rebalance(node);                       // fix on the way back up
}

static Node rebalance(Node node) {
  update(node);                                 // h = 1 + max(h(l), h(r))
  int bf = height(node.left) - height(node.right);
  if (bf > 1) {                                 // left-heavy
    if (balance(node.left) < 0) node.left = rotateLeft(node.left);     // LR
    return rotateRight(node);                   // LL
  }
  if (bf < -1) {                                // right-heavy
    if (balance(node.right) > 0) node.right = rotateRight(node.right); // RL
    return rotateLeft(node);                    // RR
  }
  return node;                                  // |bf| <= 1: nothing to do
}

static Node rotateLeft(Node x) {                // x's right child y moves up
  Node y = x.right;
  x.right = y.left;                             // y's left subtree crosses over
  y.left = x;
  update(x); update(y);
  return y;                                     // rotateRight is the mirror image
}

static Node remove(Node node, int key) {
  if (node == null) return null;
  if (key < node.key)      node.left  = remove(node.left, key);
  else if (key > node.key) node.right = remove(node.right, key);
  else if (node.left == null || node.right == null) {
    return node.left != null ? node.left : node.right;  // 0 or 1 child: splice out
  } else {
    Node succ = min(node.right);                // two children: copy successor
    node.key = succ.key;
    node.right = remove(node.right, succ.key);
  }
  return rebalance(node);                       // every ancestor re-checks
}`,
  {
    insertEnter: 'static Node insert',
    insertNew: 'return new Node',
    insertLeft: 'insert(node.left, key)',
    insertRight: 'insert(node.right, key)',
    insertDup: 'else return node;',
    insertRebalance: ['return rebalance(node)', 1],
    rebalanceEnter: 'static Node rebalance',
    update: 'update(node);',
    bf: 'int bf =',
    leftHeavy: 'if (bf > 1)',
    caseLR: 'balance(node.left) < 0',
    caseLL: 'return rotateRight(node)',
    rightHeavy: 'if (bf < -1)',
    caseRL: 'balance(node.right) > 0',
    caseRR: 'return rotateLeft(node)',
    balanced: ['return node; ', 2],
    rotateEnter: 'static Node rotateLeft',
    rotatePick: 'Node y = x.right',
    rotateCross: 'x.right = y.left',
    rotateHang: 'y.left = x;',
    rotateUpdate: 'update(x); update(y)',
    rotateReturn: 'return y;',
    removeEnter: 'static Node remove',
    removeNull: 'return null',
    removeLeft: 'remove(node.left, key)',
    removeRight: 'remove(node.right, key)',
    removeOneChild: 'node.left == null ||',
    removeSplice: 'return node.left != null',
    removeSucc: 'min(node.right)',
    removeCopy: 'node.key = succ.key',
    removeRecurse: 'remove(node.right, succ.key)',
    removeRebalance: ['return rebalance(node)', 2],
  },
);

const python = listing(
  `
def insert(node: Node | None, key: int) -> Node:
    if node is None:
        return Node(key)
    if key < node.key:
        node.left = insert(node.left, key)
    elif key > node.key:
        node.right = insert(node.right, key)
    else:
        return node                      # duplicate: unchanged
    return rebalance(node)               # fix on the way back up


def rebalance(node: Node) -> Node:
    update(node)                         # h = 1 + max(h(l), h(r))
    bf = height(node.left) - height(node.right)
    if bf > 1:                           # left-heavy
        if balance(node.left) < 0:
            node.left = rotate_left(node.left)     # LR
        return rotate_right(node)        # LL
    if bf < -1:                          # right-heavy
        if balance(node.right) > 0:
            node.right = rotate_right(node.right)  # RL
        return rotate_left(node)         # RR
    return node                          # |bf| <= 1: nothing to do


def rotate_left(x: Node) -> Node:        # x's right child y moves up
    y = x.right
    x.right = y.left                     # y's left subtree crosses over
    y.left = x
    update(x)
    update(y)
    return y                             # rotate_right is the mirror image


def remove(node: Node | None, key: int) -> Node | None:
    if node is None:
        return None
    if key < node.key:
        node.left = remove(node.left, key)
    elif key > node.key:
        node.right = remove(node.right, key)
    elif node.left is None or node.right is None:
        return node.left or node.right   # 0 or 1 child: splice out
    else:
        succ = min_node(node.right)      # two children: copy successor
        node.key = succ.key
        node.right = remove(node.right, succ.key)
    return rebalance(node)               # every ancestor re-checks`,
  {
    insertEnter: 'def insert',
    insertNew: 'return Node(key)',
    insertLeft: 'insert(node.left, key)',
    insertRight: 'insert(node.right, key)',
    insertDup: ['return node ', 1],
    insertRebalance: ['return rebalance(node)', 1],
    rebalanceEnter: 'def rebalance',
    update: 'update(node)',
    bf: 'bf = height',
    leftHeavy: 'if bf > 1',
    caseLR: 'node.left = rotate_left(node.left)',
    caseLL: 'return rotate_right(node)',
    rightHeavy: 'if bf < -1',
    caseRL: 'node.right = rotate_right(node.right)',
    caseRR: 'return rotate_left(node)',
    balanced: ['return node ', 2],
    rotateEnter: 'def rotate_left',
    rotatePick: 'y = x.right',
    rotateCross: 'x.right = y.left',
    rotateHang: 'y.left = x',
    rotateUpdate: 'update(y)',
    rotateReturn: 'return y ',
    removeEnter: 'def remove',
    removeNull: 'return None',
    removeLeft: 'remove(node.left, key)',
    removeRight: 'remove(node.right, key)',
    removeOneChild: 'elif node.left is None or',
    removeSplice: 'return node.left or',
    removeSucc: 'min_node(',
    removeCopy: 'node.key = succ.key',
    removeRecurse: 'remove(node.right, succ.key)',
    removeRebalance: ['return rebalance(node)', 2],
  },
);

const cpp = listing(
  `
Node* insert(Node* node, int key) {
  if (node == nullptr) return new Node(key);
  if (key < node->key)      node->left  = insert(node->left, key);
  else if (key > node->key) node->right = insert(node->right, key);
  else return node;                             // duplicate: unchanged
  return rebalance(node);                       // fix on the way back up
}

Node* rebalance(Node* node) {
  update(node);                                 // h = 1 + max(h(l), h(r))
  int bf = height(node->left) - height(node->right);
  if (bf > 1) {                                 // left-heavy
    if (balance(node->left) < 0) node->left = rotateLeft(node->left);     // LR
    return rotateRight(node);                   // LL
  }
  if (bf < -1) {                                // right-heavy
    if (balance(node->right) > 0) node->right = rotateRight(node->right); // RL
    return rotateLeft(node);                    // RR
  }
  return node;                                  // |bf| <= 1: nothing to do
}

Node* rotateLeft(Node* x) {                     // x's right child y moves up
  Node* y = x->right;
  x->right = y->left;                           // y's left subtree crosses over
  y->left = x;
  update(x); update(y);
  return y;                                     // rotateRight is the mirror image
}

Node* remove(Node* node, int key) {
  if (node == nullptr) return nullptr;
  if (key < node->key)      node->left  = remove(node->left, key);
  else if (key > node->key) node->right = remove(node->right, key);
  else if (node->left == nullptr || node->right == nullptr) {
    Node* child = node->left != nullptr ? node->left : node->right;
    delete node;                                // C++ frees it by hand
    return child;                               // 0 or 1 child: splice out
  } else {
    Node* succ = min(node->right);              // two children: copy successor
    node->key = succ->key;
    node->right = remove(node->right, succ->key);
  }
  return rebalance(node);                       // every ancestor re-checks
}`,
  {
    insertEnter: 'Node* insert',
    insertNew: 'return new Node',
    insertLeft: 'insert(node->left, key)',
    insertRight: 'insert(node->right, key)',
    insertDup: 'else return node;',
    insertRebalance: ['return rebalance(node)', 1],
    rebalanceEnter: 'Node* rebalance',
    update: 'update(node);',
    bf: 'int bf =',
    leftHeavy: 'if (bf > 1)',
    caseLR: 'balance(node->left) < 0',
    caseLL: 'return rotateRight(node)',
    rightHeavy: 'if (bf < -1)',
    caseRL: 'balance(node->right) > 0',
    caseRR: 'return rotateLeft(node)',
    balanced: ['return node; ', 2],
    rotateEnter: 'Node* rotateLeft',
    rotatePick: 'Node* y = x->right',
    rotateCross: 'x->right = y->left',
    rotateHang: 'y->left = x;',
    rotateUpdate: 'update(x); update(y)',
    rotateReturn: 'return y;',
    removeEnter: 'Node* remove',
    removeNull: 'return nullptr',
    removeLeft: 'remove(node->left, key)',
    removeRight: 'remove(node->right, key)',
    removeOneChild: 'node->left == nullptr ||',
    removeSplice: 'return child;',
    removeSucc: 'min(node->right)',
    removeCopy: 'node->key = succ->key',
    removeRecurse: 'remove(node->right, succ->key)',
    removeRebalance: ['return rebalance(node)', 2],
  },
);

export const listings: LevelListings = { java, python, cpp };
