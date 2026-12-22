/** Segment tree in Java, Python and C++; the JavaScript is in ../segmentTree.ts. */

import { listing, type LevelListings } from '../../../listings/listing';

const java = listing(
  `
static int[] tree;                              // tree[node]: the sum of its range; 4n slots

static void build(int[] a, int node, int l, int r) {
  if (l == r) {
    tree[node] = a[l];                          // a leaf holds one element
    return;
  }
  int mid = (l + r) >> 1;
  build(a, 2 * node, l, mid);
  build(a, 2 * node + 1, mid + 1, r);
  tree[node] = tree[2 * node] + tree[2 * node + 1];
}

static void update(int node, int l, int r, int i, int value) {
  if (l == r) {
    tree[node] = value;                         // the leaf for a[i]
    return;
  }
  int mid = (l + r) >> 1;
  if (i <= mid) update(2 * node, l, mid, i, value);
  else update(2 * node + 1, mid + 1, r, i, value);
  tree[node] = tree[2 * node] + tree[2 * node + 1];   // refresh on the way up
}

static int query(int node, int l, int r, int ql, int qr) {
  if (qr < l || r < ql) return 0;               // disjoint: contributes nothing
  if (ql <= l && r <= qr) return tree[node];    // covered: take it whole
  int mid = (l + r) >> 1;                       // partial: ask both halves
  return query(2 * node, l, mid, ql, qr) + query(2 * node + 1, mid + 1, r, ql, qr);
}`,
  {
    build: 'static void build',
    leaf: 'tree[node] = a[l]',
    split: ['int mid =', 1],
    combine: ['tree[node] = tree[2 * node]', 1],
    update: 'static void update',
    setLeaf: 'tree[node] = value',
    goLeft: 'update(2 * node, l, mid',
    goRight: 'update(2 * node + 1, mid + 1',
    refresh: ['tree[node] = tree[2 * node]', 2],
    query: 'static int query',
    disjoint: 'return 0',
    covered: 'return tree[node]',
    partial: ['int mid =', 3],
    sum: 'return query(',
  },
);

const python = listing(
  `
tree: dict[int, int] = {}                 # tree[node]: the sum of its range


def build(a: list[int], node: int, l: int, r: int) -> None:
    if l == r:
        tree[node] = a[l]                 # a leaf holds one element
        return
    mid = (l + r) // 2
    build(a, 2 * node, l, mid)
    build(a, 2 * node + 1, mid + 1, r)
    tree[node] = tree[2 * node] + tree[2 * node + 1]


def update(node: int, l: int, r: int, i: int, value: int) -> None:
    if l == r:
        tree[node] = value                # the leaf for a[i]
        return
    mid = (l + r) // 2
    if i <= mid:
        update(2 * node, l, mid, i, value)
    else:
        update(2 * node + 1, mid + 1, r, i, value)
    tree[node] = tree[2 * node] + tree[2 * node + 1]  # refresh on the way up


def query(node: int, l: int, r: int, ql: int, qr: int) -> int:
    if qr < l or r < ql:
        return 0                          # disjoint: contributes nothing
    if ql <= l and r <= qr:
        return tree[node]                 # covered: take it whole
    mid = (l + r) // 2                    # partial: ask both halves
    return query(2 * node, l, mid, ql, qr) + query(2 * node + 1, mid + 1, r, ql, qr)`,
  {
    build: 'def build',
    leaf: 'tree[node] = a[l]',
    split: ['mid = (l', 1],
    combine: ['tree[node] = tree[2 * node]', 1],
    update: 'def update',
    setLeaf: 'tree[node] = value',
    goLeft: 'update(2 * node, l, mid',
    goRight: 'update(2 * node + 1, mid + 1',
    refresh: ['tree[node] = tree[2 * node]', 2],
    query: 'def query',
    disjoint: 'return 0',
    covered: 'return tree[node]',
    partial: ['mid = (l', 3],
    sum: 'return query(',
  },
);

const cpp = listing(
  `
std::vector<int> tree;                          // tree[node]: the sum of its range; 4n slots

void build(const std::vector<int>& a, int node, int l, int r) {
  if (l == r) {
    tree[node] = a[l];                          // a leaf holds one element
    return;
  }
  int mid = (l + r) >> 1;
  build(a, 2 * node, l, mid);
  build(a, 2 * node + 1, mid + 1, r);
  tree[node] = tree[2 * node] + tree[2 * node + 1];
}

void update(int node, int l, int r, int i, int value) {
  if (l == r) {
    tree[node] = value;                         // the leaf for a[i]
    return;
  }
  int mid = (l + r) >> 1;
  if (i <= mid) update(2 * node, l, mid, i, value);
  else update(2 * node + 1, mid + 1, r, i, value);
  tree[node] = tree[2 * node] + tree[2 * node + 1];   // refresh on the way up
}

int query(int node, int l, int r, int ql, int qr) {
  if (qr < l || r < ql) return 0;               // disjoint: contributes nothing
  if (ql <= l && r <= qr) return tree[node];    // covered: take it whole
  int mid = (l + r) >> 1;                       // partial: ask both halves
  return query(2 * node, l, mid, ql, qr) + query(2 * node + 1, mid + 1, r, ql, qr);
}`,
  {
    build: 'void build',
    leaf: 'tree[node] = a[l]',
    split: ['int mid =', 1],
    combine: ['tree[node] = tree[2 * node]', 1],
    update: 'void update',
    setLeaf: 'tree[node] = value',
    goLeft: 'update(2 * node, l, mid',
    goRight: 'update(2 * node + 1, mid + 1',
    refresh: ['tree[node] = tree[2 * node]', 2],
    query: 'int query',
    disjoint: 'return 0',
    covered: 'return tree[node]',
    partial: ['int mid =', 3],
    sum: 'return query(',
  },
);

export const listings: LevelListings = { java, python, cpp };
