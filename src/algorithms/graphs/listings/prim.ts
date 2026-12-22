/** Prim's minimum spanning tree in Java, Python and C++; the JavaScript is in ../prim.ts. */

import { listing, type LevelListings } from '../../../listings/listing';

const java = listing(
  `
static List<Edge> prim(int start) {
  for (int v : nodes) key[v] = Double.POSITIVE_INFINITY;
  int[] roots = IntStream.concat(IntStream.of(start), IntStream.of(nodes)).toArray();
  for (int root : roots) {               // one tree per piece: a spanning forest
    if (inTree.contains(root)) continue;
    key[root] = 0;
    pq.add(new Entry(0, root));
    while (!pq.isEmpty()) {
      int u = pq.remove().node();        // extract-min: the cheapest edge leaving the tree
      if (inTree.contains(u)) continue;  // stale: u joined through a cheaper edge
      inTree.add(u);                     // safe by the cut property
      if (via[u] != null) tree.add(via[u]);
      for (Edge e : neighbours(u)) {
        int v = e.v();
        if (inTree.contains(v) || e.w() >= key[v]) continue;
        key[v] = e.w();                  // a cheaper edge from the tree to v
        via[v] = e;
        pq.add(new Entry(e.w(), v));     // lazy: v's older entry stays and goes stale
      }
    }
  }
  return tree;
}`,
  {
    init: 'key[v] = Double.POSITIVE_INFINITY',
    root: 'key[root] = 0',
    pop: 'pq.remove()',
    stale: 'stale: u joined',
    join: 'inTree.add(u)',
    test: 'e.w() >= key[v]',
    push: 'pq.add(new Entry(e.w(), v))',
    done: 'return tree',
  },
);

const python = listing(
  `
def prim(start: int) -> list[Edge]:
    for v in nodes:
        key[v] = math.inf
    for root in [start, *nodes]:              # one tree per piece: a spanning forest
        if root in in_tree:
            continue
        key[root] = 0
        heappush(pq, (0, next(order), root))  # order counts up: ties leave in push order
        while pq:
            _, _, u = heappop(pq)             # extract-min: the cheapest edge leaving the tree
            if u in in_tree:
                continue                      # stale: u joined through a cheaper edge
            in_tree.add(u)                    # safe by the cut property
            if u in via:
                tree.append(via[u])
            for v, w in neighbours(u):
                if v in in_tree or w >= key[v]:
                    continue
                key[v] = w                    # a cheaper edge from the tree to v
                via[v] = (u, v, w)
                heappush(pq, (w, next(order), v))  # lazy: v's older entry goes stale
    return tree`,
  {
    init: 'key[v] = math.inf',
    root: 'key[root] = 0',
    pop: 'heappop(pq)',
    stale: 'stale: u joined',
    join: 'in_tree.add(u)',
    test: 'w >= key[v]',
    push: 'heappush(pq, (w,',
    done: 'return tree',
  },
);

const cpp = listing(
  `
std::vector<Edge> prim(int start) {
  for (int v : nodes) key[v] = std::numeric_limits<double>::infinity();
  std::vector<int> roots{start};
  roots.insert(roots.end(), nodes.begin(), nodes.end());
  for (int root : roots) {               // one tree per piece: a spanning forest
    if (inTree.contains(root)) continue;
    key[root] = 0;
    pq.push({0, root});
    while (!pq.empty()) {
      const auto [k, u] = pq.top();      // extract-min: the cheapest edge leaving the tree
      pq.pop();
      if (inTree.contains(u)) continue;  // stale: u joined through a cheaper edge
      inTree.insert(u);                  // safe by the cut property
      if (via[u]) tree.push_back(*via[u]);
      for (const auto& [v, w] : neighbours(u)) {
        if (inTree.contains(v) || w >= key[v]) continue;
        key[v] = w;                      // a cheaper edge from the tree to v
        via[v] = Edge{u, v, w};
        pq.push({w, v});                 // lazy: v's older entry stays and goes stale
      }
    }
  }
  return tree;
}`,
  {
    init: 'key[v] = std::numeric_limits',
    root: 'key[root] = 0',
    pop: 'pq.top()',
    stale: 'stale: u joined',
    join: 'inTree.insert(u)',
    test: 'w >= key[v]',
    push: 'pq.push({w, v})',
    done: 'return tree',
  },
);

export const listings: LevelListings = { java, python, cpp };
