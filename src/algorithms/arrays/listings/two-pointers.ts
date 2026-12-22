/** Two pointers in Java, Python and C++; the JavaScript is in ../twoPointers.ts. */

import { listing, type LevelListings } from '../../../listings/listing';

const java = listing(
  `
static int[] twoSum(int[] a, int target) {
  int l = 0;
  int r = a.length - 1;

  while (l < r) {
    int sum = a[l] + a[r];

    if (sum == target) return new int[] {l, r};   // found a pair
    if (sum < target) l++;                        // too small: raise the low end
    else              r--;                        // too big: lower the high end
  }

  return null;                                    // no pair sums to target
}`,
  {
    enter: 'static int[] twoSum',
    initL: 'int l = 0',
    initR: 'int r =',
    loop: 'while',
    sum: 'int sum =',
    checkEqual: 'sum == target',
    advanceL: 'l++',
    retreatR: 'r--',
    notFound: 'return null',
  },
);

const python = listing(
  `
def two_sum(a: list[int], target: int) -> tuple[int, int] | None:
    l = 0
    r = len(a) - 1

    while l < r:
        total = a[l] + a[r]

        if total == target:
            return l, r        # found a pair
        if total < target:
            l += 1             # too small: raise the low end
        else:
            r -= 1             # too big: lower the high end

    return None                # no pair sums to target`,
  {
    enter: 'def two_sum',
    initL: 'l = 0',
    initR: 'r = len(a)',
    loop: 'while',
    sum: 'total = a[l]',
    checkEqual: 'return l, r',
    advanceL: 'l += 1',
    retreatR: 'r -= 1',
    notFound: 'return None',
  },
);

const cpp = listing(
  `
std::optional<std::pair<int, int>> twoSum(const std::vector<int>& a, int target) {
  int l = 0;
  int r = static_cast<int>(a.size()) - 1;

  while (l < r) {
    int sum = a[l] + a[r];

    if (sum == target) return std::pair{l, r};   // found a pair
    if (sum < target) l++;                       // too small: raise the low end
    else              r--;                       // too big: lower the high end
  }

  return std::nullopt;                           // no pair sums to target
}`,
  {
    enter: 'twoSum(',
    initL: 'int l = 0',
    initR: 'int r =',
    loop: 'while',
    sum: 'int sum =',
    checkEqual: 'sum == target',
    advanceL: 'l++',
    retreatR: 'r--',
    notFound: 'return std::nullopt',
  },
);

export const listings: LevelListings = { java, python, cpp };
