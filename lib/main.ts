/** ソートビジュアライザの状態遷移とUIイベントを統括するエントリ。 */
import { SortPanel } from './SortPanel';
import { PANEL_DEFINITIONS, PRESET_DEFINITIONS } from './config';
import { PRESET_GENERATORS } from './arrayGenerators';
import type { PresetKey, RunState, SortAlgorithm, SortKey } from './types';

function speedToInterval(speed: number): number {
  return Math.round(305 - speed * 30);
}

function getEl<T extends HTMLElement>(
  root: Document,
  id: string,
  Type: abstract new (...args: never[]) => T,
): T | null {
  const el = root.getElementById(id);
  return el instanceof Type ? el : null;
}

const PANEL_HIDE_MS = 320;
const PANEL_MOVE_EPSILON = 0.5;

interface PanelPosition {
  left: number;
  top: number;
}

interface PanelRuntime {
  key: SortKey;
  algorithm: SortAlgorithm;
  panel: SortPanel;
  panelElement: HTMLElement;
  selector: HTMLInputElement;
  hideTimer: ReturnType<typeof setTimeout> | null;
}

type PanelAction = (runtime: PanelRuntime) => void;
type DoneEvent = { key: SortKey; doneAtMs: number };

interface CoreElements {
  sizeSlider: HTMLInputElement;
  sizeLabel: HTMLElement;
  speedSlider: HTMLInputElement;
  speedLabel: HTMLElement;
  completionRankToggle: HTMLInputElement;
  btnStart: HTMLButtonElement;
  btnReset: HTMLButtonElement;
}

function collectCoreElements(root: Document): CoreElements | null {
  const sizeSlider = getEl(root, 'size-slider', HTMLInputElement);
  const sizeLabel = getEl(root, 'size-label', HTMLElement);
  const speedSlider = getEl(root, 'speed-slider', HTMLInputElement);
  const speedLabel = getEl(root, 'speed-label', HTMLElement);
  const completionRankToggle = getEl(root, 'completion-rank-toggle', HTMLInputElement);
  const btnStart = getEl(root, 'btn-start', HTMLButtonElement);
  const btnReset = getEl(root, 'btn-reset', HTMLButtonElement);

  if (!sizeSlider || !sizeLabel || !speedSlider || !speedLabel || !completionRankToggle || !btnStart || !btnReset) {
    return null;
  }

  return { sizeSlider, sizeLabel, speedSlider, speedLabel, completionRankToggle, btnStart, btnReset };
}

function collectPresetButtons(root: Document): Record<PresetKey, HTMLButtonElement> | null {
  const buttons = {} as Partial<Record<PresetKey, HTMLButtonElement>>;
  for (const { key, buttonId } of PRESET_DEFINITIONS) {
    const button = getEl(root, buttonId, HTMLButtonElement);
    if (!button) return null;
    buttons[key] = button;
  }
  return buttons as Record<PresetKey, HTMLButtonElement>;
}

function buildPanelRuntimes(
  root: Document,
  onDone: (event: DoneEvent) => void,
): PanelRuntime[] | null {
  const runtimes: PanelRuntime[] = [];
  for (const def of PANEL_DEFINITIONS) {
    const panelElement = getEl(root, def.panelId, HTMLElement);
    const selector = getEl(root, def.selectorId, HTMLInputElement);
    if (!panelElement || !selector) return null;

    runtimes.push({
      key: def.key,
      algorithm: def.algorithm,
      panelElement,
      selector,
      hideTimer: null,
      panel: new SortPanel({
        root,
        containerId: def.containerId,
        compareId: def.compareId,
        swapId: def.swapId,
        onDone: (doneAtMs) => onDone({ key: def.key, doneAtMs }),
      }),
    });
  }
  return runtimes;
}

