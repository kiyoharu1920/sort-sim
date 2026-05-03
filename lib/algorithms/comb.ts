/** コムソートのステップを逐次生成する。 */
import type { SortStep } from '../types';

export function* combSort(array: number[]): Generator<SortStep, void, unknown> {
  const n = array.length;
  if (n <= 1) {
    if (n === 1) yield { type: 'sorted', index: 0 };
    yield { type: 'done' };
    return;
  }
  let gap = n;
  const shrink = 1.3;
  let sorted = false;

  while (!sorted) {
    gap = Math.floor(gap / shrink);
    if (gap <= 1) {
      gap = 1;
      sorted = true;
    }

    for (let i = 0; i + gap < n; i++) {
      yield { type: 'compare', indices: [i, i + gap] };
      if (array[i] > array[i + gap]) {
        [array[i], array[i + gap]] = [array[i + gap], array[i]];
        yield { type: 'swap', indices: [i, i + gap] };
        sorted = false;
      }
    }
  }

  for (let i = 0; i < n; i++) {
    yield { type: 'sorted', index: i };
  }
  yield { type: 'done' };
}
