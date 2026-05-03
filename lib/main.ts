import { SortPanel } from './SortPanel';
import { bubbleSort } from './algorithms/bubble';
import { combSort } from './algorithms/comb';
import { heapSort } from './algorithms/heap';
import { insertionSort } from './algorithms/insertion';
import { mergeSort } from './algorithms/merge';
import { quickSort } from './algorithms/quick';
import { selectionSort } from './algorithms/selection';
import { shellSort } from './algorithms/shell';
import type { PanelDefinition, PresetDefinition, PresetKey, RunState } from './types';

const PANEL_DEFINITIONS: PanelDefinition[] = [
  { containerId: 'bars-bubble', compareId: 'bubble-compare', swapId: 'bubble-swap', algorithm: bubbleSort, complexity: { average: 'O(n^2)', worst: 'O(n^2)' } },
  { containerId: 'bars-selection', compareId: 'selection-compare', swapId: 'selection-swap', algorithm: selectionSort, complexity: { average: 'O(n^2)', worst: 'O(n^2)' } },
  { containerId: 'bars-insertion', compareId: 'insertion-compare', swapId: 'insertion-swap', algorithm: insertionSort, complexity: { average: 'O(n^2)', worst: 'O(n^2)' } },
  { containerId: 'bars-shell', compareId: 'shell-compare', swapId: 'shell-swap', algorithm: shellSort, complexity: { average: 'O(n^1.5)', worst: 'O(n^2)' } },
  { containerId: 'bars-merge', compareId: 'merge-compare', swapId: 'merge-swap', algorithm: mergeSort, complexity: { average: 'O(n log n)', worst: 'O(n log n)' } },
  { containerId: 'bars-heap', compareId: 'heap-compare', swapId: 'heap-swap', algorithm: heapSort, complexity: { average: 'O(n log n)', worst: 'O(n log n)' } },
  { containerId: 'bars-quick', compareId: 'quick-compare', swapId: 'quick-swap', algorithm: quickSort, complexity: { average: 'O(n log n)', worst: 'O(n^2)' } },
  { containerId: 'bars-comb', compareId: 'comb-compare', swapId: 'comb-swap', algorithm: combSort, complexity: { average: 'O(n^2/2^p)', worst: 'O(n^2)' } },
];

const PRESET_DEFINITIONS: PresetDefinition[] = [
  { key: 'random', buttonId: 'btn-random' },
  { key: 'fewDup', buttonId: 'btn-few-dup' },
  { key: 'manyDup', buttonId: 'btn-many-dup' },
  { key: 'sorted', buttonId: 'btn-sorted' },
  { key: 'reversed', buttonId: 'btn-reversed' },
];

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
  const arr = Array.from({ length: size }, (_, i) => base[i % uniqueCount]);
  return shuffle(arr);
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

const PRESET_GENERATORS: Record<PresetKey, (size: number) => number[]> = {
  random: generateRandom,
  fewDup: generateFewDuplicates,
  manyDup: generateManyDuplicates,
  sorted: generateSorted,
  reversed: generateReversed,
};

function speedToInterval(speed: number): number {
  return Math.round(305 - speed * 30);
}

