/** Red-black insertion in Java, Python and C++; the JavaScript is in ../redBlack.ts. */

import { listing, type LevelListings } from '../../../listings/listing';

const java = listing(
  `
static void insert(int key) {
  Node z = new Node(key, RED);                   // new nodes start red
  bstInsert(z);                                  // ordinary BST descent
  fixup(z);
}

static void fixup(Node z) {
  while (z.parent != null && z.parent.color == RED) {
    Node p = z.parent, g = p.parent;             // red parent => g exists and is black
    Node uncle = p == g.left ? g.right : g.left;
    if (uncle != null && uncle.color == RED) {
      p.color = BLACK; uncle.color = BLACK;      // case 1: recolour, then
      g.color = RED;                             //   push the problem up
      z = g;
    } else {
      if (z == (p == g.left ? p.right : p.left)) {
        z = p; rotate(z, towardsInside);         // case 2: straighten the zig-zag
      }
      z.parent.color = BLACK;                    // case 3: recolour and rotate
      g.color = RED;                             //   the grandparent down
      rotate(g, awayFrom(z));
    }
  }
  root.color = BLACK;                            // the root is always black
}`,
  {
    insertEnter: 'static void insert',
    newNode: 'new Node(key, RED)',
    bstInsert: 'bstInsert(z);',
    callFixup: '  fixup(z);',
    fixupEnter: 'static void fixup',
    loop: 'while',
    family: 'Node p = z.parent',
    uncle: 'Node uncle =',
    case1Test: 'if (uncle != null',
    case1Recolour: 'uncle.color = BLACK;',
    case1Push: 'z = g;',
    case2Test: 'if (z == (',
    case2Rotate: 'rotate(z, towardsInside)',
    case3Recolour: 'z.parent.color = BLACK',
    case3Rotate: 'rotate(g, awayFrom(z))',
    rootBlack: 'root.color = BLACK',
  },
);

const python = listing(
  `
def insert(key: int) -> None:
    z = Node(key, RED)                    # new nodes start red
    bst_insert(z)                         # ordinary BST descent
    fixup(z)


def fixup(z: Node) -> None:
    while z.parent is not None and z.parent.color == RED:
        p, g = z.parent, z.parent.parent  # red parent => g exists and is black
        uncle = g.right if p is g.left else g.left
        if uncle is not None and uncle.color == RED:
            p.color = uncle.color = BLACK     # case 1: recolour, then
            g.color = RED                     #   push the problem up
            z = g
        else:
            if z is (p.right if p is g.left else p.left):
                z = p                         # case 2: straighten the zig-zag
                rotate(z, towards_inside)
            z.parent.color = BLACK            # case 3: recolour and rotate
            g.color = RED                     #   the grandparent down
            rotate(g, away_from(z))
    root.color = BLACK                    # the root is always black`,
  {
    insertEnter: 'def insert',
    newNode: 'Node(key, RED)',
    bstInsert: 'bst_insert(z)',
    callFixup: '  fixup(z)',
    fixupEnter: 'def fixup',
    loop: 'while',
    family: 'p, g = z.parent',
    uncle: 'uncle = g.right',
    case1Test: 'if uncle is not None',
    case1Recolour: 'p.color = uncle.color = BLACK',
    case1Push: 'z = g',
    case2Test: 'if z is (',
    case2Rotate: 'rotate(z, towards_inside)',
    case3Recolour: 'z.parent.color = BLACK',
    case3Rotate: 'rotate(g, away_from(z))',
    rootBlack: 'root.color = BLACK',
  },
);

const cpp = listing(
  `
void insert(int key) {
  Node* z = new Node(key, RED);                  // new nodes start red
  bstInsert(z);                                  // ordinary BST descent
  fixup(z);
}

void fixup(Node* z) {
  while (z->parent != nullptr && z->parent->color == RED) {
    Node *p = z->parent, *g = p->parent;         // red parent => g exists and is black
    Node* uncle = p == g->left ? g->right : g->left;
    if (uncle != nullptr && uncle->color == RED) {
      p->color = BLACK; uncle->color = BLACK;    // case 1: recolour, then
      g->color = RED;                            //   push the problem up
      z = g;
    } else {
      if (z == (p == g->left ? p->right : p->left)) {
        z = p; rotate(z, towardsInside);         // case 2: straighten the zig-zag
      }
      z->parent->color = BLACK;                  // case 3: recolour and rotate
      g->color = RED;                            //   the grandparent down
      rotate(g, awayFrom(z));
    }
  }
  root->color = BLACK;                           // the root is always black
}`,
  {
    insertEnter: 'void insert',
    newNode: 'new Node(key, RED)',
    bstInsert: 'bstInsert(z);',
    callFixup: '  fixup(z);',
    fixupEnter: 'void fixup',
    loop: 'while',
    family: 'Node *p = z->parent',
    uncle: 'Node* uncle =',
    case1Test: 'if (uncle != nullptr',
    case1Recolour: 'uncle->color = BLACK;',
    case1Push: 'z = g;',
    case2Test: 'if (z == (',
    case2Rotate: 'rotate(z, towardsInside)',
    case3Recolour: 'z->parent->color = BLACK',
    case3Rotate: 'rotate(g, awayFrom(z))',
    rootBlack: 'root->color = BLACK',
  },
);

export const listings: LevelListings = { java, python, cpp };
