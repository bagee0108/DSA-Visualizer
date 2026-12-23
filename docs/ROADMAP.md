# Roadmap

The working plan for the graph path and what follows it. Progress against it,
with commit hashes and measured numbers, is in [PROGRESS.md](PROGRESS.md);
future sessions resume from these two files. All of CONTRIBUTING applies.

## Progress log

`docs/PROGRESS.md` is updated and pushed after every item and every stop:
what shipped, commit hashes, the numbers measured, anything deferred, and any
guarantee that turned out narrower than first reported. A stop report is
written into PROGRESS.md, committed and pushed to dev before stopping.

## Autonomy rules

Continue to the next item when the current one meets its acceptance criteria
and passes the self-review checklist: commit, push dev, update PROGRESS.md,
move on.

Stop when any of these happen:

- An item marked [DESIGN STOP] reaches its design proposal.
- Anything would push or merge to main, or touch Vercel settings, environment
  variables or domains. Production is always the owner's call.
- A dependency would be added.
- The role palette, the ring rules, a layout invariant or any existing
  guarantee would change.
- A test can't pass without weakening it, loosening a threshold, shrinking
  coverage, changing what a golden/fingerprint test hashes, or adding
  `it.fails`. Report instead.
- A perf target regresses (150-node graphs, 200-element sorts, step time per
  the README method), or precompute memory exceeds ~150 MB.
- The spec is ambiguous or two rules conflict.
- Anything would rewrite history.
- GPG signing fails. Never commit unsigned.

A stop report says what's done, what's blocked, the exact decision needed,
and a recommendation.

## Standing rules

Generators pure, frames immutable after yield, topology by reference, run
bound for layout, no decorative canvas motion, roles by meaning. Strict TS, no
`any`. Typecheck, suite (twice) and build at every commit. Real timestamps,
signed, no co-author lines. One commit per logical change. Never park work
outside the tree. Push dev only; never push main.

## Self-review checklist (every item)

- New generators: reference-implementation test, frame hygiene, sane frame
  counts, worst-case size and memory stated.
- New graph presets: multi-seed clearance and node-spacing tests pass.
- New page or scene type: axe in both themes, keyboard walk, screenshot at 1x
  in both themes at 1366x768.
- Levels: flipped to available in levels.ts, marquee op added, sitemap
  updated, directed/undirected refusal in the established pattern.
- Explanations: honest wording, no claims the visualization doesn't show.
- A guarantee that turns out narrower than reported is said so in PROGRESS.md.

## The plan

1. **Layout step 4: preset regeneration.** After generating a preset graph and
   laying it out, if clearance fails, regenerate with the next seed, up to 5
   tries; if all fail, use the fewest-violations attempt and show the notice
   from step 5. Report tries (average and worst) and added build time. BFS and
   DFS sweep tests come off `it.fails`.
2. **Layout step 5: notice for user-entered graphs** (edge-list field and
   shared URLs), shown under the canvas: "N edges pass close to nodes they
   don't connect to in this layout." Small, not a modal, screen-reader
   readable.
3. **Layout step 6: restore Kruskal's dense preset**, passing the multi-seed
   sweep. Confirm no sweep test is still on `it.fails`.
4. **Prim's MST.** Dijkstra's lazy heap and PQ strip, cheapest-key labels, MST
   as tree edges, spanning forest on disconnected input, undirected only.
   Total weight matches Kruskal's on every shared preset. Marquee op:
   extract-min.
5. **A\*** on the board scene. Walls, small f/g/h per cell, a multi-line map
   field (`S G # .`) serialised to the one-line URL form (round-trip test), a
   heuristic picker (Manhattan, Euclidean, zero = Dijkstra), a diagonal
   toggle. Path length matches a reference; with an admissible heuristic it's
   optimal. Marquee op: heuristic.
   **After item 5, STOP.** Every level on the path is live; launching is the
   owner's decision.
### Owner brief, 2026-10-20 (evening): 5a, then 6-9

Same rules as above, with one change: items 6-8 are no longer design stops.
Their designs below are pre-approved; build them directly and stop only to
deviate from them or on another stop condition. Every design choice made
while building goes in PROGRESS.md. Never touch main or Vercel. The brief
said to push dev after every item; the owner then said not to push until a
big chunk is done, so commits stay local and dev is pushed at milestones
(5a with 6, then 7, then 8 with 9).

5a. **Item 5 follow-ups** (one commit each).
   - Octile distance in the heuristic picker (admissible with diagonals,
     tighter than Euclidean). The found map where Manhattan with diagonals
     returns 7.4 against a shortest 6.2 becomes a visible preset, "When the
     heuristic overestimates", with a description of why. Tests: octile is
     optimal on every preset; the preset reproduces 7.4 vs 6.2.
   - Walls are part of the map, not algorithm state: board styling, not a
     palette change. A structural neutral a few steps above the board
     background with a subtle diagonal hatch; at least 3:1 non-text contrast
     against empty squares in both themes; 1x screenshots. N-Queens and
     Sudoku unchanged.
