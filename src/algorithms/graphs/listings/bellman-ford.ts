/** Bellman-Ford in Java, Python and C++; the JavaScript is in ../bellmanFord.ts. */

import { listing, type LevelListings } from '../../../listings/listing';

const java = listing(
  `
static boolean bellmanFord(int start) {
  for (int v : nodes) dist[v] = Double.POSITIVE_INFINITY;
  dist[start] = 0;
  for (int pass = 1; pass <= nodes.length - 1; pass++) {
    boolean changed = false;
    for (Edge e : edges) {                    // the same fixed order every pass
      if (dist[e.u()] + e.w() < dist[e.v()]) {  // relax: a shorter way to v, through u
        dist[e.v()] = dist[e.u()] + e.w();
        prev[e.v()] = e.u();
        changed = true;
      }
    }
    if (!changed) return true;                // a pass with no change: every distance is final
  }
  for (Edge e : edges) {                      // one more pass, only to check
    if (dist[e.u()] + e.w() < dist[e.v()]) {  // still improving after V-1 passes
      prev[e.v()] = e.u();
      int x = e.v();
      for (int i = 0; i < nodes.length; i++) x = prev[x];  // V steps back lands in the cycle
      return false;                           // follow prev from x back to x: the negative cycle
    }
  }
  return true;
}`,
  {
    init: 'dist[start] = 0',
    pass: 'int pass = 1',
    test: 'the same fixed order',
    relax: ['prev[e.v()] = e.u();', 1],
    early: 'if (!changed)',
    check: 'only to check',
    still: 'still improving',
    walk: 'x = prev[x]',
    cycle: 'return false',
  },
);

const python = listing(
  `
def bellman_ford(start: int) -> bool:
    for v in nodes:
        dist[v] = math.inf
    dist[start] = 0
    for _ in range(len(nodes) - 1):
        changed = False
        for u, v, w in edges:          # the same fixed order every pass
            if dist[u] + w < dist[v]:  # relax: a shorter way to v, through u
                dist[v] = dist[u] + w
                prev[v] = u
                changed = True
        if not changed:
            return True                # a pass with no change: every distance is final
    for u, v, w in edges:              # one more pass, only to check
        if dist[u] + w < dist[v]:      # still improving after V-1 passes
            prev[v] = u
            x = v
            for _ in nodes:
                x = prev[x]            # V steps back lands in the cycle
            return False               # follow prev from x back to x: the negative cycle
    return True`,
  {
    init: 'dist[start] = 0',
    pass: 'for _ in range(len(nodes) - 1)',
    test: 'the same fixed order',
    relax: ['prev[v] = u', 1],
    early: 'a pass with no change',
    check: 'only to check',
    still: 'still improving',
    walk: 'x = prev[x]',
    cycle: 'return False',
  },
);

const cpp = listing(
  `
bool bellmanFord(int start) {
  for (int v : nodes) dist[v] = std::numeric_limits<double>::infinity();
  dist[start] = 0;
  for (int pass = 1; pass <= std::ssize(nodes) - 1; pass++) {
    bool changed = false;
    for (const auto& [u, v, w] : edges) {  // the same fixed order every pass
      if (dist[u] + w < dist[v]) {         // relax: a shorter way to v, through u
        dist[v] = dist[u] + w;
        prev[v] = u;
        changed = true;
      }
    }
    if (!changed) return true;             // a pass with no change: every distance is final
  }
  for (const auto& [u, v, w] : edges) {    // one more pass, only to check
    if (dist[u] + w < dist[v]) {           // still improving after V-1 passes
      prev[v] = u;
      int x = v;
      for (int i = 0; i < std::ssize(nodes); i++) x = prev[x];  // V steps back lands in the cycle
      return false;                        // follow prev from x back to x: the negative cycle
    }
  }
  return true;
}`,
  {
    init: 'dist[start] = 0',
    pass: 'int pass = 1',
    test: 'the same fixed order',
    relax: ['prev[v] = u;', 1],
    early: 'if (!changed)',
    check: 'only to check',
    still: 'still improving',
    walk: 'x = prev[x]',
    cycle: 'return false',
  },
);

export const listings: LevelListings = { java, python, cpp };
