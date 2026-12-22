# Treewidth

Learn data structures and algorithms by watching them run.

The name comes from treewidth, a measure in graph theory of how close a graph
is to being a tree.

Frame-by-frame visualizations of data structures and algorithms. Every run is
precomputed, so you can scrub it like video: step backwards as cheaply as
forwards, jump to any point, and watch the live operation counters rewind with
you.

Built as a study tool, not a demo reel — the code panel, the call stack, the
invariant bands and the comparison/swap counters are all synced to the same
frame.

## Status

| Phase | Scope | State |
| --- | --- | --- |
| 1 | Arrays: insertion sort, quicksort, mergesort, heapsort, binary search, two pointers, sliding window, Kadane | **Complete** — 8 algorithms, 150 tests |
| 2 | Trees: BST, AVL, red-black, heap, trie, traversals | **Complete** — 6 algorithms, 88 tests |
| 3 | Graphs: BFS, DFS, Dijkstra, Union-Find, Tarjan SCC, topological sort, Bellman-Ford, Kruskal, Prim, A* | **Complete** — 10 algorithms, 149 tests, and a graph editor on every graph level |
| 4 | DP tables (LIS, LCS, edit distance, 0/1 knapsack), KMP, segment tree, Fenwick tree, N-Queens, Sudoku | **Complete** — 9 algorithms, 104 tests |
| Race | Race mode (level 34): two sorts on one input, on a clock of comparisons plus writes | **Complete** — quicksort, merge sort, heapsort and insertion sort |

## Quick start

Requires Node.js 20.19+ (or 22.12+) and npm.

```bash
npm install
npm run dev        # http://localhost:5173
```

Other scripts:

```bash
npm run typecheck  # tsc --noEmit, strict, no `any`
npm test           # vitest, algorithm generators only
npm run test:watch
npm run build      # typecheck + production bundle into dist/
npm run preview    # serve the production build locally
npm run listings   # compile and run the code panel's Java, Python and C++ (needs their toolchains)
```

## Screenshots

![Quicksort, mid-partition: the regions below and above the pivot, and the unexamined rest](docs/screenshots/arrays.png)

![An AVL tree about to rotate left at 20, with the code, call stack and counters on the same frame](docs/screenshots/trees.png)

