## MODIFIED Requirements

### Requirement: Vercel Cron トリガー

システムは Vercel Cron からの HTTP リクエストを受け付け、フィード取得・要約・通知のパイプラインを実行できなければならない（SHALL）。

#### Scenario: 正常な Cron 実行

- **WHEN** Vercel Cron が `/api/cron` エンドポイントを GET リクエストで呼び出す
- **AND** 有効な `CRON_SECRET` が `Authorization` ヘッダーに含まれる
- **THEN** フィード取得 → 要約 → Teams 通知のパイプラインが実行される
- **AND** HTTP 200 が返される
- **AND** レスポンスに `summaryGenerated: true` と `notificationSent: true` が含まれる

#### Scenario: 認証なしでの Cron 呼び出し

- **WHEN** `/api/cron` エンドポイントが `Authorization` ヘッダーなしで呼び出される
- **THEN** HTTP 401 Unauthorized が返される
- **AND** パイプラインは実行されない

#### Scenario: 無効な認証での Cron 呼び出し

- **WHEN** `/api/cron` エンドポイントが無効な `CRON_SECRET` で呼び出される
- **THEN** HTTP 401 Unauthorized が返される
- **AND** パイプラインは実行されない
