/** Heapsort in Java, Python and C++; the JavaScript is in ../heapsort.ts. */

import { listing, type LevelListings } from '../../../listings/listing';

const java = listing(
  `
static void heapsort(int[] a) {
  int n = a.length;

  for (int i = n / 2 - 1; i >= 0; i--) {     // Floyd build: O(n), not O(n log n)
    siftDown(a, i, n);
  }

  for (int end = n - 1; end > 0; end--) {
    swap(a, 0, end);                         // the max goes to its final slot
    siftDown(a, 0, end);                     // restore the heap on what is left
  }
}

static void siftDown(int[] a, int i, int size) {
  while (true) {
    int l = 2 * i + 1;
    int r = 2 * i + 2;
    int largest = i;

    if (l < size && a[l] > a[largest]) largest = l;
    if (r < size && a[r] > a[largest]) largest = r;
    if (largest == i) return;                // heap property holds again

    swap(a, i, largest);
    i = largest;                             // follow the element down
  }
}`,
  {
    enter: 'static void heapsort',
    buildLoop: 'for (int i',
    buildSift: 'siftDown(a, i, n)',
    sortLoop: 'for (int end',
    swapMax: 'swap(a, 0, end)',
    restore: 'siftDown(a, 0, end)',
    enterSift: 'static void siftDown',
    children: 'int l =',
    initLargest: 'int largest = i',
    checkLeft: 'l < size',
    checkRight: 'r < size',
    settled: 'if (largest == i) return',
    swapDown: 'swap(a, i, largest)',
    descend: 'i = largest',
  },
);

const python = listing(
  `
def heapsort(a: list[int]) -> None:
    n = len(a)

    for i in range(n // 2 - 1, -1, -1):   # Floyd build: O(n), not O(n log n)
        sift_down(a, i, n)

    for end in range(n - 1, 0, -1):
        a[0], a[end] = a[end], a[0]       # the max goes to its final slot
        sift_down(a, 0, end)              # restore the heap on what is left


def sift_down(a: list[int], i: int, size: int) -> None:
    while True:
        l = 2 * i + 1
        r = 2 * i + 2
        largest = i

        if l < size and a[l] > a[largest]:
            largest = l
        if r < size and a[r] > a[largest]:
            largest = r
        if largest == i:
            return                        # heap property holds again

        a[i], a[largest] = a[largest], a[i]
        i = largest                       # follow the element down`,
  {
    enter: 'def heapsort',
    buildLoop: 'for i in',
    buildSift: 'sift_down(a, i, n)',
    sortLoop: 'for end in',
    swapMax: 'a[0], a[end] =',
    restore: 'sift_down(a, 0, end)',
    enterSift: 'def sift_down',
    children: 'l = 2 * i + 1',
    initLargest: 'largest = i',
    checkLeft: 'if l < size',
    checkRight: 'if r < size',
    settled: 'return',
    swapDown: 'a[i], a[largest] =',
    descend: 'i = largest',
  },
);

const cpp = listing(
  `
void heapsort(std::vector<int>& a) {
  int n = static_cast<int>(a.size());

  for (int i = n / 2 - 1; i >= 0; i--) {     // Floyd build: O(n), not O(n log n)
    siftDown(a, i, n);
  }

  for (int end = n - 1; end > 0; end--) {
    std::swap(a[0], a[end]);                 // the max goes to its final slot
    siftDown(a, 0, end);                     // restore the heap on what is left
  }
}

void siftDown(std::vector<int>& a, int i, int size) {
  while (true) {
    int l = 2 * i + 1;
    int r = 2 * i + 2;
    int largest = i;

    if (l < size && a[l] > a[largest]) largest = l;
    if (r < size && a[r] > a[largest]) largest = r;
    if (largest == i) return;                // heap property holds again

    std::swap(a[i], a[largest]);
    i = largest;                             // follow the element down
  }
}`,
  {
    enter: 'void heapsort',
    buildLoop: 'for (int i',
    buildSift: 'siftDown(a, i, n)',
    sortLoop: 'for (int end',
    swapMax: 'std::swap(a[0], a[end])',
    restore: 'siftDown(a, 0, end)',
    enterSift: 'void siftDown',
    children: 'int l =',
    initLargest: 'int largest = i',
    checkLeft: 'l < size',
    checkRight: 'r < size',
    settled: 'if (largest == i) return',
    swapDown: 'std::swap(a[i], a[largest])',
    descend: 'i = largest',
  },
);

export const listings: LevelListings = { java, python, cpp };
