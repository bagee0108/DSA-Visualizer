# Progress

Against [ROADMAP.md](ROADMAP.md). Newest entry first under each heading.

## Where things stand

- **The brief of 2026-12-22 is finished** (Parts A to D, in ROADMAP.md).
  Part A is on dev; Part B on `feat/languages`, which starts from dev; Parts C
  and D on `feat/quizzes`, which starts from `feat/languages`.
- **The second brief of 2026-12-22, nine fixes, is finished**, and all of the
  above was released on 2026-12-22: main and dev are at `9aaa62d`.
- **Predict mode (brief of 2026-12-23) is finished** on `feat/predict`, which
  starts from dev. Not merged; see the first log entry.
- **Next:** nothing is queued. The owner tries and merges Predict, decides on
  the header links' height on phones, and reads the two proposals (REDESIGN.md,
  ACCOUNTS.md).

## Done before this run

| Step | Commit | What |
| --- | --- | --- |
| Rebrand | `bd48036` | Product renamed Lowlink to Treewidth; the algorithm term low-link stays. |
| Layout step 3 | `08ee796` | Relocates nodes stuck between edges; spatial index of nodes and edges. |
| Layout step 2 | `170168c` | Multi-seed clearance sweep: every graph preset at 6/12/40/150 nodes x 20 fixed seeds. |
| Layout step 1 | `3ed1a4d` | Kruskal's MST on the shared disjoint-set forest, without the dense preset. |

**Open at the start of this run:**

- The BFS and DFS sweep tests are on `it.fails`: random sparse at 150 nodes
  fails on 1 of 20 seeds (2 edge/node pairs). Item 1 should take them off.
- Layout time, random sparse at 150 nodes: median 62 ms (unchanged), slowest
  seed 102 ms against 73-94 ms before `08ee796`. Accepted by the owner
  2026-10-20 (load cost, not step time).
- The working tree had an uncommitted edit to CONTRIBUTING.md (the
  `SITE_ORIGIN` / Vercel note) that this run did not make. The owner
  committed it as `bce9d9c` (signed, 01:38) just before this run's first
  commit, and it went to origin/dev with that push.

## Owner rulings, 2026-10-20 (after the item 9 stop)

- **Insertion sort:** make it a full level (code panel, explanation, presets
  including nearly sorted, marquee op, sitemap), in the sorting lane next to
  the others. Race mode keeps using the same generator.
- **`sitemap.test.ts` restructure (item 8): approved.** The test assumed at
  least one level was still "soon", which stopped being true when race mode
  opened. It now checks the same rule (soon levels are left out of the
  sitemap, open ones are in) against a synthetic soon level, with
  `sitemapPaths` taking the level list and the open check as parameters.
  Nothing is asserted less than before.
- **Strips panel:** confirm in PROGRESS how the clearance check's scale
  relates to the new canvas size, with numbers. Stricter than needed is
  fine, more lenient is not.
- **Hotfix:** branch `hotfix/step-crash` from origin/main with `c4bcf4e` and
  `f8b61cb`; push that branch only; the owner fast-forwards main.
- **Brief continued:** 9b (Dijkstra islands at 150 nodes under 17 ms median
  step) and 10 (step-anchor refactor). See ROADMAP.

## Owner rulings, 2026-10-20 (after the item 3 stop)

- **Item 3:** option 1. Dense preset at density x2.5 at every size,
  description "about three and a half edges per node".
- **`08ee796`** (Union-Find golden fingerprint hashes topology, not
  positions): approved.
- **Slowest-seed layout at 150 nodes**, ~94 to 102 ms after `08ee796`:
  accepted. It is a one-time load cost, not step time.
- **Clearance notice copy:** match the site's style ("does not" / "do not"),
  not the contraction.
- **The three "narrower than it sounds" notes** (items 1 and 2) are accepted
  as recorded.
- **Backlog, not now:** have the notice also count overlapping nodes in typed
  graphs.

## After-the-fact decisions

- **`08ee796` changed what the Union-Find golden fingerprint hashes.** It
  switched the graph part of `fingerprint()` from node positions to topology
  (directed, weighted, node ids and labels, edges). Positions aren't part of a
  run, and every frame hash still matches, but this changed what a test
  guarantees: the golden no longer pins layout. Under the roadmap's rules that
  is a required stop; it was not taken at the time. **Approved by the owner
  2026-10-20.** Anything like it now stops the run.

## Log

(One entry per item and per stop, newest first.)

### 2026-12-23 brief: Predict mode (done, feat/predict)

`d2f1b31` the page, the engine and Dijkstra; `2ebc99e` BFS, Prim, binary search
and quicksort, once Dijkstra had passed every check. Nothing is merged.
Typecheck, suite and build passed after each; the suite went from 1,140 to
1,175 tests. No new dependency.

**Decisions made while the owner was away**

- **The opening run is Predict's own**, 7 or 8 nodes or 7 elements, because the
  levels' defaults cannot all be picked from on a phone. A query in the URL is
  used instead, so Watch and Predict link to the same run. "New run" draws a
  small preset with at least three questions.
- **The drawing has its own size.** The canvas shrinks to fit, which leaves 4 px
  labels at 375 px. Predict draws graphs and arrays at one scale (labels 12 px)
  and makes room for 44 px targets that do not overlap. A big graph from a link
  scrolls sideways on a phone. The renderers got an optional `size`; without it
  their markup is the same over 270 frames of nine levels.
- **One pick is the answer;** there is no Check button. The first pick counts.
- **The queue stays on show after the first answer**, through "Try again", since
  that try no longer counts.
- **A wrong pick is told why it is wrong, not what is right.** Leaving with
  "Keep going" shows the answer in the list at the end.
- **What is not asked:** ties, the start node, the last node left, and in Prim
  the root of a new tree. Moments with only one real candidate are asked only
  when a run has fewer than three better ones. Longer runs are asked six,
  spread from first to last.
- **Rules that break a tie are stated in the hint:** in BFS neighbours join in id
  order, in binary search the left of two middles is checked, in quicksort
  equal values go right of the pivot.
- Between questions the run plays for up to about 1.6 s. With reduced motion it
  jumps.

**Checked:** 12,405 questions over every preset at seven sizes and five seeds,
each worked out a second way and matching one target only; targets at two
widths. In Chromium at 1366 and 375, both themes, all five levels by keyboard
only: axe clean at every stage, focus never lost, every target and button on
the page at least 44 px, no sideways page overflow, nothing written to storage.
Touch, bad input, a run with nothing to ask and a level without Predict were
checked on Dijkstra and Kruskal at 375.

**Not checked, or left alone**

- No real screen reader was run. Names, roles, focus and the status messages
  were checked through the browser.
- The links in the level header, "Predict" among them, are still 24 px high at
  375, as Watch and Quiz were. 44 px there would change the header on every
  level, so it is left for the owner.
- In a drawing of its own size an edge can still pass close to a node it does
  not join on some graphs; a taller drawing is tried first.

### 2026-12-22, second brief: nine fixes (done, feat/quizzes)

All nine items are done, one commit each and two for item 3. Typecheck, suite
and build passed after every one; the suite went from 1,132 to 1,140 tests.

| Item | Commit | What |
| --- | --- | --- |
| 8 | `6d09784` | 30 s default test timeout; the one test file with its own dropped it. |
| 1 | `8c89c2d` | The four line maps, and the line traces of those four levels. |
| 2 | `d9db714` | The option reads "TypeScript"; its saved id is still `js`. |
| 3 | `24822c2` | A*: h must be consistent, in the quiz, the notes and the last message. |
| 3 | `3e0aec2` | Kahn's question names the plain queue; O(V^2 + E) here is explained. |
| 4 | `1b95041` | Knapsack tells "nothing fits" from "what fits is worth 0". |
| 5 | `c887ef1` | BST height counts levels in every message, as AVL and red-black do. |
| 6 | `0602468` | Fenwick range queries sign each cell: +, −, or ± for both. |
| 7 | `e629f11` | The ten complexity claims, text only. |
| 9 | `f27507c` | Level links are named by their own text. |

**What a reviewer should know**

- Item 8 went first: a Tarjan test hit the 5 s limit here under load, and the
  other items needed a suite that could be trusted.
- **`8c89c2d`'s message miscounts.** It says 47 of the 49 recorded cases of the
  four levels change and 2 stay. It is 46 and 3: two pointers' default, random
  at 200 and sorted at 200. No other level's trace changed.
- A*: one wrong option turned out to be right. "Larger the further a square is
  from S" does guarantee a shortest path if distance is measured along paths.
  The old answer, "never more than the true cost", took its place. On 32,529
  random maps, paths that were not shortest: 0 with a consistent h, 561 with
  the old answer, 2,245 and 1,125 with the other two wrong options.
- Fenwick needed a small addition to tables: optional signs in cell corners
  (`marks`). No other level uses it. No frames were added.
- Item 7: LIS now reads O(n^2), the cost of the whole run, and its note says
  the piles alone take O(n log n). Union-Find still reads O(log n) at worst,
  which holds for its default; the note says "Naive" can take O(n).
- The comments at the top of the listing files still say "the JavaScript is
  in"; nobody using the site sees them.

**Seen in Chromium:** the Fenwick range query and the language option at 1366
in both themes and at 375; the home page at both widths and themes, with and
without stars (34 name mismatches before, none after, axe clean, Tab and Enter
work); the complexity panel of five changed levels at both widths; and the
quizzes of A*, topological sort, knapsack, BST and Fenwick.

This settles questions 1, 2, 3 and 5 below. Question 4, Vitest 5: not now.

### 2026-12-22: Part D, two proposals, and the end of the brief

`340201c` docs/REDESIGN.md and `07c6fae` docs/ACCOUNTS.md. Text only; no code,
no account opened anywhere. Each ends with what the owner has to decide.
Suggested: draw directions A and B first, at 375 px on Dijkstra; for accounts,
Vercel Functions with Neon, and first ask whether saving progress to a file
would be enough.

**Questions for the owner, from all four parts**

1. Four JavaScript line maps point one line too low (merge sort from
   `enterMerge`, Kadane `testBest`, `updateBest` and `ret`, sliding window
   `record` and `ret`, two pointers `notFound`). They were so before this
   brief. Fix them? That changes line traces the brief said must not change.
2. The "JavaScript" listings contain TypeScript types. Rename the tab, or strip
   the types?
3. Knapsack says "Nothing fits" when items fit but are worth 0. Reword it?
4. Vitest 5 would clear the 3 remaining alerts, which are in tools used only
   for development. Upgrade?
5. The two notes under Part C, on BST height and the Fenwick strip.

### 2026-12-22: Part C, quizzes and stars (feat/quizzes)

