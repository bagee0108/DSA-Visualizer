/**
 * Quicksort in Java, Python and C++; the JavaScript is in ../quicksort.ts.
 * None of the three can default hi to the last index of a, so the caller
 * passes the whole range. returnFromCall is the closing brace in the
 * JavaScript; here it is the last statement, the call that just came back.
 */

import { listing, type LevelListings } from '../../../listings/listing';

const java = listing(
  `
static void quicksort(int[] a, int lo, int hi) {
  if (lo >= hi) return;               // 0 or 1 elements: nothing to do

  int p = partition(a, lo, hi);       // pivot lands on its final index p

  quicksort(a, lo, p - 1);            // everything left of p is smaller
  quicksort(a, p + 1, hi);            // everything right of p is larger
}

static int partition(int[] a, int lo, int hi) {
  choosePivot(a, lo, hi);             // swap the chosen pivot to a[hi]
  int pivot = a[hi];
  int i = lo;                         // a[lo..i-1] holds values < pivot

  for (int j = lo; j < hi; j++) {
    if (a[j] < pivot) {               // a[j] belongs in the left region
      swap(a, i, j);
      i++;
    }
  }

  swap(a, i, hi);                     // pivot into its final slot
  return i;
}`,
  {
    enter: 'static void quicksort',
    baseCase: 'if (lo >= hi) return',
    callPartition: 'int p = partition',
    recurseLeft: 'quicksort(a, lo, p - 1)',
    recurseRight: 'quicksort(a, p + 1, hi)',
    returnFromCall: 'quicksort(a, p + 1, hi)',
    enterPartition: 'static int partition',
    choosePivot: 'choosePivot(a, lo, hi)',
    readPivot: 'int pivot =',
    initI: 'int i = lo',
    loop: 'for (int j',
    compare: 'if (a[j] < pivot)',
    swap: 'swap(a, i, j)',
    advanceI: 'i++',
    placePivot: 'swap(a, i, hi)',
    returnP: 'return i;',
  },
);

const python = listing(
  `
def quicksort(a: list[int], lo: int, hi: int) -> None:
    if lo >= hi:
        return                       # 0 or 1 elements: nothing to do

    p = partition(a, lo, hi)         # pivot lands on its final index p

    quicksort(a, lo, p - 1)          # everything left of p is smaller
    quicksort(a, p + 1, hi)          # everything right of p is larger


def partition(a: list[int], lo: int, hi: int) -> int:
    choose_pivot(a, lo, hi)          # swap the chosen pivot to a[hi]
    pivot = a[hi]
    i = lo                           # a[lo..i-1] holds values < pivot

    for j in range(lo, hi):
        if a[j] < pivot:             # a[j] belongs in the left region
            a[i], a[j] = a[j], a[i]
            i += 1

    a[i], a[hi] = a[hi], a[i]        # pivot into its final slot
    return i`,
  {
    enter: 'def quicksort',
    baseCase: ['return', 1],
    callPartition: 'p = partition',
    recurseLeft: 'quicksort(a, lo, p - 1)',
    recurseRight: 'quicksort(a, p + 1, hi)',
    returnFromCall: 'quicksort(a, p + 1, hi)',
    enterPartition: 'def partition',
    choosePivot: 'choose_pivot(a, lo, hi)',
    readPivot: 'pivot = a[hi]',
    initI: 'i = lo',
    loop: 'for j in',
    compare: 'if a[j] < pivot',
    swap: 'a[i], a[j] =',
    advanceI: 'i += 1',
    placePivot: 'a[i], a[hi] =',
    returnP: 'return i',
  },
);

const cpp = listing(
  `
void quicksort(std::vector<int>& a, int lo, int hi) {
  if (lo >= hi) return;               // 0 or 1 elements: nothing to do

  int p = partition(a, lo, hi);       // pivot lands on its final index p

  quicksort(a, lo, p - 1);            // everything left of p is smaller
  quicksort(a, p + 1, hi);            // everything right of p is larger
}

int partition(std::vector<int>& a, int lo, int hi) {
  choosePivot(a, lo, hi);             // swap the chosen pivot to a[hi]
  int pivot = a[hi];
  int i = lo;                         // a[lo..i-1] holds values < pivot

  for (int j = lo; j < hi; j++) {
    if (a[j] < pivot) {               // a[j] belongs in the left region
      std::swap(a[i], a[j]);
      i++;
    }
  }

  std::swap(a[i], a[hi]);             // pivot into its final slot
  return i;
}`,
  {
    enter: 'void quicksort',
    baseCase: 'if (lo >= hi) return',
    callPartition: 'int p = partition',
    recurseLeft: 'quicksort(a, lo, p - 1)',
    recurseRight: 'quicksort(a, p + 1, hi)',
    returnFromCall: 'quicksort(a, p + 1, hi)',
    enterPartition: 'int partition(',
    choosePivot: 'choosePivot(a, lo, hi)',
    readPivot: 'int pivot =',
    initI: 'int i = lo',
    loop: 'for (int j',
    compare: 'if (a[j] < pivot)',
    swap: 'std::swap(a[i], a[j])',
    advanceI: 'i++',
    placePivot: 'std::swap(a[i], a[hi])',
    returnP: 'return i;',
  },
);

export const listings: LevelListings = { java, python, cpp };
