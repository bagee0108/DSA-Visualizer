/** Knuth-Morris-Pratt in Java, Python and C++; the JavaScript is in ../kmp.ts. */

import { listing, type LevelListings } from '../../../listings/listing';

const java = listing(
  `
static List<Integer> kmp(String text, String pattern) {
  int m = pattern.length();
  int[] pi = new int[m];   // pi[i]: longest border of pattern[0..i]
  int k = 0;               // length of the border being extended
  int i = 1;
  while (i < m) {
    if (pattern.charAt(i) == pattern.charAt(k)) {
      k++;                 // the border grows by one
      pi[i++] = k;
    } else if (k > 0) {
      k = pi[k - 1];       // fall back to the next shorter border
    } else {
      pi[i++] = 0;         // no border ends at i
    }
  }

  List<Integer> found = new ArrayList<>();
  int j = 0;               // pattern chars matched so far
  i = 0;                   // i never moves backwards
  while (i < text.length()) {
    if (text.charAt(i) == pattern.charAt(j)) {
      i++;
      j++;
      if (j == m) {
        found.add(i - m);  // a whole match ends at i - 1
        j = pi[j - 1];     // carry on: matches may overlap
      }
    } else if (j > 0) {
      j = pi[j - 1];       // slide the pattern, keep the border
    } else {
      i++;                 // nothing matched: move on
    }
  }
  return found;
}`,
  {
    pi: 'int[] pi =',
    test: 'if (pattern.charAt(i)',
    grow: 'pi[i++] = k',
    fallBack: 'k = pi[k - 1]',
    none: 'pi[i++] = 0',
    j: 'int j = 0',
    compare: 'if (text.charAt(i)',
    advance: 'j++',
    whole: 'found.add',
    carry: ['j = pi[j - 1]', 1],
    slide: ['j = pi[j - 1]', 2],
    moveOn: 'nothing matched: move on',
    ret: 'return found',
  },
);

const python = listing(
  `
def kmp(text: str, pattern: str) -> list[int]:
    m = len(pattern)
    pi = [0] * m                     # pi[i]: longest border of pattern[0..i]
    k = 0                            # length of the border being extended
    i = 1
    while i < m:
        if pattern[i] == pattern[k]:
            k += 1                   # the border grows by one
            pi[i] = k
            i += 1
        elif k > 0:
            k = pi[k - 1]            # fall back to the next shorter border
        else:
            pi[i] = 0                # no border ends at i
            i += 1

    found: list[int] = []
    j = 0                            # pattern chars matched so far
    i = 0                            # i never moves backwards
    while i < len(text):
        if text[i] == pattern[j]:
            i += 1
            j += 1
            if j == m:
                found.append(i - m)  # a whole match ends at i - 1
                j = pi[j - 1]        # carry on: matches may overlap
        elif j > 0:
            j = pi[j - 1]            # slide the pattern, keep the border
        else:
            i += 1                   # nothing matched: move on
    return found`,
  {
    pi: 'pi = [0]',
    test: 'if pattern[i]',
    grow: 'pi[i] = k',
    fallBack: 'k = pi[k - 1]',
    none: 'pi[i] = 0',
    j: 'j = 0',
    compare: 'if text[i]',
    advance: 'j += 1',
    whole: 'found.append',
    carry: ['j = pi[j - 1]', 1],
    slide: ['j = pi[j - 1]', 2],
    moveOn: 'nothing matched: move on',
    ret: 'return found',
  },
);

const cpp = listing(
  `
std::vector<int> kmp(const std::string& text, const std::string& pattern) {
  const int m = static_cast<int>(pattern.size());
  std::vector<int> pi(m, 0);     // pi[i]: longest border of pattern[0..i]
  int k = 0;                     // length of the border being extended
  int i = 1;
  while (i < m) {
    if (pattern[i] == pattern[k]) {
      k++;                       // the border grows by one
      pi[i++] = k;
    } else if (k > 0) {
      k = pi[k - 1];             // fall back to the next shorter border
    } else {
      pi[i++] = 0;               // no border ends at i
    }
  }

  std::vector<int> found;
  int j = 0;                     // pattern chars matched so far
  i = 0;                         // i never moves backwards
  while (i < std::ssize(text)) {
    if (text[i] == pattern[j]) {
      i++;
      j++;
      if (j == m) {
        found.push_back(i - m);  // a whole match ends at i - 1
        j = pi[j - 1];           // carry on: matches may overlap
      }
    } else if (j > 0) {
      j = pi[j - 1];             // slide the pattern, keep the border
    } else {
      i++;                       // nothing matched: move on
    }
  }
  return found;
}`,
  {
    pi: 'std::vector<int> pi(',
    test: 'if (pattern[i]',
    grow: 'pi[i++] = k',
    fallBack: 'k = pi[k - 1]',
    none: 'pi[i++] = 0',
    j: 'int j = 0',
    compare: 'if (text[i]',
    advance: 'j++',
    whole: 'found.push_back',
    carry: ['j = pi[j - 1]', 1],
    slide: ['j = pi[j - 1]', 2],
    moveOn: 'nothing matched: move on',
    ret: 'return found',
  },
);

export const listings: LevelListings = { java, python, cpp };
