/** Trie in Java, Python and C++; the JavaScript is in ../trie.ts. */

import { listing, type LevelListings } from '../../../listings/listing';

const java = listing(
  `
static void insert(String word) {
  Node node = root;
  for (char ch : word.toCharArray()) {
    if (!node.children.containsKey(ch)) node.children.put(ch, new Node());  // new branch
    node = node.children.get(ch);
  }
  node.terminal = true;                          // a word ends here
}

static List<String> startsWith(String prefix) {
  Node node = root;
  for (char ch : prefix.toCharArray()) {
    if (!node.children.containsKey(ch)) return List.of();  // no stored word has this prefix
    node = node.children.get(ch);
  }
  return collect(node, prefix);                  // every terminal below here
}

static List<String> collect(Node node, String acc) {
  List<String> out = new ArrayList<>();
  if (node.terminal) out.add(acc);
  node.children.forEach((ch, child) -> out.addAll(collect(child, acc + ch)));
  return out;
}`,
  {
    insertEnter: 'static void insert',
    insertStart: ['Node node = root', 1],
    insertLoop: 'for (char ch : word',
    insertBranch: 'node.children.put(',
    insertStep: ['node = node.children.get(ch)', 1],
    insertMark: 'node.terminal = true',
    searchEnter: 'startsWith(',
    searchLoop: 'for (char ch : prefix',
    searchMiss: 'return List.of()',
    searchStep: ['node = node.children.get(ch)', 2],
    searchCollect: 'return collect(node, prefix)',
    collectEnter: 'collect(Node node',
    collectEmit: 'out.add(acc)',
    collectRecurse: 'collect(child, acc + ch)',
  },
);

const python = listing(
  `
def insert(word: str) -> None:
    node = root
    for ch in word:
        if ch not in node.children:
            node.children[ch] = Node()   # new branch
        node = node.children[ch]
    node.terminal = True                 # a word ends here


def starts_with(prefix: str) -> list[str]:
    node = root
    for ch in prefix:
        if ch not in node.children:
            return []                    # no stored word has this prefix
        node = node.children[ch]
    return collect(node, prefix)         # every terminal below here


def collect(node: Node, acc: str) -> list[str]:
    out = [acc] if node.terminal else []
    for ch, child in node.children.items():
        out.extend(collect(child, acc + ch))
    return out`,
  {
    insertEnter: 'def insert',
    insertStart: ['node = root', 1],
    insertLoop: 'for ch in word',
    insertBranch: 'node.children[ch] = Node()',
    insertStep: ['node = node.children[ch]', 1],
    insertMark: 'node.terminal = True',
    searchEnter: 'def starts_with',
    searchLoop: 'for ch in prefix',
    searchMiss: 'return []',
    searchStep: ['node = node.children[ch]', 2],
    searchCollect: 'return collect(node, prefix)',
    collectEnter: 'def collect',
    collectEmit: 'out = [acc]',
    collectRecurse: 'collect(child, acc + ch)',
  },
);

const cpp = listing(
  `
void insert(const std::string& word) {
  Node* node = root;
  for (char ch : word) {
    if (!node->children.contains(ch)) node->children[ch] = new Node();  // new branch
    node = node->children.at(ch);
  }
  node->terminal = true;                         // a word ends here
}

std::vector<std::string> startsWith(const std::string& prefix) {
  Node* node = root;
  for (char ch : prefix) {
    if (!node->children.contains(ch)) return {};  // no stored word has this prefix
    node = node->children.at(ch);
  }
  return collect(node, prefix);                  // every terminal below here
}

std::vector<std::string> collect(Node* node, const std::string& acc) {
  std::vector<std::string> out;
  if (node->terminal) out.push_back(acc);
  for (const auto& [ch, child] : node->children) {
    std::vector<std::string> below = collect(child, acc + ch);
    out.insert(out.end(), below.begin(), below.end());
  }
  return out;
}`,
  {
    insertEnter: 'void insert(',
    insertStart: ['Node* node = root', 1],
    insertLoop: 'for (char ch : word)',
    insertBranch: '= new Node()',
    insertStep: ['node = node->children.at(ch)', 1],
    insertMark: 'node->terminal = true',
    searchEnter: 'startsWith(',
    searchLoop: 'for (char ch : prefix)',
    searchMiss: 'return {};',
    searchStep: ['node = node->children.at(ch)', 2],
    searchCollect: 'return collect(node, prefix)',
    collectEnter: 'collect(Node* node',
    collectEmit: 'out.push_back(acc)',
    collectRecurse: 'collect(child, acc + ch)',
  },
);

export const listings: LevelListings = { java, python, cpp };
