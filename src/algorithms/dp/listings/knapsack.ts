/** 0/1 knapsack in Java, Python and C++; the JavaScript is in ../knapsack.ts. */

import { listing, type LevelListings } from '../../../listings/listing';

// The JS maps rowDone to the brace that closes the row's loop. A line needs
// code here, so it is the loop's own line, under the comment that says why the
// row comes out right.

const java = listing(
  `
record Packing(int best, List<Integer> taken) {}

static Packing knapsack(int[] weights, int[] values, int capacity) {
  int n = weights.length;
  // T[i][w]: best value from items 1..i within capacity w
  int[][] T = new int[n + 1][capacity + 1];
  // the same answers, kept one row at a time
  int[] dp = new int[capacity + 1];

  for (int i = 1; i <= n; i++) {
    int wi = weights[i - 1];
    int vi = values[i - 1];
    // right to left, so dp[w - wi] is still row i - 1
    for (int w = capacity; w >= 0; w--) {
      if (wi > w) {
        T[i][w] = T[i - 1][w];  // too heavy: skip it; dp[w] already says so
      } else {
        T[i][w] = Math.max(T[i - 1][w], T[i - 1][w - wi] + vi);  // skip, or take
        dp[w] = Math.max(dp[w], dp[w - wi] + vi);
      }
    }
  }

  List<Integer> taken = new ArrayList<>();  // only the table remembers the choices
  int w = capacity;
  for (int i = n; i > 0; i--) {
    if (T[i][w] != T[i - 1][w]) {
      taken.addFirst(i - 1);
      w -= weights[i - 1];
    }
  }
  return new Packing(dp[capacity], taken);
}`,
  {
    table: 'int[][] T =',
    row: 'int[] dp =',
    item: 'for (int i = 1',
    rowDone: 'for (int w = capacity',
    heavy: 'T[i][w] = T[i - 1][w];',
    choose: 'T[i][w] = Math.max',
    roll: 'dp[w] = Math.max',
    trace: 'List<Integer> taken =',
    test: 'if (T[i][w] != T[i - 1][w])',
    take: 'taken.addFirst',
    ret: 'return new Packing',
  },
);

const python = listing(
  `
def knapsack(
    weights: list[int], values: list[int], capacity: int
) -> tuple[int, list[int]]:
    n = len(weights)
    # T[i][w]: best value from items 1..i within capacity w
    T = table(n + 1, capacity + 1)
    # the same answers, kept one row at a time
    dp = [0] * (capacity + 1)

    for i in range(1, n + 1):
        wi = weights[i - 1]
        vi = values[i - 1]
        # right to left, so dp[w - wi] is still row i - 1
        for w in range(capacity, -1, -1):
            if wi > w:
                T[i][w] = T[i - 1][w]  # too heavy: skip it; dp[w] already says so
            else:
                T[i][w] = max(T[i - 1][w], T[i - 1][w - wi] + vi)  # skip, or take
                dp[w] = max(dp[w], dp[w - wi] + vi)

    taken: list[int] = []              # only the table remembers the choices
    w = capacity
    for i in range(n, 0, -1):
        if T[i][w] != T[i - 1][w]:
            taken.insert(0, i - 1)
            w -= weights[i - 1]
    return dp[capacity], taken`,
  {
    table: 'T = table',
    row: 'dp = [0]',
    item: 'for i in range(1',
    rowDone: 'for w in range',
    heavy: ['T[i][w] = T[i - 1][w]', 1],
    choose: 'T[i][w] = max',
    roll: 'dp[w] = max',
    trace: 'taken: list[int] =',
    test: 'if T[i][w] != T[i - 1][w]',
    take: 'taken.insert',
    ret: 'return dp[capacity]',
  },
);

const cpp = listing(
  `
struct Packing { int best; std::deque<int> taken; };

Packing knapsack(const std::vector<int>& weights, const std::vector<int>& values,
                 int capacity) {
  const int n = static_cast<int>(weights.size());
  // T[i][w]: best value from items 1..i within capacity w
  auto T = table(n + 1, capacity + 1);
  // the same answers, kept one row at a time
  std::vector<int> dp(capacity + 1, 0);

  for (int i = 1; i <= n; i++) {
    const int wi = weights[i - 1];
    const int vi = values[i - 1];
    // right to left, so dp[w - wi] is still row i - 1
    for (int w = capacity; w >= 0; w--) {
      if (wi > w) {
        T[i][w] = T[i - 1][w];  // too heavy: skip it; dp[w] already says so
      } else {
        T[i][w] = std::max(T[i - 1][w], T[i - 1][w - wi] + vi);  // skip, or take
        dp[w] = std::max(dp[w], dp[w - wi] + vi);
      }
    }
  }

  std::deque<int> taken;        // only the table remembers the choices
  int w = capacity;
  for (int i = n; i > 0; i--) {
    if (T[i][w] != T[i - 1][w]) {
      taken.push_front(i - 1);
      w -= weights[i - 1];
    }
  }
  return {dp[capacity], taken};
}`,
  {
    table: 'auto T = table',
    row: 'std::vector<int> dp(',
    item: 'for (int i = 1',
    rowDone: 'for (int w = capacity',
    heavy: 'T[i][w] = T[i - 1][w];',
    choose: 'T[i][w] = std::max',
    roll: 'dp[w] = std::max',
    trace: 'std::deque<int> taken;  ',
    test: 'if (T[i][w] != T[i - 1][w])',
    take: 'taken.push_front',
    ret: 'return {dp[capacity]',
  },
);

export const listings: LevelListings = { java, python, cpp };
