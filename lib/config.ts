/** ソート一覧・表示名・計算量など、パネル構成の設定。 */
import { bubbleSort } from './algorithms/bubble';
import { bogoSort } from './algorithms/bogo';
import { cocktailSort } from './algorithms/cocktail';
import { combSort } from './algorithms/comb';
import { gnomeSort } from './algorithms/gnome';
import { heapSort } from './algorithms/heap';
import { insertionSort } from './algorithms/insertion';
import { mergeSort } from './algorithms/merge';
import { oddEvenSort } from './algorithms/oddEven';
import { quickSort } from './algorithms/quick';
import { selectionSort } from './algorithms/selection';
import { shellSort } from './algorithms/shell';
import type { PanelDefinition, PresetDefinition, SortAlgorithm, SortKey, ComplexityLabel } from './types';

function panel(
  key: SortKey,
  name: string,
  algorithm: SortAlgorithm,
  complexity: ComplexityLabel,
  swapLabel = '交換',
  defaultEnabled = true,
): PanelDefinition {
  return {
    key, name, swapLabel, algorithm, complexity, defaultEnabled,
    panelId:     `panel-${key}`,
    selectorId:  `show-${key}`,
    containerId: `bars-${key}`,
    compareId:   `${key}-compare`,
    swapId:      `${key}-swap`,
  };
}

export const PANEL_DEFINITIONS: PanelDefinition[] = [
  panel('bubble',    'バブルソート',   bubbleSort,    { average: 'O(n²)',       worst: 'O(n²)' }),
  panel('selection', '選択ソート',     selectionSort, { average: 'O(n²)',       worst: 'O(n²)' }),
  panel('insertion', '挿入ソート',     insertionSort, { average: 'O(n²)',       worst: 'O(n²)' }),
  panel('shell',     'シェルソート',   shellSort,     { average: 'O(n^1.5)',    worst: 'O(n²)' }),
  panel('merge',     'マージソート',   mergeSort,     { average: 'O(n log n)',  worst: 'O(n log n)' }, '配置'),
  panel('heap',      'ヒープソート',   heapSort,      { average: 'O(n log n)',  worst: 'O(n log n)' }),
  panel('quick',     'クイックソート', quickSort,     { average: 'O(n log n)',  worst: 'O(n²)' }),
  panel('comb',      'コムソート',     combSort,      { average: 'O(n²/2^p)',   worst: 'O(n²)' }),
  panel('cocktail',  'シェーカーソート', cocktailSort,{ average: 'O(n²)',       worst: 'O(n²)' }),
  panel('gnome',     'ノームソート',   gnomeSort,     { average: 'O(n²)',       worst: 'O(n²)' }),
  panel('oddEven',   '奇偶転置ソート', oddEvenSort,   { average: 'O(n²)',       worst: 'O(n²)' }),
  panel('bogo',      'ボゴソート',     bogoSort,      { average: 'O(n・n!)',    worst: '非現実的' }, 'シャッフル', false),
];

export const PRESET_DEFINITIONS: PresetDefinition[] = [
  { key: 'random',   label: 'ランダム',   buttonId: 'btn-random' },
  { key: 'fewDup',   label: '重複あり少',   buttonId: 'btn-few-dup' },
  { key: 'manyDup',  label: '重複あり多',   buttonId: 'btn-many-dup' },
  { key: 'sorted',   label: 'ソート済み', buttonId: 'btn-sorted' },
  { key: 'reversed', label: '逆順',       buttonId: 'btn-reversed' },
];
