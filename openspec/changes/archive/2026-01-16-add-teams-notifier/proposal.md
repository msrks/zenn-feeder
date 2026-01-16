# Change: Microsoft Teams Webhook 送信機能の追加

## Why

Zenn Feeder の最終配信機能として、summarizer で生成されたトレンドサマリーを Microsoft Teams チャンネルに送信する機能が必要。feed-fetcher → summarizer → **teams-notifier** の流れで、エンドユーザーに価値を届ける最後のピースとなる。

## What Changes

- **新規**: Teams Webhook クライアントの追加
- **新規**: Adaptive Card フォーマットでのメッセージ構築
- **新規**: 送信結果の型定義
- **新規**: エラーハンドリング（ネットワークエラー、Webhook URL 無効、メッセージサイズ超過）
- **新規**: リトライロジック（一時的エラー時）

## Impact

- Affected specs: `teams-notifier`（新規作成）
- Affected code:
  - `src/lib/teams-notifier.ts` - Teams 送信ロジック
  - `src/types/notification.ts` - 通知結果の型定義
- Dependencies:
  - `TEAMS_WEBHOOK_URL` 環境変数（既存）
