---
created: "2026-05-03"
topic: "ソートアニメーション 設計"
type: note
tags: [design, sort-animation]
---

# ソートアニメーション 設計

## ファイル構成

```
sortSIM/
├── index.html
├── style.css
└── js/
    ├── main.js              ← UI制御・全パネル協調
    ├── SortPanel.js         ← パネル描画・統計管理
    └── algorithms/
        ├── bubble.js
        ├── selection.js
        ├── insertion.js
        └── quick.js
```

## 技術方針
- `<script type="module">` でESモジュール読み込み
- アルゴリズムはジェネレーター関数（`function*`）で実装
- 1 yield = 1ステップ（compare or swap）
- SortPanel が `.next()` してアニメーション駆動
- 速度制御: `setInterval` の間隔で調整

## yield ペイロード形式
```js
yield { type: 'compare', indices: [j, j+1] }
yield { type: 'swap', indices: [j, j+1] }
// ソート完了通知
yield { type: 'done' }
```

## SortPanel 責務
- 棒グラフ DOM 生成・更新
- 色分け: compare → 赤、sorted → 緑、default → グレー
- 比較回数・交換回数カウント表示

## クイックソート
- 再帰に `yield*` を使用
```js
function* quickSort(array, low = 0, high = array.length - 1) {
    if (low < high) {
        const pivot = yield* partition(array, low, high);
        yield* quickSort(array, low, pivot - 1);
        yield* quickSort(array, pivot + 1, high);
    }
}
```

## 並列実行
- 各 SortPanel が独立した setInterval を持つ
- スタートボタンで全パネル同時起動
- 共有データ: 同じ初期配列をコピーして各パネルに渡す
