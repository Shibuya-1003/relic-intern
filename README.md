# 履歴Show（りれきショー）

学歴・職歴・資格・活動実績をまとめて登録し、履歴書を書くときにすぐ確認・転記できるアプリのプロトタイプです。
日々の活動や成果を記録する「キャリアジャーナル」としても使えます。

```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # 型チェック + 本番ビルド
```

初回起動時はサンプルデータ（社会人3年目「山田 さくら」さん）が自動で読み込まれます。
データはブラウザの localStorage に保存され、「設定」からサンプルへのリセット・全削除・JSONエクスポートができます。

## スクリーンショット

| ホーム | 履歴書アシスト |
| --- | --- |
| ![ホーム](docs/screenshots/pc-home.png) | ![履歴書アシスト](docs/screenshots/pc-resume.png) |
| 経歴一覧 | 登録フォーム |
| ![経歴一覧](docs/screenshots/pc-records.png) | ![登録フォーム](docs/screenshots/pc-form.png) |

| ふりかえり |
| --- |
| ![ふりかえり](docs/screenshots/pc-reflection.png) |

| スマホ：ホーム | スマホ：経歴一覧 | スマホ：ふりかえり |
| --- | --- | --- |
| <img src="docs/screenshots/sp-home.png" width="240"> | <img src="docs/screenshots/sp-records.png" width="240"> | <img src="docs/screenshots/sp-reflection.png" width="240"> |

## 技術スタック

| 領域 | 採用技術 | 理由 |
| --- | --- | --- |
| ビルド | Vite 5 | Bolt の標準テンプレート。起動・HMR が高速 |
| UI | React 18 + TypeScript | 型でデータ構造を固定し、Supabase 連携時の変更を安全に |
| スタイル | Tailwind CSS 3 | レスポンシブ対応を短時間で。Bolt と相性が良い |
| ルーティング | React Router 6 | 詳細・編集ページを URL で直接開ける |
| アイコン | lucide-react | Bolt 標準・軽量 |
| 状態管理 | React Context | 依存を増やさずシンプルに |
| データ | Repository パターン（現在: localStorage） | Supabase 実装へ1行で差し替え可能 |

## サイトマップ

```
/                     ホーム（ダッシュボード）
                        ├ カテゴリ別件数
                        ├ キャリア年表
                        ├ 履歴書チェック（記載漏れの検出）
                        └ 最近の活動・成果（キャリアジャーナル）
/records              経歴一覧（カテゴリタブ・検索・並び替え・カード/年表 切替）
/records/new          経歴を追加（?category=work などで初期カテゴリ指定可）
/records/:id          経歴詳細（履歴書への記載イメージ・コピー・掲載切替）
/records/:id/edit     経歴を編集
/reflection           ふりかえり（苦労度×うれしかった度マップ・ランキング・面接ネタ候補）
/resume               履歴書アシスト（学歴・職歴欄／免許・資格欄の自動生成、西暦/和暦、コピー、印刷）
/settings             設定（プロフィール、エクスポート、サンプルに戻す、全削除）
```

## 実装した主要機能（優先度順）

1. **経歴の登録・一覧・編集・削除（CRUD）**
   - 学歴 / 職歴 / 資格・免許 / 活動実績 の4カテゴリ。カテゴリごとに入力項目・ラベルが切り替わる
   - 年月は「年＋月」セレクト（和暦併記）で入力。Safari/Firefox でも同じ操作感
   - 在学中・在職中・継続中、卒業区分、退職理由、雇用形態、スコア、タグ、自由記述
   - 必須チェック・期間の前後チェック、削除前の確認ダイアログ、トースト通知
2. **履歴書アシスト**
   - 登録内容から「学歴・職歴」「免許・資格」欄を自動生成（入学/卒業・入社/退職・現在に至る・以上）
   - 西暦 / 和暦の切り替え（令和・平成・昭和）
   - 1行コピー / まとめてコピー（年・月・内容のタブ区切り → Excel 等に貼り付け可）
   - 経歴ごとに「履歴書に掲載する/しない」を切替（アルバイト・インターンは非掲載など）
   - 氏名・生年月日・満年齢の表示、印刷対応
3. **ダッシュボード**：キャリア年表、カテゴリ別件数、記載漏れチェック（卒業/退職年月の未入力、資格の期限切れ）
4. **キャリアジャーナル**：活動実績に成果・ふりかえり・タグを記録し、ホームで最近の活動を表示
   - 資格・免許／活動実績に「苦労度」「うれしかった度」を 1(低)〜5(高) の5段階で記録（任意）
   - 色覚多様性に配慮：識別しやすい青（苦労度）× オレンジ（うれしかった度）の配色に加え、
     アイコン形状（山／ハート）・塗りつぶし・数値・言葉（例「4/5・かなり大変」）でも区別。
     矢印キー操作・スクリーンリーダー読み上げに対応

   <img src="docs/screenshots/rating-input.png" width="560" alt="苦労度・うれしかった度の入力">
5. **ふりかえりダッシュボード**（`/reflection`）
   - 横軸=苦労度、縦軸=うれしかった度の 5×5 マップ。4象限（やりがい体験／楽しめた体験／試練の経験／コツコツ積み重ね）に自動分類
   - 評価済み件数・平均値のサマリー、「いちばん苦労したこと」「いちばんうれしかったこと」TOP3
   - 「やりがい体験」を面接で話せるエピソード候補として表示、未評価の経歴へのショートカット
   - 点のホバー/フォーカスで詳細ツールチップ、クリックで経歴へ。表表示に切替可能
   - 系列色はパレット検証済み（色覚シミュレーションで十分な差）＋形（◆資格／●活動）でも識別
6. **検索・絞り込み**：キーワード/タグ検索、カテゴリタブ、新しい順/古い順、カード/年表表示
7. **レスポンシブ**：PC はサイドバー、スマホはボトムナビ＋中央の追加ボタン（設定は右上の歯車）

## ディレクトリ構成

```
src/
  types/career.ts            データ型（Supabase のテーブルと 1:1）
  repositories/              データアクセス層
    types.ts                 CareerRepository / ProfileRepository インターフェース
    localStorageRepository.ts  現在の実装
    index.ts                 使用する実装の切り替えポイント
  context/                   CareerContext（データ状態）, ToastContext
  lib/                       categories（カテゴリ設定）, date（和暦・期間）, resume（履歴書行生成）, validation
  data/sampleData.ts         サンプルデータ
  components/{layout,ui,records}
  pages/                     各画面
supabase/schema.sql          Supabase 用テーブル定義・RLS 案
```

## Supabase 連携の手順（予定）

1. `supabase/schema.sql` を Supabase の SQL Editor で実行
2. `npm i @supabase/supabase-js` し、`.env` に `VITE_SUPABASE_URL` / `VITE_SUPABASE_ANON_KEY` を設定
3. `src/repositories/supabaseRepository.ts` に `CareerRepository` を実装
   ```ts
   async list() {
     const { data, error } = await supabase.from('career_records').select('*');
     if (error) throw error;
     return data;
   }
   ```
4. `src/repositories/index.ts` の実装を差し替え、Supabase Auth のログイン画面を追加

画面・Context はリポジトリのインターフェースにのみ依存しているため、UI 側の変更は不要です。
