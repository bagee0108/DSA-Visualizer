/** Dijkstra's shortest paths in Java, Python and C++; the JavaScript is in ../dijkstra.ts. */

import { listing, type LevelListings } from '../../../listings/listing';

const java = listing(
  `
static void dijkstra(int start) {
  for (int v : nodes) dist[v] = Double.POSITIVE_INFINITY;
  dist[start] = 0;
  pq.add(new Entry(0, start));
  while (!pq.isEmpty()) {
    Entry top = pq.remove();              // smallest tentative distance first
    int u = top.node();
    if (top.dist() > dist[u]) continue;   // stale: u was improved after this was pushed
    settled.add(u);                       // nothing left in pq can beat d, so it is final
    for (Edge e : neighbours(u)) {
      int v = e.v();
      double w = e.w();
      if (dist[u] + w < dist[v]) {        // relax: a shorter way to v, through u
        dist[v] = dist[u] + w;
        prev[v] = u;
        pq.add(new Entry(dist[v], v));    // lazy: the old entry for v stays and goes stale
      }
    }
  }
}`,
  {
    enter: 'static void dijkstra',
    init: 'Double.POSITIVE_INFINITY',
    push0: 'pq.add(new Entry(0, start))',
    loop: 'while',
    pop: 'pq.remove()',
    stale: 'continue',
    settle: 'settled.add(u)',
    scan: 'for (Edge e',
    test: 'if (dist[u] + w < dist[v])',
    improve: 'dist[v] = dist[u] + w',
    push: 'pq.add(new Entry(dist[v], v))',
  },
);

const python = listing(
  `
def dijkstra(start: int) -> None:
    for v in nodes:
        dist[v] = math.inf
    dist[start] = 0
    heappush(pq, (0, next(order), start))   # order counts up: ties leave in push order
    while pq:
        d, _, u = heappop(pq)               # smallest tentative distance first
        if d > dist[u]:
            continue                        # stale: u was improved after this was pushed
        settled.append(u)                   # nothing left in pq can beat d, so it is final
        for v, w in neighbours(u):
            if dist[u] + w < dist[v]:       # relax: a shorter way to v, through u
                dist[v] = dist[u] + w
                prev[v] = u
                heappush(pq, (dist[v], next(order), v))  # lazy: v's old entry goes stale`,
  {
    enter: 'def dijkstra',
    init: 'math.inf',
    push0: 'heappush(pq, (0, next(order), start))',
    loop: 'while',
    pop: 'heappop(pq)',
    stale: 'continue',
    settle: 'settled.append(u)',
    scan: 'for v, w in',
    test: 'if dist[u] + w < dist[v]',
    improve: 'dist[v] = dist[u] + w',
    push: 'heappush(pq, (dist[v], next(order), v))',
  },
);

const cpp = listing(
  `
void dijkstra(int start) {
  for (int v : nodes) dist[v] = std::numeric_limits<double>::infinity();
  dist[start] = 0;
  pq.push({0, start});
  while (!pq.empty()) {
    auto [d, u] = pq.top();               // smallest tentative distance first
    pq.pop();
    if (d > dist[u]) continue;            // stale: u was improved after this was pushed
    settled.push_back(u);                 // nothing left in pq can beat d, so it is final
    for (auto [v, w] : neighbours(u)) {
      if (dist[u] + w < dist[v]) {        // relax: a shorter way to v, through u
        dist[v] = dist[u] + w;
        prev[v] = u;
        pq.push({dist[v], v});            // lazy: the old entry for v stays and goes stale
      }
    }
  }
}`,
  {
    enter: 'void dijkstra',
    init: 'std::numeric_limits',
    push0: 'pq.push({0, start})',
    loop: 'while',
    pop: 'pq.top()',
    stale: 'continue',
    settle: 'settled.push_back(u)',
    scan: 'for (auto [v, w]',
    test: 'if (dist[u] + w < dist[v])',
    improve: 'dist[v] = dist[u] + w',
    push: 'pq.push({dist[v], v})',
  },
);

export const listings: LevelListings = { java, python, cpp };
