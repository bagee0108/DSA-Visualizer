/**
 * Merge sort in Java, Python and C++; the JavaScript is in ../mergesort.ts.
 * None of the three can default hi to the last index of a, so the caller
 * passes the whole range. aux is a buffer as long as a, as in the JavaScript.
 */

import { listing, type LevelListings } from '../../../listings/listing';

const java = listing(
  `
static void mergesort(int[] a, int lo, int hi) {
  if (lo >= hi) return;                     // one element is already sorted

  int mid = lo + (hi - lo) / 2;
  mergesort(a, lo, mid);                    // sort the left half
  mergesort(a, mid + 1, hi);                // sort the right half
  merge(a, lo, mid, hi);                    // fuse the two sorted runs
}

static void merge(int[] a, int lo, int mid, int hi) {
  for (int k = lo; k <= hi; k++) aux[k] = a[k];   // snapshot the range

  int i = lo;                               // cursor into the left run
  int j = mid + 1;                          // cursor into the right run

  for (int k = lo; k <= hi; k++) {
    if (i > mid)              a[k] = aux[j++];    // left run exhausted
    else if (j > hi)          a[k] = aux[i++];    // right run exhausted
    else if (aux[j] < aux[i]) a[k] = aux[j++];    // strictly less keeps it stable
    else                      a[k] = aux[i++];
  }
}`,
  {
    enter: 'static void mergesort',
    baseCase: 'if (lo >= hi) return',
    mid: 'int mid = ',
    recurseLeft: 'mergesort(a, lo, mid)',
    recurseRight: 'mergesort(a, mid + 1, hi)',
    callMerge: 'merge(a, lo, mid, hi)',
    enterMerge: 'static void merge(',
    copy: 'aux[k] = a[k]',
    initI: 'int i = lo',
    initJ: 'int j = mid + 1',
    loop: ['for (int k', 2],
    takeRightExhaustedLeft: 'i > mid',
    takeLeftExhaustedRight: 'j > hi',
    takeRight: 'aux[j] < aux[i]',
    takeLeft: ['a[k] = aux[i++]', 2],
  },
);

const python = listing(
  `
def mergesort(a: list[int], lo: int, hi: int) -> None:
    if lo >= hi:
        return                       # one element is already sorted

    mid = (lo + hi) // 2
    mergesort(a, lo, mid)            # sort the left half
    mergesort(a, mid + 1, hi)        # sort the right half
    merge(a, lo, mid, hi)            # fuse the two sorted runs


def merge(a: list[int], lo: int, mid: int, hi: int) -> None:
    aux[lo:hi + 1] = a[lo:hi + 1]    # snapshot the range

    i = lo                           # cursor into the left run
    j = mid + 1                      # cursor into the right run

    for k in range(lo, hi + 1):
        if i > mid:                  # left run exhausted
            a[k] = aux[j]
            j += 1
        elif j > hi:                 # right run exhausted
            a[k] = aux[i]
            i += 1
        elif aux[j] < aux[i]:        # strictly less keeps it stable
            a[k] = aux[j]
            j += 1
        else:
            a[k] = aux[i]
            i += 1`,
  {
    enter: 'def mergesort',
    baseCase: 'return',
    mid: 'mid = (lo',
    recurseLeft: 'mergesort(a, lo, mid)',
    recurseRight: 'mergesort(a, mid + 1, hi)',
    callMerge: 'merge(a, lo, mid, hi)',
    enterMerge: 'def merge(',
    copy: 'aux[lo:hi + 1] =',
    initI: 'i = lo',
    initJ: 'j = mid + 1',
    loop: 'for k in',
    takeRightExhaustedLeft: ['a[k] = aux[j]', 1],
    takeLeftExhaustedRight: ['a[k] = aux[i]', 1],
    takeRight: ['a[k] = aux[j]', 2],
    takeLeft: ['a[k] = aux[i]', 2],
  },
);

const cpp = listing(
  `
void mergesort(std::vector<int>& a, int lo, int hi) {
  if (lo >= hi) return;                     // one element is already sorted

  int mid = lo + (hi - lo) / 2;
  mergesort(a, lo, mid);                    // sort the left half
  mergesort(a, mid + 1, hi);                // sort the right half
  merge(a, lo, mid, hi);                    // fuse the two sorted runs
}

void merge(std::vector<int>& a, int lo, int mid, int hi) {
  for (int k = lo; k <= hi; k++) aux[k] = a[k];   // snapshot the range

  int i = lo;                               // cursor into the left run
  int j = mid + 1;                          // cursor into the right run

  for (int k = lo; k <= hi; k++) {
    if (i > mid)              a[k] = aux[j++];    // left run exhausted
    else if (j > hi)          a[k] = aux[i++];    // right run exhausted
    else if (aux[j] < aux[i]) a[k] = aux[j++];    // strictly less keeps it stable
    else                      a[k] = aux[i++];
  }
}`,
  {
    enter: 'void mergesort',
    baseCase: 'if (lo >= hi) return',
    mid: 'int mid = ',
    recurseLeft: 'mergesort(a, lo, mid)',
    recurseRight: 'mergesort(a, mid + 1, hi)',
    callMerge: 'merge(a, lo, mid, hi)',
    enterMerge: 'void merge(',
    copy: 'aux[k] = a[k]',
    initI: 'int i = lo',
    initJ: 'int j = mid + 1',
    loop: ['for (int k', 2],
    takeRightExhaustedLeft: 'i > mid',
    takeLeftExhaustedRight: 'j > hi',
    takeRight: 'aux[j] < aux[i]',
    takeLeft: ['a[k] = aux[i++]', 2],
  },
);

export const listings: LevelListings = { java, python, cpp };
