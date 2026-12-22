/** N-Queens in Java, Python and C++; the JavaScript is in ../nQueens.ts. */

import { listing, type LevelListings } from '../../../listings/listing';

// Java and C++ have no nested functions, so attacked() and place() are handed the queens.

const java = listing(
  `
static boolean attacked(List<Integer> queens, int row, int col) {
  for (int r = 0; r < queens.size(); r++) {
    int c = queens.get(r);
    if (c == col || Math.abs(c - col) == row - r) return true;
  }
  return false;
}

static boolean place(List<Integer> queens, int n, int row) {
  if (row == n) return true;                   // a queen on every row
  for (int col = 0; col < n; col++) {
    if (attacked(queens, row, col)) continue;  // pruned: nothing below is tried
    queens.add(col);                           // safe so far: go a row deeper
    if (place(queens, n, row + 1)) return true;
    queens.removeLast();                       // dead end below: take it back
  }
  return false;                                // no column works: backtrack
}

static List<Integer> nQueens(int n) {
  List<Integer> queens = new ArrayList<>();    // queens.get(row) = its column
  return place(queens, n, 0) ? queens : null;
}`,
  {
    place: 'static boolean place',
    done: 'if (row == n) return true',
    prune: 'continue',
    push: 'queens.add(col)',
    pop: 'queens.removeLast()',
    fail: ['return false', 2],
    ret: 'return place(queens, n, 0)',
  },
);

const python = listing(
  `
def n_queens(n: int) -> list[int] | None:
    queens: list[int] = []      # queens[row] = its column

    def attacked(row: int, col: int) -> bool:
        return any(c == col or abs(c - col) == row - r for r, c in enumerate(queens))

    def place(row: int) -> bool:
        if row == n:
            return True         # a queen on every row
        for col in range(n):
            if attacked(row, col):
                continue        # pruned: nothing below is tried
            queens.append(col)  # safe so far: go a row deeper
            if place(row + 1):
                return True
            queens.pop()        # dead end below: take it back
        return False            # no column works: backtrack

    return queens if place(0) else None`,
  {
    place: 'def place',
    done: ['return True', 1],
    prune: 'continue',
    push: 'queens.append(col)',
    pop: 'queens.pop()',
    fail: 'return False',
    ret: 'return queens if place(0)',
  },
);

const cpp = listing(
  `
bool attacked(const std::vector<int>& queens, int row, int col) {
  for (int r = 0; r < std::ssize(queens); r++) {
    const int c = queens[r];
    if (c == col || std::abs(c - col) == row - r) return true;
  }
  return false;
}

bool place(std::vector<int>& queens, int n, int row) {
  if (row == n) return true;                   // a queen on every row
  for (int col = 0; col < n; col++) {
    if (attacked(queens, row, col)) continue;  // pruned: nothing below is tried
    queens.push_back(col);                     // safe so far: go a row deeper
    if (place(queens, n, row + 1)) return true;
    queens.pop_back();                         // dead end below: take it back
  }
  return false;                                // no column works: backtrack
}

std::optional<std::vector<int>> nQueens(int n) {
  std::vector<int> queens;                     // queens[row] = its column
  return place(queens, n, 0) ? std::optional(queens) : std::nullopt;
}`,
  {
    place: 'bool place(',
    done: 'if (row == n) return true',
    prune: 'continue',
    push: 'queens.push_back(col)',
    pop: 'queens.pop_back()',
    fail: ['return false', 2],
    ret: 'return place(queens, n, 0)',
  },
);

export const listings: LevelListings = { java, python, cpp };
