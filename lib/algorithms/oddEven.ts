/** 奇偶転置ソートのステップを逐次生成する。 */
import type { SortStep } from '../types';

export function* oddEvenSort(array: number[]): Generator<SortStep, void, unknown> {
  const n = array.length;
  if (n <= 1) {
    if (n === 1) yield { type: 'sorted', index: 0 };
    yield { type: 'done' };
    return;
  }
  let sorted = false;

  while (!sorted) {
    sorted = true;
    for (let i = 1; i < n - 1; i += 2) {
      yield { type: 'compare', indices: [i, i + 1] };
      if (array[i] > array[i + 1]) {
        [array[i], array[i + 1]] = [array[i + 1], array[i]];
        yield { type: 'swap', indices: [i, i + 1] };
        sorted = false;
      }
    }
    for (let i = 0; i < n - 1; i += 2) {
      yield { type: 'compare', indices: [i, i + 1] };
      if (array[i] > array[i + 1]) {
        [array[i], array[i + 1]] = [array[i + 1], array[i]];
        yield { type: 'swap', indices: [i, i + 1] };
        sorted = false;
      }
    }
  }

  for (let i = 0; i < n; i++) {
    yield { type: 'sorted', index: i };
  }
  yield { type: 'done' };
}
