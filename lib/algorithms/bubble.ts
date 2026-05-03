/** バブルソートのステップを逐次生成する。 */
import type { SortStep } from '../types';

export function* bubbleSort(array: number[]): Generator<SortStep, void, unknown> {
  const n = array.length;
  for (let i = 0; i < n - 1; i++) {
    for (let j = 0; j < n - i - 1; j++) {
      yield { type: 'compare', indices: [j, j + 1] };
      if (array[j] > array[j + 1]) {
        [array[j], array[j + 1]] = [array[j + 1], array[j]];
        yield { type: 'swap', indices: [j, j + 1] };
      }
    }
    yield { type: 'sorted', index: n - 1 - i };
  }
  yield { type: 'sorted', index: 0 };
  yield { type: 'done' };
}
