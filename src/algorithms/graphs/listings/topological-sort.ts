/** Topological sort, Kahn's and by DFS, in Java, Python and C++; the JavaScript is in ../topoSort.ts. */

import { listing, type LevelListings } from '../../../listings/listing';

const java = listing(
  `
static List<Integer> kahn() {
  int[] indegree = countIncomingEdges();         // how many prerequisites each node still has
  List<Integer> ready = new ArrayList<>();
  for (int u : nodes) if (indegree[u] == 0) ready.add(u);
  List<Integer> order = new ArrayList<>();
  while (!ready.isEmpty()) {
    int u = takeSmallest(ready);                 // any ready node is valid; smallest: reproducible
    order.add(u);
    for (int v : neighbours(u)) {
      indegree[v] -= 1;                          // u is placed: one fewer prerequisite for v
      if (indegree[v] == 0) ready.add(v);        // v has nothing left to wait for
    }
  }
  if (order.size() < nodes.size()) return null;  // the rest wait on each other: a cycle
  return order;
}

static List<Integer> dfsOrder() {
  for (int s : nodes) {
    if (state[s] == null && !visit(s)) return null;
  }
  return order;                                  // built back to front
}

static boolean visit(int u) {
  state[u] = State.OPEN;                         // on the stack
  for (int v : neighbours(u)) {
    if (state[v] == State.OPEN) return false;    // back edge: v is an ancestor of u, a cycle
    if (state[v] == null && !visit(v)) return false;
  }
  state[u] = State.DONE;
  order.addFirst(u);                             // finished: all u reaches is already after it
  return true;
}`,
  {
    count: 'countIncomingEdges',
    ready: 'ready.add(u)',
    take: 'takeSmallest',
    decrement: 'indegree[v] -= 1',
    enqueue: 'ready.add(v)',
    kahnCycle: 'order.size() < nodes.size()',
    kahnDone: ['return order;', 1],
    restart: 'state[s] == null',
    dfsDone: 'built back to front',
    open: 'state[u] = State.OPEN',
    backEdge: 'state[v] == State.OPEN',
    recurse: '!visit(v)',
    finish: 'order.addFirst(u)',
  },
);

const python = listing(
  `
def kahn() -> list[int] | None:
    indegree = count_incoming_edges()      # how many prerequisites each node still has
    ready = [u for u in nodes if indegree[u] == 0]
    order: list[int] = []
    while ready:
        u = take_smallest(ready)           # any ready node is valid; smallest: reproducible
        order.append(u)
        for v in neighbours(u):
            indegree[v] -= 1               # u is placed: one fewer prerequisite for v
            if indegree[v] == 0:
                ready.append(v)            # v has nothing left to wait for
    if len(order) < len(nodes):
        return None                        # the rest wait on each other: a cycle
    return order


def dfs_order() -> list[int] | None:
    for s in nodes:
        if state[s] is None and not visit(s):
            return None
    return order                           # built back to front


def visit(u: int) -> bool:
    state[u] = "open"                      # on the stack
    for v in neighbours(u):
        if state[v] == "open":
            return False                   # back edge: v is an ancestor of u, a cycle
        if state[v] is None and not visit(v):
            return False
    state[u] = "done"
    order.insert(0, u)                     # finished: all u reaches is already after it
    return True`,
  {
    count: 'count_incoming_edges',
    ready: 'ready = [',
    take: 'take_smallest',
    decrement: 'indegree[v] -= 1',
    enqueue: 'ready.append(v)',
    kahnCycle: ['return None', 1],
    kahnDone: ['return order', 1],
    restart: 'state[s] is None',
    dfsDone: 'built back to front',
    open: 'state[u] = "open"',
    backEdge: ['return False', 1],
    recurse: 'not visit(v)',
    finish: 'order.insert(0, u)',
  },
);

const cpp = listing(
  `
std::optional<std::vector<int>> kahn() {
  auto indegree = countIncomingEdges();          // how many prerequisites each node still has
  std::vector<int> ready;
  for (int u : nodes) if (indegree[u] == 0) ready.push_back(u);
  std::vector<int> order;
  while (!ready.empty()) {
    int u = takeSmallest(ready);                 // any ready node is valid; smallest: reproducible
    order.push_back(u);
    for (int v : neighbours(u)) {
      indegree[v] -= 1;                          // u is placed: one fewer prerequisite for v
      if (indegree[v] == 0) ready.push_back(v);  // v has nothing left to wait for
    }
  }
  if (order.size() < nodes.size()) return std::nullopt;  // the rest wait on each other: a cycle
  return order;
}

std::optional<std::vector<int>> dfsOrder() {
  for (int s : nodes) {
    if (state[s] == State::New && !visit(s)) return std::nullopt;
  }
  return order;                                  // built back to front
}

bool visit(int u) {
  state[u] = State::Open;                        // on the stack
  for (int v : neighbours(u)) {
    if (state[v] == State::Open) return false;   // back edge: v is an ancestor of u, a cycle
    if (state[v] == State::New && !visit(v)) return false;
  }
  state[u] = State::Done;
  order.insert(order.begin(), u);                // finished: all u reaches is already after it
  return true;
}`,
  {
    count: 'countIncomingEdges',
    ready: 'ready.push_back(u)',
    take: 'takeSmallest',
    decrement: 'indegree[v] -= 1',
    enqueue: 'ready.push_back(v)',
    kahnCycle: 'order.size() < nodes.size()',
    kahnDone: ['return order;', 1],
    restart: 'state[s] == State::New',
    dfsDone: 'built back to front',
    open: 'state[u] = State::Open',
    backEdge: 'state[v] == State::Open',
    recurse: '!visit(v)',
    finish: 'order.insert(order.begin(), u)',
  },
);

export const listings: LevelListings = { java, python, cpp };
