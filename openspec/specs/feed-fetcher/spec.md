# feed-fetcher Specification

## Purpose
TBD - created by archiving change add-feed-fetcher. Update Purpose after archive.
## Requirements
### Requirement: RSS フィード取得

システムは Zenn の RSS フィード（https://zenn.dev/feed）から最新記事を取得できなければならない（SHALL）。

#### Scenario: 正常なフィード取得

- **WHEN** フィード取得関数が呼び出される
- **THEN** Zenn RSS フィードから記事データを取得する
- **AND** 各記事は以下の情報を含む: タイトル、URL、公開日時、著者、概要

#### Scenario: ネットワークエラー時

- **WHEN** フィード取得時にネットワークエラーが発生する
- **THEN** 適切なエラーメッセージと共にエラーを返す
- **AND** アプリケーションはクラッシュしない

### Requirement: 記事データの構造化

取得した RSS フィードは、型安全な Article オブジェクトに変換されなければならない（SHALL）。

#### Scenario: RSS から Article への変換

- **WHEN** RSS フィードのアイテムが取得される
- **THEN** 各アイテムは Article 型に変換される
- **AND** 必須フィールド（title, url, publishedAt）が欠けている場合はスキップされる

#### Scenario: 不正な XML の処理

- **WHEN** RSS フィードの XML が不正な形式である
- **THEN** パースエラーを返す
- **AND** エラーメッセージにはパース失敗の理由が含まれる