![Dijkstra's algorithm skipping a stale entry, with the priority queue under the graph](docs/screenshots/graphs.png)

![A segment tree range query, answered from three whole ranges](docs/screenshots/advanced.png)

## Keyboard

| Key | Action |
| --- | --- |
| `space` | play / pause |
| `left` / `right` | step one frame |
| `up` / `down` | double / halve speed |
| `Home` / `End` | first / last frame |
| `R` | reset to the first frame |

Shortcuts are ignored while a text field has focus, and `space` on a focused
button presses that button.

## Pacing

The slow part of a frame is the sentence under the canvas, not the animation,
so 1x is a *reading* pace rather than a watching pace. Each frame is charged its
own dwell — a base cost plus a per-word increment, clamped to 0.4s–2.2s — which
means a frame that just advances a pointer goes by quickly while one that
explains an invariant holds long enough to actually read. The speed slider
divides that dwell across a logarithmic 0.25x–16x range: 0.25x picks a single
step apart, 1x reads, and past roughly 4x the commentary stops being legible and
it becomes a visuals-only view of the structure moving.

That ceiling exists because big runs are long — a 200-element quicksort is
~5,200 frames, two hours at 1x but under eight minutes at 16x. The scrub bar and
`End` cover the rest. Keep explanation strings tight, since verbose ones now
cost playback time. Tuning constants live in `src/playback/dwell.ts`.

## Architecture

Algorithm logic and rendering never touch each other.

```
src/
  core/            frame contract, algorithm registration, counters
    types.ts       Frame, snapshots, highlights, counters
    define.ts      defineAlgorithm(), type erasure, frame ceiling
    scene.ts       ArrayScene: backing store + automatic counters
    treeScene.ts   TreeScene: node table + rotations + counters
    graphScene.ts  GraphScene: topology by reference + mutable state
    graphInput.ts  edge-list language, presets, URL cap
    graphLayout.ts force-directed / ring / lattice positions, once per run
    matrixScene.ts MatrixScene: DP tables, dependency arrows, traceback
    splitScene.ts  SplitScene: several table panes in one frame
    gridScene.ts   GridScene: boards, boxes, givens, pencil marks, search tree
    levels.ts      the learning path: order, tiers, which levels are open
    registry.ts    id -> algorithm
  algorithms/      one file per algorithm, pure generators
  playback/        PlaybackProvider: the single cursor into a run
    mode.ts        the idle / precomputing / paused / playing / editing machine
  renderers/       one renderer per structure family, frame in -> SVG out
  components/      player, code panel, counters, call stack, input
  pages/           home (the path), browse, about and visualize
  seo/             sitemap.xml, generated at build time from levels.ts
  theme/           chrome colour presets; the active one is baked in at build
scripts/           og image, favicons and third-party licences (npm run og,
                   npm run favicons, npm run licenses)
```

Three rules hold the design together:

1. **A frame is the complete visual state**, never a delta. That is what makes
   backward stepping O(1) and scrubbing exact.
2. **Generators are pure.** Same params in, same frames out — including
   "random" inputs, which are seeded and written into the URL.
3. **Renderers are dumb.** They receive one frame and draw it. They cannot
   reach playback state or algorithm internals.

Adding an algorithm is one generator plus one line in
`src/algorithms/index.ts`. See [CONTRIBUTING.md](CONTRIBUTING.md).

## URL state

The query string is the run. `/visualize/quicksort?input=5,3,8,1&pivot=median3`
reproduces exactly that run, back/forward buttons replay your history, and
**Copy link** in the header hands you a bookmark. Only non-default values are
written, so links stay short.

Graphs travel as a compact edge list, `g=0-1,0-2,1-3:5,7` (`a-b`, `a-b:weight`,
a lone id for an isolated node), which is also exactly what the Edges field
shows. A query string longer than 4,000 characters is not written to the URL:
the run still plays, the header says **custom graph - not shareable**, and Copy
link is disabled rather than handing out a link that would not reproduce it.

## Performance notes

- Frames are materialised once, up front, capped at 120k per run.
- Consecutive frames that do not mutate the array share one frozen snapshot, so
  a 5,000-frame run over 200 elements allocates a few hundred arrays.
- The render loop is `requestAnimationFrame` with a time accumulator — never
  `setInterval`. At high speed one animation frame advances several algorithm
  frames instead of queueing up.
- Bars are keyed by a stable element id, so a swap is one CSS transform
  transition rather than a re-layout.
- Graph topology (nodes, positions, edges) is held by reference and shared by
  every frame of a run; a frame carries only what changed - visited set,
  labels, tree edges, queue contents - each frozen and reused until it moves.
  Layout runs once at parse time.
- Targets: 200 elements for sorting, ~150 nodes for graphs, and a step that
  fits a 60 Hz animation frame (~17 ms). Measured in headless Chrome as the
  time from a step key press to React's commit plus the browser's style and
  layout recalculation, over 120 steps, paint excluded (waiting for paint
  would round every step up to a whole frame). On every preset of every graph
  level at 150 nodes (41 presets, 600-1,500 SVG elements) the median step is
  5.8-11.6 ms and the 95th percentile at most 17.5 ms; Dijkstra on the islands
  preset, once the slowest at 17.5 ms, is 6.4-7.5 ms measured on its own.

## Known limitations

- **Red-black delete is not implemented.** Only insertion (with the CLRS
  three-case fixup) is visualized. Deletion has six fixup cases and warrants a
  dedicated screen rather than a footnote to insert. The operations parser
  rejects `delete` for this algorithm explicitly (`"delete" is not supported by
  this algorithm.`) instead of silently ignoring it, so a URL that asks for one
  fails loudly.
- **No graph editor yet.** Graphs come from presets and the edge-list field.
  The playback mode machine already has the `editing` state and the rule that
  any structural change discards the run, so the editor lands without a
  rewrite; nothing in the UI enters that state today.
- **The Sudoku solver knows two deductions.** It places naked and hidden
  singles, then guesses the square with the fewest candidates. Techniques
  such as pointing pairs or X-wings would shrink the search on the hardest
  puzzles; they are left out so every frame stays a single, explainable step.
  Boards are 9x9 or 4x4.
- **Very large custom graphs are not shareable.** Past 4,000 characters of
  query string the run lives only in the current tab (see URL state above).

## Deploying

Static build, no backend:

```bash
npm run build   # -> dist/
```

Deep links are real paths (`/visualize/quicksort`), so the host must serve
`index.html` for unknown paths. Netlify, Vercel and Cloudflare Pages do this
with one rule. On GitHub Pages, copy `dist/index.html` to `dist/404.html` after
building, and set `base` in `vite.config.ts` to `/<repo-name>/`.

`vercel.json` also sends the security headers, including a Content-Security-Policy
of plain `'self'`. It holds only because `index.html` has no inline script or
style; keep it that way.

## Licence

MIT; see [LICENSE](LICENSE). The fonts are under the SIL Open Font License
1.1, with each `OFL.txt` beside its font in `public/fonts/`. After changing
`dependencies`, run `npm run licenses` to regenerate
`public/THIRD_PARTY_LICENSES.txt`, and commit it.
