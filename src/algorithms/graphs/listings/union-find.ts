/** Union-Find in Java, Python and C++; the JavaScript is in ../unionFind.ts. */

import { listing, type LevelListings } from '../../../listings/listing';

const java = listing(
  `
static int find(int x) {
  int root = x;
  while (parent[root] != root) root = parent[root];    // climb to the root
  while (parent[x] != root) {                          // path compression:
    int next = parent[x];                              //   every node on the way
    parent[x] = root;                                  //   now points straight at the root
    x = next;
  }
  return root;
}

static boolean union(int a, int b) {
  int ra = find(a), rb = find(b);
  if (ra == rb) return false;                          // already one set
  if (rank[ra] < rank[rb]) parent[ra] = rb;            // union by rank: shorter tree
  else if (rank[ra] > rank[rb]) parent[rb] = ra;       //   goes under the taller root
  else { parent[rb] = ra; rank[ra] += 1; }             // equal: pick one, it grows by 1
  return true;
}`,
  {
    findEnter: 'static int find',
    climb: 'root = parent[root]',
    compressLoop: 'while (parent[x] != root)',
    compressSet: 'parent[x] = root',
    findReturn: 'return root',
    unionEnter: 'static boolean union',
    roots: 'ra = find(a)',
    same: 'return false',
    shorter: 'parent[ra] = rb',
    taller: 'else if',
    equal: 'rank[ra] += 1',
    merged: 'return true',
  },
);

const python = listing(
  `
def find(x: int) -> int:
    root = x
    while parent[root] != root:
        root = parent[root]        # climb to the root
    while parent[x] != root:       # path compression:
        next_x = parent[x]         #   every node on the way
        parent[x] = root           #   now points straight at the root
        x = next_x
    return root


def union(a: int, b: int) -> bool:
    ra, rb = find(a), find(b)
    if ra == rb:
        return False               # already one set
    if rank[ra] < rank[rb]:
        parent[ra] = rb            # union by rank: shorter tree
    elif rank[ra] > rank[rb]:
        parent[rb] = ra            #   goes under the taller root
    else:
        parent[rb] = ra            # equal: pick one,
        rank[ra] += 1              #   it grows by 1
    return True`,
  {
    findEnter: 'def find',
    climb: 'root = parent[root]',
    compressLoop: 'while parent[x] != root',
    compressSet: 'parent[x] = root',
    findReturn: 'return root',
    unionEnter: 'def union',
    roots: 'ra, rb =',
    same: 'return False',
    shorter: 'parent[ra] = rb',
    taller: ['parent[rb] = ra', 1],
    equal: ['parent[rb] = ra', 2],
    merged: 'return True',
  },
);

const cpp = listing(
  `
int find(int x) {
  int root = x;
  while (parent[root] != root) root = parent[root];    // climb to the root
  while (parent[x] != root) {                          // path compression:
    int next = parent[x];                              //   every node on the way
    parent[x] = root;                                  //   now points straight at the root
    x = next;
  }
  return root;
}

bool unite(int a, int b) {                             // "union" is a C++ keyword
  int ra = find(a), rb = find(b);
  if (ra == rb) return false;                          // already one set
  if (rank[ra] < rank[rb]) parent[ra] = rb;            // union by rank: shorter tree
  else if (rank[ra] > rank[rb]) parent[rb] = ra;       //   goes under the taller root
  else { parent[rb] = ra; rank[ra] += 1; }             // equal: pick one, it grows by 1
  return true;
}`,
  {
    findEnter: 'int find(int x)',
    climb: 'root = parent[root]',
    compressLoop: 'while (parent[x] != root)',
    compressSet: 'parent[x] = root',
    findReturn: 'return root',
    unionEnter: 'bool unite',
    roots: 'ra = find(a)',
    same: 'return false',
    shorter: 'parent[ra] = rb',
    taller: 'else if',
    equal: 'rank[ra] += 1',
    merged: 'return true',
  },
);

export const listings: LevelListings = { java, python, cpp };
