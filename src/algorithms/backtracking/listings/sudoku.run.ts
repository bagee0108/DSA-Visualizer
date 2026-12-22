import type { ListingRun } from '../../../listings/run';
import { EASY, ESCARGOT, GUESSY, MINI } from '../sudoku';

/**
 * The puzzle, and how many guesses the search makes; the first is the level's
 * default. The guess counts are typed in: 0, 8 and 15 are what the level's own
 * notes claim, and the others are puzzles singles alone settle. They prove the
 * order of the search, which the solution cannot.
 */
const CASES: readonly (readonly [puzzle: string, guesses: number])[] = [
  [EASY, 0],
  [GUESSY, 8],
  [ESCARGOT, 15],
  [MINI, 0],
  // Solved already; the last square of a board; and r1c4 left with no candidate.
  ['1234341221434321', 0],
  ['123434122143432.', 0],
  ['123....4........', 0],
];

/** Plain backtracking in reading order: no pencil marks and no singles. Every puzzle here has at most one solution. */
function solution(puzzle: string): string {
  const n = Math.sqrt(puzzle.length);
  const box = Math.sqrt(n);
  const grid = [...puzzle].map((char) => (char === '.' ? 0 : Number(char)));
  const rows = new Array<number>(n).fill(0);
  const cols = new Array<number>(n).fill(0);
  const boxes = new Array<number>(n).fill(0);
  const flip = (at: number, digit: number): void => {
    const [r, c] = [Math.floor(at / n), at % n];
    const b = Math.floor(r / box) * box + Math.floor(c / box);
    rows[r] = (rows[r] ?? 0) ^ (1 << digit);
    cols[c] = (cols[c] ?? 0) ^ (1 << digit);
    boxes[b] = (boxes[b] ?? 0) ^ (1 << digit);
  };
  const usedAt = (at: number): number => {
    const [r, c] = [Math.floor(at / n), at % n];
    return (rows[r] ?? 0) | (cols[c] ?? 0) | (boxes[Math.floor(r / box) * box + Math.floor(c / box)] ?? 0);
  };
  grid.forEach((digit, at) => {
    if (digit !== 0) flip(at, digit);
  });
  const fill = (from: number): boolean => {
    const at = grid.indexOf(0, from);
    if (at < 0) return true;
    for (let digit = 1; digit <= n; digit++) {
      if ((usedAt(at) >> digit) & 1) continue;
      grid[at] = digit;
      flip(at, digit);
      if (fill(at + 1)) return true;
      flip(at, digit);
      grid[at] = 0;
    }
    return false;
  };
  return fill(0) ? grid.join('') : 'none';
}

const JS_GRID = `interface Single { square: number; digit: number }
let guesses = 0;
class Grid {
  n: number;
  value: number[];
  marks: Set<number>[];
  units: number[][] = [];
  constructor(puzzle: string) {
    const n = Math.sqrt(puzzle.length);
    const box = Math.sqrt(n);
    this.n = n;
    this.value = [...puzzle].map((char) => (char === '.' ? 0 : Number(char)));
    this.marks = this.value.map(() => new Set<number>());
    const at = [...this.value.keys()];
    const boxOf = (s: number): number => Math.floor(Math.floor(s / n) / box) * box + Math.floor((s % n) / box);
    for (let u = 0; u < n; u++) this.units.push(at.filter((s) => Math.floor(s / n) === u));
    for (let u = 0; u < n; u++) this.units.push(at.filter((s) => s % n === u));
    for (let u = 0; u < n; u++) this.units.push(at.filter((s) => boxOf(s) === u));
  }
  empties(): number[] { return [...this.value.keys()].filter((s) => this.value[s] === 0); }
  pencilIn(): void {
    for (const s of this.empties()) {
      for (let d = 1; d <= this.n; d++) {
        if (!this.units.some((unit) => unit.includes(s) && unit.some((peer) => this.value[peer] === d))) this.marks[s].add(d);
      }
    }
  }
  candidates(square: number): number[] { return [...this.marks[square]].sort((a, b) => a - b); }
  fewestCandidates(): number | null {
    let best: number | null = null;
    for (const s of this.empties()) if (best === null || this.marks[s].size < this.marks[best].size) best = s;
    return best;
  }
  deadEnd(): boolean { return this.empties().some((s) => this.marks[s].size === 0); }
  nakedSingle(): Single | null {
    const square = this.empties().find((s) => this.marks[s].size === 1);
    return square === undefined ? null : { square, digit: this.candidates(square)[0] };
  }
  hiddenSingle(): Single | null {
    for (const unit of this.units) {
      for (let digit = 1; digit <= this.n; digit++) {
        const homes = unit.filter((s) => this.value[s] === 0 && this.marks[s].has(digit));
        if (homes.length === 1) return { square: homes[0], digit };
      }
    }
    return null;
  }
  place(square: number, digit: number): void {
    this.value[square] = digit;
    for (const unit of this.units) if (unit.includes(square)) for (const peer of unit) this.marks[peer].delete(digit);
  }
  save() { guesses++; return { value: [...this.value], marks: this.marks.map((set) => new Set(set)) }; }
  restore(saved: { value: number[]; marks: Set<number>[] }): void { this.value = saved.value; this.marks = saved.marks; }
}`;