All 34 levels have a quiz: 170 questions, 102 about a frame of a real run and
68 written by hand. `4fccd21` engine, page and binary search; `efdc51d` stars;
`b4aac4f` arrays and race mode; `a16577c` trees; `9ddf866` graphs; `9e96979`
DP, KMP and backtracking; `2982dbc` the test that every open level has one;
then the scroll fix for phones.

**Choices made without the owner**

- The quiz is a page, `/visualize/<id>/quiz`, reached by a Watch / Quiz switch
  in the level header. A quiz does not pass its own link state on.
- A question's options are shuffled; its five questions keep their order and
  are the same on a retake.
- A finished quiz with under three right shows three hollow stars, since that
  is a real result. A level whose quiz was never finished shows none.
- Results are saved with the fifth answer, as best right answers per level id
  in `treewidth.progress.v1`. An abandoned quiz saves nothing.
- "Clear progress" sits under the path and on /about, and asks once.
- Questions written by hand show no picture.

**Checked**

- 1,132 tests, typecheck and build. For every quiz: five questions, at least
  two of each kind, exactly one right option under several shuffles, the answer
  recomputed from a fresh run, distinct options, finished text.
- Every question was printed with its frame and read twice, by whoever wrote it
  and again before committing.
- In Chromium, all 34 quizzes from first question to result at 1366 light and
  375 dark: no page errors, no sideways overflow, and axe clean on the first
  answered question of each. Binary search in all four size and theme pairs,
  every state, with the keyboard, and with localStorage refused.
- Home reports `label-content-name-mismatch` on the level links. It did before
  the quiz as well; not touched.
- Bundle: the entry script went from 215.1 to 219.3 kB gzipped. The quizzes are
  34 chunks loaded when opened, 53 kB gzipped together, 1.9 at most.

**Not checked:** a real screen reader, Safari, Firefox, a real phone.

**To know when reviewing**

- `b4aac4f` holds a second change its message does not name (no picture on
  questions written by hand). A separate commit for it did not run, and its
  files went in with the next one. Left as it is, because history is not to be
  rewritten; the message of `2982dbc` says so.
- Frame answers are computed. Some of their *explanations* name values by hand
  and would need an edit if the question's input changed.
- Sudoku's question about undoing a guess uses a board with no solution, and
  the one about a single place for a digit uses a board with several. Neither
  affects the answer, and the prompts do not mention it.
- A*: "never more than the true cost" is the level's own claim. As the code
  never reopens a square, a heuristic has to be consistent too; the level's all
  are.

**Seen on the way, not changed**

- BST: "After insert" counts height in levels, "Built" and "Done" in edges, so
  the number drops by one with nothing changed.
- Fenwick: a range query leaves the added cells in the "sum" strip while it
  walks the subtracted ones, with nothing to tell them apart.

**Written by hand, for the owner to review** (the right answer in italics; the
wrong options and explanations are in `src/algorithms/*/quizzes/`)

- **Binary search**
  - Why does binary search need the array to be sorted? *One comparison has to rule out a whole side of the window*
  - The array grows from 1,000 to 2,000 elements. What happens to the most probes a search can need? *It goes up by one*
- **Two pointers**
  - The two values under the pointers sum to less than the target. Why is it safe to drop the left value for good? *Even the largest partner it has left is too small*
  - The array is not sorted, so you sort it with merge sort and then run two pointers. What does the whole job cost? *O(n log n)*
- **Sliding window**
  - Why does this sliding window need values that are not negative? *So that dropping a value from the left never raises the sum*
  - There is a while loop inside the for loop. Why is the running time still O(n)? *left only moves forward, so it moves at most n times in total*
- **Kadane's algorithm**
  - When the current run has a negative sum, why can it be dropped? *Any run that goes on is larger without it in front*
  - How much extra memory does the algorithm need for an array of n values, and why? *O(1), as each step needs only the sum just before it*
- **Insertion sort**
  - The key meets a value that is not larger than it. Why can the search for its place stop there? *The prefix is sorted, so nothing further left is larger*
  - Insertion sort gets 1,000 different values that are already in order. How many comparisons does it make? *999*
- **Merge sort**
  - When the two heads of a merge are equal, merge sort takes the one from the left run. What does that achieve? *Equal values keep their original order*
  - Where does the O(n log n) running time of merge sort come from? *About log n levels of merging, with n values handled on each*
- **Quicksort**
  - After a partition the pivot never moves again. Why not? *Smaller values are all left of it, and the others right of it*
  - The pivot is always the last element. Why does an array that is already sorted then take O(n^2)? *Each partition leaves one side with all but the pivot*
- **Heapsort**
  - When a value is sifted down, why does it swap with the larger of its two children? *The child that moves up must not be smaller than the other*
  - Heapsort and merge sort are both O(n log n) in the worst case. What does heapsort do better? *It needs only O(1) extra memory*
- **Tree traversals**
  - You want the size of every subtree, each worked out from the sizes of the children. Which order visits the nodes at the right time? *Post-order*
  - What decides how deep the call stack of a recursive traversal gets? *The height of the tree*
- **BST insert / delete / search**
  - A node with two children is replaced by the smallest key of its right subtree. Why is the node that held that key easy to remove? *It never has a left child*
  - The keys 1 to 100 are inserted into an empty BST in increasing order. How many keys does a search for 100 look at? *100*
- **AVL tree**
  - Why is the tree still a binary search tree after a rotation? *The keys, read from left to right, stay in the same order*
  - On the way back up, how many nodes can need rebalancing, each with a single or a double rotation? *Insert: at most one. Delete: up to one per level.*
- **Red-black tree**
  - Why does a new node start out red rather than black? *A black one would add a black node to some paths only*
  - Take all the paths from the root down to an empty place. How long can the longest be, compared with the shortest? *At most twice as long*
- **Binary heap**
  - Why does pop move the last leaf to the root, instead of just moving the larger child up? *The tree stays complete, with no gap in the array*
  - A single sift down can take log n steps. Why does heapify still take only O(n) time in total? *Most nodes are near the bottom and can sink only a little*
- **Trie**
  - The words card and care are in a trie, so the path c, a, r exists. How does the trie know whether car was stored as a word? *The node at the end of the path is marked*
  - A trie grows from 1,000 words to 1,000,000. What happens to the number of steps needed to walk down the prefix "app"? *It does not change*
- **Breadth-first search**
  - BFS never changes a distance once it is set. Why is the first path it finds to a node already a shortest one, counted in edges? *Nodes leave the queue in order of their distance*
  - BFS takes O(V + E) time for V nodes and E edges. In an undirected graph, where does the E come from? *Each edge is looked at once from each end*
- **Depth-first search**
  - Node v is discovered after node u, but before u finishes. What does that tell you? *v is below u in the DFS tree*
  - A connected graph has V nodes. How deep can the recursion get in the worst case? *V calls, when the search follows one long path*
- **Dijkstra's algorithm**
  - When a node leaves the queue with the smallest distance, Dijkstra treats that distance as final. What makes this safe? *No weight is negative, so a detour cannot cost less*
  - Dijkstra with a binary heap takes O(E log V) time. Where does the log V come from? *Moving an entry through the levels of the heap*
- **Union-Find**
  - Leave path compression aside. Why does union by rank put the root of the shorter tree under the root of the taller one? *The joined tree is then no taller than before*
  - With union by rank but no path compression, a set has 1,024 nodes. What is the most parents one find can have to climb? *10*
- **Topological sort**
  - The DFS version puts each node at the front of the order at the moment it finishes. Why is that the right place? *Everything it can reach is already in the order*
  - Kahn's algorithm keeps an in-degree for each node. Why does that make the whole run O(V + E)? *Each edge lowers one in-degree, once in the whole run*
- **Kruskal's MST**
  - Kruskal skips an edge whose two ends are already in the same tree. Why can that never make the result heavier than it has to be? *Its ends are already joined by edges that are no heavier*
  - Kruskal uses union by rank and path compression. Which part of the work grows fastest as edges are added? *Sorting the edges by weight*
- **Prim's MST**
  - Why is it always safe for Prim to take the cheapest edge leaving the tree? *Some edge has to link the tree to the rest, and none is cheaper*
  - With a binary heap as its queue, what makes Prim take O(E log V) time? *Up to one push for each edge, at about log V each*
- **Bellman-Ford**
  - There are V nodes. After V − 1 passes, some edge still lowers a distance. What does that prove? *A negative cycle can be reached from the start*
  - On a graph with V nodes and E edges, about how many edge checks does Bellman-Ford make in the worst case? *V × E, a pass over every edge for almost every node*
- **A* pathfinding**
  - A* stops when it takes G from the open set. Which property of h guarantees that the path found is a shortest one? *It is never more than the true cost to G*
  - A map has V open squares, each with at most 8 neighbours. Why is the worst case O(V log V)? *There are O(V) heap operations, each O(log V)*
- **Tarjan SCC**
  - An edge leads to a node whose component is already closed. Why is it right to ignore that edge? *That component has no path back to the current node*
  - What keeps Tarjan's algorithm to O(V + E) time? *One search visits each node once and follows each edge once*
- **Longest increasing subsequence**
  - Why can the right pile be found with a binary search? *The pile tops always increase from left to right*
  - The array doubles in length. In the worst case, how does the work grow for the look-back table and for the piles? *Table: about 4 times. Piles: a little over 2 times.*
- **Longest common subsequence**
  - When the two characters differ, why is it enough to look at the cell above and the cell to the left? *They cannot both end the subsequence, so one can be dropped*
  - Only the length of the answer is wanted, not its letters. Which part of the table is enough to keep while filling it row by row? *The row being filled and the row above it*
- **Edit distance**
  - Why does the first column of the table count up 0, 1, 2, 3 instead of being all zeros? *Turning i characters into an empty string takes i deletes*
  - Both strings become twice as long. What happens to the work of filling the table? *It grows about fourfold*
- **0/1 knapsack**
  - With one rolling row, why is each item processed from the largest capacity down to the smallest? *Going up instead could take the same item twice*
  - The items stay the same, but the capacity goes from 100 to 1,000. What happens to the work of filling the table? *It grows about tenfold*
- **KMP**
  - After a mismatch, why does i never have to move back in the text? *The matched characters are known, and pi says how many still fit*
  - The text has 1,000 characters and the pattern has 100. With pi already built, roughly how many comparisons can the search need at worst? *About 2,000*
- **Segment tree**
  - A node's range lies wholly inside the query. Why does the query not go down to its children? *The node already holds the sum of all the elements below it*
  - A table of prefix sums also answers range sums. When elements keep changing, what makes a segment tree the better choice? *An update takes O(log n) instead of O(n)*
- **Fenwick tree (BIT)**
  - What does the lowest 1 bit of i say about tree[i]? *How many elements it sums, ending at a[i]*
  - What decides how many cells are read to get the sum of a[1..i]? *How many 1 bits i has*