6. **Resizable panels** (pre-approved).
   - Hand-rolled, no library (a library would be a dependency stop).
   - Splitters between canvas and code panel, and between canvas and the
     bottom area (strips + explanation). The canvas never collapses: at least
     40% of the width and 45% of the height. Code panel and strips are
     collapsible. A "reset layout" control.
   - Each splitter: focusable, `role="separator"`, `aria-orientation`,
     `aria-valuenow/min/max` as percentages, `aria-controls`. Arrows 16 px,
     Shift+arrow 64 px, Home/End to min/max, Enter collapses or restores.
     Visible focus, 24x24 minimum hit area, double-click resets that
     splitter.
   - The canvas refits from the RUN BOUND on resize, throttled to animation
     frames, with no transitions on nodes.
   - Sizes saved per viewer in localStorage under a namespaced key, in
     try/catch, falling back to defaults. The /about privacy note says so.
   - Below ~900 px wide, panels stack and splitters turn horizontal. Verify
     200% zoom at 1366x768 and reflow at 320 CSS px.
   - Re-run axe and a keyboard walk on every visualizer scene type.
7. **Interactive graph editor** (pre-approved).
   - Graph scene levels only (not the A* board). Entering edit mode pauses
     and discards frames through the existing mode machine; leaving
     re-precomputes.
   - Toolbar: select/move, add node, add edge, delete; the directed toggle as
     it is. Pointer: click empty space adds a node; drag node to node (or
     click one, then the other) adds an edge; double-click an edge edits its
     weight inline; Delete removes the selection.
   - Keyboard for everything: Tab through nodes in id order; N adds a node at
     a free spot; E then pick a target to connect; arrows move the selected
     node; Enter on a selected edge edits its weight; Delete removes.
   - Undo/redo (Ctrl+Z / Ctrl+Y) over immutable graph snapshots.
   - Every edit rewrites the edge-list field and the URL; the clearance
     notice updates after each edit. Hand-placed positions are not shared
     through URLs (topology only), and a hint says so. Same caps: 150 nodes,
     600 edges.
   - Level-specific refusals (directed-only and so on) apply on leaving edit
     mode, with the established messages.
8. **Race mode** (pre-approved).
   - Clocked on operations: comparisons + array writes. Each tick advances N
     operations by speed; each side shows its last frame at or before its op
     count. First verify every sorting generator counts these consistently;
     a wrong counter is a bug, fixed with a test and noted in PROGRESS.
   - One timeline: scrub, step and speed act on the shared op clock. A side
     that finishes holds its final frame, marked done with its total.
   - Two ArrayScenes side by side with live op counters; stacked below
     ~900 px.
   - Presets: random, sorted, reversed, nearly sorted, few unique. Quicksort
     on sorted against insertion sort is one click. Cap 100 elements.
   - URL: both algorithm ids plus the shared input. Level 33 on the path.
   - No generator changes.
9. **Small backlog items** (one commit each).
   - Bellman-Ford: a "jump to end of pass" control, with a keyboard
     shortcut, so long runs are studyable.
   - The clearance notice also counts overlapping nodes (the brief was cut
     off here: "Clearance notice also counts overlapping"; read as the
     backlog entry for overlapping nodes in typed graphs).

### Owner brief, 2026-10-20 (after the item 9 stop): hotfix, then 1, 3, 9b, 10

Same rules. Order: the hotfix, ruling 1, ruling 3, 9b, 10. Push dev after
each. After item 10, stop and write a full summary in PROGRESS.md. Rulings
on the item 9 stop report are recorded in PROGRESS.md.

- **Hotfix** (ruling 4). Branch `hotfix/step-crash` from origin/main
  (`bd48036`), cherry-pick `c4bcf4e` and `f8b61cb`. Typecheck, suite and
  build there; reproduce the 150-key-press test before and after. Push the
  hotfix branch only. Don't touch main; the owner fast-forwards it.
- **Insertion sort as a full level** (ruling 1): code panel, explanation,
  presets including nearly sorted, marquee op, sitemap, in the sorting lane
  next to the others. Race mode keeps using the same generator.
- **Strips panel and the clearance scale** (ruling 3): confirm in PROGRESS
  how the clearance check's scale relates to the new canvas size, with
  numbers. Stricter than needed is fine; more lenient is not.
- **9b. Dijkstra islands at 150 nodes:** median step time under 17 ms
  without changing frames, if possible; otherwise report why.
