# 02. サイトマップ

## 1. サイト構造全体図

```
HOKKAIDO SHINTATSU /
│
├── /                                  TOP（トップページ）★ 完成
│
├── /about/                           ABOUT US（私たちについて）
│   ├── /about/message/                  └ 代表メッセージ
│   ├── /about/philosophy/               └ こだわり・哲学
│   ├── /about/team/                     └ チーム紹介
│   └── /about/company/                  └ 会社概要・沿革
│
├── /wellness/                        WELLNESS（医療・ウェルネス）★ 主力
│   ├── /wellness/regenerative/          └ 01 先端医療リトリート
│   ├── /wellness/health-check/          └ 02 プレミアム人間ドック
│   ├── /wellness/onsen-retreat/         └ 03 温泉と森のリトリート
│   └── /wellness/gastronomy/            └ 04 美食×健康ガストロノミー
│
├── /journeys/                        JOURNEYS（旅の例）
│   ├── /journeys/shiretoko/             └ 知床
│   ├── /journeys/furano-biei/           └ 富良野・美瑛
│   ├── /journeys/niseko/                └ ニセコ
│   ├── /journeys/eastern/               └ 道東
│   └── /journeys/seasons/               └ 季節別の旅
│
├── /experiences/                     EXPERIENCES（こだわりの体験）
│   ├── /experiences/private-chef/       └ プライベートシェフ
│   ├── /experiences/heli-charter/       └ ヘリコプター・チャーター
│   ├── /experiences/ainu/               └ アイヌ文化・歴史
│   ├── /experiences/activities/         └ アクティビティ
│   └── /experiences/art-shopping/       └ アート・ショッピング
│
├── /partners/                        PARTNERS（提携先）
│
├── /voices/                          VOICES（お客様の声）
│
├── /journal/                         JOURNAL（コラム・最新情報）
│   ├── /journal/seasons/                └ 季節の北海道
│   ├── /journal/partners/               └ 提携先紹介
│   └── /journal/cases/                  └ 事例紹介
│
├── /faq/                             FAQ（よくある質問）
│
├── /contact/                         CONTACT（無料相談）
│
└── /company/                         COMPANY（会社情報）
    ├── /company/profile/                └ 会社概要
    ├── /company/privacy/                └ プライバシーポリシー
    └── /company/terms/                  └ 旅行業約款・条件書
```

---

## 2. 多言語対応の構造

```
/                          日本語版（デフォルト）
/en/                       英語版
/zh/                       中国語版（簡体字）
/zh-tw/                    中国語版（繁体字）※必要に応じて
```

各言語版は同一の構造を持ち、URLパスのみ言語コードで分岐。
Hreflang タグで検索エンジンに正しく言語版を伝達。

---

## 3. トップページ セクション構成

| # | セクション | 役割 | 状態 |
|---|---|---|---|
| 01 | Hero | 第一印象・スライダー | ✅ 完成 |
| 02 | About | 何者か・実績数値 | ✅ 完成 |
| 03 | Wellness | 主力サービス4本柱 | ✅ 完成 |
| 04 | Seasons | 季節別の見どころ | ✅ 完成 |
| 05 | Journeys | 旅の例・価格レンジ | ✅ 完成 |
| 06 | Voices | お客様の声 | ✅ 完成 |
| 07 | Partners | 提携先カテゴリ | ✅ 完成 |
| 08 | Process | 申込みの流れ | ✅ 完成 |
| 09 | FAQ | よくある質問 | ✅ 完成 |
| 10 | CTA | 無料相談への導線 | ✅ 完成 |
| 11 | Footer | 会社情報・全リンク | ✅ 完成 |

---

## 4. 下層ページの設計指針

### /wellness/[program]/ — ウェルネス各プログラム詳細

各プログラムページに共通して必要な要素：

- ヒーロー画像 + プログラム名 + リード文
- プログラムの哲学・特徴
- 提供内容の詳細（タイムテーブル例）
- 提携先・施設の紹介（写真付き）
- 想定滞在日数とおおよその費用レンジ
- FAQ（プログラム固有のもの）
- お客様の声（このプログラム利用者）
- 関連プログラムへのリンク
- お問い合わせCTA

### /journeys/[area]/ — エリア別旅の例詳細

- ヒーロー画像 + エリア名 + リード文
- このエリアの魅力（季節別）
- モデルプラン（日程・宿・体験）
- このエリアで利用可能な体験一覧
- 想定費用と滞在日数
- 地図表示
- お客様の声
- お問い合わせCTA

### /journal/ — ジャーナル・コラム

SEO観点で重要。月1〜2本の更新で「動いている会社」感を演出。

記事カテゴリ：
- 季節の北海道（旬の見どころ）
- 提携先紹介（シェフ、宿、医師のインタビュー）
- 旅の事例紹介（実際のお客様プラン）
- ウェルネス・コラム（医療情報、温泉の効能等）

---

## 5. 主要なナビゲーション

### グローバルナビ（PC）
```
ABOUT  |  WELLNESS  |  SEASONS  |  JOURNEYS  |  VOICES  |  CONTACT
```

### スマホナビ（ハンバーガーメニュー）
- 同じ項目をドロワー形式で表示

### フッターナビ（4列構成）
```
[BRAND]            SERVICES         COMPANY          SUPPORT
住所・連絡先       ・Wellness       ・About          ・Contact
登録番号           ・Journeys       ・Voices         ・Privacy
                  ・Seasons        ・Process        ・Terms
                  ・Partners       ・FAQ            ・EN / 中文
```

---

## 6. 制作ロードマップ案

### フェーズ1（必須・最優先）
- トップページ（✅ 完成）
- About（会社情報）
- Wellness 一覧 + 4プログラム詳細
- Contact フォーム
- 多言語：日本語・英語

### フェーズ2（公開後3ヶ月以内）
- Journeys 一覧 + 4エリア詳細
- Partners ページ
- Voices ページ
- FAQ ページ
- 多言語：中国語追加

### フェーズ3（公開後6ヶ月以内）
- Experiences ページ群
- Journal 機能（CMS導入）
- 予約・問い合わせ機能の高度化
