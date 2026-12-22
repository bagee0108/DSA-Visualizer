/** Kruskal's minimum spanning tree in Java, Python and C++; the JavaScript is in ../kruskal.ts. */

import { listing, type LevelListings } from '../../../listings/listing';

const java = listing(
  `
static List<Edge> kruskal() {
  List<Edge> sorted = new ArrayList<>(edges);
  sorted.sort(byWeight);                     // ties: smaller endpoint pair first
  List<Edge> tree = new ArrayList<>();
  for (Edge e : sorted) {
    int ru = find(e.u()), rv = find(e.v());  // which tree is each end in?
    if (ru == rv) continue;                  // same tree already: this edge would close a cycle
    union(ru, rv);                           // by rank, as in Union-Find
    tree.add(e);
    if (tree.size() == nodes.length - components) break;  // the forest is complete
  }
  return tree;
}`,
  {
    sort: 'sorted.sort(byWeight)',
    find: 'find(e.u()), rv = find(e.v())',
    same: 'ru == rv',
    union: 'union(ru, rv)',
    push: 'tree.add(e)',
    stop: 'break;',
    done: 'return tree',
  },
);

const python = listing(
  `
def kruskal() -> list[Edge]:
    ordered = sorted(edges, key=by_weight)  # ties: smaller endpoint pair first
    tree: list[Edge] = []
    for u, v, w in ordered:
        ru, rv = find(u), find(v)           # which tree is each end in?
        if ru == rv:
            continue                        # same tree already: this edge would close a cycle
        union(ru, rv)                       # by rank, as in Union-Find
        tree.append((u, v, w))
        if len(tree) == len(nodes) - components:
            break                           # the spanning forest is complete
    return tree`,
  {
    sort: 'sorted(edges, key=by_weight)',
    find: 'find(u), find(v)',
    same: 'continue',
    union: 'union(ru, rv)',
    push: 'tree.append',
    stop: 'break',
    done: 'return tree',
  },
);

const cpp = listing(
  `
std::vector<Edge> kruskal() {
  std::vector<Edge> sorted = edges;
  std::ranges::sort(sorted, byWeight);     // ties: smaller endpoint pair first
  std::vector<Edge> tree;
  for (const auto& [u, v, w] : sorted) {
    const int ru = find(u), rv = find(v);  // which tree is each end in?
    if (ru == rv) continue;                // same tree already: this edge would close a cycle
    unite(ru, rv);                         // by rank, as in Union-Find; "union" is a keyword
    tree.push_back({u, v, w});
    if (std::ssize(tree) == std::ssize(nodes) - components) break;  // the forest is complete
  }
  return tree;
}`,
  {
    sort: 'std::ranges::sort',
    find: 'find(u), rv = find(v)',
    same: 'ru == rv',
    union: 'unite(ru, rv)',
    push: 'tree.push_back',
    stop: 'break;',
    done: 'return tree',
  },
);

export const listings: LevelListings = { java, python, cpp };
