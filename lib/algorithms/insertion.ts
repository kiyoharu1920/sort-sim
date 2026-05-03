/** 挿入ソートのステップを逐次生成する。 */
import type { SortStep } from '../types';

export function* insertionSort(array: number[]): Generator<SortStep, void, unknown> {
  const n = array.length;
  if (n <= 1) {
    if (n === 1) yield { type: 'sorted', index: 0 };
    yield { type: 'done' };
    return;
  }
  yield { type: 'sorted', index: 0 };
  for (let i = 1; i < n; i++) {
    let j = i;
    while (j > 0) {
      yield { type: 'compare', indices: [j - 1, j] };
      if (array[j - 1] > array[j]) {
        [array[j - 1], array[j]] = [array[j], array[j - 1]];
        yield { type: 'swap', indices: [j - 1, j] };
        j--;
      } else {
        break;
      }
    }
    yield { type: 'sorted', index: j };
  }
  yield { type: 'done' };
}