- **N-Queens**
  - Why does the search check a square before placing the queen, instead of checking each full board at the end? *One attacked square rules out every board that contains it*
  - Ignore the diagonals. In how many ways can n queens be placed on an n by n board, one in each row and no two in the same column? *n!*
- **Sudoku solver**
  - When it has to guess, why does the solver choose the square with the fewest candidates? *There are fewer wrong digits to try in that square*
  - What does the solver have to keep in memory so that it can undo a failed guess? *One saved board for each guess that is still open*
- **Race mode**
  - Why does the race clock count operations instead of animation frames? *One frame can stand for more work in one sort than in another*
  - Quicksort here pivots on the last element. Which two of the four racers stay O(n log n) whatever order the input is in? *Merge sort and heapsort*

### 2026-12-22 brief, Part B: Java, Python and C++ in the code panel (done)

On `feat/languages`, from dev `36750fe`. Nothing merged.

**B1, B2** (`aee190c`). A native select in the code panel's header: JavaScript
(default), Java, Python, C++. Native because it brings its own keyboard and
touch behaviour. The choice is in localStorage as `treewidth.language.v1`, in
try/catch, removed when it is JavaScript, not in the URL, and named on /about.
Checked in Chromium at 1366 and 375 px in both themes: axe clean, no overflow,
Tab reaches it with the usual ring, typing and arrows change it, its keys do not
move the run. Binary search, step by step on five searches: every frame's step
occurs in order among the lines Python and Java really executed, and C++ ran
every mapped line as often as Java.

**B3, B4.** All 33 levels with a code panel have all three languages; none was
skipped, no generator and no JS line map changed. Written by five agents, read
and committed by family: arrays `1832a43`, trees `3d7df00`, graphs `76a2795`, DP
`e72a9bc`, strings and backtracking `09a14b5`. Corrected in review: Dijkstra's
Python broke ties by node id where the animation goes by push order, and its
Java and C++ used int where the level takes decimals.

**B5** (`3361cdd`). Every step a level emits has to be on a real line with code
in every listing; the ids have to be exactly the JS ones; JS traces are pinned
as before. Suite: 982 tests pass.

