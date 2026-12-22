/** Longest common subsequence in Java, Python and C++; the JavaScript is in ../lcs.ts. */

import { listing, type LevelListings } from '../../../listings/listing';

const java = listing(
  `
static String lcs(String a, String b) {
  int n = a.length();
  int m = b.length();
  int[][] L = new int[n + 1][m + 1];  // L[i][j]: LCS length of a[0..i) and b[0..j)

  for (int i = 0; i <= n; i++) L[i][0] = 0;  // nothing in common with an empty b
  for (int j = 0; j <= m; j++) L[0][j] = 0;  // nor with an empty a

  for (int i = 1; i <= n; i++) {
    for (int j = 1; j <= m; j++) {
      if (a.charAt(i - 1) == b.charAt(j - 1)) {
        L[i][j] = L[i - 1][j - 1] + 1;  // match: one longer than the diagonal
      } else {
        L[i][j] = Math.max(L[i - 1][j], L[i][j - 1]);  // skip a char of a, or of b
      }
    }
  }

  int i = n;                          // trace back from the corner
  int j = m;
  String out = "";
  while (i > 0 && j > 0) {
    if (a.charAt(i - 1) == b.charAt(j - 1)) {
      out = a.charAt(i - 1) + out;    // a matched char is part of the answer
      i--;
      j--;
    } else if (L[i - 1][j] >= L[i][j - 1]) {
      i--;                            // the value came from above
    } else {
      j--;                            // the value came from the left
    }
  }
  return out;
}`,
  {
    table: 'int[][] L =',
    baseCol: 'L[i][0] = 0',
    baseRow: 'L[0][j] = 0',
    test: ['if (a.charAt(i - 1) == b.charAt(j - 1))', 1],
    match: 'L[i - 1][j - 1] + 1',
    skip: 'Math.max',
    trace: 'int i = n',
    traceTest: ['if (a.charAt(i - 1) == b.charAt(j - 1))', 2],
    take: 'out = a.charAt(i - 1) + out',
    up: 'came from above',
    left: 'came from the left',
    ret: 'return out',
  },
);

const python = listing(
  `
def lcs(a: str, b: str) -> str:
    n = len(a)
    m = len(b)
    L = table(n + 1, m + 1)       # L[i][j]: LCS length of a[0..i) and b[0..j)

    for i in range(n + 1):
        L[i][0] = 0               # nothing in common with an empty b
    for j in range(m + 1):
        L[0][j] = 0               # nor with an empty a

    for i in range(1, n + 1):
        for j in range(1, m + 1):
            if a[i - 1] == b[j - 1]:
                L[i][j] = L[i - 1][j - 1] + 1  # match: one longer than the diagonal
            else:
                L[i][j] = max(L[i - 1][j], L[i][j - 1])  # skip a char of a, or of b

    i = n                         # trace back from the corner
    j = m
    out = ""
    while i > 0 and j > 0:
        if a[i - 1] == b[j - 1]:
            out = a[i - 1] + out  # a matched char is part of the answer
            i -= 1
            j -= 1
        elif L[i - 1][j] >= L[i][j - 1]:
            i -= 1                # the value came from above
        else:
            j -= 1                # the value came from the left
    return out`,
  {
    table: 'L = table',
    baseCol: 'L[i][0] = 0',
    baseRow: 'L[0][j] = 0',
    test: ['if a[i - 1] == b[j - 1]', 1],
    match: 'L[i - 1][j - 1] + 1',
    skip: 'max(',
    trace: 'i = n',
    traceTest: ['if a[i - 1] == b[j - 1]', 2],
    take: 'out = a[i - 1] + out',
    up: 'came from above',
    left: 'came from the left',
    ret: 'return out',
  },
);

const cpp = listing(
  `
std::string lcs(const std::string& a, const std::string& b) {
  const int n = static_cast<int>(a.size());
  const int m = static_cast<int>(b.size());
  auto L = table(n + 1, m + 1);  // L[i][j]: LCS length of a[0..i) and b[0..j)

  for (int i = 0; i <= n; i++) L[i][0] = 0;  // nothing in common with an empty b
  for (int j = 0; j <= m; j++) L[0][j] = 0;  // nor with an empty a

  for (int i = 1; i <= n; i++) {
    for (int j = 1; j <= m; j++) {
      if (a[i - 1] == b[j - 1]) {
        L[i][j] = L[i - 1][j - 1] + 1;  // match: one longer than the diagonal
      } else {
        L[i][j] = std::max(L[i - 1][j], L[i][j - 1]);  // skip a char of a, or of b
      }
    }
  }

  int i = n;                     // trace back from the corner
  int j = m;
  std::string out;
  while (i > 0 && j > 0) {
    if (a[i - 1] == b[j - 1]) {
      out = a[i - 1] + out;      // a matched char is part of the answer
      i--;
      j--;
    } else if (L[i - 1][j] >= L[i][j - 1]) {
      i--;                       // the value came from above
    } else {
      j--;                       // the value came from the left
    }
  }
  return out;
}`,
  {
    table: 'auto L = table',
    baseCol: 'L[i][0] = 0',
    baseRow: 'L[0][j] = 0',
    test: ['if (a[i - 1] == b[j - 1])', 1],
    match: 'L[i - 1][j - 1] + 1',
    skip: 'std::max',
    trace: 'int i = n',
    traceTest: ['if (a[i - 1] == b[j - 1])', 2],
    take: 'out = a[i - 1] + out',
    up: 'came from above',
    left: 'came from the left',
    ret: 'return out',
  },
);

export const listings: LevelListings = { java, python, cpp };
