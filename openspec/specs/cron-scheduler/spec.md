# cron-scheduler Specification

## Purpose
TBD - created by archiving change add-vercel-cron. Update Purpose after archive.
## Requirements
### Requirement: Vercel Cron トリガー

システムは Vercel Cron からの HTTP リクエストを受け付け、フィード取得・要約・通知のパイプラインを実行できなければならない（SHALL）。

#### Scenario: 正常な Cron 実行

- **WHEN** Vercel Cron が `/api/cron` エンドポイントを GET リクエストで呼び出す
- **AND** 有効な `CRON_SECRET` が `Authorization` ヘッダーに含まれる
- **THEN** フィード取得 → 要約 → Teams 通知のパイプラインが実行される
- **AND** HTTP 200 が返される

#### Scenario: 認証なしでの Cron 呼び出し

- **WHEN** `/api/cron` エンドポイントが `Authorization` ヘッダーなしで呼び出される
- **THEN** HTTP 401 Unauthorized が返される
- **AND** パイプラインは実行されない

#### Scenario: 無効な認証での Cron 呼び出し

- **WHEN** `/api/cron` エンドポイントが無効な `CRON_SECRET` で呼び出される
- **THEN** HTTP 401 Unauthorized が返される
- **AND** パイプラインは実行されない

### Requirement: Cron スケジュール設定

`vercel.json` で Cron ジョブのスケジュールが設定されなければならない（SHALL）。

#### Scenario: 日次実行スケジュール

- **WHEN** アプリケーションが Vercel にデプロイされる
- **THEN** 指定された時刻（デフォルト: 毎日 JST 9:00）に Cron ジョブが実行される
- **AND** `/api/cron` エンドポイントが呼び出される

### Requirement: パイプライン実行

Cron エンドポイントは、feed-fetcher、summarizer、teams-notifier を順次実行し、結果を返さなければならない（SHALL）。

#### Scenario: 全ステップ成功

- **WHEN** Cron ジョブが実行される
- **AND** feed-fetcher が記事を取得成功
- **AND** summarizer が要約を生成成功
- **AND** teams-notifier が通知を送信成功
- **THEN** 実行結果（取得記事数、要約生成数、通知ステータス）が JSON で返される

#### Scenario: フィード取得失敗

- **WHEN** Cron ジョブが実行される
- **AND** feed-fetcher がエラーを返す
- **THEN** HTTP 500 が返される
- **AND** エラー詳細が JSON で返される
- **AND** 後続の summarizer、teams-notifier は実行されない

#### Scenario: 要約生成失敗（部分成功）

- **WHEN** Cron ジョブが実行される
- **AND** feed-fetcher が記事を取得成功
- **AND** summarizer が部分的にエラーを返す
- **THEN** 成功した要約のみで teams-notifier が実行される
- **AND** 実行結果に警告が含まれる

#### Scenario: Teams 通知失敗

- **WHEN** Cron ジョブが実行される
- **AND** feed-fetcher、summarizer が成功
- **AND** teams-notifier がエラーを返す
- **THEN** HTTP 500 が返される
- **AND** エラー詳細が JSON で返される

### Requirement: 実行ログ

Cron 実行の結果は構造化されたログとして出力されなければならない（SHALL）。

#### Scenario: 実行結果のログ出力

- **WHEN** Cron ジョブが実行完了する
- **THEN** 以下の情報がログ出力される: 実行開始時刻、終了時刻、取得記事数、処理結果、エラー詳細（発生時）