- **10. Step-anchor refactor** (prep for Java, Python, C++):
  - Frames reference a named step id instead of a JS line number; the JS code
    panel maps step id to line. Zero visible change.
  - Golden and fingerprint tests are pre-authorised to change ONLY for this
    field, provided a test proves that mapping every frame's step id through
    the JS map reproduces its old line number exactly, for every preset of
    every level. Any other golden change is still a stop.
  - A test that every step id a generator emits exists in the map.
  - No other languages yet.

### Owner brief, 2026-12-22: Parts A to D, unattended

Work through Parts A to D in order without waiting: the owner is asleep.
CONTRIBUTING and the standing rules above apply, except where this brief says
otherwise.

**Ground rules**

- Never touch main, Vercel settings, environment variables or domains. Never
  rewrite history.
- No new dependencies in any part.
- One signed commit per logical change. If GPG signing fails, stop and leave
  the changes uncommitted. Never commit unsigned.
- After each item, run the typecheck, the suite and the build.
- Never weaken a test, threshold or golden to get a pass, apart from the
  timeout approved in A1.
- If an item needs the owner's decision or can't be fixed properly, revert
  only that item's changes, write the question in PROGRESS.md, and continue
  with the next item that doesn't depend on it.
- Update PROGRESS.md after every item, so a new session can resume if this
  one is cut off.

**Part A: cleanup (on dev)**

1. Flaky test: in `src/algorithms/codeLines.test.ts`, the quicksort "every
   step a frame or call names is in the JS code's map" case hits vitest's 5 s
   default on a 2-core machine. A longer timeout is approved for this file's
   tests only. Don't reduce cases or change assertions.
2. Space key: in `src/playback/PlaybackProvider.tsx`, Space on a focused
   button (Step forward, Copy link, theme toggle) toggles playback instead of
   pressing the button. Skip the Space shortcut when the event target is
   inside a button or other control that uses Space. Keep it working
   everywhere else, and keep the arrow keys as they are. Check in a real
   browser, and check race mode for the same bug.
3. Complexity text:
   - quicksort: space says O(log n), but this version recurses on both sides,
     so the worst case is O(n). Show both.
   - mergesort: "The only O(n log n) guarantee in this phase" is wrong, since
     heapsort has one too. Reword it.
   - binarySearch: "A miss costs the same as a hit" contradicts the O(1) best
     case. Say that a hit can stop early, and check the exact bound for a miss
     against the code.
   - Then check the other levels' notes against their code. List anything
     else found in PROGRESS.md; don't change it.
4. README: docs/phase-1.gif to phase-4.gif don't exist. Replace them with real
   screenshots of the running app, or remove the section if they can't be
   captured.
5. Duplicate edges: "0-1:4,0-1:9" silently keeps the first weight. When a
   repeated edge has a different weight, return a clear parse error naming
   both. Exact duplicates can still be ignored. In undirected graphs, 0-1 and
   1-0 are the same edge. Add tests.
6. Progress stars: hide the "not started" stars and the home page legend entry
   until progress exists. Keep the component; Part C uses it.
7. Run `npm audit fix` without --force. Only the lockfile should change.
   Report what remains.

Push dev when Part A is done. Don't push anything else to dev after that, so
the owner can release it as it stands.

**Part B: Java, Python and C++ (branch `feat/languages`, from dev after Part A)**

1. Build the language picker in the code panel: JavaScript (default), Java,
   Python, C++. Match the existing UI. It must be keyboard accessible and work
   at 375 px. Remember the choice in localStorage under a namespaced key, in
   try/catch, and update the /about privacy note. Don't put it in the URL.
2. Add all three languages to binary search as the sample level: one listing
   and one step-to-line map each. Compare it with the JS version step by step.
   The picker and sample are approved in advance if every check below passes.
3. Then do the remaining levels that have a code panel. Agents may split them
   by family: arrays, trees, graphs, dynamic programming, backtracking and
   strings. Agents only write listings, maps and tests in their own family's
   files. The lead reviews and commits their work, one commit per family.
4. Rules for listings: idiomatic in each language, the same algorithm and step
   order as the JS listing, and no generator changes. If a language needs a
   new step id, skip that listing and note it.
5. Tests: every step a level emits maps to a real line in every listing.
   Existing JS line traces must not change.
6. Compile and run every listing on sample inputs against the expected
   results, using whichever toolchains are already installed. Don't install
   any. Say in PROGRESS.md which languages were run and which were only read
   through.
7. Measure the bundle size before and after. If it grows noticeably, load the
   listings on demand.

Push `feat/languages` when done. Don't merge it.

**Part C: quizzes (branch `feat/quizzes`, from `feat/languages`)**

1. Format: five questions per level, multiple choice with four options and one
   correct answer. Mix "what happens next" questions built from real frames
   with concept and complexity questions. Show a short explanation after each
   answer.
