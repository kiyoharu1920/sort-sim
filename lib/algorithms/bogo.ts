/** ボゴソート（上限付き）とフォールバックのステップを生成する。 */
import type { SortStep } from '../types';

const MAX_ATTEMPTS = 200000;

function isSorted(array: number[]): boolean {
  for (let i = 1; i < array.length; i++) {
    if (array[i - 1] > array[i]) return false;
  }
  return true;
}

function* insertionFallback(array: number[]): Generator<SortStep, void, unknown> {
  for (let i = 1; i < array.length; i++) {
    let j = i;
    while (j > 0) {
      yield { type: 'compare', indices: [j - 1, j] };
      if (array[j - 1] <= array[j]) break;
      [array[j - 1], array[j]] = [array[j], array[j - 1]];
      yield { type: 'swap', indices: [j - 1, j] };
      j--;
    }
  }
}

export function* bogoSort(array: number[]): Generator<SortStep, void, unknown> {
  const n = array.length;
  if (n <= 1) {
    if (n === 1) yield { type: 'sorted', index: 0 };
    yield { type: 'done' };
    return;
  }
  let attempts = 0;

  while (!isSorted(array) && attempts < MAX_ATTEMPTS) {
    attempts++;
    for (let i = n - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      if (i !== j) {
        [array[i], array[j]] = [array[j], array[i]];
        yield { type: 'swap', indices: [i, j] };
      }
    }
  }

  if (!isSorted(array)) {
    yield* insertionFallback(array);
  }

  for (let i = 0; i < n; i++) {
    yield { type: 'sorted', index: i };
  }
  yield { type: 'done' };
}
