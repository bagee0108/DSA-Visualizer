/** Depth-first search in Java, Python and C++; the JavaScript is in ../dfs.ts. */

import { listing, type LevelListings } from '../../../listings/listing';

// Java and C++ have no top-level statements, so the calls that start the search sit in a function there.
const java = listing(
  `
static void dfs(int u) {
  visited.add(u);
  disc[u] = ++time;                       // discovered
  for (int v : neighbours(u)) {
    if (visited.contains(v)) continue;    // already discovered: no new tree edge
    prev[v] = u;
    dfs(v);                               // dive before looking at u's other neighbours
  }
  fin[u] = ++time;                        // finished: everything reachable below u is done
}

static void dfsFrom(int start) {
  dfs(start);
  for (int s : nodes) {
    if (!visited.contains(s)) dfs(s);     // restart, so every component gets a tree
  }
}`,
  {
    enter: 'static void dfs(int u)',
    discover: 'disc[u] =',
    scan: 'for (int v',
    skip: 'continue',
    recurse: 'dfs(v);',
    finish: 'fin[u] =',
    first: 'dfs(start);',
    restart: 'dfs(s);',
  },
);

const python = listing(
  `
def dfs(u: int) -> None:
    global time
    visited.add(u)
    time += 1
    disc[u] = time             # discovered
    for v in neighbours(u):
        if v in visited:
            continue           # already discovered: no new tree edge
        prev[v] = u
        dfs(v)                 # dive before looking at u's other neighbours
    time += 1
    fin[u] = time              # finished: everything reachable below u is done


dfs(start)
for s in nodes:
    if s not in visited:
        dfs(s)                 # restart, so every component gets a tree`,
  {
    enter: 'def dfs',
    discover: 'disc[u] =',
    scan: 'for v in',
    skip: 'continue',
    recurse: 'dfs(v)',
    finish: 'fin[u] =',
    first: 'dfs(start)',
    restart: 'dfs(s)',
  },
);

const cpp = listing(
  `
void dfs(int u) {
  visited.insert(u);
  disc[u] = ++time;                       // discovered
  for (int v : neighbours(u)) {
    if (visited.contains(v)) continue;    // already discovered: no new tree edge
    prev[v] = u;
    dfs(v);                               // dive before looking at u's other neighbours
  }
  fin[u] = ++time;                        // finished: everything reachable below u is done
}

void dfsFrom(int start) {
  dfs(start);
  for (int s : nodes) {
    if (!visited.contains(s)) dfs(s);     // restart, so every component gets a tree
  }
}`,
  {
    enter: 'void dfs(int u)',
    discover: 'disc[u] =',
    scan: 'for (int v',
    skip: 'continue',
    recurse: 'dfs(v);',
    finish: 'fin[u] =',
    first: 'dfs(start);',
    restart: 'dfs(s);',
  },
);

export const listings: LevelListings = { java, python, cpp };
