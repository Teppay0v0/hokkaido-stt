# 04. デザイン仕様書

実装者向けの技術仕様。`src/index.html` の各セクションがどのような構造・挙動になっているかを記述。

---

## ファイル構成

現在は単一HTMLファイル（`src/index.html`）に全てが含まれています：
- HTML構造
- インラインCSS（`<style>`タグ内）
- インラインJavaScript（`<script>`タグ内）
- Base64エンコードされた画像

### 推奨される本番化の流れ

```
src/
├── index.html              HTMLのみ
├── css/
│   ├── reset.css
│   ├── variables.css       ← CSS変数（カラー、フォント等）
│   ├── components.css      ← 各セクションのスタイル
│   └── responsive.css      ← レスポンシブ対応
├── js/
│   ├── slider.js           ← Heroスライダー
│   ├── reveal.js           ← スクロールリビール
│   └── faq.js              ← FAQ アコーディオン
└── assets/
    └── images/             ← 画像を外部ファイル化
```

---

## CSSアーキテクチャ

### CSS変数（`:root`に定義済み）

```css
:root {
  /* 背景 */
  --bg: #f6fafb;
  --bg-2: #eaf3f6;
  --bg-3: #dbeaf0;

  /* テキスト */
  --ink: #0f2a36;
  --ink-soft: #3d5d6c;
  --ink-mute: #7a96a3;

  /* アクセント */
  --sky: #7ec0d6;
  --sky-deep: #3d8aa4;
  --sky-light: #c8e3ec;
  --gold: #b8923d;
  --gold-soft: #d4b366;
  --gold-deep: #8a6c25;

  /* ライン */
  --line: rgba(61,138,164,.18);
  --line-strong: rgba(61,138,164,.35);
  --line-gold: rgba(184,146,61,.35);

  /* フォント */
  --serif-en: 'Cormorant Garamond', serif;
  --serif-en-italic: 'Cormorant', serif;
  --serif-jp: 'Noto Serif JP', serif;
}
```

### フォント読み込み

Google Fonts から読み込み：
```html
<link href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:wght@300;400;500;600&family=Noto+Serif+JP:wght@200;300;400;500;600&family=Cormorant:ital,wght@1,300;1,400&display=swap" rel="stylesheet">
```

> 本番環境では Self-host（フォントを自社サーバーから配信）を推奨。表示速度向上のため。

---

## レスポンシブ ブレークポイント

```css
@media (max-width: 980px) {
  /* スマホ・小タブレット用 */
}
```

現在は単一ブレークポイント。必要に応じて以下を追加検討：
- 768px（タブレット）
- 1280px（大型ディスプレイ）

---

## 各セクション実装ノート

### Hero（スライダー）

**構造**：
- `.hero-slides` 内に3枚の `.hero-slide`（背景画像）
- `.active` クラスで表示切替
- `.hero-overlay` でグラデーション + 中央ビネット
- ノイズフィルター（SVG）でフィルム感を追加

**動作**（JavaScript）：
- 6秒間隔で自動切替（`INTERVAL = 6000`）
- インジケータークリックで手動切替可能
- タブ非表示時は停止（バッテリー節約）
- Ken Burns効果（CSS transform で8秒かけてゆっくりズーム）

**重要なCSSポイント**：
- 文字は `text-shadow` で2段階（直近 + 拡散）の影
- オーバーレイは2層（楕円ビネット + 上下グラデ）

### Wellness カード

**構造**：
- 2x2グリッド（PC）→ 1列（SP）
- 各カード：番号 / 日本語タイトル / 英語サブ / 説明文 / 特徴リスト

**ホバー効果**：
- `transform: translateY(-6px)` で浮き上がり
- 上端に金色の細いライン（グラデーション）
- ボーダー色がゴールドへ変化

### Seasons カード

**構造**：
- 4列グリッド（PC）→ 2列（SP）
- 通常時：白背景 + テキスト
- ホバー時：背景画像フェードイン + テキスト白色化

**注意点**：
- 画像はインラインstyle属性で指定（差し替え時は注意）
- ホバー時のテキスト色は `:hover .season-content *` で全体に適用

### FAQ アコーディオン

**動作**：
- ボタンクリックで `.open` クラスをトグル
- `max-height` トランジションで開閉
- `+` マークが回転して `×` 風に変化（`::after` 要素）

**注意点**：
- 開閉時の高さ：`max-height: 400px`
- 長い回答は調整が必要

### スクロールリビール

