/** 可視化全体で共有する型定義。 */
export type SortStep =
  | { type: 'compare' | 'swap' | 'place'; indices: number[] }
  | { type: 'sorted' | 'pivot'; index: number }
  | { type: 'done' };

export type SortAlgorithm = (array: number[]) => Generator<SortStep, void, unknown>;

export type RunState = 'idle' | 'running' | 'paused' | 'completed';
export type PresetKey = 'random' | 'fewDup' | 'manyDup' | 'sorted' | 'reversed';
export type SortKey =
  | 'bubble'
  | 'selection'
  | 'insertion'
  | 'shell'
  | 'merge'
  | 'heap'
  | 'quick'
  | 'comb'
  | 'cocktail'
  | 'gnome'
  | 'oddEven'
  | 'bogo';

export interface ComplexityLabel {
  average: string;
  worst: string;
}

export interface PanelDefinition {
  key: SortKey;
  name: string;
  defaultEnabled?: boolean;
  swapLabel: string;
  panelId: string;
  selectorId: string;
  containerId: string;
  compareId: string;
  swapId: string;
  algorithm: SortAlgorithm;
  complexity: ComplexityLabel;
}

export interface PresetDefinition {
  key: PresetKey;
  label: string;
  buttonId: string;
}
