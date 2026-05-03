import type { SortAlgorithm, SortStep } from './types';

interface SortPanelParams {
  containerId: string;
  compareId: string;
  swapId: string;
  onDone?: (() => void) | null;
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
  private onDone: (() => void) | null;
  private compareCount = 0;
  private swapCount = 0;
  private sortedIndices = new Set<number>();
  private array: number[] = [];
  private intervalId: ReturnType<typeof setInterval> | null = null;
  private generator: Generator<SortStep, void, unknown> | null = null;
  private activeIndices: number[] = [];
  private pivotIndex = -1;

  constructor({ containerId, compareId, swapId, onDone }: SortPanelParams) {
    const container = document.getElementById(containerId);
    const compareEl = document.getElementById(compareId);
    const swapEl = document.getElementById(swapId);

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
    this.compareCount = 0;
    this.swapCount = 0;
    this.sortedIndices = new Set<number>();
    this.activeIndices = [];
    this.pivotIndex = -1;
    this.panel.classList.remove('done');
    this.updateStats();
    this.render();
  }

  start(generatorFn: SortAlgorithm, intervalMs: number): void {
    this.generator = generatorFn(this.array);
    this.intervalId = setInterval(() => this.step(), intervalMs);
  }

  pause(): void {
    if (this.intervalId !== null) {
      clearInterval(this.intervalId);
      this.intervalId = null;
    }
  }

  resume(intervalMs: number): void {
    if (!this.generator || this.intervalId !== null) return;
    this.intervalId = setInterval(() => this.step(), intervalMs);
  }

  stop(): void {
    if (this.intervalId !== null) {
      clearInterval(this.intervalId);
      this.intervalId = null;
    }
    this.generator = null;
  }

  updateSpeed(intervalMs: number): void {
    if (this.intervalId !== null) {
      clearInterval(this.intervalId);
      this.intervalId = setInterval(() => this.step(), intervalMs);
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
      case 'done':
        break;
      default:
        break;
    }

    this.updateStats();
  }

  private finish(): void {
    if (this.intervalId !== null) {
      clearInterval(this.intervalId);
      this.intervalId = null;
    }

    this.activeIndices = [];
    this.pivotIndex = -1;

    for (let i = 0; i < this.array.length; i++) {
      this.sortedIndices.add(i);
    }

    this.panel.classList.add('done');
    this.render();
    this.onDone?.();
  }

  private render(): void {
    const bars = this.container.children;
    const max = this.array.length > 0 ? Math.max(...this.array) : 1;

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
    const max = this.array.length > 0 ? Math.max(...this.array) : 1;

    for (let i = 0; i < this.array.length; i++) {
      const bar = document.createElement('div');
      bar.className = 'bar';
      bar.style.height = `${(this.array[i] / max) * 100}%`;
      this.container.appendChild(bar);
    }
  }

  private updateStats(): void {
    this.compareEl.textContent = String(this.compareCount);
    this.swapEl.textContent = String(this.swapCount);
  }
}
