/** プリセット選択時に使う配列パターン生成。 */
import type { PresetKey } from './types';

function shuffle(arr: number[]): number[] {
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

function generateRandom(size: number): number[] {
  return shuffle(Array.from({ length: size }, (_, i) => Math.round(((i + 1) * 99) / size)));
}

function generateFewDuplicates(size: number): number[] {
  const uniqueCount = Math.max(Math.round(size * 0.7), 5);
  const base = Array.from({ length: uniqueCount }, (_, i) => Math.round(((i + 1) * 99) / uniqueCount));
  return shuffle(Array.from({ length: size }, (_, i) => base[i % uniqueCount]));
}

function generateManyDuplicates(size: number): number[] {
  const vals = [20, 45, 70, 90];
  return shuffle(Array.from({ length: size }, (_, i) => vals[i % vals.length]));
}

function generateSorted(size: number): number[] {
  return Array.from({ length: size }, (_, i) => Math.round(((i + 1) * 99) / size));
}

function generateReversed(size: number): number[] {
  return generateSorted(size).reverse();
}

export const PRESET_GENERATORS: Record<PresetKey, (size: number) => number[]> = {
  random: generateRandom,
  fewDup: generateFewDuplicates,
  manyDup: generateManyDuplicates,
  sorted: generateSorted,
  reversed: generateReversed,
};
