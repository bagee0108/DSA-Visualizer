import type { ListingRun } from '../../../listings/run';

/** +word inserts, ?prefix searches, one trie each. The first is the level's default. */
const CASES: readonly string[] = [
  '+car +card +care +cart +cat +dog +dot ?car +do ?do ?x ?c ?cards ?da',
  '?a +a ?a ?aa +a ?a',
  '+inter +internet +internal +interval +intern +into +in ?inter ?int ?in ?x ?i ?internets',
  // Inserted out of order, and a path on which no word ends until later.
  '+tear +team +tea +bat +abc ?t ?te ?ab +ab ?ab ?abc ?b',
];
const parsed = CASES.map((line) => line.split(' ').map((token) => ({ insert: token.startsWith('+'), word: token.slice(1) })));

/** Every stored word, filtered and sorted; the frames show the matches in that order too. */
const expected = parsed.flatMap((ops) =>
  ops.flatMap(({ insert, word }, at) => {
    if (insert) return [];
    const stored = new Set(ops.slice(0, at).filter((op) => op.insert).map((op) => op.word));
    return [[`${word}:`, ...[...stored].filter((candidate) => candidate.startsWith(word)).sort()].join(' ')];
  }),
);

const calls = (indent: string, end: string): string =>
  parsed.map((ops) => [`${indent}clear()${end}`, ...ops.map(({ insert, word }) => `${indent}${insert ? 'insert' : 'find'}("${word}")${end}`)].join('\n')).join('\n');

// Children are kept in letter order, as on the screen: a TreeMap, a std::map, and in
// JavaScript and Python a map that sorts when it is walked.
export const run: ListingRun = {
  expected,
  js: (code) => `class SortedMap<V> extends Map<string, V> {
  [Symbol.iterator](): any { return [...super.entries()].sort(([a], [b]) => (a < b ? -1 : 1))[Symbol.iterator](); }
}
class Node {
  children = new SortedMap<Node>();
  terminal = false;
}
let root = new Node();
${code}
function clear(): void { root = new Node(); }
function find(prefix: string): void { console.log([prefix + ':', ...startsWith(prefix)].join(' ')); }
${calls('', ';')}
`,
  java: (code) => `import java.util.*;
public class Main {
  static class Node {
    Map<Character, Node> children = new TreeMap<>();
    boolean terminal = false;
  }
  static Node root;
${code}
  static void clear() { root = new Node(); }
  static void find(String prefix) {
    List<String> words = new ArrayList<>(List.of(prefix + ":"));
    words.addAll(startsWith(prefix));
    System.out.println(String.join(" ", words));
  }
  public static void main(String[] args) {
${calls('    ', ';')}
  }
}
`,
  python: (code) => `class SortedDict(dict):
    def items(self):
        return sorted(super().items(), key=lambda pair: pair[0])


class Node:
    def __init__(self):
        self.children = SortedDict()
        self.terminal = False


root = Node()


${code}


def clear():
    global root
    root = Node()


def find(prefix):
    print(prefix + ':', *starts_with(prefix))


${calls('', '')}
`,
  cpp: (code) => `#include <iostream>
#include <map>
#include <string>
#include <vector>
struct Node {
  std::map<char, Node*> children;
  bool terminal = false;
};
Node* root = nullptr;
std::vector<std::string> collect(Node* node, const std::string& acc);
${code}
void clear() { root = new Node(); }
void find(const std::string& prefix) {
  std::cout << prefix << ":";
  for (const auto& word : startsWith(prefix)) std::cout << " " << word;
  std::cout << "\\n";
}
int main() {
${calls('  ', ';')}
}
`,
};
