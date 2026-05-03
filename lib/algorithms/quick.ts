/** クイックソートのステップを逐次生成する。 */
import type { SortStep } from '../types';

function* partition(array: number[], low: number, high: number): Generator<SortStep, number, unknown> {
  const pivot = array[high];
  yield { type: 'pivot', index: high };

  let i = low - 1;
  for (let j = low; j < high; j++) {
    yield { type: 'compare', indices: [j, high] };
    if (array[j] <= pivot) {
      i++;
      if (i !== j) {
        [array[i], array[j]] = [array[j], array[i]];
        yield { type: 'swap', indices: [i, j] };
      }
    }
  }

  if (i + 1 !== high) {
    [array[i + 1], array[high]] = [array[high], array[i + 1]];
    yield { type: 'swap', indices: [i + 1, high] };
  }

  yield { type: 'sorted', index: i + 1 };
  return i + 1;
}

function* quickSortRange(array: number[], low: number, high: number): Generator<SortStep, void, unknown> {
  if (low < high) {
    const pivotIdx = yield* partition(array, low, high);
    yield* quickSortRange(array, low, pivotIdx - 1);
    yield* quickSortRange(array, pivotIdx + 1, high);
  } else if (low === high) {
    yield { type: 'sorted', index: low };
  }
}

export function* quickSort(array: number[]): Generator<SortStep, void, unknown> {
  if (array.length <= 1) {
    if (array.length === 1) yield { type: 'sorted', index: 0 };
    yield { type: 'done' };
    return;
  }
  yield* quickSortRange(array, 0, array.length - 1);
  yield { type: 'done' };
}
