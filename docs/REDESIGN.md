# Redesign: a brief for Figma

A proposal. Nothing here is built, and nothing in the app changes until the
owner picks a direction. It lists what has to be drawn, what is wrong today
with numbers, what must survive, and three directions that differ in more than
their skin.

## 1. What to draw

Draw every screen at 375, 768, 1366 and 1920 px wide, in dark (the primary
theme) and light.

| screen | states to draw |
| --- | --- |
| **Home** (`/`) | hero with a run playing; hero paused; reduced motion (a still). The path: nothing earned; some stars; everything earned; a level marked "soon"; as a winding line (wide) and as a list (narrow). Legend with and without stars. Clear progress: idle and asking. |
| **Browse** (`/browse`) | all levels; filtered; a filter with no matches. |
| **Level** (`/visualize/<id>`) | idle on frame 1; playing; paused mid-run; finished; building a long run (progress bar); input that does not parse; a run too long for a link ("not shareable"); side panel collapsed; strips collapsed; code in each language, loading, and "no code in this language". |
| **Level, by structure** | bars and letter tiles (quicksort, KMP); tree, with and without strips (AVL, traversals); graph with weights, labels and two strips (Dijkstra); dense graph (150 nodes); table with arrows (LCS); two stacked tables (knapsack); board with a search tree (N-Queens); Sudoku; grid with walls (A*). |
| **Graph editor** (on graph levels) | select; add a node; join two nodes; edit a weight; delete; empty graph; touch and mouse. |
| **Race mode** (`/visualize/race-mode`) | before the start; running; one side finished; both finished. |
| **Quiz** (`/visualize/<id>/quiz`) | loading; failed to load; a question with a frame; one without; an option chosen; answered right; answered wrong; result with 0, 1, 2 and 3 stars; result below the best so far. |
| **About**, **Not found**, **No such level** | as they are. |

Every control needs rest, hover, press, focus, disabled and, where it toggles,
selected. Two places are reserved and empty today: a profile in the header and
a leaderboard link in the nav. Show where they would go, on a separate frame.

## 2. What is wrong today

Text heights were measured in Chromium on the `feat/languages` build, as the
CSS font size times the drawing's scale, ten frames into each default run.

1. **Canvas text is unreadable on a phone.** Every canvas is one drawing scaled
   to fit its box, text included:

   | viewport | node and cell text | small labels (weights, distances) | strip text (queue, stack) |
   | --- | --- | --- | --- |
   | 375 x 800 | 4.0 to 5.1 px | 3.3 to 3.7 px | 3.1 to 4.0 px |
   | 768 x 1024 | 8.4 to 10.6 px | 6.8 to 7.6 px | 6.5 to 8.4 px |
   | 1366 x 768 | 10.6 to 13.4 px | 8.7 to 9.7 px | 8.1 to 10.6 px |
   | 1920 x 1080 | 17.0 to 21.6 px | 13.9 to 15.4 px | 8.5 to 11.0 px |

   Graph labels and the queue strip are the worst: on Dijkstra at 375 px the
   distances, the weights and the queue, which *are* the algorithm, cannot be
   read. Even at 1366 px the small labels are under 10 px.
2. **The phone wastes the room it has.** Dijkstra at 375 px puts a wide, short
   drawing in a 375 x 340 box, so it is limited by width and leaves the top
   and bottom empty.
3. **The code is off-screen on a phone.** The panes stack and the page runs to
   about 1,700 to 2,060 px in an 800 px window, so nobody sees the picture and
   the highlighted line together, which is the point of the product.
4. **The header costs four lines on a phone** when the name is long
   ("Dijkstra's algorithm"), 121 px before the canvas starts.
5. **The code panel is short on a laptop.** At 1366 x 768 it shows about 12
   lines, and comments run past its edge.
6. **Everything has the same weight.** Eight panels with the same hairlines and
   the same small labels: a first-time reader has no sign that canvas,
   sentence and code are what to look at, and the counters and input are not.
7. **Controls are small for a thumb.** Speed marks, chips and small buttons are
   24 px high. That meets the WCAG 2.2 minimum (24) and is well short of the
   44 px that is comfortable.
8. **The body text is 13 px** with labels at 11 px. It suits a dense tool on a
   laptop and is small for reading on a phone.

## 3. What must survive

**Role colours.** Eight roles carry the meaning in every canvas, and their
colours were tuned to stay apart under colour-vision deficiency. A direction
may not change, reuse or decorate with them.

| role | dark | light |
| --- | --- | --- |
| comparing | `#fbbf24` | `#f59e0b` |
| swapped (dashed ring) | `#f76f83` | `#f43f5e` |
| pivot (solid ring) | `#8c87f2` | `#8b5cf6` |
| sorted | `#44dfab` | `#10b981` |
| active | `#38bdf8` | `#0ea5e9` |
| candidate | `#31d6ea` | `#06b6d4` |
| visited | `#5f65f6` | `#5f6fac` |
| excluded | `#334155` | `#cbd5e1` |

