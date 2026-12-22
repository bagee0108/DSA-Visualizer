/** Longest increasing subsequence in Java, Python and C++; the JavaScript is in ../lis.ts. */

import { listing, type LevelListings } from '../../../listings/listing';

const java = listing(
  `
record Lis(int length, List<Integer> sequence) {}

static Lis lis(int[] a) {
  int n = a.length;
  // O(n^2): L[i] = longest increasing run ending at a[i]
  int[] L = new int[n];
  Arrays.fill(L, 1);
  // O(n log n): tails[k] = smallest end of any run of length k + 1
  List<Integer> tails = new ArrayList<>();

  for (int i = 0; i < n; i++) {
    for (int j = 0; j < i; j++) {
      if (a[j] < a[i]) L[i] = Math.max(L[i], L[j] + 1);  // extend a[j]'s run
    }

    int lo = 0;                            // the first pile whose top is >= a[i]
    int hi = tails.size();
    while (lo < hi) {
      int mid = (lo + hi) >>> 1;
      if (tails.get(mid) < a[i]) lo = mid + 1;
      else hi = mid;
    }
    if (lo == tails.size()) tails.add(0);  // no such pile yet: start one
    tails.set(lo, a[i]);                   // pile lo + 1 is exactly L[i]
  }

  int length = tails.size();               // only the table can say which elements
  List<Integer> sequence = new ArrayList<>();
  int want = length;
  for (int i = n - 1; i >= 0 && want > 0; i--) {
    if (L[i] == want && (sequence.isEmpty() || a[i] < sequence.getFirst())) {
      sequence.addFirst(a[i]);
      want--;
    }
  }
  return new Lis(length, sequence);
}`,
  {
    init: 'int[] L =',
    element: 'for (int i = 0',
    extend: 'if (a[j] < a[i])',
    search: 'int lo = 0',
    probeRight: 'lo = mid + 1',
    probeLeft: 'hi = mid',
    place: 'tails.set(lo',
    trace: 'int length = tails',
    check: 'if (L[i] == want',
    take: 'sequence.addFirst',
    ret: 'return new Lis',
  },
);

const python = listing(
  `
def lis(a: list[int]) -> tuple[int, list[int]]:
    n = len(a)
    # O(n^2): L[i] = longest increasing run ending at a[i]
    L = [1] * n
    # O(n log n): tails[k] = smallest end of any run of length k + 1
    tails: list[int] = []

    for i in range(n):
        for j in range(i):
            if a[j] < a[i]:
                L[i] = max(L[i], L[j] + 1)  # extend a[j]'s run

        lo = 0                              # the first pile whose top is >= a[i]
        hi = len(tails)
        while lo < hi:
            mid = (lo + hi) // 2
            if tails[mid] < a[i]:
                lo = mid + 1
            else:
                hi = mid
        if lo == len(tails):
            tails.append(0)                 # no such pile yet: start one
        tails[lo] = a[i]                    # pile lo + 1 is exactly L[i]

    length = len(tails)                     # only the table can say which elements
    sequence: list[int] = []
    want = length
    for i in range(n - 1, -1, -1):
        if want == 0:
            break
        if L[i] == want and (not sequence or a[i] < sequence[0]):
            sequence.insert(0, a[i])
            want -= 1
    return length, sequence`,
  {
    init: 'L = [1] * n',
    element: 'for i in range(n):',
    extend: 'if a[j] < a[i]',
    search: 'lo = 0',
    probeRight: 'lo = mid + 1',
    probeLeft: 'hi = mid',
    place: 'tails[lo] = a[i]',
    trace: 'length = len(tails)',
    check: 'if L[i] == want',
    take: 'sequence.insert',
    ret: 'return length',
  },
);

const cpp = listing(
  `
struct Lis { int length; std::deque<int> sequence; };

Lis lis(const std::vector<int>& a) {
  const int n = static_cast<int>(a.size());
  // O(n^2): L[i] = longest increasing run ending at a[i]
  std::vector<int> L(n, 1);
  // O(n log n): tails[k] = smallest end of any run of length k + 1
  std::vector<int> tails;

  for (int i = 0; i < n; i++) {
    for (int j = 0; j < i; j++) {
      if (a[j] < a[i]) L[i] = std::max(L[i], L[j] + 1);  // extend a[j]'s run
    }

    int lo = 0;        // the first pile whose top is >= a[i]
    int hi = static_cast<int>(tails.size());
    while (lo < hi) {
      const int mid = (lo + hi) / 2;
      if (tails[mid] < a[i]) lo = mid + 1;
      else hi = mid;
    }
    if (lo == std::ssize(tails)) tails.push_back(0);  // no such pile yet: start one
    tails[lo] = a[i];  // pile lo + 1 is exactly L[i]
  }

  // only the table can say which elements
  const int length = static_cast<int>(tails.size());
  std::deque<int> sequence;
  int want = length;
  for (int i = n - 1; i >= 0 && want > 0; i--) {
    if (L[i] == want && (sequence.empty() || a[i] < sequence.front())) {
      sequence.push_front(a[i]);
      want--;
    }
  }
  return {length, sequence};
}`,
  {
    init: 'std::vector<int> L(n, 1)',
    element: 'for (int i = 0',
    extend: 'if (a[j] < a[i])',
    search: 'int lo = 0',
    probeRight: 'lo = mid + 1',
    probeLeft: 'hi = mid',
    place: 'tails[lo] = a[i]',
    trace: 'const int length',
    check: 'if (L[i] == want',
    take: 'sequence.push_front',
    ret: 'return {length',
  },
);

export const listings: LevelListings = { java, python, cpp };
