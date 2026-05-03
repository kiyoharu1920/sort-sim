/** 選択ソートのステップを逐次生成する。 */
import type { SortStep } from '../types';

export function* selectionSort(array: number[]): Generator<SortStep, void, unknown> {
  const n = array.length;
  if (n <= 1) {
    if (n === 1) yield { type: 'sorted', index: 0 };
    yield { type: 'done' };
    return;
  }
  for (let i = 0; i < n - 1; i++) {
    let minIdx = i;
    let suffixSorted = true;
    for (let j = i + 1; j < n; j++) {
      yield { type: 'compare', indices: [minIdx, j] };
      if (array[j] < array[minIdx]) {
        minIdx = j;
      }
      if (array[j - 1] > array[j]) {
        suffixSorted = false;
      }
    }
    if (minIdx !== i) {
      [array[i], array[minIdx]] = [array[minIdx], array[i]];
      yield { type: 'swap', indices: [i, minIdx] };
    }
    if (minIdx === i && suffixSorted) {
      for (let k = i; k < n; k++) {
        yield { type: 'sorted', index: k };
      }
      yield { type: 'done' };
      return;
    }
    yield { type: 'sorted', index: i };
  }
  yield { type: 'sorted', index: n - 1 };
  yield { type: 'done' };
}
