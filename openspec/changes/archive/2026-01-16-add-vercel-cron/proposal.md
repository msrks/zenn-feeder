# Change: Vercel Cron エンドポイントの追加

## Why

Zenn Feeder のスケジュール実行を実現するために、Vercel Cron からトリガーされる API エンドポイントが必要。feed-fetcher、summarizer、teams-notifier の各モジュールを統合し、定期的に自動実行することで、手動操作なしに技術トレンドダイジェストを Teams へ配信できるようになる。

## What Changes

- **新規**: `/api/cron` エンドポイント（Next.js Route Handler）
- **新規**: `vercel.json` での Cron スケジュール設定
- **新規**: Cron 認証（`CRON_SECRET` による不正アクセス防止）
- **新規**: 実行パイプライン（fetch → summarize → notify）のオーケストレーション
- **新規**: 実行ログ・結果の構造化

## Impact

- Affected specs: `cron-scheduler`（新規作成）
- Affected code:
  - `app/api/cron/route.ts` - Cron エンドポイント
  - `vercel.json` - Cron 設定（新規作成）
  - `src/lib/pipeline.ts` - パイプライン実行ロジック（オプション）
- Dependencies:
  - `CRON_SECRET` 環境変数（新規）
  - 既存モジュール: feed-fetcher, summarizer, teams-notifier