- Colour is never the only sign: the rings on `pivot` and `swapped` stay.
- The chrome has greys and one accent. The accent never enters a canvas and
  keeps a CIEDE2000 distance of at least 12 from every role, also under
  simulated deuteranopia and protanopia. That rules out green, blue and violet;
  red-orange (today's Ember) and dark ochre pass.

**Contrast.** Text and accent text 4.5:1, focus rings and indicator marks 3:1,
in both themes. Text on a role colour takes whichever of two inks contrasts
more. Tests hold all of these.

**Keyboard and screen readers.**
- Space, arrows, Shift+Right, R and the panel splitters keep working, and keys
  pressed on a control belong to that control.
- One focus ring everywhere, never removed. Focus order follows reading order.
- The sentence for each frame is real text and is announced; the canvas is
  never the only place something is said.
- Everything drawn for a pointer has a keyboard way to do it, the graph editor
  included.

**Behaviour.**
- A link reproduces a run exactly.
- Nodes hold still within a run: nothing re-lays out between two frames.
- Every movement means something the algorithm did. Reduced motion gives a
  complete page with none.
- Nothing empty is drawn: no placeholder stars, no link to an unbuilt page.
- Up to 1,000 frames and 150 nodes stay smooth, so no blur, shadow or glow per
  node.
- No new dependency, no font from another host, no inline script or style (the
  Content-Security-Policy forbids them).

## 4. Three directions

Each fixes the phone, because that is the worst problem, and each does it in a
different way.

### A. The workbench

Today's terminal identity, finished. The canvas fills the window edge to edge;
the other panels become drawers that sit on its edges and remember whether they
are open. Hierarchy comes from size: the sentence for the current step grows to
about 20 px and sits directly under the drawing like a subtitle, code is second,
and counters, call stack and input are one tabbed drawer.

*Phone:* the canvas keeps the top half and a bottom sheet holds Code, Stack,
Counters and Input as tabs, with the transport fixed at the bottom. Canvas text
has a floor of 11 px: below it the drawing no longer shrinks, and is panned,
following the active element by itself.

*Looks like:* charcoal, one orange, Martian Mono headings, hairlines.

*For:* the least change to what people know, and to the code. Panels, tokens
and most components stay. *Against:* the least new. Panning can hide the part
of the picture that explains the step.

### B. The annotated page

A page from a very good textbook that happens to move. One reading column: the
drawing, then the sentence, then the code, in a book face at a book size, with
notes in the margin. Steps are lines of a story as well as frames: the
sentences already passed stay readable above the current one, and pressing one
goes back to it.

*Phone:* the natural shape of the design. The drawing sticks to the top, the
sentence and three lines of code around the current one follow, and the rest
scrolls. Each structure gets a second, tall layout for narrow screens: a
graph's nodes placed for a portrait box, bars that turn into rows, strips drawn
as HTML text and not as part of the picture.

*Looks like:* warm paper in light, ink in dark, a serif for sentences,
monospace only for code and values. Light would be drawn first.

*For:* the clearest for a beginner, and the best for reading and screen
readers, since the story is text. *Against:* less seen at once on a big screen,
which experienced readers will miss. The second set of layouts is the largest
piece of work of the three, and each needs the fit and clearance tests again.
It replaces the reading font.

### C. The stage

One thing at a time, full screen, like a presentation. The drawing takes
everything. The sentence is a caption over the lower edge, and the transport is
a thin line that wakes on movement or focus. Code is a second *scene*, not a
panel: one key flips between picture and code, and wide screens may pin them
side by side. A level becomes a sequence: watch, then try your own input, then
the quiz.

*Phone:* swipe or tap to step, large targets at the thumb. Turning the phone
gives the canvas the whole screen. Labels move off the drawing where they
would be too small: tap a node, or let the active one speak, and its distance,
parent and state appear in a card at a readable size.

*Looks like:* near-black, large type, almost no chrome. The role colours are
the only colour on the screen.

*For:* the most striking, the best on a projector in a classroom, and it leads
naturally into the quiz. *Against:* it hides code, stack and counters from
people who came for them. Controls that fade must not fade for the keyboard,
for touch or for a screen reader, which needs care. Details behind a tap are
details some people never find.

### Side by side

| | A. Workbench | B. Annotated page | C. Stage |
| --- | --- | --- | --- |
| best for | people who know some of it | beginners, reading | classrooms, phones |
| on a phone | pan a readable drawing | a second, tall layout | labels in a card |
| picture and code together | yes | yes, a few lines of code | wide screens only |
| work, roughly | smallest | largest | middle |
| main risk | feels unchanged | many layouts to test | hidden information |

**Suggestion:** draw A and B first, at 375 px, with Dijkstra ten frames in. It
is the hardest screen, and it will settle most of the argument. B's idea of
drawing the strips as HTML text is worth taking whichever direction wins: it
fixes the queue on phones by itself.

## 5. What the owner decides

1. Which direction, or which parts of which.
2. Whether phones are a main target or only have to work.
3. Whether the terminal identity and the three fonts stay.
4. The smallest canvas text to allow (11 px is proposed), and whether panning
   or a second layout is the way to keep to it.
5. Whether dark stays the primary theme.
