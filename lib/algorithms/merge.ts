/** マージソートのステップを逐次生成する。 */
import type { SortStep } from '../types';

function* merge(array: number[], left: number, mid: number, right: number): Generator<SortStep, void, unknown> {
  const leftArr = array.slice(left, mid + 1);
  const rightArr = array.slice(mid + 1, right + 1);
  let i = 0;
  let j = 0;
  let k = left;

  while (i < leftArr.length && j < rightArr.length) {
    yield { type: 'compare', indices: [left + i, mid + 1 + j] };
    if (leftArr[i] <= rightArr[j]) {
      array[k] = leftArr[i++];
    } else {
      array[k] = rightArr[j++];
    }
    yield { type: 'place', indices: [k++] };
  }

  while (i < leftArr.length) {
    array[k] = leftArr[i++];
    yield { type: 'place', indices: [k++] };
  }

  while (j < rightArr.length) {
    array[k] = rightArr[j++];
    yield { type: 'place', indices: [k++] };
  }
}

function* mergeSortRange(array: number[], left: number, right: number): Generator<SortStep, void, unknown> {
  if (left >= right) return;
  const mid = Math.floor((left + right) / 2);
  yield* mergeSortRange(array, left, mid);
  yield* mergeSortRange(array, mid + 1, right);

  // 連結境界が既に整列順なら merge を省略できる。
  yield { type: 'compare', indices: [mid, mid + 1] };
  if (array[mid] <= array[mid + 1]) return;

  yield* merge(array, left, mid, right);
}

export function* mergeSort(array: number[]): Generator<SortStep, void, unknown> {
  if (array.length <= 1) {
    if (array.length === 1) yield { type: 'sorted', index: 0 };
    yield { type: 'done' };
    return;
  }
  yield* mergeSortRange(array, 0, array.length - 1);
  for (let i = 0; i < array.length; i++) {
    yield { type: 'sorted', index: i };
  }
  yield { type: 'done' };
}
