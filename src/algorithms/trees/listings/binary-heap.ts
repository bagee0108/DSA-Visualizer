/** Binary max-heap in Java, Python and C++; the JavaScript is in ../binaryHeap.ts. */

import { listing, type LevelListings } from '../../../listings/listing';

const java = listing(
  `
static void push(List<Integer> a, int value) {
  a.add(value);                               // append as the last leaf
  int i = a.size() - 1;
  while (i > 0 && a.get((i - 1) >> 1) < a.get(i)) {   // sift up while the parent is smaller
    Collections.swap(a, i, (i - 1) >> 1);
    i = (i - 1) >> 1;
  }
}

static int pop(List<Integer> a) {
  int top = a.get(0);
  Collections.swap(a, 0, a.size() - 1);       // last leaf takes the root
  a.remove(a.size() - 1);                     // drop the old max
  siftDown(a, 0);
  return top;
}

static void heapify(List<Integer> a) {        // Floyd: O(n), bottom up
  for (int i = (a.size() >> 1) - 1; i >= 0; i--) siftDown(a, i);
}

static void siftDown(List<Integer> a, int i) {
  int n = a.size();
  while (true) {
    int largest = i;
    int l = 2 * i + 1, r = 2 * i + 2;
    if (l < n && a.get(l) > a.get(largest)) largest = l;
    if (r < n && a.get(r) > a.get(largest)) largest = r;
    if (largest == i) return;                 // heap property holds here
    Collections.swap(a, i, largest);
    i = largest;
  }
}`,
  {
    pushEnter: 'static void push',
    pushAppend: 'a.add(value)',
    pushLoop: 'while (i > 0',
    pushSwap: 'swap(a, i, (i - 1) >> 1)',
    pushMove: ' i = (i - 1) >> 1',
    popEnter: 'static int pop',
    popTop: 'int top =',
    popSwap: 'swap(a, 0, a.size() - 1)',
    popShrink: 'a.remove(',
    popSift: 'siftDown(a, 0)',
    popReturn: 'return top',
    heapifyEnter: 'static void heapify',
    heapifyLoop: 'for (int i',
    siftEnter: 'static void siftDown',
    siftChildren: 'int l =',
    siftLeft: 'largest = l;',
    siftRight: 'largest = r;',
    siftDone: 'if (largest == i) return',
    siftSwap: 'swap(a, i, largest)',
    siftMove: 'i = largest;',
  },
);

const python = listing(
  `
def push(a: list[int], value: int) -> None:
    a.append(value)                             # append as the last leaf
    i = len(a) - 1
    while i > 0 and a[(i - 1) // 2] < a[i]:     # sift up while the parent is smaller
        a[i], a[(i - 1) // 2] = a[(i - 1) // 2], a[i]
        i = (i - 1) // 2


def pop(a: list[int]) -> int:
    top = a[0]
    a[0], a[-1] = a[-1], a[0]                   # last leaf takes the root
    a.pop()                                     # drop the old max
    sift_down(a, 0)
    return top


def heapify(a: list[int]) -> None:              # Floyd: O(n), bottom up
    for i in range(len(a) // 2 - 1, -1, -1):
        sift_down(a, i)


def sift_down(a: list[int], i: int) -> None:
    n = len(a)
    while True:
        largest = i
        l, r = 2 * i + 1, 2 * i + 2
        if l < n and a[l] > a[largest]:
            largest = l
        if r < n and a[r] > a[largest]:
            largest = r
        if largest == i:
            return                              # heap property holds here
        a[i], a[largest] = a[largest], a[i]
        i = largest`,
  {
    pushEnter: 'def push',
    pushAppend: 'a.append(value)',
    pushLoop: 'while i > 0',
    pushSwap: 'a[i], a[(i - 1) // 2] =',
    pushMove: ' i = (i - 1) // 2',
    popEnter: 'def pop',
    popTop: 'top = a[0]',
    popSwap: 'a[0], a[-1] =',
    popShrink: 'a.pop()',
    popSift: 'sift_down(a, 0)',
    popReturn: 'return top',
    heapifyEnter: 'def heapify',
    heapifyLoop: 'for i in range',
    siftEnter: 'def sift_down',
    siftChildren: 'l, r =',
    siftLeft: 'if l < n',
    siftRight: 'if r < n',
    siftDone: 'return  ',
    siftSwap: 'a[i], a[largest] =',
    siftMove: ' i = largest',
  },
);

const cpp = listing(
  `
void push(std::vector<int>& a, int value) {
  a.push_back(value);                         // append as the last leaf
  int i = static_cast<int>(a.size()) - 1;
  while (i > 0 && a[(i - 1) >> 1] < a[i]) {   // sift up while the parent is smaller
    std::swap(a[i], a[(i - 1) >> 1]);
    i = (i - 1) >> 1;
  }
}

int pop(std::vector<int>& a) {
  int top = a[0];
  std::swap(a[0], a[a.size() - 1]);           // last leaf takes the root
  a.pop_back();                               // drop the old max
  siftDown(a, 0);
  return top;
}

void heapify(std::vector<int>& a) {           // Floyd: O(n), bottom up
  for (int i = static_cast<int>(a.size() >> 1) - 1; i >= 0; i--) siftDown(a, i);
}

void siftDown(std::vector<int>& a, int i) {
  int n = static_cast<int>(a.size());
  while (true) {
    int largest = i;
    int l = 2 * i + 1, r = 2 * i + 2;
    if (l < n && a[l] > a[largest]) largest = l;
    if (r < n && a[r] > a[largest]) largest = r;
    if (largest == i) return;                 // heap property holds here
    std::swap(a[i], a[largest]);
    i = largest;
  }
}`,
  {
    pushEnter: 'void push(',
    pushAppend: 'a.push_back(value)',
    pushLoop: 'while (i > 0',
    pushSwap: 'std::swap(a[i], a[(i - 1) >> 1])',
    pushMove: ' i = (i - 1) >> 1',
    popEnter: 'int pop(',
    popTop: 'int top =',
    popSwap: 'std::swap(a[0]',
    popShrink: 'a.pop_back()',
    popSift: 'siftDown(a, 0)',
    popReturn: 'return top',
    heapifyEnter: 'void heapify',
    heapifyLoop: 'for (int i',
    siftEnter: 'void siftDown',
    siftChildren: 'int l =',
    siftLeft: 'largest = l;',
    siftRight: 'largest = r;',
    siftDone: 'if (largest == i) return',
    siftSwap: 'std::swap(a[i], a[largest])',
    siftMove: 'i = largest;',
  },
);

export const listings: LevelListings = { java, python, cpp };
