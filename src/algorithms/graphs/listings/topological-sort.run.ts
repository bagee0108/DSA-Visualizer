import type { ListingRun } from '../../../listings/run';
import { cppLists, javaLists, jsLists, neighboursOf, type Neighbours } from './bfs.run';
import { referenceForest } from './dfs.run';

/** The first is the level's default graph; every graph is run through both methods. */
const CASES: readonly Neighbours[] = [
  '0-1,0-2,1-3,2-3,1-4,3-5,4-5,4-6,2-7,3-7,5-8,6-8',
  '0',
  '3', // four nodes, no edges
  '5-0,5-2,4-0,4-1,2-3,3-1',
  '3-2,2-1,1-0', // against the ids: smallest first would be wrong
  '4-0,1-2,3-2,4-3', // a node freed late that is smaller than one already waiting
  '0-1,1-0', // the smallest cycle
  '0-1,1-2,2-3,3-1,3-4,5', // a cycle, one node before it, one after and one apart
].map((g) => neighboursOf(g, true));

/** The first permutation, in dictionary order, in which every edge points forward; none when there is a cycle. */
function firstOrder(adj: Neighbours, placed: readonly number[] = []): readonly number[] | null {
  if (placed.length === adj.length) return placed;
  for (const u of adj.keys()) {
    if (placed.includes(u) || adj[u]?.some((v) => placed.includes(v))) continue;
    const whole = firstOrder(adj, [...placed, u]);
    if (whole !== null) return whole;
  }
  return null;
}

/** Nodes by falling finish time in the depth-first forest, itself worked out by brute force. */
function byFinish(adj: Neighbours): readonly number[] | null {
  if (firstOrder(adj) === null) return null;
  const { fin } = referenceForest(adj, 0);
  return [...adj.keys()].sort((a, b) => (fin[b] ?? 0) - (fin[a] ?? 0));
}

const show = (order: readonly number[] | null): string => (order === null ? 'cycle' : order.join(' '));

/** Prints, per graph: Kahn's order, then the depth-first one. */
export const run: ListingRun = {
  expected: CASES.flatMap((adj) => [show(firstOrder(adj)), show(byFinish(adj))]),
  js: (code) => `type Node = number;
let adj: Node[][], nodes: Node[], order: Node[], state: ('open' | 'done' | undefined)[];
function neighbours(u: Node): Node[] { return adj[u]; }
function countIncomingEdges(): number[] {
  const count = nodes.map(() => 0);
  for (const list of adj) for (const v of list) count[v] += 1;
  return count;
}
function takeSmallest(ready: Node[]): Node { return ready.splice(ready.indexOf(Math.min(...ready)), 1)[0]; }
${code}
for (const lists of [
${CASES.map((adj) => `  ${jsLists(adj)},`).join('\n')}
] as Node[][][]) {
  adj = lists;
  nodes = adj.map((_, u) => u);
  order = [];
  state = [];
  console.log(kahn()?.join(' ') ?? 'cycle');
  console.log(dfsOrder()?.join(' ') ?? 'cycle');
}
`,
  java: (code) => `import java.util.*;
import java.util.stream.*;
public class Main {
  enum State { OPEN, DONE }
  static int[][] adj;
  static List<Integer> nodes;
  static LinkedList<Integer> order;
  static State[] state;
  static int[] neighbours(int u) { return adj[u]; }
  static int[] countIncomingEdges() {
    int[] count = new int[adj.length];
    for (int[] list : adj) for (int v : list) count[v] += 1;
    return count;
  }
  static int takeSmallest(List<Integer> ready) { return ready.remove(ready.indexOf(Collections.min(ready))); }
${code}
  static String show(List<Integer> found) {
    return found == null ? "cycle" : found.stream().map(String::valueOf).collect(Collectors.joining(" "));
  }
  static void run(int[][] lists) {
    adj = lists;
    nodes = IntStream.range(0, adj.length).boxed().toList();
    order = new LinkedList<>();
    state = new State[adj.length];
    System.out.println(show(kahn()));
    System.out.println(show(dfsOrder()));
  }
  public static void main(String[] args) {
${CASES.map((adj) => `    run(${javaLists(adj)});`).join('\n')}
  }
}
`,
  python: (code) => `def neighbours(u):
    return adj[u]

def count_incoming_edges():
    count = [0] * len(adj)
    for out in adj:
        for v in out:
            count[v] += 1
    return count

def take_smallest(ready):
    return ready.pop(ready.index(min(ready)))

def show(found):
    print('cycle' if found is None else ' '.join(map(str, found)))

${code}

for adj in [
${CASES.map((adj) => `    ${jsLists(adj)},`).join('\n')}
]:
    nodes = range(len(adj))
    order = []
    state = [None] * len(adj)
    show(kahn())
    show(dfs_order())
`,
  cpp: (code) => `#include <algorithm>
#include <iostream>
#include <optional>
#include <vector>
using Lists = std::vector<std::vector<int>>;
enum class State { New, Open, Done };
struct Sorter {
  Lists adj;
  std::vector<int> nodes, order;
  std::vector<State> state;
  explicit Sorter(const Lists& lists) : adj(lists), state(lists.size(), State::New) {
    for (int u = 0; u < std::ssize(lists); u++) nodes.push_back(u);
  }
  const std::vector<int>& neighbours(int u) const { return adj[u]; }
  std::vector<int> countIncomingEdges() const {
    std::vector<int> count(adj.size());
    for (const auto& list : adj) for (int v : list) count[v] += 1;
    return count;
  }
  static int takeSmallest(std::vector<int>& ready) {
    auto at = std::ranges::min_element(ready);
    int smallest = *at;
    ready.erase(at);
    return smallest;
  }
${code}
};
void show(const std::optional<std::vector<int>>& found) {
  if (!found) { std::cout << "cycle\\n"; return; }
  for (std::size_t i = 0; i < found->size(); i++) std::cout << (i == 0 ? "" : " ") << (*found)[i];
  std::cout << "\\n";
}
void run(const Lists& lists) {
  Sorter sorter(lists);
  show(sorter.kahn());
  show(sorter.dfsOrder());
}
int main() {
${CASES.map((adj) => `  run(${cppLists(adj)});`).join('\n')}
}
`,
};
