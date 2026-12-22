/** The Sudoku solver in Java, Python and C++; the JavaScript is in ../sudoku.ts. Grid is off-screen in all four. */

import { listing, type LevelListings } from '../../../listings/listing';

const java = listing(
  `
static Grid sudoku(Grid grid) {
  grid.pencilIn();                    // each empty square: the digits no peer holds
  return solve(grid) ? grid : null;
}

static boolean solve(Grid grid) {
  if (!propagate(grid)) return false;  // a square ran out of candidates
  Integer square = grid.fewestCandidates();  // the most constrained empty square
  if (square == null) return true;    // nothing left empty: solved
  for (int digit : grid.candidates(square)) {
    Grid saved = grid.save();
    grid.place(square, digit);        // guess, then go deeper
    if (solve(grid)) return true;
    grid.restore(saved);              // the guess failed: undo everything since
  }
  return false;                       // no digit works here: backtrack
}

static boolean propagate(Grid grid) {
  for (;;) {
    if (grid.deadEnd()) return false;  // an empty square with no candidate
    Single naked = grid.nakedSingle();  // a square with one candidate left
    if (naked != null) {
      grid.place(naked.square(), naked.digit());  // and strike it from every peer
      continue;
    }
    Single hidden = grid.hiddenSingle();  // a digit with one square left in a unit
    if (hidden == null) return true;  // no single left: the search must guess
    grid.place(hidden.square(), hidden.digit());
  }
}`,
  {
    start: 'static Grid sudoku',
    pencil: 'grid.pencilIn()',
    ret: 'return solve(grid)',
    solve: 'static boolean solve',
    pick: 'grid.fewestCandidates()',
    solved: 'if (square == null) return true',
    guess: 'grid.place(square, digit)',
    undo: 'grid.restore(saved)',
    fail: 'no digit works here',
    dead: 'if (grid.deadEnd()) return false',
    naked: 'grid.place(naked',
    stuck: 'if (hidden == null) return true',
    hidden: 'grid.place(hidden',
  },
);

const python = listing(
  `
def sudoku(grid: Grid) -> Grid | None:
    grid.pencil_in()                   # each empty square: the digits no peer holds
    return grid if solve(grid) else None


def solve(grid: Grid) -> bool:
    if not propagate(grid):
        return False                   # a square ran out of candidates
    square = grid.fewest_candidates()  # the most constrained empty square
    if square is None:
        return True                    # nothing left empty: solved
    for digit in grid.candidates(square):
        saved = grid.save()
        grid.place(square, digit)      # guess, then go deeper
        if solve(grid):
            return True
        grid.restore(saved)            # the guess failed: undo everything since
    return False                       # no digit works here: backtrack


def propagate(grid: Grid) -> bool:
    while True:
        if grid.dead_end():
            return False               # an empty square with no candidate
        naked = grid.naked_single()    # a square with one candidate left
        if naked is not None:
            grid.place(naked.square, naked.digit)  # and strike it from every peer
            continue
        hidden = grid.hidden_single()  # a digit with one square left in a unit
        if hidden is None:
            return True                # no single left: the search must guess
        grid.place(hidden.square, hidden.digit)`,
  {
    start: 'def sudoku',
    pencil: 'grid.pencil_in()',
    ret: 'return grid if solve(grid)',
    solve: 'def solve',
    pick: 'grid.fewest_candidates()',
    solved: 'nothing left empty: solved',
    guess: 'grid.place(square, digit)',
    undo: 'grid.restore(saved)',
    fail: 'no digit works here',
    dead: 'an empty square with no candidate',
    naked: 'grid.place(naked',
    stuck: 'no single left',
    hidden: 'grid.place(hidden',
  },
);

const cpp = listing(
  `
std::optional<Grid> sudoku(Grid grid) {
  grid.pencilIn();                     // each empty square: the digits no peer holds
  return solve(grid) ? std::optional(grid) : std::nullopt;
}

bool solve(Grid& grid) {
  if (!propagate(grid)) return false;  // a square ran out of candidates
  const auto square = grid.fewestCandidates();  // the most constrained empty square
  if (!square) return true;            // nothing left empty: solved
  for (const int digit : grid.candidates(*square)) {
    const Grid saved = grid.save();
    grid.place(*square, digit);        // guess, then go deeper
    if (solve(grid)) return true;
    grid.restore(saved);               // the guess failed: undo everything since
  }
  return false;                        // no digit works here: backtrack
}

bool propagate(Grid& grid) {
  for (;;) {
    if (grid.deadEnd()) return false;  // an empty square with no candidate
    const auto naked = grid.nakedSingle();  // a square with one candidate left
    if (naked) {
      grid.place(naked->square, naked->digit);  // and strike it from every peer
      continue;
    }
    const auto hidden = grid.hiddenSingle();  // a digit with one square left in a unit
    if (!hidden) return true;          // no single left: the search must guess
    grid.place(hidden->square, hidden->digit);
  }
}`,
  {
    start: 'std::optional<Grid> sudoku',
    pencil: 'grid.pencilIn()',
    ret: 'return solve(grid)',
    solve: 'bool solve(',
    pick: 'grid.fewestCandidates()',
    solved: 'if (!square) return true',
    guess: 'grid.place(*square, digit)',
    undo: 'grid.restore(saved)',
    fail: 'no digit works here',
    dead: 'if (grid.deadEnd()) return false',
    naked: 'grid.place(naked',
    stuck: 'if (!hidden) return true',
    hidden: 'grid.place(hidden',
  },
);

export const listings: LevelListings = { java, python, cpp };
