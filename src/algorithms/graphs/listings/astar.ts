/** A* on a grid in Java, Python and C++, squares as ints; the JavaScript is in ../astar.ts. */

import { listing, type LevelListings } from '../../../listings/listing';

const java = listing(
  `
static List<Integer> aStar(int start, int goal) {
  g[start] = 0;
  open.add(new Entry(h(start), start));       // f = g + h; at the start g is 0
  while (!open.isEmpty()) {
    int u = open.remove().square();           // the lowest f: cheapest-looking way to the goal
    if (closed.contains(u)) continue;         // stale: u was reached more cheaply already
    if (u == goal) return pathTo(goal);       // popped, so no open square can beat it
    closed.add(u);
    for (Move move : moves(u)) {              // 4 or 8 neighbours; no walls, no cutting a corner
      int v = move.to();
      double tentative = g[u] + move.step();  // a step costs 1, a diagonal √2
      if (closed.contains(v) || tentative >= g[v]) continue;
      g[v] = tentative;
      prev[v] = u;
      open.add(new Entry(g[v] + h(v), v));    // lazy: an older entry for v goes stale
    }
  }
  return null;                                // open set empty: the goal cannot be reached
}`,
  {
    push0: 'open.add(new Entry(h(start)',
    pop: 'open.remove()',
    stale: 'stale: u was reached',
    goal: 'return pathTo(goal)',
    close: 'closed.add(u)',
    test: 'tentative >= g[v]',
    push: 'open.add(new Entry(g[v] + h(v), v))',
    none: 'return null',
  },
);

const python = listing(
  `
def a_star(start: int, goal: int) -> list[int] | None:
    g[start] = 0
    heappush(open_set, (h(start), next(order), start))  # f = g + h; at the start g is 0
    while open_set:
        _, _, u = heappop(open_set)  # the lowest f; on a tie, the one pushed first
        if u in closed:
            continue                 # stale: u was reached more cheaply already
        if u == goal:
            return path_to(goal)     # popped, so no open square can beat it
        closed.add(u)
        for v, step in moves(u):     # 4 or 8 neighbours; no walls, no cutting a corner
            tentative = g[u] + step  # a step costs 1, a diagonal √2
            if v in closed or tentative >= g[v]:
                continue
            g[v] = tentative
            prev[v] = u
            heappush(open_set, (g[v] + h(v), next(order), v))  # lazy: v's older entry goes stale
    return None                      # open set empty: the goal cannot be reached`,
  {
    push0: 'heappush(open_set, (h(start)',
    pop: 'heappop(open_set)',
    stale: 'stale: u was reached',
    goal: 'return path_to(goal)',
    close: 'closed.add(u)',
    test: 'tentative >= g[v]',
    push: 'heappush(open_set, (g[v] + h(v)',
    none: 'return None',
  },
);

const cpp = listing(
  `
std::optional<std::vector<int>> aStar(int start, int goal) {
  g[start] = 0;
  open.push({h(start), start});               // f = g + h; at the start g is 0
  while (!open.empty()) {
    const auto [f, u] = open.top();           // the lowest f: cheapest-looking way to the goal
    open.pop();
    if (closed.contains(u)) continue;         // stale: u was reached more cheaply already
    if (u == goal) return pathTo(goal);       // popped, so no open square can beat it
    closed.insert(u);
    for (const auto& [v, step] : moves(u)) {  // 4 or 8 neighbours; no walls, no cutting a corner
      const double tentative = g[u] + step;   // a step costs 1, a diagonal √2
      if (closed.contains(v) || tentative >= g[v]) continue;
      g[v] = tentative;
      prev[v] = u;
      open.push({g[v] + h(v), v});            // lazy: an older entry for v goes stale
    }
  }
  return std::nullopt;                        // open set empty: the goal cannot be reached
}`,
  {
    push0: 'open.push({h(start)',
    pop: 'open.top()',
    stale: 'stale: u was reached',
    goal: 'return pathTo(goal)',
    close: 'closed.insert(u)',
    test: 'tentative >= g[v]',
    push: 'open.push({g[v] + h(v), v})',
    none: 'return std::nullopt',
  },
);

export const listings: LevelListings = { java, python, cpp };
