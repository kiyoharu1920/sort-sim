export type SortStep =
  | { type: 'compare' | 'swap' | 'place'; indices: number[] }
  | { type: 'sorted' | 'pivot'; index: number }
  | { type: 'done' };

export type SortAlgorithm = (array: number[]) => Generator<SortStep, void, unknown>;

export type RunState = 'idle' | 'running' | 'paused';
export type PresetKey = 'random' | 'fewDup' | 'manyDup' | 'sorted' | 'reversed';

export interface ComplexityLabel {
  average: string;
  worst: string;
}

export interface PanelDefinition {
  containerId: string;
  compareId: string;
  swapId: string;
  algorithm: SortAlgorithm;
  complexity: ComplexityLabel;
}

export interface PresetDefinition {
  key: PresetKey;
  buttonId: string;
}