const JAVA_GRID = `record Single(int square, int digit) {}
static int guesses = 0;
static class Grid {
  int n;
  int[] value;
  List<TreeSet<Integer>> marks = new ArrayList<>();
  List<List<Integer>> units = new ArrayList<>();
  Grid(String puzzle) {
    n = (int) Math.sqrt(puzzle.length());
    int box = (int) Math.sqrt(n);
    value = puzzle.chars().map(c -> c == '.' ? 0 : c - '0').toArray();
    for (int u = 0; u < 3 * n; u++) units.add(new ArrayList<>());
    for (int s = 0; s < value.length; s++) {
      marks.add(new TreeSet<>());
      units.get(s / n).add(s);
      units.get(n + s % n).add(s);
      units.get(2 * n + s / n / box * box + s % n / box).add(s);
    }
  }
  private Grid() {}
  void pencilIn() {
    for (int s = 0; s < value.length; s++) {
      if (value[s] != 0) continue;
      for (int d = 1; d <= n; d++) marks.get(s).add(d);
      for (List<Integer> unit : units) if (unit.contains(s)) for (int peer : unit) marks.get(s).remove(value[peer]);
    }
  }
  List<Integer> candidates(int square) { return new ArrayList<>(marks.get(square)); }
  Integer fewestCandidates() {
    Integer best = null;
    for (int s = 0; s < value.length; s++) {
      if (value[s] == 0 && (best == null || marks.get(s).size() < marks.get(best).size())) best = s;
    }
    return best;
  }
  boolean deadEnd() {
    for (int s = 0; s < value.length; s++) if (value[s] == 0 && marks.get(s).isEmpty()) return true;
    return false;
  }
  Single nakedSingle() {
    for (int s = 0; s < value.length; s++) if (value[s] == 0 && marks.get(s).size() == 1) return new Single(s, marks.get(s).first());
    return null;
  }
  Single hiddenSingle() {
    for (List<Integer> unit : units) {
      for (int d = 1; d <= n; d++) {
        int digit = d;
        List<Integer> homes = unit.stream().filter(s -> value[s] == 0 && marks.get(s).contains(digit)).toList();
        if (homes.size() == 1) return new Single(homes.get(0), digit);
      }
    }
    return null;
  }
  void place(int square, int digit) {
    value[square] = digit;
    for (List<Integer> unit : units) if (unit.contains(square)) for (int peer : unit) marks.get(peer).remove(digit);
  }
  Grid save() {
    guesses++;
    Grid copy = new Grid();
    copy.value = value.clone();
    for (TreeSet<Integer> set : marks) copy.marks.add(new TreeSet<>(set));
    return copy;
  }
  void restore(Grid saved) { value = saved.value; marks = saved.marks; }
}`;

const PYTHON_GRID = `from math import isqrt
from typing import NamedTuple


class Single(NamedTuple):
    square: int
    digit: int


class Grid:
    guesses = 0

    def __init__(self, puzzle: str) -> None:
        self.n = n = isqrt(len(puzzle))
        box = isqrt(n)
        self.value = [0 if char == "." else int(char) for char in puzzle]
        self.marks: list[set[int]] = [set() for _ in puzzle]
        at = range(len(puzzle))
        self.units = [[s for s in at if s // n == u] for u in range(n)]
        self.units += [[s for s in at if s % n == u] for u in range(n)]
        self.units += [[s for s in at if s // n // box * box + s % n // box == u] for u in range(n)]
        self.units_of = [[unit for unit in self.units if s in unit] for s in at]

    def empties(self) -> list[int]:
        return [s for s, digit in enumerate(self.value) if digit == 0]

    def pencil_in(self) -> None:
        for s in self.empties():
            held = {self.value[peer] for unit in self.units_of[s] for peer in unit}
            self.marks[s] = set(range(1, self.n + 1)) - held

    def candidates(self, square: int) -> list[int]:
        return sorted(self.marks[square])

    def fewest_candidates(self) -> int | None:
        return min(self.empties(), key=lambda s: len(self.marks[s]), default=None)

    def dead_end(self) -> bool:
        return any(not self.marks[s] for s in self.empties())

    def naked_single(self) -> Single | None:
        return next((Single(s, min(self.marks[s])) for s in self.empties() if len(self.marks[s]) == 1), None)

    def hidden_single(self) -> Single | None:
        for unit in self.units:
            for digit in range(1, self.n + 1):
                homes = [s for s in unit if self.value[s] == 0 and digit in self.marks[s]]
                if len(homes) == 1:
                    return Single(homes[0], digit)
        return None

    def place(self, square: int, digit: int) -> None:
        self.value[square] = digit
        for unit in self.units_of[square]:
            for peer in unit:
                self.marks[peer].discard(digit)

    def save(self) -> tuple[list[int], list[set[int]]]:
        Grid.guesses += 1
        return self.value[:], [set(marks) for marks in self.marks]

    def restore(self, saved: tuple[list[int], list[set[int]]]) -> None:
        self.value, self.marks = saved`;

