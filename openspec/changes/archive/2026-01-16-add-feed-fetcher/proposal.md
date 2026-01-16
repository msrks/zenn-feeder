# Change: Zenn RSS フィード取得機能の追加

## Why

Zenn Feeder の中核機能として、Zenn の RSS フィード（https://zenn.dev/feed）から最新の技術記事を取得する機能が必要。この機能がなければ、トレンド分析や Teams への配信ができない。

## What Changes

- **新規**: RSS フィード取得モジュールの追加
- **新規**: フィードパーサー（XML → 構造化データ）
- **新規**: 記事データの型定義
- **新規**: エラーハンドリング（ネットワークエラー、パースエラー）

## Impact

- Affected specs: `feed-fetcher`（新規作成）
- Affected code:
  - `src/lib/feed-fetcher.ts` - フィード取得ロジック
  - `src/types/article.ts` - 記事の型定義
