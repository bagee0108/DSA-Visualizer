/** Binary search in Java, Python and C++; the JavaScript is in ../binarySearch.ts. */

import { listing, type LevelListings } from '../../../listings/listing';

const java = listing(
  `
static int binarySearch(int[] a, int target) {
  int lo = 0;
  int hi = a.length - 1;

  while (lo <= hi) {
    int mid = lo + (hi - lo) / 2;        // lo + hi could overflow; this cannot

    if (a[mid] == target) return mid;    // found it
    if (a[mid] < target) lo = mid + 1;   // target must be in the right half
    else                 hi = mid - 1;   // target must be in the left half
  }

  return -1;                             // not present
}`,
  {
    enter: 'static int binarySearch',
    initLo: 'int lo = 0',
    initHi: 'int hi =',
    loop: 'while',
    mid: 'int mid =',
    checkEqual: 'return mid',
    goRight: 'lo = mid + 1',
    goLeft: 'hi = mid - 1',
    notFound: 'return -1',
  },
);

const python = listing(
  `
def binary_search(a: list[int], target: int) -> int:
    lo = 0
    hi = len(a) - 1

    while lo <= hi:
        mid = (lo + hi) // 2   # Python's ints cannot overflow

        if a[mid] == target:
            return mid         # found it
        if a[mid] < target:
            lo = mid + 1       # target must be in the right half
        else:
            hi = mid - 1       # target must be in the left half

    return -1                  # not present`,
  {
    enter: 'def binary_search',
    initLo: 'lo = 0',
    initHi: 'hi = len(a)',
    loop: 'while',
    mid: 'mid = (lo',
    checkEqual: 'return mid',
    goRight: 'lo = mid + 1',
    goLeft: 'hi = mid - 1',
    notFound: 'return -1',
  },
);

const cpp = listing(
  `
int binarySearch(const std::vector<int>& a, int target) {
  int lo = 0;
  int hi = static_cast<int>(a.size()) - 1;

  while (lo <= hi) {
    int mid = lo + (hi - lo) / 2;        // lo + hi could overflow; this cannot

    if (a[mid] == target) return mid;    // found it
    if (a[mid] < target) lo = mid + 1;   // target must be in the right half
    else                 hi = mid - 1;   // target must be in the left half
  }

  return -1;                             // not present
}`,
  {
    enter: 'int binarySearch',
    initLo: 'int lo = 0',
    initHi: 'int hi =',
    loop: 'while',
    mid: 'int mid =',
    checkEqual: 'return mid',
    goRight: 'lo = mid + 1',
    goLeft: 'hi = mid - 1',
    notFound: 'return -1',
  },
);

export const listings: LevelListings = { java, python, cpp };
