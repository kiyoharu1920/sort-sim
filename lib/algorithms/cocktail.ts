/** シェーカー（カクテル）ソートのステップを逐次生成する。 */
import type { SortStep } from '../types';

export function* cocktailSort(array: number[]): Generator<SortStep, void, unknown> {
  const n = array.length;
  if (n <= 1) {
    if (n === 1) yield { type: 'sorted', index: 0 };
    yield { type: 'done' };
    return;
  }
  let left = 0;
  let right = n - 1;

  while (left < right) {
    let swapped = false;
    for (let i = left; i < right; i++) {
      yield { type: 'compare', indices: [i, i + 1] };
      if (array[i] > array[i + 1]) {
        [array[i], array[i + 1]] = [array[i + 1], array[i]];
        yield { type: 'swap', indices: [i, i + 1] };
        swapped = true;
      }
    }
    yield { type: 'sorted', index: right };
    right--;
    if (!swapped) break;

    swapped = false;
    for (let i = right; i > left; i--) {
      yield { type: 'compare', indices: [i - 1, i] };
      if (array[i - 1] > array[i]) {
        [array[i - 1], array[i]] = [array[i], array[i - 1]];
        yield { type: 'swap', indices: [i - 1, i] };
        swapped = true;
      }
    }
    yield { type: 'sorted', index: left };
    left++;
    if (!swapped) break;
  }

  for (let i = left; i <= right; i++) {
    yield { type: 'sorted', index: i };
  }
  yield { type: 'done' };
}
