'use client';

import { useEffect } from 'react';
import { mountSortVisualizer } from '@/lib/main';

export function SortVisualizer() {
  useEffect(() => {
    return mountSortVisualizer(document);
  }, []);

  return (
    <div id="app">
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
          <button id="btn-random" type="button">ランダム</button>
          <button id="btn-few-dup" type="button">重複あり</button>
          <button id="btn-many-dup" type="button">重複多い</button>
          <button id="btn-sorted" type="button">ソート済み</button>
          <button id="btn-reversed" type="button">逆順</button>
        </div>
      </header>

      <main className="panels-wrapper">
        <div className="panels-group">
          <div className="panels">
            <div className="panel" id="panel-bubble">
              <div className="panel-header">
                <h2>バブルソート</h2>
                <div className="stats">
                  <span>比較: <strong id="bubble-compare">0</strong></span>
                  <span>交換: <strong id="bubble-swap">0</strong></span>
                </div>
              </div>
              <div className="bars-container" id="bars-bubble" />
            </div>

            <div className="panel" id="panel-selection">
              <div className="panel-header">
                <h2>選択ソート</h2>
                <div className="stats">
                  <span>比較: <strong id="selection-compare">0</strong></span>
                  <span>交換: <strong id="selection-swap">0</strong></span>
                </div>
              </div>
              <div className="bars-container" id="bars-selection" />
            </div>

            <div className="panel" id="panel-insertion">
              <div className="panel-header">
                <h2>挿入ソート</h2>
                <div className="stats">
                  <span>比較: <strong id="insertion-compare">0</strong></span>
                  <span>交換: <strong id="insertion-swap">0</strong></span>
                </div>
              </div>
              <div className="bars-container" id="bars-insertion" />
            </div>

            <div className="panel" id="panel-shell">
              <div className="panel-header">
                <h2>シェルソート</h2>
                <div className="stats">
                  <span>比較: <strong id="shell-compare">0</strong></span>
                  <span>交換: <strong id="shell-swap">0</strong></span>
                </div>
              </div>
              <div className="bars-container" id="bars-shell" />
            </div>
          </div>
        </div>

        <div className="panels-group">
          <div className="panels">
            <div className="panel" id="panel-merge">
              <div className="panel-header">
                <h2>マージソート</h2>
                <div className="stats">
                  <span>比較: <strong id="merge-compare">0</strong></span>
                  <span>配置: <strong id="merge-swap">0</strong></span>
                </div>
              </div>
              <div className="bars-container" id="bars-merge" />
            </div>

            <div className="panel" id="panel-heap">
              <div className="panel-header">
                <h2>ヒープソート</h2>
                <div className="stats">
                  <span>比較: <strong id="heap-compare">0</strong></span>
                  <span>交換: <strong id="heap-swap">0</strong></span>
                </div>
              </div>
              <div className="bars-container" id="bars-heap" />
            </div>

            <div className="panel" id="panel-quick">
              <div className="panel-header">
                <h2>クイックソート</h2>
                <div className="stats">
                  <span>比較: <strong id="quick-compare">0</strong></span>
                  <span>交換: <strong id="quick-swap">0</strong></span>
                </div>
              </div>
              <div className="bars-container" id="bars-quick" />
            </div>

            <div className="panel" id="panel-comb">
              <div className="panel-header">
                <h2>コムソート</h2>
                <div className="stats">
                  <span>比較: <strong id="comb-compare">0</strong></span>
                  <span>交換: <strong id="comb-swap">0</strong></span>
                </div>
              </div>
              <div className="bars-container" id="bars-comb" />
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}