**B6. All four languages were compiled and run, none only read.** `npm run
listings`: 33 levels x 4 languages, 0 failures, no step line that never ran.
Java 25 (the JRE inside the VS Code Java extension, which holds a compiler),
Python 3.14.8, g++ 16.2 (`-Wall -Wextra -Werror`, C++20), Node 24 for the
JavaScript. Nothing was installed. Expected output comes from references that
are not listings (Sudoku's guess counts are typed in, from its own notes).

Beyond output, a throwaway check compared each level's default run with the
lines Python executed. In 27 levels every step occurs in order. For seven of
those (BST, heap, trie, Fenwick, segment tree, traversals, union-find) the match ran over all of the
program's cases, because it prints between operations, so it is weaker there.
The other six differ for reasons that hold for the JS as well: merge sort (two
frames per write), AVL (right rotations are shown on rotateLeft's lines),
red-black (the new node is named after the descent), quicksort, N-Queens and
Sudoku (the last frame is on a line that began much earlier). For those, order
rests on reading the code and on the output. Java and C++ were compared line by
line for binary search only.

In the browser: 33 levels x 3 languages, each loads and highlights a line.

**B7.** First load: 675,902 to 683,325 bytes of JS (gzip 212,317 to 215,096,
+1.3%). The listings are 131,725 bytes (gzip 34,077), which would have been +16%,
so they load on demand: one chunk per level, at most 1.8 kB gzipped, fetched
when someone picks a language other than JavaScript.

**Questions for the owner**

1. *Four JS line maps are one line too low, and were before this.* Merge sort
   from `enterMerge` on, Kadane's `testBest`, `updateBest`, `ret`, sliding
   window's `record`, `ret`, two pointers' `notFound`: the panel highlights a
   blank line, a brace or the next branch. The brief says JS traces must not
   change, so they are untouched. The new languages point at the right line, so
   switching moves the highlight. Fix the four maps and record the traces anew?
2. *The "JavaScript" listings are TypeScript* (types on parameters). Rename the
   option, or drop the types?
3. *Listings that say less than their animation* (JS too): BST inserts a
   duplicate to the right where the animation ignores it; the heap's `pop` does
   not handle an empty heap; Tarjan never declares `component`; the trie walks
   children in insertion order where the animation goes alphabetically; A*
   compares exactly where the generator allows 1e-9.
4. *Knapsack says "Nothing fits"* when items fit but are all worth 0. A generator
   text, so not changed here.

### 2026-12-22 brief, A4 to A7, and the end of Part A (done)

- **A4, README.** Four real screenshots in `docs/screenshots/`, taken from the
  built app at 1366x768 in the dark theme: quicksort mid-partition, an AVL
  rotation, a stale entry in Dijkstra, a segment tree query. The dead .gif
  links and their TODOs are gone.
- **A5, repeated edges.** `0-1:4,0-1:9` is now "0-1:4 and 0-1:9 give one edge
  two different weights. Keep one of them." Three tests.
  - A weight against no weight (`0-1:4,0-1`) counts as different too; the
    brief didn't say, and dropping the 4 or the gap silently is the same bug.
  - **It found a real one:** "Ring with chords" with an even node count could
    write a chord from both ends with two weights, and the parser hid it. The
    preset now lists it once. The parsed graphs are unchanged over 1,400
    builds (same hash before and after), and no golden changed.
  - **Consequence:** a Dijkstra link shared earlier from such a ring now shows
    the error instead of running. Removing the second edge fixes the link.
  - The graph editor still merges a two-way pair without comparing weights
    when a graph is switched to undirected: it says the pair "became one
    edge", not which weight it kept. Not parsing, so left alone.
- **A6, stars.** Off the path, the level headers and the legend. The component
  stays; GAMIFICATION.md is updated.
- **A7, audit.** Lockfile only: semver 6.3.2, source-map-js 1.3.0, vite 7.3.8.
  Six alerts down to three (1 moderate, 2 critical), all vitest's own:
  `vitest`, `@vitest/mocker` and `tinypool`. The fix is vitest 5, a breaking
  change. `npm audit --omit=dev` finds 0, so nothing that ships is affected.

**Part A is done and pushed to dev.** 808 tests (802 before), typecheck and
build clean. Nothing else goes to dev from this brief.

### 2026-12-22 brief, A3: complexity text (done)

The three named fixes are in: quicksort's space, merge sort's "only
guarantee", binary search's miss. A miss takes floor(log2 n) + 1 probes or
one fewer: checked against the loop for every gap at n = 1 to 2,000.

**Found while checking every other level's notes against its code. Listed
only, nothing changed; the owner decides:**

1. **Topological sort, time O(V + E).** Kahn's here takes the smallest ready
   id, and the run counts a scan of the ready set for it, so it is
   O(V^2 + E) on wide graphs: 150 nodes with no edges count 11,175
   comparisons, 150 x 149 / 2. A plain queue would be O(V + E), a heap
   O((V + E) log V).
2. **Heapsort, best O(n log n).** True for distinct keys. With all keys equal
   it is O(n): 200 equal values take 594 comparisons, 200 distinct ones 2,449.
3. **A\*, best O(d log d) "with ties broken towards the goal".** This run
   breaks ties by push order, as its last note says, so it does not get that
   best case on open ground: corner to corner on an open 4 x 9 map it expands
   35 of 36 squares for a path of 12.
4. **Union-Find, worst O(log n).** Only with union by rank. The level also
   offers "Naive" with compression off, where a find climbed 79 parents on a
   chain of 80.
5. **BST, best O(log n).** An operation whose key is at the root is O(1).
   AVL and red-black say O(log n) best too; an AVL search can also stop at
   the root.
6. **Segment tree, best O(log n).** A query for the whole range reads the root
   and stops: 1 node visited.
7. **Binary heap, "the series sums to 2n".** The levels sifted sum to n; 2n is
   the bound on comparisons, two per level.
8. **Quicksort, "Worst case is a sorted array with a first/last pivot".** Not
   the only one: equal values all go right of the pivot, so 200 equal values
   take 20,494 comparisons even with median of three.
9. **LIS, O(n log n).** That is the patience half. The run also fills the
   O(n^2) table, as the first note says, but the four figures don't.
10. **Fenwick, "no extra nodes: the tree is the array itself".** The code
    copies the array into `tree`, so it holds a second array of n.

### 2026-12-22 brief, A1 and A2 (done)

- **A1, flaky test.** `codeLines.test.ts` gets a 30 s timeout, for that file
  only. Same 491 cases, same assertions. Setting it to 500 ms makes 10 tests
  time out, so the setting does reach them.
- **A2, Space on a focused button.** Fixed on level pages and in race mode,
  which had its own copy of the handler and the same bug. The rule is
  `usesSpace()` in `src/playback/keys.ts`. Checked in Chromium before and
  after on quicksort and race mode: Step forward, the theme toggle and Copy
  link now act and playback stays stopped; Space on the page or a link still
  plays, arrows on a focused button still step.
- **A2, a side effect to know about:** a button clicked with the mouse keeps
  the focus, so Space straight after clicking "Step forward" steps again
  rather than playing. That is what the brief asks for.

### STOP after item 10 (end of the brief)

**The brief, all done.** Commits on dev, all signed, typecheck, suite and
build clean at each:

| Part | Commits | Result |
| --- | --- | --- |
| Hotfix (ruling 4) | `7687831` `c84bdfb` on `hotfix/step-crash` | Both cherry-picks applied cleanly on `bd48036`; branch pushed, main untouched. See the hotfix entry. |
| Ruling 1, insertion sort as a level | `db2bb39` `cde32a3` | Level 5 with code panel, explanation, presets including nearly sorted, marquee op, sitemap. Race mode uses the same generator and is now level 34. |
| Ruling 3, clearance scale | `73d0aa7` `999e924` | The strips panel let the graph draw up to 10% smaller than on main; fixed so the check is never more lenient. |
| 9b, Dijkstra islands at 150 | `65e0e66` `df52279` | Already under 17 ms before the changes (medians 6.6-7.3 ms); 2x CPU throttle 15.7-16.0 ms after them. Also fixed the explanation bar's 1 px jump. |
| 10, step-anchor refactor | `5d68018` `9c116bd` | See item 10 below. Zero visible change, measured. |

Suite 728 at the start of the brief, 802 at the end. No golden or
fingerprint hash re-recorded, no test on `it.fails`, no dependency added,
no history rewritten.

**For the owner:**

1. **`5d68018`'s message miscounts its own table**: it says 470 cases over
   34 levels; the table has 491 cases over 33 levels (34 tests counting the
   coverage check). It is pushed now, so it stays as is; `9c116bd`'s
   message and this log carry the right numbers.
2. **`df52279`** (explanation bar jump, on main too) is still a candidate
   for main beside the hotfix.
3. **Another language** now needs only a listing and a step-to-line map
   per level, with the panel choosing between them. The ids are the JS
   map's keys, so they follow the JS listing's names; a language whose
   code splits a step in two would need a new id, which is a generator
   change and would show up in these tests.

### Item 10: step-anchor refactor (done)

Frames name a step (`step: STEP.shift`, `null` for none) instead of the JS
line (`codeLine: 6`); so do call-stack entries, which carried a line but
were never drawn. Each generator's `LINE` map stays as the JS listing's map,
now `meta.stepLines`; `stepIds(LINE)` gives the ids by name, checked at
compile time. The code panel asks `algorithm.lineOf(step)`. Helpers that
took lines from their caller (union-find core, BST descend, red-black
rotate) now take step ids, so Kruskal still sends several core steps to its
one `find` and one `union` line. Tree traversals' four functions share one
listing, so their ids name the function (`inorder.visit`). No other language
added.

**How it was held to the brief:**

- **Old lines recorded first** (`5d68018`, on the pre-refactor code): per
  level, the default run, each option of every select field, and every
  preset at the smallest, default and largest size. That is 491 cases over
  33 levels, each stored as the frame count plus a hash of every frame's
  line and its call entries' lines. Five cases are the directed/undirected
  refusals and record the error text.
- **The proof** (`codeLines.test.ts` after `9c116bd`): each frame's step and
  each call's step, mapped through the JS map, reproduce that table exactly
  in all 491 cases.
- **Every emitted step is in the map**: a test per level over the same 491
  cases, and `expectFrameHygiene` checks it per frame, plus that the line
  is inside the listing.
- **Goldens:** the Union-Find golden is not re-recorded. `fingerprint()`
  hashes each step as the line it maps to, under the old key and in the
  old place, so the old hashes match only if every step maps back. The
  pre-authorisation to change goldens for this field was not needed.
- **Mutation checks**, run and reverted: one BFS frame on the wrong step
  fails the trace test; an id missing from the map fails hygiene and both
  new tests; moving Union-Find's `climb` by one line fails the golden.
- **Tests that changed beyond the rename:** comparisons of `frame.codeLine`
  with an exported `LINE` entry now compare `frame.step` with `STEP`. Only
  tree traversals has ids that share a line (`levelorder.base/left/right`,
  unused), and no test filters on them, so no filter matches fewer frames.
  Scene fixtures that run through hygiene got a map covering exactly the
  steps they emit, so tests expecting hygiene to throw still throw for their
  own reason. Edit distance's move deltas, also called `STEP`, are now
  `DELTA`. CONTRIBUTING's worked example and rules now describe steps.

**Zero visible change, measured in the real app.** The whole `<main>` was
hashed before the first step, after each of 40 steps and after End, on all
33 levels and race mode, in both themes, with motion on and reduced: 136
runs x 42 = 5,712 snapshots. Both builds were made with `npm run build` and
served the same way. The old build was recorded twice and its two runs
differ in 1 snapshot (trie, reduced motion, step 39), so a snapshot counts
as unchanged when it matches either run. After the refactor 5,711 match.
The one that does not is trie step 39 again (light theme); after an 800 ms
settle it hashes the same on both builds, in both themes, three runs each.

**Step time** (README method, 120 steps, both builds side by side):

| Case | Before | After |
| --- | --- | --- |
| Dijkstra islands at 150, 5 seeds, medians over 2 rounds | 6.3-12.9 ms | 6.7-11.7 ms |
| Quicksort, 200, 4 alternating rounds | 4.4-4.9 ms | 4.6-5.0 ms |
| Heapsort, 200, 4 alternating rounds | 6.9-7.3 ms | 7.2-7.3 ms |

The machine was noisy (the old build alone moved by 4 ms between rounds).
In the first two, non-alternating rounds quicksort read 1 ms slower after;
alternating runs put that down to ordering.

**Not checked:** axe and the keyboard walk were not re-run, since the
markup is identical; the Union-Find golden covers union-find only, and the
other levels' frame bodies are held by the line table, not by full-frame
fingerprints, as before.

**How the check went wrong once:** the first after-recording used a
modified scratch server that returned `index.html` for scripts (a
Windows path comparison), so every snapshot was an empty page. It was
discarded; the recording above uses the same build and server setup as the
baseline.

### STOP after 9b (owner's request)

The owner asked mid-run to stop once 9b was done. Item 10 (step-anchor
refactor) is not started; nothing of it is in the tree.

**This brief, commits on dev** (all signed, typecheck, suite twice and build
clean at each): `87d52f4` (brief, rulings, hotfix log), `db2bb39` `cde32a3`
(ruling 1), `73d0aa7` `999e924` (ruling 3), `65e0e66` `df52279` (9b), and this
entry. On `hotfix/step-crash`: `7687831` `c84bdfb` (the two cherry-picks,
clean). Suite 728 → 735. No test on `it.fails`; no golden or fingerprint
test changed; no dependency added. main and Vercel untouched.

**Worth a look:**

1. **Ruling 3 found the strips panel more lenient** than the ruling allows
   (the graph drew up to 10% smaller than on main on short windows) and
   fixed it; see that entry. The visible effects: strips centred under the
   drawing at the canvas's scale, and status-line hints that drop from the
   end on narrow columns instead of wrapping.
2. **The explanation bar's 1 px jump** (on main too) was resizing the canvas
   on every step that changed the explanation's line count: the biggest
   step-time cost on Kruskal, Prim and topological sort. Fixed in `df52279`;
   it is a candidate for main alongside the hotfix.
3. **Insertion sort renumbers the path:** every level after 4 moves down
   one, race mode is 34.

### Item 9b: Dijkstra islands at 150 nodes (done)

**Already under 17 ms before this item's changes, on this machine.** README
method (key press to React commit plus style and layout, 120 steps, paint
excluded), five islands seeds at 150 nodes: dev before 9b 6.6-7.3 ms median
(p95 9.4-10.1); main `bd48036` 11.1-11.7. The README's 17.5 ms predates the
layout work; item 6 took the strips out of the canvas SVG (1,245 → 1,075
elements). Frames were never touched.

**Headroom, since the target is per machine:** at 2x CPU throttle dev was
16.6-17.3 ms (main 32-36), at 4x 42-44 (main 75-78). So on hardware half as
fast the islands case sits at the line.

**Two changes for that headroom, neither changing frames:**

- `65e0e66`: graph nodes and edges are memoised components on plain values,
  so a step reconciles only what changed. Proof of no visible change: the
  canvas's outerHTML hashed after each of 70 steps and at the end matches
  the previous build on all nine graph levels plus Dijkstra at 150 (islands
  and random), motion on and off: 22 runs x 71 steps identical. Islands at
  2x throttle: 15.7-16.0 ms.
- `df52279`: the explanation bar reserves two lines but missed its 1 px
  border, so a step that changed the line count resized the canvas by a
  pixel and re-laid out the whole drawing (the profile showed 4.3 ms of
  forced layout a step on Kruskal against 1.7 on Dijkstra). Now two lines
  fit exactly. Kruskal disconnected 19.4-19.7 → 11.3-13.3 ms, Prim
  disconnected 15.4-15.6 → 9.0-9.6, Kruskal dense ~15 → 10.8-11.3,
  topological sort wide ~15 → 10.2-10.3.

**Every graph preset at 150 nodes now** (41 presets on 9 levels, two rounds
in one long run, which reads 2-3 ms higher than a fresh process): medians
5.8-11.6 ms, p95 at most 17.5 ms. Kruskal disconnected was the one median
over target (17.1-19.7 ms) before `df52279`, and it was over on main too
(22.6). README and CONTRIBUTING (Deferred entry removed) updated.

**Profile of what's left, islands:** about 4 ms of script (React's task),
2 ms of style and layout, forced early by the code panel reading its scroll
box after each commit (moving it would not change the total). Paint and
about 3.8 ms of animation-frame work (the counters' count-up) fall outside
the README method.

### Ruling 3: the clearance check's scale and the strips panel (fixed, `73d0aa7`)

**How the check is scaled.** `clearanceOf()` works on the drawn geometry in
view units, not pixels: an edge must keep `EDGE_CLEARANCE_VIEW` = 2 units
beyond the rim of every node it does not join, with the node radius also in
view units (16 at up to 12 nodes, down to 6.5 past 100). Layout, preset
regeneration and the notice all use that one check. Moving the strips into
their own panel changed none of its inputs: renderers lay out exactly as
before and only crop the viewBox where the strips started (graphs: 516 −
46 × strips units tall, against the 520 view that held the strips). So every
verdict is identical to main's, for every graph.

**How that relates to the canvas.** On screen everything is the view times
one factor, pixels per view unit, so the margin is always 2/16 of a default
node's radius, whatever the size. In pixels the 2-unit margin is
2 × (px per unit). That is where the new panel could make the check more
lenient than before: if the canvas drew the same view smaller than main
did, a pair that passes would sit closer on screen than it could on main.

**Measured, and it did** (`getScreenCTM()` on the canvas drawing, every
graph level, production builds of main `bd48036` and dev, default layout):

| viewport | main | dev before the fix | dev now |
| --- | --- | --- | --- |
| 1100x600 | 0.638 | 0.572 (−10.4%) | 0.644 (+0.8%) |
| 1280x720 | 0.858 | 0.856 (−0.2%) | 0.864 (+0.8%) |
| 1366x650 (Dijkstra) | 0.723 | 0.672 (−7.0%) | 0.729 (+0.8%) |
| 1366x768 | 0.962 | 0.939 (−2.4%) | 0.969 (+0.8%) |
| 1366x768 (Dijkstra) | 0.950 | 0.925 (−2.6%) | 0.957 (+0.8%) |
| 1440x900, 1920x1080, 2560x1440 | width-bound | same | same (0.0%) |
| 800x1000 (stacked) | 0.504 | 0.792 | 0.792 (+57%) |
| 320x700 (stacked) | 0.065-0.165 | 0.312 | 0.312 (+89% to +377%) |

At 1366x768 the 2-unit margin was 1.88 px on dev against 1.92 px on main,
and at 1100x600, 1.14 px against 1.28 px: more lenient, which the ruling
doesn't allow. Three causes, all chrome: the strips panel drew at the
column's width (up to a pixel a unit) rather than the canvas's scale, so on
a short window the strips took more height than they had inside the view;
the status line wrapped to two lines (47 px against 27) once the layout
chips were in it; and the splitter's line and the strips wrapper's padding
took 5 px.

**The fix:** the strips panel is capped at the canvas's own scale
(`stripsScale()` in `panels.ts`) and centred under the drawing, as it sat
inside the view before. While the canvas takes what the strips leave, both
settle on (canvas + strips px) / (view + strips view) = T/516 for graphs,
which is never less than main's T/520. Where a CSS limit pins the canvas,
the cap is simply the canvas's scale. The horizontal splitter takes no
height (its line overlays the panel), the strips wrapper lost its bottom
padding, and the status line stays one line: hints that don't fit drop from
the end instead of wrapping.

**After the fix,** across 14 viewports from 960x600 to 2560x1440 plus the
two stacked ones, every graph level (and every tree, table and board level
checked: tree traversals, BST, A*, LCS, knapsack, KMP, segment tree, trie,
N-Queens, heapsort, quicksort) draws at 0.0% to +1.1% of main, larger when
stacked, and the strips never at a larger scale than the canvas. So the
check is now at least as strict on screen as it was on main, at every size
measured, and stricter by the 0.8% where the 520 → 516 difference shows.

**Tests (+3):** graph views plus their strips never exceed the old single
view, for 1, 2 and 3 strips; the page's resize loop, simulated over heights
150-1400 px, widths 300-2600 px and 1-3 strips, settles within three resizes
with the strips never above the canvas and the canvas never below main's
scale; uncoupled, the cap follows the canvas alone.

**What the viewer can still do:** drag the splitters to their limits. At
1366x768 with both at the limit the canvas is 538x225 and draws at 0.47-0.53
px a unit, about a 1 px margin. That is the viewer's choice of a smaller
drawing, the same as main at an 800 px window (0.50), and the margin is
still the same fraction of a node.

**Design choices:** strips centred under the drawing (before, inside the
view, they sat where the view's centring put them; left-aligned they would
now hang off one side of a narrower drawing); the cap as a CSS variable set
from a ResizeObserver, so stepping renders once; hints ordered play, step,
end of pass, speed, reset, so a short line keeps the ones that matter.

**Checked:** axe clean on every scene type (array, insertion, BFS,
Bellman-Ford, traversal, AVL, Dijkstra, LCS, LIS, A*, N-Queens, /about), both
themes, at 1366x768, 200% zoom and 320 px, no horizontal overflow, keyboard
walk reaching both splitters with no hidden stops. Screenshots of main and
dev side by side at 1366x768, 1100x600 and 1366x650 match apart from the
slightly larger graph.

### Ruling 1: insertion sort as a level (done)

`db2bb39`. Level 5, tier 1, in the arrays lane just before merge sort, so it
opens the run of sorts; the ticker op is "shift" (sliding larger values
right), a new word on the ticker. Registered, so Browse and the sitemap list
it with no other change. Race mode imports the same generator.

**Design choices:**

- **Place on the path:** before merge sort, not after heapsort: it is the
  simplest of the four and the one the others are usually taught against.
  Every later level moves down one; race mode is now level 34 (README
  updated; nothing in the code names a level number).
- **Browse order** is the catalog's, which was already not the path's
  (quick, merge, heap). Insertion sort goes after heapsort so the existing
  Browse order doesn't shift.
- **The generator now matches the other sorts:** phase "insert" on every
  frame of a pass (the explanation bar shows it as a chip, as it shows
  "partition" or "merge"), and the final frame on line 0 with phase "done"
  and a "Sorted. N comparisons and M writes, with no extra memory." summary,
  as quicksort, merge sort and heapsort end. Counters and the frame sequence
  are otherwise unchanged, so race totals (198 operations for 100 sorted)
  hold. Before this it was race-only and had no level, so no golden pinned
  it.
- **Presets:** the shared array presets: random, sorted, reversed, nearly
  sorted, few unique, organ pipe. Size slider up to 100 as before; typed
  input up to the shared 200.

**Tests (+4):** on the path before merge sort with "shift" and in the
sitemap; nearly sorted is close to linear (111-127 comparisons at n=100
over 20 seeds, against 2,400-2,900 for random; the test asserts under 4n and
a fifth of random); every frame of a pass is "insert" and the run ends like
the other sorts; 200 reversed, the largest typed input, is 40,399 frames
(cap 120,000).

**Worst case:** 200 reversed, 40,399 frames of 200 values each, the same
order as quicksort on 200 sorted with the last-element pivot.

**Checked in a browser:** axe clean on the level (random and nearly sorted),
Browse and race mode, both themes, 1366x768, 1x screenshots; the 150-press
repro is clean with motion on and off. The tab-walk count of stops without
a detected ring is 8, against 9 on quicksort (one fewer field): the probe's
usual figure, not a new gap.

**Docs:** README status (Phase 1 is 8 algorithms; its test count is now the
arrays folder, 150, since the old 133 couldn't be rebuilt from today's
files) and race level 34; CONTRIBUTING's race section no longer says
insertion sort is race-only.

### Hotfix: the step crash, for main (done)

Branch `hotfix/step-crash` from origin/main (`bd48036`), in a separate
worktree so dev was never touched. `git cherry-pick c4bcf4e f8b61cb` **applied
cleanly**: no conflicts, no edits, the same two files (`FrameAnnouncer.tsx`,
`useMotion.ts`). They became `7687831` and `c84bdfb`, both signed, with the
original author dates. On the branch: typecheck clean, suite 607/607 twice
(main's suite; dev has more), build clean. Pushed `origin/hotfix/step-crash`
only. origin/main is still `bd48036`, and the branch fast-forwards from it.

**The repro:** the production build served with vercel.json's headers, 150
ArrowRight presses as fast as Playwright sends them, at 1366x768, on six
levels, with motion on and with reduced motion. An error is any page error
or console error, excluding the two Vercel insights scripts, which are 404s
on a local server.

| | quicksort | LCS | edit distance | mergesort | Dijkstra | BST |
| --- | --- | --- | --- | --- | --- | --- |
| main, motion on | #185 at press 53 | 53 | 53 | 54 | clean | 53 |
| main, reduced motion | 54 | 53 | 54 | 53 | clean | 53 |
| hotfix, both | clean | clean | clean | clean | clean | clean |

React error #185 is the minified "Maximum update depth exceeded". Dijkstra
stays clean on main only because its default run is 30 frames, so stepping
stops before press 53.

### STOP after item 9 (end of the brief)

**Done this session:** 5a and items 6-9, plus two bug fixes found on the
way. Commits on dev, all signed, typecheck, suite twice and build clean at
each: `cc338d1` (brief into ROADMAP), `1e635c0` `a8a89fd` (5a), `c4bcf4e`
`f8b61cb` (update-depth fixes), `16659ff` `ad87df9` (item 6), `24a51a7`
(item 7), `4df227d` `0233237` (item 8), `8f29ba9` `741d3f7` (item 9), plus
the PROGRESS updates. Suite: 728 tests (657 at the last stop). No test is on
`it.fails`. No golden or fingerprint test changed. No dependency added.
main and Vercel untouched. Pushes went to dev at the milestones the owner
asked for ("do not push until a big chunk is done"): after 5a+6, after 7,
and after 8+9.

**Blocked:** nothing.

**Worth a second look before deploy, most important first:**

1. **Insertion sort was added** for race mode's one-click lesson, which the
   design names but the code didn't have (item 8). It's race-only and
   touches no existing generator. Keep it, make it a level, or drop the
   preset.
2. **`sitemap.test.ts` was restructured** because it assumed some level was
   still "soon" (item 8). The rule is now tested on a synthetic soon level;
   nothing is checked less, but it is an existing test that changed.
3. **The strips moved out of the canvas** into their own panel (item 6),
   to make them resizable and collapsible without changing any layout
   geometry. It's the biggest visual change of the run.
4. **Two crash fixes worth shipping to main on their own** (`c4bcf4e`,
   `f8b61cb`): stepping fast (about 50 quick key presses) threw "Maximum
   update depth exceeded" on most levels, and on more with reduced motion.
   Both are on main's code today.
5. Thin margins I chose on purpose: walls clear 3:1 by 0.04 (5a); the
   splitters' 24 px targets overlap 16 px of the canvas edge (6).

**Item 9's brief was cut off** after "Clearance notice also counts
overlapping". I built the existing backlog entry it matches (overlapping
nodes). If more items followed, they didn't arrive.

### Item 9: small backlog items (done)

Commits: `8f29ba9` (Bellman-Ford: jump to the end of a pass), `741d3f7`
(the clearance notice counts overlapping nodes).

- **End of pass.** Frames already carry their pass as `phase` ("pass 2 of
  6"), so the jump is generic. The control goes to the last frame of the
  current phase run, or, from a phase's last frame, to the end of the next
  one, so repeated presses walk the run pass by pass. It lands on the last
  edge a pass relaxes (the "pass k relaxed n edges" summary frame already
  belongs to the next pass's phase). A level opts in with `meta.phaseJump`
  (Bellman-Ford: "pass"); it's a metadata field and no frame changed. The
  control is an "end of pass" chip after Jump to end, and the shortcut is
  Shift+Right, listed in the status line. On other levels Shift+Right is
  still a step. Checked in the browser: frames 11, 22, 33, 44 of 45 on the
  default run; axe clean in both themes. 3 tests.
- **Overlapping nodes.** A node overlaps another when their circles
  overlap (centres closer than two radii). The notice keeps its edge
  sentence word for word and adds "2 nodes overlap each other in this
  layout." / "N nodes overlap other nodes in this layout." (without "in
  this layout" when it follows the edge sentence). It shows for typed and
  hand-placed graphs and, with the editor, after every edit. Presets can't
  trigger it (their check already rejects crowded nodes), and every
  level's default stays silent (tested). Removed from CONTRIBUTING's
  Deferred list. 2 tests, plus the 4 wording tests given the new field.

### Item 8: race mode (done)

Commits: `4df227d` (insertion sort, and one operation count for every
sort), `0233237` (race mode).

**The one call to look at: insertion sort is new.** The approved design
says "Quicksort on sorted versus insertion sort is one click" and also "No
generator changes", but there was no insertion sort anywhere in the code
(the path's sorts are quicksort, merge sort and heapsort). I read "no
generator changes" as "don't bend the existing generators to suit the
race", not as "no racer the design names". So I added
`algorithms/arrays/insertionSort.ts`, the CLRS shifting version, with its
own tests (reference sort, stability, counts, hygiene, determinism, input
contract). It serves the race only: it isn't registered, has no level and
isn't on Browse. No existing generator changed. If you'd rather it were a
level of its own, or not there at all, either is a small change.

**Counter check (first step of the brief):** every sorting generator counts
comparisons and writes the same way. `opCount.test.ts` holds quicksort (all
five pivot strategies), merge sort, heapsort and insertion sort to reference
implementations written apart from the levels, over sorted, reversed,
random and few-unique inputs at 1-60 elements. The shared definition: a
comparison tests an element against an element or a value; a write is one
store into the array or the aux row (a swap is two writes, copying k values
to aux is k). **All four already agreed; no counter was wrong.** The test
also checks that comparisons + writes never fall from one frame to the next,
which the race clock relies on.

**Design choices made inside the approved design:**

- **Route.** `/visualize/race-mode`, a page of its own. `levels.ts` now has
  `PAGE_LEVELS` (`race-mode`) next to "is registered" for `isOpen`, so the
  home path, the neighbours and the sitemap pick it up.
- **Racers.** Quicksort, merge sort, heapsort, insertion sort. Each side is
  built with its level's defaults plus the shared input, so quicksort pivots
  on the last element (its level's default), and that is what makes sorted
  input quadratic. Default race: quicksort against insertion sort on a fixed
  shuffle of 1-40.
- **Clock.** Operations at 40 per second at 1x, times the speed (the same
  0.25x-16x marks as the player). Each side shows its last frame whose
  comparisons + writes are at or below the clock. Step moves to the next
  (or previous) operation boundary on either side, so every step changes at
  least one lane. The scrubber is in operations. Keys as on every level:
  space, left/right, up/down for speed, R/Home, End.
- **Done.** A side whose total is reached holds its final frame and shows
  "done · N ops" in its lane header.
- **Lanes.** Two array renderers side by side with live comparisons, writes
  and ops, and each side's own explanation under it. Stacked below 900 px,
  where the page scrolls and the timeline sticks to the bottom of the view.
  Bars animate only on a single step.
- **Presets.** Random, sorted, reversed, nearly sorted, few unique (the
  array levels' own, without organ pipe), at the n slider's size (4-100),
  plus "Quicksort vs insertion sort, sorted". At n = 40 that is 78
  operations against 2,418; at 100, 198 against 15,048.
- **URL.** `a`, `b` and `input`, defaults left out. Over 100 elements, or an
  unknown id, the page says so in the established style.
- **Announcements.** A live region, written through a ref, says where the
  reader landed (step, scrub, stop, end), never during play.
- **Marquee.** No op added: race mode shows the sorts' own operations, and
  "race" isn't an operation.

**Checked:**

- Browser, both themes, 1366x768: axe clean at the start and at the end;
  the lesson chip, 16x play, End, step back; tab order header, setup,
  timeline; no page errors. axe clean and no horizontal overflow at 880,
  at 320 and at 200% zoom.
- Worst cases at 100 elements, one process: quicksort on sorted 16,042
  frames (59 ms, about 43 MB); on reversed, quicksort 11,042 and insertion
  sort 10,199 frames, about 64 MB together, under 40 ms to build. Within
  the ~150 MB limit.
- 9 race tests: defaults, caps and errors, presets, sides built from level
  defaults, the clock never shows a frame ahead of it, finished sides hold
  their sorted final frame, the lesson's totals, stepping boundary to
  boundary both ways.

**Changed an existing test (please look):** `sitemap.test.ts` asserted that
at least one level is still "soon" before checking that soon levels are
never listed. With race mode open there are none, by design. Rather than
drop the rule, `sitemapPaths()` now takes the levels and the open test as
optional parameters, and the test holds the rule on a synthetic soon level
as well as on the real path. Nothing it checked is checked less. The home
page likewise only mentions "soon" (legend and intro) while some level is.

### Item 7: interactive graph editor (done)

Commit: `24a51a7`.

**Design choices made inside the approved design:**

- **Entry.** An "edit graph" chip at the canvas's top-left corner, on graph
  scene levels only (A* has a board, not a graph). It sits over the canvas's
  padding; on a crowded layout it can cover the top-left corner of the
  drawing. In edit mode a toolbar row replaces it at the top of the canvas
  pane, and a status and hint row sits under the editor.
- **Mode machine.** Entering sends `invalidate` then `edit`, so it also works
  mid-build, and frames are discarded. The page freezes the params the run
  was built from, so nothing rebuilds while the graph changes. Done sends
  `commit`: a changed graph builds again (precompute, then ready); an
  unchanged one is ready at once, from frame 1. While editing, the playback
  keys are off, the transport is disabled (Play was never disabled before),
  and the explanation says the run was set aside.
- **Tools decide the gestures.** "Drag a node" can't mean both move and
  join, so: select/move drags a node and selects; add node puts one where it
  clicks; add edge drags from node to node, or clicks one and then the
  other; delete removes what it clicks. Double-click on an edge edits its
  weight in any tool; Delete removes the selection in any tool.
- **Keys.** Tab walks the nodes in id order, then the edges (DOM order:
  visible edges, then nodes, then the edges' focusable hit paths on top,
  trimmed at the rims). N adds a node at the free spot farthest from the
  others and focuses it. E on a node starts a join; Tab to the target and
  press Enter (or E). Escape cancels. Arrows move the focused node 8 view
  units (Shift: 32). Enter on an edge opens an inline number field over its
  midpoint: Enter or blur keeps it, Escape drops it. Delete or Backspace
  removes; focus moves to the neighbouring node. Ctrl+Z undoes; Ctrl+Y or
  Ctrl+Shift+Z redoes. Undo and redo are also toolbar chips. Focus is
  selection.
- **Snapshots and history.** Every edit returns a new `EditorGraph`
  (`src/core/graphEdit.ts`, pure, 18 tests). History keeps 200 steps. A
  drag is one step, committed on release.
- **Ids stay 0..n-1.** The edge-list format needs every id below the largest
  to exist, so deleting a node renumbers the nodes after it. The status line
  says so when it happens.
- **Weights.** New edges weigh 1 on a level whose default graph is weighted
  (Dijkstra, Prim, Kruskal, Bellman-Ford); elsewhere edges have no weight
  and the editor says weights aren't used there.
- **Directed toggle.** A "directed" chip in the toolbar, the same param as
  the form's select. Directed to undirected merges each two-way pair into
  one edge (the first drawn) and says how many merged.
- **URL and field.** Every committed edit writes the edge list and direction
  into the URL with `replaceState` (one history entry per session, not one
  per edit) and so into the form's field. Over the 4,000-character cap the
  page falls back to "custom graph - not shareable", as for typed graphs.
- **Positions.** They travel in a `pos` param (layout units, 4 decimals)
  that `paramsToSearch` never writes. The page keeps it next to the one URL
  it was made for. All nine graph levels' parse passes it to `buildGraph`,
  which uses it only with exactly one in-box point per node (otherwise the
  usual layout). A link, a reload or a new tab therefore shares topology
  only, and the editor's hint says "Positions you place stay in this tab: a
  link shares the edges only." A run from the input panel keeps the
  positions only while the edges and direction are unchanged.
- **Clearance notice.** While editing it measures the edited graph at the
  band of the level's strip rows, after every committed edit.
- **Refusals.** Nothing new: on Done the level's parse refuses as it does
  for any input (Tarjan undirected, Kruskal directed, checked in the
  browser with their established messages).

**Checked:**

- In Chrome, Dijkstra: N, E then Enter, weight entry, Shift+arrow, undo,
  redo, delete with renumbering, click to add, drag to join. The URL and the
  field followed every topology edit; the notice appeared after an edit
  that crowded a node, and was gone after a reload (positions not shared).
  Done rebuilt the run (26 frames).
- axe clean in edit mode in both themes on Tarjan, Kruskal and BFS.
  Keyboard walk: the toolbar, then nodes 0, 1, 2... in order. Screenshots
  in both themes.
- 150 nodes / 524 edges (Prim dense): an arrow-key move, with its URL
  write, takes 14.4 ms median, 20.8 ms worst.
- 18 model tests: edits, caps, renumbering, direction changes, undo/redo,
  immutability, params round trip, positions reaching a level's run, `pos`
  never in a URL, Kruskal's refusal on the edited graph.

**Narrower than it might sound:**

- There's no component test for the editor itself (no DOM environment in
  the suite); its UI was checked by the scripted browser walk above.
- A node within 16 px of the canvas's right or bottom edge sits under a
  splitter's hit area, so a press there starts a resize. Nodes are kept in
  the layout box, whose padding is usually wider than that, but on a narrow
  canvas the outermost nodes can be hard to grab with a pointer. The keys
  still reach them.
- Done from an unchanged graph starts the run from frame 1, not from where
  you left it: entering discards the frames, as specified.

### Item 6: resizable panels (done)

Commits: `16659ff` (strips drawn in their own panel), `ad87df9` (splitters),
plus two bug fixes found while testing it, `c4bcf4e` and `f8b61cb` (below).

**Design choices made inside the approved design** (all in CONTRIBUTING
"Layout"):

- **Strips.** The design puts the strips in "the bottom area (strips +
  explanation)", but every renderer drew them inside its own SVG. Moving
  them out by re-laying out the structure without them would have changed
  the graph band that `LAYOUT_ASPECT` and the clearance check depend on, and
  that would have been a stop. Instead, on the visualize page renderers
  get `stripsApart`: they lay out exactly as before and crop their viewBox
  6 units under the band, where the strips would have started 12 below.
  A shared `StripsPanel` draws the same rows, with the same motion, under
  the canvas. No position, band or clearance figure changes (tested: the
  crop sits between the band and the first row for every renderer and
  strip count). The hero and any other use of a renderer are unchanged.
  The strips panel is never drawn larger than 1:1, so a collapsed side
  panel doesn't blow the chips up past the drawing.
- **One rule for both splitters.** Each splitter's `aria-valuenow` is the
  canvas's share, `aria-controls` names the canvas plus the pane on the
  far side (when it is in the document), forwards (right or down) grows the
  canvas, and Enter collapses or restores the far pane. Beside: the side
  panel, which holds the code, call stack, counters and input (the design's
  "code panel" is that whole column, since collapsing only the code would
  give the canvas no width). Above: the strips. The explanation and notice
  never collapse. With strips hidden, the "above" splitter reports what it
  measures. Only a collapsed side panel, when wide, reports 100%.
- **Minimums.** Canvas 40% of the row width and 45% of the region height,
  as specified. Side panel 272 px; strips-and-explanation area 64 px (the
  explanation's two lines). Defaults are the old fixed sizes (21rem, and
  23rem from 1280 px), so an untouched page looks as before.
- **Limits live in CSS** (`min-w-[40%]`, `max-w-[60%]`, `min-h-[45%]`,
  `max-h-[55%]`). The code only turns keys and drags into sizes, so a window
  resize can never push the canvas under its minimum.
- **Moving a collapsed splitter** (keys or drag) opens its pane, starting
  from the canvas at its largest. Off-axis arrows on a focused splitter do
  nothing and are kept from the playback shortcuts; so are Home and End. The
  playback key handler now ignores keys a focused control already handled
  (`defaultPrevented`).
- **Drag.** Pointer capture, the size written to the element once per
  animation frame, React told on release. While held, `data-resizing`
  switches every transition off on the page.
- **Refit.** Every renderer draws in view units from its run bound into a
  fixed viewBox, so a resize is the SVG's own rescale: nothing re-lays out
  and no node moves.
- **Stacked (below 900 px).** The page scrolls (the level header with it,
  so 200% zoom keeps room for the canvas). Both splitters are horizontal and
  set the canvas height, between 45% of the window under the top bar and
  all of it. The default is `clamp(45%, 62vw, 100%)`. The beside splitter
  sits between the transport and the side panel. Before this, the stacked
  layout gave the canvas almost no height (a sliver at 880 px, nothing at
  200% zoom).
- **Visible controls.** Pointer users get chips in the status line: "side
  panel" and "strips" (pressed = shown; "strips" only on levels that have
  them) and "reset layout" (disabled when the layout is the default). The
  status line now shows at every width; the shortcut hints still hide below
  640 px.
- **Target and focus.** A 24 px hit area over the one-pixel line, 16 px on
  the canvas side (letterboxed space) and 8 px on the panel side. Focus and
  drag show a 3 px line and a grip in the focus colour; hover shows them in
  the edge colour.
- **Storage.** `treewidth.layout.v1`, read and written in try/catch. Each
  field is validated on its own and falls back to its default; a default
  layout removes the key. The /about note now lists theme and panel sizes.

**Checked:**

- Splitter behaviour in Chrome at 1366x768, 880x768 and 320x640: arrows,
  Shift+arrows, Home/End, Enter both ways, off-axis arrows (the frame
  doesn't move), drag, reload (sizes kept), double-click, reset, and a
  corrupt saved value (defaults, no error).
- axe (WCAG 2.0-2.2 A/AA plus best practice) clean in both themes at
  1366x768, at 200% zoom on 1366x768 (683x384 CSS px) and at 320x640, on
  every scene type: array (quicksort), tree (AVL), graph (Dijkstra), matrix
  (LCS), split (LIS), board with notes (A*), board with tree (N-Queens),
  plus /about. No horizontal overflow at any of them.
- Keyboard walk at 1366: both splitters take focus on every visualizer
  page; no focus stop is hidden.
- **Step time**, README method, same cases as items 4-5, baseline build
  (`c4bcf4e`) against this one, two rounds each: Prim dense 9.4 → 6.3-6.7
  ms median, Prim ties 8.9-9.1 → 6.6-7.0, Prim disconnected 11.7 → 7.7-7.9,
  Kruskal dense 9.6-10.4 → 8.4, Dijkstra random 9.0-9.1 → 6.0-6.2, Dijkstra
  islands 11.2-12.0 → 6.6-7.0. Every p95 is lower too. Arrays at 200:
  quicksort 4.9-5.4 → 4.8-5.2, heapsort 5.7-6.1 → 5.1-5.6 (noise). I
  haven't isolated why the graphs got faster; the canvas SVG lost about 150
  nodes to the strips panel.

**Bugs found and fixed on the way** (each its own commit):

- `c4bcf4e`: stepping fast (about 50 key presses without a pause) threw
  "Maximum update depth exceeded" on every level with enough frames
  (quicksort, LCS, edit distance; BFS and knapsack ran out of frames
  first). The frame announcer copied its text into state from an effect,
  a second render per step. It now writes the live region through a ref.
  Present on main too, so worth shipping.
- `f8b61cb`: the same pattern in the counters' count-up under reduced
  motion (LCS threw after 55 quick presses with reduced motion emulated).
  With motion off it now returns the value directly.
- There's no component test for either: the suite has no DOM environment,
  and adding one would be a dependency. They were checked in the browser by
  the same scripted key floods that reproduced them.

**Narrower than it might sound:**

- At 320 px the strips draw at about a third of their size, as they did
  inside the canvas before; readable only by zooming.
- Stacked, both splitters set the same quantity (the canvas height). That
  follows from "splitters become horizontal" with the canvas always the
  controlled pane, but it means two handles for one size.
- The 24 px hit area overlaps 16 px of the canvas edge and 8 px of the
  panel. A press there starts a drag instead of reaching what is under it.
  Nothing interactive sits in those strips today. The graph editor (item 7)
  will need its edge margin to stay clear of it.

### Item 5a: A* follow-ups (done)

Commits: `cc338d1` (the brief into ROADMAP), `1e635c0` (octile and the
overestimate preset), `a8a89fd` (walls).

- **Octile** joins the picker between Euclidean and zero: max(dr, dc) +
  (√2 - 1) min(dr, dc), the cost of the way across open ground. Tested
  optimal against the independent grid Dijkstra on every preset, sizes
  6/12/20, random walls over 5 seeds, both ways of moving. Also tested: it
  is at least Euclidean and at most Manhattan everywhere, exact on open
  ground with diagonals, and on the open field it never expands more
  squares than Euclidean.
- **"When the heuristic overestimates"** is the found map
  (`.....S/#...#./....../G...../##..##`) as a preset. Design choices: it
  sets heuristic = Manhattan and moves = 8 itself (a preset's params merge
  over the form), so one click shows it. It is one fixed 5 x 6 map and
  ignores the size slider. I didn't give it a `maxSize`, because the cap
  hint would then sit under the slider for every size above 6; the
  description says "on a fixed 5 × 6 map" instead. The description comes
  from tracing the run: Manhattan charges 2 for a √2 diagonal, so the
  squares on the true route show f = 8, while the search goes down the right
  edge and along row 3 at f = 7.4 and pops G there. The test runs the preset
  itself: 7.4 against a reference 6.2, the run's own "costs 7.4", and
  octile and Euclidean both get 6.2 on the same map.
- **Walls:** two new derived theme tokens next to `vizGrid` (not role
  colours, so the role palette and its tests are untouched).
  `vizWall` = halfway between the hairline and the muted text, moved by
  `withContrast` only as far as 3:1 against the ground (an empty square).
  `vizWallHatch` = one OKLCH step (0.05) further from the ground. The hatch
  is a 2-unit line every 6 view units at 45° (an SVG pattern, id from
  `useId`). Measured: Ember dark 3.08 (hatch 3.80), Ember light 3.04 (3.72),
  Brass dark 3.04 (3.75), Brass light 3.07 (3.76); the old dim-text walls
  were 9.2 / 8.7. Tests: both at least 3:1 in every preset and mode,
  quieter than dim text, chroma under 0.03.
- Screenshots at 1x, 1366x768, both themes: the A* default mid-run, the
  overestimate map's final frame, N-Queens and Sudoku (unchanged: no walls,
  no pattern emitted). axe clean on all of them in both themes.

**Narrower than it might sound:** the walls clear 3:1 by a thin margin
(3.04 at worst), by design: the fill moves only as far as 3:1 needs. The
contrast is between a wall and an empty square. A wall next to a square
with a role fill (visited, open) is not held to 3:1.

### STOP after item 5 (planned)

**Done this session:** items 1-5. Commits on dev, all signed, typecheck,
suite twice and build clean at each: `b4dff35` `9c64a7f` `4827d00` `b08d3ea`
(items 1-2, overnight), `aa253b5` `5fe2add` (item 3), `3e14b29` `36ff85d`
(item 4), `965d3a7` `b7100e7` `7a7ef55` (item 5), plus PROGRESS updates.
Suite: 657 tests. No test is on `it.fails`. No golden or fingerprint test
changed. No dependency added. main untouched.

**Blocked:** nothing. This is the planned stop.

**Decision needed:** whether to launch now that every algorithm level is live
(race mode is the one level still marked soon). Then item 6's design
proposal.

**Recommendation:** look at A*'s wall colour in the dark theme first (below).
It's the one visual call this session made that I'd want a second eye on.
Otherwise nothing here blocks a launch from the code side.

### Item 5: A* (done)

Commits: `965d3a7` (board scene: walls and notes), `b7100e7` (map format
and multi-line field), `7a7ef55` (A*).

- **Board scene:** two nullable snapshot fields. `walls` are fixed for the
  run and shared by reference. `notes` hold up to 3 lines of up to 8
  characters per square. N-Queens and Sudoku carry null for both and draw as
  before. Hygiene bars a piece or a note on a wall, and an over-long note.
- **Map field:** rows of S G # . in a multi-line textarea, held as one line
  joined with "/" in the param and the URL. Round-trip tests cover field to
  line, parse to format, and through the query string. "/" now stays literal
  in the query, like "," and ":"; "#" shows as `%23` (a raw one would start
  the fragment). Maps are capped at 9 x 20 so f, g and h fit every square.
  Checked in the browser: typing rows with Enter, Run, the URL
  (`map=S..%23/.%23../...G`), reload.
- **A*:** heap keyed on f = g + h with lazy stale skipping, goal tested on
  pop. Heuristics: Manhattan, Euclidean, zero (= Dijkstra). Diagonal toggle;
  a diagonal costs √2 and cannot cut a wall's corner (my choice; the spec
  didn't say). Ties leave the heap in push order. Marquee op: heuristic.
  Sitemap and README updated.
- **Correctness:** the path matches an independent grid Dijkstra on every
  preset at 6/12/20 columns (random walls over 5 seeds) for every admissible
  combination: zero and Euclidean both ways, Manhattan with 4 directions.
  With diagonals Manhattan is inadmissible; the run says so in its first and
  last frames. That warning is backed by a found map where it is really
  longer (7.4 against 6.2), kept as a test. Over 140 reachable preset maps it
  was never longer, so on the presets the warning is mostly theoretical.
- **Worst case** (9 x 20, no walls, zero heuristic, diagonals): 1,297
  frames, about 3 MB, 9 ms. Step time on 9 x 20 boards, README method:
  median 6.4-6.6 ms, p95 under 10.
- axe clean in both themes at 1366x768, mid-run and on the final frame, for
  the default map, random walls, the pocket and the sealed goal. Tab walk as
  on every page; screenshots checked in both themes.

**Narrower than it might sound / for the owner:**

- **Wall colour in the dark theme.** Walls use the dim text colour, a
  neutral token, so they clear the 3:1 non-text contrast without touching
  the role palette. In dark mode that makes them light grey, the brightest
  thing on the board. Readable and unambiguous, but heavier than I'd like. A
  dedicated wall token would be a palette-level change, so I left it for you.
- f, g and h are rounded to one decimal, so f can differ from g + h by 0.1 on
  screen (tested to within 0.1).
- The dashed path line on the final frame runs under the notes on path
  squares; they stay readable.
- The size slider means columns for A* (rows follow, 4 to 9). The field help
  says "up to 9 rows of 20" but the slider itself doesn't say columns.
- S and G move from the centre of their square to its top-right corner once
  the square gets a note, so the letter shifts when the search reaches it.

### Housekeeping this session

- `bce9d9c`, the CONTRIBUTING `SITE_ORIGIN` note, was committed by the owner
  during the overnight run; this run never touched Vercel or main.

### Item 4: Prim's MST (done)

Commits: `3e14b29` (Kruskal's presets, refusal and number format move to
`mst.ts`, a pure move: preset output hash identical), `36ff85d` (Prim).

- Lazy heap as in Dijkstra (same `MinHeap`, same queue strip). Key labels
  (the cheapest edge known from the tree, ∞ to start). MST edges become tree
  edges when their node is extracted. A spanning forest on disconnected
  input. Undirected only, refused with Kruskal's message. Marquee op:
  extract-min. Open on registration; sitemap updated (checked in the built
  sitemap.xml); README row updated.
- Shares Kruskal's four presets (textbook, ties, dense, disconnected) with
  its own descriptions. Total weight matches Kruskal's on every preset at
  4/6/12/40/150 (test).
- Tests (18): reference forest and Kruskal parity; the same total from every
  start node; every join takes the lightest edge across the cut, checked from
  the frame's own visited set; the heap strip stays a heap; stale pops on
  dense input, only for nodes already in the tree; negative weights; the
  refusal; frame hygiene, determinism, input contract; the clearance sweep.
- **Worst case** (150 nodes, the 600-edge cap): 1,538 frames, about 25 MB
  heap delta (no forced gc, so an upper-ish estimate), 40 ms to build.
  Dijkstra on the same graph: 1,455 frames, about 22.5 MB.
- **Step time at 150**, README method, this machine: Prim dense median
  9.7 ms (p95 11.9), ties 9.4 (12.3), disconnected 11.8 (17.3); Kruskal
  dense 10.9 (14.7); Dijkstra random 9.0 (11.6), islands 11.6 (14.4). All
  medians under the 17 ms target.
- axe clean in both themes at 1366x768 on the Prim page and on its directed
  refusal. Screenshots in both themes looked right.
- Tab walk: every stop takes focus in order. The stops without an outline
  are the range sliders and form fields, which use the site's existing
  focus styling. The same pattern is on Kruskal and Dijkstra; Prim adds one
  field (start node).
- The two console errors on every page are the Vercel analytics scripts,
  which the local server doesn't serve.

### Item 3: Kruskal's dense preset (done)

Commits: `aa253b5` (notice copy to "do not", backlog entry), `5fe2add` (dense
preset).

- Dense at density x2.5, "about three and a half edges per node", per the
  ruling. Over the 20 sweep seeds at 150 nodes: 524 edges, 72% rejected,
  749-1,343 frames, 6-9 ms to build. Regeneration averages 1.20 tries
  (worst 3) at 150 and 1.00 at 6/12/40; no seed falls back.
- The Kruskal sweep passes at every size. **No test in the suite is on
  `it.fails`** (counted: 0).
- The notice copy now reads "... nodes they do not connect to in this
  layout." The overlapping-nodes follow-up is in CONTRIBUTING's Deferred
  list.

### STOP at item 3: Kruskal's dense preset can't pass the sweep as defined

**Done:** items 1 (`9c64a7f`, `4827d00`) and 2 (`b08d3ea`), plus the vitest
worker cap (`b4dff35`). Suite 618/618 twice, typecheck and build clean at
every commit; all commits signed and pushed to dev. main untouched.

**Blocked:** item 3, "restore Kruskal's dense preset, passing the multi-seed
sweep." The preset as saved last session:

```ts
{
  id: 'dense',
  label: 'Dense',
  build: (size, rng) => finish(connected(0, size, Math.min(MAX_GRAPH_EDGES - size, size * 3), rng, () => randomInt(rng, 1, 20)), size, rng),
  description: 'about four edges per node, so most edges end up rejected: by the time they come up, their ends are already joined.',
}
```

At 150 nodes it is ~599 edges, at the 600-edge cap. With regeneration it
still fails the sweep: seed 5 at 150 uses up all 5 tries and keeps a graph
with 2 edge/node pairs (the check and the renderer agree on 2). Sizes 6, 12
and 40 pass. Single-layout failure rates over 60 fresh seeds:

| Dense variant | One layout fails | All 5 tries fail (p^5) | 20-seed sweep |
| --- | --- | --- | --- |
| x3 as saved, 150 nodes | 65% | ~12% | fails (seed 5) |
| x2.5, 150 nodes (~525 edges) | 15% | ~0.01% | passes |
| x2, 150 nodes (~450 edges) | 0 of 60 | ~0 | passes |
| x3 capped at 120 nodes | 37% at 130 | under 1% | passes |
| x3 capped at 110 nodes | 8% at 110 (32% at 100) | ~0.3% or less | passes |

So "restore it as defined" and "pass the sweep" conflict. Passing anyway
would need one of: a different preset, more than 5 tries, or layout work.
More tries and layout changes are both stop conditions of their own.

**Decision needed:** how the dense preset may differ from the saved one.

1. **Density x2.5 at every size (recommended).** "About three and a half
   edges per node." 150 stays available like every other preset; about 72%
   of edges are rejected at 150 (x3: about 75%), so the lesson is the same.
   A user lands on a fallback graph about 1 time in 10,000.
2. Density x2 ("about three edges per node"): no failures seen, about 67%
   rejected at 150. Safest, slightly weaker lesson.
3. Keep x3 and cap the preset at 110 or 120 nodes, with a cap reason like the
   ring's. Keeps "about four" but adds a second capped preset, and the
   failure rate is noisy around 100-130.
4. Keep x3 at 150 and accept that ~12% of dense@150 graphs fall back with the
   notice. The sweep then fails, so this needs a ruling on the sweep, which
   I can't make.

On a choice of 1-3, item 3 is a one-commit change: the preset, its
description, the sweep and Kruskal tests run as they are.

### Item 2: clearance notice under the canvas (done)

Commit: `b08d3ea`.

- `ClearanceNotice` (src/components) shows one line under the canvas, above
  the explanation: "N edges pass close to nodes they don't connect to in this
  layout." For one edge: "1 edge passes close to a node it doesn't connect
  to" (one node) or "... to nodes it doesn't connect to" (several).
- It shows for any graph run that has them: typed in the field, opened from a
  link, or a preset that used up its 5 tries. It counts with the renderer's
  own `clearanceOf()` on the drawn geometry, once per run.
- Accessibility: a `role="status"` paragraph that stays mounted and is empty,
  with no height, when there is nothing to say, so a new graph's notice is
  announced. Not focusable.
- Checked at 1366x768, 1x, dark and light: axe clean (WCAG 2.0-2.2 A/AA plus
  best practice) on BFS and Dijkstra with typed graphs that trigger it, the
  BFS default and quicksort. A 40-stop tab walk never lands on it; applying a
  clear graph in place empties it. Screenshots looked right in both themes:
  small, aligned with the explanation bar's inset.
- Tests: wording for 0, 1 and many edges; a typed BFS grid graph gives the
  expected sentence from the level's real first frame; every graph level's
  default run is silent.

**Narrower than it might sound / for the owner:**

- It reports edges only. Two nodes laid on top of each other in a typed graph
  get no notice. The spec named only edges, so I kept to it.
- The sentence uses "don't", the owner's wording. It is the first contraction
  in the UI copy, which otherwise says "does not". Left as specified.

### Item 1: preset regeneration (done)

Commits: `9c64a7f` (regeneration), `4827d00` (layout memo).

- Every graph preset in every level goes through `regenerating()`. After a
  preset builds a graph, `layoutViolations()` lays it out and counts edges
  within the clearance of a node they don't join, plus crowded node pairs. If
  it counts any, the preset builds again, up to 5 graphs, and keeps the one
  with the fewest violations.
- "Next seed" is implemented as drawing on from the same seeded stream. The
  first graph uses the rng exactly as before, so a preset that was clear
  builds the same graph from the same seed. The Union-Find golden
  fingerprints are untouched, and no golden or test was edited to pass.
- BFS and DFS sweep tests are off `it.fails`; no sweep test is on it now.
- **Tries over the sweep** (8 levels x every preset x 6/12/40/150 x 20
  seeds = 2,880 builds): average 1.001, worst 2. Retried: random@150, one
  seed, in BFS, DFS and Union-Find (the same graph). No build used up all
  5 tries.
- **Added build time.** With the memo (`4827d00`), applying a preset at 150
  nodes costs one layout plus a 2-3 ms check. Medians over 20 seeds
  (build + parse vs one layout): random 94.0 vs 90.7 ms, tree 52.1 vs 50.5,
  islands 55.8 vs 53.4. A retried seed pays one layout per graph tried:
  random worst 235.7 ms. Without the memo, the regeneration commit alone
  added a median 47.6 ms at 150 (p95 89.5, worst 191.7).
- **Layout itself is unchanged.** Layouts are byte-identical to `b4dff35` on
  the 20 random@150 sweep graphs. Timed in one process, old and new layout
  medians were within noise of each other (65-82 ms vs 80-85 ms across three
  rounds). On this machine, random@150 measures 80-90 ms median, against the
  62 ms recorded last session. That's the machine, not the code: the old file
  times the same here.
- Suite time: 28 s, then 54 s with regeneration, 32 s with the memo.

**Narrower than it might sound:**

- The check measures at the smallest scale any graph level draws (893 view
  units, two strip rows), not at each level's own scale. So Union-Find (one
  strip row, 968) retried a random@150 graph that was already clear as drawn
  there. Harmless (it gets a different, also clear graph), but it's a retry
  the canvas didn't need.
- Regeneration is checked, not proven: the sweep's 20 seeds pass, but a seed
  outside them can use up its tries and fall back to the fewest-violations
  graph. Item 2's notice covers that case on the canvas.
- My first version of the check widened every two-way chord by the bow's
  peak, as the repair pass does. That flagged Tarjan's ring@150 on 19 of 20
  seeds, though the renderer measured them as clear. It shipped measuring
  each two-way edge along its drawn curve instead (Tarjan: no retries). A
  test holds the check to never being more lenient than the renderer, at
  both band heights, on crowded undirected and directed graphs.

### Before item 1: suite flaked on a clean tree

At `bd48036`, with no changes, `vitest run` failed 1-2 tests per run, not the
same ones each time: `bellman-ford: frames > holds every structural invariant
on every preset` and `tarjan: outlines on the canvas > never draws an outline
around another component's node`. Both timed out at vitest's 5 s default
(5.0-5.6 s); alone, the Bellman-Ford one takes 1.4 s. The cause is CPU
contention: one worker per logical core (12 here) running the clearance sweeps
side by side.

Fix: `maxWorkers: 4` in the vitest config. No test, timeout or threshold
changed. Measured on this machine: 12 workers 36-37 s with failures; 6 workers
34 s, all 607 pass; 4 workers 28 s, all 607 pass.
