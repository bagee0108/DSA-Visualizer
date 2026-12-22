/** Kadane's algorithm in Java, Python and C++; the JavaScript is in ../kadane.ts. */

import { listing, type LevelListings } from '../../../listings/listing';

const java = listing(
  `
record Run(int sum, int from, int to) {}

static Run kadane(int[] a) {
  int best = a[0];                       // best sum found anywhere
  int current = a[0];                    // best sum of a run ending at i
  int start = 0;                         // where that run began
  int bestFrom = 0;
  int bestTo = 0;

  for (int i = 1; i < a.length; i++) {
    if (current + a[i] >= a[i]) {        // equivalently: current >= 0
      current = current + a[i];          // extending still pays
    } else {
      current = a[i];                    // the prefix was dead weight
      start = i;
    }

    if (current > best) {                // new global maximum
      best = current;
      bestFrom = start;
      bestTo = i;
    }
  }

  return new Run(best, bestFrom, bestTo);
}`,
  {
    enter: 'static Run kadane',
    initBest: 'int best = a[0]',
    initCurrent: 'int current = a[0]',
    loop: 'for (int i',
    test: 'if (current + a[i]',
    extend: 'current = current + a[i]',
    restart: 'current = a[i]',
    moveStart: 'start = i;',
    testBest: 'if (current > best)',
    updateBest: 'best = current',
    ret: 'return new Run',
  },
);

const python = listing(
  `
def kadane(a: list[int]) -> tuple[int, int, int]:
    best = a[0]                    # best sum found anywhere
    current = a[0]                 # best sum of a run ending at i
    start = 0                      # where that run began
    best_from = 0
    best_to = 0

    for i in range(1, len(a)):
        if current + a[i] >= a[i]:     # equivalently: current >= 0
            current = current + a[i]   # extending still pays
        else:
            current = a[i]             # the prefix was dead weight
            start = i

        if current > best:             # new global maximum
            best = current
            best_from = start
            best_to = i

    return best, best_from, best_to    # sum, from, to`,
  {
    enter: 'def kadane',
    initBest: 'best = a[0]',
    initCurrent: 'current = a[0]',
    loop: 'for i in',
    test: 'if current + a[i]',
    extend: 'current = current + a[i]',
    restart: 'current = a[i]',
    moveStart: 'start = i',
    testBest: 'if current > best',
    updateBest: 'best = current',
    ret: 'return best',
  },
);

const cpp = listing(
  `
struct Run { int sum, from, to; };

Run kadane(const std::vector<int>& a) {
  int best = a[0];                       // best sum found anywhere
  int current = a[0];                    // best sum of a run ending at i
  int start = 0;                         // where that run began
  int bestFrom = 0;
  int bestTo = 0;

  for (int i = 1; i < std::ssize(a); i++) {
    if (current + a[i] >= a[i]) {        // equivalently: current >= 0
      current = current + a[i];          // extending still pays
    } else {
      current = a[i];                    // the prefix was dead weight
      start = i;
    }

    if (current > best) {                // new global maximum
      best = current;
      bestFrom = start;
      bestTo = i;
    }
  }

  return {best, bestFrom, bestTo};
}`,
  {
    enter: 'Run kadane',
    initBest: 'int best = a[0]',
    initCurrent: 'int current = a[0]',
    loop: 'for (int i',
    test: 'if (current + a[i]',
    extend: 'current = current + a[i]',
    restart: 'current = a[i]',
    moveStart: 'start = i;',
    testBest: 'if (current > best)',
    updateBest: 'best = current',
    ret: 'return {best',
  },
);

export const listings: LevelListings = { java, python, cpp };
