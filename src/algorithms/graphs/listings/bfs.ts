/** Breadth-first search in Java, Python and C++; the JavaScript is in ../bfs.ts. */

import { listing, type LevelListings } from '../../../listings/listing';

const java = listing(
  `
static void bfs(int start) {
  Queue<Integer> queue = new ArrayDeque<>(List.of(start));
  dist[start] = 0;
  visited.add(start);
  while (!queue.isEmpty()) {
    int u = queue.remove();               // FIFO: all of layer d before any of d+1
    for (int v : neighbours(u)) {
      if (visited.contains(v)) continue;  // reached earlier, by a path no longer
      visited.add(v);
      dist[v] = dist[u] + 1;              // one layer further out
      prev[v] = u;
      queue.add(v);
    }
  }
}`,
  {
    enter: 'static void bfs',
    init: 'queue = new',
    loop: 'while',
    shift: 'queue.remove()',
    scan: 'for (int v',
    skip: 'continue',
    discover: 'dist[v] =',
    push: 'queue.add(v)',
  },
);

const python = listing(
  `
def bfs(start: int) -> None:
    queue = deque([start])
    dist[start] = 0
    visited.add(start)
    while queue:
        u = queue.popleft()            # FIFO: all of layer d before any of d+1
        for v in neighbours(u):
            if v in visited:
                continue               # reached earlier, by a path no longer
            visited.add(v)
            dist[v] = dist[u] + 1      # one layer further out
            prev[v] = u
            queue.append(v)`,
  {
    enter: 'def bfs',
    init: 'queue = deque',
    loop: 'while',
    shift: 'queue.popleft()',
    scan: 'for v in',
    skip: 'continue',
    discover: 'dist[v] =',
    push: 'queue.append(v)',
  },
);

const cpp = listing(
  `
void bfs(int start) {
  std::deque<int> queue{start};
  dist[start] = 0;
  visited.insert(start);
  while (!queue.empty()) {
    int u = queue.front();
    queue.pop_front();                    // FIFO: all of layer d before any of d+1
    for (int v : neighbours(u)) {
      if (visited.contains(v)) continue;  // reached earlier, by a path no longer
      visited.insert(v);
      dist[v] = dist[u] + 1;              // one layer further out
      prev[v] = u;
      queue.push_back(v);
    }
  }
}`,
  {
    enter: 'void bfs',
    init: 'std::deque<int> queue',
    loop: 'while',
    shift: 'queue.pop_front()',
    scan: 'for (int v',
    skip: 'continue',
    discover: 'dist[v] =',
    push: 'queue.push_back(v)',
  },
);

export const listings: LevelListings = { java, python, cpp };