const CPP_GRID = `struct Single { int square; int digit; };
int guesses = 0;
struct Grid {
  int n;
  std::vector<int> value;
  std::vector<std::set<int>> marks;
  std::vector<std::vector<int>> units;
  explicit Grid(const std::string& puzzle) : n(puzzle.size() == 81 ? 9 : 4), marks(puzzle.size()), units(3 * n) {
    const int box = n == 9 ? 3 : 2;
    for (int s = 0; s < n * n; s++) {
      value.push_back(puzzle[s] == '.' ? 0 : puzzle[s] - '0');
      units[s / n].push_back(s);
      units[n + s % n].push_back(s);
      units[2 * n + s / n / box * box + s % n / box].push_back(s);
    }
  }
  static bool has(const std::vector<int>& unit, int square) { return std::find(unit.begin(), unit.end(), square) != unit.end(); }
  void pencilIn() {
    for (int s = 0; s < n * n; s++) {
      if (value[s] != 0) continue;
      for (int d = 1; d <= n; d++) marks[s].insert(d);
      for (const auto& unit : units) if (has(unit, s)) for (const int peer : unit) marks[s].erase(value[peer]);
    }
  }
  std::vector<int> candidates(int square) const { return {marks[square].begin(), marks[square].end()}; }
  std::optional<int> fewestCandidates() const {
    std::optional<int> best;
    for (int s = 0; s < n * n; s++) if (value[s] == 0 && (!best || marks[s].size() < marks[*best].size())) best = s;
    return best;
  }
  bool deadEnd() const {
    for (int s = 0; s < n * n; s++) if (value[s] == 0 && marks[s].empty()) return true;
    return false;
  }
  std::optional<Single> nakedSingle() const {
    for (int s = 0; s < n * n; s++) if (value[s] == 0 && marks[s].size() == 1) return Single{s, *marks[s].begin()};
    return std::nullopt;
  }
  std::optional<Single> hiddenSingle() const {
    for (const auto& unit : units) {
      for (int d = 1; d <= n; d++) {
        std::vector<int> homes;
        for (const int s : unit) if (value[s] == 0 && marks[s].contains(d)) homes.push_back(s);
        if (homes.size() == 1) return Single{homes[0], d};
      }
    }
    return std::nullopt;
  }
  void place(int square, int digit) {
    value[square] = digit;
    for (const auto& unit : units) if (has(unit, square)) for (const int peer : unit) marks[peer].erase(digit);
  }
  Grid save() const { guesses++; return *this; }
  void restore(const Grid& saved) { *this = saved; }
};
bool solve(Grid& grid);
bool propagate(Grid& grid);`;

const PUZZLES = CASES.map(([puzzle]) => `"${puzzle}"`).join(', ');

export const run: ListingRun = {
  expected: CASES.map(([puzzle, guesses]) => `${solution(puzzle)} after ${guesses} guesses`),
  js: (code) => `${JS_GRID}
${code}
for (const puzzle of [${PUZZLES}]) {
  guesses = 0;
  const solved = sudoku(new Grid(puzzle));
  console.log((solved === null ? 'none' : solved.value.join('')) + ' after ' + guesses + ' guesses');
}
`,
  java: (code) => `import java.util.*;
import java.util.stream.*;
public class Main {
${JAVA_GRID}
${code}
  public static void main(String[] args) {
    for (String puzzle : new String[] {${PUZZLES}}) {
      guesses = 0;
      Grid solved = sudoku(new Grid(puzzle));
      String text = solved == null ? "none" : Arrays.stream(solved.value).mapToObj(String::valueOf).collect(Collectors.joining());
      System.out.println(text + " after " + guesses + " guesses");
    }
  }
}
`,
  python: (code) => `${PYTHON_GRID}


${code}


for puzzle in [${PUZZLES}]:
    Grid.guesses = 0
    solved = sudoku(Grid(puzzle))
    text = "none" if solved is None else "".join(map(str, solved.value))
    print(f"{text} after {Grid.guesses} guesses")
`,
  cpp: (code) => `#include <algorithm>
#include <iostream>
#include <optional>
#include <set>
#include <string>
#include <vector>
${CPP_GRID}
${code}
int main() {
  for (const std::string puzzle : {${PUZZLES}}) {
    guesses = 0;
    const auto solved = sudoku(Grid(puzzle));
    if (!solved) std::cout << "none";
    else for (const int digit : solved->value) std::cout << digit;
    std::cout << " after " << guesses << " guesses\\n";
  }
}
`,
};