export function mountSortVisualizer(root: Document = document): () => void {
  const coreElements = collectCoreElements(root);
  if (!coreElements) return () => {};
  const { sizeSlider, sizeLabel, speedSlider, speedLabel, completionRankToggle, btnStart, btnReset } = coreElements;

  const presetButtonsCandidate = collectPresetButtons(root);
  if (!presetButtonsCandidate) return () => {};
  const presetButtons = presetButtonsCandidate;

  // ── State ──
  let currentArray: number[]  = [];
  let currentPresetKey: PresetKey = 'random';
  let runState: RunState      = 'idle';
  let doneCount               = 0;
  let activeRunKeys           = new Set<SortKey>();
  let completionOrder: SortKey[] = [];
  let rankByCompletionEnabled = completionRankToggle.checked;

  const panelRuntimesCandidate = buildPanelRuntimes(root, onDone);
  if (!panelRuntimesCandidate) return () => {};
  const panelRuntimes = panelRuntimesCandidate;
  const initialOrder = new Map<SortKey, number>(panelRuntimes.map(({ key }, idx) => [key, idx]));

  // ── Helpers ──

  const getCurrentSize     = () => Number(sizeSlider.value);
  const getCurrentInterval = () => speedToInterval(Number(speedSlider.value));

  function generateArray(presetKey: PresetKey, size = getCurrentSize()): number[] {
    return (PRESET_GENERATORS[presetKey] ?? PRESET_GENERATORS.random)(size);
  }

  function applyArray(arr: number[], presetKey: PresetKey = currentPresetKey): void {
    if (runState === 'completed') {
      setRunState('idle');
    }
    currentArray     = arr;
    currentPresetKey = presetKey;
    panelRuntimes.forEach(({ panel }) => panel.setArray(arr));
    Object.entries(presetButtons).forEach(([k, btn]) => btn.classList.toggle('active', k === presetKey));
  }

  function setPresetButtonsDisabled(disabled: boolean): void {
    Object.values(presetButtons).forEach((button) => { button.disabled = disabled; });
  }

  function setSortSelectorsDisabled(disabled: boolean): void {
    panelRuntimes.forEach(({ selector }) => { selector.disabled = disabled; });
  }

  function getSelectedKeys(): SortKey[] {
    return panelRuntimes.filter(({ selector }) => selector.checked).map(({ key }) => key);
  }

  function clearHideTimer(runtime: PanelRuntime): void {
    if (runtime.hideTimer !== null) {
      clearTimeout(runtime.hideTimer);
      runtime.hideTimer = null;
    }
  }

  function measureVisiblePanelPositions(): Map<SortKey, PanelPosition> {
    const positions = new Map<SortKey, PanelPosition>();
    panelRuntimes.forEach(({ key, panelElement, selector }) => {
      if (!selector.checked || panelElement.classList.contains('hidden-by-filter')) return;
      const rect = panelElement.getBoundingClientRect();
      positions.set(key, { left: rect.left, top: rect.top });
    });
    return positions;
  }

  function animatePanelMoves(previousPositions: Map<SortKey, PanelPosition>): void {
    const movingPanels: HTMLElement[] = [];

    panelRuntimes.forEach(({ key, panelElement, selector }) => {
      if (!selector.checked || panelElement.classList.contains('hidden-by-filter')) return;

      const previous = previousPositions.get(key);
      if (!previous) return;

      const current = panelElement.getBoundingClientRect();
      const dx = previous.left - current.left;
      const dy = previous.top - current.top;
      if (Math.abs(dx) < PANEL_MOVE_EPSILON && Math.abs(dy) < PANEL_MOVE_EPSILON) return;

      panelElement.style.transition = 'none';
      panelElement.style.transform = `translate(${dx}px, ${dy}px)`;
      movingPanels.push(panelElement);
    });

    if (movingPanels.length === 0) return;

    movingPanels[0].getBoundingClientRect();
    requestAnimationFrame(() => {
      movingPanels.forEach((panelElement) => {
        panelElement.style.transition = '';
        panelElement.style.transform = '';
      });
    });
  }

  function forEachActivePanel(callback: PanelAction): void {
    panelRuntimes.forEach((runtime) => {
      if (activeRunKeys.has(runtime.key)) callback(runtime);
    });
  }

  function resetRunTracking(): void {
    doneCount = 0;
    activeRunKeys = new Set();
    completionOrder = [];
  }

  function applyPanelOrder(): void {
    if (!rankByCompletionEnabled) {
      panelRuntimes.forEach((runtime) => {
        const base = initialOrder.get(runtime.key) ?? 0;
        runtime.panelElement.style.order = String(base);
      });
      return;
    }

    const completedRank = new Map<SortKey, number>(completionOrder.map((key, idx) => [key, idx]));
    const completedCount = completionOrder.length;

    panelRuntimes.forEach((runtime) => {
      const completed = completedRank.get(runtime.key);
      const base = initialOrder.get(runtime.key) ?? 0;
      runtime.panelElement.style.order = String(completed ?? (completedCount + base));
    });
  }

  function updateCompletionOrder(key: SortKey): void {
    if (completionOrder.includes(key)) return;
    completionOrder = [...completionOrder, key];
    if (!rankByCompletionEnabled) return;
    const previous = measureVisiblePanelPositions();
    applyPanelOrder();
    animatePanelMoves(previous);
  }

  function onCompletionRankToggleChange(): void {
    const previous = measureVisiblePanelPositions();
    rankByCompletionEnabled = completionRankToggle.checked;
    applyPanelOrder();
    animatePanelMoves(previous);
  }

  function setControlsLocked(locked: boolean): void {
    setPresetButtonsDisabled(locked);
    setSortSelectorsDisabled(locked);
    sizeSlider.disabled = locked;
  }

  function setRunState(nextState: RunState): void {
    runState = nextState;
    updateStartButton();
  }

  function updateStartButton(): void {
    if (runState === 'completed') {
      btnStart.textContent = '✓ 完了';
      btnStart.classList.remove('running');
      btnStart.disabled = true;
      return;
    }
    if (runState === 'idle' && getSelectedKeys().length === 0) {
      btnStart.textContent = '▶ スタート';
      btnStart.classList.remove('running');
      btnStart.disabled = true;
      return;
    }
    btnStart.disabled = false;
    if (runState === 'running') {
      btnStart.textContent = '⏸ 一時停止';
      btnStart.classList.add('running');
    } else if (runState === 'paused') {
      btnStart.textContent = '▶ 再開';
      btnStart.classList.remove('running');
    } else {
      btnStart.textContent = '▶ スタート';
      btnStart.classList.remove('running');
    }
  }

  function syncPanelVisibility(animate = true): void {
    panelRuntimes.forEach((runtime) => {
      const { panelElement, selector } = runtime;
      clearHideTimer(runtime);
      if (selector.checked) {
        panelElement.classList.remove('hidden-by-filter', 'hiding-by-filter');
        return;
      }
      if (!animate) {
        panelElement.classList.remove('hiding-by-filter');
        panelElement.classList.add('hidden-by-filter');
        return;
      }
      if (panelElement.classList.contains('hidden-by-filter')) return;
      panelElement.classList.add('hiding-by-filter');
      runtime.hideTimer = setTimeout(() => {
        const previousPositions = measureVisiblePanelPositions();
        panelElement.classList.remove('hiding-by-filter');
        panelElement.classList.add('hidden-by-filter');
        animatePanelMoves(previousPositions);
        runtime.hideTimer = null;
      }, PANEL_HIDE_MS);
    });
  }

  function renderComplexities(): void {
    for (const def of PANEL_DEFINITIONS) {
      const panelEl = root.getElementById(def.panelId);
      if (!panelEl) continue;
      let el = panelEl.querySelector('.complexity') as HTMLElement | null;
      if (!el) {
        el = root.createElement('div');
        el.className = 'complexity';
        panelEl.querySelector('.panel-header')?.insertAdjacentElement('afterend', el);
      }
      el.innerHTML =
        `<span>平均: <strong>${def.complexity.average}</strong></span>` +
        `<span>最悪: <strong>${def.complexity.worst}</strong></span>`;
    }
  }

  // ── State transitions ──

  function onDone(event: DoneEvent): void {
    if (runState !== 'running') return;
    doneCount++;
    updateCompletionOrder(event.key);
    if (doneCount === activeRunKeys.size && activeRunKeys.size > 0) {
      setRunState('completed');
      activeRunKeys = new Set();
      setControlsLocked(false);
    }
  }

  function reset(): void {
    const previous = measureVisiblePanelPositions();
    panelRuntimes.forEach(({ panel }) => panel.stop());
    setRunState('idle');
    resetRunTracking();
    applyPanelOrder();
    animatePanelMoves(previous);
    setControlsLocked(false);
    applyArray(currentArray, currentPresetKey);
  }

  function start(): void {
    const selected = getSelectedKeys();
    if (selected.length === 0) { updateStartButton(); return; }
    doneCount     = 0;
    activeRunKeys = new Set(selected);
    const interval = getCurrentInterval();
    forEachActivePanel(({ panel, algorithm }) => {
      panel.start(algorithm, interval);
    });
    completionOrder = [];
    applyPanelOrder();
    setRunState('running');
    setControlsLocked(true);
  }

  function pause(): void {
    forEachActivePanel(({ panel }) => panel.pause());
    setRunState('paused');
  }

  function resume(): void {
    const interval = getCurrentInterval();
    forEachActivePanel(({ panel }) => panel.resume(interval));
    setRunState('running');
  }

  // ── Event handlers ──

  const onSizeInput = () => {
    sizeLabel.textContent = sizeSlider.value;
    applyArray(generateArray(currentPresetKey));
  };

  const onSpeedInput = () => {
    speedLabel.textContent = speedSlider.value;
    if (runState === 'running') {
      const interval = getCurrentInterval();
      forEachActivePanel(({ panel }) => panel.updateSpeed(interval));
    }
  };

  const onSelectorChange = () => {
    syncPanelVisibility();
    if (runState === 'idle') updateStartButton();
    if (runState === 'completed') applyArray(currentArray, currentPresetKey);
  };

  const onStartClick = () => {
    switch (runState) {
      case 'idle':
        start();
        break;
      case 'running':
        pause();
        break;
      case 'paused':
        resume();
        break;
      default:
        break;
    }
  };

  // Preset handlers generated from PRESET_DEFINITIONS
  const presetHandlers = Object.fromEntries(
    PRESET_DEFINITIONS.map(({ key }) => [key, () => applyArray(generateArray(key), key)])
  ) as Record<PresetKey, () => void>;

  // ── Init ──

  renderComplexities();
  applyArray(generateArray(currentPresetKey));
  applyPanelOrder();
  syncPanelVisibility(false);
  updateStartButton();

  sizeSlider.addEventListener('input', onSizeInput);
  speedSlider.addEventListener('input', onSpeedInput);
  completionRankToggle.addEventListener('change', onCompletionRankToggleChange);
  btnStart.addEventListener('click', onStartClick);
  btnReset.addEventListener('click', reset);
  PRESET_DEFINITIONS.forEach(({ key }) => presetButtons[key].addEventListener('click', presetHandlers[key]));
  panelRuntimes.forEach(({ selector }) => selector.addEventListener('change', onSelectorChange));

  // ── Cleanup ──

  return () => {
    sizeSlider.removeEventListener('input', onSizeInput);
    speedSlider.removeEventListener('input', onSpeedInput);
    completionRankToggle.removeEventListener('change', onCompletionRankToggleChange);
    btnStart.removeEventListener('click', onStartClick);
    btnReset.removeEventListener('click', reset);
    PRESET_DEFINITIONS.forEach(({ key }) => presetButtons[key].removeEventListener('click', presetHandlers[key]));
    panelRuntimes.forEach((runtime) => {
      runtime.selector.removeEventListener('change', onSelectorChange);
      clearHideTimer(runtime);
    });
    panelRuntimes.forEach(({ panel }) => panel.stop());
  };
}
