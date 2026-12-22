/** Edit distance in Java, Python and C++; the JavaScript is in ../editDistance.ts. */

import { listing, type LevelListings } from '../../../listings/listing';

const java = listing(
  `
record Script(int distance, List<String> edits) {}

static Script editDistance(String a, String b) {
  int n = a.length();
  int m = b.length();
  int[][] D = new int[n + 1][m + 1];  // D[i][j]: edits turning a[0..i) into b[0..j)

  for (int i = 0; i <= n; i++) D[i][0] = i;  // delete all i characters
  for (int j = 0; j <= m; j++) D[0][j] = j;  // insert all j characters

  for (int i = 1; i <= n; i++) {
    for (int j = 1; j <= m; j++) {
      if (a.charAt(i - 1) == b.charAt(j - 1)) {
        D[i][j] = D[i - 1][j - 1];    // same character: free
      } else {
        D[i][j] = 1 + Math.min(Math.min(
            D[i - 1][j],              // delete a[i - 1]
            D[i][j - 1]),             // insert b[j - 1]
            D[i - 1][j - 1]);         // replace a[i - 1] with b[j - 1]
      }
    }
  }

  List<String> edits = new ArrayList<>();  // walk back for one cheapest script
  int i = n;
  int j = m;
  while (i > 0 || j > 0) {
    if (i > 0 && j > 0 && a.charAt(i - 1) == b.charAt(j - 1)) {
      edits.addFirst("keep " + a.charAt(i - 1));
      i--; j--;
    } else if (i > 0 && j > 0 && D[i][j] == D[i - 1][j - 1] + 1) {
      edits.addFirst("replace " + a.charAt(i - 1) + " with " + b.charAt(j - 1));
      i--; j--;
    } else if (i > 0 && D[i][j] == D[i - 1][j] + 1) {
      edits.addFirst("delete " + a.charAt(i - 1));
      i--;
    } else {
      edits.addFirst("insert " + b.charAt(j - 1));
      j--;
    }
  }
  return new Script(D[n][m], edits);
}`,
  {
    table: 'int[][] D =',
    baseCol: 'D[i][0] = i',
    baseRow: 'D[0][j] = j',
    test: 'if (a.charAt(i - 1) == b.charAt(j - 1))',
    keep: 'D[i][j] = D[i - 1][j - 1];',
    min: 'D[i][j] = 1 +',
    trace: 'List<String> edits =',
    traceKeep: '"keep "',
    traceReplace: '"replace "',
    traceDelete: '"delete "',
    traceInsert: '"insert "',
    ret: 'return new Script',
  },
);

const python = listing(
  `
def edit_distance(a: str, b: str) -> tuple[int, list[str]]:
    n = len(a)
    m = len(b)
    D = table(n + 1, m + 1)           # D[i][j]: edits turning a[0..i) into b[0..j)

    for i in range(n + 1):
        D[i][0] = i                   # delete all i characters
    for j in range(m + 1):
        D[0][j] = j                   # insert all j characters

    for i in range(1, n + 1):
        for j in range(1, m + 1):
            if a[i - 1] == b[j - 1]:
                D[i][j] = D[i - 1][j - 1]  # same character: free
            else:
                D[i][j] = 1 + min(
                    D[i - 1][j],      # delete a[i - 1]
                    D[i][j - 1],      # insert b[j - 1]
                    D[i - 1][j - 1],  # replace a[i - 1] with b[j - 1]
                )

    edits: list[str] = []             # walk back for one cheapest script
    i = n
    j = m
    while i > 0 or j > 0:
        if i > 0 and j > 0 and a[i - 1] == b[j - 1]:
            edits.insert(0, f"keep {a[i - 1]}")
            i, j = i - 1, j - 1
        elif i > 0 and j > 0 and D[i][j] == D[i - 1][j - 1] + 1:
            edits.insert(0, f"replace {a[i - 1]} with {b[j - 1]}")
            i, j = i - 1, j - 1
        elif i > 0 and D[i][j] == D[i - 1][j] + 1:
            edits.insert(0, f"delete {a[i - 1]}")
            i -= 1
        else:
            edits.insert(0, f"insert {b[j - 1]}")
            j -= 1
    return D[n][m], edits`,
  {
    table: 'D = table',
    baseCol: 'D[i][0] = i',
    baseRow: 'D[0][j] = j',
    test: ' if a[i - 1] == b[j - 1]:',
    keep: 'D[i][j] = D[i - 1][j - 1]',
    min: 'D[i][j] = 1 +',
    trace: 'edits: list[str] =',
    traceKeep: '"keep ',
    traceReplace: '"replace ',
    traceDelete: '"delete ',
    traceInsert: '"insert ',
    ret: 'return D[n][m]',
  },
);

const cpp = listing(
  `
struct Script { int distance; std::deque<std::string> edits; };

Script editDistance(const std::string& a, const std::string& b) {
  const int n = static_cast<int>(a.size());
  const int m = static_cast<int>(b.size());
  auto D = table(n + 1, m + 1);     // D[i][j]: edits turning a[0..i) into b[0..j)

  for (int i = 0; i <= n; i++) D[i][0] = i;  // delete all i characters
  for (int j = 0; j <= m; j++) D[0][j] = j;  // insert all j characters

  for (int i = 1; i <= n; i++) {
    for (int j = 1; j <= m; j++) {
      if (a[i - 1] == b[j - 1]) {
        D[i][j] = D[i - 1][j - 1];  // same character: free
      } else {
        D[i][j] = 1 + std::min({
          D[i - 1][j],              // delete a[i - 1]
          D[i][j - 1],              // insert b[j - 1]
          D[i - 1][j - 1],          // replace a[i - 1] with b[j - 1]
        });
      }
    }
  }

  std::deque<std::string> edits;    // walk back for one cheapest script
  int i = n;
  int j = m;
  while (i > 0 || j > 0) {
    if (i > 0 && j > 0 && a[i - 1] == b[j - 1]) {
      edits.push_front(std::string("keep ") + a[i - 1]);
      i--; j--;
    } else if (i > 0 && j > 0 && D[i][j] == D[i - 1][j - 1] + 1) {
      edits.push_front(std::string("replace ") + a[i - 1] + " with " + b[j - 1]);
      i--; j--;
    } else if (i > 0 && D[i][j] == D[i - 1][j] + 1) {
      edits.push_front(std::string("delete ") + a[i - 1]);
      i--;
    } else {
      edits.push_front(std::string("insert ") + b[j - 1]);
      j--;
    }
  }
  return {D[n][m], edits};
}`,
  {
    table: 'auto D = table',
    baseCol: 'D[i][0] = i',
    baseRow: 'D[0][j] = j',
    test: 'if (a[i - 1] == b[j - 1])',
    keep: 'D[i][j] = D[i - 1][j - 1];',
    min: 'D[i][j] = 1 +',
    trace: 'std::string> edits;  ',
    traceKeep: '"keep "',
    traceReplace: '"replace "',
    traceDelete: '"delete "',
    traceInsert: '"insert "',
    ret: 'return {D[n][m]',
  },
);

export const listings: LevelListings = { java, python, cpp };
