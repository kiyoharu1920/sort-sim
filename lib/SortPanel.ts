/** 1つのソートパネルの描画・進行管理を担当する。 */
import type { SortAlgorithm, SortStep } from './types';

interface SortPanelParams {
  root?: Document;
  containerId: string;
  compareId: string;
  swapId: string;
  onDone?: ((doneAtMs: number) => void) | null;
}

/**
 * 1ソート表示パネル担当クラス。
 * algorithm generator の step イベント受信、棒グラフと統計更新。
 */
export class SortPanel {
  private container: HTMLElement;
  private compareEl: HTMLElement;
  private swapEl: HTMLElement;
  private panel: HTMLElement;
  private onDone: ((doneAtMs: number) => void) | null;
  private compareCount = 0;
  private swapCount = 0;
  private sortedIndices = new Set<number>();
  private array: number[] = [];
  private maxValue = 1;
  private intervalId: ReturnType<typeof setInterval> | null = null;
  private generator: Generator<SortStep, void, unknown> | null = null;
  private activeIndices: number[] = [];
  private pivotIndex = -1;

  constructor({ root = document, containerId, compareId, swapId, onDone }: SortPanelParams) {
    const container = root.getElementById(containerId);
    const compareEl = root.getElementById(compareId);
    const swapEl = root.getElementById(swapId);

    if (!(container instanceof HTMLElement)) {
      throw new Error(`Missing container element: ${containerId}`);
    }
    if (!(compareEl instanceof HTMLElement)) {
      throw new Error(`Missing compare element: ${compareId}`);
    }
    if (!(swapEl instanceof HTMLElement)) {
      throw new Error(`Missing swap element: ${swapId}`);
    }

    const panel = container.closest('.panel');
    if (!(panel instanceof HTMLElement)) {
      throw new Error(`Missing panel wrapper for: ${containerId}`);
    }

    this.container = container;
    this.compareEl = compareEl;
    this.swapEl = swapEl;
    this.panel = panel;
    this.onDone = onDone ?? null;
  }

  setArray(array: number[]): void {
    this.array = [...array];
    this.maxValue = array.length > 0 ? Math.max(...array) : 1;
    this.resetProgressState();
    this.panel.classList.remove('done');
    this.updateStats();
    this.render();
  }

  start(generatorFn: SortAlgorithm, intervalMs: number): void {
    this.generator = generatorFn(this.array);
    this.startInterval(intervalMs);
  }

  pause(): void {
    this.clearIntervalTimer();
  }

  resume(intervalMs: number): void {
    if (!this.generator || this.intervalId !== null) return;
    this.startInterval(intervalMs);
  }

  stop(): void {
    this.clearIntervalTimer();
    this.generator = null;
  }

  updateSpeed(intervalMs: number): void {
    if (this.intervalId !== null) {
      this.clearIntervalTimer();
      this.startInterval(intervalMs);
    }
  }

  private step(): void {
    if (!this.generator) return;

    const { value, done } = this.generator.next();
    if (done || value?.type === 'done') {
      this.finish();
      return;
    }

    this.handleStep(value);
    this.render();
  }

  private handleStep(step: SortStep): void {
    switch (step.type) {
      case 'compare':
        this.activeIndices = step.indices;
        this.compareCount++;
        break;
      case 'swap':
        this.activeIndices = step.indices;
        this.swapCount++;
        break;
      case 'place':
        this.activeIndices = step.indices;
        break;
      case 'sorted':
        this.sortedIndices.add(step.index);
        this.activeIndices = [];
        break;
      case 'pivot':
        this.pivotIndex = step.index;
        this.activeIndices = [];
        break;
    }

    this.updateStats();
  }

  private finish(): void {
    this.clearIntervalTimer();
    this.activeIndices = [];
    this.pivotIndex = -1;
    this.markAllSorted();

    this.panel.classList.add('done');
    this.render();
    this.onDone?.(performance.now());
  }

  private startInterval(intervalMs: number): void {
    this.intervalId = setInterval(() => this.step(), intervalMs);
  }

  private clearIntervalTimer(): void {
    if (this.intervalId === null) return;
    clearInterval(this.intervalId);
    this.intervalId = null;
  }

  private render(): void {
    const bars = this.container.children;
    const max = this.maxValue;

    if (bars.length !== this.array.length) {
      this.rebuildBars();
      return;
    }

    const activeIndexSet = new Set(this.activeIndices);

    for (let i = 0; i < this.array.length; i++) {
      const bar = bars[i] as HTMLElement;
      bar.style.height = `${(this.array[i] / max) * 100}%`;
      bar.className = 'bar';

      if (this.sortedIndices.has(i)) {
        bar.classList.add('sorted');
      } else if (i === this.pivotIndex) {
        bar.classList.add('pivot');
      } else if (activeIndexSet.has(i)) {
        bar.classList.add('comparing');
      }
    }
  }

  private rebuildBars(): void {
    this.container.innerHTML = '';
    const max = this.maxValue;

    for (let i = 0; i < this.array.length; i++) {
      const bar = document.createElement('div');
      bar.className = 'bar';
      bar.style.height = `${(this.array[i] / max) * 100}%`;
      this.container.appendChild(bar);
    }
  }

  private resetProgressState(): void {
    this.compareCount = 0;
    this.swapCount = 0;
    this.sortedIndices = new Set<number>();
    this.activeIndices = [];
    this.pivotIndex = -1;
  }

  private markAllSorted(): void {
    for (let i = 0; i < this.array.length; i++) {
      this.sortedIndices.add(i);
    }
  }

  private updateStats(): void {
    this.compareEl.textContent = String(this.compareCount);
    this.swapEl.textContent = String(this.swapCount);
  }
}
