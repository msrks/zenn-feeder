# Project Context

## Purpose

Zenn Feeder は、技術ブログサイト [Zenn](https://zenn.dev) の RSS フィード（https://zenn.dev/feed）を定期的に取得し、現在ホットな技術トレンドの要点を分析・要約して、Microsoft Teams の指定チャンネルに配信するサービス。

### Goals

- Zenn のトレンド記事を自動収集
- OpenAI API を使用して技術トレンドを分析・要約
- Microsoft Teams Webhook 経由で定期配信
- Vercel Cron を使用したスケジュール実行

## Tech Stack

- **Language**: TypeScript
- **Package Manager**: pnpm
- **Runtime**: Next.js (App Router) on Vercel
- **AI**: OpenAI API (GPT-4o-mini or GPT-4o)
- **Delivery**: Microsoft Teams Incoming Webhook
- **Scheduler**: Vercel Cron

## Project Conventions

### Code Style

- Linter/Formatter: Biome（ESLint + Prettier の代替）
- 命名規則: camelCase（変数・関数）、PascalCase（型・クラス）
- ファイル命名: kebab-case（例: `fetch-feed.ts`）
- インポート順: 外部モジュール → 内部モジュール → 相対パス

### Architecture Patterns

- **Serverless Functions**: Vercel の API Routes / Route Handlers を使用
- **単一責任**: 各モジュールは一つの責任を持つ
- **型安全**: 厳格な TypeScript 設定（strict: true）
- **環境変数**: `.env` で管理、`.env.example` でテンプレート提供

### Testing Strategy

- **Test Runner**: Vitest
- **テスト方針**: ユーティリティ関数と主要なビジネスロジックをテスト
- **Mock**: 外部 API（OpenAI、Teams Webhook）はモック化

### Git Workflow

- **ブランチ戦略**: main → feature/xxx または fix/xxx
- **コミットメッセージ**: Conventional Commits（feat:, fix:, docs:, chore: など）
- **言語**: コミットメッセージは日本語

## Domain Context

- **Zenn**: 日本の技術者向けブログプラットフォーム。RSS フィードで最新記事を取得可能
- **トレンド分析**: フィードから人気記事を抽出し、技術キーワードやトピックを特定
- **配信頻度**: 日次または週次でのダイジェスト配信を想定

## Important Constraints

- **API Rate Limits**: OpenAI API の利用制限に注意
- **Webhook 制限**: Teams Webhook のメッセージサイズ制限（約 28KB）
- **Vercel**: 無料プランの場合、Cron は 1 日 1 回まで
- **日本語**: 配信内容は日本語で出力

## External Dependencies

- **Zenn RSS Feed**: `https://zenn.dev/feed` - 公開 RSS フィード
- **OpenAI API**: テキスト要約・分析に使用
- **Microsoft Teams Webhook**: Incoming Webhook で指定チャンネルに投稿
- **Vercel**: ホスティングおよび Cron ジョブ実行
