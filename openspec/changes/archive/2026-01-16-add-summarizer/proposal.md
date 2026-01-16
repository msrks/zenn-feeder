# Change: OpenAI による要約機能の追加

## Why

Zenn Feeder の中核機能として、取得した RSS フィード記事を OpenAI API を使用して分析・要約する機能が必要。feed-fetcher で取得した記事データを元に、技術トレンドのダイジェストを生成し、最終的に Teams へ配信するための中間処理を担う。

## What Changes

- **新規**: OpenAI API クライアントの統合
- **新規**: 記事要約モジュール（個別記事の要約生成）
- **新規**: トレンドサマリー生成（複数記事からの全体分析）
- **新規**: 要約結果の型定義
- **新規**: API エラーハンドリング（レート制限、タイムアウト）
- **新規**: プロンプトテンプレート管理

## Impact

- Affected specs: `summarizer`（新規作成）
- Affected code:
  - `src/lib/summarizer.ts` - 要約ロジック
  - `src/lib/openai-client.ts` - OpenAI API クライアント
  - `src/types/summary.ts` - 要約結果の型定義
- Dependencies:
  - `openai` パッケージの追加
  - `OPENAI_API_KEY` 環境変数（既存）
