# teams-notifier Specification

## Purpose
TBD - created by archiving change add-teams-notifier. Update Purpose after archive.
## Requirements
### Requirement: Teams Webhook 送信

システムは Microsoft Teams Incoming Webhook を使用して、トレンドサマリーをチャンネルに送信できなければならない（SHALL）。

#### Scenario: 正常送信

- **WHEN** 有効な Webhook URL と適切なサマリーデータが提供される
- **THEN** Adaptive Card 形式のメッセージが Teams チャンネルに投稿される
- **AND** 送信結果として成功ステータスが返される

#### Scenario: Webhook URL 未設定

- **WHEN** `TEAMS_WEBHOOK_URL` 環境変数が設定されていない
- **THEN** エラー結果が返される
- **AND** エラーメッセージに「Webhook URL が設定されていません」が含まれる

#### Scenario: ネットワークエラー

- **WHEN** ネットワーク接続の問題で送信に失敗した場合
- **THEN** 最大 3 回までリトライを試みる
- **AND** 全てのリトライが失敗した場合、エラー結果が返される

### Requirement: Adaptive Card メッセージ構築

システムは、サマリーデータを Microsoft Teams Adaptive Card 形式に変換できなければならない（SHALL）。

#### Scenario: サマリーからカード生成

- **WHEN** トレンドサマリーデータが提供される
- **THEN** タイトル、サマリー本文、記事リンクを含む Adaptive Card JSON が生成される

#### Scenario: メッセージサイズ制限

- **WHEN** 生成されたメッセージが 28KB を超える場合
- **THEN** コンテンツを切り詰めて 28KB 以内に収める
- **AND** 切り詰めが行われたことを示すフラグが結果に含まれる

### Requirement: 送信結果の型定義

送信操作の結果は、成功・失敗を明確に区別できる型で表現されなければならない（SHALL）。

#### Scenario: 成功結果

- **WHEN** 送信が成功した場合
- **THEN** `{ success: true }` 形式の結果が返される

#### Scenario: 失敗結果

- **WHEN** 送信が失敗した場合
- **THEN** `{ success: false, error: string }` 形式の結果が返される
- **AND** エラーメッセージには失敗の原因が含まれる

