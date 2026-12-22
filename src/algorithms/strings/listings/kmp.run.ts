import type { ListingRun } from '../../../listings/run';

/** The first is the level's default. */
const CASES: readonly (readonly [text: string, pattern: string])[] = [
  ['ABABDABACDABABCABAB', 'ABABCABAB'],
  ['A', 'A'],
  ['A', 'B'],
  ['', 'A'],
  ['AB', 'ABC'],
  ['ABC', 'ABC'],
  ['AAAAAAAA', 'AAA'],
  ['AAABAAABAAAB', 'AAAA'],
  ['ABABABABAB', 'ABAB'],
  ['ABCABCABC', 'ABC'],
  ['HELLOWORLD', 'O'],
  ['ABCDEFG', 'XY'],
  // Borders within borders, so one mismatch falls back more than once, in the pattern and in the text.
  ['AABAACAABAAAABAABAAB', 'AABAAAB'],
  ['ABACABABACABACABAD', 'ABACABAD'],
  ['AABAABAAABAABAABAAAB', 'AABAABAAA'],
];

/** Every position tried on its own. */
const occurrences = (text: string, pattern: string): number[] => [...text].flatMap((_, at) => (text.startsWith(pattern, at) ? [at] : []));

export const run: ListingRun = {
  expected: CASES.map(([text, pattern]) => `[${occurrences(text, pattern).join(', ')}]`),
  js: (code) => `${code}\n${CASES.map(([t, p]) => `console.log('[' + kmp('${t}', '${p}').join(', ') + ']');`).join('\n')}\n`,
  java: (code) => `import java.util.*;
public class Main {
${code}
  public static void main(String[] args) {
${CASES.map(([t, p]) => `    System.out.println(kmp("${t}", "${p}"));`).join('\n')}
  }
}
`,
  python: (code) => `${code}\n\n${CASES.map(([t, p]) => `print(kmp("${t}", "${p}"))`).join('\n')}\n`,
  cpp: (code) => `#include <iostream>
#include <string>
#include <vector>
${code}
void show(const std::vector<int>& found) {
  std::cout << "[";
  for (int i = 0; i < std::ssize(found); i++) std::cout << (i > 0 ? ", " : "") << found[i];
  std::cout << "]\\n";
}
int main() {
${CASES.map(([t, p]) => `  show(kmp("${t}", "${p}"));`).join('\n')}
}
`,
};
