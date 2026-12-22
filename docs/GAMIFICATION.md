# Gamification: where it plugs in

Quizzes and stars exist; accounts, XP and a leaderboard do not. This note says
where each one attaches, so the work that adds them changes what fills a slot
rather than the layout around it. The options for accounts and a leaderboard
are compared in ACCOUNTS.md.

A star is earned in a level's quiz: three of five right is one star, four is
two, five is three. The best result counts, and retakes are unlimited. What
earns XP is still undecided.

## The rule the current UI follows

Every slot stays out of sight until it has something true to show. A level
whose quiz was never finished has no stars, not three empty ones. Pages
that do not exist get no link, not a disabled one. Keep that rule: an empty
slot is better than a number that is not real.

## Levels are the unit

`src/core/levels.ts` is the spine. Every algorithm is a `Level` with an `id`,
a route position (`number`), a `lane` and a `tier`. Progress, XP and quiz
results should all be keyed by **level id**, never by number: the order is
provisional, and numbers shift when it changes.

A level is open exactly when its id is registered (`isOpen`). Progress belongs
in a separate store, not in `levels.ts`, so that file stays a pure description
of the route.

## Where each piece attaches

| what | where it goes | today |
| --- | --- | --- |
| Stars per level | `ProgressStars` in `src/components/level.tsx`, on route stops and in the level header, with an entry in the home page legend. | Drawn for levels with a result, from `src/progress/progress.ts`. The legend entry, the total and "Clear progress" under the path appear with the first result. |
| Progress along the path | `Route` in `src/components/Route.tsx`. `layout()` already computes `along`, each stop's distance from level 1, and `routePath()` draws any prefix of the route. | The orange line marks *open* levels. Progress would be a second path over it, drawn to the last level completed, and it can reuse the reveal keyframes. |
| XP total | The profile slot in the app header (`src/App.tsx`, the empty `w-32` box). | Empty on purpose. |
| Quiz mode | The Watch / Quiz switch in the level header (`ModeSwitch` in `src/pages/VisualizePage.tsx`). | Two links in the chip style. The quiz is a page of its own, `/visualize/<id>/quiz`, so Back returns to the run. |
| Quiz answers | Radio buttons in `src/pages/QuizPage.tsx`, `Button` `primary` to check. | Radios rather than chips: one answer of four is what they are for, with their keyboard behaviour. |
| Leaderboard | A third link in the main nav, after Browse. | No link. Add it in the same change as the page. |

### Quiz state is not playback state

The playback mode machine (`src/playback/mode.ts`) describes frames and the
clock: idle, precomputing, paused, playing, editing. A quiz is a different
concern: whether the learner is watching or answering, and what they answered.
It has its own state on its own page, which draws single frames and never plays
them. If a quiz ever drives playback, it goes through the existing events, so
the machine and its tests stay as they are.

## Accounts and the leaderboard need a backend

The app is a static single-page app on Vercel: no server, no database, no
sign-in. Everything it shows is computed in the browser, and a URL reproduces
a run exactly.

- **Progress for one person on one device** lives in browser storage without
  changing that. It does not follow anyone to another device, and it is lost
  when site data is cleared.
- **Accounts** need authentication and a server-side store, which the app does
  not have.
- **A leaderboard** needs all of that, plus a reason to trust the numbers.
  Scores computed in the browser can be edited before they are sent, so a fair
  board means the server checks results, for example by re-running the seeded
  generator for the submitted answers.

Adding a backend is a deliberate break from the current architecture. It
brings hosting, auth, data retention and abuse handling, and it should be
decided on its own, not slipped in with a UI change. Until then, the profile
slot and the leaderboard's place in the nav stay empty.
