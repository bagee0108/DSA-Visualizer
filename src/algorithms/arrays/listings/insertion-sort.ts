/** Insertion sort in Java, Python and C++; the JavaScript is in ../insertionSort.ts. */

import { listing, type LevelListings } from '../../../listings/listing';

const java = listing(
  `
static void insertionSort(int[] a) {
  for (int i = 1; i < a.length; i++) {
    int key = a[i];                        // the next value to place
    int j = i - 1;
    while (j >= 0 && a[j] > key) {         // larger values slide right
      a[j + 1] = a[j];
      j--;
    }
    a[j + 1] = key;                        // into the gap they left
  }
}`,
  {
    enter: 'static void insertionSort',
    key: 'int key =',
    test: 'while',
    shift: 'a[j + 1] = a[j]',
    place: 'a[j + 1] = key',
  },
);

const python = listing(
  `
def insertion_sort(a: list[int]) -> None:
    for i in range(1, len(a)):
        key = a[i]                     # the next value to place
        j = i - 1
        while j >= 0 and a[j] > key:   # larger values slide right
            a[j + 1] = a[j]
            j -= 1
        a[j + 1] = key                 # into the gap they left`,
  {
    enter: 'def insertion_sort',
    key: 'key = a[i]',
    test: 'while',
    shift: 'a[j + 1] = a[j]',
    place: 'a[j + 1] = key',
  },
);

const cpp = listing(
  `
void insertionSort(std::vector<int>& a) {
  for (int i = 1; i < std::ssize(a); i++) {
    int key = a[i];                        // the next value to place
    int j = i - 1;
    while (j >= 0 && a[j] > key) {         // larger values slide right
      a[j + 1] = a[j];
      j--;
    }
    a[j + 1] = key;                        // into the gap they left
  }
}`,
  {
    enter: 'void insertionSort',
    key: 'int key =',
    test: 'while',
    shift: 'a[j + 1] = a[j]',
    place: 'a[j + 1] = key',
  },
);

export const listings: LevelListings = { java, python, cpp };
