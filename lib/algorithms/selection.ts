/** 選択ソートのステップを逐次生成する。 */
import type { SortStep } from '../types';

export function* selectionSort(array: number[]): Generator<SortStep, void, unknown> {
  const n = array.length;
  for (let i = 0; i < n - 1; i++) {
    let minIdx = i;
    for (let j = i + 1; j < n; j++) {
      yield { type: 'compare', indices: [minIdx, j] };
      if (array[j] < array[minIdx]) {
        minIdx = j;
      }
    }
    if (minIdx !== i) {
      [array[i], array[minIdx]] = [array[minIdx], array[i]];
      yield { type: 'swap', indices: [i, minIdx] };
    }
    yield { type: 'sorted', index: i };
  }
  yield { type: 'sorted', index: n - 1 };
  yield { type: 'done' };
}
