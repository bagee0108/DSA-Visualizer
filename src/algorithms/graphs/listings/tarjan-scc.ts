/**
 * Tarjan's strongly connected components in Java, Python and C++; the
 * JavaScript is in ../tarjan.ts. That one leaves `component` off-screen; here
 * it is declared, since it has to start empty for every component. Java and C++
 * have no code outside functions, so the loop over all nodes gets one.
 */

import { listing, type LevelListings } from '../../../listings/listing';

const java = listing(
  `
static void strongConnect(int u) {
  index[u] = low[u] = next++;               // discovered
  stack.push(u); onStack.add(u);
  for (int v : neighbours(u)) {
    if (index[v] == -1) {
      strongConnect(v);                     // tree edge: dive
      low[u] = Math.min(low[u], low[v]);    // v's subtree reaches as high as low[v]
    } else if (onStack.contains(v)) {       // if not, v's component is closed: ignore
      low[u] = Math.min(low[u], index[v]);  // edge back into the open component
    }
  }
  if (low[u] == index[u]) {                 // nothing below u reaches above it
    List<Integer> component = new ArrayList<>();
    int w;
    do {
      w = stack.pop(); onStack.remove(w);   // pop down to u:
      component.add(w);                     //   that is one whole component
    } while (w != u);
    components.add(component);
  }
}

static void tarjan() {
  for (int u : nodes) {
    if (index[u] == -1) strongConnect(u);
  }
}`,
  {
    enter: 'static void strongConnect',
    discover: 'next++',
    push: 'stack.push(u)',
    scan: 'for (int v : neighbours(u))',
    recurse: 'tree edge: dive',
    lowFromChild: 'low[u] = Math.min(low[u], low[v])',
    onStack: 'onStack.contains(v)',
    lowFromIndex: 'low[u] = Math.min(low[u], index[v])',
    closed: 'component is closed',
    rootTest: 'low[u] == index[u]',
    pop: 'w = stack.pop()',
    emit: 'components.add(component)',
    outer: 'for (int u : nodes)',
    start: 'if (index[u] == -1) strongConnect(u)',
  },
);

const python = listing(
  `
def strong_connect(u: int) -> None:
    index[u] = low[u] = next(counter)       # discovered
    stack.append(u)
    on_stack.add(u)
    for v in neighbours(u):
        if v not in index:
            strong_connect(v)               # tree edge: dive
            low[u] = min(low[u], low[v])    # v's subtree reaches as high as low[v]
        elif v in on_stack:                 # if not, v's component is closed: ignore
            low[u] = min(low[u], index[v])  # edge back into the open component
    if low[u] == index[u]:                  # nothing below u reaches above it
        component: list[int] = []
        while True:
            w = stack.pop()                 # pop down to u:
            on_stack.remove(w)
            component.append(w)             #   that is one whole component
            if w == u:
                break
        components.append(component)


for u in nodes:
    if u not in index:
        strong_connect(u)`,
  {
    enter: 'def strong_connect',
    discover: 'next(counter)',
    push: 'stack.append(u)',
    scan: 'for v in neighbours(u)',
    recurse: 'tree edge: dive',
    lowFromChild: 'low[u] = min(low[u], low[v])',
    onStack: 'elif v in on_stack',
    lowFromIndex: 'low[u] = min(low[u], index[v])',
    closed: 'component is closed',
    rootTest: 'low[u] == index[u]',
    pop: 'w = stack.pop()',
    emit: 'components.append(component)',
    outer: 'for u in nodes',
    start: ['strong_connect(u)', 1],
  },
);

const cpp = listing(
  `
void strongConnect(int u) {
  index[u] = low[u] = next++;               // discovered
  stack.push_back(u); onStack.insert(u);
  for (int v : neighbours(u)) {
    if (index[v] == -1) {
      strongConnect(v);                     // tree edge: dive
      low[u] = std::min(low[u], low[v]);    // v's subtree reaches as high as low[v]
    } else if (onStack.contains(v)) {       // if not, v's component is closed: ignore
      low[u] = std::min(low[u], index[v]);  // edge back into the open component
    }
  }
  if (low[u] == index[u]) {                 // nothing below u reaches above it
    std::vector<int> component;
    int w;
    do {
      w = stack.back(); stack.pop_back(); onStack.erase(w);  // pop down to u:
      component.push_back(w);               //   that is one whole component
    } while (w != u);
    components.push_back(component);
  }
}

void tarjan() {
  for (int u : nodes) {
    if (index[u] == -1) strongConnect(u);
  }
}`,
  {
    enter: 'void strongConnect',
    discover: 'next++',
    push: 'stack.push_back(u)',
    scan: 'for (int v : neighbours(u))',
    recurse: 'tree edge: dive',
    lowFromChild: 'low[u] = std::min(low[u], low[v])',
    onStack: 'onStack.contains(v)',
    lowFromIndex: 'low[u] = std::min(low[u], index[v])',
    closed: 'component is closed',
    rootTest: 'low[u] == index[u]',
    pop: 'w = stack.back()',
    emit: 'components.push_back(component)',
    outer: 'for (int u : nodes)',
    start: 'if (index[u] == -1) strongConnect(u)',
  },
);

export const listings: LevelListings = { java, python, cpp };
