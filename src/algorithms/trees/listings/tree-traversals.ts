/** Tree traversals in Java, Python and C++; the JavaScript is in ../traversals.ts. */

import { listing, type LevelListings } from '../../../listings/listing';

const java = listing(
  `
static void preorder(Node node) {
  if (node == null) return;
  visit(node);                          // root, left, right
  preorder(node.left);
  preorder(node.right);
}

static void inorder(Node node) {
  if (node == null) return;
  inorder(node.left);
  visit(node);                          // left, root, right: sorted for a BST
  inorder(node.right);
}

static void postorder(Node node) {
  if (node == null) return;
  postorder(node.left);
  postorder(node.right);
  visit(node);                          // left, right, root: children first
}

static void levelorder(Node root) {
  Queue<Node> queue = new ArrayDeque<>(List.of(root));
  while (!queue.isEmpty()) {
    Node node = queue.remove();         // FIFO: finish a level before the next
    visit(node);
    if (node.left != null)  queue.add(node.left);
    if (node.right != null) queue.add(node.right);
  }
}`,
  {
    'preorder.enter': 'static void preorder',
    'preorder.base': ['return;', 1],
    'preorder.visit': ['visit(node);', 1],
    'preorder.left': 'preorder(node.left)',
    'preorder.right': 'preorder(node.right)',
    'inorder.enter': 'static void inorder',
    'inorder.base': ['return;', 2],
    'inorder.left': 'inorder(node.left)',
    'inorder.visit': ['visit(node);', 2],
    'inorder.right': 'inorder(node.right)',
    'postorder.enter': 'static void postorder',
    'postorder.base': ['return;', 3],
    'postorder.left': 'postorder(node.left)',
    'postorder.right': 'postorder(node.right)',
    'postorder.visit': ['visit(node);', 3],
    'levelorder.enter': 'static void levelorder',
    'levelorder.base': 'new ArrayDeque',
    'levelorder.init': 'new ArrayDeque',
    'levelorder.loop': 'while',
    'levelorder.shift': 'queue.remove()',
    'levelorder.visit': ['visit(node);', 4],
    'levelorder.left': 'queue.add(node.left)',
    'levelorder.pushLeft': 'queue.add(node.left)',
    'levelorder.right': 'queue.add(node.right)',
    'levelorder.pushRight': 'queue.add(node.right)',
  },
);

const python = listing(
  `
def preorder(node: Node | None) -> None:
    if node is None:
        return
    visit(node)                   # root, left, right
    preorder(node.left)
    preorder(node.right)


def inorder(node: Node | None) -> None:
    if node is None:
        return
    inorder(node.left)
    visit(node)                   # left, root, right: sorted for a BST
    inorder(node.right)


def postorder(node: Node | None) -> None:
    if node is None:
        return
    postorder(node.left)
    postorder(node.right)
    visit(node)                   # left, right, root: children first


def levelorder(root: Node) -> None:
    queue = deque([root])
    while queue:
        node = queue.popleft()    # FIFO: finish a level before the next
        visit(node)
        if node.left is not None:
            queue.append(node.left)
        if node.right is not None:
            queue.append(node.right)`,
  {
    'preorder.enter': 'def preorder',
    'preorder.base': ['return', 1],
    'preorder.visit': ['visit(node)', 1],
    'preorder.left': 'preorder(node.left)',
    'preorder.right': 'preorder(node.right)',
    'inorder.enter': 'def inorder',
    'inorder.base': ['return', 2],
    'inorder.left': 'inorder(node.left)',
    'inorder.visit': ['visit(node)', 2],
    'inorder.right': 'inorder(node.right)',
    'postorder.enter': 'def postorder',
    'postorder.base': ['return', 3],
    'postorder.left': 'postorder(node.left)',
    'postorder.right': 'postorder(node.right)',
    'postorder.visit': ['visit(node)', 3],
    'levelorder.enter': 'def levelorder',
    'levelorder.base': 'deque([root])',
    'levelorder.init': 'deque([root])',
    'levelorder.loop': 'while queue',
    'levelorder.shift': 'queue.popleft()',
    'levelorder.visit': ['visit(node)', 4],
    'levelorder.left': 'queue.append(node.left)',
    'levelorder.pushLeft': 'queue.append(node.left)',
    'levelorder.right': 'queue.append(node.right)',
    'levelorder.pushRight': 'queue.append(node.right)',
  },
);

const cpp = listing(
  `
void preorder(Node* node) {
  if (node == nullptr) return;
  visit(node);                          // root, left, right
  preorder(node->left);
  preorder(node->right);
}

void inorder(Node* node) {
  if (node == nullptr) return;
  inorder(node->left);
  visit(node);                          // left, root, right: sorted for a BST
  inorder(node->right);
}

void postorder(Node* node) {
  if (node == nullptr) return;
  postorder(node->left);
  postorder(node->right);
  visit(node);                          // left, right, root: children first
}

void levelorder(Node* root) {
  std::deque<Node*> queue = {root};
  while (!queue.empty()) {
    Node* node = queue.front();
    queue.pop_front();                  // FIFO: finish a level before the next
    visit(node);
    if (node->left != nullptr)  queue.push_back(node->left);
    if (node->right != nullptr) queue.push_back(node->right);
  }
}`,
  {
    'preorder.enter': 'void preorder',
    'preorder.base': ['return;', 1],
    'preorder.visit': ['visit(node);', 1],
    'preorder.left': 'preorder(node->left)',
    'preorder.right': 'preorder(node->right)',
    'inorder.enter': 'void inorder',
    'inorder.base': ['return;', 2],
    'inorder.left': 'inorder(node->left)',
    'inorder.visit': ['visit(node);', 2],
    'inorder.right': 'inorder(node->right)',
    'postorder.enter': 'void postorder',
    'postorder.base': ['return;', 3],
    'postorder.left': 'postorder(node->left)',
    'postorder.right': 'postorder(node->right)',
    'postorder.visit': ['visit(node);', 3],
    'levelorder.enter': 'void levelorder',
    'levelorder.base': 'queue = {root}',
    'levelorder.init': 'queue = {root}',
    'levelorder.loop': 'while',
    'levelorder.shift': 'queue.pop_front()',
    'levelorder.visit': ['visit(node);', 4],
    'levelorder.left': 'queue.push_back(node->left)',
    'levelorder.pushLeft': 'queue.push_back(node->left)',
    'levelorder.right': 'queue.push_back(node->right)',
    'levelorder.pushRight': 'queue.push_back(node->right)',
  },
);

export const listings: LevelListings = { java, python, cpp };
