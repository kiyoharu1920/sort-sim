/** シェルソートのステップを逐次生成する。 */
import type { SortStep } from '../types';

export function* shellSort(array: number[]): Generator<SortStep, void, unknown> {
  const n = array.length;
  if (n <= 1) {
    if (n === 1) yield { type: 'sorted', index: 0 };
    yield { type: 'done' };
    return;
  }
  let gap = Math.floor(n / 2);

  while (gap > 0) {
    for (let i = gap; i < n; i++) {
      let j = i;
      while (j >= gap) {
        yield { type: 'compare', indices: [j - gap, j] };
        if (array[j - gap] > array[j]) {
          [array[j - gap], array[j]] = [array[j], array[j - gap]];
          yield { type: 'swap', indices: [j - gap, j] };
          j -= gap;
        } else {
          break;
        }
      }
    }
    gap = Math.floor(gap / 2);
  }

  for (let i = 0; i < n; i++) {
    yield { type: 'sorted', index: i };
  }
  yield { type: 'done' };
}
