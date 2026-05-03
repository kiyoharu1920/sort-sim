/** ノームソートのステップを逐次生成する。 */
import type { SortStep } from '../types';

export function* gnomeSort(array: number[]): Generator<SortStep, void, unknown> {
  const n = array.length;
  if (n <= 1) {
    if (n === 1) yield { type: 'sorted', index: 0 };
    yield { type: 'done' };
    return;
  }
  let i = 1;

  while (i < n) {
    yield { type: 'compare', indices: [i - 1, i] };
    if (array[i - 1] <= array[i]) {
      i++;
      continue;
    }
    [array[i - 1], array[i]] = [array[i], array[i - 1]];
    yield { type: 'swap', indices: [i - 1, i] };
    if (i > 1) i--;
  }

  for (let j = 0; j < n; j++) {
    yield { type: 'sorted', index: j };
  }
  yield { type: 'done' };
}