2. Stars: 1 for 3 correct, 2 for 4 correct, 3 for 5 correct. Keep the best
   result. Retakes are unlimited.
3. Store results only in this browser's localStorage, in try/catch, with a
   "clear progress" control. Update the /about privacy note. Levels stay
   unlocked whatever the score.
4. Bring back the stars and legend from A6, showing real progress.
5. Build the quiz UI and binary search first, check them with axe in both
   themes, by keyboard and at 375 px, then do the other levels by family.
6. Answers to frame-based questions must be computed from the generator, not
   typed by hand. Test that every question has exactly one correct option.
   List the hand-written questions in PROGRESS.md for review.

Push `feat/quizzes` when done. Don't merge it.

**Part D: proposals only, no code (on `feat/quizzes`)**

1. `docs/REDESIGN.md`: a brief the owner can take into Figma. Cover the
   screens and states to design, current problems (including graph labels and
   the queue strip being too small to read on phones), constraints that must
   survive (role colours, contrast, keyboard use), and three distinct
   directions described in words.
2. `docs/ACCOUNTS.md`: compare two or three backend options for accounts and a
   leaderboard. Cover cost, dependencies, privacy, security, abuse and
   cheating, and moving local progress into an account. Recommend one, and
   list the decisions the owner needs to make.

Commit and push these on `feat/quizzes`.

**Finish:** stop with a short report: what's done in each part, commits and
branches, test results, skipped items, questions, anything that couldn't be
verified, and whether main can still fast-forward to dev. Don't start anything
else. The owner handles all merges and releases.

**Not yet:** building the redesign or accounts. Each comes later with its own
brief.

### Owner brief, 2026-12-22 (after Parts A to D): nine fixes

On `feat/quizzes`. The ground rules of the brief above hold: signed commits, no
new dependencies, never touch main or Vercel, never rewrite history. Don't
upgrade Vitest, and don't start the redesign or accounts. Typecheck, suite and
build after each item. Then update PROGRESS.md, push `feat/quizzes`, and stop
with a short report, including whether main can fast-forward to it.

1. Fix the four JS line maps that point one line too low (merge sort, Kadane,
   sliding window, two pointers). Re-recording the line traces is approved for
   those four levels only; every other trace stays identical.
2. Rename the "JavaScript" language option to "TypeScript" everywhere users see
   it. Saved language choices keep working.
3. Quiz fixes.
   - A*: the code never reopens a square, so "never more than the true cost"
     isn't enough. Question, answer and explanation say h must be consistent: it
     never drops by more than the cost of the step. Check that every wrong
     option is still wrong. Fix the same claim in the level's notes.
   - Topological sort: the Kahn's question is about a version with a plain
     queue, which is O(V + E). Explain that this level picks the smallest ready
     id by scanning, which makes it O(V^2 + E).
4. Knapsack: don't say "Nothing fits" when items fit but are worth 0.
5. BST: count height the same way in every message.
6. Fenwick: in range queries, show clearly which cells are added and which are
   subtracted, not by colour alone.
7. Fix the ten complexity claims listed under A3 in PROGRESS.md. Text only, not
   the algorithms.
8. Slow tests: `topoSort.test.ts` "holds every structural invariant on every
   preset, by both methods" also hits the 5 s timeout on a 2-core machine. A 30 s
   default testTimeout is approved for the whole suite. No assertion or case
   changes.
9. Fix the label-content-name-mismatch warning on the home page level links.

### Owner brief, 2026-12-23: Predict mode

On a new branch, `feat/predict`, from origin/dev. The ground rules of the last
brief hold: signed commits, no new dependencies, never touch main, dev or
Vercel. Built in the current visual style; the redesign is not started.

1. Add Predict between Watch and Quiz in the level header, at
   `/visualize/<id>/predict`.
2. The run pauses at up to 6 key moments and asks what happens next. The learner
   answers on the drawing itself. Every answer is computed from the generator's
   frames, never by hand.
3. Start with Dijkstra: "Which node does Dijkstra settle next?" Every unsettled
   node can be picked. The queue is hidden until they answer. Moments where two
   nodes tie or nothing reachable is left are skipped.
4. After an answer, say right or not yet, explain why using the real distances,
   and show the queue. Offer "Try again" and "Keep going", and "Show me", which
   doesn't count as right.
5. End with how many were right on the first try. No stars, nothing saved.
6. It works by keyboard and screen reader, with 44 px targets at 375 px, and
   never relies on colour alone.
7. If Dijkstra passes every check, add BFS, Prim, binary search and quicksort.
   Predict shows only on levels that have it.
8. Test that every question has exactly one right answer on every preset, at
   several sizes and seeds.

Typecheck, suite and build after each item. Check in a real browser at 375 and
1366 px in both themes. Update PROGRESS.md, push `feat/predict`, and stop with a
short report. Don't merge.