**構造**：
- `.reveal` クラスを付けた要素が対象
- IntersectionObserver で監視
- 画面に入ったら `.in` クラス付与で表示

**カスタマイズ**：
- `threshold: 0.12` — 要素の12%が見えたら発火
- `setTimeout(() => ..., i * 60)` — 60ms単位で遅延、連続感を出す

---

## アクセシビリティ チェックリスト

### 完了済み
- [x] `aria-label` をインジケーターに付与
- [x] セマンティックHTML（`<header>`, `<section>`, `<footer>`, `<nav>`）
- [x] カラーコントラスト比 4.5:1 以上を意識した配色

### 要対応
- [ ] FAQボタンに `aria-expanded` 追加
- [ ] スライダーに `aria-live="polite"` で読み上げ対応
- [ ] フォーカス可視化（`:focus-visible` スタイル）
- [ ] スキップリンク（メインコンテンツへのジャンプ）
- [ ] ハンバーガーメニュー実装時のキーボード対応

---

## パフォーマンス最適化（要対応）

### 現状の課題
- 画像がbase64でHTMLに埋め込まれている（プロトタイプ用）
- ファイルサイズ約1.9MB

### 本番に向けた改善案
1. **画像を外部ファイル化** — base64 → `<img src="...">` に戻す
2. **WebP形式へ変換** — JPEG比で30〜40%軽量化
3. **遅延読み込み** — `loading="lazy"` を Hero以外の画像に
4. **CDN配信** — Cloudflare、Vercel等で配信
5. **画像のサイズ最適化** — Hero用2400px、セクション用1600pxに
6. **フォントの Self-host** — Google Fonts → 自社サーバー

### 目標値
- Lighthouse Performance スコア 90以上
- LCP（Largest Contentful Paint）2.5秒以下
- CLS（Cumulative Layout Shift）0.1以下

---

## SEO / メタデータ（要追加）

現状 `<title>` のみ。本番化時に追加が必要：

```html
<meta name="description" content="北海道信達は、北海道に特化したオーダーメイド旅行の専門会社です。富裕層向けの高級プライベートツアー、ウェルネス・医療ツーリズムをご提案。">
<meta name="keywords" content="北海道,オーダーメイド旅行,ウェルネスツーリズム,医療ツーリズム,富裕層,プライベートツアー">

<!-- OGP -->
<meta property="og:title" content="HOKKAIDO SHINTATSU | Private Journeys & Wellness Retreats in Hokkaido">
<meta property="og:description" content="...">
<meta property="og:image" content="https://hokkaido-stt.com/og-image.jpg">
<meta property="og:url" content="https://hokkaido-stt.com/">
<meta property="og:type" content="website">

<!-- 構造化データ（JSON-LD）-->
<script type="application/ld+json">
{
  "@context": "https://schema.org",
  "@type": "TravelAgency",
  "name": "北海道信達株式会社",
  "address": {
    "@type": "PostalAddress",
    "streetAddress": "入船1丁目4番3号",
    "addressLocality": "小樽市",
    "addressRegion": "北海道",
    "postalCode": "047-0021",
    "addressCountry": "JP"
  },
  "telephone": "+81-134-31-0008"
}
</script>
```

---

## ブラウザ対応

### 対応する想定
- Chrome（最新2バージョン）
- Safari（最新2バージョン）
- Firefox（最新2バージョン）
- Edge（最新2バージョン）
- iOS Safari / Chrome
- Android Chrome

### 使用している主な機能
- CSS Grid
- Flexbox
- CSS Custom Properties（変数）
- IntersectionObserver
- backdrop-filter（topbarスクロール時のブラー）
  - Safari旧バージョンでは `-webkit-backdrop-filter` が必要

---

## 推奨開発環境

### Claude Code での着手手順例

```bash
# プロジェクトクローン後
cd hokkaido_shintatsu_project

# 静的サーバーで起動
npx serve src
# または
python3 -m http.server 8000 --directory src
```

### 推奨ツール
- **エディタ**：VS Code
- **ブラウザ拡張**：Lighthouse、axe DevTools（アクセシビリティ）
- **デバッグ**：Chrome DevTools、Responsive Mode
- **画像最適化**：Squoosh、ImageOptim

### 推奨フレームワーク（移行時）
- **Astro** — 静的サイト、コンポーネント分離しやすい、多言語対応も得意
- **11ty (Eleventy)** — シンプル、ブログ・コラム機能との相性が良い
- **Next.js (Static Export)** — React文化圏なら
