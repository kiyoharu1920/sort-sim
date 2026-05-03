/** ヒープソートのステップを逐次生成する。 */
import type { SortStep } from '../types';

function* heapify(array: number[], n: number, i: number): Generator<SortStep, void, unknown> {
  let largest = i;
  const left = 2 * i + 1;
  const right = 2 * i + 2;

  if (left < n) {
    yield { type: 'compare', indices: [left, largest] };
    if (array[left] > array[largest]) {
      largest = left;
    }
  }

  if (right < n) {
    yield { type: 'compare', indices: [right, largest] };
    if (array[right] > array[largest]) {
      largest = right;
    }
  }

  if (largest !== i) {
    [array[i], array[largest]] = [array[largest], array[i]];
    yield { type: 'swap', indices: [i, largest] };
    yield* heapify(array, n, largest);
  }
}

export function* heapSort(array: number[]): Generator<SortStep, void, unknown> {
  const n = array.length;
  if (n <= 1) {
    if (n === 1) yield { type: 'sorted', index: 0 };
    yield { type: 'done' };
    return;
  }

  for (let i = Math.floor(n / 2) - 1; i >= 0; i--) {
    yield* heapify(array, n, i);
  }

  for (let i = n - 1; i > 0; i--) {
    [array[0], array[i]] = [array[i], array[0]];
    yield { type: 'swap', indices: [0, i] };
    yield { type: 'sorted', index: i };
    yield* heapify(array, i, 0);
  }

  yield { type: 'sorted', index: 0 };
  yield { type: 'done' };
}
