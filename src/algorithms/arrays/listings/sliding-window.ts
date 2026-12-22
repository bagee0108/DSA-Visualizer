/** Sliding window in Java, Python and C++; the JavaScript is in ../slidingWindow.ts. */

import { listing, type LevelListings } from '../../../listings/listing';

const java = listing(
  `
static int longestAtMost(int[] a, int limit) {
  int best = 0;
  int sum = 0;
  int left = 0;

  for (int right = 0; right < a.length; right++) {
    sum += a[right];                     // grow the window to the right

    while (sum > limit) {                // too heavy: shrink from the left
      sum -= a[left];
      left++;
    }

    best = Math.max(best, right - left + 1);
  }

  return best;                           // left never moves backwards
}`,
  {
    enter: 'static int longestAtMost',
    initBest: 'int best = 0',
    initLeft: 'int left = 0',
    loop: 'for (int right',
    grow: 'sum += a[right]',
    checkHeavy: 'while',
    shrink: 'sum -= a[left]',
    advanceLeft: 'left++',
    record: 'best = Math.max',
    ret: 'return best',
  },
);

const python = listing(
  `
def longest_at_most(a: list[int], limit: int) -> int:
    best = 0
    total = 0
    left = 0

    for right in range(len(a)):
        total += a[right]      # grow the window to the right

        while total > limit:   # too heavy: shrink from the left
            total -= a[left]
            left += 1

        best = max(best, right - left + 1)

    return best                # left never moves backwards`,
  {
    enter: 'def longest_at_most',
    initBest: 'best = 0',
    initLeft: 'left = 0',
    loop: 'for right in',
    grow: 'total += a[right]',
    checkHeavy: 'while',
    shrink: 'total -= a[left]',
    advanceLeft: 'left += 1',
    record: 'best = max',
    ret: 'return best',
  },
);

const cpp = listing(
  `
int longestAtMost(const std::vector<int>& a, int limit) {
  int best = 0;
  int sum = 0;
  int left = 0;

  for (int right = 0; right < std::ssize(a); right++) {
    sum += a[right];                     // grow the window to the right

    while (sum > limit) {                // too heavy: shrink from the left
      sum -= a[left];
      left++;
    }

    best = std::max(best, right - left + 1);
  }

  return best;                           // left never moves backwards
}`,
  {
    enter: 'int longestAtMost',
    initBest: 'int best = 0',
    initLeft: 'int left = 0',
    loop: 'for (int right',
    grow: 'sum += a[right]',
    checkHeavy: 'while',
    shrink: 'sum -= a[left]',
    advanceLeft: 'left++',
    record: 'best = std::max',
    ret: 'return best',
  },
);

export const listings: LevelListings = { java, python, cpp };