export function mountSortVisualizer(root: Document = document): () => void {
  const sizeSliderCandidate = root.getElementById('size-slider');
  const sizeLabelCandidate = root.getElementById('size-label');
  const speedSliderCandidate = root.getElementById('speed-slider');
  const speedLabelCandidate = root.getElementById('speed-label');
  const btnStartCandidate = root.getElementById('btn-start');
  const btnResetCandidate = root.getElementById('btn-reset');

  if (!(sizeSliderCandidate instanceof HTMLInputElement)
    || !(sizeLabelCandidate instanceof HTMLElement)
    || !(speedSliderCandidate instanceof HTMLInputElement)
    || !(speedLabelCandidate instanceof HTMLElement)
    || !(btnStartCandidate instanceof HTMLButtonElement)
    || !(btnResetCandidate instanceof HTMLButtonElement)) {
    return () => {};
  }

  const sizeSlider = sizeSliderCandidate;
  const sizeLabel = sizeLabelCandidate;
  const speedSlider = speedSliderCandidate;
  const speedLabel = speedLabelCandidate;
  const btnStart = btnStartCandidate;
  const btnReset = btnResetCandidate;

  const presetButtons = {} as Record<PresetKey, HTMLButtonElement>;
  for (const { key, buttonId } of PRESET_DEFINITIONS) {
    const button = root.getElementById(buttonId);
    if (!(button instanceof HTMLButtonElement)) {
      return () => {};
    }
    presetButtons[key] = button;
  }

  let currentArray: number[] = [];
  let currentPresetKey: PresetKey = 'random';
  let runState: RunState = 'idle';
  let isCompleted = false;
  let doneCount = 0;

  const panels = PANEL_DEFINITIONS.map(({ containerId, compareId, swapId }) =>
    new SortPanel({ containerId, compareId, swapId, onDone: onPanelDone }),
  );

  function getCurrentSize(): number {
    return Number(sizeSlider.value);
  }

  function getCurrentInterval(): number {
    return speedToInterval(Number(speedSlider.value));
  }

  function generateArrayByPreset(presetKey: PresetKey, size: number = getCurrentSize()): number[] {
    const generator = PRESET_GENERATORS[presetKey] || PRESET_GENERATORS.random;
    return generator(size);
  }

  function setActivePresetButton(presetKey: PresetKey): void {
    Object.entries(presetButtons).forEach(([key, button]) => {
      button.classList.toggle('active', key === presetKey);
    });
  }

  function applyArray(arr: number[], presetKey: PresetKey = currentPresetKey): void {
    if (isCompleted) {
      isCompleted = false;
      updateStartButton();
    }
    currentArray = arr;
    currentPresetKey = presetKey;
    panels.forEach((panel) => panel.setArray(arr));
    setActivePresetButton(currentPresetKey);
  }

  function setPresetButtonsDisabled(disabled: boolean): void {
    Object.values(presetButtons).forEach((button) => {
      button.disabled = disabled;
    });
  }

  function updateStartButton(): void {
    if (isCompleted) {
      btnStart.textContent = '✓ 完了';
      btnStart.classList.remove('running');
      btnStart.disabled = true;
      return;
    }

    btnStart.disabled = false;
    switch (runState) {
      case 'running':
        btnStart.textContent = '⏸ 一時停止';
        btnStart.classList.add('running');
        break;
      case 'paused':
        btnStart.textContent = '▶ 再開';
        btnStart.classList.remove('running');
        break;
      default:
        btnStart.textContent = '▶ スタート';
        btnStart.classList.remove('running');
        break;
    }
  }

  function renderPanelComplexities(): void {
    PANEL_DEFINITIONS.forEach(({ containerId, complexity }) => {
      const panel = root.getElementById(containerId)?.closest('.panel');
      if (!panel || !complexity) return;

      let complexityEl = panel.querySelector('.complexity') as HTMLElement | null;
      if (!complexityEl) {
        complexityEl = root.createElement('div');
        complexityEl.className = 'complexity';
        panel.querySelector('.panel-header')?.insertAdjacentElement('afterend', complexityEl);
      }

      complexityEl.innerHTML = `
        <span>平均: <strong>${complexity.average}</strong></span>
        <span>最悪: <strong>${complexity.worst}</strong></span>
      `;
    });
  }

  function onPanelDone(): void {
    doneCount++;
    if (doneCount === panels.length) {
      runState = 'idle';
      isCompleted = true;
      updateStartButton();
      setPresetButtonsDisabled(false);
      sizeSlider.disabled = false;
    }
  }

  function reset(): void {
    panels.forEach((panel) => panel.stop());
    runState = 'idle';
    isCompleted = false;
    updateStartButton();
    setPresetButtonsDisabled(false);
    sizeSlider.disabled = false;
    applyArray(currentArray, currentPresetKey);
  }

  function start(): void {
    doneCount = 0;
    isCompleted = false;
    const interval = getCurrentInterval();
    panels.forEach((panel, index) => panel.start(PANEL_DEFINITIONS[index].algorithm, interval));
    runState = 'running';
    updateStartButton();
    setPresetButtonsDisabled(true);
    sizeSlider.disabled = true;
  }

  function pause(): void {
    panels.forEach((panel) => panel.pause());
    runState = 'paused';
    updateStartButton();
  }

  function resume(): void {
    const interval = getCurrentInterval();
    panels.forEach((panel) => panel.resume(interval));
    runState = 'running';
    updateStartButton();
  }

  const onSizeInput = () => {
    sizeLabel.textContent = sizeSlider.value;
    applyArray(generateArrayByPreset(currentPresetKey), currentPresetKey);
  };

  const onSpeedInput = () => {
    speedLabel.textContent = speedSlider.value;
    if (runState === 'running') {
      const interval = getCurrentInterval();
      panels.forEach((panel) => panel.updateSpeed(interval));
    }
  };

  const presetHandlers: Record<PresetKey, () => void> = {
    random: () => applyArray(generateArrayByPreset('random'), 'random'),
    fewDup: () => applyArray(generateArrayByPreset('fewDup'), 'fewDup'),
    manyDup: () => applyArray(generateArrayByPreset('manyDup'), 'manyDup'),
    sorted: () => applyArray(generateArrayByPreset('sorted'), 'sorted'),
    reversed: () => applyArray(generateArrayByPreset('reversed'), 'reversed'),
  };

  const onStartClick = () => {
    if (runState === 'idle') {
      start();
    } else if (runState === 'running') {
      pause();
    } else {
      resume();
    }
  };

  renderPanelComplexities();
  applyArray(generateArrayByPreset(currentPresetKey), currentPresetKey);
  updateStartButton();

  sizeSlider.addEventListener('input', onSizeInput);
  speedSlider.addEventListener('input', onSpeedInput);

  PRESET_DEFINITIONS.forEach(({ key }) => {
    presetButtons[key].addEventListener('click', presetHandlers[key]);
  });

  btnStart.addEventListener('click', onStartClick);
  btnReset.addEventListener('click', reset);

  return () => {
    sizeSlider.removeEventListener('input', onSizeInput);
    speedSlider.removeEventListener('input', onSpeedInput);

    PRESET_DEFINITIONS.forEach(({ key }) => {
      presetButtons[key].removeEventListener('click', presetHandlers[key]);
    });

    btnStart.removeEventListener('click', onStartClick);
    btnReset.removeEventListener('click', reset);
    panels.forEach((panel) => panel.stop());
  };
}
