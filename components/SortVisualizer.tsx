'use client';

import { useEffect, useState } from 'react';
import { mountSortVisualizer } from '@/lib/main';
import { PANEL_DEFINITIONS, PRESET_DEFINITIONS } from '@/lib/config';

export function SortVisualizer() {
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);

  useEffect(() => {
    return mountSortVisualizer(document);
  }, []);

  return (
    <div id="app">
      <aside className={`left-sidebar${isSidebarCollapsed ? ' collapsed' : ''}`}>
        <div className="sidebar-header">
          <h2 className="sidebar-title">表示ソート</h2>
          <button
            type="button"
            className="sidebar-toggle"
            onClick={() => setIsSidebarCollapsed((prev) => !prev)}
            aria-expanded={!isSidebarCollapsed}
            aria-controls="sort-selector-list"
            aria-label={isSidebarCollapsed ? 'サイドバーを開く' : 'サイドバーを閉じる'}
          >
            {isSidebarCollapsed ? '⟫' : '⟪'}
          </button>
        </div>

        <div className="sort-selector-list" id="sort-selector-list" hidden={isSidebarCollapsed}>
          {PANEL_DEFINITIONS.map(({ key, name, selectorId, defaultEnabled }) => (
            <label key={key} className="sort-selector-item" htmlFor={selectorId}>
              <input type="checkbox" id={selectorId} defaultChecked={defaultEnabled ?? true} />
              <span className="selector-control" aria-hidden="true" />
              <span className="sort-name">{name}</span>
            </label>
          ))}
        </div>
      </aside>

      <div className="app-main">
        <header className="controls">
          <div className="control-row">
            <div className="control-group">
              <label htmlFor="size-slider">
                配列サイズ
                <input type="range" id="size-slider" min="10" max="100" defaultValue="40" />
                <span id="size-label">40</span>
              </label>
            </div>
            <div className="control-group">
              <label htmlFor="speed-slider">
                速度
                <input type="range" id="speed-slider" min="1" max="10" defaultValue="5" />
                <span id="speed-label">5</span>
              </label>
            </div>
            <div className="control-group buttons">
              <button id="btn-start" type="button">▶ スタート</button>
              <button id="btn-reset" type="button">リセット</button>
            </div>
          </div>

          <div className="control-row presets">
            <span className="preset-label">配列パターン:</span>
            {PRESET_DEFINITIONS.map(({ key, label, buttonId }) => (
              <button key={key} id={buttonId} type="button">{label}</button>
            ))}
            <label className="toggle-option" htmlFor="completion-rank-toggle">
              <input id="completion-rank-toggle" type="checkbox" defaultChecked />
              <span className="toggle-option-track" aria-hidden="true">
                <span className="toggle-option-thumb" />
              </span>
              <span className="toggle-option-text">完了順で並び替え</span>
              <span className="toggle-option-badge" aria-hidden="true">AUTO</span>
            </label>
          </div>
        </header>

        <main className="panels-wrapper">
          <div className="panels">
            {PANEL_DEFINITIONS.map(({ key, name, panelId, compareId, swapId, swapLabel, containerId }) => (
              <div key={key} className="panel" id={panelId}>
                <div className="panel-header">
                  <h2>{name}</h2>
                  <div className="stats">
                    <span>比較: <strong id={compareId}>0</strong></span>
                    <span>{swapLabel}: <strong id={swapId}>0</strong></span>
                  </div>
                </div>
                <div className="bars-container" id={containerId} />
              </div>
            ))}
          </div>
        </main>
      </div>
    </div>
  );
}
