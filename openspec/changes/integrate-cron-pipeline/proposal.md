# Change: Cron パイプラインの統合

## Why

Cron エンドポイント (`/api/cron`) は現在、フィード取得のみを実行し、summarizer と teams-notifier の呼び出しが TODO のままスキップされている。各モジュールは既に実装・テスト済みだが、パイプラインとして統合されていないため、本来の目的である「トレンド要約の自動配信」が機能していない。

## What Changes

- Cron エンドポイントで `createDigest()` を呼び出し、記事の要約とトレンド分析を実行
- Cron エンドポイントで `sendToTeams()` を呼び出し、Teams への通知を実行
- TODO コメントとスキップロジックを削除
- エラーハンドリングを spec に従って実装（部分成功時の警告含む）

## Impact

- Affected specs: `cron-scheduler`
- Affected code: `app/api/cron/route.ts`
- 依存モジュール: `src/lib/summarizer.ts`, `src/lib/teams-notifier.ts`
