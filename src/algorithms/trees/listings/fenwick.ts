/** Fenwick tree in Java, Python and C++; the JavaScript is in ../fenwick.ts. */

import { listing, type LevelListings } from '../../../listings/listing';

const java = listing(
  `
static int lowbit(int i) {
  return i & -i;                           // the lowest set bit of i
}

static int[] build(int[] a) {              // a and tree are 1-indexed
  int[] tree = a.clone();
  for (int i = 1; i < tree.length; i++) {
    int parent = i + lowbit(i);
    if (parent < tree.length) tree[parent] += tree[i];   // pass the total up
  }
  return tree;
}

static void add(int[] tree, int i, int delta) {
  for (; i < tree.length; i += lowbit(i)) {
    tree[i] += delta;                      // every range that contains i
  }
}

static int prefix(int[] tree, int i) {
  int sum = 0;
  for (; i > 0; i -= lowbit(i)) {
    sum += tree[i];                        // tree[i] covers (i - lowbit(i), i]
  }
  return sum;                              // a[l..r] = prefix(r) - prefix(l - 1)
}`,
  {
    copy: 'a.clone()',
    parent: 'int parent =',
    pass: 'tree[parent] += tree[i]',
    add: 'static void add',
    addStep: 'tree[i] += delta',
    prefix: 'static int prefix',
    prefixStep: 'sum += tree[i]',
    ret: 'return sum',
  },
);

const python = listing(
  `
def lowbit(i: int) -> int:
    return i & -i                          # the lowest set bit of i


def build(a: list[int]) -> list[int]:      # a and tree are 1-indexed
    tree = a.copy()
    for i in range(1, len(tree)):
        parent = i + lowbit(i)
        if parent < len(tree):
            tree[parent] += tree[i]        # pass the total up
    return tree


def add(tree: list[int], i: int, delta: int) -> None:
    while i < len(tree):
        tree[i] += delta                   # every range that contains i
        i += lowbit(i)


def prefix(tree: list[int], i: int) -> int:
    total = 0
    while i > 0:
        total += tree[i]                   # tree[i] covers (i - lowbit(i), i]
        i -= lowbit(i)
    return total                           # a[l..r] = prefix(r) - prefix(l - 1)`,
  {
    copy: 'a.copy()',
    parent: 'parent = i',
    pass: 'tree[parent] += tree[i]',
    add: 'def add',
    addStep: 'tree[i] += delta',
    prefix: 'def prefix',
    prefixStep: 'total += tree[i]',
    ret: 'return total',
  },
);

const cpp = listing(
  `
int lowbit(int i) {
  return i & -i;                           // the lowest set bit of i
}

std::vector<int> build(const std::vector<int>& a) {      // a and tree are 1-indexed
  std::vector<int> tree = a;
  for (int i = 1; i < std::ssize(tree); i++) {
    int parent = i + lowbit(i);
    if (parent < std::ssize(tree)) tree[parent] += tree[i];   // pass the total up
  }
  return tree;
}

void add(std::vector<int>& tree, int i, int delta) {
  for (; i < std::ssize(tree); i += lowbit(i)) {
    tree[i] += delta;                      // every range that contains i
  }
}

int prefix(const std::vector<int>& tree, int i) {
  int sum = 0;
  for (; i > 0; i -= lowbit(i)) {
    sum += tree[i];                        // tree[i] covers (i - lowbit(i), i]
  }
  return sum;                              // a[l..r] = prefix(r) - prefix(l - 1)
}`,
  {
    copy: 'std::vector<int> tree = a',
    parent: 'int parent =',
    pass: 'tree[parent] += tree[i]',
    add: 'void add',
    addStep: 'tree[i] += delta',
    prefix: 'int prefix',
    prefixStep: 'sum += tree[i]',
    ret: 'return sum',
  },
);

export const listings: LevelListings = { java, python, cpp };
