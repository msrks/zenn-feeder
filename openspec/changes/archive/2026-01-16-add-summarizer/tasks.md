# Tasks: OpenAI による要約機能の追加

## 1. 環境セットアップ

- [x] 1.1 `openai` パッケージをインストール (`pnpm add openai`)
- [x] 1.2 `.env.example` に `OPENAI_MODEL` を追加（任意設定）

## 2. 型定義

- [x] 2.1 `src/types/summary.ts` を作成
  - `ArticleSummary` 型（個別記事の要約）
  - `TrendDigest` 型（全体トレンドサマリー）
  - `SummarizeResult` 型（処理結果）

## 3. OpenAI クライアント

- [x] 3.1 `src/lib/openai-client.ts` を作成
  - OpenAI インスタンスの初期化
  - チャット完了 API のラッパー関数
  - エラーハンドリング（レート制限、タイムアウト）

## 4. 要約ロジック

- [x] 4.1 `src/lib/summarizer.ts` を作成
  - `summarizeArticle()` - 単一記事の要約
  - `summarizeArticles()` - 複数記事の一括要約
  - `generateTrendDigest()` - トレンドサマリー生成
  - `createDigest()` - メインエントリーポイント（個別要約 + トレンドサマリー）

## 5. テスト

- [x] 5.1 `src/lib/summarizer.test.ts` を作成
  - OpenAI API のモック
  - 正常系テスト
  - エラーハンドリングテスト

## 6. 検証

- [x] 6.1 `pnpm test` で全テストが通ることを確認
- [x] 6.2 `pnpm check` で lint/format エラーがないことを確認
