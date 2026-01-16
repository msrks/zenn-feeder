# summarizer Specification

## Purpose
TBD - created by archiving change add-summarizer. Update Purpose after archive.
## Requirements
### Requirement: 個別記事の要約生成

システムは、RSS フィードから取得した各記事に対して、OpenAI API を使用して1-2文の日本語要約を生成しなければならない（SHALL）。

#### Scenario: 正常な記事要約

- **WHEN** タイトルと概要を持つ記事が渡された場合
- **THEN** その記事の内容を1-2文で要約した日本語テキストを返す

#### Scenario: 概要がない記事

- **WHEN** 概要（summary）が null の記事が渡された場合
- **THEN** タイトルのみを元に要約を生成する

#### Scenario: API エラー発生時

- **WHEN** OpenAI API がエラーを返した場合
- **THEN** エラー情報を含む失敗結果を返し、他の記事の処理は継続する

---

### Requirement: トレンドサマリー生成

システムは、複数の記事を分析し、主要な技術トピックとトレンドを抽出した全体サマリーを日本語で生成しなければならない（SHALL）。

#### Scenario: 複数記事からのトレンド抽出

- **WHEN** 複数の記事（個別要約含む）が渡された場合
- **THEN** 共通する技術トピック、注目キーワード、トレンドの傾向を含むサマリーを生成する

#### Scenario: 記事が少ない場合

- **WHEN** 記事数が3件未満の場合
- **THEN** 利用可能な記事のみでサマリーを生成し、「記事数が少ないため限定的な分析」である旨を付記する

#### Scenario: トレンドサマリー生成失敗時

- **WHEN** トレンドサマリー生成中に API エラーが発生した場合
- **THEN** 個別要約のみを含む部分的な結果を返す

---

### Requirement: OpenAI API クライアント

システムは、OpenAI Chat Completions API を呼び出すためのクライアントを提供しなければならない（SHALL）。

#### Scenario: 正常な API 呼び出し

- **WHEN** 有効な API キーとプロンプトが提供された場合
- **THEN** OpenAI API を呼び出し、生成されたテキストを返す

#### Scenario: API キー未設定

- **WHEN** `OPENAI_API_KEY` 環境変数が設定されていない場合
- **THEN** 設定エラーを返し、API 呼び出しを行わない

#### Scenario: レート制限エラー

- **WHEN** OpenAI API が 429 (Rate Limit) エラーを返した場合
- **THEN** 指数バックオフでリトライし、リトライ上限を超えた場合はエラーを返す

---

### Requirement: モデル設定

システムは、使用する OpenAI モデルを設定可能にしなければならない（SHALL）。

#### Scenario: デフォルトモデル

- **WHEN** `OPENAI_MODEL` 環境変数が設定されていない場合
- **THEN** GPT-4o-mini を使用する

#### Scenario: カスタムモデル

- **WHEN** `OPENAI_MODEL` 環境変数が設定されている場合
- **THEN** 指定されたモデルを使用する

---

### Requirement: ダイジェスト生成

システムは、記事リストから個別要約とトレンドサマリーの両方を含むダイジェストを生成するエントリーポイントを提供しなければならない（SHALL）。

#### Scenario: 完全なダイジェスト生成

- **WHEN** 有効な記事リストが渡された場合
- **THEN** 各記事の個別要約と全体のトレンドサマリーを含むダイジェストを返す

#### Scenario: 空の記事リスト

- **WHEN** 記事リストが空の場合
- **THEN** 「記事がありません」というメッセージを含む結果を返す

#### Scenario: 記事数の上限

- **WHEN** 記事数が上限（デフォルト20件）を超えている場合
- **THEN** 新しい順に上限数の記事のみを処理する

